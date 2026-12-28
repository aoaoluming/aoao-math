"""End-to-end CDP gestures for three acts of every night adventure."""
from adventure_replay import game, record
from trip_replay import Trip
import sys, json, re
from pathlib import Path

manifest=json.loads((Path(__file__).resolve().parents[1]/"assets/audio/manifest.json").read_text(encoding="utf8"))

def narrated(t,q):
    text=q["prompt"]
    parts=[text] if text in manifest else re.findall(r"[^。！？]+[。！？]?",text)
    if parts and all(line in manifest for line in parts):
        return t.page.evaluate("xs => xs.includes(__clips.at(-1))",[parts[0],manifest[parts[0]]])
    return t.page.evaluate("q=>__prompts.some(u=>u.text===q.prompt&&u.lang==='zh-CN')",q)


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
    assert narrated(t,q),q["prompt"]
    if k==3 and not q.get("giftStart"):
        t.lights(5,k)
        for left in range(4,-1,-1):
            t.tap('[data-yard-undo]')
            t.await_save(lambda:t.run()['adventure']['lantern']['mask'].bit_count()==left)
            assert not t.run()['adventure']['lantern']['attempts']
    if q.get('giftStart'):
        for i,owner in enumerate(q["giftStart"]):
            if owner!=0:t.drag("gift",(260,333),i)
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
    assert narrated(t,other),other["prompt"]
    before=t.run()["adventure"]["lantern"]
    assert before["mask"]==lit and not before["hint"] and not before["attempts"]
    assert q["answer"]!=other["answer"]
    assert other["needsAdjustment"]
    t.tap("#next")
    assert t.run()["adventure"]["lantern"]["attempts"]==0
    if pictures or level in (176,177,178,179,180):
        t.snap(str(level)+"-adjust")
        t.tap('[data-yard-listen]')
        assert narrated(t,other)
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
    assert s["pet"]["nursery"]["seeds"][r["seed"]]==1
    assert t.page.locator("[data-seed-prize]").get_attribute("data-seed-prize")==r["seed"]
    if level==109:t.snap("seed-prize")
    t.tap("[data-yard-again]")
    t.waiting('#yard[data-phase="free"]')
    redraw=t.run()["questions"][0]
    assert redraw["variant"]!=q["variant"] and redraw["answer"]!=q["answer"]
    t.tap("[data-yard-home]")
    t.waiting("[data-map]")
    return dict(id=level,route=route,finale=end,variant=q["variant"],attempts=4,correct=3,earned=4)


if __name__=="__main__":
    out=sys.argv[1]
    rows=[]
    with game(path="release/" if "--release" in sys.argv else "dist/" if "--dist" in sys.argv else "") as (b,base):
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
