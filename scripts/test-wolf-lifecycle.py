import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();cdp=c.new_cdp_session(pg)
 pg.evaluate("""async()=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level:33,step:0,questions:am.adventureQuestions(33,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(33)};s.runs[r.id]=r;s.active=r.id;await st.write(s)}""");pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="33"]').tap();pg.locator('.story-math-shell').wait_for()
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def draft():
  s=state();return s['runs'][s['active']]['adventure']['storyMath']['actions']['0-free']
 def xy(x,y,i=0):
  r=pg.locator('.story-math-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':i,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
 def touch(t,*pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[xy(*z) for z in pts]})
 def throw(angle=30):
  d=draft();touch('touchStart',(220,390));touch('touchMove',(220,445));touch('touchMove',(220,390+(d['aim']-angle)/.22));touch('touchEnd')
 touch('touchStart',(220,390));touch('touchEnd');pg.wait_for_timeout(130);assert draft()['operations']==0 and draft()['shots']==0
 touch('touchStart',(220,390));touch('touchStart',(220,390),(300,350,1));touch('touchMove',(220,425),(500,400,1));touch('touchCancel');assert draft()['shots']==0
 throw();pg.wait_for_timeout(220)
 pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}");pg.wait_for_timeout(1100);assert draft()['operations']==0
 pg.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
 pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>.05",timeout=2500)
 pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>.85")
 y=pg.locator('[data-wolf]').get_attribute('transform').split(' ')[-1];assert y=='345)'
 throw(28);pg.wait_for_timeout(1250);assert pg.locator('[data-wolf]').get_attribute('transform').split(' ')[-1]=='345)'
 before=pg.locator('[data-wolf]').get_attribute('data-wolf-age');pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}");pg.wait_for_timeout(600);assert pg.locator('[data-wolf]').get_attribute('data-wolf-age')==before
 pg.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}");pg.wait_for_timeout(2300)
 assert pg.locator('[data-wolf]').get_attribute('data-wolf-age')=='-1.000';s=state();questions=s['runs'][s['active']]['questions'];assert not [e for e in s['events'] if e['type']=='attempt'];assert s['balance']==3
 pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="33"]').tap();pg.locator('.story-math-shell').wait_for();assert pg.locator('[data-wolf]').get_attribute('data-wolf-age')=='-1.000';assert state()['runs'][s['active']]['questions']==questions;assert draft()['hit']
 throw(30);pg.locator('[data-story-home]').tap();pg.locator('.home').wait_for();pg.wait_for_timeout(1000);assert pg.locator('.story-math-board').count()==0
 (out/'results.json').write_text(json.dumps({'tapOnlyShowsGuide':True,'multiTouchCancelNoShot':True,'backgroundFlightPausesAndResumes':True,'backgroundReactionPausesAndResumes':True,'repeatHitKeepsGroundOrigin':True,'sootAutomaticallyClears':True,'refreshKeepsSolvedParcelAndSameQuestions':True,'noMathAttemptOrSpend':True,'homeCleansScene':True},indent=2),encoding='utf-8');b.close();print('PASS wolf tap/cancel/background/repeat/refresh/home lifecycle')
