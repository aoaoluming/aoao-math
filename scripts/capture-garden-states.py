import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 for index in [1,3]:
  pg.evaluate("""async index=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js'),gm=await import('./src/garden-challenge-model.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level:63,step:index,questions:gm.gardenVariants()[1],startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(63)};r.adventure.garden.index=index;r.adventure.garden.lives=3;r.adventure.garden.hits=2;s.runs[r.id]=r;s.active=r.id;await st.write(s)}""",index);pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="63"]').tap();pg.locator('.garden-board').wait_for();pg.screenshot(path=out/f'question-{index}.png');(out/f'question-{index}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 q=pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore(),r=s.runs[s.active];return r.questions[r.adventure.garden.index]}");wrong=next(x for x in q['options'] if x!=q['answer']);pg.locator(f'[data-garden-answer="{wrong}"]').tap();pg.wait_for_function("()=>document.querySelector('[data-garden-stolen]')");pg.wait_for_timeout(450)
 for name,delay in [('steal-mid',0),('steal-retreat',350)]:
  pg.wait_for_timeout(delay);pg.screenshot(path=out/f'{name}.png');(out/f'{name}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 b.close();print('Captured new addition/subtraction and actual theft movement')
