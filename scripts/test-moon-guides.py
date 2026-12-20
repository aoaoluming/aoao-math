"""Follow only the visible hints in a new round with small touch offsets.

Run with an isolated local preview, Python Playwright and Chromium. Supply an
output directory, then optional toy ids. Uses a disposable fully dressed pet
and starts a real math run. No test hooks in the application.
"""
import json
import math
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright
from moon_shelf import browse, find_toy


out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
width = int(os.getenv("MOON_WIDTH", "1366"))
height = {1024: 650, 1180: 820, 1366: 1024}[width]
url = os.getenv("MOON_URL", "http://127.0.0.1:4174/")
round_number = int(os.getenv("MOON_ROUND", "1"))
errors = []
results = []

# Use the start transform and CSS travel distances rendered on screen. The
# script never looks up the internal state, game hint function or answer.
read_hand = r"""hand=>{
    const board=hand.closest('.toy-board');
    const t=board.getScreenCTM().inverse().multiply(hand.parentNode.getScreenCTM());
    const value=name=>hand.style.getPropertyValue('--'+name);
    const segments=hand.classList.contains('toy-route')?
       Array.from({length:8},(_,i)=>value('arc'+(i+1)).match(/-?\d+(?:\.\d+)?/g).map(Number)):
       [[parseFloat(value('tx')),parseFloat(value('ty'))]];
    return {start:[t.e,t.f],segments,press:!!hand.querySelector('.toy-grow')};
}"""


def state():
    return p.evaluate("async()=>await (await import('./src/store.js')).openStore()")


def tap(selector):
    p.locator(selector).tap()


def send(event, pt=None):
    points = [] if pt is None else [dict(x=pt[0], y=pt[1], id=1)]
    cdp.send("Input.dispatchTouchEvent", dict(type="touch"+event, touchPoints=points))


def follow(board, hint, offset):
    x, y = hint["start"]
    ox, oy, scale = board.evaluate("e=>{let t=e.getScreenCTM();return [t.e,t.f,t.a]}")

    def position(dx, dy):
        return [ox + scale*(x+dx) + offset, oy + scale*(y+dy) - offset*.6]

    send('Start', position(0, 0))
    if board.locator(".toy-hand").count():
        send("Cancel")
        return False
    a, b = 0, 0
    for dx, dy in hint["segments"]:
        length = math.hypot(dx-a, dy-b)
        if length:
            count = max(2, min(10, math.ceil(length/46)))
            for step in range(1, count+1):
                v = step/count
                jitter = 2*(-1)**step if step < count else 0
                send('Move', position(a+(dx-a)*v+jitter, b+(dy-b)*v-jitter))
        a, b = dx, dy
    if hint["press"]:
        p.wait_for_timeout(1100)
    send('End')
    return True


def run():
    p.goto(url)
    tap('#welcome-start')
    p.evaluate("""async()=>{
      const db=await import('./src/store.js');
      const {keepOutfit}=await import('./src/wardrobe-model.js');
      const s=await db.openStore();
      const items=['clothes-milk-bun-0','shoes-milk-bun-0',
                   ...Array.from({length:5},(_,i)=>'jewelry-milk-bun-'+i)];
      s.pet.wardrobe=items;
      for(const id of items) if(!keepOutfit(s,id)) throw Error(id);
      await db.write(s)
    }""")
    p.reload()
    tap('#welcome-start')
    tap('[data-level="1"]')
    tap('[data-world=home]')
    p.locator('.companion-links').wait_for()
    before = state()
    assert before['active'] and not before['runs'][before['active']]['settled']
    tap('[data-act=pet-toys]')
    keys = browse(p)
    assert len(keys) == 52
    board = p.locator('.toy-board')
    for name in sys.argv[2:] or keys[:40]:
        find_toy(p, name).tap()
        for _ in range(round_number):
            tap('[data-toy-action=again]')
        assert board.locator('.toy-bunny.tailored.shod').count(), name
        p.wait_for_timeout(390)
        p.screenshot(path=out/(name+'-dressed.png'))
        gestures = 0
        missed = []
        stalled = 0
        previous = None
        while board.get_attribute('data-done') != 'true' and gestures < 24:
            hand = board.locator('.toy-hand')
            hand.wait_for(state='attached', timeout=8100)
            hint = hand.evaluate(read_hand)
            # Allow up to two slightly inaccurate tries before following
            # exactly, retaining every miss and the specific hint for review.
            offset = (10, -10, 0)[min(stalled, 2)]
            if not follow(board, hint, offset):
                missed.append(dict(hint=hint, offset=offset))
            assert not p.evaluate('scrollX || scrollY || getSelection().toString()')
            gestures += 1
            if board.get_attribute('data-done') != 'true':
                hand.wait_for(state='attached', timeout=8100)
                if hint == hand.evaluate(read_hand) and previous == hint:
                    stalled += 1
                else:
                    stalled = 0
            previous = hint
        if board.get_attribute('data-done') != 'true':
            p.screenshot(path=out/(name+'-stuck.png'))
            errors.append([name, previous, missed])
        p.wait_for_timeout(290)
        p.screenshot(path=out/(name+'-after.png'))
        tap('[data-toy-action=shelf]')
        results.append(dict(toy=name, gestures=gestures, missed=missed))
        print(name, gestures, 'misses', len(missed), flush=True)
    after = state()
    for key in ('balance','ledger','pet','party','completed','runs','active','memories'):
        assert before.get(key) == after.get(key), key
    new_events = [e for e in after['events'][len(before['events']):] if e.get("part")=='moon-box']
    assert all(e['type']=='pet_interact' and e['action']=='play' and
               e['runId'] is None and e['level'] is None for e in new_events)
    assert not [e for e in after['events'] if e.get('type')=='attempt']
    assert set(e['toy'] for e in new_events) == set(r['toy'] for r in results)
    (out/'guides.json').write_text(json.dumps(dict(
        size=[width, height], dressed=True, activeRunPreserved=True, variant=round_number,
        results=results, events=len(new_events), errors=errors), indent=2), 'utf8')
    assert not errors, errors


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport=dict(width=width,height=height),
                              is_mobile=True, has_touch=True)
    p = ctx.new_page()
    cdp = ctx.new_cdp_session(p)
    p.set_default_timeout(6800)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda e: errors.append(e.text[:200]) if e.type == 'error' else None)
    try:
        run()
    except Exception:
        p.screenshot(path=out/"error.png")
        raise
    finally:
        browser.close()
