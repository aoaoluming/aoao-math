"""Check the light-board tolerance with real Chromium touch input."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
baseline = "--baseline" in sys.argv

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1024, "height": 650},
                                  has_touch=True, is_mobile=True)
    page = context.new_page()
    page.set_default_timeout(8000)
    cdp = context.new_cdp_session(page)
    page.goto("http://127.0.0.1:4174", wait_until="domcontentloaded")
    page.locator("#welcome-start").tap()
    for _ in range(3):
        page.locator("[data-adventure-page]").tap()
    page.locator('[data-level="23"]').tap()
    page.locator(".weekend-board").wait_for()
    box = page.locator(".weekend-board").bounding_box()
    scale = min(box["width"] / 1000, box["height"] / 540)
    origin_x = box["x"] + (box["width"] - 1000 * scale) / 2
    origin_y = box["y"] + (box["height"] - 540 * scale) / 2

    def event(kind, *points):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
            {"x": origin_x + x * scale, "y": origin_y + y * scale, "id": i}
            for i, (x, y) in enumerate(points)]})

    def board_center(locator):
        rect = locator.bounding_box()
        return ((rect["x"] + rect["width"] / 2 - origin_x) / scale,
                (rect["y"] + rect["height"] / 2 - origin_y) / scale)

    def drag(start, end, *, cancel=False, extra=False, photo=None):
        event("touchStart", start)
        event("touchMove", ((start[0] + end[0]) / 2, (start[1] + end[1]) / 2))
        event("touchMove", end)
        if extra:
            event("touchStart", end, (500, 90))
        if photo:
            page.screenshot(path=out / f"{photo}.png")
        event("touchCancel" if cancel else "touchEnd")
        page.wait_for_timeout(140)

    def state():
        return page.evaluate("async () => (await import('./src/store.js')).openStore()")

    def sockets():
        s = state()
        return s["runs"][s["active"]]["adventure"]["bonus"]["drafts"]["0"]["sockets"]

    page.wait_for_timeout(2800)
    page.screenshot(path=out / "01-first-cue.png")
    drag((304, 431), (175, 270), photo="02-overlap-before-release")
    assert sockets()[0] == (None if baseline else 0), sockets()
    page.screenshot(path=out / "03-after-release.png")
    drag((447, 431), (175, 270), cancel=True, extra=True)
    assert sockets()[0] == (None if baseline else 0), sockets()
    if not baseline:
        assert page.locator('[data-bonus="advance"].free-continue').count() == 1
        drag((882, 395), (882, 412))
        assert page.locator('[data-bonus="advance"].has-action').count() == 1
        drag((175, 190), (304, 380))
        assert sockets()[0] == 0
        drag((175, 190), (304, 431))
        assert sockets()[0] is None
        drag((500, 431), (214, 212))
        assert sockets()[0] == 1, sockets()
        drag((175, 190), (175, 190))
        assert sockets()[0] == 1
        drag((304, 431), (175, 335))
        assert sockets()[0] == 1
        page.locator('[data-bonus="repeat"]').tap()
        page.locator(".bonus-guide .bonus-gesture").wait_for(state="attached")
    assert not [row for row in state()["events"] if row["type"] == "attempt"]
    free_sockets = sockets()
    if not baseline:
        page.locator('[data-bonus="advance"]').tap()
        page.locator('.bonus-stage[data-stage="1"]').wait_for()
        stocks = page.locator('[data-workshop="light-stock"]').all()
        for i, socket in enumerate(page.locator('[data-workshop="light-socket"]').all()):
            drag(board_center(stocks[i % len(stocks)]), board_center(socket))
        page.locator('[data-workshop="light-pull"]').tap()
        assert not [row for row in state()["events"] if row["type"] == "attempt"]
        drag((882, 395), (882, 412))
        assert sum(row["type"] == "attempt" for row in state()["events"]) == 1
    (out / "results.json").write_text(json.dumps(
        {"css_scale": scale, "baseline": baseline, "sockets": free_sockets,
         "formal_tap_is_not_submit": not baseline}, indent=2))
