"""Exercise touch PointerEvents in an isolated Chromium context, never user saves."""
import json,pathlib
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-child');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));cdp=c.new_cdp_session(pg)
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
 seed(1,0);pg.locator('[data-world="bag"]').click();assert pg.locator('[data-choice]').count()==2;pg.screenshot(path=str(out/'intro.png'))
 seed(1,1);assert pg.locator('.route-node').count()==0
 touch('touchStart',coord(400,400));touch('touchEnd');pg.wait_for_timeout(1000)
 assert state()['a']['mapPosition'][0]>390
 pg.screenshot(path=str(out/'map.png'))
 touch('touchStart',coord(820,125));touch('touchEnd');pg.wait_for_timeout(1700)
 assert pg.locator('.pond-canvas').count()==1
 before=state()['a']['exploration'];drag(center('[data-grain="1"]'),coord(500,300));pg.wait_for_timeout(300)
 assert state()['a']['exploration']>before;assert pg.locator('[data-grain="1"]').get_attribute('aria-pressed')=='true'
 before=state()['a']['exploration'];drag(center('[data-grain="0"]'),coord(500,300),True)
 assert state()['a']['exploration']==before;assert pg.locator('.food-in-hand').count()==0
 pg.screenshot(path=str(out/'pond.png'))
 seed(2,4)
 drag(center('.road-controls'),coord(50,430));pg.wait_for_timeout(400)
 pg.screenshot(path=str(out/'driving.png'))
 seed(1,5)
 drag(center('.shared-tray [data-from]'),center('[data-bowl="0"]'));assert state()['a']['tasks'][next(iter(state()['a']['tasks']))]['bowls']==[1,0]
 drag(center('[data-bowl="0"] [data-from]'),center('[data-bowl="1"]'));assert state()['a']['tasks'][next(iter(state()['a']['tasks']))]['bowls']==[0,1]
 drag(center('[data-bowl="1"] [data-from]'),center('[data-bowl="tray"]'));assert state()['a']['tasks'][next(iter(state()['a']['tasks']))]['bowls']==[0,0]
 pg.screenshot(path=str(out/'split.png'))
 seed(3,1)
 pg.evaluate("async()=>{let st=await import('./src/store.js'),s=await st.openStore();s.runs[s.active].adventure.kitchen={version:1,phase:2,strokes:[],cut:[0,1,2],fruit:[{x:300,y:290,kind:0}]};await st.write(s)}");resume(3)
 drag(coord(300,290),coord(500,280));assert state()['a']['kitchen']['fruit'][0]['x']>490
 drag(coord(500,280),coord(850,290));assert state()['a']['kitchen']['fruit']==[]
 pg.screenshot(path=str(out/'cake.png'))
 s=state();assert s['attempts']==0;assert s['balance']==3;assert not errors,errors
 (out/'results.json').write_text(json.dumps({'checks':['map tap destination','tap pond enters','two recognizable food choices','drag food feeds','cancel does not feed','no math attempts or currency change','bowl to bowl transfer','fruit reposition and return','drag pet feeding deducts once'],'errors':errors},ensure_ascii=False,indent=2),encoding='utf8')
 pg.locator('[data-world="home"]').click();pg.wait_for_timeout(300)
 drag(center('.pet-carrot-basket'),center('.rabbit-button'));pg.wait_for_timeout(500)
 pet=pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();return {fed:s.pet.fed,balance:s.balance}}")
 assert pet=={'fed':1,'balance':2},pet
 pg.screenshot(path=str(out/'pet.png'))
 assert not errors,errors
 b.close();print('PASS direct map and pond touch')

