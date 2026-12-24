"""Touch the outer edges of lamps, gifts and planks on three tablet sizes."""
from trip_replay import Trip, load_scene
from adventure_replay import game, record
import sys


def check(t, base, w,h, level):
    load_scene(t,base,level)
    p=t.page
    def d():
        return t.run()['adventure']['parcel']
    q=t.run()['questions'][2]
    sel='#yard'
    bounds=p.locator('[data-yard]').evaluate_all("""els=>els.map(e=>{
       const r=e.getBoundingClientRect();return [r.width,r.height,r.left,r.right,r.top,r.bottom]})""")
    assert all(a>=44 and b>=44 and l>=0 and r<=w+1 and top>=0 and z<=h+1 for a,b,l,r,top,z in bounds),bounds

    def send(kind,*points):
        pts=p.evaluate("""pts=>pts.map(([x,y],id)=>{
          const pt=new DOMPoint(x,y).matrixTransform(document.querySelector('#yard').getScreenCTM())
          return {x:pt.x,y:pt.y,id}
        })""",points)
        t.cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':pts})

    if q['type']=='chain':
        grab=(222,391)
        destination=(708,167)
        test=lambda:d()['places']==[0,-1,-1]
        preview='[data-yard=light][data-index="0"]'
    elif q['type']=='boats':
        x,y=t.yard('cargo',0)
        grab=(x,y+36)
        destination=(264,276)
        test=lambda:d()['places'][0]==0
        preview=None
    else:
        x,y=t.yard('board',3)
        grab=(x+108,y-23)
        destination=(500,221)
        test=lambda:d()['bridge']==[3]
        preview=None
    start=d()
    t.stroke(sel,[grab,destination],cancel=True,extra=True)
    assert d()['places']==start['places'] and d()['bridge']==start['bridge']
    p.evaluate("""()=>{const e=document.querySelector('#yard')
       e.addEventListener('pointerdown',v=>{window.testPointer=v.pointerId},{once:true})}""")
    send('Start',grab)
    send('Move',destination)
    if preview:
        t.waiting(preview)
    p.evaluate("()=>document.querySelector('#yard').releasePointerCapture(window.testPointer)")
    send('Move',(destination[0]+5,destination[1]+4))
    send('End')
    p.wait_for_timeout(130)
    assert d()['operations']==0
    send('Start',grab)
    if w==1024:
        p.wait_for_timeout(710)
    for j in range(1,10):
        f=j/10
        send('Move',(grab[0]*(1-f)+destination[0]*f+(-1)**j*3,grab[1]*(1-f)+destination[1]*f))
    send('Move',destination)
    if preview:t.waiting(preview)
    if w==1024:t.snap(q['type']+'-edge')
    send('End')
    t.await_save(test)
    assert d()['operations']==1
    assert not [e for e in t.state()['events'] if e['type']=='attempt']
    assert not p.evaluate("()=>getSelection().toString()")
    t.tap('[data-yard-undo]')
    t.await_save(lambda:d()['places']==start['places'] and d()['bridge']==start['bridge'])
    # Object overlaps a socket or the edge of the hull although the
    # fingertip finishes just beyond the visible target.
    if q['type']=='chain':
        t.stroke(sel,[grab,(644,167)])
    elif q['type']=='boats':
        t.stroke(sel,[(grab[0],166),(264,258)])
    else:
        t.stroke(sel,[grab,(500,221)])
    t.await_save(test)
    assert not [e for e in t.state()['events'] if e['type']=='attempt']
    return dict(level=level,kind=q['type'],size=[w,h],minTouchPx=round(min(min(v[:2]) for v in bounds),1),
                cancelled=True,lostCapture=True,edgeGrab=True,undo=True,noAttempt=True)


out=sys.argv[1]
with game() as (browser,base):
    rows=[]
    for w,h in [(1024,650),(1180,820),(1366,1024)]:
        for level in [151,109,77]:
            t=Trip(browser,base,out,w,h)
            try:
                rows.append(check(t,base,w,h,level))
                print("PASS",rows[-1],flush=True)
                record(out,rows)
            except Exception:
                t.snap(f'{level}-{w}-failed')
                raise
            finally:
                t.close()
