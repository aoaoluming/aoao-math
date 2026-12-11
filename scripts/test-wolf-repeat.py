"""Regression for the reported one-hit stop in the solved-math action phase."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(6000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def ss():
  s=state();return s['runs'][s['active']]['adventure']['storyMath']
 def draft():return ss()['actions']['0-action']
 def pt(x,y):
  r=pg.locator('.story-math-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':0,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
 def throw(angle):
  aim=draft()['aim']
  for t,z in [('touchStart',pt(220,390)),('touchMove',pt(220,445)),('touchMove',pt(220,390+(aim-angle)/.22)),('touchEnd',None)]:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if z is None else [z]})
 def snap(name):
  pg.screenshot(path=out/f'{name}.png');(out/f'{name}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 def resume(level):
  pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.story-math-shell').wait_for()
 rows=[]
 for level in [33,34,42]:
  pg.evaluate("""async level=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),sm=await import('./src/story-math-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level,step:0,questions:am.adventureQuestions(level,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};const d=sm.storyMathDraft(r.questions[0]);d.beads=r.questions[0].answer;d.solved=true;r.adventure.storyMath={version:1,episode:0,phase:'action',math:{0:d},actions:{},routes:level===42?['launch']:[]};s.runs[r.id]=r;s.active=r.id;await st.write(s)}""",level)
  resume(level);before=state();questions=before['runs'][before['active']]['questions']
  for repeat in range(3):
   assert pg.locator('[data-story="aim"]').count()==1
   landed=False
   for angle in [30,28,34,26]:
    throw(angle)
    try:pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>.05",timeout=2400);landed=True;break
    except Exception:pass
   assert landed,(level,draft())
   snap(f'{level}-hit-{repeat+1}');pg.wait_for_function("()=>document.querySelector('[data-wolf]').dataset.wolfAge==='-1.000'")
   assert ss()['phase']=='action' and ss()['episode']==0;assert pg.locator('[data-story="aim"]').count()==1
   a=pg.locator('[data-wolf]').get_attribute('transform');pg.wait_for_timeout(350);assert pg.locator('[data-wolf]').get_attribute('transform')!=a
  snap(f'{level}-after-three');s=state();assert s['balance']==before['balance'] and s['ledger']==before['ledger'];assert not [e for e in s['events'] if e['type']=='attempt'];assert s['runs'][s['active']]['questions']==questions
  resume(level);assert draft()['hit'] and pg.locator('[data-story="aim"]').count()==1
  throw(30);pg.wait_for_timeout(2400);assert ss()['phase']=='action'
  pg.locator('[data-story-next]').tap();assert ss()['episode']==1;assert ss()['phase']==('choose' if level==42 else 'free')
  rows.append({'level':level,'threeHitsWithoutLeaving':True,'wolfKeepsMoving':True,'aimAndAmmoRemain':True,'refreshCanThrowAgain':True,'onlyManualNextAdvances':True,'sameQuestionsNoAttemptNoExtraRewardOrSpend':True})
 assert not errors,errors;(out/'results.json').write_text(json.dumps({'results':rows,'errors':errors},indent=2),'utf-8');b.close();print('PASS repeated formal wolf hits, refresh and explicit-next only')
