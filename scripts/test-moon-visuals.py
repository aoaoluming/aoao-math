"""Check hit-test geometry in the real play surfaces, not just SVG markup."""
from pathlib import Path
import sys
from adventure_replay import game,record
from trip_replay import Trip

def view(t,w,h):
    p=t.page
    p.set_default_timeout(7500)
    def shot(name):
        p.wait_for_timeout(425)
        t.snap(name)
    initial=t.state()
    shot('home')
    entries=p.locator('.companion-links button').evaluate_all("""items=>items.map(b=>{
        const r=b.getBoundingClientRect(),icon=b.querySelector('svg').getBoundingClientRect()
        return {label:b.getAttribute('aria-label'),w:Math.round(r.width),h:Math.round(r.height),
          ok:r.width>=44 && r.height>=44 && r.bottom<innerHeight+1 &&
             r.right<=innerWidth+1 && icon.width>24 && icon.height>24 &&
             b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })""")
    assert len(entries)==6 and all(r['ok'] for r in entries),entries
    assert p.locator('.level-art [data-postcard]').count()==4
    t.tap('[data-act=pet-garden]');t.waiting('.dew-board')
    shot('greenhouse')
    t.tap('[data-dew=home]');t.waiting('.adventure')
    t.tap('[data-act=pet-build]')
    def proportions():
        dim=p.locator('.atelier main>svg .valley-round').evaluate_all("""items=>items.map(o=>{
          const m=o.getScreenCTM();return Math.abs(m.a/m.d-1)
        })""")
        assert len(dim)==3 and max(dim)<.015,dim
        return max(dim)
    p.wait_for_timeout(180)
    maximum=proportions()
    for x in (330,450):t.stroke('.atelier main>svg',[(x,286)])
    t.tap('[data-tool="3"]');t.stroke('.atelier main>svg',[(390,215)])
    shot('brick')
    t.tap('[data-tool="drive"]');t.waiting('.drive')
    p.wait_for_timeout(185)
    maximum=max(maximum,proportions())
    t.tap('[data-drive-tool=tall]')
    t.stroke('.drive main>svg',[(585,495),(585,265)])
    assert p.locator('.drive main>svg').get_attribute('data-state')=='blocked'
    shot('stop')
    t.tap('[data-drive-tool=short]')
    t.stroke('.drive main>svg',[(585,495),(585,265)])
    assert p.locator('.drive main>svg').get_attribute('data-state')=='passed'
    shot('through')
    t.tap('[data-drive-tool=home]');t.waiting('.adventure')
    t.enter(112);t.waiting('#yard[data-phase=free]')
    t.drag('cap',None,1)
    assert p.locator('[data-yard=cap].night-response').count()==1
    assert p.locator('#yard [data-night-place="3"]').count()==1
    t.tap('[data-yard-home]')
    t.enter(172);t.waiting('#yard[data-phase=free]')
    t.drag('gift',(251,342),0)
    assert p.locator('[data-guest="0"].night-delighted').count()==1
    t.drag('gift',(242,365),1)
    assert p.locator('[data-guest="0"].night-delighted').count()==1
    t.snap('receive')
    t.drag('gift',(750,339),0)
    assert p.locator('[data-guest="1"].night-delighted').count()==1
    s=t.state()
    assert not [e for e in s['events'] if e.get('type') in ('hint','attempt')]
    assert s['ledger']==initial['ledger'] and s['balance']==initial['balance']==3
    assert not p.evaluate("()=>scrollY||scrollX||getSelection().toString()")
    return dict(size=[w,h],entries=entries,roundnessError=round(maximum,5),
                evenAndUneven=True,nightResponse=True,noPageErrors=True)

if __name__=='__main__':
    out=Path(sys.argv[1])
    engine=sys.argv[2]
    rows=[]
    with game(engine) as (browser,url):
        for w,h in [(1024,650),(1180,820),(1024,768),(1366,1024)]:
            t=Trip(browser,url,out/f'{w}-{h}',w,h)
            try:
                rows.append(view(t,w,h))
                record(out,rows)
                print('PASS',w,h,flush=True)
            except Exception:
                print(t.errors);t.snap('failed')
                raise
            finally:t.close()
