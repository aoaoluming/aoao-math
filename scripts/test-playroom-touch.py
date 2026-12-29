"""Verify playroom adventures with isolated Chromium CDP touch input."""
import itertools
import json
import sys
from pathlib import Path

from trip_replay import Trip
from quiet_playback import quiet_playback
import os
from playwright.sync_api import sync_playwright

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("AOAO_GAME_TEST_URL","http://127.0.0.1:4174")
MANIFEST = json.loads(Path("assets/audio/manifest.json").read_text(encoding="utf8"))
LEVELS = [int(n) for n in sys.argv[2:]] or [16, 17, 18, 19, 20]
VIEWPORT = {"width": 1024, "height": 650} if "small" in OUT.name else {"width": 1180, "height": 820}
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(viewport=VIEWPORT,
                                  is_mobile=True, has_touch=True)
    quiet_playback(context); page = context.new_page()
    page.set_default_timeout(16000)
    cdp = context.new_cdp_session(page)
    errors, recordings = [], set()
    page.on("pageerror", lambda error: (errors.append(str(error)), print("PAGEERROR", error, flush=True)))
    page.on("request", lambda request: recordings.add(request.url.partition('?')[0].rsplit("/", 1)[-1])
            if request.url.partition('?')[0].endswith(".mp3") else None)

    def saved():
        return page.evaluate("async () => (await import('./src/store.js')).openStore()")

    def current():
        s = saved()
        r = s["runs"][s["active"]]
        body = r["adventure"]["bonus"]
        stage = body["stage"]
        return r, r["questions"][stage // 2], body["drafts"][str(stage)]

    def attempts():
        return [e for e in saved()["events"] if e["type"] == "attempt"]

    def snap(name):
        page.screenshot(path=OUT / f"{name}.png")

    def board(x, y):
        box = page.locator(".weekend-board").bounding_box()
        scale = min(box["width"] / 1000, box["height"] / 540)
        return (box["x"] + (box["width"] - 1000 * scale) / 2 + x * scale,
                box["y"] + (box["height"] - 540 * scale) / 2 + y * scale)

    def selector(role, index=None):
        return f'[data-workshop="{role}"]' + (f'[data-index="{index}"]' if index is not None else "")

    def center(sel):
        rect = page.locator(sel).first.bounding_box()
        return rect["x"] + rect["width"] / 2, rect["y"] + rect["height"] / 2

    def send(kind, *points):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
            {"x": p[0], "y": p[1], "id": i} for i, p in enumerate(points)
        ]})

    def tap(sel):
        send("touchStart", center(sel))
        page.wait_for_timeout(65)
        send("touchEnd")
        page.wait_for_timeout(125)

    def drag(start, end, picture=None, cancel=False, extra=False, pause=150):
        send("touchStart", start)
        for i in range(1, 10):
            xy = tuple(a + (b-a)*i/9 for a,b in zip(start,end))
            send("touchMove", xy)
        if extra:
            second = center('[data-bonus="home"]')
            send("touchStart", end, second)
            send("touchMove", end, second)
        if picture:
            snap(picture)
        send("touchCancel" if cancel else "touchEnd")
        page.wait_for_timeout(pause)

    def stage(i):
        page.locator(f'.bonus-stage[data-stage="{i}"]').wait_for()

    def start(level):
        page.locator(".adventure").wait_for()
        if page.locator("#welcome-start").count():
            page.locator("#welcome-start").tap()
        Trip.attached(page).enter(level)
        page.locator(".weekend-board").wait_for()

    def item(i, x, y, photo=None, cancel=False, extra=False, pause=155):
        drag(center(selector("item",i)), board(x,y), photo, cancel, extra, pause)

    def counts():
        d=current()[2]
        return [d["items"].count(p) for p in ("left","right")]

    def advance():
        tap('[data-bonus="advance"]')

    def pin_point(q,i):
        return 500+(i-(q["initial"]-1)/2)*76,211+((i+q["variant"])%2)*29

    def push(q, i, photo=None):
        x,y=pin_point(q,i)
        drag(center(selector("ball")),board(x,y+40),photo,pause=460)

    def exercise(level):
        r,q,d=current()
        if level==16:
            push(q,0,"16-push")
            assert current()[2]["items"].count("down")==1
            snap("16-down")
            x,y=pin_point(q,0)
            item(0,x,y-36,"16-restore")
            assert "down" not in current()[2]["items"]
        elif level==17:
            tap(selector("drum-stock"))
            assert counts()==[0,0]
            snap("17-stock-cue")
            tap(selector("drum",0))
            tap(selector("drum",1))
            page.wait_for_timeout(330)
            assert counts()==[1,1]
            snap("17-beats")
            item(0,320,260,"17-return-token")
            assert counts()==[0,1]
        elif level==18:
            item(0,470,257,"18-held-plank")
            assert current()[2]["planks"]==[0]
            snap("18-added-plank")
            item(0,230,422)
            assert not current()[2]["planks"]
        elif level==19:
            edge, below_clip = board(252, 443), board(245, 402)
            item(0, 245, 402)
            assert current()[2]["clips"].get("0") == 0, "release below the clip"
            item(0, 450, 421)
            drag(edge, below_clip, cancel=True, extra=True)
            assert current()[2]["items"][0] == "stock"
            drag(edge, below_clip, "19-low-release-preview")
            assert current()[2]["clips"].get("0") == 0, "grab at the edge of the prop"
            item(0,650,338,"19-held-prop")
            assert current()[2]["items"][0]=="stage"
            assert current()[2]["clips"]["0"]==6
            drag(center(selector("lamp")),board(750,479),"19-held-light")
            assert current()[2]["lamp"]>700
            item(0,450,421)
            assert current()[2]["items"][0]=="stock"
        else:
            item(0,735,310,"20-held-weight",pause=40)
            item(1,260,309,pause=410)
            assert counts()==[1,1]
            item(1,510,475,pause=410)
            assert counts()==[0,1]
            snap("20-tilted")
            item(0,510,475)
            assert counts()==[0,0]

    def solve(level,q):
        d=current()[2]
        if level==16:
            n=q["initial"]-q["answer"][0] if q["standing"] else q["answer"][0]
            for i in range(n):
                push(q,i)
            assert current()[2]["items"].count("down")==n
        elif level==17:
            for side,n in enumerate(q["answer"]):
                for _ in range(n): tap(selector("drum",side))
            assert counts()==q["answer"]
        elif level==18:
            remaining=q["capacity"]-q["initial"]
            wanted=q["answer"][1]
            matches=next(indices for n in range(1,len(q["parts"])+1)
                         for indices in itertools.combinations(range(len(q["parts"])),n)
                         if (wanted is None or wanted==n) and sum(q["parts"][i] for i in indices)==remaining)
            for i in matches:
                item(i,470,257)
            assert current()[2]["planks"]==list(matches)
        elif level==19:
            for kind,n in enumerate(q["answer"]):
                for j in range(n or 0):
                    i=kind+j*2
                    item(i,226+i*77,335)
            assert current()[2]["items"].count("stage")==sum(n or 0 for n in q["answer"])
        else:
            for side,n in enumerate(q["answer"]):
                for _ in range(n-counts()[side]):
                    first=current()[2]["items"].index("stock")
                    item(first,258 if side==0 else 741,300,pause=380)
            assert counts()==q["answer"]

    page.goto(BASE)
    tap("#welcome-start")
    initial = saved()
    snap("01-home")
    tap("[data-adventure-page]")
    assert page.locator("[data-level]").count() == 5
    snap("02-more-adventures")
    tap("[data-adventure-page]")
    assert page.locator("[data-level]").count() == 5
    snap("03-playroom-page")
    for level in LEVELS:
        start(level)
        stage(0)
        snap(f"{level}-free")
        n = len(attempts())
        exercise(level)
        assert len(attempts()) == n
        advance()
        for phase in (1,3):
            stage(phase)
            q = current()[1]
            assert MANIFEST[q["prompt"]] in recordings, (level, "question audio not requested")
            count_before = len(attempts())
            tap('[data-bonus="repeat"]')
            advance()
            assert len(attempts()) == count_before + 1 and not attempts()[-1]["correct"]
            assert page.locator('[data-bonus="repeat"].workshop-rehear').count() == 1
            snap(f"{level}-{phase}-mistake")
            draft_before = current()[2]
            if level==16:
                drag(center(selector("ball")),board(395,211),cancel=True,extra=True)
            elif level==17:
                drag(center(selector("drum",0)),board(325,405),cancel=True,extra=True)
            elif level==18:
                item(0,417,257,cancel=True,extra=True)
            elif level==19:
                drag(center(selector("lamp")),board(725,479),cancel=True,extra=True)
            else:
                item(draft_before["items"].index("stock"),745,300,cancel=True,extra=True)
            assert current()[2] == draft_before, (level, "cancel changed draft")
            assert page.evaluate("document.scrollingElement.scrollTop") == 0
            solve(level,q)
            page.wait_for_timeout(450)
            snap(f"{level}-{phase}-answer")
            assert len(attempts()) == count_before + 1
            r, original, d = current()
            if phase == 1:
                tap('[data-bonus="home"]')
                start(level)
                stage(phase)
                reopened, same_question, same_draft = current()
                assert reopened["id"] == r["id"] and same_question == original and same_draft["items"] == d["items"]
            page.reload()
            start(level)
            stage(phase)
            r2, resumed, d2 = current()
            assert r2["id"] == r["id"] and resumed == original and d["items"] == d2["items"]
            advance()
            assert attempts()[-1]["correct"]
            snap(f"{level}-{phase}-solved")
            advance()
            if phase == 1:
                Trip.attached(page).toy(resume=level in (12,18))
                stage(2)
                snap(f"{level}-free-2")
                before_free = len(attempts())
                exercise(level)
                assert len(attempts()) == before_free
                advance()
        page.locator(".weekend-ending").wait_for()
        snap(f"{level}-complete")
        tap('[data-bonus="home"]')
        page.locator('.adventure').wait_for()
        print(f"PASS level {level}", flush=True)
    snap("99-return")
    s = saved()
    size = len(LEVELS)
    assert s["balance"] - initial["balance"] == size*4 and s["pet"] == initial["pet"]
    assert len(attempts()) == size*4 and sum(e["correct"] for e in attempts()) == size*2
    assert not errors, errors
    ready = {"engine":"Chromium CDP touch", "levels":LEVELS, "explicit_attempts":size*4,
             "correct":size*2,"reloads":size*2,"home_reopens":size,"multi_touch_cancel":size*2,"reward":size*4,"pet_unchanged":True,"visible_retry_cue":10,
             "audio_requests":sorted(recordings),"errors":errors}
    (OUT/"results.json").write_text(json.dumps(ready,indent=2)+"\n",encoding="utf8")
    browser.close()
