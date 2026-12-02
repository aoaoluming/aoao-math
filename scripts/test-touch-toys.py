"""Exercise touch PointerEvents in an isolated Chromium context, never user saves."""
import json,pathlib
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-v3');out.mkdir(exist_ok=True)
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
  r=pg.locator(selector).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def touch(kind,xy=None):
  cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if xy is None else [{'x':xy[0],'y':xy[1],'id':1}]})
 def drag(start,end,cancel=False):
  touch('touchStart',start)
  for i in range(1,13):touch('touchMove',(start[0]+(end[0]-start[0])*i/12,start[1]+(end[1]-start[1])*i/12))
  touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(120)
 seed(2,1)
 drag(center('[data-part="roof"]'),coord(25,550));assert state()['a'].get('build',[])==[]
 drag(center('[data-part="roof"]'),center('[data-socket="roof"]'),True);assert state()['a'].get('build',[])==[];assert pg.locator('.part-in-hand').count()==0
 drag(center('[data-part="roof"]'),center('[data-socket="roof"]'));assert state()['a']['build']==['roof']
 resume(2);assert pg.locator('[data-part="roof"]').is_disabled()
 for part in ['wheels','sign']:drag(center(f'[data-part="{part}"]'),center(f'[data-socket="{part}"]'))
 assert pg.locator('[data-world="next"]').is_visible();pg.screenshot(path=str(out/'touch-assembled.png'))
 seed(2,4);pg.locator('.road-canvas').wait_for();drag(coord(250,330),coord(250,230));pg.wait_for_timeout(1000)
 assert float(pg.locator('.steer-bus').evaluate('(e)=>parseFloat(e.style.top)'))<35
 touch('touchStart',coord(220,250));pg.wait_for_timeout(2400);touch('touchEnd');distance=state()['a']['roadTrip']['distance'];assert distance>250
 resume(2);assert state()['a']['roadTrip']['distance']>=distance-2
 pg.screenshot(path=str(out/'touch-driving.png'))
 seed(3,1)
 touch('touchStart',coord(200,260))
 for x in range(202,552,2):touch('touchMove',coord(x,260))
 touch('touchEnd');partial=state()['a']['kitchen']['strokes'];assert len(partial)>10
 resume(3);assert len(state()['a']['kitchen']['strokes'])==len(partial)
 for y in range(190,410,35):drag(coord(210,y),coord(600,y))
 pg.screenshot(path=str(out/'touch-cream.png'));pg.locator('.kitchen-tool-next').click()
 touch('touchStart',coord(230,300));touch('touchEnd');assert state()['a']['kitchen']['cut']==[]
 for x in [230,500,770]:drag(coord(x-65,240),coord(x+65,360))
 assert state()['a']['kitchen']['cut']==[0,1,2];pg.screenshot(path=str(out/'touch-sliced.png'));pg.locator('.kitchen-tool-next').click()
 drag(center('[data-fruit="0"]'),coord(30,30));assert state()['a']['kitchen']['fruit']==[]
 for i,x in enumerate([300,420,530]):drag(center(f'[data-fruit="{i}"]'),coord(x,290))
 assert len(state()['a']['kitchen']['fruit'])==3
 resume(3);assert len(state()['a']['kitchen']['fruit'])==3;assert pg.locator('[data-world="next"]').is_visible()
 pg.screenshot(path=str(out/'touch-cake.png'));s=state();assert s['attempts']==0;assert s['balance']==3;assert not errors,errors
 (out/'touch-results.json').write_text(json.dumps({'engine':'Chromium CDP touch','checks':['wrong drop returns','pointercancel releases ghost','assembly refresh','steering moves bus','driving progress refresh','cream strokes refresh','tap does not slice','swipe slices','fruit drop and refresh','no math attempts or reward changes'],'errors':errors},ensure_ascii=False,indent=2),encoding='utf8')
 b.close();print('PASS real touch and refresh; no math attempts, balance unchanged')
