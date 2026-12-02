import json,pathlib,sys,os
from playwright.sync_api import sync_playwright
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
if engine=='webkit':os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(pathlib.Path('.tools/pw-browsers').resolve())
out=pathlib.Path('docs/validation-v3/webkit' if engine=='webkit' else 'docs/validation-v2');out.mkdir(parents=True,exist_ok=True);results=[]
with sync_playwright() as p:
 b=getattr(p,engine).launch(headless=True)
 for width,height in [(1024,768),(1180,820),(1366,1024),(1024,650)]:
  c=b.new_context(viewport={'width':width,'height':height},has_touch=True,is_mobile=True)
  pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
  for level,beat,label in [(1,0,'family'),(2,1,'workshop'),(2,2,'bus'),(2,4,'driving'),(2,5,'exit'),(2,3,'number'),(3,1,'cake'),(3,3,'hidden'),(3,5,'split')]:
   pg.evaluate('''async ({level,beat})=>{let m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),store=await import('./src/store.js');let s=await store.openStore();s.muted=true;let r={id:m.uid(),level,step:0,questions:am.adventureQuestions(level),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};r.adventure.beat=beat;s.runs={[r.id]:r};s.active=r.id;await store.write(s)}''',{'level':level,'beat':beat})
   pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.wait_for_timeout(250)
   metrics=pg.evaluate('''()=>{let box=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};return {scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,innerWidth,innerHeight,stage:box(document.querySelector('.world-stage')),buttons:[...document.querySelectorAll('.world-shell button')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.drive-town')).map(e=>({label:e.getAttribute('aria-label')||e.textContent,...box(e)}))}}''')
   bad=[x for x in metrics['buttons'] if x['x']< -1 or x['y']< -1 or x['x']+x['w']>width+1 or x['y']+x['h']>height+1]
   assert not bad,(width,height,label,bad)
   assert metrics['scrollWidth']<=width+1,(width,label,metrics)
   assert metrics['scrollHeight']<=height+1,(height,label,metrics['scrollHeight'])
   if label=='family':
    sizes=pg.locator('.intro-family .walker svg').evaluate_all('(es)=>es.map(e=>({name:e.getAttribute("aria-label"),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))')
    assert sizes[0]['width']/sizes[2]['width']>1.45,sizes
   if width in [1024,1366] and height!=650:pg.screenshot(path=str(out/f'ipad-{width}-{label}.png'))
   results.append({'viewport':[width,height],'stage':label,'overflow':False,'buttons':len(metrics['buttons'])})
  assert not errs,errs
  c.close()
 # Portrait cue and WebKit availability
 c=b.new_context(viewport={'width':768,'height':1024},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');assert pg.locator('.rotate-device').is_visible();c.close()
 b.close()
(out/'tablet-layout-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
print('PASS tablet layout:',len(results),'scenes; dad > 1.45x Bluey; portrait cue')
