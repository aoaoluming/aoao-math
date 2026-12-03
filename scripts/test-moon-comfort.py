"""Exercise Moon's curtain and petting in a fresh touch browser."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(1180, 820), (1024, 650)]:
        c = browser.new_context(viewport={"width": width, "height": height},
                                is_mobile=True, has_touch=True)
        page = c.new_page()
        page.set_default_timeout(6500)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        cdp = c.new_cdp_session(page)
        label = f"{width}-{height}"

        def center(sel):
            b = page.locator(sel).first.bounding_box()
            assert b, sel
            return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2

        def send(kind, *points):
            cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
                {"x": xy[0], "y": xy[1], "id": i} for i, xy in enumerate(points)]})

        def tap(sel):
            send("touchStart", center(sel))
            send("touchEnd")
            page.wait_for_timeout(145)

        def drag(sel, offsets, cancel=False, extra=False, snap=None):
            x, y = center(sel)
            send("touchStart", (x, y))
            for dx, dy in offsets:
                send("touchMove", (x + dx, y + dy))
            if extra:
                send("touchStart", (x + dx, y + dy), center(".moon-toy"))
                send("touchMove", (x + dx, y + dy), center(".moon-toy"))
            if snap:
                page.screenshot(path=out / f"{label}-{snap}.png")
            send("touchCancel" if cancel else "touchEnd")
            page.wait_for_timeout(150)

        def saved():
            return page.evaluate("async () => (await import('./src/store.js')).openStore()")

        def actions():
            return [e for e in saved()["events"] if e["type"] == "pet_interact"]

        def wait_action(field, value):
            page.wait_for_function("""async ([field, value]) => {
              const s = await (await import('./src/store.js')).openStore();
              return s.events.filter(e => e.type === 'pet_interact').at(-1)?.[field] === value;
            }""", arg=[field, value], timeout=2600)

        def snapshot(name):
            page.screenshot(path=out / f"{label}-{name}.png")

        ring = ".moon-curtain-ring"
        face = ".bunny-cheeks ellipse"

        def clear_ring():
            return page.locator(ring).evaluate("""el => {
              const r = el.getBoundingClientRect();
              const others = [...document.querySelectorAll('.pet-carrot-basket,.moon-toy,.moon-ball,.bunny-head')];
              return others.every(node => {
                const b = node.getBoundingClientRect();
                return r.right <= b.left || b.right <= r.left || r.bottom <= b.top || b.bottom <= r.top;
              }) && document.elementFromPoint(r.x+r.width/2, r.y+r.height/2) === el;
            }""")
        page.goto("http://127.0.0.1:4174")
        tap("#welcome-start")
        initial = saved()
        snapshot("home")
        assert page.locator(ring).get_attribute("aria-expanded") == "true"
        assert clear_ring()
        drag(ring, [(0, y) for y in (13, 27, 46, 67)], cancel=True, extra=True)
        assert page.locator(ring).get_attribute("aria-expanded") == "true"
        assert not actions()
        drag(ring, [(0, y) for y in (13, 27, 49, 71)])
        assert page.locator(ring).get_attribute("aria-expanded") == "false"
        wait_action("action", "hide")
        assert clear_ring()
        snapshot("hide")
        drag(ring, [(0, -y) for y in (12, 25, 42, 65)])
        assert page.locator(ring).get_attribute("aria-expanded") == "true"
        wait_action("action", "reveal")
        assert page.locator(".pet-surprise").count() == 1
        snapshot("surprise")
        drag(face, [(x, 0) for x in (6, 11, 21, 31, 19, 11)], cancel=True)
        assert not page.locator(".pet-stroke").count()
        assert len(actions()) == 2
        drag(face, [(x, 0) for x in (8, 15, 28, 39, 21, 12, -6)], snap="stroking")
        wait_action("action", "stroke")
        assert len(actions()) == 3
        assert page.locator(".pet-stroke").count() == 1
        tap(".bunny-ear.right")
        wait_action("part", "ear")
        tap(".moon-toy")
        wait_action("part", "windmill")
        assert saved()["balance"] == initial["balance"]
        assert saved()["pet"] == initial["pet"]
        drag(ring, [(0, y) for y in (13, 29, 46, 68)])
        tap(".pet-carrot-basket")
        assert saved()["balance"] == initial["balance"] - 1
        assert page.locator(ring).get_attribute("aria-expanded") == "true"
        tap('[data-level="1"]')
        assert not page.locator(ring).count()
        assert not page.locator(".pet-stroke").count()
        assert not errors, errors
        results.append({"viewport": [width, height], "hide_reveal": True,
                        "two_pointer_cancel": True, "stroke_vs_tap": True,
                        "old_wind_and_ear": True, "feeding_delta": -1, "errors": errors})
        c.close()
(out / "results.json").write_text(json.dumps(results, indent=2), encoding="utf8")
print(json.dumps(results))
