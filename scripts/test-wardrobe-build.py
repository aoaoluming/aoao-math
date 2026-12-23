"""Serve each local build in isolation, including the single-file guest edition."""
import json
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1] if len(sys.argv) > 1 else 'test-results/wardrobe-build')
engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
if engine == 'webkit':
    os.environ['PLAYWRIGHT_BROWSERS_PATH'] = str(Path('.tools/pw-browsers').resolve())
out.mkdir(parents=True,exist_ok=True)
rows = []


class Static(SimpleHTTPRequestHandler):
    # The release folder may also contain private deployment materials.
    # Only expose the game files used by this test on the temporary port.
    def send_head(self):
        path = self.path.split('?',1)[0]
        game = re.fullmatch(r"/(?:style\.css|src/(?:[\w-]+/)*[\w-]+\.js|assets/audio/[\w-]+\.(?:mp3|json))",path)
        if path != '/index.html' and not (self.directory == 'dist' and game):
            self.send_error(404)
            return None
        return super().send_head()

    def log_message(self, *args):
        pass


def check(browser, artifact, port):
    page = browser.new_page(viewport={'width':1024,'height':650}, has_touch=True, is_mobile=True)
    quiet_playback(page)
    errors = []
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.set_default_timeout(12000)
    page.goto(f'http://127.0.0.1:{port}/index.html',timeout=90000)
    def tap(sel):
        page.locator(sel).tap()
    tap('#welcome-start')
    tap('[data-act="pet-clothes"]')
    totals = {}
    for cat,total,groups in [('clothes',470,90),('jewelry',470,90),('shoes',470,90),('scarves',40,8)]:
        tap(f'[data-category="{cat}"]')
        ids = []
        for n in range(groups):
            ids += page.locator('.outfit-rack [data-outfit]').evaluate_all('es=>es.map(e=>e.dataset.outfit)')
            if n+1<groups:
                r = page.locator('[data-page="1"]').bounding_box()
                page.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        assert len(ids)==len(set(ids))==total,(artifact,cat)
        totals[cat] = total
    tap('[data-studio]')
    tap('[data-trial="look-clothes-chime-deer-0"]')
    tap('[data-studio-tab=scarves]')
    tap('[data-trial="scarves-chime-deer-0"]')
    assert page.locator('[data-trial-slot]').count()==4
    assert page.locator('[data-keep-outfit]').is_hidden()
    page.wait_for_timeout(950)
    page.screenshot(path=out/f'{artifact}-wardrobe.jpg',quality=90)
    tap('[data-take-off]')
    tap('[data-back-one]')
    tap('[data-find-piece]')
    tap('[data-keep-outfit]')
    page.locator('[data-remove-slot=scarf]').wait_for()
    assert '2' in page.locator('[data-companion-balance]').inner_text()
    tap('[data-act=home]')
    page.locator('.companion-links').wait_for()
    tap('[data-act=pet-bubbles]')
    tap('[data-bubble-shape=heart]')
    assert page.locator('.bubble-trial-badge').count()==3
    tap('[data-act=home]')
    page.locator('.companion-links').wait_for()
    tap('[data-level="4"]')
    page.locator('.weekend-board').wait_for()
    assert not errors, errors
    rows.append(dict(artifact=artifact,engine=engine,catalog=totals,studio=True,oneDebit=True,
                     touchNewGarden=True,oldLevel4Entry=True,errors=errors))
    page.close()
    print('PASS',rows[-1],flush=True)


with sync_playwright() as pw:
    browser = getattr(pw,engine).launch()
    for artifact in ['dist','release']:
        assert (Path(artifact)/'index.html').is_file()
        handler = partial(Static,directory=artifact)
        with ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
            thread = Thread(target=server.serve_forever,daemon=True)
            thread.start()
            try:
                check(browser,artifact,server.server_port)
            finally:
                server.shutdown()
                thread.join()
    browser.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8')
