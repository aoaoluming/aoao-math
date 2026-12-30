"""Exercise room purchases and independent watering with isolated guests."""
import copy
import json
from pathlib import Path
import sys
from adventure_replay import ROOT, game, record
from nursery_replay import House, facts, manifest, position, seed, stand, tool, visible, wait_ui


def rack(owned):
    return [None]*owned+[False]*(32-owned)


def garden(owned=32, rooms=1):
    g=copy.deepcopy(facts['garden'])
    g['pots']=rack(owned if rooms==1 else 32)
    if rooms>1:
        g.update(version=4,extraRooms=[rack(32) for _ in range(rooms-2)]+[rack(owned)])
    return g


def room(i):
    return f'[data-house="{i}"]'


def shot(t,name,delay=0):
    p=t.page
    if delay:p.wait_for_timeout(delay)
    p.screenshot(path=t.out/(name+'.jpg'),quality=88,type="jpeg")
    return visible(p)


def current(t,i):
    assert t.page.locator('.nursery').get_attribute('data-current-house')==str(i)
    assert t.page.locator(room(i)).get_attribute('aria-pressed')=='true'
    assert t.page.locator('[data-slot]').count()==32


def walk(t,base):
    p=t.page
    t.setup(base,extra=174,garden=garden(31))
    add=p.locator(tool('add-house'))
    assert not add.count()
    shot(t,"one-left")
    t.tap(stand(31))
    t.press('buy')
    assert t.state()['balance']==171 and add.count()==1
    assert p.locator('[data-kind=empty]').count()==32
    shot(t,"at-limit")
    before=t.state()
    t.repeat_position(tool('add-house'),3)
    assert t.state()==before
    t.waiting(tool("buy-house"))
    assert p.locator('.empty-row svg').count()==8
    assert '128' in p.locator('.room-cost').inner_text()
    assert '128' in p.locator(tool('buy-house')).inner_text()
    assert '128' in add.inner_text()
    shot(t,'offer')
    t.press("no")
    assert t.state()==before
    t.tap(seed('moon'))
    t.tap(stand(1))
    before=t.state()
    t.press('add-house')
    t.repeat_position(tool("buy-house"),2)
    wait_ui(t)
    after=t.state()
    assert after['balance']==43 and after['ledger'][:-1]==before['ledger']
    assert after['ledger'][-1]['amount']==-128 and after['ledger'][-1]['kind']=='flower-room'
    assert after['pet']['nursery']['extraRooms']==[rack(8)]
    for key in ('seeds','album','pool','misses','drops','pots','day','newest'):
        assert after['pet']['nursery'][key]==before['pet']['nursery'][key]
    current(t,2)
    assert not add.count()
    assert p.locator('[data-kind=empty]').count()==8
    assert p.locator(stand(8)+' .new-pot').count()==1
    assert not p.locator('.nursery-modal').count()
    shot(t,'new',620)
    t.press('numbers')
    t.tap('[data-specimen=number100]')
    t.press('choose')
    t.tap(stand(1))
    assert p.locator(room(1)).get_attribute("data-dry")=='1'
    assert p.locator(room(2)).get_attribute("data-dry")=='1'
    shot(t,'both-dry',500)
    t.press('water')
    g=t.saved()
    assert g['pots']==before['pet']['nursery']['pots']
    assert g['extraRooms'][0][1]['water']==1
    assert p.locator(room(1)).get_attribute("data-dry")=='1'
    assert p.locator(room(2)).get_attribute("data-dry")=='0'
    assert p.locator(tool('water')).get_attribute('data-count')=='0'
    shot(t,'only-two',920)
    t.press('water')
    assert t.saved()==g
    t.tap(room(1))
    current(t,1)
    assert not add.count()
    assert p.locator(tool('water')).get_attribute('data-count')=='1'
    shot(t,'back-one',320)
    assert p.locator(stand(1)).get_attribute('data-plant')=='moon'
    t.tap(stand(1))
    assert t.saved()['pots'][1]['water']==1 and t.saved()['extraRooms']==g['extraRooms']
    t.tap(room(2))
    t.again()
    current(t,2)
    assert p.locator(stand(1)).get_attribute('data-plant')=='number100'
    assert t.state()['balance']==43
    assert not [e for e in t.state()['events'] if e['type'] in ('attempt','hint')]
    return dict(visibleAt32=True,emptyCounts=True,cancel=True,doubleTapDebit=128,initialPots=8,
                waterInSameSlot=[0,1],otherManual=True,refresh=True,remaining=43)


def compact(t,base):
    p=t.page
    p.set_viewport_size(dict(width=760,height=360))
    t.setup(base,extra=125,garden=garden(32,3))
    assert p.locator(tool("add-house")).count()==1
    shot(t,'three')
    t.press("add-house")
    shot(t,'short')
    assert p.locator(tool('buy-house')).is_disabled()
    assert p.locator('.missing-carrots').inner_text()=='还差 2 根'
    t.repeat_position(tool('buy-house'),3)
    assert t.state()['balance']==128
    t.press("close")
    t.setup(base,extra=6,garden=garden(32,3))
    t.press("add-house")
    shot(t,"buy-four")
    t.press("buy-house")
    current(t,4)
    shot(t,'four',550)
    assert t.state()['balance']==6
    assert not p.locator(tool('add-house')).count()
    return dict(fourHouses=True,reserve=True,remaining=t.state()['balance'])


def safety(t,base):
    assert t.cdp
    p=t.page
    g=garden(32,2)
    g['pots'][0]=dict(id='first',seed='tulip',water=0,last='')
    g['extraRooms'][0][0]=dict(id='second',seed='number0',water=0,last='')
    t.setup(base,extra=134,garden=g)
    before=t.state()
    t.stroke_to(room(2),room(1),slow=True)
    current(t,1)
    t.stroke_to(room(2),room(2),cancel=True)
    current(t,1)
    t.stroke_to(room(2),room(2),second=True)
    current(t,2)
    t.stroke_to(stand(0),room(1),slow=True,second=True)
    current(t,2)
    t.stroke_to(stand(0),stand(1),cancel=True)
    assert t.state()==before
    # The first pointer owns the watering can, even with a second touch on another roof.
    a=position(p,tool('water'))
    b=position(p,room(1))
    t.send("Start",[a])
    t.send("Start",[a,dict(b,id=1)])
    t.send("End",[])
    wait_ui(t)
    current(t,2)
    assert t.saved()['pots']==before["pet"]["nursery"]["pots"]
    assert t.saved()['extraRooms'][0][0]['water']==1
    before=t.state()
    t.press('add-house')
    t.stroke_to(tool('buy-house'),tool('no'),slow=True)
    assert p.locator(".room-shop").is_visible()
    t.stroke_to(tool('buy-house'),tool('buy-house'),cancel=True)
    for how in ['lost','hide','background']:
        if how=='lost':
            p.locator('.nursery').evaluate("""el=>el.addEventListener('gotpointercapture',
                e=>el.releasePointerCapture(e.pointerId),{once:true})""")
        a=position(p,tool('buy-house'))
        t.send("Start",[a])
        t.send("Move",[dict(a,x=a['x']+6)])
        if how=='hide':
            p.evaluate("window.dispatchEvent(new Event('pagehide'))")
        if how=='background':
            p.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});
                               document.dispatchEvent(new Event('visibilitychange'))}""")
        t.send("End",[])
        if how=='hide':p.evaluate("window.dispatchEvent(new Event('pageshow'))")
        if how=='background':
            p.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
        wait_ui(t)
        assert p.locator(".room-shop").is_visible(),how
        assert t.state()['ledger']==before['ledger']
    for selector in ['.room-budget','.room-gift','.room-reserve',tool('buy-house')]:
        assert p.locator(selector).first.evaluate("""e=>['contextmenu','selectstart','dragstart'].every(
            type=>!e.dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))""")
    p.keyboard.press('Control+a')
    assert not p.evaluate("getSelection().toString() || scrollX || scrollY")
    t.repeat_position(tool("no"),4)
    assert not p.locator('.nursery-modal').count()
    assert t.state()['ledger']==before['ledger']
    t.press('add-house')
    t.repeat_position(tool("buy-house"),5)
    current(t,3)
    assert not p.locator('.nursery-modal').count()
    assert t.state()['balance']==before['balance']-128
    assert t.saved()['extraRooms'][1]==rack(8)
    assert t.saved()['pots']==before['pet']['nursery']['pots']
    assert t.saved()['extraRooms'][0]==before['pet']['nursery']['extraRooms'][0]
    p.emulate_media(reduced_motion='reduce')
    t.tap(room(1))
    assert not p.locator('.flower-rack').first.evaluate("e=>e.getAnimations().length")
    # Fast changes of roof cannot plant, water or charge a second time.
    snapshot=t.state()
    positions=[position(p,room(i)) for i in [3,1,2]]
    for _ in range(10):
        for point in positions:p.touchscreen.tap(point['x'],point['y'])
    current(t,2)
    assert t.state()==snapshot
    return dict(firstPointer=True,dragCancel=True,offTarget=True,lostCapture=True,
                hidden=True,background=True,selectionBlocked=True,rapidConfirm=5,
                roomCharges=1,rapidPages=30,reducedMotion=True)


def midnight(t,base):
    p=t.page
    t.setup(base,extra=125,garden=garden(),fed=2)
    t.day(1,15)
    t.press("add-house")
    assert p.locator(tool('buy-house')).is_enabled()
    assert '0' in p.locator('.room-money').inner_text()
    before=t.state()
    t.day(1,16)
    assert p.locator(tool('buy-house')).is_disabled()
    assert '126' in p.locator('.room-money').inner_text()
    t.repeat_position(tool('buy-house'),3)
    assert t.state()['ledger']==before['ledger']
    assert t.saved()==before['pet']['nursery']
    t.press('no')
    return dict(exact128WhenFed=True,recheckedOnNewDay=True,noDebit=True)


def speech(t,base):
    p=t.page
    def clip(key):
        line=facts['words'][key]
        p.wait_for_function("a=>a.some(x=>__clips.includes(x))",arg=[line,manifest[line]])
    t.setup(base,extra=131,garden=garden())
    t.tap(seed('moon'));t.tap(stand(0))
    t.press("add-house")
    clip('buyHouse')
    t.tap('.room-shop [data-grow=listen]')
    t.press('buy-house')
    clip('newHouse')
    clip('switchHouse')
    t.tap(seed('rainbow'));t.tap(stand(0))
    clip('waterHouse')
    t.press('water')
    clip('otherThirsty')
    for i in [1,2]:
        t.tap(room(i))
        clip('house'+str(i))
    assert not p.evaluate("window.__prompts?.length")
    t.press("home")
    t.tap('[data-act=mute]')
    before=p.evaluate("__clips.length")
    t.enter_room()
    t.tap(room(1))
    t.press('water')
    t.press('listen')
    p.wait_for_timeout(580)
    assert p.evaluate('__clips.length')==before
    return dict(localInstructions=True,replay=True,muted=True,webAudio=p.evaluate("!!(window.AudioContext||window.webkitAudioContext)"))

def bloom(t,base):
    """A busy greenhouse: mixed growth, one mature and one thirsty rack per side."""
    p=t.page
    p.set_viewport_size(dict(width=1180,height=820))
    g=garden(32,3)
    blooms=list(facts['flowers'])
    g["album"]=blooms
    for h,pots in enumerate([g['pots'],*g['extraRooms']]):
        keys=(blooms[12:44] if h==0 else blooms[35:60]+blooms[:7] if h==1 else
              facts['wishSeeds'][:8]+facts['numberSeeds'][:8]+facts['numberSeeds'][8:]+
              facts['wishSeeds'][8:]+['sunflower','lotus','rose','hearts','tulip','daisy','hyacinth'])
        assert len(keys)==32
        for i,key in enumerate(keys):
            days=facts['flowers'][key]['days']
            water=days-1 if i in [7,16,22] else days
            pots[i]=dict(id=f'shelf-{h}-{i}',seed=key,water=water,last='2029-12-31')
    t.setup(base,extra=158,garden=g)
    t.tap(room(3))
    shot(t,'full',340)
    assert p.locator(tool('add-house')).count()==1
    t.press('water')
    assert t.saved()['pots']==g['pots']
    assert t.saved()['extraRooms'][0]==g['extraRooms'][0]
    assert p.locator('[data-kind=ripe]').count()==32
    shot(t,'all-bloom',900)
    t.press('add-house')
    shot(t,'price')
    t.press('buy-house')
    current(t,4)
    shot(t,'fourth',740)
    assert t.state()['balance']==33
    assert not p.locator(tool('add-house')).count()
    t.tap(room(1))
    shot(t,'return',320)
    assert p.locator(tool("water")).get_attribute('data-count')=='3'
    assert p.locator('.nursery-line').inner_text()==facts['words']['waterHouse']
    t.press("water")
    t.tap(room(2));t.press("water")
    assert p.locator('.house-tray i').count()==0
    return dict(occupied=96,fourthBought=True,otherRoomsIntact=True,sameSpecies=True)

def layout(t,base):
    p=t.page
    sizes=[(760,360),(844,390),(1024,650),(1024,768),(1133,744),(1180,820),(1366,1024)]
    t.setup(base,extra=1231,garden=garden(32,3))
    results=[]
    def measure():
        shortest=visible(p)
        assert p.locator('.nursery header').evaluate("""e=>{
          const r=[...e.querySelectorAll('button,.nursery-capacity,.nursery-wallet')].filter(b=>b.offsetWidth)
           .map(b=>b.getBoundingClientRect())
          return r.every((b,i)=>!i||r[i-1].right<=b.left+1)
        }""")
        return shortest
    for w,h in sizes:
        p.set_viewport_size(dict(width=w,height=h))
        wait_ui(t)
        for n in [3,1]:
            t.tap(room(n))
            current(t,n)
        t.waiting(tool('add-house'))
        shot(t,f"third-{w}",300)
        shortest=measure()
        t.press("add-house")
        shortest=min(shortest,shot(t,f"offer-{w}"))
        assert p.locator(".room-shop").evaluate("""e=>{
          const r=e.getBoundingClientRect();
          return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth
        }""")
        t.press("close")
        results.append(dict(view=[w,h],minButton=round(shortest,1)))
    t.press("add-house")
    t.press("buy-house")
    for case,(w,h) in zip(results,sizes):
        p.set_viewport_size(dict(width=w,height=h))
        wait_ui(t)
        for n in [1,2,3,4]:
            t.tap(room(n))
            current(t,n)
        shot(t,f"four-{w}",300)
        case['minButton']=min(case['minButton'],round(measure(),1))
        case['homeGap']=round(p.locator(room(1)).bounding_box()['x']-
            p.locator(tool("home")).evaluate('e=>e.getBoundingClientRect().right'),1)
        assert case['homeGap']>=15
        assert not p.locator(tool("add-house")).count()
    assert t.state()['balance']==1106
    return dict(layouts=results)


def failures(t,base):
    p=t.page
    t.setup(base,extra=127,garden=garden())
    before=t.state()
    for action in ('add-house','water'):
        if action=='add-house':
            t.press(action)
            t.abort_write()
            t.press("buy-house")
        else:
            t.tap(seed("moon"))
            t.tap(stand(0))
            before=t.state()
            t.abort_write()
            t.press(action)
        t.waiting(".saving-error")
        shot_target=t.out/(action+"-failed.jpg")
        p.screenshot(path=shot_target,quality=77,type='jpeg')
        p.evaluate("window.dispatchEvent(new Event('pagehide'))")
        p.evaluate("window.dispatchEvent(new Event('pageshow'))")
        assert t.state()==before
        with p.expect_download() as export:
            t.tap('#emergency')
        backup=json.loads(export.value.path().read_text("utf8"))
        for key in ['balance','ledger','pet']:
            assert backup[key]==before[key],key
        t.again()
        assert t.state()['ledger']==before['ledger']
        assert t.saved()==before['pet']['nursery']
        if action=='add-house':
            t.press('add-house')
            t.press('buy-house')
            current(t,2)
        else:
            current(t,2)
            t.press('water')
            assert t.saved()['extraRooms'][0][0]['water']==1
            assert t.saved()['pots']==before['pet']['nursery']['pots']
    assert t.state()['balance']==2
    assert len([e for e in t.state()['ledger'] if e.get('kind')=='flower-room'])==1
    return dict(failedRoomRollback=True,failedWaterRollback=True,backup=True,retryOnce=True)


def all_rooms(t,base):
    """Buy every pot, preserve the original collection and use the shared seed tray."""
    p=t.page
    t.setup(base,extra=767,garden=garden(8))
    original_album=t.saved()['album']
    for h in range(1,5):
        assert not p.locator(tool("add-house")).count()
        assert p.locator('[data-kind=empty]').count()==8
        for i in range(8,32):
            assert not p.locator(tool("add-house")).count()
            t.tap(stand(i))
            assert str(2 if i<16 else 4 if i<24 else 6) in p.locator(tool('buy')).inner_text()
            t.press('buy')
            assert p.locator(stand(i)).get_attribute('data-kind')=='empty'
        assert p.locator(tool("add-house")).count()==int(h<4)
        if h<4:
            t.press('add-house')
            t.press('buy-house')
            current(t,h+1)
            assert p.locator('[data-kind=stand]').count()==24
            t.tap(room(1))
            assert not p.locator(tool("add-house")).count()
            t.tap(room(h+1))
    s=t.state()
    assert s['balance']==2 and sum(e['amount'] for e in s['ledger'])==2
    assert [e['house'] for e in s['ledger'] if e.get('kind')=='flower-room']==[2,3,4]
    assert len([e for e in s['ledger'] if e.get('kind')=='flower-pot'])==96
    def racks():
        g=t.saved()
        return [g['pots'],*g['extraRooms']]
    assert racks()==[rack(32) for _ in range(4)]
    ids=['number0','number1','number2','number100']
    other=['rainbow','moon','apple','grape']
    for i in range(4):
        t.tap(room(i+1))
        t.press('numbers')
        t.tap(f'[data-specimen="{ids[i]}"]')
        t.press('choose')
        t.tap(stand(2))
        t.show_seed(other[i])
        t.stroke_to(seed(other[i]),stand(10),offset=(12,-11),slow=i==2)
    shot(t,'all-dry',510)
    assert all(p.locator(room(i)).get_attribute("data-dry")=='2' for i in range(1,5))
    # Two independent undo stacks. Moving the third room should not consume
    # the last sow in the fourth, and vice versa.
    t.tap(room(3))
    t.stroke_to(stand(10),stand(17),offset=(15,10))
    t.tap(room(4));t.press("undo")
    assert racks()[2][17]['seed']=='apple' and racks()[3][10] is None
    t.show_seed('grape')
    t.tap(seed('grape'));t.tap(stand(10))
    t.tap(room(3));t.press("undo")
    assert racks()[2][10]['seed']=='apple' and racks()[3][10]['seed']=='grape'
    for i in [2,0,3,1]:
        t.tap(room(i+1))
        before=racks()
        t.repeat_position(tool("water"),3)
        wait_ui(t)
        after=racks()
        for j,(a,b) in enumerate(zip(after,before)):
            if j==i: assert a[2]['water']==a[10]['water']==1
            else: assert a==b
        assert p.locator(tool("water")).get_attribute("data-count")=='0'
        if i==2:shot(t,'third-only',1050)
    t.press("home")
    t.enter_room()
    current(t,2)
    t.again()
    t.day(2)
    t.press('water')
    g=t.saved()
    assert g['album']==[*original_album,'number1'],g['album']
    assert [a[2]['water'] for a in racks()]==[1,2,1,1]
    t.tap(room(1))
    t.tap(stand(2))
    assert [a[10]['water'] for a in racks()]==[1,2,1,1]
    assert [a[2]['water'] for a in racks()]==[2,2,1,1]
    t.tap(stand(2));t.press('harvest')
    assert racks()[0][2] is None and racks()[1][2]['seed']=='number1'
    assert t.state()['ledger'][-1]['house']==1
    assert t.state()['balance']==3
    t.press('numbers')
    assert p.locator('.number-page [data-grown=true]').count()==2
    t.press('close')
    t.tap(room(4))
    t.again()
    current(t,4)
    assert not p.locator(tool("add-house")).count()
    t.day(1);t.press('water')
    assert racks()[3][2]['water']==1
    assert not any(e["type"] in ("hint","attempt") for e in t.state()["events"])
    return dict(owned=128,rooms=4,potDebits=96,roomDebits=3,cost=768,balanceBeforeHarvest=2,
                sharedAlbum=True,sharedSeeds=True,separateUndo=True,selectedOnly=True,singlePot=True,
                harvestOnce=True,backwardsDate=True)


if __name__=="__main__":
    out=Path(sys.argv[1])
    actions=sys.argv[2].split(',')
    engine=sys.argv[3] if len(sys.argv)>3 else "chromium"
    target=sys.argv[4] if len(sys.argv)>4 else ""
    tests=dict(walk=walk,compact=compact,layout=layout,all=all_rooms,failures=failures,
               safety=safety,midnight=midnight,speech=speech,bloom=bloom)
    results=[]
    with game(engine,target) as (browser,base):
        if target=="file":base=(ROOT/"release/index.html").as_uri()
        if target=="preview":base="http://localhost:4174/"
        for name in actions:
            t=House(browser,base,out/name,1024,650)
            t.page.set_default_timeout(8000)
            try:
                result=tests[name](t,base)
                if target=="file":
                    assert not t.offline_requests
                    result["httpRequests"]=0
                results.append(dict(method=name,engine=engine,**result))
                record(out,results)
                print("PASS",results[-1],flush=True)
            except Exception:
                t.snap('failure')
                print("ERROR",name,t.errors,flush=True)
                raise
            finally:t.close()
