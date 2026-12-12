"""Run the two-rail window toy on a private origin with session-only state."""
import json, functools, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'docs/validation-window'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch()
    ctx=browser.new_context(has_touch=True,is_mobile=True,viewport={'width':1180,'height':820})
    p=ctx.new_page()
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(f'http://127.0.0.1:{server.server_port}/docs/validation-window/')
    p.locator('#yard').wait_for()
    c=ctx.new_cdp_session(p)
    def state():return p.evaluate("()=>JSON.parse(sessionStorage.getItem('aoao-window-pilot-88'))?.adventure.window")
    def drag(i,dx,dy=0,cancel=False):
        a=p.locator(f'[data-yard][data-index="{i}"]').evaluate('e=>[+e.dataset.x,+e.dataset.y]')
        def send(kind,t):
            xy=[a[0]+dx*t+9,a[1]+dy*t+3]
            pt=p.evaluate("""v=>{const p=new DOMPoint(...v).matrixTransform(document.querySelector('#yard').getScreenCTM());return {x:p.x,y:p.y,id:0}}""",xy)
            c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if kind in ('touchEnd','touchCancel') else [pt]))
        send('touchStart',0)
        for k in range(1,7):send('touchMove',k/6)
        send('touchCancel' if cancel else 'touchEnd',1)
        p.wait_for_timeout(90)
    def snap(tag):
        p.wait_for_timeout(220)
        p.screenshot(path=out/f'88-{tag}.png')
    snap('free')
    drag(0,186,cancel=True)
    assert state() is None
    drag(0,186)
    drag(0,-186)
    assert state()['panels']==[1,3]
    p.locator('#next').tap()
    snap('math')
    p.locator('#next').tap()
    assert state()['attempts']==1
    drag(0,185)
    p.reload()
    p.locator('#yard').wait_for()
    assert state()['panels']==[2,4]
    p.locator('[data-yard-undo]').tap()
    assert state()['panels']==[0,4]
    drag(0,185)
    drag(1,-187)
    assert state()['phase']=='math' and state()['attempts']==1
    snap('paired')
    p.locator('#next').tap()
    assert state()['phase']=='action'
    drag(0,0,-182)
    snap('curtain')
    drag(0,0,150)
    drag(0,0,-153)
    p.locator('#next').tap()
    assert state()['phase']=='done' and not errors,errors
    p.locator('#next').tap()
    assert not p.locator('#yard').count()
    (out/'results.json').write_text(json.dumps(dict(cancel=True,panels=[2,2],reload=True,undo=True,attempts=2,repeatCurtain=True,sessionOnly=True,errors=errors),indent=2),'utf8')
    print('PASS 88 two-rail sample')
    browser.close()
    server.shutdown()
