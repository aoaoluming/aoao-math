"""Check every card on tablet sizes, including the chapter map, on an isolated profile."""
import json
import sys
from adventure_replay import Replay, game, record


def audit(r, width, height):
    p=r.page
    p.wait_for_timeout(340)
    r.snap(f"{width}-{height}-home")
    pages=[]
    issues=[]
    for n in range(1,51):
        rows=p.locator("[data-level]").evaluate_all("""cards=>cards.map(c=>{
           const rect=sel=>c.querySelector(sel).getBoundingClientRect()
           const box=c.getBoundingClientRect(),title=rect('.level-title'),line=rect('.level-subtitle'),chip=rect('.reward-chip'),art=rect('.level-art')
           return {level:+c.dataset.level,num:+c.dataset.number,title:c.querySelector('.level-title').innerText,guard:c.classList.contains('guard-card'),
             inside:box.right<=innerWidth+1&&box.bottom<=innerHeight+1&&box.top>=0&&box.left>=0,
             readable:line.bottom<=box.bottom-2 && title.top>=box.top && title.left>=art.right-2 && (line.bottom<=chip.top+1||line.right<=chip.left+1),
             size:[Math.round(box.width),Math.round(box.height)]}
        })""")
        assert len(rows)==5,(n,width,height,rows)
        assert [x["num"] for x in rows]==list(range(5*n-4,5*n+1))
        assert [x["guard"] for x in rows]==[False]*4+[True]
        for row in rows:
            if not (row['inside'] and row['readable']):
                issues.append(row)
        pages.append(rows)
        if n in [2,5,7,8,25,44,50] or any(not x['readable'] for x in rows):
            r.snap(f"{width}-{height}-ch{n}")
        if n<50:r.tap("[data-adventure-page]")
    assert sorted(v["level"] for rows in pages for v in rows)==list(range(1,251))
    r.tap("[data-adventure-back]")
    assert p.locator("[data-number='245']").count()
    r.tap("[data-map]")
    r.snap(f"{width}-{height}-map")
    for key in ['add','sub','pattern','challenges','night','rewards']:
        r.tap('[data-browse="'+key+'"]')
        r.snap(f"{width}-{height}-{key}")
        ids=p.locator("[data-level]").evaluate_all("es=>es.map(e=>+e.dataset.level)")
        assert ids and len(ids)==5
        if key=='challenges':assert p.locator(".guard-card").count()==5
        if key=='night':assert all(109<=i<=201 for i in ids)
        r.tap("[data-map]")
    r.tap("[data-classic]")
    r.waiting("[data-garden-answer]")
    assert r.run()["level"]==63
    r.tap("[data-garden-home]")
    r.waiting("[data-level='63']")
    r.resume(63)
    r.waiting("[data-garden-answer]")
    print("coverage",width,height,len(pages)*5,"layout issues",len(issues),issues[:2],flush=True)
    return dict(width=width,height=height,pages=pages,issues=issues)


if __name__=="__main__":
    out,engine=sys.argv[1:3]
    results=[]
    path=next((arg for arg in sys.argv[3:] if not arg.startswith("--")), "")
    with game(engine,path) as (browser, base):
        sizes=[(1024,650),(1180,820),(1024,768),(1366,1024)]
        if "--compact" in sys.argv[3:]:
            sizes=[(844,390),(760,360),(960,462),(1024,570)]
        for width,height in sizes:
            r=Replay(browser,base,out,width,height)
            try:
                results.append(audit(r,width,height))
                record(out,results)
            except Exception:
                r.snap("failed")
                print(r.errors,flush=True)
                raise
            finally:
                r.close()
    assert not any(x["issues"] for x in results)
