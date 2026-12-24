"""End-to-end CDP gestures for three acts of every night adventure."""
from adventure_replay import game, record
from trip_replay import Trip
import sys


def play(t,level):
    t.enter(level)
    t.waiting('#yard[data-phase="free"]')
    qs=t.run()["questions"]
    assert len(qs)==3
    q,other,last=qs
    k=q["kind"]
    pictures=level<118 or level in (123,151,162,171,172,183,194,199,200,201)
    label=str(level) if pictures else None
    if k==7:
        t.lights(3,k)
        t.drag("fruit",(472,240),1)
        assert t.run()["adventure"]["lantern"]["mask"]==5
        t.lights(3,k)
        assert t.run()["adventure"]["lantern"]["mask"]==7
    t.lights(1,k)
    t.tap("#next")
    t.waiting('#yard[data-phase="math"]')
    assert t.page.evaluate("q=>__prompts.some(u=>u.text===q.prompt&&u.lang==='zh-CN')",q)
    if k==3:
        t.lights(5,k)
        for left in range(4,-1,-1):
            t.tap('[data-yard-undo]')
            t.await_save(lambda:t.run()['adventure']['lantern']['mask'].bit_count()==left)
            assert not t.run()['adventure']['lantern']['attempts']
    t.tap("#next")
    t.tap("#next")
    t.await_save(lambda:t.run()["adventure"]["lantern"]["attempts"]==1)
    t.tap("[data-yard-help]")
    t.lights(q["answer"],k)
    lit=t.run()["adventure"]["lantern"]["mask"]
    t.tap("#next")
    route=t.toy(label,pictures)
    t.waiting('#yard[data-phase="math"]')
    assert t.run()["step"]==1
    assert t.page.evaluate("q=>__prompts.some(u=>u.text===q.prompt&&u.lang==='zh-CN')",other)
    before=t.run()["adventure"]["lantern"]
    assert before["mask"]==lit and not before["hint"] and not before["attempts"]
    assert q["answer"]!=other["answer"]
    if pictures:t.snap(label+"-adjust")
    if other.get("pattern"):
        t.tap('[data-yard="demo"]')
        assert t.run()["adventure"]["lantern"]["attempts"]==0
        assert t.page.locator("#guide").evaluate("e=>e.children.length>0")
    t.lights(other["answer"],k)
    t.resume(level)
    t.waiting('#yard[data-phase="math"]')
    assert t.run()["questions"]==qs and t.run()["step"]==1
    t.tap("#next")
    t.waiting('#yard[data-phase="action"]')
    t.drag('ride',(893,250))
    t.tap("#next")
    end=t.last(label,pictures)
    r=t.run()
    s=t.state()
    answers=[e for e in s["events"] if e["type"]=="attempt"]
    assert [e["correct"] for e in answers]==[False,True,True,True]
    assert [e["questionIndex"] for e in answers]==[0,0,1,2]
    assert [e["hintLevel"] for e in answers]==[0,1,0,0]
    assert len([e for e in s["ledger"] if e["id"]==r["id"]])==1 and r["reward"]==4
    t.tap("[data-yard-again]")
    t.waiting('#yard[data-phase="free"]')
    assert t.run()["questions"][0]["variant"]!=q["variant"]
    t.tap("[data-yard-home]")
    t.waiting("[data-map]")
    return dict(id=level,route=route,finale=end,variant=q["variant"],attempts=4,correct=3,earned=4)


if __name__=="__main__":
    out=sys.argv[1]
    rows=[]
    with game(path="release/" if "--release" in sys.argv else "") as (b,base):
        chosen=[int(n) for n in sys.argv[2:] if n.isdigit()]
        if "--levels" not in sys.argv and len(chosen)==2:
            chosen=range(chosen[0],chosen[1]+1)
        for level in chosen or range(109,202):
            t=Trip(b,base,out)
            try:
                rows.append(play(t,level))
                print("PASS",rows[-1],flush=True)
                record(out,rows)
            except Exception:
                t.snap(str(level)+"-failed")
                print(t.errors,flush=True)
                raise
            finally:t.close()
