from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path('docs/validation-birthday/discovery');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();rows=[]
 for w,h in [(1024,650),(1180,820)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();pg.screenshot(path=out/f'{w}-home.png');(out/f'{w}-home.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8');r=pg.locator('[data-act="party-menu"]').bounding_box();rows.append({'width':w,'height':h,'partyBounds':r,'partyName':pg.locator('[data-act="party-menu"]').inner_text()});pg.locator('[data-act="party-menu"]').tap();pg.screenshot(path=out/f'{w}-party-hub.png');(out/f'{w}-party-hub.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8');c.close()
 b.close();(out/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8');print(rows)
