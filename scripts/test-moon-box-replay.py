"""Play each variant after reset, interrupt and re-enter a disposable profile."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
paths = {
    'jump': [(498, 249), (493, 339)],
    'kite': [(367, 204), (640, 256)],
    'swing': [(525, 302), (392, 308), (666, 300)],
    'fog': [(700, 258), (436, 163)],
    'light': [(115, 342), (317, 347)],
    'boat': [(858, 340), (579, 344)],
    'stamp': [(240, 317), (343, 328)],
    'clay': [(710, 261), (813, 310)],
    'rain': [(731, 98), (415, 118)],
}
rows = []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True, is_mobile=True)
    p = ctx.new_page()
    p.set_default_timeout(6500)
    cd = ctx.new_cdp_session(p)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto("http://127.0.0.1:4174/")

    def act(name):
        find_toy(p, name).tap()

    def read():
        return p.evaluate("async()=>await(await import('./src/store.js')).openStore()")

    def enter():
        p.locator('#welcome-start').tap()
        p.locator('[data-act="pet-toys"]').tap()

    enter()
    before = read()
    board = p.locator('.toy-board')
    for name, path in paths.items():
        act(name)
        act('again')
        k, ox, oy = board.evaluate('e=>{const t=e.getScreenCTM();return [t.a,t.e,t.f]}')
        for i, (x, y) in enumerate(path):
            cd.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if i else 'touchStart',
                'touchPoints': [dict(x=ox+k*x, y=oy+k*y, id=1)]})
        if name in ('stamp', 'rain'):
            p.wait_for_timeout(1250)
        cd.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
        assert board.get_attribute('data-done') == 'true', name
        if name == 'kite':
            p.locator('.toy-hand').wait_for(state='attached')
        act('hear')
        assert p.locator('.toy-hand').count() == 1
        p.wait_for_timeout(180)
        p.screenshot(path=out / (name + '-again.png'))
        p.reload()
        enter()
        act(name)
        assert board.get_attribute('data-done') == 'false', name
        assert p.locator('[data-toy-action="undo"]').is_disabled()
        assert p.locator('.toy-hand').count() == 1
        state = read()
        logs = [e for e in state['events'] if e.get('toy') == name]
        assert len(logs) == 1 and logs[0]['result'] != 'try', logs
        assert not any(e['type'] == 'attempt' for e in state['events'])
        assert all(before.get(k)==state.get(k) for k in ['ledger','memories','balance','pet','runs','active'])
        rows.append(dict(toy=name, result=logs[0]['result'], reset=True, retainedEvents=len(logs)))
        p.locator('[data-act="home"]').tap()
        p.locator('[data-act="pet-toys"]').tap()
        print('PASS', name, flush=True)
    assert not errors, errors
    (out / 'replay.json').write_text(json.dumps(rows, indent=2), 'utf8')
    browser.close()
