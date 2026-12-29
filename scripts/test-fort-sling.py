"""Physics and input regression through a real game, isolated and silent."""
import sys
from pathlib import Path
from math import hypot
from adventure_replay import game, Replay, record
from parade_edges import finger, visibility
out=Path(sys.argv[1])
engine='webkit' if '--webkit' in sys.argv else 'chromium'
fork=(244,319)


def observe_flight(page):
    # Read the actual SVG transforms rather than the annotated prediction.
    page.locator('[data-action]').evaluate("""layer=>{
        window.flightFrames=[];
        const sample=()=>{
            const bird=layer.querySelector('[data-bird-at] > g, [data-flying-bird] > g');
            if(!bird)return;
            const m=bird.transform.baseVal.getItem(0).matrix;
            flightFrames.push([m.e,m.f]);
        };
        sample();
        const observer=new MutationObserver(()=>{
            if(layer.querySelector('[data-fort-boom]'))observer.disconnect();
            else sample();
        });
        observer.observe(layer,{childList:true});
    }""")


def check_flight(page):
    frames=page.evaluate('flightFrames')
    x0,y0=frames[0]
    vx=(fork[0]-x0)*6.5
    vy=(fork[1]-y0)*6.5
    assert vx>0 and len(frames)>6 and frames[-1][0]>fork[0]+100,frames
    errors=[]
    prev=x0
    for x,y in frames:
        assert x>=prev-.1,(prev,x)
        prev=x
        # In the rubber the path is linear in x. Gravity starts at the fork.
        t=(x-fork[0])/vx
        expect=fork[1]+vy*t+520*max(t,0)**2
        errors.append(abs(expect-y))
    assert max(errors)<.25,(errors,frames)
    return dict(samples=len(frames),maxArcError=round(max(errors),5))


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
    def pull(x,y,start=fork):
        finger(r,'Start',start)
        finger(r,'Move',(x,y))
        p.wait_for_timeout(60)
    def dots():
        return p.locator('[data-trajectory]').evaluate("e=>[e.dataset.kind,+e.dataset.x,+e.dataset.y,+e.dataset.time]")
    def attempts():
        return len([e for e in r.state()['events'] if e['type']=='attempt'])
    answer()
    p.wait_for_timeout(1020)
    r.snap('ready')
    initial=r.run()['questions']
    r.touch_point('.garden-board',(621,398))
    p.wait_for_timeout(210)
    assert guard()['hits']==0 and attempts()==1
    # A near-vertical drag that crosses the fork must not jump upward.
    pull(246,405)
    def bird_position():
        return p.locator('[data-bird-at]').evaluate("el=>el.dataset.birdAt.split(',').map(Number)")
    east=bird_position()
    finger(r,'Move',(242,405))
    west=bird_position()
    assert abs(east[1]-west[1])<2 and abs(west[1]-405)<2
    finger(r,'Move',fork)
    finger(r,'End')
    check_loaded()
    # Grip near the outer edge. Move diagonally, pause, correct the angle
    # slightly, then take the same path back to cancel.
    start=(fork[0]+52,fork[1]+25)
    finger(r,'Start',start)
    drag_errors=[]
    offsets=[(31,12),(64,29),(87,52),(109,60),(107,62),(109,61),(109,-14),(66,8),(2,3)]
    for dx,dy in offsets:
        finger(r,'Move',(start[0]-dx,start[1]+dy))
        p.wait_for_timeout(450 if dx==87 else 35)
        x,y=bird_position()
        drag_errors.append(hypot(x-fork[0]+dx,y-fork[1]-dy))
    assert max(drag_errors)<2,drag_errors
    finger(r,'End')
    check_loaded()
    pull(510,269)
    assert not p.locator('[data-trajectory]').count()
    r.snap('forward')
    finger(r,'End')
    check_loaded()
    pull(123,300)
    assert p.locator('[data-trajectory]').count()==1
    lower=dots()
    r.snap('low')
    finger(r,'Move',(127,401))
    p.wait_for_timeout(78)
    higher=dots()
    r.snap('high')
    assert lower[2]>higher[2]+64,(lower,higher)
    finger(r,'Move',fork)
    finger(r,'End')
    check_loaded()
    assert guard()['hits']==0 and attempts()==1
    if r.cdp:
        r.stroke('.garden-board',[fork,(120,424)],cancel=True,extra=True)
        check_loaded()
        pull(148,409)
        visibility(p,True)
        finger(r,'End')
        visibility(p,False)
        check_loaded()
        r.resume(level)
        check_loaded()
        assert r.run()['questions']==initial
    pull(211,311)
    assert dots()[0]=='grass',dots()
    finger(r,'End')
    r.waiting('[data-garden-phase=return]')
    r.snap('miss')
    check_loaded()
    assert guard()['hits']==0 and guard()['lives']==4 and attempts()==1
    hits=[]
    for h in range(6):
        if h:answer()
        if h%2==0:
            p.wait_for_timeout(180)
            r.snap('tower-'+str(h//2+1))
        tx,ty={0:(123,300),2:(124,405),4:(114,323)}.get(h,(114,343))
        grip=(261,334) if h==0 else fork
        pull(tx+grip[0]-fork[0],ty+grip[1]-fork[1],grip)
        before=dots()
        assert before[0] not in ('grass','out')
        assert not p.locator('[data-sling-demo]').count()
        if h==0:
            assert not p.evaluate('()=>String(getSelection())')
            r.snap('grip')
        observe_flight(p)
        finger(r,'End')
        p.wait_for_timeout(94)
        if h==0:r.snap('release')
        r.waiting('[data-fort-boom]')
        centre=p.locator('[data-fort-boom]').evaluate("e=>[+e.dataset.x,+e.dataset.y]")
        motion=check_flight(p)
        assert hypot(centre[0]-before[1],centre[1]-before[2])<2,(centre,before)
        if h in (0,2,4):
            p.wait_for_timeout(38)
            r.snap('boom-'+str(h//2+1))
            p.wait_for_timeout(110)
            r.snap('follow-'+str(h//2+1))
            p.wait_for_timeout(487)
            r.snap('land-'+str(h//2+1))
        assert guard()['hits']==h+1
        hits.append(dict(aim=before,boom=centre,where=guard()['parade']['contact'],slot=guard()['parade']['cleared'][-1],**motion))
        if h==0:
            r.resume(level)
            r.waiting('[data-garden-answer]')
            assert guard()['hits']==1 and attempts()==1
        if h<5:
            r.waiting('[data-garden-answer]')
            frozen=p.locator('[data-cast]').inner_html()
            r.tap('[data-garden-repeat]')
            p.wait_for_timeout(265)
            assert p.locator('[data-cast]').inner_html()==frozen
    r.waiting('.garden-ending')
    assert r.run()['reward']==4 and attempts()==6 and len([e for e in r.state()['ledger'] if e.get('level')==level])==1
    assert [e['slot'] for e in hits]==[1,0,0,1,1,0]
    r.tap('[data-garden-home]')
    r.waiting('.adventure')
    return dict(engine=engine,level=level,attempts=attempts(),hits=hits,missKeptBird=True,
                maxDragError=round(max(drag_errors),5),cancel=bool(r.cdp),reward=4)


if __name__=='__main__':
    with game(engine,'dist/' if '--dist' in sys.argv else '') as (b,base):
        if '--preview' in sys.argv:base='http://localhost:4174/'
        if '--offline' in sys.argv:base=(Path.cwd()/'release/index.html').as_uri()
        r=Replay(b,base,out,1180 if '--wide' in sys.argv else 1024,820 if '--wide' in sys.argv else 650)
        try:
            rows=play(r,next((int(s) for s in sys.argv[2:] if s.isdigit()),209))
            record(out,rows)
            print('PASS',rows,flush=True)
        except Exception:
            r.snap('error')
            print(r.errors,r.run()['adventure'].get('garden'),flush=True)
            raise
        finally:r.close()
