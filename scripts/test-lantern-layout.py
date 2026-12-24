"""WebKit checks with real taps, fresh storage, and no system sound."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from quiet_playback import quiet_playback
import os,sys
os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(Path('.tools/pw-browsers').resolve())
class Silent(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Silent)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.webkit.launch()
 for width,height in [(1024,650),(1180,820)]:
  ctx=b.new_context(is_mobile=True,has_touch=True,viewport=dict(width=width,height=height))
  quiet_playback(ctx)
  p=ctx.new_page()
  p.set_default_timeout(9000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'http://127.0.0.1:{s.server_port}/'+(sys.argv[1] if len(sys.argv)>1 else ''))
  p.locator('#welcome-start').tap()
  ids=[]
  for page in range(40):
   cards=p.locator('[data-level]')
   ids+=cards.evaluate_all('es=>es.map(e=>Number(e.dataset.level))')
   assert p.evaluate("""()=>[...document.querySelectorAll('[data-level],.adventure-pager button')].every(e=>{
    const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"""),(page,width)
   if page<39:p.locator('[data-adventure-page]').tap()
  assert sorted(ids)==list(range(1,202))
  p.locator('[data-level="201"]').tap()
  p.locator('[data-yard=train]').first.wait_for()
  p.locator('[data-yard-home]').tap()
  p.locator('[data-night]').tap()
  for l in range(102,118):
   p.locator("[data-night]").wait_for()
   if not p.locator(f'[data-level="{l}"]').count():p.locator('[data-adventure-page]').tap()
   p.locator(f'[data-level="{l}"]').tap()
   p.locator('#yard').wait_for()
   assert p.evaluate("""()=>getComputedStyle(document.querySelector('#yard')).touchAction==='none'&&document.documentElement.scrollWidth<=innerWidth""")
   if l==112:
    p.locator('[data-yard=cap]').first.tap()
    p.locator('#next').tap()
    p.locator('[data-phase=math]').wait_for()
    p.locator('[data-yard=cap]').first.tap()
    p.locator('[data-yard-undo]').tap()
    p.locator('[data-yard-undo]').wait_for(state='hidden')
   p.locator('[data-yard-home]').tap()
  assert not errors,errors
  ctx.close()
  print('PASS WebKit',width,height,len(ids),flush=True)
 b.close()
