"""Verify exactly which rooms are requested, and pay once in an isolated guest."""
from pathlib import Path
from urllib.parse import urlparse
import sys
from adventure_replay import Replay, game, record


def check(t, base):
    p = t.page
    p.set_default_timeout(9000)
    # Seed only a new test profile after leaving the game's save lifecycle.
    p.goto(base+'style.css')
    p.evaluate("""async()=>{
     const db=await import('./src/store.js'),s=await db.openStore();
     s.balance+=15;
     s.ledger.push({kind:"fixture",amount:15});
     await db.write(s);
    }""")
    traffic=[]
    p.on('request',lambda req: traffic.append(Path(urlparse(req.url).path).name) if '/src/packs/' in req.url else None)
    p.goto(base)
    t.welcome()
    before=t.state()
    def loaded(name):
        return any(f.rsplit('-',1)[0]==name for f in traffic)
    def enter(name,selector):
        t.tap(f'[data-act=pet-{name}]')
        t.waiting(selector)
    def back():
        t.tap('[data-act=home]')
        t.waiting('.adventure')
    assert len(set(traffic))==2,traffic
    assert not loaded("dressed-rabbit")
    enter("music", "[data-music-rabbit]")
    t.snap("music")
    assert loaded("companion-duet") and not loaded("pet-companion") and not loaded("dressed-rabbit")
    back()
    enter("garden", ".dew-board")
    assert loaded("dew") and not loaded("moon-create")
    t.tap("[data-dew=home]")
    assert not loaded("nursery")
    enter("nursery", ".flower-rack")
    assert loaded("nursery")
    assert t.page.locator("[data-slot]").count()==32
    t.tap("[data-grow=home]")
    assert not t.state()["pet"].get("nursery")
    count=len(traffic)
    enter("nursery", ".flower-rack")
    assert len(traffic)==count
    t.tap("[data-grow=home]")
    enter("build", ".atelier.build")
    assert loaded("moon-create")
    back()
    count=len(traffic)
    enter("draw", ".atelier.draw")
    assert len(traffic)==count
    back()
    enter("toys", ".moon-box [data-act=pet-walk]")
    assert loaded("moon-box") and not loaded("moon-walk")
    enter("walk", "[data-walker]")
    assert loaded("moon-walk")
    back()
    enter("toys", ".moon-box [data-act=pet-bubbles]")
    enter("bubbles", ".bubble-shop")
    assert loaded("pet-bubble-garden")
    assert not loaded("pet-companion") and not loaded("dressed-rabbit")
    t.tap("[data-bubble-shape=heart]")
    button=p.locator("[data-wand]").bounding_box()
    x=button["x"]+button["width"]/2
    y=button["y"]+button["height"]/2
    if t.cdp:
        def wave(kind,pts):
            t.cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,
                touchPoints=[dict(x=a,y=b,id=i) for i,(a,b) in enumerate(pts)]))
        wave("Start",[(x,y)])
        for i in range(1,8):
            wave("Move",[(x+35*i,y-16*i)])
        wave("End",[])
    else:
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+245,y-104,steps=9)
        p.mouse.up()
    assert p.locator(".soap-bubble").count()
    t.snap("bubbles")
    t.tap("[data-buy-bubbles]")
    t.await_save(lambda: t.state()["balance"]==before["balance"]-2)
    assert t.state()["pet"]["toys"]==["flower-bubbles"]
    assert t.state()["pet"]["bubbleStyle"]=="heart"
    t.tap("[data-bubble-shape=flower]")
    t.await_save(lambda:t.state()["pet"]["bubbleStyle"]=="flower")
    back()
    enter("clothes", "[data-studio]")
    assert loaded("pet-companion") and loaded("dressed-rabbit")
    t.tap('[data-studio]')
    t.tap('[data-trial]:first-child')
    t.tap('[data-studio-tab=scarves]')
    t.tap('[data-trial]:first-child')
    t.tap('[data-find-piece]')
    t.tap('[data-keep-outfit]')
    t.waiting('[data-remove-slot=scarf]')
    back()
    t.waiting(".rabbit-button [data-wear-item]")
    purchased=t.state()
    assert purchased["balance"]==before["balance"]-3
    assert len(purchased["ledger"])==len(before["ledger"])+2
    traffic.clear()
    p.reload()
    t.welcome()
    t.waiting(".rabbit-button [data-wear-item]")
    assert loaded("dressed-rabbit") and not loaded("pet-companion")
    assert not loaded('companion-duet') and not loaded('moon-box') and not loaded('dew')
    t.snap("home-dressed")
    enter("toys", ".moon-box [data-act=pet-bubbles]")
    enter("bubbles", "[data-bubble-shape=flower]")
    assert p.locator('[data-bubble-shape=flower]').get_attribute('aria-pressed')=='true'
    assert p.locator('[data-buy-bubbles]').is_disabled()
    assert p.locator('.companion-rabbit [data-wear-item]').count()==1
    assert t.state()['ledger']==purchased['ledger']
    assert not t.state()['runs']
    return dict(music=True,bubbles=True,walk=True,box=True,sharedDrawingAndBlocks=True,nurseryCached=True,
                wardrobeAfterTap=True,wearRestored=True,charges=[-2,-1],noDuplicate=True)


if __name__=="__main__":
    out=Path(sys.argv[1])
    with game(sys.argv[2],"dist/") as (b,base):
        t=Replay(b,base,out)
        try:
            result=check(t,base)
            record(out,result)
            print("PASS",result)
        except Exception:
            print(t.errors,t.page.locator("body").inner_text()[:120])
            t.snap("failure")
            raise
        finally:t.close()
