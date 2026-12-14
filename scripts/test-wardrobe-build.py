import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1] if len(sys.argv)>1 else 'docs/validation-wardrobe/build');out.mkdir(parents=True,exist_ok=True);rows=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for artifact in ['dist','release']:
  c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(f'http://127.0.0.1:4174/{artifact}/index.html');pg.locator('#welcome-start').tap();pg.locator('[data-act="pet-clothes"]').tap()
  for cat in ['clothes','jewelry','shoes']:
   pg.locator(f'[data-category="{cat}"]').tap();ids=[]
   for n in range(42):
    ids+=pg.locator('.outfit-rack [data-outfit]').evaluate_all('(es)=>es.map(e=>e.dataset.outfit)')
    if n<41:pg.locator('[data-page="1"]').tap()
   assert len(set(ids))==230,(artifact,cat)
  pg.screenshot(path=out/f'{artifact}-wardrobe.png');pg.locator('[data-act="home"]').tap();pg.locator('.companion-links').wait_for();pg.locator('[data-act="pet-bubbles"]').tap();pg.locator('[data-bubble-shape="heart"]').tap();assert pg.locator('.bubble-trial-badge').count()==3;pg.locator('[data-act="home"]').tap();pg.locator('.companion-links').wait_for();pg.locator('[data-level="4"]').tap();pg.locator('.weekend-board').wait_for();assert not errors,errors
  rows.append({'artifact':artifact,'catalog':[230,230,230],'touchNewGarden':True,'oldLevel4Entry':True,'errors':errors});c.close()
 b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print('PASS',rows)
