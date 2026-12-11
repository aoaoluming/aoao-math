"""Isolated synthetic saves only. Chromium CDP touch, optionally WebKit."""
import json, math, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(sys.argv[1] if len(sys.argv)>1 else 'docs/review/rabbit-2026-12-09/round1')
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser = pw.chromium.launch()
 c=browser.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True)
 page=c.new_page();page.set_default_timeout(7000);cdp=c.new_cdp_session(page);errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:4174');page.locator('#welcome-start').tap()
 def state():return page.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def send(kind,*pts):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':p[0],'y':p[1],'id':i} for i,p in enumerate(pts)]})
 def tap(sel):
  p=center(sel);send('touchStart',p);send('touchEnd');page.wait_for_timeout(180)
 def center(sel):
  r=page.locator(sel).first.bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def xy(x,y):
  r=page.locator('.rabbit-party-board').bounding_box();k=min(r['width']/1000,r['height']/540)
  return r['x']+(r['width']-1000*k)/2+x*k,r['y']+(r['height']-540*k)/2+y*k
 def drag(a,b,cancel=False,extra=False):
  send('touchStart',a)
  for i in range(1,13):
   q=(a[0]+(b[0]-a[0])*i/12,a[1]+(b[1]-a[1])*i/12)
   send('touchMove',q,*([(b[0]+30,b[1]+30)] if extra else []))
  send('touchCancel' if cancel else 'touchEnd');page.wait_for_timeout(180)
 def resume():
  page.reload();tap('#welcome-start');tap('[data-act="party-menu"]');
  if page.locator('.party-options').count():tap(f'[data-party-select="{state()["party"]["kind"]}"]')
  page.locator('.rabbit-party-board').wait_for()
 def seed(kind,legacy=False):
  page.evaluate('''async ({kind,legacy})=>{const m=await import('./src/model.js'),store=await import('./src/store.js');let s=m.initial();await store.openStore();s.balance=60;s.muted=true;m.startParty(s,kind);if(legacy){delete s.party.version;s.party.served=[1,0,0];}await store.write(s)}''',{'kind':kind,'legacy':legacy})
  page.reload();tap('#welcome-start');tap('[data-act="party-menu"]')
  if page.locator('.party-options').count():tap(f'[data-party-select="{kind}"]')
 def snap(name):
  page.screenshot(path=OUT/f'{name}.png')
  vector=page.evaluate(r"""()=>{
   const ns='http://www.w3.org/2000/svg',root=document.createElementNS(ns,'svg');
   root.setAttribute('xmlns',ns);root.setAttribute('width',innerWidth);root.setAttribute('height',innerHeight);root.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);
   const add=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;root.append(n);return n;};
   add('rect',{width:innerWidth,height:innerHeight,fill:'#53659b'});
   const all=[...document.querySelectorAll('.party-play-screen svg,.pet-bubble-room svg')].filter(n=>!n.parentElement.closest('svg'));
   for(const el of all){const r=el.getBoundingClientRect(),c=el.cloneNode(true);c.setAttribute('x',r.x);c.setAttribute('y',r.y);c.setAttribute('width',r.width);c.setAttribute('height',r.height);root.append(c);}
   for(const el of document.querySelectorAll('.party-play-screen .brand,.party-play-tools span,.party-play-tools button,.party-play-footer span,.party-play-footer button,.pet-bubble-room header span,.pet-bubble-room header button')){
    const r=el.getBoundingClientRect();if(!r.width)continue;add('text',{x:r.x+r.width/2,y:r.y+r.height/2+5,'text-anchor':'middle','font-family':'Microsoft YaHei','font-size':el.tagName==='BUTTON'?22:17,fill:'#fff4df'},el.textContent);
   }
   for(const el of document.querySelectorAll('.pet-soap-bubble')){const r=el.getBoundingClientRect();add('circle',{cx:r.x+r.width/2,cy:r.y+r.height/2,r:r.width/2-2,fill:'#d6eafa66',stroke:'#e2f1ff','stroke-width':3});}
   return new XMLSerializer().serializeToString(root);
  }""")
  (OUT/f'{name}.svg').write_text('\n'.join(line.rstrip() for line in vector.split('\n')),encoding='utf8')
 seed('birthday');snap('birthday-entry')
 assert page.locator('[data-candle]').count()==0
 drag(xy(113,300),xy(460,350),cancel=True);assert state()['party']['play']['fruit']==[]
 drag(xy(113,300),xy(30,100));assert state()['party']['play']['fruit']==[]
 drag(xy(113,300),xy(470,350),extra=True);assert len(state()['party']['play']['fruit'])==1
 snap('birthday-fruit');resume();assert len(state()['party']['play']['fruit'])==1
 tap('[data-fruit="0"]');assert len(state()['party']['play']['fruit'])==1
 drag(center('[data-fruit="0"]'),xy(113,390));assert state()['party']['play']['fruit']==[]
 for i,x in enumerate([420,500,580]):drag(xy(113,300+(i%2)*100),xy(x,365))
 snap('birthday-decorated');tap('[data-play="bell"]');assert state()['party']['play']['phase']=='decorate'
 drag(xy(840,350),xy(840,380));assert state()['party']['play']['phase']=='candles';snap('birthday-candles')
 tap('[data-candle="0"]');assert state()['party']['play']['out']==[]
 drag(xy(370,225),xy(455,225),cancel=True);assert state()['party']['play']['out']==[]
 drag(xy(370,225),xy(455,225));assert state()['party']['play']['out']==[0];resume();assert state()['party']['play']['out']==[0]
 # One fast move must intersect both remaining candle hit circles.
 send('touchStart',xy(465,226));send('touchMove',xy(655,226));send('touchEnd');page.wait_for_timeout(250)
 s=state();assert s['party']['finished'];assert len(s['memories'])==1;snap('birthday-complete')
 tap('[data-party-photo]');tap('[data-party-photo]');assert len(state()['memories'])==1
 tap('[data-party-replay]');assert state()['party']['play']['phase']=='candles';drag(xy(365,226),xy(660,226));assert len(state()['memories'])==1
 assert state()['balance']==48;assert len(state()['ledger'])==2
 tap('[data-act="home"]');tap('[data-act="party-menu"]');tap('[data-party-resume]')
 assert state()['party']['play']['phase']=='done';assert state()['balance']==48
 seed('dinner');snap('dinner-entry')
 def stir(cancel=False):
  send('touchStart',xy(410,318))
  for i in range(1,81):
   t=i/80*math.pi*6;send('touchMove',xy(325+85*math.cos(t),318+45*math.sin(t)))
  send('touchCancel' if cancel else 'touchEnd');page.wait_for_timeout(250)
 stir(True);assert state()['party']['play']['stirred']==0
 stir();assert state()['party']['play']['phase']=='serve';snap('dinner-ready');resume()
 drag(center('[data-play="ladle"]'),xy(20,50));assert state()['party']['play']['bowls']==[False]*3
 drag(center('[data-play="ladle"]'),xy(610,356),cancel=True);assert state()['party']['play']['bowls']==[False]*3
 # Ghost shifted 24 logical units, just outside visible bowl but in tolerance.
 drag(center('[data-play="ladle"]'),xy(610,410));assert state()['party']['play']['bowls']==[True,False,False]
 snap('dinner-poured');resume();assert state()['party']['play']['bowls']==[True,False,False]
 for x in [752,894]:drag(center('[data-play="ladle"]'),xy(x,356))
 s=state();assert s['party']['finished'];assert s['balance']==54;assert len(s['memories'])==1;snap('dinner-complete')
 tap('[data-party-replay]');stir();assert len(state()['memories'])==1
 tap('[data-act="home"]');tap('.pet-bubble-launch');snap('bubbles-entry')
 tap('[data-bubble-wand]');assert page.locator('.pet-soap-bubble').count()==3;snap('bubbles-tap')
 before=page.locator('.pet-soap-bubble').count();tap('.pet-soap-bubble');assert page.locator('.pet-soap-bubble').count()==before-1
 a=center('[data-bubble-wand]');drag(a,(a[0]+290,a[1]-200));assert not page.locator('.bubble-trail').is_visible();assert page.locator('.pet-soap-bubble').count()>=5;snap('bubbles-wave')
 a=center('[data-bubble-wand]');drag(a,(a[0]+180,a[1]-120),cancel=True);assert page.locator('.holding-wand').count()==0
 tap('[data-bubble-close]');assert page.locator('.pet-bubble-room').count()==0
 s=state();assert s['balance']==54;assert not any(e['type']=='attempt' for e in s['events'])
 # Legacy paid party keeps its exact original serving path.
 seed('birthday',True);assert page.locator('[data-serve]').count()==3;assert state()['party']['served']==[1,0,0]
 snap('legacy-preserved')
 # A failed IndexedDB save must freeze play and retain the recovery overlay.
 seed('birthday')
 source=Path('src/store.js').read_text(encoding='utf8').replace('export function write(s) {','export function write(s) { if (globalThis.__rabbitFail) throw Error("synthetic write failure");')
 page.route('**/src/store.js',lambda route:route.fulfill(status=200,content_type='application/javascript',body=source))
 resume();page.evaluate('window.__rabbitFail=true')
 drag(xy(113,300),xy(470,350));assert page.locator('.saving-error').count()==1
 drag(xy(113,400),xy(550,350));assert page.locator('.party-fruit [data-fruit]').count()==1
 assert page.locator('.saving-error').count()==1;snap('save-failure-locked')
 assert not errors,errors
 (OUT/'results.json').write_text(json.dumps({'touch':'Chromium CDP','viewport':[1024,650],'checks':['birthday reversible fruit, cancellation, multitouch','bell tap does not advance','candles line intersections, cancel, tap, refresh','dinner progress, invalid drop, ghost tolerance, refresh','completion, replay and photo idempotency','bubble tap, wave, pop, cancellation, close','legacy paid save unchanged','no math attempts or extra ledger entries'],'errors':errors},ensure_ascii=False,indent=2),encoding='utf8')
 browser.close();print('PASS rabbit interaction touch and persistence',flush=True)
