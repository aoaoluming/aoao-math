"""Verify all workshop adventures using isolated Chromium CDP touch input."""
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
LEVELS = [10, 11, 12, 13, 14]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(viewport={"width": 1180, "height": 820},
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

    def hold_item(where, x, y, picture=None, cancel=False, extra=False):
        ids = current()[2]["items"]
        drag(center(selector("item", ids.index(where))), board(x,y), picture, cancel, extra)

    def numbers():
        return [current()[2]["items"].count(name) for name in ("left", "right")]

    def advance():
        tap('[data-bonus="advance"]')

    def exercise(level, phase):
        q = current()[1]
        name = f'{level}-{phase}'
        if level == 10:
            drag(board(575,233),board(668,242),name+"-lever")
            page.wait_for_timeout(420)
            assert numbers()[1] == 1
            assert current()[2]["side"] == 1
            hold_item("right",380,370,name+"-transfer")
            assert numbers() == [1,0]
            hold_item("left",230,207)
            assert numbers() == [0,0]
        elif level == 11:
            drag(board(558,230),board(655,228),name+"-gate")
            assert current()[2]["side"] == 1
            tap(selector("pump"))
            snap(name+"-flow")
            assert numbers() == [0,1]
            page.wait_for_timeout(390)
            hold_item("right",350,406,name+"-transfer")
            assert numbers() == [1,0]
        elif level == 12:
            hold_item("stock",280,428,name+"-load")
            assert current()[2]["items"].count("cart") == 1
            tap(selector("tip"))
            assert numbers() == [0,0]
            drive_truck(435,name+"-driving")
            tap(selector("tip"))
            snap(name+"-tilt")
            assert numbers() == [1,0]
            page.wait_for_timeout(390)
            hold_item("left",390,424,name+"-return")
            assert numbers() == [0,0]
        elif level == 13:
            stamp(name+"-roller")
            hold_item("ready",390,405,name+"-share")
            assert numbers() == [1,0]
            hold_item("left",760,410)
            assert numbers() == [0,1]
            hold_item("right",464,269)
            assert numbers() == [0,0]
        else:
            hold_item("left",640,183,name+"-load")
            assert current()[2]["items"].count("platform") == 1
            drive_lift(308)
            hold_item("platform",348,365)
            assert current()[2]["items"].count("platform") == 1 and numbers()[1] == 0
            drive_lift(412,name+"-lift")
            hold_item("platform",348,365)
            assert numbers()[1] == 1
            page.wait_for_timeout(440)
            hold_item("right",641,364,name+"-return")
            drive_lift(229)
            hold_item("platform",344,174)
            assert numbers()[1] == 0

    def drive_truck(x, picture=None):
        prev = current()[2]["truckX"]
        drag(board(prev+119,402),board(x+119,402),picture)
        assert abs(current()[2]["truckX"]-x) <= 2

    def drive_lift(y, picture=None):
        prev = current()[2]["liftY"]
        drag(board(837,prev-20),board(837,y-20),picture)
        assert abs(current()[2]["liftY"]-y) <= 2

    def stamp(picture=None):
        drag(board(250,224),board(735,253),picture)
        assert "raw" not in current()[2]["items"]

    def solve(level, q):
        left, right = q["answer"]
        if level == 10:
            for side, wanted in enumerate([left,right]):
                if wanted is None:
                    continue
                for _ in range(wanted-numbers()[side]):
                    start = board(575,233)
                    drag(start,board(675 if side else 457,230),pause=105)
        elif level == 11:
            for side, wanted in enumerate([left,right]):
                if current()[2]["side"] != side:
                    drag(board(558,230),board(661 if side else 468,232))
                for _ in range(wanted-numbers()[side]):
                    tap(selector("pump"))
        elif level == 12:
            for side, wanted in enumerate([left,right]):
                dest = [435,740][side]
                for _ in range(wanted-numbers()[side]):
                    x = current()[2]["truckX"]
                    hold_item("stock",x-42,422)
                    if x != dest:
                        drive_truck(dest)
                    tap(selector("tip"))
        elif level == 13:
            stamp()
            for n,x in [(left,375),(right,768)]:
                for _ in range(n):
                    hold_item("ready",x,406)
        elif level == 14:
            moved = 0
            while moved < right:
                batch = min(3,right-moved)
                for _ in range(batch):
                    hold_item("left",645,176)
                drive_lift(412)
                for _ in range(batch):
                    hold_item("platform",344,367)
                moved += batch
                if moved < right:
                    drive_lift(229)
        assert numbers()[0] == left and (right is None or numbers()[1] == right), (level,q,numbers())

    page.goto(BASE)
    tap("#welcome-start")
    initial = saved()
    snap("01-home")
    tap("[data-adventure-page]")
    assert page.locator("[data-level]").count() == 5
    snap("02-more-adventures")
    for level in LEVELS:
        start(level)
        stage(0)
        snap(f"{level}-free")
        n = len(attempts())
        exercise(level, 0)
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
            if level in (10,11):
                drag(board(575 if level==10 else 558,230),board(690,231),cancel=True,extra=True)
            elif level == 12:
                drag(board(452,403),board(680,407),cancel=True,extra=True)
            elif level == 13:
                drag(board(250,224),board(730,255),cancel=True,extra=True)
            else:
                drag(board(837,209),board(837,401),cancel=True,extra=True)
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
                exercise(level, 2)
                assert len(attempts()) == before_free
                advance()
        page.locator(".weekend-ending").wait_for()
        snap(f"{level}-complete")
        tap('[data-bonus="home"]')
        page.locator('.adventure').wait_for()
        print(f"PASS level {level}", flush=True)
    snap("99-return")
    s = saved()
    assert s["balance"] - initial["balance"] == 20 and s["pet"] == initial["pet"]
    assert len(attempts()) == 20 and sum(e["correct"] for e in attempts()) == 10
    assert not errors, errors
    ready = {"engine":"Chromium CDP touch", "levels":LEVELS, "explicit_attempts":20,
             "correct":10,"reloads":10,"home_reopens":5,"multi_touch_cancel":10,"reward":20,"pet_unchanged":True,"visible_retry_cue":10,
             "audio_requests":sorted(recordings),"errors":errors}
    (OUT/"results.json").write_text(json.dumps(ready,indent=2)+"\n",encoding="utf8")
    browser.close()
