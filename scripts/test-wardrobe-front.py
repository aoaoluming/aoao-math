"""Verify that new pieces can be combined, stored and taken off on a small screen."""
import json
import sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    results = []
    for index,theme in enumerate(['milk-bun','plum-wings','berry-bun','wish-moon','tide-bun','ruby-rose','honey-bun','spark-band','petal-bun','polar-moth']):
        cut = 5*(index%2)
        page = browser.new_page(viewport={'width':1024, 'height':650},has_touch=True,is_mobile=True)
        quiet_playback(page)
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:4174/')
        def tap(sel):
            page.locator(sel).tap()
        def state():
            return page.evaluate("async()=>await(await import('./src/store.js')).openStore()")
        def enter():
            page.reload()
            tap('#welcome-start')
            tap('[data-act="pet-clothes"]')
        tap('#welcome-start')
        page.evaluate("""async()=>{
          const db=await import('./src/store.js'),s=await db.openStore()
          s.balance=80
          await db.write(s)
        }""")
        enter()
        old=state()
        for cat,n in [('clothes',cut),('shoes',cut)]+[('jewelry',i) for i in range(5)]:
            tap(f'[data-category="{cat}"]')
            for _ in range(index):
                tap('[data-page="1"]')
            item=f'{cat}-{theme}-{n}'
            tap(f'[data-outfit="{item}"]')
            assert page.locator('.fitting-cue').evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
            assert page.locator('.companion-rabbit [data-spotlight]').get_attribute('data-wear-item')==item
            tap('[data-keep-outfit]')
            page.locator('[data-keep-outfit]').wait_for(state='hidden')
        saved=state()
        assert saved['balance']==58 and len(saved['ledger'])-len(old['ledger'])==7
        enter()
        assert state()['pet']==saved['pet']
        slots=page.locator('[data-remove-slot]')
        assert slots.count()==7
        for r in slots.evaluate_all("bs=>bs.map(b=>b.getBoundingClientRect().toJSON())"):
            assert min(r['width'],r['height'])>=44 and r['bottom']<=650 and r['top']>=0
        tap('[data-pose]')
        page.wait_for_timeout(380)
        page.screenshot(path=out/(theme+'.png'))
        for n in range(7,0,-1):
            slots.first.tap()
            page.wait_for_function("n=>document.querySelectorAll('[data-remove-slot]').length<n",arg=n)
        after=state()
        assert after['ledger']==saved['ledger'] and after['balance']==58
        assert not [e for e in after['events'] if e['type']=='attempt']
        assert not errors,errors
        results.append(dict(theme=theme,slots=7,persisted=True,removed=7,spent=22))
        page.close()
    (out/'results.json').write_text(json.dumps(results,indent=2))
    print('PASS',results)
    browser.close()
