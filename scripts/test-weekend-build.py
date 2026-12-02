import pathlib,json
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-weekend');results=[]
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 for artifact in ['dist','release']:
  c=b.new_context(viewport={'width':1180,'height':820},has_touch=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(f'http://127.0.0.1:4174/{artifact}/index.html');pg.locator('#welcome-start').tap();pg.locator('#welcome-start').wait_for(state='detached');assert pg.locator('[data-level]').count()==8
  for level in [4,8]:
   pg.locator(f'[data-level="{level}"]').tap();pg.locator('.weekend-board').wait_for();pg.locator('[data-weekend="advance"]').tap();pg.wait_for_timeout(200);assert pg.locator('[aria-label="提交摆好的答案"]').count()==1;pg.locator('[data-weekend="home"]').tap();pg.locator('[data-level="4"]').wait_for()
  assert not errors;results.append({'artifact':artifact,'eightEntries':True,'touchOpenNewLevels':[4,8],'errors':errors});c.close()
 b.close()
(out/'build-results.json').write_text(json.dumps(results,indent=2),encoding='utf8');print('PASS dist and standalone release browser smoke')
