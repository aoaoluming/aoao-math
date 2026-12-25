"""Loss of capture, interruption and atomic write checks on a real three-brick town."""
from adventure_replay import Replay,game,record
from pathlib import Path
import sys

board='.drive main>svg'


def run(t):
    p=t.page
    p.set_default_timeout(7200)
    t.tap('[data-act=pet-build]')
    for x in (330,450):t.stroke('.atelier main>svg',[(x,286)])
    t.tap('[data-tool="3"]')
    t.stroke('.atelier main>svg',[(390,286)])
    t.tap('[data-tool=drive]')
    t.waiting(board)
    t.tap('[data-drive-tool=tall]')
    t.await_save(lambda:t.state()['pet']['townDrive']['tall'])
    def draft():
        pet=t.state()['pet']
        return pet['town'],pet['townDrive'],pet['townView']
    first=draft()
    svg=p.locator(board)
    assert first[1]['lane']==3 and first[1]['tall']
    x=(first[1]['lane']-first[1]['left']+.5)*90
    def drag():
        t.stroke(board,[(x,151),(x+96,140),(x+276,151)])
    def restore():
        p.reload()
        t.welcome()
        t.tap('[data-act=pet-build]')
        t.waiting(board)
        assert draft()==first
        assert svg.get_attribute('data-state')=='ready'
    if t.cdp:
        svg.evaluate("""e=>e.addEventListener('gotpointercapture',ev=>e.releasePointerCapture(ev.pointerId),{once:true})""")
        drag()
        assert draft()==first
        # Interrupt a quick drive after the roof hits but before releasing.
        def send(event,y=None):
            pt=p.evaluate("""([x,y])=>{
              const a=new DOMPoint(x,y).matrixTransform(document.querySelector('.drive main>svg').getScreenCTM());
              return [{x:a.x,y:a.y,id:0}]
            }""",[x,y]) if y else []
            t.cdp.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=pt))
        send('Start',472);send('Move',223)
        assert svg.get_attribute('data-state')=='blocked'
        assert draft()==first
        p.evaluate("window.dispatchEvent(new Event('pagehide'))")
        send('End')
        assert svg.get_attribute('data-state')=='ready'
        assert draft()==first
        restore()
    # A move and the reset of the travel distance must not land separately.
    t.stroke(board,[(x,462),(x,200)])
    t.await_save(lambda:draft()[1]['blocked'])
    stopped=draft()
    assert stopped[0]==first[0] and stopped[1]['travel']>0
    p.evaluate("""()=>{
      const real=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args) {
        IDBObjectStore.prototype.put=real;
        const r=real.apply(this,args);this.transaction.abort();return r
      }
    }""")
    drag()
    t.waiting('.saving-error')
    t.snap('write-error')
    p.evaluate("""()=>{window.dispatchEvent(new Event('pagehide'));document.dispatchEvent(new Event('visibilitychange'))}""")
    p.wait_for_timeout(320)
    assert draft()==stopped
    p.reload();t.welcome();t.tap('[data-act=pet-build]');t.waiting(board)
    assert svg.get_attribute('data-state')=='blocked' and draft()==stopped
    drag()
    t.await_save(lambda:draft()[0][-1]['x']==5)
    assert draft()[1]['travel']==0
    t.tap('[data-drive-tool=undo]')
    assert draft()==first
    assert not t.state()['runs'] and not t.state()['completed'] and t.state()['balance']==3
    return dict(lostCapture=bool(t.cdp),interruptedPreview=bool(t.cdp),
                abortRecovered=True,blockedRestored=True,editAndUndo=True)


if __name__=='__main__':
    out=Path(sys.argv[1])
    with game(sys.argv[2]) as (browser,url):
        t=Replay(browser,url,out)
        try:
            result=run(t)
            print('PASS',result)
            record(out,result)
        except Exception:
            t.snap('failed');print(t.errors);raise
        finally:t.close()
