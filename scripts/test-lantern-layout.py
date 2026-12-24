"""Tap every chapter and visit the former bird and night entrances on WebKit."""
import sys
from adventure_replay import Replay, game

with game('webkit',sys.argv[1] if len(sys.argv)>1 else '') as (browser,base):
    for width,height in [(1024,650),(1180,820)]:
        t=Replay(browser,base,"test-results/night-layout",width,height)
        p=t.page
        ids=[]
        visited=[]
        for chapter in range(1,51):
            cards=p.locator('[data-level]').evaluate_all('es=>es.map(e=>+e.dataset.level)')
            ids+=cards
            assert len(cards)==5
            assert p.evaluate("""()=>[...document.querySelectorAll('[data-level],.adventure-pager button,[data-map]')].every(e=>{
               const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"""),(chapter,width)
            for level in cards:
                if level!=201 and level not in range(102,118):
                    continue
                t.tap(f'[data-level="{level}"]')
                t.waiting("#yard")
                assert p.evaluate("""()=>getComputedStyle(document.querySelector('#yard')).touchAction==='none'&&document.documentElement.scrollWidth<=innerWidth""")
                if level==112:
                    t.tap('[data-yard=cap]')
                    t.tap('#next')
                    t.waiting('[data-phase=math]')
                    t.tap('[data-yard=cap]')
                    t.tap('[data-yard-undo]')
                    p.locator('[data-yard-undo]').wait_for(state='hidden')
                t.tap('[data-yard-home]')
                t.waiting(f'[data-level="{level}"]')
                visited.append(level)
            if chapter<50:
                t.tap("[data-adventure-page]")
        assert sorted(ids)==list(range(1,251))
        assert sorted(visited)==list(range(102,118))+[201]
        t.close()
        print("PASS WebKit",width,height,len(ids),len(visited),flush=True)
