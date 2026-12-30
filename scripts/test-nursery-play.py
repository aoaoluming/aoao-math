"""Use synthetic guest profiles, never the user's browser or account."""
from pathlib import Path
import json
import subprocess
import sys
from adventure_replay import Replay,game,record,ROOT

facts = json.loads(subprocess.check_output(["node","--input-type=module","-e", """
import { newNursery, flowers, wishSeeds, numberSeeds } from './src/seed-catalog.js';
import { nameOf, words, fireflyCounts } from './src/nursery-lines.js';
console.log(JSON.stringify({garden:newNursery(),flowers,wishSeeds,numberSeeds,nameOf,words,fireflyCounts}));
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
    def show_seed(self,key):
        if self.page.locator(seed(key)).count():return
        while self.page.locator(tool("prev")).is_enabled() and self.page.locator(tool("prev")).is_visible():
            self.press("prev")
        for _ in range(len(names)):
            if self.page.locator(seed(key)).count():return
            if not self.page.locator(tool("next")).is_enabled():break
            self.press('next')
        raise AssertionError("Seed packet not found: "+key)
    def setup(self,base,extra=0,empty=False,legacy=False):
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
        if legacy:
            g=json.loads(json.dumps(facts['garden']))
            for key in facts["numberSeeds"]:del g["seeds"][key]
            if legacy==1:
                for key in facts["wishSeeds"]:del g["seeds"][key]
            g.update(version=int(legacy),day="2029-12-31",drops=2,misses=1)
            g['seeds']['lotus']=3
            g['seeds']['glory']=0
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


def wishes(t,base):
    p=t.page
    ids=facts['wishSeeds']
    assert len(ids)==12
    t.enter_room()
    assert t.saved() is None
    for n in range(2):
        keys=p.locator('[data-seed]').evaluate_all("bs=>bs.map(b=>b.dataset.seed)")
        assert keys==ids[6*n:6*n+6],keys
        visible(p)
        t.snap('packets-'+str(n))
        t.press('next')
    t.press('album')
    assert p.locator('.wish-page [data-specimen]').count()==12
    visible(p)
    t.snap('wish-page')
    tested=[]
    for key in ids:
        t.tap(f'[data-specimen="{key}"]')
        assert not p.locator(tool('harvest')).count()
        visible(p)
        assert p.locator(".grow-look h2").inner_text()==names[key]["name"]
        assert p.evaluate("s=>__clips.includes(s[0])||__clips.includes(s[1])",
            [manifest["这是"+names[key]["name"]+"。"],"这是"+names[key]["name"]+"。"]),key
        b=p.locator(tool('touch'))
        if key=='bubbles':
            for i in [0,1,2]:
                a=position(p,f'[data-orb="{i}"] circle')
                p.touchscreen.tap(a["x"],a["y"])
                wait_ui(t)
                assert b.get_attribute("data-popped")==str(i)
            t.snap('popped')
            p.wait_for_timeout(910)
            assert p.locator(".wish-bubble").evaluate_all("els=>els.every(e=>getComputedStyle(e).opacity==='1')")
        elif key=='icecream':
            tones=[]
            for n in range(1,8):
                t.press('touch')
                assert b.get_attribute('data-candies')==str(min(5,n))
                assert p.locator('.wish-candy').evaluate_all("els=>els.filter(e=>getComputedStyle(e).opacity==='1').length")==min(5,n)
                tones.append(b.get_attribute("data-flavor"))
                if n in (1,5):
                    p.wait_for_timeout(510)
                    t.snap('candies-'+str(n))
            assert len(set(tones))==5
        else:
            t.press('touch')
            if key=='umbrella':
                assert b.get_attribute('data-folded')=='true'
                p.wait_for_timeout(405)
                t.snap("folded")
                t.press('touch')
                assert b.get_attribute('data-folded')=='false'
                assert p.locator('.wish-drip').count()==2
            if key=='umbrella':
                p.wait_for_function("""()=>[...document.querySelectorAll('.wish-drip')].filter(
                    e=>+getComputedStyle(e).opacity>.35).length===2""")
            elif key=='lantern':
                p.wait_for_function("()=>+getComputedStyle(document.querySelector('.wish-light')).opacity>.6")
            else:
                p.wait_for_timeout({'rainbow':490,'moon':370,'pinwheel':305,'boat':300}.get(key,290))
            if key=='pinwheel':
                assert p.locator('.wish-rotor').evaluate("e=>getComputedStyle(e).transform!=='none'")
        t.snap(key)
        t.press('book-back')
        tested.append(key)
    t.press('close')
    assert t.saved() is None
    t.press('home')
    assert len(t.state()['ledger'])==1
    t.setup(base,50,legacy=True)
    old=t.saved()
    assert old['version']==1 and not any(k in old['seeds'] for k in ids)
    t.press('album')
    t.tap('[data-specimen="rainbow"]')
    t.press("touch")
    t.press("book-back")
    t.press("close")
    assert t.saved()==old
    if t.cdp:
        t.stroke_to(seed('rainbow'),stand(1),second=True,cancel=True)
        assert t.saved()==old
    t.stroke_to(seed('rainbow'),stand(1),offset=(13,8),slow=True)
    g=t.saved()
    assert g['version']==3 and g['seeds']['rainbow']==0
    assert g['seeds']['lotus']==3 and g['seeds']['glory']==0
    assert all(g[k]==old[k] for k in ('day','drops','misses','pool','album'))
    t.press("undo")
    t.again()
    assert all(t.saved()['seeds'][k]==1 for k in ids)
    for old_pos in (0,2,5):
        assert t.saved()['pots'][old_pos]==old['pots'][old_pos]
    positions=[1,3,4,6,7]+list(range(8,15))
    for i in positions[5:]:
        t.tap(stand(i))
        t.press('buy')
    for i,(pos,k) in enumerate(zip(positions,ids)):
        if i%2:t.stroke_to(seed(k),stand(pos),offset=(-13,14))
        else:
            t.tap(seed(k))
            t.tap(stand(pos))
        assert t.saved()['pots'][pos]['seed']==k
    assert t.saved()['pots'][2]==old['pots'][2]
    p.wait_for_timeout(420)
    t.snap('just-planted')
    for day in range(1,6):
        t.day(day)
        t.press('water')
        state=t.saved()
        assert [state['pots'][i]['water'] for i in positions]==[min(names[k]['days'],day) for k in ids]
        t.press('water')
        assert state==t.saved()
        if day in (1,3,5):
            t.again()
            assert t.saved()==state
        p.wait_for_timeout(795)
        t.snap(f'day-{day}')
    assert all(k in t.saved()['album'] for k in ids)
    t.press('album')
    assert p.locator('.wish-page [data-grown=true]').count()==12
    t.snap("all-twelve")
    t.press('close')
    before=t.state()
    for i,(pos,k) in enumerate(zip(positions,ids)):
        t.tap(stand(pos))
        assert p.locator(tool("harvest")).is_visible()
        t.press("touch")
        if k in ("moon","rainbow","banana","icecream"):
            p.wait_for_timeout(405)
            t.snap("ripe-"+k)
        t.press('close')
        assert t.saved()['pots'][pos] is not None
    assert t.state()['ledger']==before['ledger']
    assert t.state()['balance']==before['balance']
    for pos,k in zip(positions,ids):
        t.tap(stand(pos))
        t.press("harvest")
        assert t.saved()['pots'][pos] is None
        receipt=t.state()['ledger'][-1]
        assert receipt["seed"]==k and receipt["amount"]==names[k]['yieldCount']
    t.again()
    after=t.state()
    assert after['balance']-before['balance']==24 and len(after['ledger'])==len(before['ledger'])+12
    assert sum(item['amount'] for item in after['ledger'])==after['balance']
    assert all(after['pet']['nursery']['seeds'][k]==0 for k in ids)
    assert not after['runs'] and not any(e['type'] in ('attempt','hint') for e in after['events'])
    return dict(preview=tested,legacyGiftOnce=True,inventoryKept=True,days=5,allHarvested=12,carrots=24,noAttempts=True)

def rapid(t,base):
    """Replay quick taps on the new toys without touching a harvest control."""
    p=t.page
    t.enter_room()
    t.press("album")
    def focus(k):
        t.tap(f'[data-specimen="{k}"]')
        visible(p)
        return p.locator(tool("touch"))
    panel=focus('bubbles')
    centers=[position(p,f'[data-orb="{i}"] circle') for i in range(3)]
    center=centers[0]
    radius=p.locator('[data-orb="0"] circle').bounding_box()["width"]/2
    # The small orb is closer by centre, but it sits behind the large one.
    p.touchscreen.tap(center['x']+radius*.85,center['y'])
    wait_ui(t)
    assert panel.get_attribute("data-popped")=="0"
    for a in centers[1:]:
        p.touchscreen.tap(a['x'],a['y'])
        wait_ui(t)
    assert panel.get_attribute("data-popped")=="2"
    p.wait_for_timeout(1100)
    assert p.locator('.wish-bubble').evaluate_all("els=>els.every(e=>getComputedStyle(e).opacity==='1')")
    t.press("book-back")
    panel=focus("umbrella")
    t.repeat_position(tool("touch"),7)
    assert panel.get_attribute('data-folded')=='true'
    t.press("touch")
    assert panel.get_attribute('data-folded')=='false'
    t.press("book-back")
    panel=focus("pinwheel")
    p.evaluate("""()=>{
      const rotor=document.querySelector('.wish-rotor')
      window.spin={samples:[],maxActive:0,stop:false}
      function track(){
        const m=getComputedStyle(rotor).transform
        const x=m==='none'?new DOMMatrix():new DOMMatrix(m)
        spin.samples.push([performance.now(),Math.atan2(x.b,x.a)*180/Math.PI])
        spin.maxActive=Math.max(spin.maxActive,rotor.getAnimations().length)
        if(!spin.stop)requestAnimationFrame(track)
      }
      track()
    }""")
    pos=position(p,tool("touch"))
    for _ in range(40):
        p.touchscreen.tap(pos['x'],pos['y'])
        p.wait_for_timeout(225)
    p.wait_for_timeout(2560)
    track=p.evaluate("()=>{spin.stop=true;return spin}")
    angles=track["samples"]
    assert track['maxActive']==1 and len(angles)>35
    assert max(abs(a[1]) for a in angles[-6:])-min(abs(a[1]) for a in angles[-6:])<.1
    # Count motion even through the -180 to +180 wrapping point.
    total=sum((b[1]-a[1]+180)%360-180 for a,b in zip(angles,angles[1:]))
    assert total>600 and total/(angles[-1][0]-angles[0][0]) < .55
    t.press("book-back")
    panel=focus('icecream')
    colors=set()
    for i in range(5):
        t.press("touch")
        colors.add(panel.evaluate("el=>getComputedStyle(el.querySelector('.wish-scoop path')).fill"))
    assert len(colors)==5,colors
    t.repeat_position(tool('touch'),7)
    assert panel.get_attribute('data-candies')=='5'
    t.press("book-back")
    p.wait_for_timeout(460)
    assert not p.locator('.grow-look').count()
    panel=focus("icecream")
    assert panel.get_attribute('data-candies') is None
    t.press("book-back")
    p.emulate_media(reduced_motion="reduce")
    panel=focus("pinwheel")
    t.press("touch")
    assert not p.locator('.wish-rotor').evaluate("e=>e.getAnimations().length")
    t.press("book-back")
    t.press("close")
    assert t.saved() is None and t.state()["balance"]==3 and len(t.state()['ledger'])==1
    return dict(bubbles=3,frontWins=True,umbrellaTaps=8,pinwheelTaps=40,
      simultaneous=track['maxActive'],revolutions=round(total/360,2),stopped=True,flavors=len(colors),maxCandies=5,reduced=True)

def fill(t,base):
    p=t.page
    # Start with a clean set of owned pots, then buy the rest explicitly.
    choices="lotus sunflower hyacinth tulip bells hearts dandelion gold glory iris daisy hydrangea orchid poppy lavender rose cactus waterlily cosmos lily snapdragon bird wisteria fuchsia daffodil hibiscus pansy dahlia cyclamen peony calla cornflower".split()
    t.order=choices+[k for k in names if k not in choices]
    t.setup(base,100,True)
    assert len(t.order)==73 and len(set(t.order))==73
    t.press("next")
    t.waiting(seed('bubbles'))
    t.press("next")
    t.waiting(seed(t.order[0]))
    t.press("prev")
    t.press("prev")
    t.show_seed(t.order[0])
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
    # The remaining species go through the same real gestures, even when the
    # packets list contracts to the last page.
    for start,day0 in [(32,17),(64,22)]:
        for i,k in enumerate(t.order[start:start+32]):
            t.show_seed(k)
            t.tap(seed(k))
            t.tap(stand(i))
        for day in range(day0,day0+5):
            t.day(day); t.press("water")
        p.wait_for_timeout(720)
        t.snap("second-crop" if start==32 else "third-crop")
        if start==32:
            for i in range(len(t.order)-64):
                t.tap(stand(i))
                t.press('harvest')
                total+=names[t.order[32+i]]['yieldCount']
    assert p.locator('[data-seed]').count()==0
    assert set(t.saved()['album'])==set(names)
    t.press("album")
    for page in range(6):
        items=facts['numberSeeds'] if page==5 else list(names)[12*page:12*(page+1)]
        assert p.locator('[data-grown=true][data-specimen]').count()==len(items)
        visible(p)
        t.snap('book'+str(page))
        for k in items:
            t.tap(f'[data-specimen="{k}"]')
            assert p.locator('.grow-look h2').inner_text()==names[k]['name']
            assert p.locator(tool('harvest')).count()==0
            assert p.evaluate("a=>__clips.slice(-2).includes(a[0])||__clips.slice(-2).includes(a[1])",
                [manifest[facts["nameOf"][k]],facts["nameOf"][k]]),k
            t.press("book-back")
        if page<5:t.press("album-next")
    t.press("close")
    t.press("home")
    t.enter_room()
    s=t.state()
    assert not s["runs"] and not s["completed"]
    assert not any(e['type'] in ('attempt','hint') for e in s["events"])
    assert sum(e['amount'] for e in s['ledger'])==s['balance']
    assert s['balance']==7+total
    return dict(full=32,flowerNames=len(names),spent=96,earned=total,ledger=len(s['ledger']),days=26)


def safety(t,base):
    p=t.page
    t.setup(base,30)
    t.show_seed('lotus')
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
    t.show_seed('gold')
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
        if key=="sow":
            t.show_seed("gold")
            t.tap(seed("gold"))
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

def flavor_audio(t,base):
    """Check the actual local clips played after rapid taps, dismissal and leaving."""
    p=t.page
    flavors=['草莓味。','香草味。','芒果味。','薄荷味。','巧克力味。']
    def played():
        return [i for file in p.evaluate("__clips") for i,line in enumerate(flavors)
                if file in (line,manifest[line])]
    def open_cone():
        t.tap('[data-specimen=icecream]')
        return position(p,tool('touch'))
    def press_at(pos):
        p.touchscreen.tap(pos['x'],pos['y'])
    t.enter_room()
    t.press('album')
    cone=open_cone()
    for _ in range(4):press_at(cone)
    assert p.locator('.grow-instruction').inner_text()==flavors[4]
    p.wait_for_function("a=>a.some(x=>__clips.includes(x))",arg=[flavors[4],manifest[flavors[4]]])
    assert played()==[4],played()
    press_at(cone)
    p.wait_for_function("a=>a.some(x=>__clips.includes(x))",arg=[flavors[0],manifest[flavors[0]]])
    assert played()==[4,0],played()
    back=position(p,tool('book-back'))
    press_at(cone)
    press_at(back)
    p.wait_for_timeout(550)
    assert not p.locator('.grow-look').count() and played()==[4,0]
    cone=open_cone()
    press_at(cone)
    p.evaluate("window.dispatchEvent(new Event('pagehide'))")
    p.wait_for_timeout(550)
    p.evaluate("window.dispatchEvent(new Event('pageshow'))")
    assert played()==[4,0],played()
    t.press('book-back')
    t.press('close')
    assert t.saved() is None and not t.errors
    return dict(lastOnly=True,wrap=True,dismiss=True,pagehide=True,clips=played())


def audio(t,base):
    p=t.page
    t.enter_room()
    def heard(line):
        p.wait_for_function("a=>__clips.includes(a[0])||__clips.includes(a[1])",arg=[line,manifest[line]])
    heard("把种子袋拖进空花盆吧！")
    t.show_seed('lotus')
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
    t.press("album-next")
    t.tap('[data-specimen=gold]')
    t.tap(".grow-look [data-grow=listen]")
    t.press("touch")
    p.wait_for_timeout(450)
    assert n==p.evaluate("__clips.length")
    return dict(files=n,muted=True,local=True,compound=True)


def numbers(t,base):
    p=t.page
    t.enter_room()
    t.snap("room")
    visible(p)
    t.press("numbers")
    assert p.locator(".number-page [data-specimen]").count()==13
    t.snap("numbers")
    visible(p)
    cases=[]
    for k in facts["numberSeeds"]:
        n=names[k]["number"]
        t.tap(f'[data-specimen="{k}"]')
        assert p.locator('.grow-look h2').inner_text()==names[k]['name']
        visible(p)
        assert p.locator(tool('harvest')).count()==0
        assert p.locator(tool('choose')).count()==1
        name=facts["nameOf"][k]
        assert p.evaluate("a=>a.some(x=>__clips.slice(-2).includes(x))",[name,manifest[name]]),name
        pond=p.locator(tool('pond'))
        assert pond.locator(".glow-bug").count()==n
        assert pond.locator(".missing-fly").count()==int(n==99)
        if n in (0,5,20,99,100):t.snap(f"pond-{n}")
        t.press("touch")
        assert int(pond.get_attribute("data-count"))==(10 if n>=20 else int(n!=0))
        if n:
            t.press('lull')
            assert pond.get_attribute('data-count')=='0'
            units=pond.locator('[data-flies]')
            for i in reversed(range(units.count())):
                units.nth(i).tap()
                wait_ui(t)
                if n==99 and i==9:assert pond.get_attribute('data-count')=='9'
                if n==5 and i==3:
                    p.wait_for_timeout(340)
                    t.snap("two-lit")
            assert int(pond.get_attribute('data-count'))==n,n
            assert pond.locator('[data-lit=true] .glow-bug').count()==n
            t.press('touch')
            assert int(pond.get_attribute('data-count'))==n,n
        p.wait_for_timeout(525)
        line=facts["fireflyCounts"][str(n)] if n else facts['words']['zero']
        assert p.evaluate("a=>a.includes(__clips.at(-1))",[line,manifest[line]]),(n,p.evaluate("__clips.slice(-4)"))
        if n in (0,1,5,8,20,99,100):t.snap(f"lit-{n}")
        if n in (99,100):
            t.press("compare")
            assert int(pond.get_attribute("data-count"))==199-n
            assert p.locator('.grow-instruction').inner_text()==facts["words"]["another"]
            t.press("compare")
            assert int(pond.get_attribute("data-count"))==n
        cases.append(n)
        t.press("book-back")
    t.press('close')
    assert t.saved() is None
    t.press('home')
    assert len(t.state()["ledger"])==1
    return dict(preview=cases,localNames=True,localCounts=True,collectionUnchanged=True)

def planting(t,base):
    """An existing wishes profile can use the new gifts exactly once."""
    p=t.page
    t.setup(base,50,legacy=2)
    old=t.saved()
    assert old["version"]==2 and not any(k in old["seeds"] for k in facts["numberSeeds"])
    keys=facts["numberSeeds"]
    def preview(k):
        t.press("numbers")
        t.tap(f'[data-specimen="{k}"]')
        assert p.locator(tool('choose')).count()==1
        t.press("choose")
        assert p.locator(seed(k)).get_attribute("aria-pressed")=="true"
    preview("number0")
    t.snap("choose-zero")
    if t.cdp:t.stroke_to(seed("number0"),stand(1),cancel=True,second=True)
    assert t.saved()==old
    t.stroke_to(seed('number0'),stand(1),offset=(-15,12),slow=True)
    g=t.saved()
    assert g['version']==3 and g['seeds']['number0']==0
    assert all(g[k]==old[k] for k in ('day','drops','misses','pool','album'))
    assert all(g['seeds'][k]==v for k,v in old['seeds'].items())
    t.press("undo")
    t.again()
    assert all(t.saved()['seeds'][k]==1 for k in keys)
    positions=[1,3,4,6,7,*range(8,16)]
    for i in positions[5:]:
        t.tap(stand(i))
        t.press('buy')
    for i,(pos,k) in enumerate(zip(positions,keys)):
        if i % 3 == 1:
            t.show_seed(k)
            t.stroke_to(seed(k),stand(pos),offset=(11,12),second=bool(t.cdp))
        else:
            preview(k)
            t.tap(stand(pos))
        assert t.saved()['pots'][pos]['seed']==k
    t.again()
    assert all(t.saved()['seeds'][k]==0 for k in keys)
    t.snap('numbers-sown')
    t.press('numbers')
    t.tap('[data-specimen=number100]')
    assert not p.locator(tool('choose')).count()
    t.press('book-back')
    t.press('close')
    for day in range(1,6):
        t.day(day)
        t.press("water")
        before=t.saved()
        t.press("water")
        assert t.saved()==before
        for pos,k in zip(positions,keys):
            assert before['pots'][pos]['water']==min(day,names[k]['days'])
            assert (k in before['album'])==(day>=names[k]['days'])
        if day==2:
            t.again()
            assert t.saved()==before
        p.wait_for_timeout(770)
        t.snap("flowers-"+str(day))
        visible(p)
    t.press("numbers")
    assert p.locator(".number-page [data-grown=true]").count()==13
    t.snap("collected")
    t.press("close")
    before=t.state()
    for pos,k in zip(positions,keys):
        t.tap(stand(pos))
        t.press("touch")
        visible(p)
        assert p.locator(tool("harvest")).count()==1
        assert not p.locator(tool("compare")).count()
        a=position(p,stand(pos))
        assert not p.locator(tool("harvest")).evaluate("(el,a)=>el.contains(document.elementFromPoint(a.x,a.y))",a)
        if k=="number99":t.snap("ripe")
        t.press("close")
    assert t.state()==before
    for pos,k in zip(positions,keys):
        t.tap(stand(pos))
        t.press('harvest')
        assert t.saved()['pots'][pos] is None
        receipt=t.state()['ledger'][-1]
        assert receipt['seed']==k and receipt["amount"]==names[k]['yieldCount']
    t.again()
    after=t.state()
    assert after['balance']==before['balance']+26
    assert len(after['ledger'])==len(before['ledger'])+13
    assert all(after['pet']['nursery']['seeds'][k]==0 for k in keys)
    assert not after['runs'] and not any(e['type'] in ('attempt','hint') for e in after['events'])
    return dict(giftOnce=True,previewDoesNotMigrate=True,emptyPotsKept=True,allHarvested=13,carrots=26,noAttempts=True)


def pond_tour(t,base):
    p=t.page
    p.set_viewport_size(dict(width=1024,height=650))
    def shot(name):
        visible(p)
        p.screenshot(path=t.out/(name+".jpg"),quality=89,type="jpeg")
    def look(n):t.tap(f'[data-specimen=number{n}]')
    t.enter_room()
    t.press('numbers')
    shot('choose')
    look(5)
    p.wait_for_timeout(980)
    shot('first')
    p.wait_for_timeout(2860)
    shot('guide')
    pond=p.locator(tool("pond"))
    def tap_group(i):
        a=position(p,f'.pond-row:nth-child({i}) [data-flies]')
        p.touchscreen.tap(a['x'],a['y'])
    tap_group(1)
    tap_group(2)
    p.wait_for_timeout(450)
    shot('fireflies')
    t.press("book-back")
    look(0)
    p.wait_for_timeout(1050)
    shot('still')
    t.stroke_to(tool("pond"),position(p,tool("pond"),(96,-68)),slow=True)
    shot('zero')
    t.press("book-back")
    look(99)
    t.stroke_to(".pond-row:first-child",'.pond-row:last-child',delay=320)
    assert pond.get_attribute("data-count")=='99'
    p.wait_for_timeout(420)
    shot('ninety-nine')
    t.press("compare")
    p.wait_for_timeout(275)
    shot('hundred')
    assert pond.get_attribute("data-count")=='100'
    assert p.locator(".grow-instruction").inner_text()==facts["words"]["another"]
    assert not p.locator(".grow-demo g").count()
    t.press("choose")
    shot('bag')
    t.tap(stand(1))
    assert t.saved()['pots'][1]['seed']=='number100'
    return dict(firstFive=True,stroke99=True,compared100=True,pickedSeed=True)

def number_layout(t,base):
    p=t.page
    t.enter_room()
    sizes=[(760,360),(844,390),(1024,650),(1024,768),(1180,820),(1366,1024)]
    checks=[]
    for w,h in sizes:
        p.set_viewport_size(dict(width=w,height=h))
        wait_ui(t)
        short=visible(p)
        t.press("numbers")
        short=min(short,visible(p))
        t.snap(f"cards-{w}-{h}")
        t.tap("[data-specimen=number99]")
        pond=p.locator(tool("pond"))
        assert p.locator(tool("lull")).is_disabled()
        for n in [99,100]:
            short=min(short,visible(p))
            assert int(pond.get_attribute('data-total'))==n
            assert pond.locator(".glow-bug").count()==n
            assert pond.evaluate("""p=>{
                const a=p.getBoundingClientRect()
                return [...p.querySelectorAll('.glow-bug')].every(e=>{
                  const b=e.getBoundingClientRect()
                  return b.width>10&&b.height>10&&b.left>=a.left-1&&b.top>=a.top-1&&
                    b.right<=a.right+1&&b.bottom<=a.bottom+1
                })}""")
            panel=p.locator(".number-look")
            assert panel.evaluate("""e=>{const r=e.getBoundingClientRect();
               return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth}""")
            if n==99:
                t.stroke_to(".pond-row:first-child",".pond-row:last-child")
                assert int(pond.get_attribute("data-count"))==99
                p.wait_for_timeout(580)
                t.snap(f"compare-{w}-{h}")
                t.press('compare')
        assert int(pond.get_attribute("data-count"))==100
        p.wait_for_timeout(580)
        t.snap(f"full-{w}-{h}")
        boxes=[p.locator(tool(k)).bounding_box() for k in ('compare','lull')]
        gap=boxes[1]['x']-boxes[0]['x']-boxes[0]['width']
        assert gap>5
        t.press("lull")
        assert int(pond.get_attribute("data-count"))==0
        t.press("choose")
        short=min(short,visible(p))
        t.snap(f"bag-{w}-{h}")
        t.tap(seed("number100"))
        t.press("numbers")
        t.tap('[data-specimen=number0]')
        short=min(short,visible(p))
        assert not pond.locator('.glow-bug').count()
        t.press("book-back")
        t.press("close")
        assert not t.saved()
        checks.append(dict(view=[w,h],minButton=round(short,1),gap=round(gap,1)))
    return dict(layouts=checks)

def pond_safety(t,base):
    """CDP touch, including first-finger ownership, cancellation and fast strokes."""
    assert t.cdp
    p=t.page
    t.enter_room()
    original=t.state()
    t.press('numbers')
    def open_n(n):t.tap(f'[data-specimen=number{n}]')
    open_n(9)
    pond=p.locator(tool("pond"))
    def count(expected):
        assert int(pond.get_attribute("data-count"))==expected
        assert int(p.locator(".pond-head output b").inner_text())==expected
        assert pond.locator("[data-lit=true] .glow-bug").count()==expected
    a='.pond-row:first-child [data-flies]:first-child'
    b='.pond-row:first-child [data-flies]:last-child'
    c='.pond-row:last-child [data-flies]:last-child'
    t.stroke_to(a,b,offset=(20,14))
    count(3)
    t.stroke_to(b,a,slow=True,delay=220)
    count(0)
    t.stroke_to(a,c,slow=True,delay=240,cancel=True,second=True)
    count(0)
    t.stroke_to(a,b,second=True)
    count(3)
    t.stroke_to(b,a,cancel=True)
    count(3)
    p.locator(".nursery").evaluate("""el=>el.addEventListener('gotpointercapture',
        e=>el.releasePointerCapture(e.pointerId),{once:true})""")
    t.stroke_to(a,b,slow=True)
    count(3)
    t.send("Start",[position(p,a)])
    t.send("Move",[position(p,b)])
    count(0)
    t.send("Move",[position(p,a)])
    count(0)
    p.evaluate("window.dispatchEvent(new Event('pagehide'))")
    t.send("End",[])
    p.evaluate("window.dispatchEvent(new Event('pageshow'))")
    wait_ui(t)
    count(3)
    t.press("lull")
    t.stroke_to(a,a,delay=800)
    count(1)
    p.keyboard.press('Control+a')
    for selector in [".number-look h2",".glow-bug",".pond-head output",".grow-instruction"]:
        assert p.locator(selector).first.evaluate("""e=>['contextmenu','selectstart','dragstart'].every(
            type=>!e.dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))""")
    assert not p.evaluate("()=>getSelection().toString() || scrollX || scrollY")
    t.press("book-back")
    open_n(99)
    first=".pond-row:first-child"
    last=".pond-row:last-child"
    t.stroke_to(first,last,cancel=True)
    count(0)
    t.stroke_to(first,last,second=True)
    count(99)
    t.stroke_to(last,first,slow=True)
    count(0)
    t.tap(last)
    count(9)
    t.press("compare")
    count(10)
    t.press("compare")
    count(9)
    t.stroke_to(first,tool("book-back"),cancel=True)
    count(9)
    t.press("book-back")
    open_n(0)
    assert p.locator('.pond-fish').evaluate("e=>+getComputedStyle(e).opacity===0")
    t.stroke_to(tool("pond"),position(p,tool("pond"),(-121,89)),cancel=True)
    assert not pond.get_attribute('style')
    count(0)
    mid=position(p,tool("pond"))
    t.send('Start',[mid])
    t.send('Move',[dict(x=mid['x']+62,y=mid['y']-30,id=0)])
    assert pond.evaluate("e=>e.classList.contains('splash') && parseFloat(e.style.getPropertyValue('--pond-x'))>50")
    t.send('End',[])
    p.wait_for_timeout(1330)
    assert p.locator('.pond-fish').evaluate("e=>+getComputedStyle(e).opacity===0")
    p.emulate_media(reduced_motion='reduce')
    t.press("book-back")
    open_n(100)
    t.stroke_to(first,last)
    count(100)
    assert pond.evaluate("e=>!e.getAnimations({subtree:true}).length")
    t.press("book-back")
    t.press("close")
    assert original==t.state()
    return dict(fast=True,slow=True,offset=[20,14],multi=True,cancel=True,lost=True,pagehide=True,
                longPress=True,selectionBlocked=True,reversible=True,compareLastRow=True,
                emptyPond=True,reduced=True,stateUnchanged=True)


def number_audio(t,base):
    p=t.page
    t.enter_room()
    t.press('numbers')
    t.tap('[data-specimen=number99]')
    clips=facts["fireflyCounts"]
    def numbers_played():
        lookup={v:int(k) for k,line in clips.items() for v in (line,manifest[line])}
        return [lookup[x] for x in p.evaluate("__clips") if x in lookup]
    def tap(pt):p.touchscreen.tap(pt["x"],pt["y"])
    last=position(p,".pond-row:last-child")
    tap(last)
    p.wait_for_function("a=>a.includes(__clips.at(-1))",arg=[clips['9'],manifest[clips['9']]])
    assert numbers_played()==[9]
    flower=position(p,tool('touch'))
    for _ in range(4):tap(flower)
    p.wait_for_function("a=>a.includes(__clips.at(-1))",arg=[clips['49'],manifest[clips['49']]])
    assert numbers_played()==[9,49],numbers_played()
    tap(flower)
    tap(position(p,'.grow-look [data-grow=listen]'))
    p.wait_for_timeout(490)
    assert numbers_played()==[9,49]
    name=facts["nameOf"]['number99']
    assert p.evaluate("a=>a.some(x=>__clips.slice(-2).includes(x))",[name,manifest[name]])
    tap(flower)
    tap(position(p,tool('book-back')))
    p.wait_for_timeout(490)
    assert numbers_played()==[9,49]
    t.tap('[data-specimen=number5]')
    tap(position(p,tool('touch')))
    p.evaluate("window.dispatchEvent(new Event('pagehide'))")
    p.wait_for_timeout(550)
    p.evaluate("window.dispatchEvent(new Event('pageshow'))")
    assert numbers_played()==[9,49]
    t.press("book-back")
    t.press("close")
    t.press("home")
    t.tap('[data-act=mute]')
    before=p.evaluate("__clips.length")
    t.enter_room()
    t.press("numbers")
    t.tap("[data-specimen=number100]")
    t.press("touch")
    p.wait_for_timeout(490)
    assert before==p.evaluate("__clips.length")
    assert not p.evaluate("window.__prompts?.length")
    return dict(heard=numbers_played(),lastOnly=True,replay=True,close=True,pagehide=True,muted=True,
                webAudio=p.evaluate("!!(window.AudioContext||window.webkitAudioContext)"))


def migration_failure(t,base):
    t.setup(base,0,legacy=2)
    p=t.page
    before=t.state()
    t.press("numbers")
    t.tap("[data-specimen=number0]")
    t.press("choose")
    t.abort_write()
    t.tap(stand(1))
    t.waiting(".saving-error")
    assert t.state()==before
    t.again()
    assert t.saved()==before['pet']['nursery']
    t.show_seed("number0")
    t.tap(seed("number0"))
    t.tap(stand(1))
    g=t.saved()
    assert g['version']==3 and g['seeds']['number0']==0
    assert all(g['seeds'][k]==1 for k in facts['numberSeeds'] if k!='number0')
    assert t.state()['ledger']==before['ledger']
    return dict(rollback=True,retryOnce=True)


if __name__=="__main__":
    out=Path(sys.argv[1])
    method=sys.argv[2]
    engine=sys.argv[3] if len(sys.argv)>3 else 'chromium'
    rows=[]
    target=sys.argv[4] if len(sys.argv)>4 else ""
    with game(engine,target) as (browser,base):
        if target=="file":base=(ROOT/"release/index.html").as_uri()
        if target=="preview":base="http://localhost:4174/"
        names_of_tests=method.split(',')
        for name in names_of_tests:
            t=House(browser,base,out/name,1180,820)
            t.page.set_default_timeout(7000)
            try:
                tests = dict(fill=fill,safety=safety,failures=failures,audio=audio,wishes=wishes,
                             rapid=rapid,flavors=flavor_audio,numbers=numbers,planting=planting,tour=pond_tour,
                             layout=number_layout,pond=pond_safety,readout=number_audio,migration=migration_failure)
                result=tests[name](t,base)
                if target=="file":
                    assert not t.offline_requests,t.offline_requests
                    result['httpRequests']=0
                rows.append(dict(method=name,engine=engine,**result))
                record(out,rows)
                print("PASS",rows[-1],flush=True)
            except Exception:
                t.snap("failure")
                print("ERROR",t.errors,flush=True)
                raise
            finally:t.close()
