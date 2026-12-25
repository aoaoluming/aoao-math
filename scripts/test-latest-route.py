"""Natural chapter paging with two unfinished adventures, then tap at both edges."""
from adventure_replay import game,record
from trip_replay import Trip
from pathlib import Path
import sys


def check(t):
    p=t.page
    p.set_default_timeout(6500)
    assert not p.locator(".resume-arrow").count()
    t.enter(172)
    t.waiting('#yard[data-phase="free"]')
    t.drag('gift',(254,340))
    old=t.run()
    t.tap('[data-yard-home]')
    t.waiting('.adventure')
    t.enter(109)
    t.waiting('#yard[data-phase="free"]')
    t.lights(4,0)
    t.drag('rearrange')
    t.drag('veil')
    newest=t.run()
    t.tap('[data-yard-home]')
    t.waiting('.adventure')
    assert p.locator('[data-level="109"] .resume-arrow').is_visible()
    assert not p.locator('.direct-return').count()
    t.tap('[data-map]')
    t.tap('[data-chapter="1"]')
    panels=[]
    for chapter in range(1,51):
        data=p.locator('.section-label').evaluate("""el=>{
          const rect=q=>el.querySelector(q)?.getBoundingClientRect()
          const a=rect('.course-map'), b=rect('.direct-return'), c=rect('h2'), d=rect('.adventure-pager')
          const mark=rect('.latest-thumb>svg')
          const bound=document.querySelector('.level-card').getBoundingClientRect()
          return {chapter:el.querySelector("h2").textContent,
             thumb:b?[Math.round(b.width),Math.round(b.height)]:null,
             ok: (!b||a.right+4<=b.left && b.left>=0 && b.top>=0 && b.height>=44 && b.width>=72 &&
                 b.bottom<bound.top && mark.height>=34 && mark.width>=40) &&
               (b||a).right+2<=c.left && c.right+2<=d.left && d.right<=innerWidth+1 &&
               c.bottom<=bound.top && c.top>=0 && !scrollX && !scrollY }
        }""")
        panels.append(data)
        assert data['ok'],data
        assert bool(data['thumb'])== (not p.locator('[data-level="109"]').count())
        if chapter in (26,43):t.snap('route-'+str(chapter))
        if chapter!=50:t.tap('[data-adventure-page]')
    for offset in (9,-9):
        if offset<0:
            t.tap('[data-map]')
            t.tap('[data-browse="add"]')
        b=p.locator('.direct-return').bounding_box()
        p.touchscreen.tap(b['x']+offset+(b['width'] if offset<0 else 0),b['y']+.5*b['height'])
        t.waiting('#yard[data-phase="free"]')
        assert t.run()['id']==newest['id']
        assert t.run()['adventure']['lantern']==newest['adventure']['lantern']
        t.tap('[data-yard-home]')
        t.waiting('.adventure')
    t.enter(172)
    t.waiting('#yard[data-phase="free"]')
    assert t.run()['id']==old['id'] and t.run()['adventure']['lantern']['split'][0]==0
    t.tap('[data-yard-home]')
    t.tap('[data-map]')
    t.tap('[data-latest]')
    t.waiting('#yard[data-phase="free"]')
    assert t.run()['id']==old['id']
    assert len(t.state()['runs'])==2 and t.state()['balance']==3
    assert not [e for e in t.state()['events'] if e.get('type') in ('attempt','hint')]
    return dict(viewport=p.viewport_size,pages=len(panels),edges=2,
                thumbnail=panels[0]['thumb'],switchedBack=True,noExtraRuns=True)

if __name__=='__main__':
    out=Path(sys.argv[1]); engine=sys.argv[2]
    results=[]
    with game(engine) as (browser,url):
        for w,h in [(1024,650),(1180,820),(1024,768),(1366,1024)]:
            t=Trip(browser,url,out/f'{w}-{h}',w,h)
            try:
                results.append(check(t))
                record(out,results)
                print('PASS',results[-1],flush=True)
            except Exception:
                t.snap('failed')
                raise
            finally:
                t.close()
