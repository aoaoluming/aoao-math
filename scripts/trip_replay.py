"""Reusable real-touch solvers for the new playable interludes and deliveries."""
from adventure_replay import Replay
from itertools import combinations
from math import cos, sin, pi
from pathlib import Path


class Trip(Replay):
    @classmethod
    def attached(cls, page):
        obj = cls.__new__(cls)
        obj.page = page
        obj.context = page.context
        obj.cdp = obj.context.new_cdp_session(page)
        obj.out = Path.cwd()
        obj.errors = []
        return obj

    def yard(self, role, i=0):
        return self.page.locator(f'[data-yard="{role}"][data-index="{i}"]').first.evaluate(
            'e=>[+e.dataset.x,+e.dataset.y]')

    def drag(self, role, to=None, i=0, cancel=False, extra=False):
        if not self.cdp and to is None and not cancel and not extra:
            self.tap(f'[data-yard="{role}"][data-index="{i}"]')
            self.page.wait_for_timeout(80)
            return
        x,y = self.yard(role,i)
        pts=[(x+5,y+3)]
        if to:
            pts.extend([((x+to[0])/2,(y+to[1])/2),to])
        self.stroke("#yard",pts,cancel,extra)

    def toy(self, snap=None, resume=False):
        self.waiting("[data-excursion]")
        def task():
            return self.run()["adventure"]["excursion"]
        t=task()
        if snap:
            self.page.wait_for_timeout(490)
            self.snap(snap+"-play")
        if resume:
            self.resume(self.run()["level"])
            self.waiting("[data-excursion]")
            assert task()==t
        sel="[data-mission-area]"
        def move(a,b):
            self.stroke(sel,[a,((a[0]+b[0])/2,(a[1]+b[1])/2),b])
        if not t["hit"]:
            if t['route']=='gather':
                path=[(v['x'],v['y']) for v in [t['cursor']]+t['points']+[t['home']]]
                if self.cdp:
                    self.stroke(sel,path,cancel=True,extra=True)
                    assert task()==t
                self.stroke(sel,path)
            elif t['route']=='rail':
                for i,x in enumerate(t["stops"]):
                    if t["open"][i]:
                        continue
                    move((task()["car"],312),(x,312))
                    if t["flavor"]==8:
                        self.stroke(sel,[(x,168)])
                    else:
                        move((x,292),(x,143))
                    assert task()["open"][i],task()
                move((task()["car"],312),(886,312))
            elif t["route"]=="bounce":
                for i,x in enumerate(t["targets"]):
                    if t["lit"][i]:continue
                    prev=task()["aim"]
                    a=500+(prev-500)*.37
                    self.stroke(sel,[(a,395),(a,429),(a+(x-prev)/1.6,401)])
                    assert task()["lit"][i],task()
            elif t["route"]=="shells":
                pts=[(a["x"],a["y"]) for a in t["points"]]
                self.stroke(sel,[(140,194)]+pts+[(740,294)])
                assert all(task()["revealed"]),task()
                for a in pts:
                    move(a,(859,394))
            else:
                self.mission(t)
        self.waiting('[data-finished="true"]')
        assert task()["hit"]
        if snap:self.snap(snap+"-toy-ready")
        self.tap("#next")
        self.page.locator("[data-excursion]").wait_for(state="detached")
        return t["route"]

    def lights(self, n, k):
        current=self.run()
        stage=current["adventure"].get("lantern",{})
        if current["questions"][current["step"]].get("giftStart"):
            if stage.get('phase','free')=='free':
                self.drag("gift",(267,316))
                return
            for i,owner in enumerate(stage["split"]):
                side=int(i>=n[0])
                if side!=owner:self.drag("gift",(257+486*side,317),i)
            slots=self.run()["adventure"]["lantern"]["split"]
            assert [slots.count(k) for k in (0,1)]==n
            return
        mask=stage.get("mask",0)
        if k==0:
            if mask:self.drag("bloom",(167,315),5)
            self.drag("bloom",(200+120*(n-1)+41,315),0)
        elif k==1:self.drag("cart",(140+120*n,397))
        elif k==2:self.drag("kite",(500,420-n*36))
        elif k==5:self.drag("moon",(500-295*cos(n*pi/6),411-195*sin(n*pi/6)))
        elif k==8:
            for i in (0,1):
                target=((98+min(3,n)*104) if not i else (902-max(0,n-3)*104))
                if self.yard("train",i)[0]!=target:self.drag("train",(target,314),i)
        else:
            for i in range(6):
                if bool(mask&1<<i)==(i<n):continue
                if k==3:self.drag("cap",None if i<n else (200+i*120,402),i)
                if k==4:
                    if i<n:self.drag("seal",(200+i*120,315))
                    else:self.drag("shell",(76,315),i)
                if k==6:self.drag("fish",(623 if i<n else 199,250),i)
                if k==7:
                    if i<n:self.drag("tree",(253,325))
                    else:self.drag("fruit",(363+i*109,221),i)
        d=self.run()["adventure"]["lantern"]
        assert d["mask"].bit_count()==n,(k,n,mask,d)

    def finish_world(self, level, mode):
        name = str(level) if level in (77,85,92,95,102) else None
        resume = level in (77,85)
        route = self.toy(name, resume)
        assert self.run()['step']==2 and not self.run()['settled']
        return route, self.last(name, resume, abort_payment=mode=='settle')

    def deliver(self, q, resume):
        kind=q["type"]
        def gesture(i, cancel=False):
            if kind=="train":
                self.drag("engine",(920 if i else 80,286),i,cancel=cancel)
                return
            if kind=="dew":
                points=([(173,221),(268,144),(362,233),(255,307)] if not i else
                        [(645,218),(740,144),(836,230),(740,304)])
                self.stroke("#yard",points,cancel=cancel)
                return
            if kind=="post":
                points=[(230+137*cos(j*pi/12),256+137*sin(j*pi/12)) for j in range(21)]
                self.stroke("#yard",points,cancel=cancel)
                return
            x,y=self.yard("sail",i)
            self.drag("sail",(x,y-247),i,cancel=cancel)
        def progress():
            return self.run()["adventure"]["parcel"]
        if self.cdp:
            gesture(0,cancel=True)
        assert progress()["travel"]==0 and progress()["sails"]==[0,0]
        gesture(0)
        partial=progress()
        assert partial["actions"]==0 and (partial["sails"][0] or partial["travel"])
        if resume:
            self.resume(q["level"])
            self.waiting('#yard[data-phase="action"]')
            assert progress()["sails"]==partial["sails"] and progress()["travel"]==partial["travel"]
        gesture(1)

    def last(self, snap=None, resume=False, *, abort_payment=False):
        self.waiting('#yard[data-phase="math"]')
        q=self.run()["questions"][2]
        kind=q['type']
        if snap:self.snap(snap+"-last")
        if kind=="boats":
            moves=[("cargo",(264 if i<q["answer"][0] else 736,368),i) for i in range(q["total"])]
        elif kind=="train":
            split=500+(q['answer'][0]-q['total']/2)*min(142,664/q['total'])
            moves=[("divider",(split+5,394),0)]
        elif kind=="dew":
            moves=[("pump",None,int(i>=q["answer"][0])) for i in range(q["total"])]
        elif kind=="post":
            moves=[("letter",(261 if i<q["answer"][0] else 739,360),i) for i in range(q["total"])]
        elif kind=="bridge":
            pieces=next(s for s in combinations(range(6),q["pieces"]) if sum(q["blocks"][i] for i in s)==q["length"])
            moves=[("board",(495,208),i) for i in pieces]
        else:
            def slot(i):
                if not q["repeat"]:
                    return (500+(i-(len(q["answer"])-1)/2)*148,244)
                k=len(q["sequence"])
                n=k+len(q["answer"])
                return (500+(i+k-(n-1)/2)*min(137,832/(n-1)),167)
            moves=[("newLight",slot(i),v) for i,v in enumerate(q["answer"])]
        initial=self.run()["adventure"]["parcel"]
        if kind=="chain":
            self.tap("#next")
            self.page.wait_for_timeout(120)
            assert self.run()["adventure"]["parcel"]["attempts"]==0
        if self.cdp:
            self.drag(*moves[0],cancel=True,extra=True)
        assert self.run()["adventure"]["parcel"]["operations"]==initial["operations"]
        self.drag(*moves[0])
        if kind=="chain":
            self.drag("light",(491,378),0)
            assert self.run()["adventure"]["parcel"]["places"]==initial["places"]
            self.drag(*moves[0])
        if kind in ("dew","post","train"):
            role={"dew":"droplet","post":"letter","train":"wagon"}[kind]
            before=self.run()["adventure"]["parcel"]
            self.drag(role,None,0)
            assert self.run()["adventure"]["parcel"]["places"]==before["places"]
            if kind!="train":
                self.drag(role,(503,181),0)
                assert self.run()["adventure"]["parcel"]["places"]==initial["places"]
                self.drag(*moves[0])
        self.tap("[data-yard-undo]")
        self.page.wait_for_timeout(100)
        draft=self.run()["adventure"]["parcel"]
        assert draft["places"]==initial["places"] and draft["bridge"]==initial["bridge"]
        for j,m in enumerate(moves):
            self.drag(*m)
            if not j and resume:
                before=self.run()["adventure"]["parcel"]
                self.tap("[data-yard-home]")
                self.enter(q["level"])
                self.waiting('#yard[data-phase="math"]')
                after=self.run()["adventure"]["parcel"]
                assert all(before[k]==after[k] for k in ["places","bridge","hint","operations","attempts"])
        if snap:self.snap(snap+"-arranged")
        self.tap("#next")
        self.waiting('#yard[data-phase="action"]')
        if snap:self.snap(snap+"-deliver")
        if kind=="bridge":
            self.drag("car",(886,128))
            self.drag("car",(106,158))
        else:
            self.deliver(q,resume)
        assert not self.run()["settled"] and self.run()["adventure"]["parcel"]["actions"]==1
        if abort_payment:
            # Only the third act awards carrots. Aborting its transaction
            # must preserve the finished gesture and every earlier answer.
            before=self.state()
            self.page.evaluate("""()=>{
                const put=IDBObjectStore.prototype.put;
                IDBObjectStore.prototype.put=function(...args){
                    IDBObjectStore.prototype.put=put;
                    const req=put.apply(this,args); this.transaction.abort(); return req
                }
            }""")
            self.tap("#next")
            self.waiting(".saving-error")
            assert self.state()==before
            self.resume(q["level"])
            self.waiting('#yard[data-phase="action"]')
            assert not self.run()["settled"] and self.run()["adventure"]["parcel"]["actions"]==1
        self.tap("#next")
        self.waiting('#yard[data-phase="done"]')
        if snap:self.snap(snap+"-done")
        assert self.run()["settled"]
        return kind


def load_scene(t, base, level):
    p=t.page
    p.goto(base+'style.css')
    p.evaluate("""async level=>{
      const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),
        db=await import('./src/store.js'),trip=await import('./src/trip-model.js')
      await db.openStore()
      const s=m.initial(), sets=a.adventureQuestionVariants(level)
      const questions=sets.find(q=>q[2].type==='chain'?q[2].answer.length===3:q[2].total===6) ?? sets[0]
      const row={id:'boundaries',level,startedAt:new Date().toISOString(),step:2,
        settled:false,questions,adventure:a.newAdventure(level)}
      row.adventure.parcel=trip.parcelDraft(questions[2])
      s.runs[row.id]=row
      s.active=row.id
      await db.write(s)
    }""",level)
    p.goto(base)
    t.welcome()
    t.enter(level)
    t.waiting('#yard[data-phase=math]')
