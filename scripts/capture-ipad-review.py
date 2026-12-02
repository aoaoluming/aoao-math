"""Fresh visual-only review pack. Isolated saves; gestures use CDP touch."""
import pathlib,sys,json,time
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-ipad-review')/(sys.argv[1] if len(sys.argv)>1 else 'round1');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(12000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script('''document.addEventListener('DOMContentLoaded',()=>{let d=document.createElement('div');d.id='review-touch';d.style.cssText='position:fixed;width:42px;height:42px;border:3px solid #f9be4a;border-radius:50%;background:#ffc74a33;pointer-events:none;z-index:99999;display:none;transform:translate(-50%,-50%)';document.body.append(d);for(const t of ['pointerdown','pointermove'])document.addEventListener(t,e=>{if(e.buttons){d.style.display='block';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';}},true);for(const t of ['pointerup','pointercancel'])document.addEventListener(t,()=>d.style.display='none',true);});''')
 def snap(name):pg.screenshot(path=str(out/(name+'.png')))
 def touch(kind,xy=None):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if xy is None else [{'x':xy[0],'y':xy[1],'id':1}]})
 def center(sel):
  r=pg.locator(sel).first.bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def tap(sel):touch('touchStart',center(sel));pg.wait_for_timeout(70);touch('touchEnd');pg.wait_for_timeout(320)
 def point(x,y):
  sel='.weekend-board' if pg.locator('.weekend-board').count() else '.world-stage';r=pg.locator(sel).bounding_box()
  if sel=='.world-stage':return r['x']+x/1000*r['width'],r['y']+y/600*r['height']
  k=min(r['width']/1000,r['height']/540);return r['x']+(r['width']-1000*k)/2+x*k,r['y']+(r['height']-540*k)/2+y*k
 def drag(a,z,name=None,cancel=False):
  touch('touchStart',a)
  for i in range(1,19):touch('touchMove',(a[0]+(z[0]-a[0])*i/18,a[1]+(z[1]-a[1])*i/18))
  if name:snap(name)
  touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(180)
 pg.goto('http://127.0.0.1:4174',wait_until='domcontentloaded');tap('#welcome-start');pg.locator('#welcome-start').wait_for(state='detached');snap('01-home-entries')
 drag(center('.pet-carrot-basket'),center('.rabbit-button'),'02-pet-carrot-in-hand');pg.wait_for_timeout(500);snap('03-pet-eating');pg.wait_for_timeout(2500)
 def seed(level,phase):
  pg.evaluate('''async ({level,phase})=>{const st=await import('./src/store.js'),am=await import('./src/adventure-model.js'),m=await import('./src/model.js');const s=await st.openStore();let r={id:m.uid(),level,step:0,questions:am.adventureQuestionVariants(level)[0],startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};if(level>=4)r.adventure.weekend={version:1,stage:phase,drafts:{}};else r.adventure.beat=phase;s.runs={[r.id]:r};s.active=r.id;s.muted=false;await st.write(s)}''',{'level':level,'phase':phase})
  pg.reload();tap('#welcome-start');pg.locator('#welcome-start').wait_for(state='detached');tap(f'[data-level="{level}"]');pg.locator('.weekend-board' if level>=4 else '.world-stage').wait_for()
 seed(1,1);snap('04-park-map');touch('touchStart',point(820,125));touch('touchEnd');pg.wait_for_timeout(1800);drag(center('[data-grain="1"]'),point(500,300),'05-pond-drag-food');snap('06-pond-after-feed')
 seed(2,1);snap('07-workshop-before');drag(center('[data-part="roof"]'),point(70,90),'08-workshop-wrong-place');snap('09-workshop-returned');drag(center('[data-part="roof"]'),center('[data-socket="roof"]'));snap('10-workshop-fitted')
 seed(2,4);touch('touchStart',center('.steer-bus'));touch('touchMove',point(300,430));pg.wait_for_timeout(1000);snap('11-driving-held');touch('touchEnd');pg.wait_for_timeout(900);snap('12-driving-released')
 seed(3,1);snap('13-kitchen-before');drag(point(220,280),point(580,280),'14-kitchen-spread');snap('15-kitchen-after')
 seed(2,3);snap('16-addition-math');tap('[data-world="repeat"]')
 seed(1,5);drag(center('.shared-tray [data-from]'),center('[data-bowl="0"]'),'17-math-food-in-hand');snap('18-math-food-placed')
 seed(4,1);snap('19-apples-before');x=float(pg.locator('[data-falling-x]').get_attribute('data-falling-x'));touch('touchStart',point(x,420))
 for i in range(40):
  x=float(pg.locator('[data-falling-x]').get_attribute('data-falling-x'));touch('touchMove',point(x,420));pg.wait_for_timeout(80)
 snap('20-apples-held');touch('touchEnd');snap('21-apples-countable')
 seed(5,1);snap('22-wash-before')
 for i in range(6):drag(point(262,225),point(308,235),'23-wash-finger' if i==1 else None)
 snap('24-wash-clean');drag(point(900,420),point(285,225));snap('25-wash-retry')
 seed(6,1);snap('26-truck-before');tap('[data-hit="supply"]');snap('27-truck-loaded');drag(point(300,365),point(640,365),'28-truck-driving');tap('rect[data-hit="tip"]');snap('29-truck-unloaded')
 seed(7,1);snap('30-press-before');touch('touchStart',center('[data-hit="press"][data-i="0"]'));pg.wait_for_timeout(240);snap('31-press-held');touch('touchEnd');pg.wait_for_timeout(150);snap('32-press-cookie')
 seed(8,1);snap('33-rope-before');drag(point(190,195),point(250,195),'34-rope-swipe');snap('35-rope-falling');pg.wait_for_timeout(500);snap('36-rope-landed');drag(center('[data-hit="rehang"][data-i="0"]'),point(220,240));snap('37-rope-reset')
 seed(8,3);tap('[data-weekend="advance"]');snap('38-wrong-answer');drag(point(190,195),point(250,195));drag(point(280,195),point(340,195));tap('[data-weekend="advance"]');snap('39-answer-ready');tap('[data-weekend="advance"]');pg.locator('.weekend-ending').wait_for();snap('40-complete');tap('[data-weekend="home"]');pg.locator('[data-level="8"]').wait_for();snap('41-home-return')
 assert not errors,errors
 (out/'capture-check.json').write_text(json.dumps({'errors':errors,'touch':'CDP','scope':'fresh screenshots with current build; seeded intermediate scenes; not a child or physical iPad'},indent=2),encoding='utf8');b.close();print('Captured',len(list(out.glob('*.png'))),'fresh frames')

