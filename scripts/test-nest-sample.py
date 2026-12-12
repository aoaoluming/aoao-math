"""Run the counting perch toy on a private origin with session-only state."""
import json, functools, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'docs/validation-nest'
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
    p.goto(f'http://127.0.0.1:{server.server_port}/docs/validation-nest/')
    p.locator('#yard').wait_for()
    c=ctx.new_cdp_session(p)
    def state():return p.evaluate("()=>JSON.parse(sessionStorage.getItem('aoao-nest-pilot-102'))?.adventure.nest")
    def drag(i,dx,dy=0,cancel=False):
        a=p.locator(f'[data-yard][data-index="{i}"]').first.evaluate('e=>[+e.dataset.x,+e.dataset.y]')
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
        p.screenshot(path=out/f'102-{tag}.png')


    snap('free')
    drag(0,124,cancel=True)
    assert state() is None
    drag(0,124)
    drag(0,-124)
    assert state()['stop']==0
    p.locator('#next').tap()
    snap('math')
    assert not any(state()['flipped'])
    p.locator('#next').tap()
    assert state()['attempts']==1
    def flip(i):
        p.locator(f'[data-yard="leaf"][data-index="{i}"]').tap()
        p.wait_for_timeout(120)
    for j,i in enumerate([0,5,1,2,6]):
        drag(0,124)
        assert state()['stop']==j+1
        flip(i)
        if j==1:
            snap('count')
            p.reload()
            p.locator('#yard').wait_for()
            assert state()['stop']==2 and sum(state()['flipped'])==2
            p.locator('[data-yard-undo]').tap()
            assert sum(state()['flipped'])==1
            flip(i)
    drag(0,-124)
    drag(0,124)
    assert sum(state()['flipped'])==5
    snap('record')
    p.locator('#next').tap()
    assert state()['phase']=='action'
    drag(0,0,-185)
    snap('table')
    p.locator('#next').tap()
    assert state()['phase']=='done' and not errors,errors
    p.locator('#next').tap()
    assert not p.locator('#yard').count()
    (out/'results.json').write_text(json.dumps(dict(cancel=True,visitors=5,counts=[3,2],reload=True,undo=True,attempts=2,revisit=True,sessionOnly=True,errors=errors),indent=2),'utf8')
    print('PASS 102')
    browser.close()
    server.shutdown()
