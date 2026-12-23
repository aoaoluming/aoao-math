"""Check the two wardrobe lists on a disposable profile only."""
from pathlib import Path
import json
import sys

from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
before = out.name == 'before'
export = Path('scripts/export-screen-vector.js').read_text('utf-8-sig')
rows = []
with sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    ctx = browser.new_context(viewport=dict(width=1024, height=650), has_touch=True, is_mobile=True)
    quiet_playback(ctx)
    p = ctx.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(5000)
    p.goto('http://127.0.0.1:4174/')

    def tap(sel):
        p.locator(sel).tap()

    def state():
        return p.evaluate("async()=>await(await import('./src/store.js')).openStore()")

    def next_sheet(count=1):
        for _ in range(count):
            tap('[data-page="1"]')

    def enter():
        p.reload()
        tap('#welcome-start')
        tap('[data-act="pet-clothes"]')
        p.wait_for_timeout(350)

    def ids():
        return p.locator('.outfit-swatch').evaluate_all('bs=>bs.map(b=>b.dataset.outfit)')

    def snap(name):
        p.wait_for_timeout(760 if name in ('bought','complete') else 160)
        p.screenshot(path=out / (name + '.png'))
        vector = p.evaluate(export)
        (out / (name + '.svg')).write_text(vector.replace('><', '>\n<'), 'utf8')
        rows.append(dict(step=name, rack=ids(), chapters=p.locator('[data-chapter]').count(), mine=p.locator('[data-owned-only]').get_attribute('aria-pressed'),
                         action=p.locator('[data-keep-outfit]').inner_text() if p.locator('[data-keep-outfit]').is_visible() else None))

    mine = '[data-owned-only]'
    keep = '[data-keep-outfit]'
    tap('#welcome-start')
    p.evaluate("""async()=>{
        const d=await import('./src/store.js'), s=await d.openStore()
        const {keepOutfit}=await import('./src/wardrobe-model.js')
        s.balance=240
        for (const id of ['berry','jewelry-pearl','shoes-mary']) keepOutfit(s,id)
        await d.write(s)
    }""")
    enter()
    base = state()
    snap('shop')
    assert ('berry' in ids()) == before
    assert ids()[0]=='clothes-milk-bun-0'
    tap('[data-outfit="clothes-milk-bun-0"]')
    tap(mine)
    snap('mine')
    assert ids() == ['berry']
    if before:
        assert '留下' in p.locator(keep).inner_text()
        print(rows)
        (out / 'results.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2), 'utf8')
        browser.close()
        sys.exit()
    assert p.locator(keep).is_hidden()
    tap(mine)
    assert p.locator(keep).is_hidden()
    tap('[data-atlas]')
    snap('atlas')
    next_sheet(2)
    tap('[data-chapter="3"]')
    assert 'berry' not in ids() and len(ids()) == 5
    tap('[data-category="jewelry"]')
    tap('[data-atlas]')
    next_sheet(2)
    tap('[data-chapter="0"]')
    tap('[data-outfit="jewelry-bear-0"]')
    tap('[data-bare]')
    assert p.locator(keep).is_hidden() and base['pet']==state()['pet']
    tap('[data-outfit="jewelry-bear-0"]')
    snap('hat')
    tap(keep)
    p.locator(keep).wait_for(state='hidden')
    assert 'jewelry-bear-0' not in ids()
    s = state()
    assert s['balance'] == base['balance'] - 3
    assert len(s['ledger']) == len(base['ledger']) + 1
    assert p.locator('[data-owned-only][data-fresh]').count()==1
    snap('bought')
    assert p.locator('.wardrobe-badge').is_visible()
    tap('[data-category="clothes"]')
    assert p.locator('.wardrobe-badge').is_visible()
    tap('[data-category="jewelry"]')
    tap(mine)
    assert ids() == ['jewelry-bear-0', 'jewelry-pearl']
    tap('[data-outfit="jewelry-bear-0"]')
    assert p.locator(keep).is_disabled()
    assert p.locator('[data-owned-only][data-fresh]').count()==0
    snap('owned')
    tap('[data-remove-slot="head"]')
    p.locator('[data-remove-slot="head"]').wait_for(state='detached')
    tap('[data-outfit="jewelry-bear-0"]')
    tap(keep)
    p.locator('[data-remove-slot="head"]').wait_for()
    assert state()['balance'] == s['balance'] and state()['ledger'] == s['ledger']
    enter()
    tap('[data-category="jewelry"]')
    tap('[data-atlas]')
    next_sheet(2)
    tap('[data-chapter="0"]')
    assert 'jewelry-bear-0' not in ids() and 'jewelry-bear-1' in ids()
    tap('[data-outfit="jewelry-bear-1"]')
    snap('pair')
    tap('[data-category="shoes"]')
    tap('[data-atlas]')
    next_sheet(4)
    tap('[data-chapter="39"]')
    assert len(ids()) == 5
    tap('.outfit-swatch:first-child')
    snap('end')
    assert state()['balance'] == s['balance']
    assert not [e for e in state()['events'] if e['type']=='attempt']
    # Missing the first original item never renumbers a theme.
    p.evaluate("""async()=>{
      const db=await import('./src/store.js'), s=await db.openStore()
      const {wardrobe}=await import('./src/wardrobe-art.js')
      s.pet.wardrobe.push(...Object.values(wardrobe).map(a=>a[0].id))
      await db.write(s)
    }""")
    enter()
    for cat in ('clothes','jewelry','shoes'):
        tap(f'[data-category="{cat}"]')
        tap('[data-atlas]')
        chapters = lambda: p.locator('[data-chapter]').evaluate_all('bs=>bs.map(b=>+b.dataset.chapter)')
        assert chapters()==list(range(40,60))
        tap('[data-page="1"]')
        assert chapters()==list(range(60,80))
        next_sheet()
        assert chapters()==list(range(80,90))+list(range(10))
        tap('[data-chapter="0"]')
        assert all('-bear-' in id for id in ids())
    # Seed all but one piece to exercise a disappearing chapter and a sold-out category.
    p.evaluate("""async()=>{
        const db=await import('./src/store.js'), s=await db.openStore()
        const {wardrobe}=await import('./src/wardrobe-art.js')
        s.pet.wardrobe=wardrobe.clothes.filter(o=>o.id!=='clothes-daisy-9').map(o=>o.id)
        s.pet.outfit='sky'
        delete s.pet.accessories
        delete s.pet.shoes
        await db.write(s)
    }""")
    enter()
    assert len(ids()) == 1
    tap('[data-atlas]')
    assert p.locator('[data-chapter="39"]').count()==1
    tap('[data-chapter="39"]')
    tap('.outfit-swatch')
    last = state()
    tap(keep)
    p.locator('.empty-wardrobe').wait_for()
    assert p.locator(keep).is_hidden() and not ids()
    assert len(state()['ledger'])==len(last['ledger'])+1
    assert p.locator('[data-outfit-hint]').is_hidden()
    snap('complete')
    tap('.empty-wardrobe')
    assert ids()[0]=='clothes-daisy-9'
    assert len(ids())==6
    tap('[data-page="1"]')
    assert 'clothes-daisy-9' not in ids()
    tap('[data-category="shoes"]')
    assert not ids() and p.locator(keep).is_hidden()
    snap('empty')
    tap('.empty-wardrobe')
    assert ids()==[f'shoes-milk-bun-{n}' for n in range(5)]
    tap('[data-category="clothes"]')
    assert not ids()
    assert p.locator('.empty-wardrobe').count()==1
    assert not [e for e in state()['events'] if e['type']=='attempt']
    assert not errors, errors
    (out / 'results.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2), 'utf8')
    print('PASS', engine, len(rows))
    browser.close()
