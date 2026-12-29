import pathlib,json
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-weekend/safety');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(10000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script("window.audioRequests=[];HTMLMediaElement.prototype.play=function(){window.audioRequests.push(new URL(this.src).pathname);setTimeout(()=>this.onended?.(),30);return Promise.resolve()}")
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 def seed(level,stage):
  pg.evaluate('''async ({level,stage})=>{const st=await import('./src/store.js'),am=await import('./src/adventure-model.js'),m=await import('./src/model.js');const s=await st.openStore();const r={id:m.uid(),level,step:stage===3?1:0,questions:am.adventureQuestions(level),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};r.adventure.weekend={version:1,stage,drafts:{}};s.runs={[r.id]:r};s.active=r.id;s.muted=false;await st.write(s)}''',{'level':level,'stage':stage})
  pg.reload();pg.locator('#welcome-start').tap();pg.locator('#welcome-start').wait_for(state='detached');pg.locator(f'[data-level="{level}"]').tap();pg.locator('.weekend-board').wait_for();pg.wait_for_timeout(150)
 def state():return pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();const r=s.runs[s.active];return {r,d:r.adventure.weekend.drafts[r.adventure.weekend.stage],attempts:s.events.filter(e=>e.type==='attempt').length}}")
 def pos(x,y):
  r=pg.locator('.weekend-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k,'id':1}
 def evt(kind,points=[]):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
 checks=[]
 for level in range(4,9):
  for stage in [1,3]:
   seed(level,stage);data=state();q=data['r']['questions'][0 if stage==1 else 1]
   filename=pg.evaluate('(prompt)=>fetch("./assets/audio/manifest.json").then(r=>r.json()).then(m=>m[prompt])',q['prompt']);assert filename;assert pg.evaluate('window.audioRequests').pop().endswith(filename)
   pg.locator('[data-weekend="repeat"]').tap();pg.wait_for_timeout(80);assert pg.evaluate('window.audioRequests').pop().endswith(filename);checks.append([level,stage,'entry and replay audio'])
  seed(level,1);before=state();a,z=({4:((500,420),(700,420)),5:((260,225),(308,230)),6:((300,365),(630,365)),7:((350,255),(350,255)),8:((190,195),(250,195))})[level]
  evt('touchStart',[pos(*a)]);evt('touchMove',[pos(*z)]);evt('touchCancel');pg.wait_for_timeout(150);after=state()
  for field in ['count','items','load','plates','truckX','basketX']:assert after['d'][field]==before['d'][field],(level,field)
  assert after['attempts']==before['attempts'];checks.append([level,'pointercancel restores objects'])
  # A second contact must neither seize the object nor scroll the document.
  primary=pos(*a);secondary=pos(930,180);secondary['id']=2;evt('touchStart',[primary]);evt('touchStart',[primary,secondary]);secondary=pos(950,420);secondary['id']=2;evt('touchMove',[primary,secondary]);evt('touchCancel');pg.wait_for_timeout(120);assert pg.evaluate('scrollY')==0;assert state()['attempts']==before['attempts'];checks.append([level,'second finger ignored, no math error or scroll'])
  pg.locator('[data-weekend="home"]').tap();pg.locator('.weekend-board').wait_for(state='detached');assert pg.locator('.weekend-board').count()==0;assert pg.locator('.direct-drag-ghost').count()==0
 assert not errors,errors
 (out/'results.json').write_text(json.dumps({'checks':checks,'errors':errors,'scope':'emulated touch and requested local audio, not ear verification or iPad hardware'},ensure_ascii=False,indent=2),encoding='utf8');print('PASS',len(checks),'audio/cancel/multitouch checks');b.close()
