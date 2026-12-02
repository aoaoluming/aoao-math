from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 page=b.new_page(viewport={"width":1180,"height":820},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:4174')
 page.get_by_text('开始玩 · 打开声音').click()
 page.locator('[data-level="1"]').click()
 page.locator('[data-world="bag"]').click()
 page.locator('[data-choice="0"]').click()
 for n in [1,2,3,4,5]:
  page.locator(f'[data-node="{n}"]').click()
  page.wait_for_timeout(800)
 page.locator('canvas').click(position={"x":500,"y":220})
 page.wait_for_timeout(1800)
 page.screenshot(path='D:/work/aoao-math/docs/review/park-preview.png')
 print({'errors':errors,'canvas':page.locator('canvas').count(),'title':page.title()})
 b.close()
