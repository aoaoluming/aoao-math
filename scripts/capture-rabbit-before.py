from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('docs/review/rabbit-2026-12-09')
with sync_playwright() as p:
 b=p.chromium.launch(); c=b.new_context(viewport={'width':1180,'height':820},has_touch=True); page=c.new_page();page.goto('http://127.0.0.1:4174');page.locator('#welcome-start').tap();page.screenshot(path=str(out/'before-home.png'))
 for kind in ['dinner','birthday']:
  page.evaluate('''async kind=>{const m=await import('./src/model.js'),store=await import('./src/store.js');let s=await store.openStore();s.balance=60;s.party=null;m.startParty(s,kind);await store.write(s)}''',kind)
  page.reload();page.locator('#welcome-start').tap();page.locator('[data-act="party-menu"]').tap();page.screenshot(path=str(out/f'before-{kind}.png'))
 b.close()
