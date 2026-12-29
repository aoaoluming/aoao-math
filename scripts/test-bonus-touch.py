"""Exercise the new adventures on a clean Chromium touch context."""
import json
import sys
from pathlib import Path

from trip_replay import Trip
from quiet_playback import quiet_playback
import os
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1180, "height": 820},
                                  is_mobile=True, has_touch=True)
    quiet_playback(context); page = context.new_page()
    page.set_default_timeout(16000)
    cdp = context.new_cdp_session(page)
    errors, spoken = [], []
    page.on("pageerror", lambda error: (errors.append(str(error)), print("PAGEERROR", error, flush=True)))
    page.on("request", lambda req: spoken.append(req.url.partition('?')[0].rsplit("/", 1)[-1])
            if "/assets/audio/" in req.url else None)

    def state():
        return page.evaluate("async () => (await import('./src/store.js')).openStore()")

    def active():
        s = state()
        return s["runs"][s["active"]]

    def center(target):
        box = page.locator(target).first.bounding_box()
        return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

    def point(x, y):
        box = page.locator(".weekend-board").bounding_box()
        scale = min(box["width"] / 1000, box["height"] / 540)
        return (box["x"] + (box["width"] - 1000 * scale) / 2 + x * scale,
                box["y"] + (box["height"] - 540 * scale) / 2 + y * scale)

    def touch(kind, *positions):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
            {"x": xy[0], "y": xy[1], "id": i} for i, xy in enumerate(positions)
        ]})

    def tap(selector):
        touch("touchStart", center(selector))
        page.wait_for_timeout(75)
        touch("touchEnd")
        page.wait_for_timeout(310)

    def snap(name):
        page.screenshot(path=str(out / (name + ".png")))

    def drag(start, end, during=None, cancel=False):
        touch("touchStart", start)
        sweep(start, end)
        if during:
            snap(during)
        touch("touchCancel" if cancel else "touchEnd")
        page.wait_for_timeout(170)

    def sweep(a, b, steps=10):
        for i in range(1, steps + 1):
            touch("touchMove", (a[0] + (b[0] - a[0]) * i / steps,
                                a[1] + (b[1] - a[1]) * i / steps))

    def start(level):
        page.locator(".adventure").wait_for()
        if page.locator("#welcome-start").count():
            page.locator("#welcome-start").tap()
        Trip.attached(page).enter(level)
        page.locator(".bonus-stage").wait_for()

    def stage(i):
        page.locator(f'.bonus-stage[data-stage="{i}"]').wait_for(timeout=26000)

    def drive(index):
        stage(index)
        assert not page.locator('[data-bonus="advance"]').count()
        x, y = center(".steer-bus")
        touch("touchStart", (x, y))
        for i in range(42):
            if page.locator(".driving-play").count() == 0:
                break
            touch("touchMove", (x, y + (85 if i // 3 % 2 else -40)))
            if index == 0 and i == 2:
                snap("03-driving")
            page.wait_for_timeout(490)
        touch("touchEnd")
        stage(index + 1)

    def attempts():
        return [e for e in state()["events"] if e["type"] == "attempt"]

    def catch(during=None, cancel=False):
        magnet = center('[data-bonus-hit="magnet"]')
        fish = center('[data-bonus-hit="pond-fish"]')
        touch("touchStart", magnet)
        sweep(magnet, fish)
        if during:
            snap(during)
        sweep(fish, point(867, 365))
        touch("touchCancel" if cancel else "touchEnd")
        page.wait_for_timeout(200)

    page.goto(os.environ.get("AOAO_GAME_TEST_URL","http://127.0.0.1:4174"))
    tap("#welcome-start")
    before = state()
    snap("01-home")
    tap("[data-adventure-page]")
    snap("02-next-page")
    start(9)
    drive(0)
    snap("04-fuel-stop")
    q = active()["questions"][0]
    n = len(attempts())
    correct = q["sizes"].index(q["capacity"] - q["initial"])
    bigger = q["sizes"].index(max(q["sizes"]))
    can = lambda i: f'[data-bonus-hit="can"][data-index="{i}"]'
    drop = point(330, 376)
    drag(center(can(bigger)), drop, "05-fuel-too-big")
    assert active()["adventure"]["bonus"]["drafts"]["1"]["cartridge"] is None
    assert len(attempts()) == n
    assert [e for e in state()["events"] if e["type"] in ("attempt", "exploration")][-1]["action"] != "fuel_load"
    tap('[data-bonus="advance"]')
    assert len(attempts()) == n + 1 and not attempts()[-1]["correct"], (len(attempts()), n, errors)
    snap("06-explicit-retry")
    start_pos = center(can(correct))
    touch("touchStart", start_pos)
    touch("touchMove", (start_pos[0] - 45, start_pos[1] + 12))
    second = center('[data-bonus="home"]')
    touch("touchStart", (start_pos[0] - 45, start_pos[1] + 12), second)
    touch("touchMove", drop, second)
    touch("touchCancel")
    page.wait_for_timeout(180)
    assert page.locator('.bonus-stage[data-stage="1"]').count() == 1
    assert not page.locator(".bonus-ghost").count()
    assert page.evaluate("document.scrollingElement.scrollTop") == 0
    assert not page.locator('[data-bonus-hit="installed"]').count()
    drag(center(can(correct)), drop)
    tap('[data-bonus-hit="installed"]')
    assert page.locator('[data-bonus-hit="installed"]').count() == 1
    drag(center('[data-bonus-hit="installed"]'), point(720, 302))
    assert page.locator('[data-bonus-hit="installed"]').count() == 0
    drag(center(can(correct)), drop)
    snap("07-fuel-full")
    identity = active()["id"]
    page.reload()
    start(9)
    stage(1)
    assert active()["id"] == identity and active()["questions"][0] == q
    assert page.locator('[data-bonus-hit="installed"]').count() == 1
    tap('[data-bonus="repeat"]')
    tap('[data-bonus="advance"]')
    tap('[data-bonus="advance"]')
    drive(2)
    q2 = active()["questions"][1]
    drag(center(can(q2["sizes"].index(q2["capacity"] - q2["initial"]))), drop)
    tap('[data-bonus="advance"]')
    tap('[data-bonus="advance"]')
    page.locator(".weekend-ending").wait_for()
    snap("08-bus-ending")
    tap('[data-bonus="home"]')
    start(15)
    snap("09-fish-free")
    catch("10-magnet-in-hand", cancel=True)
    assert page.locator('[data-bonus-hit="bucket-fish"]').count() == 0
    catch()
    assert page.locator('[data-bonus-hit="bucket-fish"]').count() == 1
    tap('[data-bonus-hit="bucket-fish"]')
    assert page.locator('[data-bonus-hit="bucket-fish"]').count() == 1
    drag(center('[data-bonus-hit="bucket-fish"]'), point(640, 309), "11-fish-return")
    assert page.locator('[data-bonus-hit="bucket-fish"]').count() == 0
    snap("11b-fish-after-return")
    tap('[data-bonus="advance"]')
    stage(1)
    q = active()["questions"][0]
    tap('[data-bonus="advance"]')
    assert not attempts()[-1]["correct"]
    for _ in range(q["answer"]):
        catch()
    assert page.locator('[data-bonus-hit="bucket-fish"]').count() == q["answer"]
    snap("12-fish-count")
    page.reload()
    start(15)
    stage(1)
    assert active()["questions"][0] == q
    assert page.locator('[data-bonus-hit="bucket-fish"]').count() == q["answer"]
    tap('[data-bonus="advance"]')
    tap('[data-bonus="advance"]')
    Trip.attached(page).toy()
    stage(2)
    catch()
    tap('[data-bonus="advance"]')
    stage(3)
    q = active()["questions"][1]
    for _ in range(q["initial"] - q["answer"]):
        catch()
    assert page.locator('[data-bonus-hit="pond-fish"]').count() == q["answer"]
    snap("13-fish-remaining")
    tap('[data-bonus="advance"]')
    tap('[data-bonus="advance"]')
    page.locator(".weekend-ending").wait_for()
    snap("14-fish-ending")
    tap('[data-bonus="home"]')
    snap("15-home-return")
    s = state()
    assert s["balance"] == before["balance"] + 8 and s["pet"] == before["pet"]
    assert len([e for e in s["ledger"] if e.get("kind") == "first"]) == 2
    assert len(attempts()) == 6 and sum(e["correct"] for e in attempts()) == 4
    # Independent synthetic run for the bucket's maximum visible load.
    page.evaluate("""async () => {
      const storage = await import('./src/store.js');
      const { adventureQuestions, newAdventure } = await import('./src/adventure-model.js');
      const { uid } = await import('./src/model.js');
      const save = await storage.openStore();
      const id = uid();
      save.runs[id] = {id, level:15, step:0, settled:false,
        startedAt:new Date().toISOString(), adventure:newAdventure(15),
        questions:adventureQuestions(15,[],()=>0.3)};
      save.active = id;
      await storage.write(save);
    }""")
    page.reload()
    start(15)
    stage(0)
    for i in range(1, 7):
        catch()
        assert page.locator('[data-bonus-hit="bucket-fish"]').count() == i
        if i in (1, 3, 6):
            assert page.evaluate("""() => {
              const board = document.querySelector('.weekend-board');
              const toBoard = board.getScreenCTM().inverse();
              return Array.from(board.querySelectorAll('[data-bonus-hit="bucket-fish"] > g')).every(fish => {
                const {x,y,width,height}=fish.getBBox();
                const m=fish.getScreenCTM();
                return [[x,y],[x+width,y],[x,y+height],[x+width,y+height]].every(([px,py]) => {
                  const p=new DOMPoint(px,py).matrixTransform(m).matrixTransform(toBoard);
                  return ((p.x-862)/94)**2 + ((p.y-366)/55)**2 < 1;
                });
              });
            }""")
            snap(f"bucket-{i}-fish")
    drag(center('[data-bonus-hit="bucket-fish"]'), point(475, 295))
    for i in range(5):
        remaining = page.locator('[data-bonus-hit="pond-fish"]')
        drag(center('[data-bonus-hit="bucket-fish"]'), center('[data-bonus-hit="pond-fish"]'))
        assert remaining.count() == i + 2
        assert page.evaluate("""() => {
          const objects=Array.from(document.querySelectorAll('[data-bonus-hit="pond-fish"] > g'), f=>f.getBoundingClientRect());
          return objects.every((a,i) => objects.slice(i+1).every(b =>
            a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top));
        }""")
        if i == 4:
            snap("fish-return-after-five")
    assert not errors, errors
    results = {"touch": "Chromium CDP", "attempts": 6, "correct": 4,
               "reward_delta": 8, "pet_unchanged": True, "reloads": 2, "two_finger_cancel": True, "verified_bucket_loads": [1, 3, 6],
               "verified_returns_to_occupied_water": 5,
               "local_audio_requests": sorted({x for x in spoken if x.endswith(".mp3")}),
               "page_errors": errors}
    (out / "results.json").write_text(json.dumps(results, indent=2), encoding="utf8")
    print(json.dumps(results))
    browser.close()
