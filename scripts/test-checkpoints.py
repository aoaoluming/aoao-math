"""Touch win/loss, retry, cancellation and resume using the actual saved deck."""
import sys
import json
from adventure_replay import ROOT, Replay, game, record
from parade_edges import GRIP, fort_pull

voices=json.loads((ROOT/"assets/audio/manifest.json").read_text("utf8"))


def play(replay, number):
    p=replay.page
    level=63 if number==7 else 201+number-int(number>7)
    replay.enter(level)
    replay.waiting("[data-garden-answer]")
    assert replay.run()["level"]==level
    balance=replay.state()["balance"]
    first=replay.run()["questions"]
    sample=number in (1,2,3,4,5,7,8,9,10,11,13,15,24,27,50)
    kind=("march","fort","fleet","sky")[(number-8)%4] if number>=8 else None
    playable="[data-parade-ammo]" if kind else "[data-garden-aim],[data-mission-world]"
    def guard():
        return replay.run()["adventure"]["garden"]
    def answer(correct=True):
        run=replay.run()
        q=run["questions"][run["adventure"]["garden"]["index"]]
        value=q["answer"] if correct else next(v for v in q["options"] if v!=q["answer"])
        replay.tap(f'[data-garden-answer="{value}"]')

    if sample:
        replay.snap(f"{number}-entry")
        if replay.cdp:
            replay.stroke(".garden-board", [(240,450),(498,420)], cancel=True,extra=True)
        assert guard()["lives"]==4
        answer(False)
        replay.waiting("[data-garden-stolen]")
        replay.waiting("[data-garden-answer]")
        assert guard()["lives"]==3
        replay.resume(level)
        replay.waiting("[data-garden-answer]")
        assert guard()["lives"]==3 and replay.run()["questions"]==first
    actions=[]
    while guard()["hits"] < 6:
        replay.waiting("[data-garden-answer]")
        prior=guard()
        if sample:
            replay.snap(f"{number}-question-{prior['index']}")
        answer()
        replay.waiting(playable)
        if sample and prior["hits"] in [0,4] and prior["shots"]==prior["hits"]:
            loaded=guard()
            replay.resume(level)
            replay.waiting(playable)
            assert guard()["lives"]==loaded["lives"] and guard()["phase"]=="loaded"
        current=guard()
        if sample:
            replay.snap(f"{number}-play-{prior['index']}")
        if kind:
            assert current['parade']['kind']==kind and not current.get("mission")
            group=2 if kind=="fort" else 3
            assert current['parade']['wave']==current['hits']//group
            assert len(current['parade']['cleared'])==current['hits']%group
            if kind=="fort":
                replay.stroke(".garden-board",[GRIP,(174,327),fort_pull(current['hits'])])
            else:
                x,y=p.locator('[data-pack]').first.evaluate("""n=>{
                    const m=n.transform.baseVal.consolidate().matrix;return [m.e,m.f]
                }""")
                replay.touch_point(".garden-board",(x,y))
            actions.append(kind)
        elif current.get("mission"):
            replay.mission(current["mission"])
            actions.append(current["mission"]["route"])
        else:
            angle=current["aim"]
            replay.stroke(".garden-board",[(220,390),(220,443),(220,390+(angle-30)/.22)])
            actions.append("launch")
        replay.await_save(lambda:guard()["phase"]!="loaded")
        assert len(actions)<=18,actions
        if guard()["hits"]<6:replay.waiting("[data-garden-answer]")
    replay.waiting(".garden-ending")
    assert "菜园守住啦" in p.locator(".garden-result").inner_text()
    has_speech=p.evaluate("()=>typeof window.speechSynthesis!=='undefined'")
    if kind:
        p.wait_for_function("clip=>window.__clips.includes(clip)",arg=voices["大灰狼都被赶跑了！"])
    elif number!=7:
        p.wait_for_function("clip=>window.__clips.includes(clip)",arg=voices["三轮都完成啦，菜园守住啦！"])
    s=replay.state()
    run=s["runs"][s["active"]]
    attempts=[e for e in s["events"] if e["type"]=="attempt" and e["runId"]==run["id"]]
    assert run["settled"] and run["reward"]==4 and s["balance"]==balance+4
    seed=run["seed"]
    assert p.locator("[data-seed-prize]").get_attribute("data-seed-prize")==seed
    assert s["pet"]["nursery"]["seeds"][seed]==1
    assert len([r for r in s["ledger"] if r["id"]==run["id"]])==1
    assert sum(int(e["correct"]) for e in attempts)==len(actions)
    if number!=7:
        assert len(set(e["question"]["sourceLevel"] for e in attempts[:4]))==4
        if kind:
            assert actions==[kind]*6 and [e['round'] for e in attempts if e['correct']]==[i//group+1 for i in range(6)]
        else:
            assert len(set(actions))==3,actions
    if sample:
        replay.snap(f"{number}-won")
        replay.tap("[data-garden-restart]")
        replay.waiting("[data-garden-answer]")
        assert replay.run()["questions"][0]["variant"]!=first[0]["variant"]
        for i in range(4):
            answer(False)
            replay.waiting("[data-garden-stolen]")
            if i!=3:replay.waiting("[data-garden-answer]")
        replay.waiting(".garden-ending")
        assert replay.run()["failed"] and replay.run()["reward"]==0
        assert "seed" not in replay.run() and not p.locator("[data-seed-prize]").count()
        assert replay.state()["pet"]["nursery"]==s["pet"]["nursery"]
        assert replay.state()["balance"]==balance+4 and replay.state()["completed"][str(level)]==1
        replay.snap(f"{number}-lost")
    replay.tap("[data-garden-home]")
    replay.waiting(".adventure")
    return dict(chapter=number,level=level,attempts=len(attempts),moves=actions,lives=run["adventure"]["garden"]["lives"],hits=6,reward=4,lossAndResume=sample,speechAPI=has_speech)


if __name__=="__main__":
    out=sys.argv[1]
    engine="webkit" if "--webkit" in sys.argv else "chromium"
    path="release/" if "--release" in sys.argv else "dist/" if "--dist" in sys.argv else ""
    selected=[int(v) for v in sys.argv[2:] if v.isdigit()]
    with game(engine,path) as (browser, base):
        results=[]
        for number in (selected or range(1,51)):
            replay=Replay(browser,base,out)
            try:
                r=play(replay,number)
                results.append(r)
                record(out,results)
                print("PASS",r,flush=True)
            except Exception:
                replay.snap(f"{number}-failed")
                print(replay.errors,flush=True)
                raise
            finally:
                replay.close()
