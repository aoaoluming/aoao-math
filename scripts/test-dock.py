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
    if mode in ('cycle','reverse-cycle'):
        # Fix the sampling quantile for a three-beat fixture only.
        pg.add_init_script("Math.random=()=>0.69" if mode=="cycle" else "Math.random=()=>0.94")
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
        return run()['adventure'].get('dock')
    def snap(name):
        if mode in ('safety','settle','smoke','independent'):return
        pg.wait_for_timeout(980 if name in ('math','placed','action','retry') else 260)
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
        # Inject only into this new origin, after boot. Exercise the production math layout on WebKit.
        pg.evaluate("""async()=>{const {dockDraft,progress}=await import('./src/dock-model.js');
          const db=await new Promise(r=>{const req=indexedDB.open('aoao-math',1);req.onsuccess=()=>r(req.result)});
          const tx=db.transaction('save','readwrite'),store=tx.objectStore('save'),req=store.get('main');
          req.onsuccess=()=>{const s=req.result,run=s.runs[s.active],q=run.questions[0];
            const d=dockDraft(q);d.operations=1;progress(q,d);d.startOperations=1;run.adventure.dock=d;store.put(s,'main')};
          await new Promise(resolve=>tx.oncomplete=resolve);db.close()}""")
        pg.reload()
        pg.locator('#welcome-start').tap()
        enter()
        check('math')
        snap('math')
        bounds=pg.locator('[data-yard]').evaluate_all("""els=>els.map(e=>{const r=e.getBoundingClientRect();
          return [r.width,r.height,r.left,r.right,r.top,r.bottom]})""")
        assert all(w>=44 and h>=44 and l>=0 and r<=width+1 and t>=0 and b<=height+1 for w,h,l,r,t,b in bounds),bounds
        pg.locator('[data-yard-help]').tap()
        pg.locator('[data-yard-home]').tap()
        pg.locator('[data-act="birthday"]').wait_for()
        assert not errors,errors
        context.close()
        return dict(level=level,engine=engine,viewport=[width,height],free=True,math=True,minTarget=min(min(r[:2]) for r in bounds),home=True)
    cdp=context.new_cdp_session(pg)
    def touch(kind,*points):
        pts=pg.evaluate("""points=>points.map(([x,y,id])=>{
          const p=new DOMPoint(x,y).matrixTransform(document.querySelector('#yard').getScreenCTM());
          return {x:p.x,y:p.y,id:id||0}})""",list(points))
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':pts})
    def pos(role,i=0):
        return pg.locator(f'[data-yard="{role}"][data-index="{i}"]').first.evaluate('e=>[+e.dataset.x,+e.dataset.y]')
    def drag(a,b,steps=4,cancel=False,multi=False):
        other=pg.locator('[data-yard]').last.evaluate('e=>[+e.dataset.x,+e.dataset.y,1]') if multi else None
        touch('touchStart',a)
        for step in range(1,steps+1):
            t=step/steps
            p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
            if multi and step==2:touch('touchStart',p,other)
            touch('touchMove',p,*([[other[0]-49,other[1]+20,1]] if multi and step>=2 else []))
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
    role,dx,dy={81:('scoop',285,-28),82:('pipe',71,0),83:('boatLeaf',0,-154),84:('cork',-110,-134),85:('wheel',130,103),86:('bowl',-100,-135),87:('pool',65,0)}[level]
    a=pos(role)
    if level==85:a[1]-=153
    b=[a[0]+dx,a[1]+dy]
    drag([a[0]+28,a[1]+2],b,steps=2,cancel=True,multi=True)
    pg.wait_for_timeout(420)
    assert pg.locator('#guide').evaluate('e=>!!e.children.length')
    touch('touchStart',a)
    pg.wait_for_timeout(370)
    touch('touchMove',[a[0]+2,a[1]-3])
    touch('touchCancel')
    assert pg.evaluate('()=>!getSelection().toString()')
    drag(a,b,cancel=True,multi=True)
    assert not state() or state()['operations']==0
    drag([a[0]+9,a[1]+6],b,steps=10,multi=True)
    if level==87:tap(a)
    assert state()['operations']==1,(level,state())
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
        tool={81:'scoop',82:'pipe',83:'boatLeaf',84:'cork',85:'mallet',86:'bowl',87:'pool'}[level]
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
            touch('touchCancel')
            pg.wait_for_timeout(100)
            assert state()==original and pg.evaluate("window.clips.length")==clip_count,(level,selector,original,state())
            assert pg.locator('#line').text_content()==q['prompt']
        pg.evaluate("()=>document.querySelector('#yard').addEventListener('pointerdown',e=>window.edgeOwner=e.pointerId,{once:true})")
        touch('touchStart',point)
        assert pg.evaluate("()=>document.querySelector('#yard').hasPointerCapture(window.edgeOwner)")
        # Release capture while the finger remains down, then resume a new contact.
        pg.evaluate("()=>document.querySelector('#yard').releasePointerCapture(window.edgeOwner)")
        touch('touchMove',[point[0]-35,point[1]-24])
        touch('touchEnd')
        pg.wait_for_timeout(110)
        assert state()==original
        touch('touchStart',point)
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
        pg.locator('#next').tap()
        pg.wait_for_timeout(150)
        assert state()['attempts']==(0 if mode=='independent' else 1) and state()['phase']=='math',(level,state())
        pg.locator('#next').tap()
        assert state()['attempts']==(0 if mode=='independent' else 1)
        pg.locator('[data-yard-help]').tap()
        pg.wait_for_timeout(140)
        assert state()['hint']==(0 if mode=='independent' else 1)
        snap('retry')
    def solve():
        if level==81:
            start=state()['water']
            drag(pos('scoop'),[75,70])
            assert state()['water']==start
            drag(pos('return'),[270,320])
            assert state()['water']==start-1
            for _ in range(7):
                if state()['water']==q['answer']:break
                if state()['water']<q['answer']:drag(pos('scoop'),[582,246])
                else:drag(pos('return'),[271,322])
        elif level==82:
            for i,n in enumerate(q['answer']):
                for _ in range((n-state()['turns'][i])%(2 if i==1 else 4)):tap(pos('pipe',i))
        elif level==83:
            for i,dotted in enumerate(q['spots']):
                if dotted:drag(pos('boatLeaf',i),[480,145])
                else:tap(pos('boatLeaf',i))
            assert pg.locator('[data-boat]').count()==len(q['spots'])
        elif level==85:
            for i,n in enumerate(q['answer']):
                if i==0:
                    target=pos('mallet',i)
                    drag(pos('spare',n-1),[target[0],target[1]+32])
                else:
                    for _ in range(n):tap(pos('mallet',i))
        elif level in (84,86,87):
            if level==87:
                for i in [1,0]:tap(pos('pool',i))
            role={84:'cork',86:'bowl',87:'record'}[level]
            k=0
            for side,n in enumerate(q.get('hits',q.get('counts'))):
                for _ in range(n):
                    drag(pos(role,k),[361+394*side,300 if level==87 else 258])
                    k+=1
    solve()
    assert state()['phase']=='math' and state()['attempts']==(0 if mode=='independent' else 1)
    answer=state()
    pg.locator('[data-yard-undo]').tap()
    pg.wait_for_timeout(150)
    assert state()['operations']==answer['operations']+1
    assert state()['attempts']==(0 if mode=='independent' else 1) and state()['hint']==(0 if mode=='independent' else 1)
    if level==81:
        if state()['water']<q['answer']:drag(pos('scoop'),[582,246],steps=1)
        else:drag(pos('return'),[271,322],steps=1)
    if level==82:tap(pos('pipe',2))
    if level==83:
        k=len(q['spots'])-1
        if q['spots'][k]:drag(pos('boatLeaf',k),[480,145])
        else:tap(pos('boatLeaf',k))
    if level==85:tap(pos('mallet',1))
    if level in (84,86,87):
        k=sum(q.get('hits',q.get('counts')))-1
        drag(pos({84:'cork',86:'bowl',87:'record'}[level],k),[755,300 if level==87 else 258],steps=1)
    for key in ['water','out','marks','places','mallets','seen','turns']:
        assert state()[key]==answer[key],(key,state(),answer)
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
    if level==86:delta('boat',0,-172,1)
    if level==87:
        for _ in range(q['hits'][1]):tap(pos('drum',1))
        for _ in range(q['hits'][0]-1):tap(pos('drum',0))
        assert state()['actions']==0
    role,dx,dy={81:('duck',261,0),82:('paper',500,0),83:('net',489,0),84:('car',485,0),85:('wheel',122,127),86:('boat',0,-174),87:('drum',0,0)}[level]
    start=pos(role)
    if level==85:start[1]-=160
    if mode=='settle':
        before=data()
        pg.evaluate("""()=>{const orig=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){
          IDBObjectStore.prototype.put=orig;throw Error('synthetic action failure')}}""")
        drag(start,[start[0]+dx,start[1]+dy])
        pg.locator('.saving-error').wait_for()
        assert data()==before and pg.locator('.saving-error').count()==1
        pg.reload()
        pg.locator('#welcome-start').tap()
        enter()
        check('action')
        assert not state()['actions']
    touch('touchStart',start)
    touch('touchMove',[start[0]+dx,start[1]+dy])
    snap('playing')
    touch('touchEnd')
    pg.wait_for_timeout(140)
    assert not errors,errors
    assert state()['actions']>=1,(level,state())
    if level==87:
        tap(pos('drum',0))
        assert state()['beats']==q['hits'] and state()['encore']==1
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
    role,dx,dy={81:('scoop',285,-28),82:('pipe',71,0),83:('boatLeaf',0,-154),84:('cork',-110,-134),85:('wheel',130,103),86:('bowl',-100,-135),87:('pool',65,0)}[level]
    a=pos(role)
    if level==85:a[1]-=153
    b=[a[0]+dx,a[1]+dy]
    drag(a,b)
    if level==87:tap(a)
    pg.locator('#next').tap()
    check('math')
    solve()
    pg.locator('#next').tap()
    route,ending=trip.finish_world(level, mode)
    q=original
    check('done')
    snap('done')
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
    return dict(level=level,variant=q['variant'],viewport=[width,height],firstFinger=True,cancel=True,
                undoAndAdjust=True,wrongThenCorrect=True,retainedDraftAndHint=True,explicitAttempts=4,route=route,ending=ending,parentFilterAndExports=None,preventDefaults=True,mandarinRequests=args_source(base),reward=4,replayChanged=True,errors=errors)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    parser.add_argument('--levels',default='81,82,83,84,85,86,87')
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
