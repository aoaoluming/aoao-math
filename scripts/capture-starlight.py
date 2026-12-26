"""Render the production wardrobe on fresh local pages and audit thumbnail bounds."""
import argparse
import json
from pathlib import Path

from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("out", type=Path)
parser.add_argument("--engine", choices=["chromium", "webkit"], default="chromium")
parser.add_argument("--url", default="http://127.0.0.1:4174/")
args = parser.parse_args()
args.out.mkdir(exist_ok=True, parents=True)

with sync_playwright() as pw:
    browser = getattr(pw, args.engine).launch()
    page = browser.new_page(viewport=dict(width=1050, height=1320), reduced_motion="reduce")
    quiet_playback(page)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text[:300]) if msg.type == "error" else None)
    page.goto(args.url)
    page.locator("#welcome-start").wait_for()
    page.evaluate("""async () => {
      const {rabbit} = await import('./src/art.js');
      const {storyLight} = await import('./src/story-light.js');
      const {dressRabbit} = await import('./src/pet-companion.js');
      const {studioPages,wornLook,tryPiece} = await import('./src/starlight/studio-model.js');
      const {wardrobeItems,itemIcon} = await import('./src/wardrobe-art.js');
      const items = Object.values(wardrobeItems);
      document.body.innerHTML = storyLight(wardrobeItems)+'<div id="sheet"></div>';
      const sheet = document.querySelector('#sheet');
      window.measure = index => {
        const batch = items.slice(index,index+50);
        sheet.innerHTML = batch.map(o=>itemIcon(o.id)).join("");
        return Array.from(sheet.children,(svg,i)=>{
          const b=svg.getBBox(), v=svg.viewBox.baseVal;
          const pad = [b.x-v.x,b.y-v.y,v.width+v.x-b.width-b.x,v.height+v.y-b.height-b.y];
          return {id:batch[i].id,newItem:!!batch[i].starlight,pad};
        });
      };
      const card=(name,art)=>'<div class="sample">'+art+'<span>'+name+'</span></div>';
      const looks=studioPages("sets").slice(0,40).flat();
      const scarves=studioPages("scarves").flat();
      window.paint=(mode,part)=>{
        const swatches=mode==='swatches', columns=swatches ? 8 : 5;
        sheet.className=swatches ? 'flat' : '';
        sheet.style.gridTemplateColumns='repeat('+columns+',1fr)';
        const list = mode==='sets' ? looks.slice(part*25,part*25+25) :
          mode==='scarves' ? scarves.slice(part*20,part*20+20) :
          items.filter(o=>o.starlight && o.slot===part);
        sheet.innerHTML=list.map(o=>card(o.name,swatches ? itemIcon(o.id) : rabbit())).join("");
        if (!swatches) {
          sheet.querySelectorAll('.rabbit-art').forEach((svg,n)=>{
            const item=list[n];
            const look=mode==='sets'?tryPiece({},item):{scarf:item.id};
            dressRabbit(svg,wornLook(look));
            if(svg.querySelectorAll('[data-wear-item]').length!==Object.keys(look).length)
              throw Error(item.id);
          });
        }
        return list.map(o=>o.id);
      };
    }""")
    page.add_style_tag(content="""
      #sheet {position:absolute;left:0;top:0;width:1050px;display:grid;
        gap:7px;padding:10px;background:#d5eae7;box-sizing:border-box}
      #sheet .sample {display:grid;place-items:center;text-align:center;grid-template-rows:222px 28px;
        background:#fffaf0;color:#6c4351;border-radius:15px;font-size:17px;font-weight:600}
      #sheet .sample>svg {width:100%;height:100%;animation:none}
      #sheet * {animation:none!important}
      #sheet.flat .sample {grid-template-rows:92px 24px;font-size:13px}
    """)
    bounds = []
    while True:
        batch = page.evaluate("i=>measure(i)", len(bounds))
        bounds.extend(batch)
        if len(batch) < 50:
            break
    assert len(bounds) == 1450
    failures = [row for row in bounds if min(row["pad"]) < 0.99]
    results = {"engine":args.engine, "measured":len(bounds), "underOnePixel":failures}
    for mode, parts in [("sets", range(8)), ("scarves", range(2)),
                        ("swatches", ["head","ear","neck","chest","wrist","scarf","shoes"])]:
        for part in parts:
            ids = page.evaluate("([a,b])=>paint(a,b)", [mode, part])
            assert len(set(ids)) == len(ids)
            name = f"{mode}-{part}"
            if mode == "swatches" and part=="shoes":
                page.set_viewport_size(dict(width=1050, height=3400))
            page.locator("#sheet").screenshot(path=args.out / f"{name}.jpg", quality=92)
    results["errors"] = errors
    (args.out/"bounds.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    print("Bounds",len(bounds),"new failures",[row for row in failures if row["newItem"]][:5], "errors",errors[:5])
    browser.close()
    assert not any(row["newItem"] for row in failures)
    assert not errors, errors[:10]
