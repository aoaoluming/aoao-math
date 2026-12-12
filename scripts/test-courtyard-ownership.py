"""Second-finger attempts on the board, help and undo, isolated Chromium."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(__file__).resolve().parents[1]/'docs/validation-courtyard/ownership.json'
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    results=[]
    for level in range(74,81):
        ctx=browser.new_context(has_touch=True,is_mobile=True,viewport=dict(width=1180,height=820))
        page=ctx.new_page()
        page.set_default_timeout(6000)
        page.goto("http://127.0.0.1:4174/")
        page.locator('#welcome-start').tap()
        for _ in range(16):
            if page.locator(f'[data-level="{level}"]').count():break
            page.locator('[data-adventure-page]').tap()
        page.locator(f'[data-level="{level}"]').tap()
        page.locator('#yard').wait_for()
        cdp=ctx.new_cdp_session(page)
        def send(kind,*positions):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[
                dict(x=x,y=y,id=i) for i,(x,y) in enumerate(positions)]})
        def center(selector):
            r=page.locator(selector).first.bounding_box()
            return (r['x']+r['width']/2,r['y']+r['height']/2)
        def obj(role):
            return center(f'[data-yard="{role}"]')
        def sample():
            return page.evaluate("""async()=>{const r=indexedDB.open('aoao-math',1)
                const s=await new Promise(resolve=>{r.onsuccess=()=>{const db=r.result,req=db.transaction('save').objectStore('save').get('main')
                req.onsuccess=()=>{db.close();resolve(req.result)}}})
                const d=s.runs[s.active].adventure.courtyard
                return {operations:d.operations,attempts:d.attempts,hint:d.hint,history:d.history?.length??0}}""")
        def drag(role,dx,dy):
            x,y=obj(role)
            if role=='patch':y-=78
            send('touchStart',(x,y))
            send('touchMove',(x+dx,y+dy))
            send('touchEnd')
            page.wait_for_timeout(160)
        drag(*[('post',65,0),('sponge',323,0),('cuff',0,-64),('towel',130,0),('patch',78,78),('fan',85,0),('cart',158,0)][level-74])
        page.locator('#next').tap()
        page.locator('#yard[data-phase=math]').wait_for()
        if level==74:
            peg=page.locator('[data-yard=peg][data-y="362"]').first
            peg.tap()
            dest=page.evaluate("""async()=>{
              const s=await (await import('./src/store.js')).openStore()
              const r=s.runs[s.active],q=r.questions[0],d=r.adventure.courtyard
              const slot=d.placements[0]===0?1:0
              const x=490-(q.count-1)*.5*(162+.55*d.spread)+(slot?56:-56)
              const p=new DOMPoint(x,170).matrixTransform(document.querySelector('#yard').getScreenCTM())
              return [p.x,p.y]}""")
            send('touchStart',center('[data-yard=peg][data-y="362"]'))
            send('touchMove',dest)
            send('touchEnd')
        elif level in (75,79):page.locator('[data-yard=sponge],[data-yard=gust]').first.tap()
        elif level==76:drag('sock',630,208)
        else:drag({77:'towel',78:'patch',80:'turn'}[level],81,81 if level==78 else 0)
        page.locator('[data-yard-undo]').wait_for()
        point=obj(['peg','sponge','sock','towel','patch','leaf','turn'][level-74])
        before=sample()
        assert before['history']==1
        page.evaluate("""()=>{window.trace=[];document.addEventListener('pointerdown',e=>{
           trace.push([e.isPrimary,e.target.closest('button')?.getAttribute('aria-label')||e.target.closest('[data-yard]')?.dataset.yard||'other'])
        },true)}""")
        for target in ['[data-yard-help]','[data-yard-undo]']:
            send('touchStart',point)
            second=center(target)
            send('touchStart',point,second)
            if level in (75,80):send('touchMove',(point[0],point[1]+30),second)
            send('touchEnd')
            page.wait_for_timeout(140)
            assert sample()==before,(level,target,sample())
        speaker=center('[data-yard-listen]')
        send('touchStart',speaker)
        send('touchStart',speaker,point)
        send('touchMove',speaker,(point[0]-75,point[1]+60))
        send('touchEnd')
        page.wait_for_timeout(160)
        assert sample()==before
        trace=page.evaluate('window.trace')
        assert [e[0] for e in trace]==[True,False]*3 and all(e[1]!='other' for e in trace),trace
        results.append(dict(level=level,before=before,after=sample(),pointerdowns=trace))
        out.write_text(json.dumps(results,indent=2,ensure_ascii=False),'utf8')
        print('PASS',level,flush=True)
        ctx.close()
    browser.close()
