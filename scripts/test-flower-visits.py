"""Touch the real app with separate profiles and a throwaway loopback database."""
import copy
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
import tempfile
from playwright.sync_api import sync_playwright,expect
from quiet_playback import quiet_playback
from nursery_replay import House,position,stand,tool,visible,entry,wait_ui,facts,manifest,ROOT

engine=sys.argv[1] if len(sys.argv)>1 else "chromium"
out=Path(sys.argv[2] if len(sys.argv)>2 else "test-results/flower-visits/"+engine)
out.mkdir(parents=True,exist_ok=True)
suites=(sys.argv[3] if len(sys.argv)>3 else "play").split(',')
password=secrets.token_hex(12)
errors=[]
checks={}
initial=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {initial} from './src/model.js'; console.log(JSON.stringify(initial()))"],encoding="utf8"))
def visit(k):return '[data-visit="'+k+'"]'
def room(i):return f'[data-house="{i}"]'
def tell(*values):
    print(engine,*values,flush=True)
def post(api,path,data):
    r=api.post(base+path,data=data,headers={"Origin":base,"X-Aoao-Request":"game"})
    assert r.ok,(r.status,path,r.text())
    return r.json()
def make(name):
    if name in known:return
    post(admin,'/manage/users',dict(action="create",name=name,password=password))
    known.add(name)

known=set()

def fixture(g):
    s=copy.deepcopy(initial)
    s['profileId']=secrets.token_hex(16)
    s["pet"]["nursery"]=g
    return s

def mature(k,i):
    return dict(seed=k,id="demo-"+str(i),water=facts["flowers"][k]["days"],last="")

class Player(House):
    def __init__(self,name=None,garden=None,size=(1024,650)):
        self.context=browser.new_context(viewport=dict(width=size[0],height=size[1]),has_touch=True,is_mobile=True)
        quiet_playback(self.context,record_prompts=True)
        self.out=out
        self.name=name
        self.api=self.context.request
        self.errors=errors
        self.page=p=self.context.new_page()
        self.cdp=self.context.new_cdp_session(p) if engine=="chromium" else None
        p.set_default_timeout(8500)
        p.on('pageerror',lambda e:errors.append(str(e)))
        if name:
            self.user=post(self.api,"/api/login",dict(name=name,password=password))["user"]
            if garden:
                self.save(fixture(garden))
        p.goto(base+"/")
        self.welcome()
    def save(self,state):
        snap=self.api.get(base+'/api/save').json()
        r=self.api.put(base+'/api/save',data=dict(id=self.user['id'],state=state,rev=snap['rev'],op=secrets.token_hex(14)),
              headers={"Origin":base,"X-Aoao-Request":"game"})
        assert r.ok,r.text()
    def state(self):
        r=self.api.get(base+'/api/save')
        assert r.ok
        return r.json()['state']
    def shot(self,name,delay=0):
        if delay:self.page.wait_for_timeout(delay)
        self.page.screenshot(path=out/(name+".jpg"),type="jpeg",quality=91,timeout=5000)
    def touch(self,k):
        self.tap(visit(k))
        self.page.locator(".nursery[aria-busy]").wait_for(state="detached")
    def find(self,name):
        return self.page.locator('.friend-door').filter(has_text=name).first
    def go(self,name):
        if not self.page.locator('.nursery').count():self.enter_room()
        self.touch('friends')
        if self.page.locator(".visit-report").count():self.touch("list")
        while not self.find(name).count() and self.page.locator('.friend-list [data-visit=next]:enabled').count():
            self.touch("next")
        self.find(name).tap()
        self.waiting(".visiting")
        expect(self.page.locator('.visit-title')).to_contain_text(name)
        wait_ui(self)
    def reload_home(self):
        self.page.reload()
        self.welcome()
        assert not self.page.locator('dialog').count()
    def no_panel(self):
        self.page.locator(".nursery-modal").wait_for(state='detached')
        self.page.locator(".nursery[aria-busy]").wait_for(state="detached")
        wait_ui(self)
    def actor(self,k,dest):
        return post(self.api,"/api/friends",dict(id=self.user["id"],action=k,target=dest.user['id'],after=0))
    def interact(self,dest,action,**data):
        rev=self.api.get(base+'/api/save').json()['rev']
        return post(self.api,"/api/friends",dict(id=self.user["id"],action="garden."+action,
            target=dest.user['id'],after=0,op=secrets.token_hex(12),rev=rev,**data))

def play():
    for n in ["yoyo","小花","爸爸","团团"]: make(n)
    source=copy.deepcopy(facts["garden"])
    source['pots'][1]=mature('moon',1)
    source['pots'][3]=mature('number100',3)
    source['pots'][4]=mature('tulip',4)
    y=Player('yoyo',facts["garden"])
    a=Player("小花",source)
    a.shot('home',400)
    a.enter_room()
    a.shot('inside',250)
    a.touch("friends")
    a.shot("friends",100)
    expect(a.find("yoyo")).to_be_visible()
    assert not a.find("小花").count()
    a.find("yoyo").tap()
    a.waiting(".visiting")
    a.shot("visit",400)
    assert not a.page.locator(".new-pot").count()
    before=y.state()
    a.tap(stand(2))
    expect(a.page.locator(stand(2))).to_have_attribute('data-kind','rest')
    assert y.saved()['pots'][2]['water']==3
    a.press("water")
    expect(a.page.locator(stand(5))).to_have_attribute('data-kind','ripe')
    a.shot("water",220)
    a.tap(stand(0))
    a.shot("pick",450)
    a.press("close")
    assert y.saved()['pots'][0]
    a.tap(stand(0))
    a.touch("deliver")
    assert y.saved()['pots'][0]
    if a.cdp:
        a.stroke_to(visit('flower'),visit('deliver'),cancel=True)
        assert y.saved()['pots'][0]
    a.stroke_to(visit('flower'),visit('deliver'),slow=True)
    a.no_panel()
    a.shot("picked",220)
    assert not y.saved()['pots'][0]
    assert a.state()['balance']==5 and y.state()['balance']==before['balance']
    a.touch('give')
    a.shot("give",510)
    a.stroke_to('[data-item="0"]',visit('deliver'),slow=True)
    a.no_panel()
    a.shot('sent',220)
    assert y.saved()['gifts'][0]['from']=="小花"
    assert not a.saved()['pots'][0]
    expect(y.page.locator('.home-present[data-notice^="gift-"]')).to_be_visible(timeout=15500)
    y.shot('arrival',320)
    y.tap(".home-present")
    y.waiting(".surprise-panel")
    y.shot("opening",270)
    y.shot("flower",980)
    y.touch("sender")
    y.touch("replay")
    y.shot("rise",510)
    y.press('close')
    y.shot("inbox",200)
    a.touch("give")
    a.tap('[data-item="0"]')
    a.touch("deliver")
    a.no_panel()
    assert len(y.saved()['gifts'])==2
    y.reload_home()
    y.enter_room()
    y.touch("gifts")
    y.shot("two",1250)
    y.tap('[data-gift="1"]')
    y.shot("moon",1170)
    y.touch("take-out")
    y.shot("place",650)
    y.touch("put-back")
    assert len(y.saved()['gifts'])==2
    y.touch("gifts")
    y.tap('[data-gift="0"]')
    y.touch("take-out")
    if y.cdp:
        y.stroke_to(visit("received"),stand(1),cancel=True)
        assert not y.page.locator(stand(1)+' .pot-sender').count()
    y.stroke_to(visit("received"),stand(2))
    assert y.page.locator(visit("received")).is_visible()
    y.stroke_to(visit("received"),stand(1),slow=True)
    y.waiting(stand(1)+' .pot-sender')
    y.shot('next-gift',430)
    y.touch('put-back')
    y.shot("planted",660)
    y.tap(stand(1))
    y.shot("signed",300)
    assert "小花" in y.page.locator(".grow-head").inner_text()
    y.press("close")
    y.touch("gifts")
    y.touch("take-out")
    y.tap(stand(3))
    y.waiting(stand(3)+' .pot-sender')
    y.stroke_to(stand(3),stand(4))
    y.press("home")
    expect(y.page.locator(".player-pill")).to_contain_text("已同步")
    y.reload_home()
    assert not y.page.locator('.home-present[data-notice^="gift-"]').count()
    y.enter_room()
    y.shot('after',300)
    g=y.saved()
    assert not g['gifts']
    assert g['pots'][4]['from']=="小花" and g['pots'][4]['seed']=="moon"
    y.touch('friends')
    y.waiting(".visit-report")
    y.shot("first-visit",1750)
    y.touch("list")
    y.shot("guestbook",250)
    y.press("close")
    y.tap(stand(1))
    y.press("harvest")
    y.press("home")
    expect(y.page.locator(".player-pill")).to_contain_text("已同步")
    assert y.state()['balance']==5 and not y.saved()['pots'][1]
    a.press("home")
    assert not a.page.locator('.visiting').count()
    a.shot("sender-return",300)
    assert not a.saved()['pots'][1]
    for child in [a,y]:
        assert not [e for e in child.state()['events'] if e['type'] in ('attempt','hint')]
        child.close()
    checks["play"]=dict(waterOne=True,waterAll=True,guestCarrots=2,delivered=2,openAgain=True,
         placeAndMove=True,tag="小花",recipientCarrots=2,mathAttempts=0)
    tell("two-account touch play passed")

def reports():
    for n in ["小花","园主","yoyo2"]:make(n)
    g=copy.deepcopy(facts["garden"])
    g["pots"]=[dict(seed="tulip",water=0,id=f"thirsty-{i}",last="") for i in range(32)]
    for i,k in enumerate(["moon","sunflower","tulip","gold","number100","bubbles","lotus","grape"],24):
        g["pots"][i]=mature(k,i)
    host=Player("园主",g)
    guest=Player("小花",facts["garden"])
    p=host.page
    p.evaluate("""()=>{
       window.animations=[];
       document.addEventListener('animationstart',e=>{if(e.animationName.startsWith('one-'))animations.push(e.animationName)})
    }""")
    guest.go("园主")
    for i in range(20):
        guest.tap(stand(i))
        expect(guest.page.locator(stand(i))).to_have_attribute('data-kind','rest')
    for i in (24,25):
        guest.tap(stand(i))
        guest.touch("flower")
        guest.touch("deliver")
        guest.no_panel()
    assert guest.state()['balance']==7
    expect(p.locator('.home-present[data-notice^="visit-"]')).to_be_visible(timeout=12500)
    host.shot("home-visit",330)
    host.tap('.home-present')
    host.waiting('.visit-report')
    host.shot("shower",240)
    host.shot("both",650)
    host.shot("report",950)
    assert p.locator(".pour em").inner_text()=="20"
    assert p.locator(".pluck em").inner_text()=="2"
    counts=p.evaluate("animations")
    assert counts.count("one-pour")==counts.count("one-pick")==1,counts
    assert len(p.locator('.visit-blooms svg').all())==2
    assert not p.locator('.visit-arrow').count()
    host.touch("pour-again")
    p.wait_for_timeout(200)
    assert p.evaluate("animations").count("one-pour")==2
    assert p.evaluate("animations").count("one-pick")==1
    host.touch("list")
    host.shot("revisit",100)
    host.press("close")
    host.reload_home()
    host.enter_room()
    host.touch("friends")
    assert not p.locator(".visit-report").count()
    host.touch("history")
    assert p.locator(".pour em").inner_text()=="20"
    host.press("close")
    for i in [20,21,22]:
        guest.tap(stand(i))
        expect(guest.page.locator(stand(i))).to_have_attribute('data-kind','rest')
    host.touch("friends")
    assert p.locator(".pour em").inner_text()=="3"
    assert not p.locator(".pluck").count()
    host.shot('three-water',1250)
    host.press("close")
    for i in range(26,32):
        guest.tap(stand(i))
        guest.touch("flower")
        guest.touch("deliver")
        guest.no_panel()
    other=Player("yoyo2")
    other.go("园主")
    other.press("water")
    expect(other.page.locator(stand(23))).to_have_attribute('data-kind','rest')
    host.touch("friends")
    assert p.locator(".pour em").inner_text()=="1"
    host.touch("next")
    assert p.locator(".pluck em").inner_text()=="6"
    assert p.locator(".visit-blooms svg").count()==6
    host.shot("six",1200)
    host.touch("kinds")
    host.shot("types",290)
    assert p.locator(".basket-items [data-visit=identify]").count()==6
    host.touch("identify")
    p.wait_for_function("file=>__clips.includes(file)",arg=manifest[facts['nameOf']['grape']])
    host.touch("report-back")
    host.touch("visitor")
    assert p.locator(".pour em").inner_text()=="1"
    host.press("close")
    assert all(v['water']==1 for v in host.saved()["pots"][:24])
    assert all(v is None for v in host.saved()["pots"][24:])
    assert host.state()['balance']==3
    assert not [e for e in host.state()['events'] if e['type'] in ('attempt','hint')]
    checks["reports"]=dict(taps=20,firstAnimations=counts,manualReplays=1,afterSeen=3,visitors=2,kinds=6)
    tell("20 taps, one pour, two picks, one basket and independent replay",counts)
    for u in guest,host,other:u.close()

def safety():
    for n in ["小花","yoyo"]:make(n)
    y=Player("yoyo",facts["garden"])
    a=Player("小花",facts["garden"])
    a.go('yoyo')
    p=a.page
    a.touch("give")
    before=y.state(),a.state()
    src,dst=visit("flower"),visit("deliver")
    for offset in [(170,0),(-200,20)]:
        a.stroke_to(src,dst,offset=offset,slow=True,delay=200)
        assert (y.state(),a.state())==before
    if a.cdp:
        a.stroke_to(src,dst,cancel=True,slow=True,second=True)
        assert (y.state(),a.state())==before
        for mode in ["lost","hide","background","long"]:
            if mode=="lost":
                p.locator(".nursery").evaluate("""el=>el.addEventListener('gotpointercapture',
                   e=>el.releasePointerCapture(e.pointerId),{once:true})""")
            start=position(p,src)
            end=position(p,dst)
            a.send("Start",[start])
            if mode=="long":p.wait_for_timeout(870)
            a.send("Move",[end])
            if mode=="hide":p.evaluate("window.dispatchEvent(new Event('pagehide'))")
            if mode=="background":
                p.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});
                  document.dispatchEvent(new Event('visibilitychange'))}""")
            if mode=='long':
                assert not p.evaluate("getSelection().toString()")
                assert not p.locator(".parcel-panel h2").evaluate("""el=>el.dispatchEvent(new Event('selectstart',{bubbles:true,cancelable:true}))""")
                a.shot('lifted')
            a.send("Cancel" if mode=="long" else "End",[])
            if mode=="hide":p.evaluate("window.dispatchEvent(new Event('pageshow'))")
            if mode=="background":
                p.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
            wait_ui(a)
            assert not p.locator('.growth-ghost,.parcel-ready').count(),mode
            assert not y.saved().get("gifts"),mode
        box=p.locator(dst).bounding_box()
        a.stroke_to(src,dst,offset=(box['width']/2+14,0),second=True)
    else:
        a.stroke_to(src,dst,offset=(10,26),slow=True)
    a.no_panel()
    assert len(y.saved()["gifts"])==1
    y.reload_home()
    y.tap(".home-present")
    y.waiting(".surprise-panel")
    y.touch('take-out')
    y.abort_write()
    y.tap(stand(1))
    y.waiting("#emergency")
    assert y.saved()["pots"][1] is None and len(y.saved()["gifts"])==1
    y.reload_home()
    y.tap(".home-present")
    y.touch('take-out')
    y.tap(stand(1))
    y.waiting(stand(1)+" .pot-sender")
    y.press("home")
    expect(y.page.locator(".player-pill")).to_contain_text("已同步")
    assert y.saved()["pots"][1]["from"]=="小花"
    assert not y.saved()["gifts"]
    a.tap(stand(0))
    a.touch('flower')
    a.repeat_position(dst,4)
    a.no_panel()
    assert len([e for e in a.state()["ledger"] if e.get("kind")=="friend-harvest"])==1
    assert not a.page.locator("[data-grow=buy]").count()
    assert not y.saved()["pots"][0]
    assert not p.evaluate("getSelection().toString()")
    checks["safety"]=dict(missed=True,edge=bool(a.cdp),cancelLostAndMulti=bool(a.cdp),abortReload=True,fastTaps=4)
    for t in [y,a]:t.close()
    tell("miss, recovery, storage rollback and repeated release passed")

def fault():
    for n in ["小花","yoyo","爸爸"]:make(n)
    y=Player("yoyo",facts["garden"])
    a=Player("小花",facts["garden"])
    b=Player("爸爸",facts["garden"])
    a.go("yoyo");b.go("yoyo")
    for t in (a,b):
        t.tap(stand(0));t.touch("flower")
    a.touch("deliver")
    a.no_panel()
    b.touch("deliver")
    b.no_panel()
    assert a.state()['balance']==5 and b.state()['balance']==3
    for t in (a,b):
        assert t.page.locator(stand(0)).get_attribute("data-kind")=="empty"
    p=a.page
    a.touch("give")
    a.context.set_offline(True)
    a.touch("flower")
    a.touch("deliver")
    a.waiting(".friend-note")
    assert not y.saved().get('gifts')
    a.context.set_offline(False)
    a.press("close")
    dropped=[]
    def drop_ack(route):
        action=route.request.post_data_json.get('action')
        # Hold the offline window through selection of the retry. Otherwise
        # the background refresh can already remove the sent plant, and the
        # stale offer this case specifically exercises no longer exists.
        if action in ('garden.view','inbox'):
            return route.abort()
        if action=='garden.give':
            received=route.fetch()
            assert received.status==200
            dropped.append(1)
            return route.abort()
        route.continue_()
    p.route("**/api/friends",drop_ack)
    a.touch("give");a.touch("flower");a.touch("deliver")
    a.waiting(".friend-note")
    assert len(dropped)==1
    a.press("close")
    a.touch("give");a.touch("flower")
    p.unroute("**/api/friends",drop_ack)
    a.touch("deliver")
    a.no_panel()
    assert len(y.saved()['gifts'])==1 and not a.saved()['pots'][0]
    a.reload_home()
    a.enter_room()
    assert a.page.locator(stand(0)).get_attribute("data-kind")=="empty"
    assert a.state()['balance']==5
    y.reload_home()
    assert y.page.locator('.home-present').get_attribute('data-notice')=='gift-1'
    assert len(y.saved()['gifts'])==1
    checks["fault"]=dict(competingPicks=True,offlineBeforeCommit=True,missingGiftAck=True,reconnectOneGift=True)
    for t in (a,b,y):t.close()
    tell("competing pick, disconnect, lost receipt, retry and reload passed")

def days():
    """Real touch with only the test server and disposable tabs on a fake clock."""
    for n in ("小花","yoyo"):make(n)
    g=copy.deepcopy(facts["garden"])
    g["pots"]=[dict(id=f"lotus-{i}",seed="lotus",water=0,last="") for i in range(8)]+[False]*24
    y=Player("yoyo",g)
    a=Player("小花",facts["garden"])
    def date(n):
        if n>1:
            proc.stdin.write("next\n")
            proc.stdin.flush()
            assert proc.stdout.readline().strip()==f"2031-01-{n:02d}"
        for t in (a,y):t.page.clock.set_fixed_time(f"2031-01-{n:02d}T04:00:00Z")
    def give_water(n):
        a.go("yoyo")
        for i in range(n):
            a.tap(stand(i))
            expect(a.page.locator(stand(i))).to_have_attribute("data-kind","rest")
        a.press("home")
        a.press("home")
        expect(a.page.locator(".player-pill")).to_contain_text("已同步")
    for i,count in enumerate([6,8,6],1):
        date(i)
        give_water(count)
        y.reload_home()
    y.shot("days-home",430)
    p=y.page
    p.evaluate("""()=>{window.animations=[];document.addEventListener('animationstart',e=>{
      if(e.animationName.startsWith('one-'))animations.push(e.animationName)
    })}""")
    y.tap(".home-present")
    y.waiting(".visit-report")
    y.shot("days-pour",350)
    y.shot("days-20",1250)
    assert p.locator(".pour em").inner_text()=="20"
    assert p.evaluate("animations").count("one-pour")==1
    assert not p.locator(".pluck").count()
    assert [v["water"] for v in y.saved()["pots"][:8]]==[3,3,3,3,3,3,1,1]
    y.press("close")
    y.touch("friends")
    assert not p.locator(".visit-report").count()
    y.press("close")
    date(4)
    give_water(3)
    y.touch("friends")
    assert p.locator(".pour em").inner_text()=="3"
    y.shot("days-3",1250)
    assert p.evaluate("animations").count("one-pour")==2
    y.press("close")
    y.press("home")
    expect(p.locator(".player-pill")).to_contain_text("已同步")
    y.reload_home()
    y.enter_room()
    y.touch("friends")
    y.waiting(".friend-list")
    assert not p.locator(".visit-report").count()
    second=Player("yoyo")
    second.enter_room()
    second.touch("friends")
    second.waiting(".friend-list")
    assert not second.page.locator(".visit-report").count()
    second.touch("history")
    assert second.page.locator(".pour em").inner_text()=="3"
    second.close()
    checks["days"]=dict(visits=[6,8,6],unread=20,oneAnimation=True,afterSeen=3,autoRepeatAfterReload=False,otherDeviceSeen=True)
    tell("real touch 6+8+6 across three days, one pour, next 3 only, no replay after reload")
    for t in (a,y):t.close()

def retention():
    for name in ("妈妈","yoyo"):make(name)
    g=copy.deepcopy(facts["garden"])
    g["pots"]=[dict(id=f"lotus-{i}",seed="lotus",water=0,last="") for i in range(32)]
    owner=Player("yoyo",g)
    guest=Player("妈妈")
    owner.enter_room()
    p=owner.page
    pots=guest.actor("garden.view",owner)["garden"]["pots"]
    batches=[7,6,1,2,3,1,2,3,4,1]
    index=0
    for n in batches:
        for _ in range(n):
            guest.interact(owner,"water",house=0,index=index,plant=pots[index]["id"])
            index+=1
        with p.expect_response(lambda r:r.url.endswith("/api/friends") and r.request.post_data_json["action"]=="seen") as ack:
            owner.touch("friends")
        assert ack.value.ok
        assert p.locator(".pour em").inner_text()==str(n)
        assert not p.locator(".visit-arrow").count()
        if index<sum(batches):owner.press("close")
    owner.touch("list")
    owner.touch("history")
    for i,n in enumerate(reversed(batches[-8:])):
        expect(p.locator(".visit-report h2")).to_contain_text(f"{i+1} / 8")
        assert p.locator(".pour em").inner_text()==str(n)
        visible(p)
        if i==0:owner.shot("latest-eight",1250)
        if i<7:owner.touch("next")
    expect(p.locator(visit("next"))).to_be_disabled()
    owner.press("close")
    owner.reload_home()
    owner.enter_room()
    owner.touch("friends")
    owner.waiting(".friend-list")
    owner.touch("history")
    expect(p.locator(".visit-report h2")).to_contain_text("1 / 8")
    assert sum(pot["water"] for pot in owner.saved()["pots"])==sum(batches)
    checks["retention"]=dict(opened=len(batches),kept=batches[-8:][::-1],watered=index)
    tell("ten opened visits, only eight available for manual replay, all plants watered")
    guest.close()
    owner.close()

def voice():
    make("yoyo")
    make("小花")
    words=json.loads(subprocess.check_output(["node","--input-type=module","-e",
       "import {friendWords} from './src/friend-lines.js';console.log(JSON.stringify(friendWords))"],encoding="utf8"))
    assert all(manifest.get(s) for s in words.values())
    g=copy.deepcopy(facts["garden"])
    g['gifts']=[{'id':"gift-9000","from":"小花","seed":"sunflower"}]
    a=Player("yoyo",g)
    p=a.page
    def clip(key):
        p.wait_for_function("file=>__clips.includes(file)",arg=manifest[words[key]])
    a.tap(".home-present")
    a.waiting(".surprise-panel")
    clip("surprise")
    a.touch("sender")
    clip("ribbon")
    # Unrecorded names use the generic clip even when local TTS exists.
    p.evaluate("""()=>{
      window.spoken=[];
      window.voiceList=[{name:'nonlocal',lang:'zh-CN',localService:false}];
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}},configurable:true});
      Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voiceList,
        cancel(){},speak(u){spoken.push([u.text,u.voice?.name]);queueMicrotask(()=>u.onend?.())}},configurable:true});
    }""")
    a.touch("sender")
    clip("ribbon")
    assert not p.evaluate("spoken.length")
    p.evaluate("__clips.length=0;voiceList.push({name:'local',lang:'zh-CN',localService:true})")
    a.touch("sender")
    clip("ribbon")
    assert not p.evaluate("spoken.length")
    a.touch("take-out")
    clip("place")
    a.tap(stand(1));a.waiting(stand(1)+" .pot-sender")
    clip("placed")
    a.tap(stand(1))
    p.evaluate("__clips.length=0")
    p.locator(".detail-sender").evaluate("""el=>{window.targetRect=el.getBoundingClientRect()}""")
    b=p.evaluate("({x:targetRect.left+targetRect.width/2,y:targetRect.top+targetRect.height/2})")
    p.touchscreen.tap(b["x"],b["y"])
    p.wait_for_function("__clips.length>0")
    assert not p.evaluate("spoken.length")
    a.tap(".nursery-modal "+tool("listen"))
    assert not p.evaluate("spoken.length")
    a.press("close")
    a.press("home")
    a.tap("[data-act=mute]")
    before=p.evaluate("[spoken.length,__clips.length]")
    a.enter_room()
    a.tap(stand(1))
    a.tap(".nursery-modal "+tool("listen"))
    assert p.evaluate("[spoken.length,__clips.length]")==before
    a.close()
    guest=Player()
    guest.enter_room()
    guest.touch("friends")
    guest.waiting(".friend-note")
    guest.touch("login")
    guest.page.locator("dialog [name=name]").fill("小花")
    guest.page.locator("dialog [name=password]").fill(password)
    guest.tap('dialog button[type=submit]')
    guest.page.locator("dialog").wait_for(state="hidden")
    guest.waiting(".nursery")
    guest.touch("friends")
    guest.waiting('.friend-door')
    assert guest.find("yoyo").is_visible()
    assert not guest.find("小花").count()
    checks["voice"]=dict(lines=len(words),nameOnDevice=False,nonlocalSilent=True,muted=True,
       actualWebAudio=guest.page.evaluate("!!(window.AudioContext||window.webkitAudioContext)"),guestLogin=True)
    tell("guest login, local MP3, generic fallback, no device speech, mute",checks['voice'])
    guest.close()

def botanical():
    """A pre-packet recipient can open a new flower and share it across devices."""
    for name in ["妈妈","爸爸"]:make(name)
    own=copy.deepcopy(facts["garden"])
    own["pots"]=[None]*8+[False]*24
    old=copy.deepcopy(own)
    old.pop("gardenGift")
    for k in facts["gardenSeeds"]:del old["seeds"][k]
    own["pots"][0]=mature("cherry",0)
    mom=Player("妈妈",own)
    dad=Player("爸爸",old)
    mom.go("爸爸")
    mom.touch("give")
    mom.stroke_to(visit("flower"),visit("deliver"),slow=True)
    mom.no_panel()
    assert not mom.saved()["pots"][0] and mom.state()["balance"]==3
    assert dad.saved()["gifts"][0]["seed"]=="cherry"
    dad.reload_home()
    dad.tap(".home-present")
    dad.waiting(".surprise-panel")
    dad.page.wait_for_function("clip=>__clips.includes(clip)",arg=manifest["妈妈送你一朵樱花！"])
    dad.shot("cherry-gift",1180)
    dad.touch("take-out")
    dad.tap(stand(1))
    dad.waiting(stand(1)+" .pot-sender")
    dad.press("home")
    expect(dad.page.locator(".player-pill")).to_contain_text("已同步")
    dad.close()
    dad=Player("爸爸")
    dad.enter_room()
    g=dad.saved()
    assert g["gardenGift"] and g["seeds"]["cherry"]==1 and not g["gifts"]
    assert g["pots"][1]["from"]=="妈妈" and "cherry" in g["album"]
    dad.tap(stand(1))
    dad.shot("cherry-signed",450)
    dad.press("close")
    dad.press("home")
    mom.reload_home()
    mom.go("爸爸")
    mom.tap(stand(1))
    mom.touch("flower")
    mom.touch("deliver")
    mom.no_panel()
    dad.reload_home()
    dad.tap(".home-present")
    dad.waiting(".visit-report")
    dad.page.wait_for_function("clip=>__clips.includes(clip)",arg=manifest["妈妈来摘了一朵樱花！"])
    dad.shot("cherry-picked",1170)
    assert dad.saved()["pots"][1] is None and dad.state()["balance"]==3
    assert mom.state()["balance"]==3+facts["flowers"]["cherry"]["yieldCount"]
    assert mom.state()["ledger"][-1]["seed"]=="cherry"
    assert len(mom.state()["ledger"])==2
    checks["botanical"]=dict(legacy=True,replica=True,seed="cherry",sharedVoice=True,harvestOnce=True)
    tell("New flower in old profile, second device and single paid harvest",checks["botanical"])
    mom.close()
    dad.close()

def bunch():
    for name in ["爸爸","妈妈","yoyo"]:make(name)
    g=copy.deepcopy(facts["garden"])
    g["pots"]=[None]*8+[False]*24
    g["pots"][7]=mature("moon",7)
    y=Player("yoyo",g)
    g["pots"][:7]=[mature(k,i) for i,k in enumerate(("gold","rose","banana","tulip","grape","number100","sunflower"))]
    dad=Player("爸爸",g)
    m=copy.deepcopy(facts["garden"])
    m["pots"][0]=mature("moon",0)
    mom=Player("妈妈",m)
    def heard(t,line):
        assert line in manifest,line
        t.page.wait_for_function("file=>__clips.includes(file)",arg=manifest[line])
    dad.go("yoyo")
    dad.touch("give")
    dad.tap('[data-item="0"]')
    dad.tap('[data-item="1"]')
    dad.tap('[data-item="0"]')
    dad.tap('[data-item="2"]')
    dad.tap('[data-item="3"]')
    dad.touch("next")
    dp=dad.page
    assert dp.locator(".chosen-samples button").count()==3
    dad.tap('[data-remove="3"]')
    dad.tap('[data-item="4"]')
    dad.tap('[data-item="5"]')
    dad.tap('[data-item="6"]')
    dad.shot("choosing-five",320)
    assert dp.locator(".chosen-samples button").count()==5
    assert "5" in dp.locator(visit("deliver")).inner_text()
    assert not y.saved().get("gifts")
    dad.repeat_position(visit("deliver"),3)
    dad.no_panel()
    assert len(y.saved()["gifts"])==5
    assert [i for i,p in enumerate(dad.saved()["pots"]) if p]==[0,3,7]
    assert dad.state()["balance"]==3
    mom.go("yoyo")
    mom.touch("give")
    mom.stroke_to(visit('flower'),visit('deliver'))
    mom.no_panel()
    assert len(y.saved()["gifts"])==6
    y.reload_home()
    p=y.page
    assert '2位朋友' in p.locator(".home-present").inner_text()
    y.shot("two-families",330)
    y.tap(".home-present")
    y.waiting('[data-group="1"]')
    y.shot("separate-boxes",320)
    y.tap('[data-group="0"]')
    assert p.locator('[data-gift]').count()==5
    y.shot("five",910)
    heard(y,"爸爸送你五朵花！")
    y.tap('[data-gift="4"]')
    y.shot("dads-flower",1250)
    heard(y,"爸爸送你一朵向日葵！")
    y.touch("to-bunch")
    y.touch("senders")
    y.tap('[data-group="1"]')
    y.shot("mom-moon",1380)
    heard(y,"妈妈送你一朵月亮花！")
    y.touch("to-bunch")
    y.tap('[data-group="0"]')
    y.tap('[data-gift="0"]')
    y.touch("take-out")
    for i in range(5):
        assert p.locator(visit("received")).count()==1
        assert p.locator(visit("put-back")+" .left-in-box").inner_text()==str(5-i)
        if i==2:y.shot("carry-next",330)
        y.tap(stand(i))
        y.waiting(stand(i)+' .pot-sender')
    assert not p.locator(visit("received")).count()
    y.touch("gifts")
    y.touch("take-out")
    y.tap(stand(5))
    y.shot("six-signed",800)
    y.press("home")
    expect(p.locator(".player-pill")).to_contain_text("已同步")
    assert [v["from"] for v in y.saved()["pots"][:6]]==["爸爸"]*5+["妈妈"]
    assert not y.saved()["gifts"]
    # The account name on the screen remains yoyo. The playable clip uses 呦呦.
    y.go("妈妈")
    y.touch("give")
    y.tap('[data-item="0"]')
    y.touch("deliver");y.no_panel()
    mom.reload_home()
    mom.tap('.home-present')
    mom.waiting(".surprise-panel")
    mom.shot("yoyo-sends",1200)
    assert 'yoyo' in mom.page.locator('.grow-head').inner_text()
    heard(mom,"呦呦送你一朵玫瑰！")
    mom.press("close")
    mom.go("yoyo")
    mom.tap(stand(7));mom.touch("flower");mom.touch("deliver");mom.no_panel()
    y.press("home")
    y.touch("friends")
    y.waiting('.visit-report')
    y.shot('mom-picks',1200)
    heard(y,"妈妈来摘了一朵月亮花！")
    assert p.locator(".pluck em").inner_text()=="1"
    checks["bunch"]=dict(twoSenders=True,selectedOverPages=5,sendOnce=True,continuous=5,
      namedClips=all(k in manifest for k in ["妈妈送你一朵月亮花！","爸爸送你五朵花！","爸爸送你一朵向日葵！","呦呦送你一朵玫瑰！","妈妈来摘了一朵月亮花！"]))
    for t in y,dad,mom:t.close()
    tell("combined family presents and spoken names passed",checks['bunch'])

def multi(rooms=3,empty=None):
    g=copy.deepcopy(facts["garden"])
    kinds=["sunflower","moon","rose","apple","number100","number20","lotus","tulip"]
    racks=[[mature(kinds[i%8],32*h+i) for i in range(32)] for h in range(rooms)]
    if empty is not None:racks[empty][2]=None
    g.update(version=4,pots=racks[0],extraRooms=racks[1:])
    return g

def layout():
    long="花房里的小朋友甲乙丙丁一二三四五六七八九十号"
    people=["星星",long,"小花园","yoyo7","月团团","大宝","爷爷"]
    for name in people:make(name)
    rack=multi(3,2)
    rack["gifts"]=[{"id":"gift-99999"+str(i),"from":long,"seed":seed} for i,seed in enumerate(["number100","rose","moon"])]
    host=Player(long,multi(4))
    a=Player("星星",rack)
    p=a.page
    sizes=[(760,360),(844,390),(1024,650),(1024,768),(1133,744),(1180,820),(1366,1024)]
    results=[]
    problems=[]
    def measure(name):
        for w,h in sizes:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(100)
            if (w,h) in [(760,360),(1024,768)]:a.shot(f'{name}-{w}x{h}')
            try:
                if name=="banner":
                    assert p.evaluate("""()=>[...document.querySelectorAll('.topbar button')].every(el=>{
                      const r=el.getBoundingClientRect();
                      return r.left>=0&&r.right<=innerWidth+1 && r.height>=43 && r.width>=43
                    })""")
                    continue
                short=visible(p)
                assert p.evaluate("""()=>[...document.querySelectorAll('.nursery-modal section,.nursery-base header')].every(el=>{
                 const r=el.getBoundingClientRect()
                 return r.top>=-1 && r.bottom<=innerHeight+1 && r.left>=-1 && r.right<=innerWidth+1 && el.scrollWidth<=el.clientWidth+1
                })""")
                results.append(dict(screen=name,size=[w,h],minTarget=round(short,2)))
            except AssertionError as e:
                problems.append([name,w,h,str(e)])
        p.set_viewport_size(dict(width=1024,height=650))
        wait_ui(a)
    measure('banner')
    a.enter_room()
    measure('three-rooms')
    a.touch('gifts')
    measure("group")
    a.touch("single")
    measure('present')
    a.touch("take-out")
    assert p.locator('.nursery').get_attribute('data-current-house')=='3'
    measure('receiving')
    a.tap(stand(2))
    a.tap(stand(2))
    measure('number')
    a.press("close")
    a.touch('gifts')
    a.touch("single")
    assert "留在礼盒" in p.locator(visit('take-out')).inner_text()
    measure("full")
    a.touch("take-out")
    a.touch("friends")
    measure('doors')
    a.touch('next')
    assert a.find("爷爷").is_visible()
    a.touch('prev')
    a.find(long).tap()
    a.waiting(".visiting")
    measure('away')
    a.tap(room(4))
    a.tap(stand(4))
    measure('take')
    a.press("close")
    a.touch("give")
    measure('send')
    for i in (0,1,2,3):a.tap(f'[data-item="{i}"]')
    measure('many')
    a.touch("next")
    for i in (4,5,6):a.tap(f'[data-item="{i}"]')
    a.touch("more-selected")
    assert p.locator(".chosen-samples button").count()==6
    measure("seven-chosen")
    for _ in range(22):a.touch("next")
    assert p.locator('[data-item="95"]').is_visible()
    a.press("close")
    a.press("home")
    assert p.locator('.nursery').get_attribute('data-current-house')=='3'
    a.press("home")
    expect(p.locator(".player-pill")).to_contain_text("已同步")
    # Two people, a full shelf, gifts, a whole-house drink and a basket
    # with all eight varieties are visible together on the same device.
    more=Player("爷爷")
    data=a.state()
    for pot in data['pet']['nursery']['pots'][:12]:
        pot.update(water=0,last="")
    a.save(data)
    snap=more.actor("garden.view",a)["garden"]
    more.interact(a,"water",house=0,index=0,plant=snap['pots'][0]['id'])
    host.interact(a,"water",house=0,index="all")
    for i in range(12):
        pot=snap["extraRooms"][0][i]
        host.interact(a,"pick",house=1,index=i,plant=pot['id'])
    a.reload_home();a.enter_room()
    a.waiting('[data-visit=friends] i')
    measure("badges")
    a.touch("friends")
    a.waiting('.visit-report')
    assert p.locator(".pour em").inner_text()=="1"
    assert '11' in p.locator(".pour small").inner_text()
    assert p.locator(".pluck em").inner_text()=="12"
    measure("activity")
    a.touch("kinds")
    measure('flowers')
    a.touch("next")
    assert p.locator(".basket-items [data-visit=identify]").count()==2
    a.touch("report-back")
    a.touch("list")
    measure("history")
    more.close()
    a.close();host.close()
    (out/"geometry.json").write_text(json.dumps(dict(results=results,problems=problems),indent=2,ensure_ascii=False),encoding="utf8")
    assert not problems,problems
    checks["layout"]=dict(cases=len(results),sizes=sizes,smallest=min(r["minTarget"] for r in results),longName=long,full=True,thirdRoomAuto=True)
    tell("seven sizes passed",checks["layout"])

def run(suite):
    global base,browser,admin,proc
    known.clear()
    if engine=="webkit":os.environ["PLAYWRIGHT_BROWSERS_PATH"]=str(ROOT/".tools/pw-browsers")
    with tempfile.TemporaryDirectory(prefix="flower-visits-") as d:
        env=dict(os.environ,PORT="0",AOAO_DATA=d,AOAO_PREVIEW_HOST="127.0.0.1",AOAO_SETUP_SHA256="",NODE_ENV="development")
        cmd=["node","scripts/serve.mjs"]
        if suite=="days":
            cmd=["node","--input-type=module","-e","""
              import { mock } from 'node:test';
              import { createInterface } from 'node:readline';
              mock.timers.enable({apis:['Date'],now:Date.parse('2031-01-01T04:00:00Z')});
              await import('./scripts/serve.mjs');
              createInterface({input: process.stdin}).on('line', line=>{
                if(line!=='next')return;
                mock.timers.tick(86400000);
                console.log(new Date().toISOString().slice(0,10));
              });
            """]
        proc=subprocess.Popen(cmd,cwd=ROOT,env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
        try:
            base="http://"+proc.stdout.readline().split()[-1]
            assert base.startswith("http://127.0.0.1:")
            with sync_playwright() as pw:
                admin=pw.request.new_context()
                post(admin,"/manage/open",dict(password=secrets.token_hex(16)))
                browser=getattr(pw,engine).launch()
                try:
                    {f.__name__:f for f in [play,layout,reports,safety,fault,days,voice,bunch,retention,botanical]}[suite]()
                    assert not errors,errors
                    (out/"checks.json").write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding="utf8")
                except Exception:
                    tell("errors",errors)
                    for i,context in enumerate(browser.contexts):
                        for p in context.pages:
                            try:p.screenshot(path=out/f"error-{i}.png",timeout=3000)
                            except Exception:pass
                    raise
                finally:
                    browser.close()
                    admin.dispose()
        finally:
            proc.terminate()
            proc.wait(timeout=10)
if __name__=="__main__":
    for suite in suites:run(suite)
