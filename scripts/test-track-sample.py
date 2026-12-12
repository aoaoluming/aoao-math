"""Run the press and lift toy on a private origin with session-only state."""
import json, functools, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'docs/validation-track'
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
    p.goto(f'http://127.0.0.1:{server.server_port}/docs/validation-track/')
    p.locator('#yard').wait_for()
    c=ctx.new_cdp_session(p)
    def state():return p.evaluate("()=>JSON.parse(sessionStorage.getItem('aoao-track-pilot-95'))?.adventure.track")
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
        p.screenshot(path=out/f'95-{tag}.png')

    snap('free')
    target=[(282,124),(400,124),(518,124),(518,242),(636,242)]
    def place(i,j):
        x,y=target[j]
        drag(i,x-202-124*i,y-407+29)
    drag(0,80,-254,cancel=True)
    assert state() is None
    place(0,0)
    drag(0,-80,312)
    assert state()['places']==[-1]*6 and state()['imprints']==[1]
    snap('print')
    p.locator('#next').tap()
    snap('math')
    place(0,0)
    place(1,0)
    assert state()['places']==[1,-1,-1,-1,-1,-1]
    p.locator('#next').tap()
    assert state()['attempts']==1
    p.reload()
    p.locator('#yard').wait_for()
    assert state()['places'][0]==1
    p.locator('[data-yard-undo]').tap()
    assert state()['places']==[-1]*6
    for j in range(5):place(j,j)
    assert state()['places']==[1,2,3,4,5,-1]
    snap('placed')
    p.locator('#next').tap()
    assert state()['phase']=='action'
    drag(0,236)
    assert state()['step']==0
    for dx,dy in [(118,0)]*3+[(0,118),(118,0),(118,0)]:drag(0,dx,dy)
    assert state()['step']==6
    snap('walk')
    p.locator('#next').tap()
    assert state()['phase']=='done' and not errors,errors
    p.locator('#next').tap()
    assert not p.locator('#yard').count()
    (out/'results.json').write_text(json.dumps(dict(cancel=True,mudPrint=True,collisionSafe=True,reload=True,undo=True,attempts=2,steps=6,sessionOnly=True,errors=errors),indent=2),'utf8')
    print('PASS 95')
    browser.close()
    server.shutdown()
