"""Silent end-to-end tests of the unassisted sling on disposable profiles."""
from pathlib import Path
from math import hypot
import sys

from adventure_replay import Replay, game, record
from parade_edges import GRIP, finger, fort_pull, visibility

out = Path(sys.argv[1])
engine = 'webkit' if '--webkit' in sys.argv else 'chromium'


def observe_flight(page):
    # The flight itself is the only feedback. Sample the transforms of the
    # bird and its parents, independently of the persisted collision point.
    page.locator('[data-action]').evaluate("""layer=>{
        window.flightFrames=[];
        window.fortImpact=null;
        const sample=()=>{
            const node=layer.querySelector('[data-bird-at] > g, [data-flying-bird] > g');
            if(!node)return;
            const m=node.transform.baseVal.getItem(0).matrix;
            const visible=node.ownerSVGElement.getScreenCTM().inverse().multiply(node.getScreenCTM());
            flightFrames.push([m.e,m.f,visible.e,visible.f]);
        };
        sample();
        const observer=new MutationObserver(()=>{
            const boom=layer.querySelector('[data-fort-boom]');
            if(!boom){sample();return;}
            // The animation replaces the blast element on every frame.
            // Capture its centre in the same callback that first sees it.
            window.fortImpact={
                centre:[+boom.dataset.x,+boom.dataset.y],
                view:layer.closest('[data-fort-map]').getAttribute('transform')
            };
            observer.disconnect();
        });
        observer.observe(layer,{childList:true});
    }""")


def check_flight(page, wave, saved):
    frames=page.evaluate('flightFrames')
    x0,y0,_,_=frames[0]
    zoom=[.596,.508,.445][wave]
    vx=(244-x0)*10.4*zoom
    vy=(234-y0)*10.4*zoom
    assert vx>0 and len(frames)>6 and frames[-1][0]>750,frames
    errors=[]
    prev=x0
    screen=0
    for x,y,sx,sy in frames:
        assert x>=prev-.1 and sx>=screen-.1,(prev,x,screen,sx)
        prev,screen=x,sx
        assert 38<sx<950 and 90<sy<500,(sx,sy)
        t=(x-244)/vx
        expect=234+vy*t+755*max(t,0)**2
        errors.append(abs(expect-y))
    assert max(errors)<.25,(errors,frames)
    assert hypot(frames[-1][0]-saved['x'],frames[-1][1]-saved['y'])<.02
    return dict(samples=len(frames),maxArcError=round(max(errors),5))


def observe_return(page):
    # Measure the redraws in the page's clock. A screenshot or a slow
    # round trip to WebKit must not subtract time from the real return.
    page.locator('.garden-board').evaluate("""board=>{
        window.birdReturn={};
        const observer=new MutationObserver(()=>{
            const state=board.dataset.gardenPhase;
            if(state==='return'){
                const splash=board.querySelector('[data-fort-landing]');
                birdReturn.kind=splash?.dataset.fortLanding;
                birdReturn.start=performance.now();
                birdReturn.slack=!!board.querySelector('[data-slack]');
                birdReturn.view=board.querySelector('[data-fort-map]').getAttribute('transform');
            }else if(state==='loaded' && birdReturn.start){
                birdReturn.elapsed=Math.round(performance.now()-birdReturn.start);
                observer.disconnect();
            }
        });
        observer.observe(board,{attributes:true,attributeFilter:['data-garden-phase']});
    }""")


def play(r,level):
    p=r.page
    r.enter(level)
    r.waiting('[data-garden-answer]')
    def guard():
        return r.run()['adventure']['garden']
    def check_loaded():
        r.waiting('[data-garden-phase=loaded] [data-parade-ammo]')
    def answer():
        r.waiting('[data-garden-answer]')
        q=r.run()['questions'][guard()['index']]
        r.tap(f'[data-garden-answer="{q["answer"]}"]')
        check_loaded()
    def pull(x,y,start=GRIP):
        finger(r,'Start',start)
        finger(r,'Move',(x,y))
        p.wait_for_timeout(65)
    def attempts():
        return len([e for e in r.state()['events'] if e['type']=='attempt'])
    def camera():
        return p.locator('[data-fort-map]').get_attribute('transform')
    def bird():
        return p.locator('[data-bird-at] > g').evaluate("""n=>{
            const m=n.ownerSVGElement.getScreenCTM().inverse().multiply(n.getScreenCTM());
            return [m.e,m.f];
        }""")
    def no_guide():
        assert not p.locator('[data-trajectory],[data-sling-impact],[data-first-contact],[data-sling-demo]').count()
        assert not p.locator('.garden-board').get_attribute('data-aim')
        assert not p.locator('[data-focus] > *,[data-action] [stroke-dasharray]').count()

    answer()
    r.waiting('[data-sling-demo]')
    r.snap('ready')
    home=camera()
    initial=r.run()['questions']
    r.touch_point('.garden-board',(679,395))
    p.wait_for_timeout(190)
    assert guard()['hits']==0 and attempts()==1
    pull(214,395)
    no_guide()
    east=bird()
    finger(r,'Move',(210,395))
    west=bird()
    assert abs(east[1]-west[1])<2 and abs(west[1]-395)<2
    finger(r,'Move',GRIP)
    finger(r,'End')
    check_loaded()
    # Ten successful grabs near the edge, pauses, a correction and a cancel.
    drag_errors=[]
    for i in range(10):
        start=(GRIP[0]+(52 if i%2 else -52),GRIP[1]+(25 if i%3 else -25))
        finger(r,'Start',start)
        offsets=[(31,12),(64,29),(87,52),(109,60),(107,62),(109,61),(109,-14),(66,8),(2,3)] if i==0 else [(75,42)]
        for dx,dy in offsets:
            finger(r,'Move',(start[0]-dx,start[1]+dy))
            p.wait_for_timeout(510 if dx==87 else 30)
            x,y=bird()
            no_guide()
            assert camera()==home
            drag_errors.append(hypot(x-GRIP[0]+dx,y-GRIP[1]-dy))
        finger(r,'Move',start)
        finger(r,'End')
        check_loaded()
    assert max(drag_errors)<2,drag_errors
    pull(510,269)
    no_guide()
    r.snap('forward')
    finger(r,'End')
    check_loaded()
    pull(112,321)
    no_guide()
    r.snap('low')
    finger(r,'Move',(109,394))
    p.wait_for_timeout(85)
    no_guide()
    r.snap('high')
    assert camera()==home
    finger(r,'Move',GRIP)
    finger(r,'End')
    check_loaded()
    assert guard()['hits']==0 and attempts()==1
    if r.cdp:
        r.stroke('.garden-board',[GRIP,(120,424)],cancel=True,extra=True)
        check_loaded()
        pull(148,409)
        visibility(p,True)
        finger(r,'End')
        visibility(p,False)
        check_loaded()
        r.resume(level)
        check_loaded()
        assert r.run()['questions']==initial and camera()==home

    misses=[]
    for name,dx,dy,expected in [('river',37,28,'water'),('bank',62,18,'grass'),('long',125,80,'grass')]:
        pull(212-dx,310+dy)
        no_guide()
        observe_return(p)
        finger(r,'End')
        p.wait_for_function("()=>!!window.birdReturn.start")
        landing=p.evaluate('birdReturn')
        assert landing['kind']==expected and landing['slack'] and landing['view']!=home,landing
        if name=='long':
            # The home grip is empty until the camera returns.
            finger(r,'Start',GRIP)
            finger(r,'Move',(90,385))
            assert p.locator('[data-garden-phase=return]').count()
            finger(r,'End')
        r.snap('miss-'+name)
        check_loaded()
        elapsed=p.evaluate('birdReturn.elapsed')
        assert camera()==home and 800<=elapsed<1700,elapsed
        assert guard()['hits']==guard()['shots']==0 and guard()['lives']==4 and attempts()==1
        misses.append(dict(location=name,kind=expected,returnMs=elapsed))

    hits=[]
    for h in range(6):
        if h:answer()
        wave=h//2
        home=camera()
        if h%2==0:
            p.wait_for_timeout(210)
            r.snap('tower-'+str(wave+1))
        tx,ty=fort_pull(h,lower=h in (0,4))
        grip=(229,325) if h==0 else GRIP
        pull(tx+grip[0]-212,ty+grip[1]-310,grip)
        no_guide()
        assert camera()==home and hypot(bird()[0]-tx,bird()[1]-ty)<2
        if h==0:
            assert not p.evaluate('()=>String(getSelection())')
            r.snap('grip')
        observe_flight(p)
        finger(r,'End')
        p.wait_for_timeout(80)
        if h==0:r.snap('release')
        p.wait_for_function("()=>!!window.fortImpact")
        hit=p.evaluate("window.fortImpact")
        view=hit['view']
        assert view!=home
        centre=hit['centre']
        contact=guard()['parade']['contact']
        assert contact['range'] and centre==[contact['x'],contact['y']]
        motion=check_flight(p,wave,contact['stop'])
        if h in (0,2,4):
            p.wait_for_timeout(48)
            r.snap('boom-'+str(wave+1))
        assert guard()['hits']==h+1
        hits.append(dict(pull=[212-tx,ty-310],boom=centre,where=contact,
                         slot=guard()['parade']['cleared'][-1],**motion))
        if h==0:
            r.resume(level)
            r.waiting('[data-fort-boom]')
            assert camera()==view and guard()['parade']['contact']==contact
            assert guard()['hits']==1 and attempts()==1
        if h<5:
            r.waiting('[data-garden-answer]')
            frozen=p.locator('[data-fort-map]').inner_html()
            world=camera()
            r.tap('[data-garden-repeat]')
            p.wait_for_timeout(265)
            assert p.locator('[data-fort-map]').inner_html()==frozen and camera()==world
    r.waiting('.garden-ending')
    assert r.run()['reward']==4 and attempts()==6 and len([e for e in r.state()['ledger'] if e.get('level')==level])==1
    assert [e['slot'] for e in hits]==[1,0,0,1,1,0]
    r.tap('[data-garden-home]')
    r.waiting('.adventure')
    return dict(engine=engine,level=level,attempts=attempts(),hits=hits,misses=misses,
                grips=10,maxDragError=round(max(drag_errors),5),cancel=bool(r.cdp),reward=4,
                cameraRestored=True,noAimPreview=True,missKeptBird=True)


if __name__=='__main__':
    with game(engine,'dist/' if '--dist' in sys.argv else '') as (b,base):
        if '--preview' in sys.argv:base='http://localhost:4174/'
        if '--offline' in sys.argv:base=(Path.cwd()/'release/index.html').as_uri()
        r=Replay(b,base,out,1180 if '--wide' in sys.argv else 1024,820 if '--wide' in sys.argv else 650)
        try:
            rows=play(r,next((int(s) for s in sys.argv[2:] if s.isdigit()),209))
            record(out,rows)
            print('PASS',engine,rows['grips'],'grips',sum(h['samples'] for h in rows['hits']),'flight samples',rows['misses'],flush=True)
        except Exception:
            r.snap('error')
            print(r.errors,r.run()['adventure'].get('garden'),flush=True)
            raise
        finally:r.close()
