"""Touch, correction, partial motion, reset and payment on a full set of six objects."""
from trip_replay import Trip, load_scene
from adventure_replay import game, record
import sys


def play(t,base,level,w,h):
    load_scene(t,base,level)
    p=t.page
    q=t.run()["questions"][2]
    def draft():
        return t.run()["adventure"]["parcel"]
    def attempts():
        return [e for e in t.state()['events'] if e['type']=='attempt']
    def places():
        return draft()['places']
    def undo():
        t.tap('[data-yard-undo]')
        p.wait_for_timeout(140)

    assert q["total"]==6 and q["answer"]==[3,3]
    kind=q["type"]
    name=f"{kind}-{w}"
    t.snap(name+'-ready')
    bounds=p.locator('[data-yard]').evaluate_all("""els=>els.map(e=>{
       const r=e.getBoundingClientRect();return [r.width,r.height,r.left,r.right,r.top,r.bottom]})""")
    assert all(a>=44 and b>=44 and l>=0 and r<=w+1 and top>=0 and z<=h+1 for a,b,l,r,top,z in bounds),bounds
    assert p.evaluate("""()=>[...document.querySelectorAll('button')].filter(el=>el.offsetWidth>0).every(el=>{
      const b=el.getBoundingClientRect();return b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1})""")
    if kind=="train":
        if t.cdp:
            t.drag('wagon',(613,265),0,cancel=True,extra=True)
        assert draft()['operations']==0
        t.drag('wagon',(613,266),0)
        assert places()==[0,0,0,0,1,1]
        t.snap(name+'-placed')
        t.drag('divider',(282,393))
        assert places()==[0,1,1,1,1,1]
        undo()
        assert places()==[0,0,0,0,1,1]
        undo()
    elif kind=="dew":
        x,y=t.yard('pump',0)
        t.stroke('#yard',[(x,y),(x+155,y),(x,y)])
        assert draft()['operations']==0
        t.drag("droplet",(270,290),0)
        assert places()[0]==0
        t.drag("droplet",(724,387),0)
        assert places()[0]==1
        t.drag("droplet",(400,184),0)
        assert places()==[-1]*6
        for _ in range(6):t.drag('pump',None,0)
        assert places()==[0]*6
        t.snap(name+'-placed')
        for i in range(6):
            t.drag('droplet',None,i)
        assert draft()['operations']==9
        t.drag('backDrop',None,0)
        assert places()==[0,0,0,0,0,-1]
        for _ in range(7):undo()
    else:
        for i in range(6):
            x,y=t.yard('letter',i)
            t.drag('letter',(x-83,y+8),i)
        assert places()==[0]*6
        t.snap(name+'-placed')
        t.drag('letter',(725,362),1)
        assert places()==[0,1,0,0,0,0]
        t.drag('letter',(485,185),1)
        assert places()==[0,-1,0,0,0,0]
        for _ in range(8):undo()
    assert not attempts()
    assert places()==[-1]*6
    t.last(name,True,abort_payment=w==1024)
    assert t.state()['balance']==7
    assert len(attempts())==1 and attempts()[0]['correct'] and not attempts()[0]['hintLevel']
    return dict(id=level,size=[w,h],type=kind,undo=True,corrected=True,minTarget=round(min(min(a[:2]) for a in bounds),2),
                earned=4,independent=True,midActionResume=True,abortedPayment=w==1024)


out=sys.argv[1]
results=[]
engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
with game(engine) as (browser,base):
    for w,h in [(1024,650),(1180,820),(1366,1024)]:
        for level in [172,173,174]:
            t=Trip(browser,base,out,w,h)
            try:
                result=play(t,base,level,w,h)
                results.append(result)
                print('PASS',result,flush=True)
                record(out,results)
            except Exception:
                print(t.errors,flush=True)
                t.snap(str(level)+'-failed')
                raise
            finally:t.close()
