"""Exercise the Moon toys and feeding on isolated Chromium touch pages."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
findings = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for w,h in ((1180,820),(1024,650)):
        context = browser.new_context(viewport={"width":w,"height":h},has_touch=True,is_mobile=True)
        page = context.new_page()
        page.set_default_timeout(6500)
        cdp = context.new_cdp_session(page)
        errors = []
        page.on("pageerror", lambda exc:errors.append(str(exc)))

        def save():
            return page.evaluate("async()=> (await import('./src/store.js')).openStore()")

        def box(selector):
            return page.locator(selector).first.bounding_box()

        def center(selector):
            r=box(selector)
            return r['x']+r['width']/2,r['y']+r['height']/2

        def send(kind,*points):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[
                {'x':xy[0],'y':xy[1],'id':i} for i,xy in enumerate(points)
            ]})

        def tap(sel):
            send('touchStart',center(sel)); page.wait_for_timeout(65); send('touchEnd')
            page.wait_for_timeout(125)

        def move(start,end):
            for i in range(1,9):
                send('touchMove',tuple(a+(b-a)*i/8 for a,b in zip(start,end)))

        def drag(start,end,cancel=False):
            send('touchStart',start)
            move(start,end)
            send('touchCancel' if cancel else 'touchEnd')

        def overlap(a,b):
            return a['x'] < b['x']+b['width'] and b['x'] < a['x']+a['width'] and a['y'] < b['y']+b['height'] and b['y'] < a['y']+a['height']

        def still_clear():
            ball=box('.moon-ball')
            for sel in ('.moon-toy','.bunny-foot.left','.pet-name','.pet-carrot-basket'):
                assert not overlap(ball,box(sel)), (w,h,sel,ball,box(sel))

        def snapshot(name):
            page.screenshot(path=out/f'{w}-{h}-{name}.png')

        page.goto('http://127.0.0.1:4174')
        tap('#welcome-start')
        before=save()
        still_clear()
        snapshot("home")
        wheel=box(".moon-toy")
        x,y=wheel['x']+wheel['width']/2,wheel['y']+35
        drag((x-19,y-11),(x+16,y+13))
        page.locator('.toy-gaze').wait_for()
        page.wait_for_timeout(240)
        snapshot("wind-gaze")
        page.wait_for_timeout(1320)
        partial=page.locator('.moon-wind-leaves').evaluate('(n)=>n.style.transform')
        drag((x-16,y-12),(x+19,y+8),cancel=True)
        assert page.locator('.moon-wind-leaves').evaluate('(n)=>n.style.transform')==partial

        start=center(".moon-ball")
        drag(start,(start[0]+30,start[1]))
        page.locator('.toy-watch').wait_for()
        page.locator('.toy-paw').wait_for()
        still_clear()
        page.wait_for_function("""() => {
          const ball=document.querySelector('.moon-ball');
          const stop=Math.min(document.querySelector('.bunny-foot.left').getBoundingClientRect().left,
                              document.querySelector('.pet-name').getBoundingClientRect().left)-9;
          return ball.classList.contains('rolling') && ball.getBoundingClientRect().right < stop-5;
        }""")
        snapshot("paw-return")
        assert page.locator('.moon-ball.rolling').count()==1
        held=center('.moon-ball')
        send('touchStart',held)
        move(held,(held[0]-31,held[1]))
        send('touchEnd')
        page.wait_for_timeout(350)
        assert not page.locator('.moon-ball.rolling').count()
        still_clear()
        snapshot("caught-ball")

        for _ in range(4):
            tap('.moon-ball')
            page.locator('.toy-watch').wait_for()
            page.locator('.toy-paw').wait_for()
            page.wait_for_timeout(900)
        last=save()
        assert last['pet']==before['pet'] and last['balance']==before['balance']
        assert len([e for e in last['events'] if e.get('type')=='attempt'])==len([e for e in before['events'] if e.get('type')=='attempt'])
        actions=[e for e in last['events'] if e.get('type')=='pet_interact']
        assert len([e for e in actions if e.get('part')=='windmill'])==1
        assert len([e for e in actions if e.get('part')=='wool-ball'])==5, [(e.get('part'),e.get('action')) for e in actions]

        drag(center('.pet-carrot-basket'),center('.rabbit-button'))
        page.locator('.feeding').wait_for()
        page.wait_for_timeout(200)
        after=save()
        assert after['balance']==before['balance']-1 and after['pet']['fed']==before['pet']['fed']+1
        snapshot("feeding")
        tap('[data-level="1"]')
        page.locator('.moon-ball').wait_for(state='detached')
        assert not page.locator('.direct-drag-ghost').count()
        assert not errors,errors
        findings.append({"width":w,"height":h,"ball_interceptions":1,"wind_cancel":True,
                         "free_pet_and_balance_preserved":True,"ordinary_feeding_delta":-1,"errors":errors})
        context.close()
    browser.close()
(out/'results.json').write_text(json.dumps(findings,indent=2)+'\n',encoding="utf8")
print(json.dumps(findings))
