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
    if mode.startswith('variant'):
        pg.add_init_script('Math.random=()=>'+str((int(mode[-1])+.5)/4))
    if mode in ('cycle','reverse-cycle'):
        # Fix the sampling quantile for specific variants only.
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
        return run()['adventure'].get('track')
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
        pg.evaluate("""async()=>{const {trackDraft,progress}=await import('./src/track-model.js');
          const db=await new Promise(r=>{const req=indexedDB.open('aoao-math',1);req.onsuccess=()=>r(req.result)});
          const tx=db.transaction('save','readwrite'),store=tx.objectStore('save'),req=store.get('main');
          req.onsuccess=()=>{const s=req.result,run=s.runs[s.active],q=run.questions[0];
            const d=trackDraft(q);d.operations=1;progress(q,d);d.startOperations=1;run.adventure.track=d;store.put(s,'main')};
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
    if mode.startswith('variant'): assert q['variant']==int(mode[-1])
    direction=-1 if q.get('reverse') else 1
    def rim(i):return [[639,237],[539,337],[439,237],[539,137]][i%4]
    role,dx,dy={95:('stone',77,q.get('spots',[[0,111]])[0][1]-381),96:('lever',0,148),97:('tire',190*direction,0),98:('arch',150,-193),99:('magnet',270,0),100:('turn',0,0),101:('cascade',177,0)}[level]
    a=pos(role)
    tap(a)
    assert not state() or state()['operations']==0
    b=rim(q['initial']+1) if level==100 else [a[0]+dx,a[1]+dy]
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
    assert state()['operations']==1,(level,state())
    assert not [e for e in data()['events'] if e['type']=='attempt']
    assert pg.locator('#guide').evaluate('e=>!e.children.length')
    if level==95:
        assert state()['places'][0]==0
        drag(pos('stone',0),[200,427])
        assert state()['places'][0]==-1 and state()['imprints']==[0]
    if level==96:
        assert state()['side']==1
        delta('car',212,-92,1)
        assert state()['places'][1]==1
        delta('car',-203,0,1)
        assert state()['places'][1]==-1
    if level==97:
        delta('tire',-188*direction,0)
        assert state()['units']==0
    if level==98:
        drag(pos('arch',0),[198,426])
        delta('probe',0,-162)
        assert state()['probe']==161
        snap('open')
        delta('probe',0,165)
        j=2 if q['variant']<2 else 0
        for low in (j,j+1):
            for side in [0,1]:
                drag(pos('arch',low),[422+side*210,197])
                delta('probe',0,-130)
                assert state()['probe']==48
                if low==j:snap('blocked'+str(side))
                delta('probe',0,130)
                assert state()['probe']==0
            drag(pos('arch',low),[348,427])
    if level==99:
        assert state()['linked']
        delta('magnet',-126,0)
        assert state()['linked'] and abs(state()['travel']-132)<1,state()
    if level==100:
        drag(pos('turn'),rim(q['initial']))
        assert state()['angle']==q['initial']
    if level==101:
        assert state()['travel']==88
        delta('cascade',-113,0)
        assert state()['travel']==0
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
        tool={95:'stone',96:'lever',97:'tire',98:'arch',99:'wagon',100:'turn',101:'domino'}[level]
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
        if level==95:
            for i,(x,y) in enumerate(q['spots']):
                if state()['places'][i]!=i:drag(pos('stone',i),[x,y+24])
                if i==0:
                    drag(pos('stone',6),[x,y+24],steps=1)
                    assert state()['places'][6]==-1
        if level==96:
            for side,count in enumerate(q['orders']):
                for i in range(count-state()['places'].count(side)):
                    if side!=state()['side']:delta('lever',0,150 if side else -150)
                    k=state()['places'].index(-1)
                    delta('car',249,0,k)
        if level==97:delta('tire',(q['answer']-state()['units'])*88*direction,0)
        if level==98:
            for j,i in enumerate(q['answer']):
                if state()['places'][i]!=j:drag(pos('arch',i),[422+210*j,197])
        if level==99:
            for i in range(q['answer']):
                if state()['places'][i]==-1:drag(pos('wagon',i),[389,407])
        if level==100:
            drag(pos('turn'),rim(q['answer']))
        if level==101:
            for i,j in enumerate(q['answer']):
                if state()['places'][i]!=j:drag(pos('domino',i),[196+100*j,208])
    if level==97:
        delta('tire',(q['answer']+1)*88*direction,0)
        assert state()['units']==q['answer']+1
        snap('over')
    if level==99:
        # Even an overfilled train must keep every car inside the board.
        for i in range(q['counts'][0]):
            drag(pos('wagon',i),[430,408])
        assert all(65<pos('wagon',i)[0]<930 for i in range(q['counts'][0]))
        for i in range(q['counts'][0]):
            drag(pos('wagon',i),[213+i*128,116])
        assert state()['places']==[-1]*q['counts'][0]
        drag(pos('wagon',0),[410,116])
        assert state()['order'][:2]==[1,0]
        drag(pos('wagon',0),[233,116])
        assert state()['order'][:2]==[0,1]
    if level==101:
        drag(pos('domino'),[196+100*(q['answer'][0]+.5),208])
        assert state()['places'][0]==q['answer'][0]+.5 and state()['attempts']==(0 if mode=='independent' else 1)
        if mode!='independent':
            delta('trial',169,0)
            assert state()['attempts']==1
            snap('trial')
            delta('trial',-176,0)
            assert state()['travel']==0
        drag(pos('domino'),[335,420])
        assert state()['places'][0]==-1
        if mode!='independent':
            drag(pos('domino'),[196+100*(q['answer'][0]-.5),208])
            delta('trial',169,0)
            snap('close')
            delta('trial',-176,0)
            drag(pos('domino'),[335,420])
        delta('ruler',100,0)
        assert abs(state()['ruler']-420)<1,state()
    solve()
    assert state()['phase']=='math' and state()['attempts']==(0 if mode=='independent' else 1)
    answer=state()
    pg.locator('[data-yard-undo]').tap()
    pg.wait_for_timeout(150)
    assert state()['operations']==answer['operations']+1
    assert state()['attempts']==(0 if mode=='independent' else 1) and state()['hint']==(0 if mode=='independent' else 1)
    solve()
    for key in ['places','units','angle','side','imprints','order','ruler']:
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
    if level==95:
        for i,(x,y) in enumerate(q['spots']):
            drag(pos('walk'),[x,y])
            assert state()['step']==i+1
    dx,dy={95:(109,0),96:(0,-148),97:(q['answer']*88*direction if level==97 else 0,0),98:(0,-168),99:(295,0),100:[(168,0),(0,168),(-168,0),(0,-168)][q['answer'] if level==100 else 0],101:(176,0)}[level]
    if level==96:
        delta('drive',0,-148,1)
        assert not state()['actions'] and state()['gates']==[0,148]
    start=pos({95:'walk',101:'cascade'}.get(level,'drive'))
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
    direction=-1 if q.get('reverse') else 1
    role,dx,dy={95:('stone',77,q.get('spots',[[0,111]])[0][1]-381),96:('lever',0,148),97:('tire',190*direction,0),98:('arch',150,-193),99:('magnet',270,0),100:('turn',0,0),101:('cascade',177,0)}[level]
    a=pos(role)
    b=rim(q['initial']+1) if level==100 else [a[0]+dx,a[1]+dy]
    drag(a,b)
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
    return dict(level=level,variant=q['variant'],viewport=[width,height],freeReverse=True,firstFinger=True,cancel=True,
                undoAndAdjust=True,wrongThenCorrect=True,retainedDraftAndHint=True,explicitAttempts=4,route=route,ending=ending,parentFilterAndExports=None,preventDefaults=True,mandarinRequests=args_source(base),reward=4,replayChanged=True,errors=errors)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    parser.add_argument('--levels',default='95,96,97,98,99,100,101')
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
