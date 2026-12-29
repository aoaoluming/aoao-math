"""Measure cold and warm visibility with actual browser caching, no request interception."""
import argparse
import json
import os
from pathlib import Path
from statistics import median
import subprocess
import tempfile

from playwright.sync_api import sync_playwright
from quiet_playback import quiet_playback

ROOT = Path(__file__).resolve().parents[1]


def visit(browser,base,args,index):
    c=browser.new_context(has_touch=True,is_mobile=True,
                          viewport={"width":1024,"height":650})
    quiet_playback(c,record_prompts=True)
    p=c.new_page()
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.add_init_script("""(()=>{
      performance.setResourceTimingBufferSize(2048);
      const waiting=new MutationObserver(()=>{
        if(!document.getElementById('welcome-start'))return;
        waiting.disconnect();
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
           window.readyMs=Math.round(performance.now());
           document.getElementById("welcome-start").setAttribute("data-ready-sample","")
        }));
      });
      waiting.observe(document,{childList:true,subtree:true});
    })()""")
    cdp=c.new_cdp_session(p)
    cdp.send("Network.enable")
    cdp.send("Network.emulateNetworkConditions",dict(
        offline=False,latency=args.latency,downloadThroughput=args.rate,
        uploadThroughput=600000,connectionType="wifi"))
    def metrics():
        return p.evaluate("""()=>{
          const files=[...performance.getEntriesByType("navigation"),
                       ...performance.getEntriesByType("resource")]
              .filter(e=>e.name.startsWith(location.origin+"/"));
          const path=e=>new URL(e.name).pathname;
          return {readyMs:window.readyMs, resources:files.length,
            network:files.filter(e=>e.transferSize>0).length,
            js:files.filter(e=>path(e).endsWith('.js')).length,
            cachedJs:files.filter(e=>path(e).endsWith('.js')&&e.transferSize===0).length,
            voices:files.filter(e=>path(e).endsWith('.mp3')).length,
            index:files.some(e=>path(e).endsWith('manifest.json')),
            bytes:files.reduce((n,e)=>n+e.transferSize,0),
            paths:files.map(path)}
        }""")
    def load():
        p.goto(base,wait_until='commit')
        p.wait_for_selector('#welcome-start',timeout=45000)
        p.wait_for_selector("#welcome-start[data-ready-sample]")
        # Include outstanding downloads started by boot, even if the app
        # painted the start button before a slow resource finished.
        p.wait_for_load_state("networkidle")
        info=metrics()
        if not args.baseline:
            assert info["js"]==2 and not info["voices"] and not info["index"],info
            assert all("/src/packs/" in path for path in info["paths"] if path.endswith(".js"))
        info.pop("paths")
        return info
    try:
        cold=load()
        with p.expect_request(lambda r: r.url.partition('?')[0].endswith(".mp3")):
            p.locator("#welcome-start [data-start]").tap()
        p.wait_for_selector(".companion-links")
        p.wait_for_timeout(550)
        assert p.evaluate("window.__clips.length")>0
        home=metrics()
        if not args.baseline:
            assert home["index"] and home["voices"]<=1 and home["js"]==2,home
        home.pop("paths")
        warm=load()
        if not args.baseline:
            assert warm["cachedJs"]==warm["js"]
        p.locator("#welcome-start [data-start]").tap()
        results=[]
        for repetition in range(2):
            p.locator("[data-act=pet-garden]").wait_for()
            p.wait_for_timeout(460)
            start=p.evaluate("performance.now()")
            p.locator("[data-act=pet-garden]").tap()
            p.wait_for_selector(".dew-board")
            d=p.evaluate("""start=>{
              const modules=performance.getEntriesByType("resource")
                .filter(r=>r.startTime>=start&&r.name.endsWith(".js"))
              return {elapsedMs:Math.round(performance.now()-start),scripts:modules.length,
                      transferBytes:modules.reduce((n,f)=>n+f.transferSize,0)}
            }""",start)
            if not args.baseline:
                assert (d["scripts"]>0)==(repetition==0),d
            results.append(d)
            p.locator("[data-dew=home]").tap()
        assert not errors,errors
        result=dict(cold=cold,home=home,warm=warm,firstRoom=results[0],reopen=results[1])
        print(index, cold["resources"],cold["bytes"],cold["readyMs"],warm["bytes"],warm["readyMs"],flush=True)
        return result
    finally:
        c.close()


def run(args):
    args.out.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(prefix="aoao-speed-") as directory:
        env=dict(os.environ,PORT="0",AOAO_PREVIEW_HOST="127.0.0.1",AOAO_DATA=directory,NODE_ENV="production")
        server=subprocess.Popen(["node","scripts/serve.mjs"],env=env,cwd=args.root,stdout=subprocess.PIPE,text=True)
        try:
            base="http://"+server.stdout.readline().strip().split(" ")[-1]+"/"
            assert base.startswith("http://127.0.0.1:")
            with sync_playwright() as pw, pw.chromium.launch() as browser:
                rows=[visit(browser,base,args,i) for i in range(args.runs)]
        finally:
            server.terminate()
            server.wait(timeout=10)
    aggregate={k:{f:median(r[k][f] for r in rows)
        for f,x in rows[0][k].items() if type(x) in (float,int)} for k in rows[0]}
    result={"engine":"Chromium","latencyMs":args.latency,"downloadBytesPerSec":args.rate,
            "runs":rows,"median":aggregate}
    (args.out/"results.json").write_text(json.dumps(result,indent=2),encoding="utf8")
    print("PASS",aggregate)


if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("out",type=Path)
    cli.add_argument("--runs",type=int,default=5)
    cli.add_argument("--root",type=Path,default=ROOT)
    cli.add_argument("--rate",type=int,default=1200000)
    cli.add_argument("--latency",type=int,default=60)
    cli.add_argument("--baseline",action="store_true")
    run(cli.parse_args())
