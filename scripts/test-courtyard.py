"""Use a temporary loopback origin and fresh Playwright profiles for every run."""
import argparse
import functools
import json
import math
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from quiet_playback import quiet_playback
from trip_replay import Trip
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = json.loads((ROOT/'assets/audio/manifest.json').read_text('utf8'))
VECTOR = (ROOT/'scripts/export-screen-vector.js').read_text('utf-8-sig')


class ProjectFiles(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def args_source(url):
    return not url.endswith('/release/')


def play(browser, base, out, level, engine, width, height, mode):
    context = browser.new_context(has_touch=True, is_mobile=True, viewport=dict(width=width, height=height))
    quiet_playback(context)
    pg = context.new_page()
    pg.set_default_timeout(15000)
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.add_init_script("""window.clips=[];const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){window.clips.push(new URL(this.src).pathname);return play.call(this)};""")
    pg.goto(base)
    pg.locator('#welcome-start').tap()
    trip=Trip.attached(pg)
    trip.out=out
    trip.reach(level)
    assert pg.locator('[data-level]').count()<=5
    assert pg.locator(f'[data-level="{level}"]').evaluate("e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth+1}")
    def enter():
        pg.locator(f'[data-level="{level}"]').tap()
        pg.locator('#yard').wait_for()
    enter()
    board=pg.locator('#yard')
    def data():
        return pg.evaluate("""()=>new Promise((resolve,reject)=>{
          const req=indexedDB.open('aoao-math',1);
          req.onsuccess=()=>{const db=req.result,r=db.transaction('save').objectStore('save').get('main');
            r.onsuccess=()=>{db.close();resolve(r.result)};r.onerror=()=>reject(r.error)};
        })""")
    def run():
        s=data()
        return s['runs'][s['active']]
    def state():
        return run()['adventure'].get('courtyard')
    def snap(name):
        if mode in ('safety','settle','independent'):return
        pg.wait_for_timeout(990 if name in ('free','math','action','placed','retry','undo') else 240)
        fname=out/f'{level}-{name}'
        pg.screenshot(path=str(fname)+'.png')
        Path(str(fname)+'.svg').write_text(pg.evaluate(VECTOR),'utf8')
    def check(phase):
        pg.locator(f'#yard[data-phase="{phase}"]').wait_for()
        assert pg.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth &&
          getComputedStyle(document.querySelector('#yard')).touchAction==='none' &&
          [...document.querySelectorAll('.courtyard button')].filter(e=>e.offsetWidth).every(e=>{
          const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1})"""),level
    check('free')
    snap('free')
    if mode=='layout':
        pg.locator('[data-yard-listen]').tap()
        pg.locator('[data-yard-home]').tap()
        pg.locator('[data-act="birthday"]').wait_for()
        assert not errors,errors
        context.close()
        return dict(level=level,engine=engine,viewport=[width,height],free=True,home=True)
    cdp=context.new_cdp_session(pg)
    def touch(kind,*points):
        pts=pg.evaluate("""points=>points.map(([x,y,id])=>{
          const p=new DOMPoint(x,y).matrixTransform(document.querySelector('#yard').getScreenCTM());
          return {x:p.x,y:p.y,id:id||0}})""",list(points))
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':pts})
    def pos(role,i=0):
        return pg.locator(f'[data-yard="{role}"][data-index="{i}"]').first.evaluate('e=>[+e.dataset.x,+e.dataset.y]')
    def drag(a,b,steps=4,cancel=False,multi=False):
        second=pg.locator('[data-yard-listen]').evaluate("""el=>{
          const r=el.getBoundingClientRect()
          const p=new DOMPoint(r.x+r.width/2,r.y+r.height/2).matrixTransform(document.querySelector('#yard').getScreenCTM().inverse())
          return [p.x,p.y,1]
        }""") if multi else None
        touch('touchStart',a)
        for step in range(1,steps+1):
            t=step/steps
            p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
            if multi and step==2:touch('touchStart',p,second)
            touch('touchMove',p,*([second] if multi and step>=2 else []))
        touch('touchCancel' if cancel else 'touchEnd')
        pg.wait_for_timeout(95)
    def tap(a):
        touch('touchStart',a)
        touch('touchEnd')
        pg.wait_for_timeout(100)
    def delta(role,x,y,i=0,**kw):
        a=pos(role,i)
        drag(a,[a[0]+x,a[1]+y],**kw)
    q=run()['questions'][0]
    role,dx,dy={74:('post',59,0),75:('sponge',315,0),76:('cuff',0,-75),77:('towel',197,0),78:('patch',65,65),79:('fan',90,0),80:('cart',160,0)}[level]
    a=pos(role)
    if level==78:a[1]-=70
    b=[a[0]+dx,a[1]+dy]
    pg.evaluate("()=>{window.otherFinger=0;document.querySelector('[data-yard-listen]').addEventListener('pointerdown',e=>{if(!e.isPrimary)window.otherFinger++})}")
    drag(a,b,cancel=True,multi=True)
    assert pg.evaluate("()=>window.otherFinger")==1
    assert not state() or state()['operations']==0
    pg.wait_for_timeout(470)
    assert pg.locator('#guide').evaluate('e=>e.children.length>0')
    pg.evaluate("""()=>document.querySelector('#yard').addEventListener('pointerdown',event=>{
      window.gripId=event.pointerId},{once:true})""")
    touch('touchStart',a)
    touch('touchMove',b)
    pg.evaluate("()=>document.querySelector('#yard').releasePointerCapture(window.gripId)")
    touch('touchMove',a)
    touch('touchEnd')
    pg.wait_for_timeout(95)
    assert not state() or state()['operations']==0
    drag([a[0]+9,a[1]+6],b,steps=10,multi=True)
    assert state()['operations']>0,(level,state())
    assert not [e for e in data()['events'] if e['type']=='attempt']
    assert pg.locator('#guide').evaluate('e=>!e.children.length')
    pg.locator('#next').tap()
    check('math')
    snap('math')
    assert pg.locator('#line').text_content()==q['prompt']
    pg.locator('[data-yard-listen]').tap()
    assert pg.locator('#line').text_content()==q['prompt']
    if args_source(base):
        clip=MANIFEST[q['prompt']]
        pg.wait_for_function("clip=>window.clips.filter(src=>src.endsWith(clip)).length>=2",arg=clip)
    assert pg.evaluate("""()=>['contextmenu','dragstart','selectstart'].every(type=>
        !document.querySelector('#yard').dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))""")
    if mode=='independent':
        tool={74:'peg',75:'sponge',76:'sock',77:'towel',78:'patch',79:'leaf',80:'turn'}[level]
        el=pg.locator(f'[data-yard="{tool}"]').first
        point=el.evaluate('''el=>{const box=el.lastElementChild.getBBox()
            return [box.x+box.width*.89,box.y+box.height*.56]}''')
        pg.evaluate("()=>document.querySelector('#yard').addEventListener('pointerdown',e=>window.edgeOwner=e.pointerId,{once:true})")
        original=state()
        for selector in ['#next','[data-yard-listen]']:
            button=pg.locator(selector).evaluate('''el=>{
              const r=el.getBoundingClientRect()
              const p=new DOMPoint(r.x+r.width/2,r.y+r.height/2).matrixTransform(document.querySelector('#yard').getScreenCTM().inverse())
              return [p.x,p.y,1]}''')
            clip_count=pg.evaluate("window.clips.length")
            touch('touchStart',point)
            touch('touchStart',point,button)
            if level==75:
                # A legitimate primary tap squeezes the sponge. Use a vertical
                # drag without a horizontal transfer for this isolation check.
                touch('touchMove',[point[0],point[1]+28],button)
            touch('touchEnd')
            pg.wait_for_timeout(100)
            assert state()==original and pg.evaluate("window.clips.length")==clip_count,(level,selector,original,state())
            assert pg.locator('#line').text_content()==q['prompt']
        pg.evaluate("()=>document.querySelector('#yard').addEventListener('pointerdown',e=>window.edgeOwner=e.pointerId,{once:true})")
        touch('touchStart',point)
        assert pg.evaluate("()=>document.querySelector('#yard').hasPointerCapture(window.edgeOwner)")
        touch('touchMove',[point[0]-35,point[1]-24])
        pg.evaluate('''()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});
            document.dispatchEvent(new Event("visibilitychange"))}''')
        touch('touchEnd')
        pg.evaluate('''()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))}''')
        pg.wait_for_timeout(950)
        assert state()['operations']==original['operations'] and state()['attempts']==0
        assert pg.locator('#guide').evaluate('e=>e.children.length>0')
    if mode=='safety':
        before=data()
        pg.evaluate("""()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){
        IDBObjectStore.prototype.put=put;window.dispatchEvent(new Event('pagehide'));throw Error('synthetic failure')}}""")
        pg.locator('#next').tap()
        pg.locator('.saving-error').wait_for()
        pg.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
          document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'))}""")
        pg.wait_for_timeout(160)
        assert data()==before and pg.locator('.saving-error').count()==1
        pg.reload()
        pg.locator('#welcome-start').tap()
        enter()
        check('math')
        assert run()['questions'][0]==q
        context.close()
        return dict(level=level,failedSaveLocked=True,restored=True)
    if mode!='independent':
        def try_undo():
            if level==74:
                i=next(i for i in range(q["answer"]) if i>=len(state()["placements"]) or state()["placements"][i] is None)
                slot=next(i for i in range(q["answer"]) if i not in state()["placements"])
                x=490+(slot//2-(q['count']-1)/2)*(162+.55*state()['spread'])+(-56 if slot%2==0 else 56)
                drag(pos('peg',i),[x,170],steps=1)
            elif level==75:delta('sponge',-315,0)
            elif level==76:drag(pos('sock',1),[837,370],steps=1)
            elif level==77:tap(pos('rod',1-q['answer']))
            elif level==78:drag([352,143],[450,230],steps=1)
            elif level==79:tap(pos('gust'))
            elif level==80:delta('turn',55,0,steps=1)
        before_move=state()
        try_undo()
        assert state()['operations']==before_move['operations']+1
        snap('adjust')
        pg.locator('#next').tap()
        pg.wait_for_timeout(150)
        assert state()['attempts']==1 and state()['phase']=='math',(level,state())
        assert not pg.locator('#next.yard-edited').count()
        pg.locator('#next').tap()
        assert state()['attempts']==1
        pg.locator('[data-yard-help]').tap()
        pg.wait_for_timeout(140)
        pg.locator('[data-yard-help]').tap()
        assert len([e for e in data()['events'] if e['type']=='hint'])==1
        assert state()['hint']==1
        snap('retry')
        pg.locator('[data-yard-undo]').tap()
        pg.wait_for_timeout(150)
        snap('undo')
        reverted=state()
        for key in before_move:
            if key not in ('activeMs','operations','hint','attempts'):assert before_move[key]==reverted[key],key
        assert reverted['attempts']==1 and reverted['hint']==1
    def solve():
        if level==74:
            d=state()
            for i in range(q['answer']):
                if i in d['placements']:continue
                x=490+(i//2-(q['count']-1)/2)*(162+.55*d['spread'])+(-56 if i%2==0 else 56)
                free=next(j for j in range(q['answer']+1) if j>=len(d['placements']) or d['placements'][j] is None)
                drag(pos('peg',free),[x,170])
                d=state()
                assert i in d['placements'],d
        elif level==75:
            cups=state()['cups']
            small=cups.index(min(cups))
            if state()['side']!=small:delta('sponge',315 if small else -315,0)
            for _ in range(max(cups)-min(cups)):tap(pos('sponge'))
        elif level==76:
            one=q['answer']
            i,j=[z for z in range(3) if z!=one]
            drag(pos('sock',i),[268+j*166,234])
            drag(pos('sock',one),[837,370])
        elif level==77:
            for i in [0,1]:delta('towel',415,0,i)
            tap(pos('rod',q['answer']))
        elif level==78:
            for i,angle in enumerate(q['answer']):
                x=352+i*322
                start=state()['angles'][i]
                r=(angle-start)*math.pi/2
                drag([x,148],[x+82*math.sin(r),230-82*math.cos(r)])
        elif level==79:
            for i,side in enumerate(q['answer']):
                tap(pos('gust'))
                drag(pos('leaf',i),[281+326*side+97*i,368])
        elif level==80:
            delta('turn',48,0)
            for i in range(q['count']):tap(pos('turn',i))
    solve()
    before_tap=state()
    if level in (74,75,76,80):
        target={74:'peg',75:'drop',76:'sock',80:'turn'}[level]
        a=pos(target)
        tap(a)
        assert state()==before_tap,(level,state())
    snap('placed')
    saved=state()
    pg.locator('[data-yard-home]').tap()
    pg.locator('[data-act="birthday"]').wait_for()
    pg.reload()
    pg.locator('#welcome-start').tap()
    enter()
    check('math')
    assert run()['questions'][0]==q
    resumed=state()
    for key in saved:
        if key!='activeMs':assert saved[key]==resumed[key],key
    pg.locator('#next').tap()
    pg.wait_for_timeout(160)
    assert state()['phase']=='action',(level,q,state())
    check('action')
    snap('action')
    if level==74: assert not pg.locator('[data-yard=peg]').count()
    role,dx,dy={74:('rope',0,47),75:('cup',-231,0),76:('roll',-420,0),77:('towel',431,0),78:('puppet',0,-139),79:('shade',0,168),80:('cart',476,0)}[level]
    start=pos(role,q['answer'] if level==77 else 0)
    if mode=='settle':
        before=data()
        pg.evaluate("""()=>{const orig=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){
          IDBObjectStore.prototype.put=orig;throw Error('synthetic action failure')}}""")
        drag(start,[start[0]+dx,start[1]+dy])
        pg.locator('.saving-error').wait_for()
        assert data()==before
        pg.reload()
        pg.locator('#welcome-start').tap()
        enter()
        check('action')
        assert not state()['actions']
    touch('touchStart',start)
    touch('touchMove' ,[start[0]+dx,start[1]+dy])
    snap('playing')
    touch('touchEnd')
    pg.wait_for_timeout(140)
    assert not errors,errors
    assert state()['actions']>=1,(level,state())
    if mode=='settle':
        before=data()
        pg.evaluate("""()=>{const orig=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){
          IDBObjectStore.prototype.put=orig
          const result=orig.apply(this,args);this.transaction.abort()
          window.dispatchEvent(new Event('pagehide'));return result}}""")
        pg.locator('#next').tap()
        pg.locator('.saving-error').wait_for()
        pg.wait_for_timeout(150)
        assert data()==before and pg.locator('.saving-error').count()==1
        pg.reload()
        pg.locator('#welcome-start').tap()
        enter()
        check('action')
        assert state()['actions']>=1 and not run()['settled']
    pg.locator('#next').tap()
    check('free')
    assert run()['step']==1 and not run()['settled']
    original=q
    q=run()['questions'][1]
    assert original['variant']!=q['variant']
    role,dx,dy={74:('post',59,0),75:('sponge',315,0),76:('cuff',0,-75),77:('towel',197,0),78:('patch',65,65),79:('fan',90,0),80:('cart',160,0)}[level]
    a=pos(role)
    if level==78:a[1]-=70
    b=[a[0]+dx,a[1]+dy]
    drag(a,b)
    pg.locator('#next').tap()
    check('math')
    solve()
    pg.locator('#next').tap()
    route,ending=trip.finish_world(level, mode)
    q=original
    check('done')
    snap('done')
    assert not pg.locator('#toast.show').count(),level
    s=data()
    r=s['runs'][s['active']]
    attempts=[e for e in s['events'] if e['type']=='attempt' and e['level']==level]
    if mode=='independent':
        assert len(attempts)==3 and all(e['correct'] for e in attempts)
        assert attempts[0]['outcome']=='首次独立答对'
        assert r['settled'] and r['reward']==4
        pg.locator('#next').tap()
        pg.locator('[data-act="birthday"]').wait_for()
        assert not errors,errors
        context.close()
        return dict(level=level,edgeGrab=True,backgroundCancel=True,independent=True,doneHome=True,route=route,ending=ending,correct=3,reward=4)
    assert [e['correct'] for e in attempts]==[False,True,True,True]
    assert [e['questionIndex'] for e in attempts]==[0,0,1,2]
    assert attempts[1]['outcome']=='提示后答对' and attempts[1]['activeMs']>0
    assert r['settled'] and r['reward']==4 and len([e for e in s['ledger'] if e['id']==r['id']])==1
    if mode=='settle':
        pg.evaluate("()=>window.dispatchEvent(new Event('pagehide'))")
        pg.reload()
        pg.locator('#welcome-start').tap()
        pg.locator('[data-act="birthday"]').wait_for()
        s=data()
        assert len([item for item in s['ledger'] if item['id']==r['id']])==1
        assert s['runs'][r['id']]['settled']
        context.close()
        return dict(level=level,failedAction=True,abortDuringSettlement=True,resumedAction=True,oneRewardAfterReload=True)
    pg.locator('[data-yard-again]').tap()
    check('free')
    assert run()['questions'][0]['variant']!=q['variant']
    pg.locator('[data-yard-home]').tap()
    pg.locator('[data-act="birthday"]').wait_for()
    assert not errors,errors
    # Parent filters and downloads now live on the LAN-only server (test-accounts.py).
    context.close()
    return dict(level=level,variant=q['variant'],viewport=[width,height],firstFinger=True,cancel=True,lostCapture=True,undo=True,
                wrongThenCorrect=True,retainedDraftAndHint=True,explicitAttempts=4,route=route,ending=ending,parentFilterAndExports=None,preventDefaults=True,mandarinRequests=args_source(base),reward=4,replayChanged=True,errors=errors)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    parser.add_argument('--levels',default='74,75,76,77,78,79,80')
    parser.add_argument('--engine',default='chromium')
    parser.add_argument('--mode',default='full')
    parser.add_argument('--path',default='/')
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    handler=functools.partial(ProjectFiles,directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=getattr(pw,args.engine).launch(timeout=20000)
        results=[]
        try:
            for level in map(int,args.levels.split(',')):
                sizes=[(1024,650),(1180,820)] if args.mode=='layout' else [(1180,820)]
                for w,h in sizes:
                    out=args.output/f'{w}-{h}' if args.mode=='layout' else args.output
                    out.mkdir(exist_ok=True)
                    results.append(play(browser,f'http://127.0.0.1:{server.server_port}'+args.path,out,level,args.engine,w,h,args.mode))
                    (args.output/'results.json').write_text(json.dumps(results,indent=2),'utf8')
                    print('PASS',args.mode,level,w,h,flush=True)
        finally:
            browser.close()
            server.shutdown()


if __name__=='__main__':
    main()
