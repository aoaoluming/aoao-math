"""Use synthetic guest profiles, never the user's browser or account."""
import json
from datetime import date, timedelta
import subprocess
from adventure_replay import Replay,ROOT

facts = json.loads(subprocess.check_output(["node","--input-type=module","-e", """
import { newNursery, flowers, wishSeeds, numberSeeds, gardenSeeds, gardenSheets } from './src/seed-catalog.js';
import { nameOf, words, fireflyCounts } from './src/nursery-lines.js';
console.log(JSON.stringify({garden:newNursery(),flowers,wishSeeds,numberSeeds,gardenSeeds,gardenSheets,nameOf,words,fireflyCounts}));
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
        plant_day = date(2030, 1, 1) + timedelta(days=day-1)
        self.page.clock.set_fixed_time(f"{plant_day.isoformat()}T{hour:02d}:00:00Z")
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
    def setup(self,base,extra=0,empty=False,legacy=False,garden=None,fed=None):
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
        if garden is not None:
            s['pet']['nursery']=garden
        if fed is not None:
            s['pet'].update(day="2030-01-01",fed=fed)
        if empty:
            g=json.loads(json.dumps(facts['garden']))
            g.update(pots=[None]*8+[False]*24, album=[],seeds={k:1 for k in self.order})
            s['pet']['nursery']=g
        if legacy:
            g=json.loads(json.dumps(facts['garden']))
            del g["gardenGift"]
            for key in facts["gardenSeeds"]:del g["seeds"][key]
            if int(legacy)<3:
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
