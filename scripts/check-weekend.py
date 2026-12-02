import pathlib,json,sys
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-weekend/'+(sys.argv[1] if len(sys.argv)>1 else 'round1'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(10000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto('http://127.0.0.1:4174',wait_until='domcontentloaded');pg.locator('#welcome-start').tap()
 for level in range(4,9):
  pg.locator(f'[data-level="{level}"]').tap();pg.locator('.weekend-board').wait_for();pg.screenshot(path=str(out/f'level-{level}-free.png'))
  pg.locator('[data-weekend="advance"]').tap();pg.wait_for_timeout(300);pg.screenshot(path=str(out/f'level-{level}-math.png'))
  pg.locator('[data-weekend="home"]').tap()
 (out/'result.json').write_text(json.dumps(errors),encoding='utf8');print('screenshots',errors,flush=True);b.close()
