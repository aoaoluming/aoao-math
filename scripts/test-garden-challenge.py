import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from quiet_playback import quiet_playback
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);quiet_playback(c);pg=c.new_page();pg.set_default_timeout(6000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();cdp=c.new_cdp_session(pg)
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def run():
  s=state();return s['runs'][s['active']]
 def gs():return run()['adventure']['garden']
 def question():return run()['questions'][gs()['index']]
 def pt(x,y,i=0):
  r=pg.locator('.garden-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':i,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
 def touch(t,*points):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[pt(*v) for v in points]})
 def snap(name):
  pg.screenshot(path=out/f'{name}.png');(out/f'{name}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 def resume():pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="63"]').tap();pg.locator('.garden-board, .garden-ending').wait_for()
 def seed():
  pg.evaluate("""async()=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.balance=40;s.muted=true;s.completed[35]=1;s.ledger.push({id:'old35',level:35,kind:'first',amount:4,reason:'旧补给首通'});const r={id:m.uid(),level:63,step:0,questions:am.adventureQuestions(63,[],()=>.2),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(63)};s.runs[r.id]=r;s.active=r.id;await st.write(s)}""");pg.reload();pg.locator('#welcome-start').tap();assert pg.locator('[data-level="63"] .level-no').inner_text().endswith('35');assert pg.locator('[data-level="35"]').count()==0
  snap('home-inserted35')
  # Old ID 35 already paid, so only ID 63 stays near number 35.
  pg.locator('[data-level="63"]').tap();pg.locator('.garden-board').wait_for()
 def answer(correct=True):
  q=question();n=q['answer'] if correct else next(v for v in q['options'] if v!=q['answer']);pg.locator(f'[data-garden-answer="{n}"]').tap()
 def throw(angle):
  aim=gs()['aim'];touch('touchStart',(220,390));touch('touchMove',(220,445));touch('touchMove',(220,390+(aim-angle)/.22));touch('touchEnd')
 seed();snap('question-add-or-subtract');before=state();q=question();i=q['options'].index(q['answer']);x=240+i*260
 touch('touchStart',(x,458));touch('touchMove',(x+160,458));touch('touchEnd');assert gs()['lives']==4 and gs()['phase']=='question';assert len(state()['events'])==len(before['events'])
 touch('touchStart',(x,458));touch('touchCancel');assert gs()['phase']=='question'
 answer(False);pg.wait_for_function("()=>document.querySelector('[data-garden-stolen]')");snap('wrong-wolf-steals');assert gs()['lives']==3;pg.wait_for_function("()=>document.querySelector('[data-garden-answer]')");assert gs()['index']==1
 saved=question();resume();assert question()==saved and gs()['lives']==3
 answer();pg.locator('[data-garden-aim]').wait_for();snap('correct-one-bomb');saved=question();resume();assert gs()['phase']=='loaded' and question()==saved
 attempts=len([e for e in state()['events'] if e['type']=='attempt']);touch('touchStart',(220,390));touch('touchMove',(220,440));touch('touchCancel');assert gs()['phase']=='loaded' and gs()['shots']==0
 # Each real throw consumes its earned bomb, including a miss. More correct answers earn new ones.
 while gs()['hits']<6:
  if gs()['phase']=='question':answer();pg.locator('[data-garden-aim]').wait_for()
  previous=gs()['hits'];throw(30)
  pg.wait_for_function("()=>document.querySelector('.garden-board').dataset.gardenPhase!=='loaded'",timeout=4000)
  pg.wait_for_timeout(170)
  if gs()['hits']>previous:snap(f'hit-{gs()["hits"]}')
  if gs()['hits']==6:break
  pg.locator('[data-garden-answer]').first.wait_for(timeout=5000)
 pg.locator('.garden-ending').wait_for(timeout=5000);s=state();r=run();assert r['settled'] and r['reward']==4 and s['balance']==44;assert len([e for e in s['ledger'] if e['id']==r['id']])==1;assert s['completed']['35']==1;assert len([e for e in s['events'] if e['type']=='attempt'])==gs()['index']+1;snap('win-six-hits')
 pg.reload();pg.locator('#welcome-start').tap();assert state()['balance']==44
 pg.locator('[data-map]').tap()
 pg.locator('[data-browse=rewards]').tap()
 for _ in range(int(pg.locator('.adventure-page-dots').inner_text().split('/')[-1])-1):
  pg.locator('[data-adventure-page]').tap()
 assert pg.locator('.level-card').evaluate_all('cards=>cards.slice(-2).map(c=>+c.dataset.level)')==[63,35]
 assert pg.locator('[data-level="35"] .level-no').inner_text().endswith('36')
 seed()
 for i in range(4):
  answer(False);pg.wait_for_function("()=>document.querySelector('[data-garden-stolen]')")
  if i<3:pg.locator('[data-garden-answer]').first.wait_for(timeout=4000)
 pg.locator('.garden-ending').wait_for();s=state();r=run();assert r['failed'] and r['settled'] and r['reward']==0 and s['balance']==40;assert not [e for e in s['ledger'] if e.get('level')==63];assert '63' not in s['completed'];snap('loss-four-stolen')
 oldid=r['id'];pg.locator('[data-garden-restart]').tap();pg.locator('[data-garden-answer]').first.wait_for();assert run()['id']!=oldid and gs()['lives']==4
 assert not errors,errors;(out/'results.json').write_text(json.dumps({'inserted35AndOldIDsIntact':True,'slideOutAndCancelNoAttempt':True,'wrongStealsOneLocalCarrot':True,'sameQuestionAndLivesAfterRefresh':True,'earnedBombSurvivesRefreshAndCancel':True,'sixHitsSingleReward':True,'fourWrongFailNoRewardNoRealInventoryLoss':True,'retryStartsFreshRun':True,'errors':errors},indent=2),'utf-8');b.close();print('PASS garden challenge win/loss, touch, recovery, inserted order and rewards')
