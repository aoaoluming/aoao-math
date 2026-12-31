"""Touch the 12 sheets in quiet, disposable browser profiles."""
from pathlib import Path
import copy
import sys
from adventure_replay import ROOT, game, record
from nursery_replay import (House, facts, names, manifest, position, seed,
                            stand, tool, visible, wait_ui)

NEW = facts["gardenSeeds"]
OLD = [k for k in names if k not in NEW + facts["wishSeeds"] + facts["numberSeeds"]]
SHEETS = ([facts["wishSeeds"]] + [OLD[i:i+12] for i in range(0,48,12)] +
          [facts["numberSeeds"]] + [s["seeds"] for s in facts["gardenSheets"]])
VIEWS = [(1024,768),(760,360),(844,390),(1024,650),(1180,820),(1366,1024)]


def tab(i):
    return f'[data-bookmark="{i}"]'


def card(k):
    return f'[data-specimen="{k}"]'


def check_panel(p):
    size = visible(p)
    faults=p.evaluate("""()=>{
        const r=document.querySelector('[role=dialog]').getBoundingClientRect();
        const inside=(r,w)=>r.top>=w.top-1&&r.bottom<=w.bottom+1&&r.left>=w.left-1&&r.right<=w.right+1;
        const bad=[];
        if(!inside(r,{left:0,right:innerWidth,top:0,bottom:innerHeight}))bad.push("panel");
        for(const node of document.querySelectorAll('.flora-page button span,.grow-instruction,.grow-head h2,.botanical-portrait')){
          if(!node.offsetWidth && !node.getBoundingClientRect().width)continue;
          const b=node.getBoundingClientRect(), c=node.closest("button")?.getBoundingClientRect()||r;
          if(!inside(b,c))bad.push([node.nodeName,node.textContent.slice(0,18),b,c]);
        }
        return bad;
    }""")
    assert not faults,faults[:2]
    return size


def heard(t,k):
    name=facts['nameOf'][k]
    played=t.page.evaluate("__clips.slice(-3)")
    assert manifest[name] in played or name in played,(k,played)


def gallery(t,base,full=False):
    p=t.page
    t.enter_room()
    before=t.state()
    t.press("album")
    screens=[]
    for w,h in VIEWS if full else VIEWS[:1]:
        p.set_viewport_size(dict(width=w,height=h))
        wait_ui(t)
        minimum=1000
        for page,items in enumerate(SHEETS):
            t.tap(tab(page))
            assert p.locator(tab(page)).get_attribute("aria-pressed")=="true"
            got=p.locator("[data-specimen]").evaluate_all("b=>b.map(x=>x.dataset.specimen)")
            assert got==items,(got,items)
            assert p.locator('.botanical-portrait').count()==(0 if page in [0,5] else len(items))
            minimum=min(minimum,check_panel(p))
            assert p.locator(tool("album-next")).is_disabled()==(page==11)
            assert p.locator(tool("album-prev")).is_disabled()==(page==0)
            if w==1024 and h==768 or w==760 and page in (6,8,11):
                t.snap(f"album-{w}-{page}")
            if page in (2,4,6,11):
                for k in {2:["tulip"],4:["hearts","protea"],6:["cherry"],11:["passionflower"]}[page]:
                    t.tap(card(k))
                    assert p.locator(".grow-look h2").inner_text()==names[k]["name"]
                    assert p.locator(tool("choose")).count()==int(k in facts["gardenSeeds"]+["tulip"])
                    minimum=min(minimum,check_panel(p))
                    heard(t,k)
                    if w==1024 and h==768 or w==760 and k in ["cherry","passionflower"]:
                        t.snap(f"{k}-{w}")
                    t.press("book-back")
                    assert p.locator(tab(page)).get_attribute("aria-pressed")=="true"
        t.press("album-prev")
        assert p.locator(tab(10)).get_attribute("aria-pressed")=="true"
        t.press("album-next")
        screens.append(dict(view=[w,h],minButton=minimum))
    t.tap(tab(6))
    t.tap(card("cherry"))
    t.tap(".grow-look [data-grow=listen]")
    heard(t,"cherry")
    t.press("touch")
    t.press("choose")
    assert p.locator(seed("cherry")).get_attribute("aria-pressed")=="true"
    assert t.saved() is None
    assert p.locator(".can-plant [data-kind=empty]").count()==5
    t.snap("selected")
    t.tap(seed("cherry"))
    t.press("home")
    assert before["ledger"]==t.state()["ledger"] and t.saved() is None
    return dict(views=screens,cards=len(names),unwritten=True,
                webAudio=p.evaluate("!!(window.AudioContext||window.webkitAudioContext)"))


def migration(t,base):
    p=t.page
    # Version 4, partially used seed inventory, a full first room and gifts.
    g=copy.deepcopy(facts["garden"])
    g.pop("gardenGift")
    for k in NEW: del g["seeds"][k]
    g["seeds"].update(gold=0,rose=2)
    g["pots"]=[x if x else None for x in g["pots"]]
    g.update(version=4,extraRooms=[[None]*8+[False]*24],misses=1,
             drops=3,day="2029-12-29",pool=["bells","iris"],
             gifts=[dict(id="gift-51",seed="moon",**{"from":"妈妈"})])
    t.setup(base,garden=g)
    t.tap("[data-house='2']")
    t.press("album")
    t.tap(tab(11))
    t.tap(card("passionflower"))
    t.repeat_position(tool("choose"),2)
    assert t.saved()==g
    chosen=seed("passionflower")
    assert p.locator(chosen).get_attribute("aria-pressed")=="true"
    if t.cdp:
        t.stroke_to(chosen,stand(4),slow=True,cancel=True,second=True)
        assert t.saved()==g
        t.stroke_to(chosen,stand(12),delay=350)
        assert t.saved()==g
        t.abort_write()
        t.stroke_to(chosen,stand(4))
        t.waiting(".saving-error")
        assert t.saved()==g
        t.again()
        assert t.saved()==g
        t.press("album")
        t.tap(tab(11))
        t.tap(card("passionflower"))
        t.press("choose")
    t.stroke_to(chosen,stand(4),offset=(14,-11),slow=True,second=bool(t.cdp))
    after=t.saved()
    assert after["extraRooms"][0][4]["seed"]=="passionflower"
    assert after["seeds"]["passionflower"]==0 and after["gardenGift"]
    assert all(after["seeds"][k]==1 for k in NEW[:-1])
    for key in ["version","day","pool","pots","album","gifts","misses","drops"]:
        assert after[key]==g[key],key
    assert all(after["seeds"][k]==n for k,n in g["seeds"].items())
    t.press("undo")
    t.again()
    assert t.saved()["seeds"]["passionflower"]==1
    t.show_seed("passionflower")
    t.stroke_to(chosen,stand(1),offset=(-13,9))
    t.press("water")
    t.again()
    assert t.saved()["extraRooms"][0][1]["water"]==1 and t.saved()["pots"]==g["pots"]
    assert t.saved()["seeds"]["passionflower"]==0
    t.press("album")
    t.tap(tab(11))
    t.tap(card("passionflower"))
    assert not p.locator(tool("choose")).count()
    t.press("book-back")
    t.press("close")
    assert not [e for e in t.state()["events"] if e["type"] in ["attempt","hint"]]
    return dict(fourthVersion=True,giftOnce=True,unspent=True,rollbackAndCancel=bool(t.cdp),
                selectedRoom=2,secondFinger=bool(t.cdp))


def grow(t,base):
    p=t.page
    g=copy.deepcopy(facts["garden"])
    g.update(pots=[None]*32,extraRooms=[[None]*32],version=4,album=[])
    t.setup(base,garden=g)
    before=t.state()
    for house in [0,1]:
        if house:t.tap("[data-house='2']")
        for i,k in enumerate(NEW[house*32:(house+1)*32]):
            t.press("album")
            index=next(j for j,sheet in enumerate(SHEETS) if k in sheet)
            t.tap(tab(index))
            t.tap(card(k))
            heard(t,k)
            assert not p.locator(tool("harvest")).count()
            assert p.locator(tool("choose")).count()==1
            previous=position(p,tool("choose"))
            t.press("choose")
            assert p.locator(seed(k)).get_attribute("aria-pressed")=="true"
            if i%6==0:
                t.stroke_to(seed(k),stand(i),offset=(8,-9),slow=i==0)
            else:
                t.tap(stand(i))
            garden=t.saved()
            assert garden["seeds"][k]==0,(k,i,previous,position(p,stand(i)))
            pots=garden["extraRooms"][0] if house else garden["pots"]
            assert pots[i]["seed"]==k
        t.press("album")
        t.tap(tab(0))
        t.tap(card("rainbow"))
        assert not p.locator(tool("choose")).count()
        t.press("book-back")
        t.press("close")
        t.snap("sown-"+str(house+1))
    for d in range(1,6):
        t.day(d)
        for h in [0,1]:
            t.tap(f'[data-house="{h+1}"]')
            t.press("water")
            first=t.saved()
            t.press("water")
            assert t.saved()==first
            for j,rack in enumerate([first["pots"],first["extraRooms"][0]]):
                for i,plant in enumerate(rack):
                    k=NEW[j*32+i]
                    age=min(d-int(j>h),names[k]["days"])
                    assert plant["water"]==age,(h,k,d,plant)
                    assert (k in first["album"])==(age==names[k]["days"])
            p.wait_for_timeout(520)
            t.snap(f"room-{h+1}-day-{d}")
        if d in [2,5]:
            t.again()
            assert t.saved()==first
    assert len(t.saved()["album"])==64
    t.press("album")
    for i in range(6,12):
        t.tap(tab(i))
        assert p.locator('[data-grown=true][data-specimen]').count()==len(SHEETS[i])
    t.snap("all-grown")
    t.press("close")
    t.tap(stand(31))
    t.press("touch")
    t.press("close")
    assert t.saved()==first
    t.tap(stand(31))
    t.repeat_position(tool("harvest"))
    if p.locator(".nursery-modal").count(): t.press("close")
    t.again()
    s=t.state()
    assert s["balance"]==before["balance"]+names[NEW[-1]]["yieldCount"]
    assert s["ledger"][:-1]==before["ledger"]
    assert s["ledger"][-1]["seed"]==NEW[-1]
    assert not s["pet"]["nursery"]["extraRooms"][0][31]
    assert len(t.saved()["album"])==64 and not s["runs"]
    assert not [e for e in s["events"] if e["type"] in ["attempt","hint"]]
    return dict(sown=64,rooms=2,flowerNames=64,days=5,album=64,receipts=1)


if __name__ == "__main__":
    out=Path(sys.argv[1])
    engine=sys.argv[2]
    methods=sys.argv[3].split(",")
    target=sys.argv[4] if len(sys.argv)>4 else ""
    results=[]
    with game(engine,target) as (browser,base):
        if target=="file":base=(ROOT/"release/index.html").as_uri()
        if target=="preview":base="http://localhost:4174/"
        for name in methods:
            t=House(browser,base,out/name,1024,768)
            t.page.set_default_timeout(8000)
            try:
                result={"tour":gallery,"layout":lambda t,b:gallery(t,b,True),
                        "growth":grow,"migration":migration}[name](t,base)
                assert not t.offline_requests
                results.append(dict(method=name,engine=engine,**result))
                record(out,results)
                print("PASS",results[-1],flush=True)
            except Exception:
                t.snap("failure")
                print("ERROR",t.errors,flush=True)
                raise
            finally:
                t.close()
