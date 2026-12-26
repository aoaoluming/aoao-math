"""Solve all ten flower wishes from a blank guest by driving the real leaves."""
from pathlib import Path
import sys,time
from adventure_replay import game,Replay,record

# Bits 0..2 choose initial slopes, bits 3..5 turn the three springs on.
# The outer-heavy wishes need a deliberate change of direction.
programs=[60,62,44,30,56,28,40,58,36,21]
expected=[[2,2,2],[1,3,2],[3,1,2],[1,2,3],[2,3,1],[2,1,3],[3,2,1],[1,4,1],[4,1,1],[1,1,4]]
svg=".dew-board"
cloud=(598,73)

def campaign(t,out):
    p=t.page
    p.set_default_timeout(9000)
    def data():return t.state()['pet']['dewGarden']
    def wish():return data()['wish']
    def enter():
        t.tap('[data-act=pet-garden]');t.waiting(svg)
    def move(*points,**kw):t.stroke(svg,points,**kw)
    def idle():
        p.locator(svg+'[data-raining=false]').wait_for(timeout=25000)
        t.await_save(lambda:not wish()['drop'])
    def configure(mask):
        for i,(cx,y) in enumerate([(600,193),(398,337),(802,337)]):
            side=1 if mask&(1<<i) else -1
            if wish()['side'][i]!=side:
                dx=195 if i==0 else 149
                move((cx+dx*side,y-36),(cx+dx*side+2,y+54))
            if wish()['spring'][i]!=bool(mask&(8<<i)):
                move((cx+20,y+52))
            assert wish()['side'][i]==side and wish()['spring'][i]==bool(mask&(8<<i)),(i,mask,wish())
    before=t.state()
    enter()
    move((1040,152));t.waiting('.dew-book')
    assert p.locator('[data-flower]:disabled').count()==10
    t.tap('[data-flower=close]')
    t.tap('[data-dew=wish]')
    results=[]
    for i,mask in enumerate(programs):
        assert wish()['goal']==i and wish()['water']==[0]*3
        target=p.locator('[data-dew-pot]').evaluate_all('es=>es.map(e=>+e.dataset.want)')
        assert target==expected[i]
        face = p.locator('[data-dew-album] [data-cover]')
        assert face.get_attribute("data-cover")==str(i)
        assert face.get_attribute("data-grown")=="false"
        configure(mask)
        start=time.monotonic()
        if i in (0,2,5):
            # Hold until full, without a sixth or seventh press on the page.
            point=p.evaluate("""([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector('.dew-board').getScreenCTM());return {x:p.x,y:p.y,id:0}}""",cloud)
            t.cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[point]))
            p.locator(svg+'[data-raining=true]').wait_for()
            idle()
            t.cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        elif i>=8:
            # First four to one side. Change just the top leaf, then
            # alternate the last two. Do not splice or edit saved progress.
            for _ in range(4):move(cloud)
            idle()
            assert wish()['water']==([4,0,0] if i==8 else [0,0,4]),wish()
            move((798 if i==8 else 402,149))
            for _ in range(2):move(cloud)
        else:
            for _ in range(6):move(cloud)
        idle()
        took=round(time.monotonic()-start,1)
        assert wish()['water']==target,(i,wish())
        assert data()['flowers']==(1<<(i+1))-1
        assert face.get_attribute("data-grown")=="true"
        assert data()['pick']==(0 if i<4 else 3)
        assert p.locator('[data-dew=next]').is_visible()
        assert p.locator(f'[data-harvest="{i}"]').count()==1
        if i in (0,3,9):
            p.wait_for_timeout(310)
            t.snap('bloom-'+str(i))
            move((1040,150))
            t.waiting('.dew-book')
            assert p.locator('[data-flower]:disabled').count()==9-i
            t.snap('flowers-'+str(i))
            t.tap('[data-flower="'+str(i)+'"]')
            t.await_save(lambda:data()['pick']==i)
            p.reload();t.welcome();enter()
            assert data()['pick']==i and wish()['water']==target
        results.append(dict(goal=i,water=target,held=i in (0,2,5),midwayChange=i>=8,
                            seconds=took,collection=data()['flowers']))
        record(out,results)
        print('PASS',results[-1],flush=True)
        t.tap('[data-dew=next]')
        t.await_save(lambda:wish()['goal']==(i+1)%10)
    assert data()['pick']==9 and data()['flowers']==1023
    assert data()['free']['water']==[0]*3
    t.tap('[data-dew=home]');t.waiting('.adventure')
    p.wait_for_timeout(480);t.snap('home-complete')
    assert p.locator('.home-flower').is_visible()
    after=t.state()
    for field in ['balance','ledger','runs','completed']:
        assert before[field]==after[field]
    assert not [e for e in after['events'] if e.get('type') in ('attempt','hint')]
    print('PASS cycle, keepsake, no rewards or attempts',flush=True)

if __name__=="__main__":
    out=Path(sys.argv[1])
    with game(path=sys.argv[2] if len(sys.argv)>2 else "") as (b,url):
        t=Replay(b,url,out)
        try:campaign(t,out)
        except Exception:
            t.snap('failed');print(t.errors);raise
        finally:t.close()
