"""Isolated loopback only. Run with output directory and optional level range."""

from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import math,sys,json
class Silent(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Silent)
Thread(target=s.serve_forever,daemon=True).start()
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
def play(b,l):
 ctx=b.new_context(has_touch=True,is_mobile=True,viewport=dict(width=1024,height=650))
 ctx.add_init_script("if(window.AudioContext)window.AudioContext=undefined")
 p=ctx.new_page()
 p.set_default_timeout(4200)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""window.said=[];if(window.speechSynthesis)speechSynthesis.speak=u=>{said.push(u.text);u.onend()};HTMLMediaElement.prototype.play=async function(){this.dispatchEvent(new Event('ended'))}""")
 p.goto(f'http://127.0.0.1:{s.server_port}/')
 def tap(sel):p.locator(sel).tap()
 def snap(name):
  if l<118 or l>=199 or l%9==3:
   if name in ('free','action'):p.wait_for_timeout(1350 if name=='action' else 580)
   p.screenshot(path=out/f'{l}-{name}.png')
 def enter():
  tap('#welcome-start')
  if not p.locator(f'[data-level="{l}"]').count():
   tap('[data-night]')
   for _ in range(22):
    if p.locator(f'[data-level="{l}"]').count():break
    tap('[data-adventure-page]')
  snap('home')
  tap(f'[data-level="{l}"]')
  p.locator('#yard').wait_for()
 def run():
  return p.evaluate("""async()=>new Promise(resolve=>{const r=indexedDB.open('aoao-math',1);r.onsuccess=()=>{const db=r.result,read=db.transaction('save').objectStore('save').get('main');read.onsuccess=()=>{db.close();let s=read.result;resolve(s.runs[s.active])}}})""")
 def state():return run()['adventure'].get('lantern',{})
 enter()
 q=run()['questions'][0]
 k=q['kind']
 c=ctx.new_cdp_session(p)
 def touch(t,*points):
  pts=p.evaluate("""ps=>ps.map(([x,y],id)=>{const pt=new DOMPoint(x,y).matrixTransform(document.querySelector('#yard').getScreenCTM());return {x:pt.x,y:pt.y,id}})""",points)
  c.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=pts))
 def drag(role,x,y,i=0,cancel=False):
  a,h=p.locator(f'[data-yard="{role}"][data-index="{i}"]').first.evaluate('e=>[+e.dataset.x,+e.dataset.y]')
  touch('Start',(a+7,h+3))
  if cancel:touch('Start',(a+7,h+3),(755,256))
  if x is not None:
   touch('Move',((x+a)/2,(y+h)/2))
   touch('Move',(x,y))
  touch('Cancel' if cancel else 'End')
  p.wait_for_timeout(65)
 def solve(n):
  if k==0:drag('bloom',200+120*(n-1)+43,315)
  if k==1:drag('cart',140+120*n,397)
  if k==2:drag('kite',500,420-n*36)
  if k==3:
   for i in range(n):drag('cap',None,None,i)
  if k==4:
   for i in range(n):drag('seal',200+i*120,315)
  if k==5:drag('moon',500-295*math.cos(n*math.pi/6),411-195*math.sin(n*math.pi/6))
  if k==6:
   for i in range(n):drag('fish',600,265,i)
  if k==7:
   for i in range(n):drag('tree',248,325)
  if k==8:
   drag('train',98+104*min(n,3),314)
   if n>3:drag('train',902-104*(n-3),314,1)
 snap('free')
 drag(['bloom','cart','kite','cap','seal','moon','fish','tree','train'][k],540,306,cancel=True)
 assert not state().get('operations')
 if k==7:
  solve(3)
  drag('fruit',472,242,1)
  assert state()['mask']==5
  solve(1)
  assert state()['mask']==7
  drag('fruit',472,242,1)
  drag('fruit',581,242,2)
 else:solve(1)
 assert state()['mask'].bit_count()==1,(l,state())
 tap('#next')
 p.locator('[data-phase=math]').wait_for()
 snap('math')
 if k==3:
  solve(5)
  for m in range(4,-1,-1):
   tap('[data-yard-undo]')
   p.wait_for_timeout(85)
   assert state()['mask'].bit_count()==m and state()['attempts']==0
 assert p.evaluate('t=>said.includes(t)',q['prompt']),p.evaluate('said')
 tap('#next')
 tap('#next')
 assert state()['attempts']==1
 tap('[data-yard-help]')
 solve(q['answer'])
 saved=state()
 assert saved['mask'].bit_count()==q['answer'],(l,q,saved)
 snap('placed')
 p.reload()
 enter()
 assert state()['mask']==saved['mask'] and state()['hint']==1 and run()['questions'][0]==q
 tap('#next')
 p.locator('[data-phase=action]').wait_for()
 snap('action')
 drag('ride',895,320)
 tap('#next')
 p.locator('[data-phase=done]').wait_for()
 assert run()['reward']==4 and run()['settled'] and state()['attempts']==2
 tap('[data-yard-again]')
 p.locator('[data-phase=free]').wait_for()
 assert run()['questions'][0]['variant']!=q['variant']
 tap('[data-yard-home]')
 p.locator('[data-night]').wait_for()
 assert not errors,errors
 ctx.close()
 return dict(level=l,variant=q['variant'],answer=q['answer'],reward=4)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 results=[]
 for l in range(int(sys.argv[2]),int(sys.argv[3])+1):
  print('playing',l,flush=True)
  results.append(play(b,l))
  (out/'results.json').write_text(json.dumps(results,indent=2))
 b.close()
