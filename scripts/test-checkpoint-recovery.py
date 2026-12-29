"""Abort saves in private test runs at count, answer, action and payment boundaries."""
from adventure_replay import game,record,Replay
from parade_edges import GRIP,fort_pull
import sys


def abort_next_write(r):
    r.page.evaluate("""()=>{
        const original=IDBObjectStore.prototype.put
        IDBObjectStore.prototype.put=function(...args) {
          IDBObjectStore.prototype.put=original
          const request=original.apply(this,args)
          this.transaction.abort()
          return request
        }
    }""")


def verify_rollback(r, before):
    r.waiting(".saving-error")
    r.page.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})
      document.dispatchEvent(new Event('visibilitychange'))
      window.dispatchEvent(new Event('pagehide'))
    }""")
    assert r.state()==before, "incomplete write reached storage"


def case(browser,base,out,kind):
    r=Replay(browser,base,out)
    try:
        level = 209 if kind.startswith("fort-") else 63 if kind=="classic" else 208 if kind.startswith("parade") else 204
        r.enter(level)
        r.waiting("[data-garden-answer]")
        def guard():
            return r.run()['adventure']['garden']
        q=r.run()['questions'][0]
        if kind=="fort-legacy":
            r.tap(f'[data-garden-answer="{q["answer"]}"]')
            r.waiting("[data-parade-ammo]")
            r.tap("[data-garden-home]")
            r.waiting(".adventure")
            r.page.goto(base+'style.css')
            r.page.evaluate("""async()=>{
              const store=await import('./src/store.js')
              const s=await store.openStore(), g=s.runs[s.active].adventure.garden
              Object.assign(g,{phase:'hit',shots:1,hits:1})
              Object.assign(g.parade,{intro:false,cleared:[1],hitTime:1,time:1,
                  contact:{x:462,y:411,type:'crate'}})
              await store.write(s)
            }""")
            r.page.goto(base)
            r.welcome()
            r.enter(level)
            r.waiting('[data-fort-boom]')
            # The previous contact was in board coordinates. Keep the hit
            # and replay it on the correct storey, not over the river.
            assert float(r.page.locator('[data-fort-boom]').get_attribute('data-x'))>900
            r.waiting('[data-garden-answer]')
            assert guard()['parade']['cleared']==[1] and guard()['index']==1
            assert guard()['hits']==guard()['shots']==1 and 'contact' not in guard()['parade']
            assert len([e for e in r.state()["events"] if e["type"]=="attempt"])==1
            assert r.run()['questions'][0]==q and r.state()['balance']==3
        elif kind in ("parade-hit","fort-hit"):
            def fire():
                if kind=="fort-hit":
                    r.stroke(".garden-board",[GRIP,fort_pull(0)])
                else:
                    r.touch_point(".garden-board",(570,167))
            r.tap(f'[data-garden-answer="{q["answer"]}"]')
            r.waiting("[data-parade-ammo]")
            before=r.state()
            abort_next_write(r)
            fire()
            verify_rollback(r,before)
            r.resume(level)
            r.waiting("[data-parade-ammo]")
            assert guard()["parade"]["cleared"]==[] and guard()["hits"]==0
            fire()
            r.waiting("[data-garden-answer]")
            assert guard()["parade"]["cleared"]==[0] and guard()["hits"]==1
            assert len([e for e in r.state()["events"] if e["type"]=="attempt"])==1
        elif kind=="parade-legacy":
            r.tap("[data-garden-home]")
            r.waiting(".adventure")
            r.page.goto(base+'style.css')
            r.page.evaluate("""async()=>{
              const store=await import('./src/store.js')
              const s=await store.openStore()
              const g=s.runs[s.active].adventure.garden
              delete g.parade
              Object.assign(g,{hits:4,shots:4,index:4,phase:'loaded',lives:3})
              await store.write(s)
            }""")
            r.page.goto(base)
            r.welcome()
            r.waiting('[data-level="208"]')
            assert '守护战' in r.page.locator('[data-level="208"] .level-title').inner_text()
            r.enter(level)
            r.waiting("[data-garden-aim]")
            assert "parade" not in guard() and guard()["hits"]==4 and guard()["lives"]==3
            assert r.run()["questions"][0]==q
        elif kind in ("answer","count","action"):
            if kind=="action":
                r.tap(f'[data-garden-answer="{q["answer"]}"]')
                r.waiting("[data-mission-area]")
                assert guard()["mission"]["route"]=="sweep"
            before=r.state()
            abort_next_write(r)
            if kind=="answer":
                wrong=next(v for v in q['options'] if v!=q['answer'])
                r.tap(f'[data-garden-answer="{wrong}"]')
            elif kind=="count":
                r.tap('[data-garden-count="0"]')
            else:
                pt=guard()["mission"]["course"]["patches"][0]
                x,y=pt["x"],pt["y"]
                r.stroke("[data-mission-area]",[(x-88,y),(x+86,y)])
            verify_rollback(r,before)
            r.resume(level)
            r.waiting('[data-mission-area]' if kind=="action" else '[data-garden-answer]')
            assert r.run()['questions'][0]==q
            assert guard()['lives']==4 and not guard().get("counted")
            assert r.state()['balance']==3
            if kind=="action":
                assert guard()["mission"]["moves"]==0
                r.mission(guard()["mission"])
                r.await_save(lambda:guard()["hits"]==1)
            else:
                assert not [e for e in r.state()['events'] if e['type']=='attempt']
        else:
            # Only seed the persisted pre-settlement frame. The regular surface
            # must do both the first payment attempt and the one after reload.
            r.tap("[data-garden-home]")
            r.waiting('.adventure')
            r.page.goto(base+'style.css')
            r.page.evaluate("""async lost=>{
              const store=await import('./src/store.js')
              const s=await store.openStore()
              const g=s.runs[s.active].adventure.garden
              if(lost)Object.assign(g,{lives:0,phase:'steal'})
              else {
                Object.assign(g,{hits:6,shots:6,phase:'hit'})
                if(g.parade?.kind==='fort')Object.assign(g.parade,{intro:false,wave:2,cleared:[0,1],hitTime:1,time:1})
                else if(g.parade)Object.assign(g.parade,{intro:false,wave:1,cleared:[0,1,2],hitTime:1,time:1})
              }
              await store.write(s)
            }""",kind.endswith("loss"))
            r.page.goto(base)
            r.welcome()
            r.enter(level)
            r.waiting(".garden-board")
            before=r.state()
            assert not r.run()['settled']
            abort_next_write(r)
            verify_rollback(r,before)
            r.resume(level)
            r.waiting(".garden-ending")
            s=r.state()
            win=not kind.endswith("loss")
            assert r.run()['settled'] and r.run()['reward']==(4 if win else 0)
            assert s['balance']==(7 if win else 3)
            assert len([x for x in s['ledger'] if x.get('level')==level])==int(win)
            r.page.reload()
            r.welcome()
            assert r.state()['ledger']==s['ledger']
        return dict(level=level,aborted=kind,unchangedStorage=True,recovered=True)
    except Exception:
        r.snap(kind+'-failed')
        raise
    finally:
        r.close()


out = sys.argv[1]
engine = sys.argv[2] if len(sys.argv)>2 else 'chromium'
with game(engine) as (b,base):
    rows=[]
    for kind in sys.argv[3:] or ['count','answer','action','loss','win','classic','parade-legacy','parade-hit','parade-win','parade-loss','fort-hit','fort-legacy','fort-win']:
        rows.append(case(b,base,out,kind))
        record(out,rows)
        print(engine,'PASS',rows[-1],flush=True)
