"""Exercise touch PointerEvents in an isolated Chromium context, never user saves."""
import json,pathlib
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-child');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));cdp=c.new_cdp_session(pg)
 pg.add_init_script("window.audioRequests=[];HTMLMediaElement.prototype.play=function(){window.audioRequests.push(new URL(this.src).pathname);setTimeout(()=>this.onended?.(),30);return Promise.resolve()}")
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 def seed(level,beat):
  pg.evaluate('''async ({level,beat})=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),store=await import('./src/store.js');let s=await store.openStore();s.muted=true;let r={id:m.uid(),level,step:0,questions:am.adventureQuestions(level),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};r.adventure.beat=beat;s.runs={[r.id]:r};s.active=r.id;await store.write(s)}''',{'level':level,'beat':beat});resume(level)
 def resume(level):
  pg.reload();pg.locator('#welcome-start').click();pg.locator('#welcome-start').wait_for(state='detached')
  pg.locator(f'[data-level="{level}"]').click();pg.locator('.world-stage').wait_for()
 def state():
  pg.wait_for_timeout(150);return pg.evaluate("async()=>{let s=await (await import('./src/store.js')).openStore();return {a:s.runs[s.active].adventure,balance:s.balance,attempts:s.events.filter(e=>e.type==='attempt').length}}")
 def coord(x,y):
  r=pg.locator('.world-stage').bounding_box();return (r['x']+x/1000*r['width'],r['y']+y/600*r['height'])
 def center(selector):
  r=pg.locator(selector).first.bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def touch(kind,xy=None):
  cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if xy is None else [{'x':xy[0],'y':xy[1],'id':1}]})
 def drag(start,end,cancel=False):
  touch('touchStart',start)
  for i in range(1,13):touch('touchMove',(start[0]+(end[0]-start[0])*i/12,start[1]+(end[1]-start[1])*i/12))
  touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(250)
 for beat,label in [(3,'addition'),(6,'subtraction')]:
  seed(2,beat)
  pg.evaluate("async()=>{const st=await import('./src/store.js'),am=await import('./src/adventure-model.js'),s=await st.openStore();s.muted=false;s.runs[s.active].questions=am.adventureQuestionVariants(2)[0];await st.write(s)}")
  resume(2);pg.wait_for_timeout(600)
  assert pg.locator('.pictorial-math .count-child').count()==6
  assert pg.locator('.original .count-child').count()==4
  assert pg.locator('.joining .count-child' if label=='addition' else '.leaving .count-child').count()==2
  check=pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();const q=s.runs[s.active].questions[s.runs[s.active].step];const m=await(await fetch('./assets/audio/manifest.json')).json();return {prompt:q.prompt,file:m[q.prompt],played:window.audioRequests}}")
  assert check['file'] and any(x.endswith(check['file']) for x in check['played']),check
  pg.locator('[data-world="repeat"]').click();pg.wait_for_timeout(100)
  assert pg.evaluate('window.audioRequests.at(-1)').endswith(check['file'])
  pg.locator('[data-count-child]').first.tap();assert pg.locator('.count-child.counted').count()==1
  pg.screenshot(path=str(out/(label+'.png')))
  saved=pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();return s.runs[s.active].questions}")
  resume(2);assert saved==pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();return s.runs[s.active].questions}")
 assert not errors,errors
 (out/'math-results.json').write_text(json.dumps({'checks':['4+2 renders two countable groups','6-2 keeps departure visually separate','entry requests exact recorded Mandarin audio','repeat requests question audio','touch count highlights object','refresh preserves exact questions'],'errors':errors},ensure_ascii=False,indent=2),encoding='utf8')
 b.close();print('PASS picture arithmetic and audio request consistency')
