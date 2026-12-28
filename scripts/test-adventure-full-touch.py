"""Play levels 1–3 from a fresh save with Chromium touch input."""
import json
import sys
from pathlib import Path

from trip_replay import Trip
from quiet_playback import quiet_playback
import os
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    context = browser.new_context(viewport={"width": 1180, "height": 820},
                                  has_touch=True, is_mobile=True)
    quiet_playback(context); page = context.new_page()
    page.set_default_timeout(10000)
    cdp = context.new_cdp_session(page)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def touch(kind, point=None):
        points = [] if point is None else [{"x": point[0], "y": point[1], "id": 1}]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    def tap(selector):
        page.locator(selector).first.tap()
        page.wait_for_timeout(140)

    def button(action):
        tap(f'[data-world="{action}"]')

    def center(selector):
        box = page.locator(selector).first.bounding_box()
        assert box, selector
        return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

    def drag(start, end):
        if isinstance(start, str):
            start = center(start)
        if isinstance(end, str):
            end = center(end)
        touch("touchStart", start)
        for step in range(1, 15):
            touch("touchMove", tuple(a + (b - a) * step / 14 for a, b in zip(start, end)))
        touch("touchEnd")
        page.wait_for_timeout(160)

    def board(x, y):
        box = page.locator(".world-stage").bounding_box()
        return box["x"] + x / 1000 * box["width"], box["y"] + y / 600 * box["height"]

    def photo(name):
        page.screenshot(path=out / f"{name}.png")

    def saved():
        return page.evaluate("async () => (await import('./src/store.js')).openStore()")

    def questions():
        state = saved()
        return state["runs"][state["active"]]["questions"]

    def begin(level):
        print(f"Entering {level}", flush=True)
        tap(f'[data-level="{level}"]')
        photo(f"{level}-entry")
        button("bag")
        tap('[data-choice="1"]')

    def fill(number):
        for _ in range(number):
            drag(".fill-supply [data-fill-source]", ".count-tray")

    def split(groups, number):
        for index in range(groups):
            for _ in range(number):
                drag(".shared-tray [data-from]", f'[data-bowl="{index}"]')

    def pick_number(index):
        tap(f'[data-number="{questions()[index]["answer"]}"]')

    def confirm():
        button("confirm")
        button("confirm")

    results = {}
    def settle(level, reward):
        page.locator('[data-world="home-final"]').wait_for()
        photo(f"{level}-ending")
        packet = page.locator("[data-seed-prize]")
        receipt = packet.get_attribute("data-seed-prize") if packet.count() else None
        button("home-final")
        page.locator('.adventure [data-level]').first.wait_for()
        visible = page.locator('.adventure [data-level]').evaluate_all(
            'buttons => buttons.map(b => Number(b.dataset.level))')
        assert visible == [1,2,3,4,202], (level,visible)
        state = saved()
        assert state["completed"][str(level)] == 1
        run = next(run for run in state["runs"].values() if run["level"] == level)
        assert run["settled"] and run["reward"] == reward
        assert receipt == run.get("seed")
        if level==1:
            assert receipt and state["pet"]["nursery"]["seeds"][receipt]==1
            assert state["ledger"][-1]["seed"]==receipt
            tap('[data-act=pet-nursery]')
            bag=page.locator("[data-seed]").first
            assert bag.get_attribute('data-seed')==receipt
            photo("1-seed")
            tap('[data-seed="'+receipt+'"]')
            tap('[data-slot="1"]')
            page.locator('[data-slot="1"][data-kind=dry]').wait_for()
            tap('[data-grow=water]')
            page.locator('[data-slot="1"][data-kind=rest]').wait_for()
            tap('[data-grow=home]')
            page.reload()
            tap("#welcome-start")
            assert saved()["pet"]["nursery"]["pots"][1]["seed"]==receipt
            assert saved()["balance"]==state["balance"]
        attempts = [row for row in state["events"]
                    if row["level"] == level and row["type"] == "attempt"]
        results[str(level)] = {"reward": reward, "homeAfterReward": visible, "attempts": len(attempts),
                               "correct": sum(row["correct"] for row in attempts)}
        photo(f"{level}-home")
        print(f"Completed {level}: {results[str(level)]}", flush=True)

    page.goto(os.environ.get("AOAO_GAME_TEST_URL","http://127.0.0.1:4174"), wait_until="domcontentloaded")
    tap("#welcome-start")
    begin(1)
    map_view = page.locator(".direct-map")
    box = map_view.bounding_box()
    map_view.tap(position={"x": box["width"] * .40, "y": box["height"] * .65})
    page.wait_for_timeout(1000)
    photo("1-map")
    map_view.tap(position={"x": box["width"] * .82, "y": box["height"] * .21})
    page.locator(".pond-canvas").wait_for()
    drag('[data-grain="1"]', board(500, 300))
    button("next")
    if not page.locator(".fill-supply").is_visible():
        photo("1-after-pond-next")
        active = saved()
        print("After pond next:", active["runs"][active["active"]]["adventure"]["beat"],
              page.locator(".world-dialogue").inner_text(), errors, flush=True)
    q = questions()[0]
    fill(q["answer"] - q["initial"] - 1)
    button("confirm")
    page.reload()
    tap("#welcome-start")
    tap('[data-level="1"]')
    assert int(page.locator(".count-tray strong").inner_text()) == q["answer"] - 1
    fill(1)
    photo("1-count")
    confirm()
    button("windmill")
    button("next")
    split(2, questions()[1]["answer"])
    confirm()
    settle(1, 3)

    begin(2)
    photo("2-garage")
    for part in ("roof", "wheels", "sign"):
        drag(f'[data-part="{part}"]', f'[data-socket="{part}"]')
    button("next")
    page.locator("[data-passenger]").first.wait_for()
    for passenger in page.locator("[data-passenger]").all():
        passenger.tap()
    button("horn")
    button("next")
    pick_number(0)
    confirm()
    page.locator(".road-canvas").wait_for()
    photo("2-road")
    touch("touchStart", board(220, 330))
    for step in range(65):
        touch("touchMove", board(220, 240 if step % 2 else 380))
        page.wait_for_timeout(800)
        if page.locator('[data-world="next"]').count():
            break
    touch("touchEnd")
    button("next")
    q = questions()[1]
    for _ in range(q["initial"] - q["answer"]):
        page.locator(".wants-off").last.tap()
    button("next")
    pick_number(1)
    confirm()
    q = questions()[2]
    fill(q["answer"] - q["initial"])
    confirm()
    button("ride")
    settle(2, 5)

    begin(3)
    page.locator(".kitchen-canvas").wait_for()
    photo("3-kitchen")
    for y in range(190, 410, 35):
        drag(board(210, y), board(600, y))
    tap(".kitchen-tool-next")
    for x in (230, 500, 770):
        drag(board(x - 65, 240), board(x + 65, 360))
    tap(".kitchen-tool-next")
    for index, x in enumerate((300, 420, 530)):
        drag(f'[data-fruit="{index}"]', board(x, 290))
    button("next")
    tap('[data-balloon="1"]')
    tap('[data-balloon="2"]')
    page.wait_for_timeout(1700)
    button("candle")
    button("next")
    pick_number(0)
    confirm()
    button("bell")
    button("next")
    split(3, questions()[1]["answer"])
    confirm()
    button("candle")
    settle(3, 8)

    state = saved()
    assert state["balance"] == 19
    assert sum(row["attempts"] for row in results.values()) == 8
    assert sum(row["correct"] for row in results.values()) == 7
    assert not errors, errors
    (out / "results.json").write_text(json.dumps({
        "levels": results, "balance": state["balance"], "errors": errors,
        "input": "Chromium touch", "seeded_stages": False,
    }, indent=2), encoding="utf8")
