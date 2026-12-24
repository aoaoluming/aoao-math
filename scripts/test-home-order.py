"""Verify home paging with earned, exhausted and unfinished levels. Fresh profiles only."""
import json, tempfile, secrets, hashlib
from contextlib import contextmanager
from quiet_playback import quiet_playback
import os
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
paid = [1, 2, 3, 5, 7, 8, 12, 13, 14, 16, 20, 35, 63, 62, 72, 99]

# Generate a synthetic backup outside the browser. The release must be able
# to restore it and order cards without loading any unbundled source modules.
fixture = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
    import * as model from './src/model.js';
    import {levels} from './src/content.js';
    const catalog=levels.map(l=>l.id), paid=JSON.parse(process.argv[1]);
    function backup(ids) {
      const s=model.initial();
      for (const level of ids) {
        const id=model.uid();
        const r=s.runs[id]={id,level,step:0,questions:[],settled:false};
        model.finish(s,r);
        s.active=id;
      }
      return s;
    }
    console.log(JSON.stringify({catalog,
      mixed:backup([...paid,1,1,1,2,2,3,3,8,8]),
      late:backup(catalog.filter(id=>![24,32,63,51,95,101].includes(id))),
      full:backup(catalog)
    }));
    """, json.dumps(paid)
]))
catalog = fixture['catalog']

setup=secrets.token_hex(10)
password=secrets.token_hex(10)

@contextmanager
def local_server():
    with tempfile.TemporaryDirectory(prefix="aoao-page-test-") as directory:
        env=dict(os.environ, PORT="0", AOAO_PREVIEW_HOST="127.0.0.1",
                 AOAO_DATA=directory, AOAO_SETUP_SHA256=hashlib.sha256(setup.encode()).hexdigest())
        server=subprocess.Popen(["node","scripts/serve.mjs"],env=env,stdout=subprocess.PIPE,text=True)
        try:
            base="http://"+server.stdout.readline().strip().split(" ")[-1]
            assert base.startswith("http://127.0.0.1:")
            yield base
        finally:
            server.terminate()
            server.wait(timeout=10)

if engine=="webkit":
    os.environ["PLAYWRIGHT_BROWSERS_PATH"]=str(next(d/".tools/pw-browsers" for d in [Path.cwd(),*Path.cwd().parents] if (d/".tools/pw-browsers").is_dir()))
with local_server() as base,sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    width, height = (1024, 650) if engine == 'chromium' else (1180, 820)
    context = browser.new_context(has_touch=True, is_mobile=True,
                                  viewport=dict(width=width, height=height))
    quiet_playback(context)
    page = context.new_page()
    page.set_default_timeout(7500)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def tap(selector):
        page.locator(selector).tap()

    def reload():
        page.reload()
        tap('#welcome-start')
        page.wait_for_timeout(450)

    def restore(key):
        tap('[data-act="parent-gate"]')
        page.locator('dialog [name=password]').fill(password)
        if page.locator('dialog [name=setup]').count():
            page.locator('dialog [name=setup]').fill(setup)
            page.locator('dialog [name=again]').fill(password)
        tap('dialog button[type=submit]')
        page.locator('#import-file').set_input_files(dict(
            name='synthetic.json', mimeType='application/json',
            buffer=json.dumps(fixture[key]).encode()))
        tap('#yes')
        page.locator('#yes').wait_for(state='detached')
        tap('[data-act=home]')
        page.locator('.adventure').wait_for()
        page.wait_for_timeout(460)
        tap('[data-map]')
        tap('[data-browse=rewards]')

    def capture(name):
        page.locator('#toast.show').wait_for(state='detached')
        page.wait_for_timeout(270)
        page.screenshot(path=out / f'{engine}-{name}.png')

    def visible():
        return page.locator('.adventure [data-level]').evaluate_all(r"""
            cards => cards.map(c => {
              const b = c.getBoundingClientRect();
              const rect = q => c.querySelector(q).getBoundingClientRect();
              const title = rect('.level-title'), sub = rect('.level-subtitle');
              const art = rect('.level-art'), chip = rect('.reward-chip');
              const header = document.querySelector('.section-label h2').getBoundingClientRect();
              const pager = document.querySelector('.adventure-pager').getBoundingClientRect();
              if ((sub.bottom > chip.top+1 && sub.right > chip.left) || title.left < art.right-2 ||
                  header.height > 36 || header.right > pager.left || pager.right > innerWidth) {
                throw Error('layout '+c.dataset.level+' '+JSON.stringify({title,sub,chip,art,header,pager}));
              }
              return {
                id: +c.dataset.level,
                number: +c.querySelector('.level-no').textContent.match(/\d+/)[0],
                reward: +c.querySelector('.reward-chip').textContent.match(/\d+/)[0],
                inside: b.left>=0 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1
              }
            })""")

    page.goto(base)
    tap('#welcome-start')
    assert [c['id'] for c in visible()] == catalog[:5]
    restore('mixed')
    expected = [i for i in catalog if i not in paid]+[i for i in catalog if i in paid]
    restored = [c['id'] for c in visible()]
    assert restored == expected[:5], (restored, expected[:5])
    reload()
    tap('[data-map]')
    tap('[data-browse=rewards]')
    pages = []
    page_count = int(page.locator('.adventure-page-dots').inner_text().split('/')[-1])
    for n in range(page_count):
        cards = visible()
        assert cards and all(c['inside'] for c in cards), (n, cards)
        pages.append(cards)
        if n in (0, page_count-1):
            capture(n)
        if n != page_count-1:
            tap('[data-adventure-page]')
    flattened = [c for cards in pages for c in cards]
    assert [c['id'] for c in flattened] == expected
    assert [c['number'] for c in flattened] == [catalog.index(i)+1 for i in expected]
    assert len({c['id'] for c in flattened}) == len(catalog)
    assert [c['id'] for c in pages[0]] == expected[:5]
    assert all(c['reward'] == 0 for c in flattened if c['id'] in paid)
    assert all(c['reward'] > 0 for c in flattened if c['id'] not in paid)
    tap('[data-adventure-back]')
    assert visible() == pages[-2]
    # A saved run that moved from the original page to a different page must
    # still be reachable without paging through the whole catalog on reload.
    reload()
    tap('[data-map]')
    tap('[data-browse=rewards]')
    tap('[data-adventure-page]')
    resume = pages[1][-1]['id']
    tap(f'[data-level="{resume}"]')
    page.wait_for_timeout(440)
    reload()
    assert resume in [c['id'] for c in visible()]
    assert '继续上次' in page.locator(f'[data-level="{resume}"]').inner_text()
    tap('[data-map]')
    tap('[data-browse=rewards]')
    assert visible()==pages[0]
    restore('late')
    late = visible()
    assert [c['id'] for c in late]==[i for i in catalog if i in (24,32,63,51,95,101)][:5]
    assert [c['reward'] for c in late] == [4]*5
    capture('late')
    tap('[data-level="63"]')
    page.locator('.garden-board').wait_for()
    tap('[data-garden-home]')
    page.locator('.adventure').wait_for()
    assert visible() == late
    restore('full')
    assert [c['number'] for c in visible()] == list(range(1, 6))
    for _ in range(4):
        tap('[data-adventure-page]')
    capture('full')
    assert [c['number'] for c in visible()] == [21,22,23,24,25]
    assert not errors, errors
    (out / f'{engine}.json').write_text(json.dumps(dict(
        pages=pages, resumed=resume, late=late, allPaid=True, imported=True,
        errors=errors), indent=2), 'utf8')
    print('PASS', engine, len(flattened), 'cards', page_count, 'pages, resume', resume)
    browser.close()
