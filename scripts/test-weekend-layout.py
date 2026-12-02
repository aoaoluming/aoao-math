import json,pathlib,sys
from playwright.sync_api import sync_playwright
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium';out=pathlib.Path('docs/validation-weekend')/engine;out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=getattr(p,engine).launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True);pg=c.new_page();pg.set_default_timeout(12000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));results=[]
 for width,height in [(1024,768),(1180,820),(1366,1024),(1024,650)]:
  pg.set_viewport_size({'width':width,'height':height});pg.goto('http://127.0.0.1:4174',wait_until='domcontentloaded');pg.locator('#welcome-start').tap();pg.screenshot(path=str(out/f'home-{width}-{height}.png'))
  for level in range(4,9):
   for stage in [1,3]:
    pg.evaluate('''async ({level,stage})=>{const store=await import('./src/store.js'),am=await import('./src/adventure-model.js'),m=await import('./src/model.js');const s=await store.openStore();const r={id:m.uid(),level,step:stage===3?1:0,questions:am.adventureQuestions(level),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};r.adventure.weekend={version:1,stage,drafts:{}};s.runs={[r.id]:r};s.active=r.id;s.muted=true;await store.write(s)}''',{'level':level,'stage':stage})
    pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.weekend-board').wait_for();pg.wait_for_timeout(100)
    bounds=pg.evaluate('''()=>({scroll:document.documentElement.scrollWidth>innerWidth+1,buttons:[...document.querySelectorAll('.weekend-shell button')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,right:r.right}})})''')
    assert not bounds['scroll'];assert all(x['w']>=44 and x['h']>=44 and x['b']<=height+1 and x['right']<=width+1 for x in bounds['buttons']),bounds
    pg.screenshot(path=str(out/f'level-{level}-{stage}-{width}-{height}.png'));results.append([level,stage,width,height]);pg.locator('[data-weekend="home"]').tap()
 assert not errors,errors
 (out/'results.json').write_text(json.dumps({'engine':engine,'scenes':results,'errors':errors,'scope':'layout and touch navigation; no true iPad'},indent=2),encoding='utf8');print('PASS',engine,len(results),'scenes');b.close()
