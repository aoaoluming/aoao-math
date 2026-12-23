"""Touch-only wardrobe feedback regression on a disposable browser profile."""
import json
import sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
url = sys.argv[2] if len(sys.argv)>2 else "http://127.0.0.1:4174/"
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(viewport={"width": 1024, "height": 768}, has_touch=True, is_mobile=True)
    quiet_playback(p)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(url)
    p.locator("#welcome-start").tap()
    p.locator('[data-act="pet-clothes"]').tap()
    def state():
        return p.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();return [s.pet,s.balance,s.ledger,s.events.filter(e=>e.type==='attempt')]}")
    before = state()
    p.evaluate("""()=>{
      window.starts = [];
      document.addEventListener("animationstart",e=>{
        if(e.animationName.startsWith("mirror-")||["shoe-tap","fit-shine","sole-light","unfold-silk"].includes(e.animationName)) starts.push(e.animationName==="shoe-tap" && e.target.matches(".bunny-foot") ? "foot-lift" : e.animationName)
      })
    }""")
    cards = p.locator(".outfit-swatch")
    for cat in ("clothes", "shoes"):
        p.locator(f'[data-category="{cat}"]').tap()
        for i in range(10):
            cards.nth(1+i%4).tap()
            p.wait_for_timeout(70)
            assert p.locator(".companion-rabbit [data-wear-item]").get_attribute("data-wear-item")==cards.nth(1+i%4).get_attribute("data-outfit")
    p.wait_for_timeout(820)
    events=p.evaluate("starts")
    taps={name:events.count(name) for name in set(events)}
    print(taps)
    p.locator("[data-cancel-preview]").tap()
    assert state()==before
    p.emulate_media(reduced_motion="reduce")
    cards.nth(1).tap()
    p.wait_for_timeout(200)
    assert p.evaluate('starts')==events
    assert not errors and state()==before
    assert taps["fit-shine"]==20 and taps["unfold-silk"]==10
    assert not p.locator(".fitting-cue").is_visible()
    assert taps["foot-lift"]==10 and taps["sole-light"]>=1
    assert taps["mirror-smile"]==20 and taps["shoe-tap"]==10
    (out/"motion.json").write_text(json.dumps({"starts":taps,"reducedMotion":True,"noMutation":True},indent=2))
    browser.close()
