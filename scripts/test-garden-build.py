import json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/validation-garden-challenge/build');out.mkdir(parents=True,exist_ok=True)
code="import {initial,uid} from './src/model.js';import {adventureQuestions,newAdventure} from './src/adventure-model.js';const s=initial();s.muted=true;const r={id:uid(),level:63,step:0,questions:adventureQuestions(63,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:newAdventure(63)};s.runs[r.id]=r;s.active=r.id;console.log(JSON.stringify(s));"
fixture=out/'synthetic-fixture.json';fixture.write_text(subprocess.check_output(['node','--input-type=module','-e',code],encoding='utf-8'),'utf-8');q=json.loads(fixture.read_text('utf-8'));deck=q['runs'][q['active']]['questions'];rows=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for artifact in ['dist','release']:
  c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True,accept_downloads=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(f'http://127.0.0.1:4174/{artifact}/index.html');pg.locator('#welcome-start').tap();pg.locator('[data-act="parent-gate"]').tap();pg.locator('#gate-input').fill('家长');pg.locator('#gate-enter').tap();pg.locator('#import-file').set_input_files(str(fixture));pg.locator('#yes').wait_for()
  with pg.expect_download():pg.locator('#yes').tap()
  pg.locator('#yes').wait_for(state='detached');pg.locator('[data-act="home"]').tap();pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="63"]').tap();pg.locator('.garden-board').wait_for();pg.locator(f'[data-garden-answer="{deck[0]["answer"]}"]').tap();pg.locator('[data-garden-aim]').wait_for();cdp=c.new_cdp_session(pg)
  def pt(x,y):
   r=pg.locator('.garden-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':0,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
  for t,z in [('touchStart',pt(220,390)),('touchMove',pt(220,445)),('touchMove',pt(220,390)),('touchEnd',None)]:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if z is None else [z]})
  pg.wait_for_function("()=>document.querySelector('.garden-board').dataset.gardenPhase!=='loaded'",timeout=4000);pg.locator('[data-garden-answer]').first.wait_for(timeout=5000);pg.screenshot(path=out/f'{artifact}-after-throw.png')
  for i in range(1,5):
   wrong=next(n for n in deck[i]['options'] if n!=deck[i]['answer']);pg.locator(f'[data-garden-answer="{wrong}"]').tap();pg.wait_for_function("()=>document.querySelector('[data-garden-stolen]')")
   if i<4:pg.locator('[data-garden-answer]').first.wait_for()
  pg.locator('.garden-ending').wait_for();assert pg.locator('[data-garden-home]').count()==2;pg.screenshot(path=out/f'{artifact}-failed-zero.png');assert not errors,errors;rows.append({'artifact':artifact,'answerEarnsBomb':True,'actualTouchThrow':True,'fourWrongFailure':True,'clearHomeAndRetry':True,'errors':errors});c.close()
 b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),'utf-8');print('PASS new35 dist/release answer, throw and four-wrong failure smoke')
