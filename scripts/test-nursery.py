"""Local only. Disposable IndexedDB and the muted contexts in adventure_replay."""
import sys
from pathlib import Path
from adventure_replay import Replay, game, record, ROOT


def center(p,selector):
    box=p.locator(selector).first.bounding_box()
    return box["x"]+box["width"]/2,box["y"]+box["height"]/2


def tour(t):
    p=t.page
    p.set_default_timeout(6000)
    def step(tag,ms=360):
        p.wait_for_timeout(ms)
        t.snap(tag)
        assert not t.errors,t.errors
    def tool(key): t.tap(f'[data-grow={key}]')
    def stand(i):t.tap(f'[data-slot="{i}"]')
    def garden():return t.state()['pet']['nursery']
    step("home")
    t.tap("[data-act=pet-nursery]")
    t.waiting(".nursery [data-slot]")
    step("enter",815)
    stand(0)
    tool("touch")
    step("sunflower",675)
    assert p.locator(".garden-visitor").count()==1
    assert p.locator(".garden-visitor").evaluate("""bee=>{
      const b=bee.getBoundingClientRect(),area=bee.parentElement.getBoundingClientRect();
      return b.width < area.width*.42 && b.height < area.height*.42 && b.left>=area.left && b.right<=area.right
    }""")
    tool("close")
    assert p.locator("[data-slot]").count()==32
    assert p.locator(".new-pot small svg").evaluate("e=>e.getBoundingClientRect().width>=12")
    geo=p.evaluate("""()=>[...document.querySelectorAll('.nursery button:not([hidden])')].map(el=>{
      const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
      return {what:el.ariaLabel||el.getAttribute("aria-label"),x,y,w:b.width,h:b.height,
      ok:x>0&&y>0&&x<innerWidth&&y<innerHeight&&el.contains(document.elementFromPoint(x,y))}
    })""")
    print('GEOMETRY',p.viewport_size, [el for el in geo if not el['ok'] or el['h']<44 or el['w']<44][:3],flush=True)
    assert all(e["ok"] and min(e["w"],e["h"])>=43.9 for e in geo),geo
    assert p.locator("[data-seed]").count()==6
    tool("next")
    step("toy-seeds",100)
    tool("next")
    t.tap("[data-seed=lotus]")
    step("chosen")
    assert p.locator(".nursery.can-plant [data-kind=empty]").count()==5
    stand(1)
    step("pond")
    assert garden()['pots'][1]['seed']=='lotus'
    tool('water')
    step('watering',220)
    step('watered',900)
    assert garden()['pots'][1]['water']==1
    stand(5)
    step("blow")
    tool('touch')
    step("wind",750)
    tool('harvest')
    step('picked')
    assert garden()['pots'][5] is None
    stand(8)
    step('shop')
    assert p.locator(".grow-price>div svg").count()==2
    assert p.locator(".grow-price>div svg").first.evaluate("e=>e.getBoundingClientRect().height>=28")
    tool('buy')
    step("bought")
    assert garden()['pots'][8] is None
    tool('album')
    step('album')
    for k in range(1,5):
        tool("album-next")
        step(f'album{k}',200)
    t.tap('[data-specimen=lotus]')
    step('lotus')
    tool('book-back')
    tool("close")
    tool("home")
    t.waiting(".adventure")
    step("after")
    return dict(view=p.viewport_size,engine=t.context.browser.browser_type.name,
                count=len(geo),min=min(min(el["w"],el["h"]) for el in geo))


if __name__=='__main__':
    out=Path(sys.argv[1])
    engine=sys.argv[2]
    sizes=[(1024,650),(760,360),(1180,820),(1024,768),(1366,1024),(844,390)]
    path=sys.argv[4] if len(sys.argv)>4 else ""
    with game(engine,path) as (browser,url):
        if path=="file":url=(ROOT/"release/index.html").as_uri()
        rows=[]
        for w,h in sizes[:int(sys.argv[3])]:
            t=Replay(browser,url,out/f'{w}-{h}',w,h)
            try:
                if path=="file":
                    urls=[]
                    t.page.on("request",lambda r:urls.append(r.url) if r.url.startswith("http") else None)
                    t.context.set_offline(True)
                    t.page.reload()
                    t.welcome()
                rows.append(tour(t))
                if path=="file":
                    assert not urls,urls
                    rows[-1]["offlineRequests"]=len(urls)
                record(out,rows)
                print("PASS",rows[-1],flush=True)
            except Exception:
                print("PAGE",t.errors,flush=True)
                t.snap("fail")
                raise
            finally:t.close()
