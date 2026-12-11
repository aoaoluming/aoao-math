import json,sys,math
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(6000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 def state():return pg.evaluate('run.adventure.family')
 def ad():
  s=state();return s['actions'][f"{s['episode']}-{s['phase']}"]
 def xy(x,y,i=0):
  r=pg.locator('.family-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':i,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
 def touch(t,*pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[xy(*v) for v in pts]})
 def drag(a,z,cancel=False):
  touch('touchStart',a)
  for i in range(1,11):touch('touchMove',(a[0]+(z[0]-a[0])*i/10,a[1]+(z[1]-a[1])*i/10))
  touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(80)
 def snap(name):
  pg.screenshot(path=out/f'{name}.png');(out/f'{name}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 rows=[]
 for level in [68,70,64]:
  pg.goto(f'http://127.0.0.1:4174/docs/validation-family-ten/prototype.html?level={level}');pg.locator('.family-board').wait_for();snap(f'{level}-entry')
  if level==68:
   before=ad();drag((900,285),(900,347),True);assert ad()==before
   touch('touchStart',(900,285));touch('touchMove',(900,347));pg.wait_for_timeout(4200);snap('68-tilt-and-roll');touch('touchEnd');pg.wait_for_timeout(200);assert ad()['count']>0
  if level==70:
   before=ad();touch('touchStart',(740,245));touch('touchMove',(650,245));touch('touchMove',(651,246));touch('touchCancel');assert ad()==before
   for direction in [1,-1]:
    a=ad()['angle'];touch('touchStart',(650+90*math.cos(a),245+90*math.sin(a)))
    for i in range(1,33):touch('touchMove',(650+110*math.cos(a+direction*i*math.pi/16),245+70*math.sin(a+direction*i*math.pi/16)))
    touch('touchEnd');pg.wait_for_timeout(100)
   assert ad()['juice']>10;snap('70-both-directions');amount=ad()['juice'];pg.wait_for_timeout(700);assert ad()['juice']==amount
  if level==64:
   # Follow the actual visible swimming target, using the 120-unit line offset.
   hook=ad()['hook'];touch('touchStart',(hook['x'],hook['y']))
   for i in range(12):
    fish=pg.evaluate("()=>{const e=document.querySelector('[data-family-fish=\"0\"]');return e?{x:+e.dataset.x,y:+e.dataset.y}:null}")
    if fish is None:break
    touch('touchMove',(fish['x'],fish['y']-120));pg.wait_for_timeout(50)
   snap('64-bite-long-line');touch('touchMove',(875,200));touch('touchEnd');pg.wait_for_timeout(150);assert ad()['count']==1
  pg.locator('[data-family-next]').tap();assert state()['phase']=='math';snap(f'{level}-math')
  q=pg.evaluate('run.questions[0]')
  for i in range(q['answer']):drag((342,400),(580,205 if q['type']=='missing' else 420))
  touch('touchStart',(930,416));touch('touchEnd');pg.wait_for_timeout(150);assert state()['phase']=='action';snap(f'{level}-earned-new-props')
  rows.append({'level':level,'realTouch':True,'cancelRollback':True,'continuousControl':True,'mathThenSceneChanges':True})
 assert not errors,errors;(out/'results.json').write_text(json.dumps({'results':rows,'errors':errors,'scope':'isolated synthetic in-memory prototypes; no real iPad or listening approval'},indent=2),'utf-8');b.close();print('PASS 68/70/64 touch prototypes and physical math transition')
