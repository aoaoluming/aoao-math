"""Run three math studios with real CDP touch and an isolated IndexedDB."""
import json
import sys
from pathlib import Path

from trip_replay import Trip
from quiet_playback import quiet_playback
import os
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
sizes = [(1180, 820), (1024, 650)]
if len(sys.argv) > 2:
    sizes = sizes[:1]
manifest = json.loads(Path("assets/audio/manifest.json").read_text(encoding="utf8"))

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in sizes:
        context = browser.new_context(viewport={"width": width, "height": height},
                                      has_touch=True, is_mobile=True)
        quiet_playback(context); page = context.new_page()
        page.set_default_timeout(16000)
        errors, heard = [], set()
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("request", lambda req: heard.add(req.url.partition('?')[0].rsplit("/", 1)[-1]))
        cdp = context.new_cdp_session(page)
        prefix = f"{width}-{height}"

        def photo(name):
            page.screenshot(path=out / f"{prefix}-{name}.png")

        def board(x, y):
            box = page.locator(".weekend-board").bounding_box()
            s = min(box["width"] / 1000, box["height"] / 540)
            return (box["x"] + (box["width"] - 1000 * s) / 2 + x * s,
                    box["y"] + (box["height"] - 540 * s) / 2 + y * s)

        def role(name, i=None):
            s = f'[data-workshop="{name}"]'
            return s if i is None else s + f'[data-index="{i}"]'

        def center(s):
            box = page.locator(s).bounding_box()
            assert box, s
            return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

        def event(kind, *coords):
            cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
                {"x": x, "y": y, "id": i} for i, (x, y) in enumerate(coords)
            ]})

        def tap(target):
            event("touchStart", center(target) if isinstance(target, str) else target)
            event("touchEnd")
            page.wait_for_timeout(115)

        def drag(target, end, cancel=False, extra=False):
            a = center(target) if isinstance(target, str) else target
            event("touchStart", a)
            for i in range(1, 9):
                event("touchMove", (a[0] + (end[0] - a[0]) * i / 8,
                                    a[1] + (end[1] - a[1]) * i / 8))
            if extra:
                extra_point = center('[data-bonus="home"]')
                event("touchStart", end, extra_point)
                event("touchMove", end, extra_point)
            event("touchCancel" if cancel else "touchEnd")
            page.wait_for_timeout(115)

        def state():
            return page.evaluate("async () => (await import('./src/store.js')).openStore()")

        def current():
            s = state()
            run = s["runs"][s["active"]]
            body = run["adventure"]["bonus"]
            stage = body["stage"]
            return run["questions"][stage // 2], body["drafts"][str(stage)]

        def attempts():
            return [e for e in state()["events"] if e["type"] == "attempt"]

        def open_level(level):
            Trip.attached(page).enter(level)
            page.locator(".bonus-stage").wait_for()

        def stage(n):
            page.locator(f'.bonus-stage[data-stage="{n}"]').wait_for()

        def advance():
            tap('[data-bonus="advance"]')

        def sound_requested(q):
            assert manifest[q["prompt"]] in heard, q["prompt"]

        def resume(n, level):
            q, draft = current()
            page.reload()
            tap("#welcome-start")
            tap(f'[data-level="{level}"]')
            stage(n)
            new_q, restored = current()
            assert q == new_q
            assert {k:v for k,v in draft.items() if k != "activeMs"} == {
                k:v for k,v in restored.items() if k != "activeMs"}

        page.goto(os.environ.get("AOAO_GAME_TEST_URL","http://127.0.0.1:4174"))
        tap("#welcome-start")
        before = state()
        page.evaluate("Math.random = () => 0")  # One exposed cookie tests the left plate edge.
        open_level(21)
        photo("21-free")
        drag(role("cloth"), board(777, 173))
        assert current()[1]["open"]
        drag(role("cloth"), board(777, 280))
        assert not current()[1]["open"]
        assert not attempts()
        advance()
        for phase in [1, 3]:
            stage(phase)
            q, d = current()
            sound_requested(q)
            n = len(attempts())
            tap(role("snack-bell"))
            assert len(attempts()) == n
            drag(role("snack-stock"), board(490, 410), cancel=True, extra=True)
            assert current()[1]["guess"] == 0
            drag(role("snack-stock"), board(485, 417))
            assert current()[1]["guess"] == 1
            if phase == 1:
                tap(role("snack-bell"))
                assert not attempts()[-1]["correct"] and not attempts()[-1]["hintLevel"]
            else:
                drag(role("cloth"), board(777, 172))
                assert current()[1]["open"]
                drag(role("cloth"), board(777, 280))
                assert current()[1]["peek"] and not current()[1]["open"]
                assert len(attempts()) == n
            while current()[1]["guess"] < q["answer"][0]:
                tap(role("snack-stock"))
            tap(role("guess-cookie", 0))
            assert current()[1]["guess"] == q["answer"][0]
            assert page.locator(role("guess-cookie", 0)).bounding_box()["x"] > board(313, 416)[0]
            resume(phase, 21)
            photo(f"21-{phase}-guess")
            tap(role("snack-bell"))
            assert attempts()[-1]["correct"] and attempts()[-1]["hintLevel"] == int(phase == 3)
            assert current()[1]["open"]
            photo(f"21-{phase}-revealed")
            advance()
            if phase == 1:
                Trip.attached(page).toy()
                stage(2)
                count = len(attempts())
                tap(role("cloth"))
                assert current()[1]["open"]
                tap(role("cloth"))
                assert not current()[1]["open"] and len(attempts()) == count
                photo("21-free-2")
                advance()
        tap('[data-bonus="home"]')

        page.evaluate("Math.random = () => 0.5")  # Both one-versus-two and an even split.
        open_level(22)
        tap(role("cradle", 0))
        assert current()[1]["start"] == 0
        drag(role("trial-ball"), board(570, 275))
        page.locator(role("trial-bead")).wait_for(state="visible")
        drag(role("trial-bead"), board(604, 420))
        assert current()[1]["records"] == [0]
        advance()
        for phase in [1, 3]:
            stage(phase)
            q, d = current()
            sound_requested(q)
            n = len(attempts())
            drag(role("trial-ball"), board(560, 270))
            assert current()[1]["pending"] is None
            for i, start in enumerate(q["plan"]):
                tap(board(590 if start else 788, 231))
                assert current()[1]["prediction"] == 1 - start
                drag(role("trial-ball"), board(580, 263))
                page.locator(role("trial-bead")).wait_for(state="visible")
                if i == 0:
                    photo(f"22-{phase}-landing")
                    resume(phase, 22)
                    drag(role("trial-bead"), board(604 if start else 811, 419))
                    assert current()[1]["pending"] == start
                    assert len(current()[1]["records"]) == 0
                drag(role("trial-bead"), board(811 if start else 604, 419))
                assert current()[1]["records"] == q["plan"][:i+1]
            assert len(attempts()) == n
            assert page.locator('[data-bonus="advance"].studio-submit-quiet').count() == 1
            assert len(attempts()) == n
            tap(role("comparison", q["answer"][-1]))
            photo(f"22-{phase}-compare")
            advance()
            assert attempts()[-1]["correct"]
            advance()
            if phase == 1:
                stage(2)
                count = len(attempts())
                drag(role("trial-ball"), board(580, 263))
                page.locator(role("trial-bead")).wait_for(state="visible")
                side = current()[1]["pending"]
                drag(role("trial-bead"), board(604 if side == 0 else 811, 419))
                assert current()[1]["records"] == [side] and len(attempts()) == count
                photo("22-free-2")
                advance()
        tap('[data-bonus="home"]')

        page.evaluate("Math.random = () => 0.75")
        open_level(23)
        drag(role("light-stock", 0), center(role("light-socket", 0)))
        drag(role("light-stock", 1), center(role("light-socket", 1)))
        drag(role("light-pull"), board(882, 464))
        assert current()[1]["lit"]
        photo("23-free-lit")
        advance()
        for phase in [1, 3]:
            stage(phase)
            q, d = current()
            sound_requested(q)
            n = len(attempts())
            drag(role("light-pull"), board(882, 464))
            assert len(attempts()) == n
            for i, value in enumerate(q["answer"]):
                wrong = phase == 1 and i == 0
                drag(role("light-stock", 1 - value if wrong else value), center(role("light-socket", i)))
            if phase == 1:
                drag(role("light-pull"), board(882, 462))
                assert not attempts()[-1]["correct"] and current()[1]["stopAt"] == 0
                photo("23-1-wrong")
                drag(role("light-socket", 0), board(320, 432))
                assert current()[1]["sockets"][0] is None
                drag(role("light-stock", q["answer"][0]), center(role("light-socket", 0)))
            resume(phase, 23)
            drag(role("light-pull"), board(882, 464))
            assert attempts()[-1]["correct"] and current()[1]["lit"]
            assert attempts()[-1]["hintLevel"] == int(phase == 1)
            photo(f"23-{phase}-lit")
            advance()
            if phase == 1:
                Trip.attached(page).toy()
                stage(2)
                count = len(attempts())
                drag(role("light-stock", 1), center(role("light-socket", 0)))
                drag(role("light-pull"), board(882, 464))
                assert current()[1]["lit"] and len(attempts()) == count
                photo("23-free-2")
                advance()
        photo("23-complete")
        tap('[data-bonus="home"]')
        after = state()
        assert after["balance"] == before["balance"] + 12
        assert after["pet"] == before["pet"]
        assert set(after["completed"]) == {"21", "22", "23"}
        assert len(attempts()) == 8
        assert not errors, errors
        photo("home-return")
        (out / f"{prefix}-results.json").write_text(json.dumps({
            "viewport": [width, height], "levels": [21, 22, 23],
            "attempts": len(attempts()), "correct": sum(e["correct"] for e in attempts()),
            "reward_delta": 12, "pet_unchanged": True, "errors": errors,
        }, indent=2), encoding="utf8")
        context.close()
