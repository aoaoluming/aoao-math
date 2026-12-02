"""Fresh visual-only review pack. Isolated saves; gestures use CDP touch."""
import pathlib,sys,json,time
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-ipad-review/round4-detail');out.mkdir(parents=True,exist_ok=True)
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

 seed(4,1);seen=set();touch('touchStart',point(float(pg.locator('[data-falling-x]').get_attribute('data-falling-x')),420))
 for i in range(500):
  touch('touchMove',point(float(pg.locator('[data-falling-x]').get_attribute('data-falling-x')),420));pg.wait_for_timeout(60)
  n=pg.locator('[data-hit="remove"]').count()
  if n and n not in seen:seen.add(n);snap('apples-caught-'+str(n))
  if n>=5:break
 touch('touchEnd');assert seen=={1,2,3,4,5},seen
 seed(6,1);a=pg.locator('[data-hit="supply"]').bounding_box();z=pg.locator('[data-hit="truck"]').bounding_box();assert a['x']+a['width']<=z['x']+1,(a,z)
 snap('truck-stock-separated')
 seed(8,3);before=pg.locator('[data-weekend="advance"] svg').evaluate('(e)=>getComputedStyle(e).opacity');tap('[data-weekend="advance"]');after=pg.locator('[data-weekend="advance"] svg').evaluate('(e)=>getComputedStyle(e).opacity');assert before==after=='1';snap('wrong-answer-clear-check')
 assert not errors,errors
 (out/'results.json').write_text(json.dumps({'caughtCounts':sorted(seen),'stockDoesNotOverlapTruck':True,'checkOpacityBeforeAfter':[before,after],'errors':errors},indent=2),encoding='utf8');b.close();print('PASS five caught counts, stock bounds and check opacity')
