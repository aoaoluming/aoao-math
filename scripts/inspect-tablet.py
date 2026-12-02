from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);pg=b.new_page(viewport={'width':1024,'height':768},has_touch=True,is_mobile=True)
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').click();pg.locator('[data-level="2"]').click();pg.locator('[data-world="bag"]').click();pg.locator('[data-choice="0"]').click()
 for n in [1,2,3,4,5]:pg.locator(f'[data-node="{n}"]').tap();pg.wait_for_timeout(750)
 print(pg.locator('.toy-bus').evaluate('e=>{let es=[e,...e.querySelectorAll(".bus-label,.bus-windows,.bus-window,.passenger,.p-face")];return es.slice(0,10).map(x=>({cls:x.className,rect:x.getBoundingClientRect().toJSON(),display:getComputedStyle(x).display,position:getComputedStyle(x).position,flex:getComputedStyle(x).flex,float:getComputedStyle(x).float}))}'))
 pg.screenshot(path='docs/validation-v2/ipad-bus-before.png');b.close()
