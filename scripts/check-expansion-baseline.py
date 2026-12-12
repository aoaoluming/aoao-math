"""Run the catalog touch check in a new browser and serve only this checkout."""
import argparse
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class ProjectFiles(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def check_catalog(page):
    page.goto(page.base + '/')
    page.locator('#welcome-start').tap()
    pages = []
    for index in range(15):
        cards = page.locator('[data-level]').evaluate_all("""nodes => nodes.map(el => ({
            id: Number(el.dataset.level),
            display: el.querySelector('.level-no').textContent.trim(),
            title: el.querySelector('.level-title').textContent.trim()
        }))""")
        pages.append(cards)
        if index < 14:
            page.locator('[data-adventure-page]').tap()
    assert sorted(c['id'] for cards in pages for c in cards) == list(range(1, 74))
    page.locator('[data-level="73"]').tap()
    page.locator('.family-board').wait_for()
    page.locator('[data-family-home]').tap()
    page.locator('[data-act="birthday"]').wait_for()
    return {'pages': pages, 'touchEntry73AndHome': True}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    handler = functools.partial(ProjectFiles, directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as engines:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = engines.chromium.launch(timeout=15000)
        try:
            context = browser.new_context(has_touch=True, is_mobile=True, viewport={'width':1180,'height':820})
            page = context.new_page()
            page.base = f'http://127.0.0.1:{server.server_port}'
            page.set_default_timeout(8000)
            result = check_catalog(page)
            result.update(engine='Chromium', freshContext=True, viewport=[1180,820])
            (args.output/'entry-check.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), 'utf8')
            print('PASS 73 unique entries, touch entry 73 and return')
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
