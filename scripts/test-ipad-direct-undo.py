"""Fresh visual-only review pack. Isolated saves; gestures use CDP touch."""
import pathlib,sys,json,time
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-ipad-review/direct-undo');out.mkdir(parents=True,exist_ok=True)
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

 def state():return pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();const r=s.runs[s.active];return {d:r.adventure.weekend.drafts[r.adventure.weekend.stage],attempts:s.events.filter(e=>e.type==='attempt').length}}")
 def fixture(fields):
  pg.evaluate("async(fields)=>{const st=await import('./src/store.js'),s=await st.openStore(),r=s.runs[s.active];Object.assign(r.adventure.weekend.drafts[r.adventure.weekend.stage],fields);await st.write(s)}",fields)
  pg.reload();tap('#welcome-start');pg.locator('#welcome-start').wait_for(state='detached');tap(f'[data-level="{level}"]')
 checks=[]
 for level in range(4,9):
  seed(level,1)
  if level==4:fixture({'count':3})
  if level==5:fixture({'items':[1,0,0,0,0,0]})
  if level==6:fixture({'count':3,'load':0})
  if level==7:fixture({'plates':[2,0]})
  if level==8:fixture({'items':[1,0,0,0,0,0]})
  selector={4:'[data-hit="remove"]',5:'[data-hit="wash"]',6:'[data-hit="remove"]',7:'[data-hit="unpress"]',8:'[data-hit="rehang"]'}[level]
  before=state();tap(selector);after=state()
  for k in ['count','items','load','plates']:assert before['d'][k]==after['d'][k],(level,'tap changed',k)
  assert before['attempts']==after['attempts'];checks.append([level,'tap counts without removal or math attempt'])
  start=center('[data-hit="mud"]') if level==5 else center(selector)
  end=point(*{4:(500,250),5:(285,225),6:(80,220),7:(300,65),8:(220,240)}[level])
  drag(start,end,cancel=True);after=state()
  for k in ['count','items','load','plates']:assert before['d'][k]==after['d'][k],(level,'cancel',k)
  drag(start,end,'drag-back-'+str(level));after=state()
  key={4:'count',5:'items',6:'count',7:'plates',8:'items'}[level];assert after['d'][key]!=before['d'][key],(level,'drag did not undo',after)
  assert before['attempts']==after['attempts'];checks.append([level,'drag return commits; cancellation restores; no math attempt'])
  pg.reload();tap('#welcome-start');pg.locator('#welcome-start').wait_for(state='detached');tap(f'[data-level="{level}"]');assert state()['d'][key]==after['d'][key]
 assert not errors,errors
 (out/'results.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2),encoding='utf8');b.close();print('PASS direct undo',len(checks))
