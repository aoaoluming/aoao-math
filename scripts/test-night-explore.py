"""Touch the nine exploration toys, then verify map and cross-topic resume."""
from adventure_replay import game,record
from trip_replay import Trip
from pathlib import Path
import sys

def play(t,level):
    p=t.page
    p.set_default_timeout(7200)
    t.enter(level);t.waiting('#yard[data-phase=free]')
    q=t.run()['questions'][0];kind=q['kind']
    def saved():return t.run()['adventure']['lantern']
    def snap(tag):
        if kind in [0,5,6,8]:
            p.wait_for_timeout(510)
            t.snap(f'{kind}-{tag}')
    def first(n):
        t.lights(n,kind)
        assert p.locator('[data-yard=echoDot]').count()==n
        return saved()
    def none():
        assert not [e for e in t.state()['events'] if e.get('type') in ('attempt','hint')]
        assert t.state()['balance']==3
        assert not t.state()['completed']
    snap('start')
    a=first(1)
    assert p.locator('[data-yard=veil]').count()==0
    snap('one')
    source=first(5)
    assert source['introduced'] and p.locator('[data-yard=veil]').count()==1
    snap('five')
    t.drag('rearrange')
    assert saved()['formation']==1
    snap('groups')
    t.drag('rearrange')
    assert saved()['formation']==2
    t.drag('echoDot',None,3)
    assert saved()['mask']==source['mask']
    if t.cdp:
        old=saved()
        t.drag('veil',(451,78),cancel=True,extra=True)
        assert saved()==old
    t.drag('veil',(496,82))
    before=saved()
    assert 466<before['cloudX']<513 and before['mask']==source['mask']
    snap('hidden')
    t.tap('[data-yard-home]');t.waiting('.adventure')
    t.tap('[data-map]');t.tap('[data-browse=add]')
    t.waiting('.direct-return');snap('entry')
    assert p.locator('.direct-return .resume-cloud').is_visible()
    assert p.locator('.direct-return').evaluate("""b=>{
        const r=b.getBoundingClientRect(),t=b.querySelector('.latest-thumb').getBoundingClientRect()
        const m=document.querySelector('.course-map').getBoundingClientRect()
        return r.width>=72 && r.height>=44 && t.width>40 && t.height>=36 &&
          r.left>=m.right+4 && r.top>0 && r.bottom<innerHeight &&
          [r.left+8,r.right-8].every(x=>document.elementFromPoint(x,r.y+r.height/2).closest('button')===b)
    }""")
    t.tap('.direct-return');t.waiting('#yard[data-phase=free]')
    assert saved()['cloudX']==before['cloudX'] and saved()['formation']==2
    if kind==0:
        p.reload();t.welcome()
        t.tap('[data-map]');t.tap('[data-latest]')
        t.waiting('#yard[data-phase=free]')
        assert saved()['mask']==source['mask'] and saved()['cloudX']==before['cloudX']
    if t.cdp and kind==0:
        t.drag('bloom',(156,312),5,cancel=True,extra=True)
        assert saved()['mask']==before['mask'] and saved()['cloudX']==before['cloudX']
    t.drag('veil',(893,90))
    assert saved()['cloudX']>870
    t.drag('rearrange')
    assert saved()['formation']==0 and saved()['mask']==source['mask']
    t.drag('veil')
    first(6)
    assert t.yard('veil',0)[0]>850
    first(2)
    t.drag('veil')
    assert saved()['cloudX']<700
    assert not first(1).get('cloudX')
    assert p.locator('[data-yard=veil]').count()==0
    first(2)
    assert t.yard('veil',0)[0]>850
    first(1)
    none()
    t.tap('#next');t.waiting('#yard[data-phase=math]')
    snap('math')
    assert p.locator('[data-yard=veil],[data-yard=echoDot],[data-yard=rearrange]').count()==0
    assert saved()['mask']==0 and saved()['attempts']==0 and not saved().get('cloudX')
    assert p.locator('#line').inner_text()==q['prompt']
    t.tap('[data-yard-listen]')
    assert not p.locator('#guide .bonus-gesture').count()
    none()
    return dict(level=level,kind=kind,first=1,explored=5,cloud=before['cloudX'],final=1,
                resume=True,attempts=0,errors=t.errors)
if __name__=='__main__':
    out=Path(sys.argv[1]);engine=sys.argv[2]
    levels=[int(x) for x in sys.argv[3:]] or range(109,118)
    results=[]
    with game(engine) as (b,url):
        for level in levels:
            t=Trip(b,url,out)
            try:
                results.append(play(t,level))
                print('PASS',results[-1],flush=True)
                record(out,results)
            except Exception:
                t.snap('failed');print(t.errors)
                raise
            finally:t.close()
