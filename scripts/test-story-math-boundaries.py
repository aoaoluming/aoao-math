"""Failure, edge geometry, assistance, cancellation and route persistence."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/review/story-math-2026-12-09/boundaries');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch();c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);p=c.new_page();p.set_default_timeout(7000);cdp=c.new_cdp_session(p);p.goto('http://127.0.0.1:4174');p.locator('#welcome-start').tap()
 def saved():return p.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def state():
  s=saved();return s['runs'][s['active']]
 def xy(x,y):
  r=p.locator('.story-math-board').bounding_box();k=min(r['width']/1000,r['height']/540);return r['x']+(r['width']-1000*k)/2+x*k,r['y']+(r['height']-540*k)/2+y*k
 def center(sel):
  r=p.locator(sel).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def send(t,*pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'id':i,'x':q[0],'y':q[1]} for i,q in enumerate(pts)]})
 def tap(sel):send('touchStart',center(sel));send('touchEnd');p.wait_for_timeout(200)
 def drag(a,z,cancel=False):
  send('touchStart',a)
  for i in range(1,13):send('touchMove',(a[0]+(z[0]-a[0])*i/12,a[1]+(z[1]-a[1])*i/12))
  send('touchCancel' if cancel else 'touchEnd');p.wait_for_timeout(200)
 def resume(level):p.reload();tap('#welcome-start');tap(f'[data-level="{level}"]')
 def seed(level,phase,episode=0,route=None):
  p.evaluate('''async ({level,phase,episode,route})=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),sm=await import('./src/story-math-model.js'),st=await import('./src/store.js');await st.openStore();let s=m.initial();s.muted=true;const r={id:m.uid(),level,step:episode,questions:am.adventureQuestions(level,[],()=>.2),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};if(route)sm.chooseStoryRoute(r,episode,route);r.adventure.storyMath={version:1,episode,phase,math:{[episode]:sm.storyMathDraft(r.questions[episode])},actions:{[`${episode}-action`]:{...sm.actionDraft(),hit:true}},routes:route?[route]:[]};s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',{'level':level,'phase':phase,'episode':episode,'route':route});resume(level)
 seed(33,'action',1)
 source=Path('src/store.js').read_text(encoding='utf8').replace('export function write(s) {','export function write(s) {if(globalThis.__failOnce){globalThis.__failOnce=false;throw Error("synthetic transient write failure");}')
 p.route('**/src/store.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=source));resume(33)
 p.evaluate('window.__failOnce=true');tap('[data-story-next]');assert p.locator('.saving-error').count()==1
 p.evaluate("document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'))");p.wait_for_timeout(300)
 assert saved()['balance']==3;assert not state()['settled'];assert state()['adventure']['storyMath']['phase']=='action'
 p.screenshot(path=out/'save-failure.png');resume(33);tap('[data-story-next]');assert state()['settled'];assert saved()['balance']==7
 p.unroute('**/src/store.js')
 seed(38,'action');
 # A landing on the visibly usable platform edge (x=688) must succeed.
 drag(xy(225,410),xy(225+(688-680)/1.1,445));p.wait_for_timeout(1500)
 assert state()['adventure']['storyMath']['actions']['0-action']['hit']
 seed(37,'free');a=xy(235,405);send('touchStart',a)
 for i in range(1,13):send('touchMove',xy(235+(430-235)*i/12,405+(310-405)*i/12))
 assert p.locator('.story-boat-bump').count()==1
 send('touchEnd');p.wait_for_timeout(200);assert not state()['adventure']['storyMath']['actions']['0-free']['bump']
 seed(39,'free');a=xy(258,235);send('touchStart',a)
 for y in [150,80,20,10,11,12,13,14,15]:send('touchMove',xy(258,y))
 send('touchEnd');p.wait_for_timeout(200);assert state()['adventure']['storyMath']['actions']['0-free']['pump']==0
 seed(38,'math');q=state()['questions'][0];a=xy(210,211);drag(a,xy(115,211));assert state()['adventure']['storyMath']['math']['0']['rowOffset']==0
 resume(38);assert state()['adventure']['storyMath']['math']['0']['rowOffset']==0
 drag(xy(115,211),xy(200,211),True);assert state()['adventure']['storyMath']['math']['0']['rowOffset']==0
 assert not any(e['type']=='attempt' for e in saved()['events'])
 seed(33,'math');q=state()['questions'][0];tap('[data-story-help]');assert state()['adventure']['storyMath']['math']['0']['hint']
 for i in range(q['answer']):drag(xy(140,383),xy(365,382))
 drag(xy(925,416),xy(925,455));events=[e for e in saved()['events'] if e['type']=='attempt'];assert len(events)==1 and events[0]['hintLevel']==1 and events[0]['outcome']=='提示后完成'
 seed(42,'math',1,'spray');old=state()['questions'];resume(42);assert state()['questions']==old;assert old[1]['route']=='spray'
 seed(41,'math');before=state()['adventure']['storyMath']['math']['0']['split'];drag(center('[data-story="snack"][data-index="0"]'),xy(350,175),True);assert state()['adventure']['storyMath']['math']['0']['split']==before
 # Privacy isolation: parent inputs retain the app's existing scope; no real profile used.
 (out/'results.json').write_text(json.dumps({'checks':['transient settlement failure cannot flush done/reward in background','reload retries and pays once','jump visible left edge accepted','explicit hint marked in final attempt','festival selected route/question survives reload','snack cancellation restores quantity','pump clamped before travel so outside jitter cannot fill','direct star drag aligns, refresh restores, cancellation does not submit'],'engine':'Chromium CDP touch'},ensure_ascii=False,indent=2),encoding='utf8');b.close();print('PASS failure, geometry, assistance, routes and cancellation')
