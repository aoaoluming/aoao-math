from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path('docs/validation-dock/preview');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();response=pg.goto('http://127.0.0.1:4174');assert response.status==200;pg.locator('#welcome-start').tap();assert pg.locator('[data-act="birthday"]').count()==1;pg.screenshot(path=out/'home-pet-birthday.png');seen=set()
 for i in range(17):
  seen.update(pg.locator('[data-level]').evaluate_all('(es)=>es.map(e=>+e.dataset.level)'))
  if i in [14,15,16]:pg.screenshot(path=out/f'dock-page-{i}.png')
  if i<16:pg.locator('[data-adventure-page]').tap()
 assert seen==set(range(1,88)),seen;pg.locator('[data-level="87"]').tap();pg.locator('#yard').wait_for();pg.locator('[data-yard-home]').tap();pg.locator('[data-act="birthday"]').wait_for()
 (out/'results.json').write_text(json.dumps({'url':'http://localhost:4174','status':200,'freshContext':True,'all87HomeEntries':True,'petBirthdayRetained':True,'touchEnter87AndReturn':True},indent=2),'utf-8');b.close();print('PASS restarted preview, all87 entries, pet birthday and enter/return')
