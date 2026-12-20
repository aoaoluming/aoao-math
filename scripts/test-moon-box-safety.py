"""Check failure lock, compatibility with synthetic paid party + unfinished run."""
from pathlib import Path
import json,sys,os
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch();ctx=b.new_context(has_touch=True,is_mobile=True,viewport={'width':1180,'height':820})
 p=ctx.new_page();p.set_default_timeout(6000)
 cd=ctx.new_cdp_session(p)
 p.goto(os.environ.get('MOON_URL','http://127.0.0.1:4174/'))
 def tap(sel):p.locator(sel).tap()
 def read():return p.evaluate("async()=>await (await import('./src/store.js')).openStore()")
 def toy(k):find_toy(p,k).tap()
 def play():
  x,y=p.locator('.toy-board').evaluate("e=>{let t=e.getScreenCTM();return [t.e+500*t.a,t.f+310*t.a]}")
  for ev,d in [('Start',0),('Move',77),('End',0)]:
   cd.send('Input.dispatchTouchEvent',dict(type='touch'+ev,touchPoints=[] if ev=='End' else [dict(x=x,y=y+d,id=2)]))
 tap('#welcome-start')
 p.evaluate("""async()=>{const db=await import('./src/store.js'),m=await import('./src/model.js'),pm=await import('./src/party-model.js');const s=m.initial();s.balance=80;m.startParty(s,'birthday');const d=pm.partyPlay(s.party);d.fruit=[{type:0,x:470,y:350}];pm.completeParty(s);m.startParty(s,'dinner');await db.write(s)}""")
 p.reload();tap('#welcome-start')
 # Only one app surface and no stale ball/curtain listeners after leaving it.
 tap('[data-act="pet-toys"]')
 for name in p.locator('.toy-shelf button').evaluate_all('bs=>bs.map(b=>b.dataset.toyAction)'):
  toy(name)
  assert p.locator('.pet-stage').count()==0
  tap('[data-act="home"]');p.locator('.pet-stage').wait_for()
  assert p.locator('.toy-board,.toy-hand').count()==0
  tap('[data-act="pet-toys"]')
 tap('[data-act="home"]');p.locator('.pet-stage').wait_for()
 tap('.moon-ball');tap('[data-act="pet-toys"]')
 assert p.locator('.moon-ball,.toy-paw,.pet-stage').count()==0
 tap('[data-act="home"]');p.locator('.pet-stage').wait_for()
 before=read();assert before.get('memories') and before['party']['kind']=='dinner'
 tap('[data-act="pet-toys"]');toy('jump');play()
 p.wait_for_timeout(300);p.reload();tap('#welcome-start')
 after=read()
 for key in ['ledger','memories','party','partyShelves','balance','pet','runs','active']:
  assert after.get(key)==before.get(key),key
 assert len([e for e in after['events'] if e.get('part')=='moon-box'])==1
 tap('[data-act="pet-toys"]');toy('jump')
 assert p.locator('.toy-board').get_attribute('data-done')=='false'
 p.evaluate("""()=>{window.writes=0;IDBObjectStore.prototype.put=function(){window.writes++;throw Error('synthetic')}}""")
 play();p.locator('#emergency').wait_for()
 assert p.locator('.moon-box').evaluate('e=>e.inert')
 p.evaluate("""()=>{document.querySelector('[data-toy-action="again"]').click();window.dispatchEvent(new Event('pagehide'));document.dispatchEvent(new Event('visibilitychange'))}""")
 p.wait_for_timeout(250)
 assert p.evaluate('window.writes')==1
 assert len([e for e in read()['events'] if e.get('part')=='moon-box'])==1
 p.screenshot(path=out/'failure.png')
 with p.expect_download() as dl:tap('#emergency')
 assert json.loads(dl.value.path().read_text('utf-8-sig'))['memories']==before['memories']
 (out/'safety.json').write_text(json.dumps(dict(synthetic=True,paidDinnerAndBirthdayPreserved=True,reloadResetsToy=True,failedWrites=1,emergencyDownload=True),indent=2),'utf8')
 b.close();print('PASS safety')
