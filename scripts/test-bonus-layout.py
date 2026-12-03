"""Touch navigation and layout checks in a fresh Chromium or WebKit context."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

engine, out = sys.argv[1], Path(sys.argv[2])
levels = [int(arg) for arg in sys.argv[3:]] or [9, 15]
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    context = browser.new_context(has_touch=True)
    page = context.new_page()
    errors, checked = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for width, height in [(1024, 768), (1180, 820), (1366, 1024), (1024, 650)]:
        page.set_viewport_size({"width": width, "height": height})
        page.goto("http://127.0.0.1:4174")
        page.locator("#welcome-start").tap()
        page.locator("#welcome-start").wait_for(state="detached")
        for level in levels:
            for stage in (1, 3):
                page.evaluate("""async ({level, stage}) => {
                  const store = await import('./src/store.js');
                  const state = await store.openStore();
                  const {adventureQuestions, newAdventure} = await import('./src/adventure-model.js');
                  const {uid} = await import('./src/model.js');
                  const run = {id:uid(), level, step:stage===3?1:0,
                    startedAt:new Date().toISOString(), settled:false,
                    questions:adventureQuestions(level, [], () => 0),
                    adventure: newAdventure(level)};
                  run.adventure.bonus = {version:1, stage, drafts:{}, roads:{}};
                  state.runs = {[run.id]:run}; state.active = run.id; state.muted = true;
                  await store.write(state);
                }""", {"level": level, "stage": stage})
                page.reload()
                page.locator("#welcome-start").tap()
                for _ in range(3):
                    if page.locator(f'[data-level="{level}"]').count():
                        break
                    page.locator("[data-adventure-page]").tap()
                page.locator(f'[data-level="{level}"]').tap()
                page.locator(f'.bonus-stage[data-stage="{stage}"]').wait_for()
                page.locator('[data-bonus="repeat"]').tap()
                bounds = page.evaluate("""() => ({
                  overflow:document.documentElement.scrollWidth > innerWidth,
                  buttons:[...document.querySelectorAll('.bonus-shell button:not(.studio-submit-quiet)')].map(button => {
                    const r=button.getBoundingClientRect();
                    return [r.width,r.height,r.left,r.top,r.right,r.bottom];
                  })
                })""")
                assert not bounds["overflow"], bounds
                if level == 11:
                    clearance = page.evaluate("""() =>
                      document.querySelector('[data-workshop="pump"]').getBoundingClientRect().top -
                      document.querySelector('.quantity-reference').getBoundingClientRect().bottom
                    """)
                    assert clearance >= 15, (width,height,clearance)
                assert all(w >= 44 and h >= 44 and x >= 0 and y >= 0 and right <= width
                           and bottom <= height for w, h, x, y, right, bottom in bounds["buttons"]), bounds
                if level <= 20:
                    page.locator('[data-bonus="advance"]').tap()
                    page.wait_for_function("document.querySelector('.weekend-line').textContent.includes('还可以调整')")
                else:
                    assert page.locator('[data-bonus="advance"].studio-submit-quiet').count() == 1
                page.locator('[data-bonus="home"]').tap()
                page.locator(f'[data-level="{level}"]').wait_for()
                checked.append([level, stage, width, height])
    assert not errors, errors
    report = {"engine": engine, "touch_navigation": True,
              "explicit_submit": True, "scenes": checked, "errors": errors}
    (out / "results.json").write_text(json.dumps(report, indent=2), encoding="utf8")
    print(f"{engine} passed {len(checked)} touch and layout scenes")
    browser.close()
