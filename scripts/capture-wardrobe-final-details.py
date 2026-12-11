from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/validation-wardrobe/round4');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();pg.locator('[data-act="pet-clothes"]').tap();pg.locator('[data-outfit="sky"]').tap();assert pg.locator('[data-keep-outfit]').is_disabled();assert pg.locator('[data-keep-outfit] .budget-lock').count()==1
 pg.screenshot(path=out/'reserved.png');(out/'reserved.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8');b.close()
print('PASS reserve lock on same low-balance touch fixture')
