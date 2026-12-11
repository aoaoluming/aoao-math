import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);w=int(sys.argv[2]) if len(sys.argv)>2 else 1024;h=650 if w==1024 else 820
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(8000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def snap(n):
  pg.screenshot(path=out/f'{n}.png');(out/f'{n}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 def pt(x,y):
  r=pg.locator('.rabbit-party-board').bounding_box();k=min(r['width']/1000,r['height']/540);return(r['x']+(r['width']-1000*k)/2+x*k,r['y']+(r['height']-540*k)/2+y*k)
 def center(sel):
  r=pg.locator(sel).first.bounding_box();return(r['x']+r['width']/2,r['y']+r['height']/2)
 def send(t,pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
 def tap(sel):pg.locator(sel).first.tap();pg.wait_for_timeout(130)
 def drag(a,z,cancel=False,two=False,picture=None):
  send('touchStart',[a])
  for i in range(1,15):
   q=(a[0]+(z[0]-a[0])*i/14,a[1]+(z[1]-a[1])*i/14);send('touchMove',[q]+([(z[0]+30,z[1]+30)] if two else []))
  if picture:snap(picture)
  send('touchCancel' if cancel else 'touchEnd',[]);pg.wait_for_timeout(160)
 def home():tap('[data-act="home"]');pg.locator('.home').wait_for()
 def reload():pg.reload();tap('#welcome-start')
 pg.goto('http://127.0.0.1:4174');tap('#welcome-start');snap('home-entry');tap('[data-act="birthday"]');snap('first-invite');assert pg.locator('[data-buy="birthday"]').is_disabled();assert pg.locator('.party-lock').count()==1;tap('#party-close')
 pg.evaluate("async()=>{const m=await import('./src/model.js'),st=await import('./src/store.js'),pm=await import('./src/party-model.js');await st.openStore();const s=m.initial();s.balance=60;m.startParty(s,'dinner');pm.partyPlay(s.party).stirred=155;await st.write(s);}");reload();dinner=state()['party']['id'];tap('[data-act="birthday"]');snap('invite-while-dinner');tap('[data-buy="birthday"]');pg.locator('.rabbit-party-board').wait_for();birthday=state()['party']['id'];assert state()['balance']==42;assert state()['partyShelves']['dinner']['id']==dinner;snap('decorate-entry')
 drag(pt(80,195),pt(485,335),cancel=True,two=True);assert state()['party']['play']['icing']==[]
 tap('[data-cream-color="1"]');drag(pt(80,195),pt(490,330),picture='cream-held');assert len(state()['party']['play']['icing'])>0
 old=state()['party']['play']['icing'];drag(pt(180,208),pt(490,330),cancel=True);assert state()['party']['play']['icing']==old
 drag(pt(180,208),pt(490,330));assert len(state()['party']['play']['icing'])<len(old)
 tap('[data-cream-color="2"]');tap('[data-play="cake"]');assert state()['party']['play']['icing'];snap('cream-and-eraser')
 old=state()['party']['play']['icing'];reload();tap('[data-act="birthday"]');pg.locator('.rabbit-party-board').wait_for();assert state()['party']['play']['icing']==old
 for k,(x,y) in enumerate([(95,300),(95,400),(165,300),(165,400)]):drag(pt(x,y),pt(410+k*60,355))
 assert {f['kind'] for f in state()['party']['play']['fruit']}=={0,1,2,3};tap('[data-fruit="0"]');assert len(state()['party']['play']['fruit'])==4
 drag(center('[data-fruit="0"]'),pt(95,400));assert len(state()['party']['play']['fruit'])==3
 drag(pt(95,300),pt(430,355));snap('decorated');drag(pt(840,355),pt(840,395));assert state()['party']['play']['phase']=='candles';assert not pg.locator('[data-fruit-source]').count();snap('candles')
 tap('[data-candle="0"]');assert state()['party']['play']['out']==[];drag(pt(370,226),pt(650,226),cancel=True,two=True);assert state()['party']['play']['out']==[]
 send('touchStart',[pt(370,226)]);send('touchMove',[pt(650,226)]);send('touchEnd',[]);pg.wait_for_timeout(200);assert state()['party']['finished'];assert len(state()['memories'])==1;snap('done-gift-closed')
 tap('[data-play="gift-ribbon"]');assert not state()['party']['play']['giftOpen'];drag(pt(250,315),pt(345,315),cancel=True);assert not state()['party']['play']['giftOpen'];drag(pt(250,315),pt(345,315),picture='ribbon-held');assert state()['party']['play']['giftOpen'];snap('gift-open')
 drag(center('[data-gift="0"]'),pt(454,172),picture='gift-to-rabbit');assert state()['party']['play']['gifts']==[0,None,None]
 drag(center('[data-gift="1"]'),pt(454,172));assert state()['party']['play']['gifts']==[None,0,None]
 drag(center('[data-gift="1"]'),pt(140,400),cancel=True,two=True);assert state()['party']['play']['gifts']==[None,0,None]
 drag(center('[data-gift="1"]'),pt(140,400));assert state()['party']['play']['gifts']==[None,None,None]
 for k,x in enumerate([454,234,674]):drag(center(f'[data-gift="{k}"]'),pt(x,172))
 assert state()['party']['play']['gifts']==[0,1,2];snap('three-gifts');tap('[data-party-photo]');tap('[data-party-photo]');assert len(state()['memories'])==1
 reload();tap('[data-act="birthday"]');assert state()['party']['play']['gifts']==[0,1,2];tap('[data-party-gift]');assert not state()['party']['play']['giftOpen'];tap('[data-party-replay]');drag(pt(370,226),pt(650,226));assert len(state()['memories'])==1;assert state()['balance']==42 and len(state()['ledger'])==3
 home();tap('[data-act="party-menu"]');tap('[data-party-select="dinner"]');assert state()['party']['id']==dinner and state()['party']['play']['stirred']==155;home();tap('[data-act="birthday"]');assert state()['party']['id']==birthday and state()['balance']==42;snap('birthday-restored')
 assert not any(e['type']=='attempt' for e in state()['events']);assert not errors,errors
 (out/'results.json').write_text(json.dumps({'viewport':[w,h],'touch':'Chromium CDP','paidOnce':12,'balance':42,'ledger':3,'memories':1,'separateDinnerProgress':155,'creamPaintEraseCancelRestore':True,'fourFruits':True,'candlesTapCancelAndSwipe':True,'giftUnwrapSwapReturnRestore':True,'freeReplay':True,'noMathAttempts':True,'errors':errors},indent=2),encoding='utf-8');b.close();print('PASS birthday expanded touch',w,h)
