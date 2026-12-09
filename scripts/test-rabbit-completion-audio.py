"""Check the real local Mandarin request on the last dinner pour."""
import json,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 pg.evaluate('''async()=>{const m=await import('./src/model.js'),pm=await import('./src/party-model.js'),st=await import('./src/store.js');await st.openStore();let s=m.initial();s.balance=60;m.startParty(s,'dinner');const d=pm.partyPlay(s.party);d.phase='serve';d.bowls=[true,true,false];await st.write(s)}''')
 requests=[];pg.on('request',lambda r:requests.append(r.url));pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="party-menu"]').tap()
 cdp=c.new_cdp_session(pg)
 def at(sel):
  r=pg.locator(sel).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 a=at('[data-play="ladle"]');z=at('[data-bowl="2"]')
 def send(t,q=None):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if q is None else [{'id':1,'x':q[0],'y':q[1]}]})
 send('touchStart',a)
 for i in range(1,13):send('touchMove',(a[0]+(z[0]-a[0])*i/12,a[1]+(z[1]-a[1])*i/12))
 send('touchEnd');pg.wait_for_timeout(400)
 expected=json.loads(pathlib.Path('assets/audio/manifest.json').read_text(encoding='utf8'))['谢谢你！一起拍张照片吧！还可以再玩一次哦！']
 assert any(r.endswith(expected) for r in requests),requests
 result={'completionLine':'谢谢你！一起拍张照片吧！还可以再玩一次哦！','requestedFile':expected,'note':'Verifies local audio requested after final touch pour, not iPad sound playback'}
 pathlib.Path('docs/review/rabbit-2026-12-09/completion-audio.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');b.close();print('PASS last dinner pour requests local completion Mandarin')
