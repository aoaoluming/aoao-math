"""Real pointer streams in isolated checkpoint games. No household data or live audio."""
from adventure_replay import Replay, game, record
from parade_edges import details, SOURCES, fort_pull
import sys
from pathlib import Path

out = Path(sys.argv[1])
engine = 'webkit' if '--webkit' in sys.argv else 'chromium'
build = 'dist/' if '--dist' in sys.argv else 'release/' if '--release' in sys.argv else ''
levels = [int(v) for v in sys.argv[2:] if v.isdigit()] or [208,209,210,211]


class Patrol(Replay):
    def guard(self):
        return self.run()['adventure']['garden']

    def answer(self,good=True):
        self.waiting('[data-garden-answer]')
        g=self.guard()
        q=self.run()['questions'][g['index']]
        v=q['answer'] if good else next(v for v in q['options'] if v!=q['answer'])
        self.tap(f'[data-garden-answer="{v}"]')
        self.waiting('[data-parade-ammo]' if good else '[data-garden-stolen]')

    def groups(self):
        return self.page.locator('[data-pack]').evaluate_all("""nodes=>nodes.map(n=>{
          const v=n.closest('[data-fort-map]') ?
            n.ownerSVGElement.getScreenCTM().inverse().multiply(n.getScreenCTM()) :
            n.transform.baseVal.consolidate().matrix;
          return {i:+n.dataset.pack,x:v.e,y:v.f,count:n.querySelectorAll('[data-member]').length}
        }).sort((a,b)=>a.i-b.i)""")

    def shoot(self,pts,**kwargs):
        if len(pts)==1 and not kwargs.get('cancel') and not kwargs.get('extra'):
            self.touch_point('.garden-board',pts[0])
            return
        self.stroke('.garden-board',pts,**kwargs)

    def tries(self):
        return len([v for v in self.state()['events'] if v['type']=='attempt'])


def play(r,level):
    pg=r.page
    r.reach(level)
    r.waiting(f'[data-level="{level}"] [data-parade-cover]')
    label=str((level-200)*5)
    r.snap(label+'-entry')
    r.enter(level)
    r.waiting('[data-parade]')
    r.snap(label+'-intro')
    r.waiting('[data-garden-answer]')
    g=r.guard()
    kind=g['parade']['kind']
    size=2 if kind=='fort' else 3
    assert g['hits']==0 and not r.tries()
    initial=r.groups()
    assert len(initial)==size
    r.tap('[data-garden-repeat]')
    pg.wait_for_timeout(810)
    assert initial==r.groups() and r.guard()['lives']==4
    r.snap(label+'-question')
    for h in range(6):
        r.answer()
        rows=r.groups()
        assert len(rows)==size-h%size
        if h==0:
            start=rows
            pg.wait_for_timeout(735)
            rows=r.groups()
            if kind=='march':
                assert all(a['x']>b['x'] and a['y']==b['y'] for a,b in zip(start,rows))
            if kind in ['fleet','sky']: assert start!=rows
            r.snap(label+'-loaded')
            if r.cdp:
                r.shoot([(rows[0]['x'],rows[0]['y'])],cancel=True,extra=True)
            r.shoot([(45,62)])
            assert r.guard()['phase']=='loaded' and r.tries()==1
            r.resume(level)
            r.waiting('[data-parade-ammo]')
            rows=r.groups()
            assert r.guard()['hits']==0 and r.tries()==1
        if h==size:
            if kind=='march':assert max(x['count'] for x in rows)==3
            r.snap(label+'-second')
        target=max(rows,key=lambda a:a['count']) if h==size else rows[-1]
        x,y=target['x'],target['y']
        launch=SOURCES[kind]
        path=[launch,((x+launch[0])/2,(y+launch[1])/2),(x,y)] if h%2==0 and '--tap-only' not in sys.argv else [(x,y)]
        if kind=='fort':
            if '--tap-only' in sys.argv:
                r.shoot([(x,y)])
                pg.wait_for_timeout(500)
                assert r.guard()['phase']=='loaded' and r.guard()['hits']==h
            target=rows[0]
            path=[launch,fort_pull(h)]
        r.shoot(path,delay=160 if h==0 else 0)
        r.await_save(lambda:r.guard()['hits']==h+1,timeout=4)
        assert r.guard()['parade']['cleared'][-1]==target['i']
        if h in (0,size):
            pg.wait_for_timeout(255)
            r.snap(label+'-blast-'+str(h))
            pg.wait_for_timeout(611)
            r.snap(label+'-land-'+str(h))
        if h<5:
            r.waiting('[data-garden-answer]')
            frozen=r.groups()
            pg.wait_for_timeout(222)
            assert frozen==r.groups()
            if h==0:
                r.resume(level)
                r.waiting('[data-garden-answer]')
                assert r.groups()==frozen
    r.waiting('.garden-ending')
    paid=r.state()
    assert r.run()['reward']==4 and r.run()['settled'] and r.tries()==6
    assert len([v for v in paid['ledger'] if v.get('level')==level])==1
    r.snap(label+'-finish')
    r.tap('[data-garden-home]')
    r.waiting('.adventure')
    assert r.state()['balance']==paid['balance']
    return dict(level=level,display=label,kind=kind,hits=6,attempts=6,paid=4,frozen=True,resumed=True,engine=engine)


if __name__=='__main__':
    with game(engine,build) as (b,base):
        if '--preview' in sys.argv:
            base='http://localhost:4174/'
        elif '--offline' in sys.argv:
            base=(Path.cwd()/'release/index.html').as_uri()
        results=[]
        for level in levels:
            r=Patrol(b,base,out)
            try:
                res=details(r,level) if '--edges' in sys.argv else play(r,level)
                results.append(res)
                print('PASS', {k:v for k,v in res.items() if k!='layout'},flush=True)
                record(out,results)
            except Exception:
                r.snap(str(level)+'-error')
                print(r.errors,flush=True)
                if r.page.locator('[data-parade]').count():print(r.guard(),r.groups(),flush=True)
                raise
            finally:r.close()
