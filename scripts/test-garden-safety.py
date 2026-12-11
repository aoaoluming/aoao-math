import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def run():
  s=state();return s['runs'][s['active']]
 def seed(phase):
  pg.evaluate("""async phase=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level:63,step:0,questions:am.adventureQuestions(63,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(63)};r.adventure.garden.phase=phase;if(phase==='hit')r.adventure.garden.hits=6;s.runs[r.id]=r;s.active=r.id;await st.write(s)}""",phase);pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="63"]').tap();pg.locator('.garden-board').wait_for()
 def failwrite():pg.evaluate("()=>{const old=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){IDBObjectStore.prototype.put=old;throw Error('synthetic garden save failure')}}")
 def background():pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'));}");pg.wait_for_timeout(200)
 seed('question');before=state();q=run()['questions'][0];failwrite();wrong=next(n for n in q['options'] if n!=q['answer']);pg.locator(f'[data-garden-answer="{wrong}"]').tap();pg.locator('.saving-error').wait_for();background();assert run()['adventure']['garden']['lives']==4 and state()['events']==before['events'];assert state()['balance']==3
 seed('hit');failwrite();pg.locator('.saving-error').wait_for(timeout=5000);background();s=state();assert not run()['settled'];assert s['balance']==3 and len(s['ledger'])==1
 pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="63"]').tap();pg.locator('.garden-ending').wait_for(timeout=5000);s=state();assert run()['settled'] and s['balance']==7;assert len([e for e in s['ledger'] if e.get('level')==63])==1
 (out/'results.json').write_text(json.dumps({'failedAnswerSaveNoLostLifeOrAttempt':True,'backgroundDoesNotBypassFailure':True,'failedWinSaveNoReward':True,'reloadRetriesSixthHitSettlementExactlyOnce':True},indent=2),'utf-8');b.close();print('PASS garden answer/win failure gates and retry settlement')
