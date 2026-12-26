"""Hands-on greenhouse play. Isolated guest, no system audio or account changes."""
from pathlib import Path
from adventure_replay import game, Replay, record
import sys

board='.dew-board'

def check(t,engine):
    p=t.page
    p.set_default_timeout(7000)
    def capture(name,delay=150):
        p.wait_for_timeout(delay)
        t.snap(name)
    def start():
        t.tap('[data-act=pet-garden]')
        t.waiting(board)
    def control(key): t.tap('[data-dew='+key+']')
    def move(*pts,**options): t.stroke(board,pts,**options)
    def tap(x,y): move((x,y))
    def garden():return t.state()['pet']['dewGarden']
    def bed():
        g=garden()
        return g[g["mode"]]
    def settled(seconds=22):
        p.wait_for_selector(board+'[data-raining="false"]',timeout=round(seconds*1000))
        p.wait_for_timeout(100)
        assert bed()['drop'] is None
    def fit():
        result=p.evaluate("""()=>{
          const r=e=>e.getBoundingClientRect()
          const game=r(document.querySelector('.dew-board'))
          const header=r(document.querySelector('.dew-room header'))
          const controls=[...document.querySelectorAll('.dew-room button:not([hidden])')].map(e=>r(e))
          return {min:Math.min(...controls.map(r=>Math.min(r.width,r.height))),width:game.width,
            top:game.top, height:game.height,
            inside:game.top>header.bottom-1&&game.bottom<innerHeight && game.right<=innerWidth+1 &&
            controls.every(r=> r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1),
            selected:getSelection().toString(),scroll:scrollX+scrollY}
        }""")
        assert result['min']>=43 and result['inside'] and not result['selected'] and not result['scroll'],result
        return result
    capture('home')
    original=t.state()
    start();capture('entry',640);size=fit()
    if t.cdp:
        move((595,80),(606,84),cancel=True,extra=True)
        assert not t.state()['pet'].get('dewGarden')
    tap(706,66)
    capture('rolling',378)
    # A second contact cannot steal the leaf. A cancelled tilt must not commit.
    if t.cdp:
        move((801,148),(806,227),extra=True,cancel=True)
        assert bed()['side'][0]==-1
    control('home')
    t.waiting('.adventure')
    snap=bed()
    assert snap['drop'] and snap['water']==[0,0,0],snap
    p.reload(); t.welcome(); start(); settled()
    assert bed()['water']==[1,0,0]
    capture('one')
    tap(809,159)
    assert bed()['side'][0]==1
    move((470,58),(469,60))
    settled()
    assert bed()['water']==[1,0,1],bed()
    tap(972,547)
    assert bed()['water']==[1,0,1]
    move((980,551),(980,493),(980,416))
    assert bed()['water']==[1,0,0]
    control('undo');p.wait_for_timeout(130)
    assert bed()['water']==[1,0,1]
    free=bed()
    control('wish');capture('wish')
    assert garden()['mode']=='wish' and bed()['water']==[0,0,0]
    # Default route directs all the way left. Try overwatering, then correct.
    for x in (500,600,700): tap(x,66)
    settled()
    assert bed()['water']==[3,0,0] and garden()['flowers']==0
    capture('overflow')
    for x in (276,276,164):
        tap(x,552)
    assert bed()['water']==[3,0,0]
    assert p.locator('.dew-room footer p').inner_text()=='2'
    for _ in range(3):
        move((238,554),(236,532),(213,414))
    assert bed()['water']==[0,0,0]
    # One switch is toggled by a slightly off-centre tap.
    for x,y in [(602,245),(408,389),(802,387)]:
        tap(x,y)
    assert bed()['spring']==[True]*3
    capture('machine',330)
    for _ in range(6):tap(610,71)
    assert bed()['queue']>0 or bed()['water']!=[0,0,0]
    capture('queued')
    control('free')
    p.wait_for_timeout(180)
    assert bed()==free,bed()
    control('wish')
    settled(28)
    assert bed()['water']==[2,2,2] and garden()['flowers']==1,bed()
    capture('bloom',40)
    fit()
    p.reload(); t.welcome(); start()
    assert p.locator('.dew-room').get_attribute("data-matched")=='true'
    assert garden()['pick']==0
    tap(153,137);t.waiting('.dew-book')
    capture('book')
    assert p.locator('.dew-book button[data-flower]:disabled').count()==9
    t.tap('[data-flower="0"]')
    control("next")
    p.wait_for_timeout(120)
    assert bed()['goal']==1 and bed()['water']==[0,0,0]
    control("undo")
    p.wait_for_timeout(130)
    assert bed()['goal']==0 and bed()['water']==[2,2,2]
    tap(601,64)
    assert bed()['water']==[0,0,0]
    control('listen')
    control("home");t.waiting(".adventure")
    capture('home-flower')
    assert p.locator('.home-flower').is_visible()
    s=t.state()
    assert s['ledger']==original['ledger'] and s['balance']==original['balance']
    assert s['runs']==original['runs'] and not s['completed']
    assert not [e for e in s['events'] if e.get('type') in ('attempt','hint')]
    return dict(view=p.viewport_size,layout=size,touch=bool(t.cdp),engine=engine,modeRestored=True,
          midwayReload=True,autoRain=[2,2,2],twoModes=True,album=True,orderCounts=True,noAttempts=True,noPayment=True)

if __name__=='__main__':
    out=Path(sys.argv[1])
    engine=sys.argv[2]
    row=[]
    sizes=[(1024,650),(1180,820),(1024,768),(1366,1024),(844,390)]
    with game(engine,sys.argv[4] if len(sys.argv)>4 else "") as (browser,url):
        for w,h in sizes[:int(sys.argv[3]) if len(sys.argv)>3 else 1]:
            t=Replay(browser,url,out/f'{w}-{h}',w,h)
            try:
                row.append(check(t,engine));record(out,row)
                print('PASS',row[-1],flush=True)
            except Exception:
                print('ERROR',t.errors)
                t.snap('failed');raise
            finally:t.close()
