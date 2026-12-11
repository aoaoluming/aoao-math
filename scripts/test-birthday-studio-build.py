import json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/validation-birthday/build');out.mkdir(parents=True,exist_ok=True)
code="import {initial} from './src/model.js';import {openParty} from './src/party-studio-model.js';import {partyPlay} from './src/party-model.js';const s=initial();s.balance=30;s.muted=true;openParty(s,'birthday');partyPlay(s.party);console.log(JSON.stringify(s));"
fixture=out/'synthetic-build-fixture.json';fixture.write_text(subprocess.check_output(['node','--input-type=module','-e',code],encoding='utf-8'),encoding='utf-8');rows=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for artifact in ['dist','release']:
  c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True,accept_downloads=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(f'http://127.0.0.1:4174/{artifact}/index.html');pg.locator('#welcome-start').tap();pg.locator('[data-act="birthday"]').tap();assert pg.locator('[data-buy="birthday"]').count()==1 and pg.locator('[data-buy="birthday"]').is_disabled();assert pg.locator('.party-lock').count()==1;pg.locator('[data-party-close]').tap()
  pg.locator('[data-act="parent-gate"]').tap();pg.locator('#gate-input').fill('家长');pg.locator('#gate-enter').tap();pg.locator('#import-file').set_input_files(str(fixture));pg.locator('#yes').wait_for()
  with pg.expect_download():pg.locator('#yes').tap()
  pg.locator('#yes').wait_for(state='detached');pg.locator('[data-act="home"]').tap();pg.locator('.home').wait_for();pg.locator('[data-act="birthday"]').tap();pg.locator('.rabbit-party-board').wait_for();assert pg.locator('[data-fruit-source]').count()==4;pg.locator('[data-play="cake"]').tap();assert pg.locator('[data-icing]').count()>0;cdp=c.new_cdp_session(pg)
  def xy(x,y):
   r=pg.locator('.rabbit-party-board').bounding_box();k=min(r['width']/1000,r['height']/540);return(r['x']+(r['width']-1000*k)/2+x*k,r['y']+(r['height']-540*k)/2+y*k)
  def drag(a,z):
   for t,pt in [('touchStart',xy(*a)),('touchMove',xy(*z)),('touchEnd',None)]:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if pt is None else [{'x':pt[0],'y':pt[1],'id':0}]})
   pg.wait_for_timeout(150)
  drag((840,355),(840,395));assert pg.locator('[data-candle]').count()==3;drag((370,226),(650,226));assert pg.locator('[data-play="gift-ribbon"]').count()==1;drag((250,315),(290,315));assert pg.locator('[data-gift]').count()==3;pg.screenshot(path=out/f'{artifact}-gift-open.png');assert not errors,errors;rows.append({'artifact':artifact,'directBirthday':True,'singleInviteAndLock':True,'creamTouch':True,'fourFruits':True,'candlesAndGiftTouch':True,'errors':errors});c.close()
 b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print('PASS',rows)
