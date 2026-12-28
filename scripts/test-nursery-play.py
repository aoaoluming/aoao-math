"""Use synthetic guest profiles, never the user's browser or account."""
from pathlib import Path
import json
import subprocess
import sys
from adventure_replay import Replay,game,record,ROOT

facts = json.loads(subprocess.check_output(["node","--input-type=module","-e", """
import { newNursery, flowers } from './src/seed-catalog.js';
console.log(JSON.stringify({garden:newNursery(),flowers}));
"""],cwd=ROOT,encoding="utf-8"))
manifest=json.loads((ROOT/"assets/audio/manifest.json").read_text(encoding="utf8"))
names=facts["flowers"]
def stand(i):return f'[data-slot="{i}"]'
def seed(k):return f'[data-seed="{k}"]'
def tool(k):return f'[data-grow="{k}"]'
entry='[data-act=pet-nursery]'

def position(p,s,offset=(0,0)):
    b=p.locator(s).first.bounding_box()
    return dict(x=b['x']+b['width']*.5+offset[0],y=b['y']+b['height']*.5+offset[1],id=0)

def visible(p):
    assert p.evaluate("""()=>!scrollX&&!scrollY&&!getSelection().toString() &&
      document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1""")
    result=p.evaluate("""()=>{
      const sel=document.querySelector('.nursery-modal')?'.nursery-modal button':'.nursery-base button';
      const boxes=[...document.querySelectorAll(sel)].filter(e=>e.offsetWidth&&e.offsetHeight).map(el=>{
        const r=el.getBoundingClientRect(), cx=r.x+r.width/2,cy=r.y+r.height/2;
        return {w:r.width,h:r.height, key:el.getAttribute('aria-label'),
        ok:r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(cx,cy))}
      });
      return [Math.min(...boxes.map(b=>Math.min(b.w,b.h))),boxes.filter(b=>!b.ok)]
    }""")
    assert result[0]>=43.9 and not result[1],result
    return result[0]

def wait_ui(t):
    t.page.wait_for_timeout(70)
    assert not t.errors,t.errors

class House(Replay):
    def tap(self,selector):
        super().tap(selector)
        wait_ui(self)
    def press(self,part):self.tap(tool(part))
    def enter_room(self):
        self.tap(entry)
        self.waiting('[data-slot="0"]')
    def saved(self):
        return self.state()['pet'].get('nursery')
    def day(self,day,hour=4):
        self.page.clock.set_fixed_time(f"2030-01-{day:02d}T{hour:02d}:00:00Z")
        self.page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        wait_ui(self)
    def again(self):
        self.page.reload()
        self.welcome()
        self.enter_room()
    def setup(self,base,extra=0,empty=False):
        p=self.page
        s=self.state()
        # Write only on an inert same-origin page so an old pagehide cannot
        # overwrite the fixture. No app hooks, rewards or timers in production.
        fixture=base.split('/')[0]+'//'+base.split('/')[2]+'/temporary-fixture'
        p.route(fixture,lambda r:r.fulfill(status=200,content_type="text/html",body="<title>Fixture</title>"))
        p.goto(fixture)
        if extra:
            s['balance']+=extra
            s['ledger'].append(dict(id='test-only',amount=extra,reason='隔离测试',at=s['createdAt']))
        if empty:
            g=json.loads(json.dumps(facts['garden']))
            g.update(pots=[None]*8+[False]*24, album=[],seeds={k:1 for k in self.order})
            s['pet']['nursery']=g
        p.evaluate("""s=>new Promise((resolve,reject)=>{
          const request=indexedDB.open('aoao-math',1);
          request.onsuccess=()=>{
            const db=request.result,tx=db.transaction('save','readwrite');
            tx.objectStore('save').put(s,'main');
            tx.oncomplete=()=>{db.close();resolve()};
            tx.onabort=()=>reject(tx.error)
          }
        })""",s)
        self.day(1)
        p.goto(base)
        self.welcome()
        self.enter_room()
    def send(self,kind,pts):
        self.cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=pts))
    def stroke_to(self,source,target,offset=(0,0),cancel=False,second=False,slow=False,delay=0):
        p=self.page
        a=position(p,source)
        b=position(p,target,offset) if isinstance(target,str) else target
        if not self.cdp:
            p.mouse.move(a['x'],a['y'])
            p.mouse.down()
            p.mouse.move(b['x'],b['y'],steps=20 if slow else 1)
            if delay:p.wait_for_timeout(delay)
            p.mouse.up()
        else:
            self.send('Start',[a])
            extra=[dict(x=52,y=27,id=1)] if second else []
            if extra:self.send('Start',[a]+extra)
            if slow:
                for i in range(1,14):
                    pt={k:a[k]+(b[k]-a[k])*i/14 for k in ('x','y')}
                    pt['id']=0
                    pt['x']+=(-1)**i*3
                    self.send('Move',[pt]+extra)
                    p.wait_for_timeout(21)
            self.send('Move',[b]+extra)
            if delay:p.wait_for_timeout(delay)
            self.send('Cancel' if cancel else 'End',[])
        wait_ui(self)
    def repeat_position(self,selector,n=2):
        point=position(self.page,selector)
        for _ in range(n):
            self.page.touchscreen.tap(point['x'],point['y'])
            self.page.wait_for_timeout(65)
    def abort_write(self):
        self.page.evaluate("""()=>{
          const put=IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put=function(...args){
            IDBObjectStore.prototype.put=put;
            const out=put.apply(this,args);this.transaction.abort();return out;
          };
        }""")

def fill(t,base):
    p=t.page
    # Start with a clean set of owned pots, then buy the rest explicitly.
    choices="lotus sunflower hyacinth tulip bells hearts dandelion gold glory iris daisy hydrangea orchid poppy lavender rose cactus waterlily cosmos lily snapdragon bird wisteria fuchsia daffodil hibiscus pansy dahlia cyclamen peony calla cornflower".split()
    t.order=choices+[k for k in names if k not in choices]
    t.setup(base,100,True)
    assert len(t.order)==48 and len(set(t.order))==48
    t.press("next")
    t.waiting(seed(t.order[5]))
    t.press("prev")
    for i in range(8,32):
        t.tap(stand(i))
        visible(p)
        offer=t.page.locator(tool('buy')).inner_text()
        assert str(2 if i<16 else 4 if i<24 else 6) in offer
        if i==31:t.snap("last-offer")
        t.press("buy")
        assert t.saved()["pots"][i] is None,i
    s=t.state()
    assert len(s['ledger'])==26 and s['balance']==7 and sum(e['amount'] for e in s['ledger'])==7
    assert not p.locator('[data-kind=stand]').count()
    t.snap("empty32")
    for i,k in enumerate(choices):
        if i in [0,8,16,31]:
            t.stroke_to(seed(k),stand(i),offset=(12,11))
        else:
            t.tap(seed(k))
            t.tap(stand(i))
        assert t.saved()['pots'][i]['seed']==k,(i,k)
    t.snap('seeds')
    assert visible(p)>=44
    assert p.locator('[data-bed=pond]').count()==2
    assert p.locator('[data-bed=vine]').count()==2
    assert p.locator('[data-bed=sand]').count()==1
    for day in range(1,6):
        t.day(day)
        t.press("water")
        p.wait_for_timeout(180)
        if day==1:t.snap('splash')
        before=t.saved()
        assert [pot['water'] for pot in before['pots']]==[min(day,names[k]['days']) for k in choices]
        t.press("water")
        assert before==t.saved()
        if day==2:
            t.again()
            assert before==t.saved()
        p.wait_for_timeout(690)
        t.snap('day-'+str(day))
        assert visible(p)>=44
    assert len(t.saved()['album'])==32
    t.day(17)
    assert p.locator('[data-kind=ripe]').count()==32
    t.snap("full")
    for i,k in [(0,"lotus"),(16,"cactus"),(22,"wisteria"),(5,"hearts")]:
        t.tap(stand(i))
        visible(p)
        t.press('touch')
        p.wait_for_timeout(437)
        t.snap(k)
        t.press("close")
    for i,k in enumerate(choices):
        t.tap(stand(i))
        t.press("harvest")
        assert t.saved()['pots'][i] is None
    total=sum(names[k]["yieldCount"] for k in choices)
    assert all(pot is None for pot in t.saved()['pots'])
    assert t.state()['balance']==7+total
    # All 16 other species go through the same real gestures, even when the
    # packets list contracts to the last page.
    for i,k in enumerate(t.order[32:]):
        t.tap(seed(k))
        t.tap(stand(i))
    assert p.locator('[data-seed]').count()==0
    for day in range(17,22):
        t.day(day); t.press("water")
    assert set(t.saved()['album'])==set(names)
    t.press("album")
    for page in range(4):
        assert p.locator('[data-grown=true][data-specimen]').count()==12
        visible(p)
        t.snap('book'+str(page))
        for k in list(names)[12*page:12*(page+1)]:
            t.tap(f'[data-specimen="{k}"]')
            assert p.locator('.grow-look h2').inner_text()==names[k]['name']
            assert p.locator(tool('harvest')).count()==0
            assert p.evaluate("a=>__clips.slice(-2).includes(a[0])||__clips.slice(-2).includes(a[1])",
                [manifest["这是"+names[k]['name']+"。"],"这是"+names[k]['name']+"。"]),k
            t.press("book-back")
        if page<3:t.press("album-next")
    t.press("close")
    t.press("home")
    t.enter_room()
    s=t.state()
    assert not s["runs"] and not s["completed"]
    assert not any(e['type'] in ('attempt','hint') for e in s["events"])
    assert sum(e['amount'] for e in s['ledger'])==s['balance']
    return dict(full=32,flowerNames=48,spent=96,earned=total,ledger=len(s['ledger']),days=21)


def safety(t,base):
    p=t.page
    t.setup(base,30)
    before=t.state()
    assert not t.saved()
    # Chasing a moving click, pressing an occupied pot, missing the wooden
    # bench, lifting a second finger and cancelling must all be free.
    t.stroke_to(seed("lotus"),stand(0),delay=390)
    assert not t.saved()
    t.stroke_to(seed('lotus'),dict(x=590,y=321,id=0),slow=True)
    assert not t.saved()
    if t.cdp:
        t.stroke_to(seed('lotus'),stand(1),cancel=True,second=True)
        assert not t.saved()
        p.locator('.nursery').evaluate("""el=>el.addEventListener('gotpointercapture',
            e=>el.releasePointerCapture(e.pointerId),{once:true})""")
        t.stroke_to(seed('lotus'),stand(1),slow=True)
        assert not t.saved()
        for hide in ("pagehide","visibilitychange"):
            t.send("Start",[position(p,seed("lotus"))])
            t.send("Move",[position(p,stand(1))])
            t.waiting(".growth-ghost")
            if hide=="pagehide":p.evaluate("window.dispatchEvent(new Event('pagehide'))")
            else:p.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});
               document.dispatchEvent(new Event('visibilitychange'))}""")
            t.send("End",[])
            if hide=="pagehide":p.evaluate("window.dispatchEvent(new Event('pageshow'))")
            else:p.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
            wait_ui(t)
            assert not t.saved() and not p.locator(".growth-ghost").count()
    # Let the packet overlap the top edge while the tip is still outside it.
    h=p.locator(stand(1)).bounding_box()['height']
    t.stroke_to(seed("lotus"),stand(1),offset=(12,-h/2-9),slow=True,second=bool(t.cdp),delay=510)
    assert t.saved()['pots'][1]['seed']=='lotus'
    t.press('undo')
    assert t.saved()['seeds']['lotus']==1 and t.saved()['pots'][1] is None
    t.stroke_to(seed("lotus"),stand(1))
    t.again()
    t.stroke_to(stand(1),".seed-tray")
    assert t.saved()['seeds']['lotus']==1
    t.stroke_to(seed("lotus"),stand(1))
    t.stroke_to(stand(1),stand(31),offset=(-27,24),slow=True)
    assert t.saved()['pots'][31]['seed']=='lotus' and t.saved()['pots'][1] is False
    t.press('undo')
    assert t.saved()['pots'][31] is False
    t.stroke_to(stand(1),stand(0))
    assert t.saved()['pots'][0]['seed']=='lotus' and t.saved()['pots'][1]['seed']=='sunflower'
    t.press("undo")
    t.tap(stand(1))
    assert t.saved()['pots'][1]['water']==1
    t.stroke_to(stand(1),".seed-tray")
    assert t.saved()['seeds']['lotus']==0
    t.repeat_position(tool('water'),5)
    s=t.saved()
    assert s['pots'][1]['water']==1 and s['pots'][5]['water']==2
    assert t.state()['balance']==before['balance']
    t.again()
    assert t.saved()==s
    t.tap(stand(1));t.waiting(".grow-look");t.snap("rest")
    assert not p.locator(tool("harvest")).count()
    t.press("close")
    # Beijing midnight is 16:00 UTC. A jump of five days only permits one
    # more drink. A forced rollback cannot give a second drink.
    t.day(1,15);t.press("water");assert t.saved()==s
    t.day(1,16);t.press("water");assert t.saved()['pots'][1]['water']==2
    t.day(7);t.press("water");assert t.saved()['pots'][1]['water']==3
    t.day(6);t.press("water");assert t.saved()['pots'][1]['water']==3
    t.day(8);t.press("water");t.day(9);t.press("water")
    assert t.saved()['pots'][1]['water']==5
    t.snap("mature")
    # Confirm and cancel positions are separate from the pressed stand.
    pricebefore=t.state()['balance']
    for i in [8,28,31,24,26]:
        t.repeat_position(stand(i))
        assert t.state()['balance']==pricebefore and t.saved()['pots'][i] is False
        if p.locator('.grow-shop').count():t.press("no")
    t.tap(stand(28));t.snap("opposite")
    if t.cdp:
        t.stroke_to(tool('buy'),tool('no'),slow=True)
        assert t.state()['balance']==pricebefore
        t.stroke_to(tool('buy'),tool('no'),cancel=True)
        assert t.state()['balance']==pricebefore
    t.repeat_position(tool('buy'))
    assert t.state()['balance']==pricebefore-2
    if p.locator('.nursery-modal').count():t.press('close')
    assert t.saved()['pots'][28] is None
    t.stroke_to(stand(1),stand(28))
    t.repeat_position(stand(28))
    assert t.saved()['pots'][28]['water']==5 and t.state()['balance']==pricebefore-2
    if not p.locator('.nursery-modal').count():t.tap(stand(28))
    t.snap("lotus")
    t.repeat_position(tool('harvest'))
    if p.locator('.nursery-modal').count():t.press('close')
    assert t.state()['balance']==pricebefore+1
    assert t.saved()['pots'][28] is None
    t.again()
    assert t.saved()['pots'][28] is None
    t.stroke_to(seed('gold'),stand(28),delay=500)
    t.press("water")
    assert t.saved()['pots'][28]['water']==1
    # Long press, native image dragging and copy menu protections.
    t.stroke_to(stand(2),stand(2),delay=770)
    if p.locator(".nursery-modal").count():t.press("close")
    for selector in [".nursery h1", ".nursery-line",".pot-picture","[data-grow=water]"]:
        assert p.locator(selector).first.evaluate("""e=>['contextmenu','selectstart','dragstart'].every(
           type=>!e.dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))""")
    p.keyboard.press('Control+a')
    wait_ui(t)
    assert not p.evaluate("()=>getSelection().toString() || scrollX || scrollY")
    st=t.state()
    assert len(st['ledger'])==len(before['ledger'])+2
    assert not st['runs'] and not [e for e in st['events'] if e["type"] in ("attempt","hint")]
    assert sum(e['amount'] for e in st['ledger'])==st['balance']
    t.press("home")
    t.tap('[data-act=pet-garden]')
    t.waiting('.dew-board')
    t.tap('[data-dew=wish]')
    t.tap('[data-dew=home]')
    t.waiting('.adventure')
    assert t.saved()==st['pet']['nursery']
    return dict(multi=bool(t.cdp),cancel=bool(t.cdp),capture=bool(t.cdp),edge=9,
        pause=bool(t.cdp),holds=True,swapped=True,disjoint=True,midnight=True,
        rollback=True,skipped=True,harvest=3,pot=-2,dew=True)


def failures(t,base):
    p=t.page
    t.setup(base,16)
    for key in ("buy","harvest","sow","water"):
        if key=="buy":t.tap(stand(8))
        if key=="harvest":t.tap(stand(0))
        if key=="sow":t.tap(seed("gold"))
        before=t.state()
        t.abort_write()
        if key=="sow":t.tap(stand(1))
        else:t.press(key)
        t.waiting(".saving-error")
        t.snap("failed-"+key)
        p.evaluate("window.dispatchEvent(new Event('pagehide'))")
        p.evaluate("window.dispatchEvent(new Event('pageshow'))")
        assert t.state()==before,key
        assert p.locator('#emergency').is_visible()
        with p.expect_download() as dl:
            t.tap('#emergency')
        backup=json.loads(Path(dl.value.path()).read_text("utf8"))
        assert backup['balance']==before["balance"] and backup["ledger"]==before["ledger"]
        assert backup['pet']==before["pet"]
        t.again()
        assert t.state()['balance']==before["balance"]
        assert t.state()['ledger']==before["ledger"]
        assert t.saved()==before["pet"].get("nursery")
    return dict(buy=True,harvest=True,plant=True,water=True,backup=True)

def audio(t,base):
    p=t.page
    t.enter_room()
    def heard(line):
        p.wait_for_function("a=>__clips.includes(a[0])||__clips.includes(a[1])",arg=[line,manifest[line]])
    heard("把种子袋拖进空花盆吧！")
    t.tap(seed("lotus"))
    heard("这是荷花。")
    t.tap(stand(1))
    heard("小水盆里有荷叶啦！点水壶浇水吧。")
    t.press("water")
    heard("花开啦！点开看看吧。")
    t.tap(stand(5))
    heard("这是蒲公英。")
    heard("点小篮子收胡萝卜。")
    heard("想留着，就点叉叉。")
    t.press("touch")
    t.press("close")
    t.press("listen")
    t.press("home")
    t.tap('[data-act=mute]')
    n=p.evaluate("__clips.length")
    t.enter_room()
    t.press("water")
    t.press("album")
    t.tap('[data-specimen=gold]')
    t.tap(".grow-look [data-grow=listen]")
    t.press("touch")
    p.wait_for_timeout(450)
    assert n==p.evaluate("__clips.length")
    return dict(files=n,muted=True,local=True,compound=True)


if __name__=="__main__":
    out=Path(sys.argv[1])
    method=sys.argv[2]
    engine=sys.argv[3] if len(sys.argv)>3 else 'chromium'
    rows=[]
    with game(engine,sys.argv[4] if len(sys.argv)>4 else "") as (browser,base):
        names_of_tests=method.split(',')
        for name in names_of_tests:
            t=House(browser,base,out/name,1180,820)
            t.page.set_default_timeout(7000)
            try:
                tests = dict(fill=fill,safety=safety,failures=failures,audio=audio)
                result=tests[name](t,base)
                rows.append(dict(method=name,engine=engine,**result))
                record(out,rows)
                print("PASS",rows[-1],flush=True)
            except Exception:
                t.snap("failure")
                print("ERROR",t.errors,flush=True)
                raise
            finally:t.close()
