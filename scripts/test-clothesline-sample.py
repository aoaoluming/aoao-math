"""Touch the clothesline sample with an isolated session and collect live frames."""
import argparse
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'aoao-sample-clothesline-v1'


class ProjectFiles(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def exercise(browser, base, out, width=1180, height=820):
    ctx = browser.new_context(has_touch=True, is_mobile=True, viewport=dict(width=width,height=height))
    pg = ctx.new_page()
    pg.set_default_timeout(7000)
    errors = []
    pg.on('pageerror', lambda error: errors.append(str(error)))
    pg.goto(base+'/docs/validation-courtyard/prototype.html')
    cdp = ctx.new_cdp_session(pg)

    def state():
        return pg.evaluate('k => JSON.parse(sessionStorage.getItem(k))', KEY)

    def touch(kind, points):
        convert = """points=>points.map(([x,y,id])=>{
          const p=new DOMPoint(x,y).matrixTransform(document.querySelector('#yard').getScreenCTM());
          return {x:p.x,y:p.y,id:id||0};
        })"""
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':pg.evaluate(convert,points)})

    def drag(start, end, cancel=False, second=False, steps=6):
        touch('touchStart',[start])
        for step in range(1,steps+1):
            t=step/steps
            here=[start[0]*(1-t)+end[0]*t,start[1]*(1-t)+end[1]*t]
            touch('touchMove',[here,[630,330,1]] if second and step>2 else [here])
            if second and step==2:
                touch('touchStart',[here,[700,350,1]])
                touch('touchMove',[here,[630,330,1]])
                # Keep both contacts down until the owner reaches the drop.
        touch('touchCancel' if cancel else 'touchEnd',[])

    def snap(name):
        pg.wait_for_timeout(700)
        pg.screenshot(path=out/(name+'.png'))
        (out/(name+'.svg')).write_text(pg.evaluate((ROOT/'scripts/export-screen-vector.js').read_text('utf-8-sig')),'utf-8')

    def move_peg(pid, slot, cancel=False, second=False):
        spread=state()['spread']
        center=490+(slot//2-.5)*(167+spread*.55)
        x=center+(-56 if slot%2==0 else 56)
        drag([240+pid*72,362],[x,170],cancel,second)

    snap('01-free')
    drag([839,222],[878,222],True)
    assert state() is None
    drag([839,222],[889,222],second=True)
    assert state()['pulls']==1
    pg.locator('#next').tap()
    assert state()['phase']=='math'
    snap('02-math')
    pg.locator('#next').tap()
    assert state()['attempts'][-1]['correct'] is False
    snap('03-retry')
    move_peg(0,0,True)
    drag([240,362],[70,90])
    assert not state()['placements']
    move_peg(0,0,second=True)
    assert state()['placements']==[0], state()
    pg.reload()
    assert state()['placements']==[0], state()
    move_peg(1,1)
    move_peg(2,2)
    move_peg(3,3)
    assert state()['phase']=='math' and len(state()['attempts'])==1
    snap('04-filled')
    pg.locator('#next').tap()
    assert state()['phase']=='wind'
    p=808+state()['spread']
    touch('touchStart',[[p,222]])
    touch('touchMove',[[p,265]])
    snap('05-wind')
    touch('touchEnd',[])
    drag([p,222],[p,186])
    assert state()['shakes']==2
    snap('06-next')
    pg.locator('#next').tap()
    assert pg.locator('#again').is_visible()
    snap('07-ending')
    assert not errors,errors
    ctx.close()
    return {'viewport':[width,height],'firstFinger':True,'cancel':True,'invalidDrop':True,
            'explicitWrongThenCorrect':True,'reloadWithPeg':True,'repeatedWind':True,'errors':errors}


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    handler=functools.partial(ProjectFiles,directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(timeout=15000)
        try:
            res=exercise(browser,f'http://127.0.0.1:{server.server_port}',args.output)
            (args.output/'results.json').write_text(json.dumps(res,indent=2),'utf8')
            print('PASS isolated CDP clothesline sample')
        finally:
            browser.close()
            server.shutdown()


if __name__=='__main__':
    main()
