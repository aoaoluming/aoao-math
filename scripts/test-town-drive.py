"""Real touch on Chromium. Windows WebKit uses taps and mouse motion for drags."""
from pathlib import Path
import sys
from adventure_replay import Replay, game, record

board='.drive main>svg'
def run(t,engine):
    p=t.page
    p.set_default_timeout(6600)
    tap=t.tap
    drive=p.locator(board)
    def button(key):tap('[data-drive-tool="'+key+'"]')
    def tool(key):tap('[data-tool="'+str(key)+'"]')
    def attr(key):return drive.get_attribute('data-'+key)
    def lane():return 90*(int(attr("lane"))-int(attr('left'))+.5)
    def screen(name):
        p.wait_for_timeout(410)
        t.snap(name)
    def drag(dy,dx=0,offset=0,cancel=False,extra=False,fast=False):
        a,b=lane()+offset,528-float(attr('travel'))-32
        steps=1 if fast else 8
        t.stroke(board,[(a+dx*k/steps,b+dy*k/steps) for k in range(steps+1)],cancel=cancel,extra=extra)
    def push(**kw):drag(-232,**kw)
    def back():drag(229)
    def no_math():
        s=t.state()
        assert s['balance']==3 and not s['completed'] and not s['runs']
        assert not [e for e in s['events'] if e['type']=='attempt']
        assert len(s['ledger'])==original
        assert not p.evaluate('()=>scrollX||scrollY||getSelection().toString()')
    def hit_piece(i,dx,cancel=False,extra=False):
        x,y=p.locator(f'[data-drive-brick="{i}"]').evaluate("""e=>{
          const r=e.getBoundingClientRect(), svg=e.ownerSVGElement;
          const p=new DOMPoint(r.x+r.width*.5,r.y+r.height*.5).matrixTransform(svg.getScreenCTM().inverse());
          return [p.x,p.y];
        }""")
        t.stroke(board,[(x,y),(x+dx*.33,y-20),(x+dx,y-2)],cancel=cancel,extra=extra)
    original=len(t.state()['ledger'])
    tap('[data-act=pet-build]');screen('enter')
    tool('drive');t.waiting(board)
    assert attr('demo')=='true'
    screen('demo')
    if t.cdp:
        push(cancel=True,extra=True)
        assert attr('state')=='ready' and attr('travel')=='0'
    push(offset=22,fast=True)
    assert attr('state')=='passed'
    screen('low-through')
    back();assert attr('travel')=='0'
    button('tall');push(fast=True)
    assert attr('state')=='blocked'
    assert float(attr('travel'))<200
    p.locator('[data-drive-tool=short].drive-hint').wait_for()
    screen('tall-blocked')
    back();drag(0,450)
    assert int(attr('lane'))==8
    push();assert attr('state')=='passed'
    screen('tall-through')
    button('short')
    hit_piece(2,137)
    assert p.locator('[data-drive-tool=undo]').is_enabled()
    button('undo')
    button('build')
    assert p.locator('[data-piece]').count()==0 and not t.state()['pet'].get('town')
    def put(x):t.stroke('.atelier main>svg',[(x,286)])
    put(330);put(450);tool(3);put(390)
    initial=t.state()['pet']['town']
    assert [q['x'] for q in initial]==[2,4,2],initial
    screen('child-bridge')
    tool('drive')
    assert attr('demo')=='false' and attr('lane')=='3'
    button('tall')
    if t.cdp:
        hit_piece(2,234,cancel=True,extra=True)
        assert t.state()['pet']['town']==initial
    push(offset=-22);screen('own-stop')
    assert attr('state')=='blocked' and t.state()['pet']['town']==initial
    stopped=attr('travel')
    p.reload();t.welcome();tap('[data-act=pet-build]');t.waiting(board)
    assert attr('state')=='blocked' and attr('travel')==stopped
    hit_piece(2,266,extra=bool(t.cdp))
    assert attr('state')=='ready' and t.state()['pet']['town'][-1]['x']==5
    screen('own-shift')
    push()
    assert attr('state')=='open' and not p.locator('.drive-sparks').count() and len(t.state()['pet']['town'])==3
    button('undo')
    assert t.state()['pet']['town']==initial and attr('travel')=='0'
    button('short')
    push();screen('own-pass')
    no_math()
    p.reload()
    t.welcome()
    tap('[data-act=pet-build]')
    t.waiting(board)
    assert t.state()['pet']['town']==initial and attr('state')=='passed'
    button('listen')
    screen('resume')
    button('build')
    assert p.locator('[data-piece]').count()==3 and 'townDrive' not in t.state()['pet']
    tool('drive')
    hit_piece(2,266)
    button('build')
    assert t.state()['pet']['town']!=initial
    tool('undo')
    assert t.state()['pet']['town']==initial
    tap('[data-act=home]')
    tap('[data-act=pet-build]')
    assert not p.locator('.drive').count()
    no_math()
    return dict(engine=engine,viewport=p.viewport_size,firstTouchAndCancel=bool(t.cdp),obstruction=True,
                passBoth=True,undo=True,restored=True,noPayment=True,noAttempts=True,errors=t.errors)

if __name__=="__main__":
    out=Path(sys.argv[1]);engine=sys.argv[2]
    count=int(sys.argv[3]) if len(sys.argv)>3 else 1
    records=[]
    with game(engine,sys.argv[4] if len(sys.argv)>4 else "") as (b,url):
        for w,h in [(1024,650),(1180,820),(844,390),(1366,1024),(1024,768)][:count]:
            t=Replay(b,url,out/f'{w}-{h}',w,h)
            try:
                records.append(run(t,engine))
                record(out,records);print("PASS",records[-1],flush=True)
            except Exception:
                t.snap('failed')
                print(t.page.locator('body').inner_text()[:250],t.errors)
                raise
            finally:t.close()
