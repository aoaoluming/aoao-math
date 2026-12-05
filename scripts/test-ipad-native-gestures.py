"""Verify play-only browser gesture handling and parent controls."""
import sys

from playwright.sync_api import sync_playwright


def suppressed(page, selector, event):
    return page.locator(selector).first.evaluate(
        "(el, type) => !el.dispatchEvent(new Event(type, {cancelable:true,bubbles:true}))",
        event,
    )


def selection_style(locator):
    return locator.evaluate(
        "el => getComputedStyle(el).userSelect || getComputedStyle(el).webkitUserSelect"
    )


def exercise_chromium_touch(context, page, title):
    cdp = context.new_cdp_session(page)
    box = title.bounding_box()

    def event(kind, x=0):
        points = [] if kind == "touchEnd" else [
            {"x": box["x"] + x, "y": box["y"] + box["height"] / 2}
        ]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    event("touchStart", 12)
    page.wait_for_timeout(800)
    event("touchMove", 90)
    event("touchEnd")
    for _ in range(2):
        event("touchStart", 12)
        event("touchEnd")
    assert page.evaluate("getSelection().toString()") == ""
    assert page.evaluate("scrollY") == 0


engine = sys.argv[1] if len(sys.argv) > 1 else "chromium"
with sync_playwright() as playwright:
    browser = getattr(playwright, engine).launch()
    context = browser.new_context(viewport={"width": 1024, "height": 650},
                                  has_touch=True, accept_downloads=True)
    page = context.new_page()
    page.goto("http://127.0.0.1:4174", wait_until="domcontentloaded")
    page.locator("#welcome-start").tap()
    title = page.locator(".home h1").first
    assert selection_style(title) == "none"
    if engine == "chromium":
        exercise_chromium_touch(context, page, title)
    for event_type in ("contextmenu", "selectstart", "dragstart"):
        assert suppressed(page, ".home h1", event_type)
        assert suppressed(page, ".rabbit-button svg", event_type)

    page.locator('[data-act="parent-gate"]').tap()
    field = page.locator("#gate-input")
    field.fill("家长")
    field.evaluate("el => el.select()")
    assert field.evaluate("el => el.selectionStart === 0 && el.selectionEnd === 2")
    assert not suppressed(page, "#gate-input", "contextmenu")
    page.locator("#gate-enter").tap()
    assert selection_style(page.locator(".parent h1")) != "none"
    assert not suppressed(page, ".parent h1", "selectstart")
    with page.expect_download() as download:
        page.locator('[data-act="export-json"]').tap()
    assert download.value.suggested_filename.endswith(".json")
    print(f"PASS {engine}: play surface, parent input and selection, JSON export")
