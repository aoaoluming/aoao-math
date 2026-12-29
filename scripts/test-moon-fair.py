"""Integrated gesture playthroughs in an isolated touch context.
Run from the project root: python -X utf8 scripts/test-moon-fair.py OUTPUT [toy ...]
"""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy, card_names, browse

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
url = os.environ.get("MOON_URL","http://127.0.0.1:4174/")
w = int(os.environ.get("MOON_WIDTH",1024))
h = int(os.environ.get("MOON_HEIGHT",{1024:650,1180:820,1366:1024}.get(w,650)))
manifest = json.loads(Path("assets/audio/manifest.json").read_text("utf8"))
errors, results = [], []
toys = {}

def game(fn):
    toys[fn.__name__] = fn
    return fn

def send(action, *points):
    cdp.send("Input.dispatchTouchEvent", dict(type="touch"+action,
        touchPoints=[dict(x=ox+x*scale,y=oy+y*scale,id=i+1) for i,(x,y) in enumerate(points)]))

def press(key):
    find_toy(p,key).tap()

def snap(title, wait=100):
    p.wait_for_timeout(wait)
    p.screenshot(path=out/(title+".png"))
    if not board.count() or os.environ.get("MOON_VECTOR")=="0":
        return
    # Foreground geometry for experience review. Exclude code, CSS and the
    # underlying dress design. Keep only the dimensions/pose of the playmate.
    svg = board.evaluate("""e=>{
        const scene=e.querySelector('[data-scene]'), c=scene.cloneNode(true);
        for (const n of c.querySelectorAll('.toy-bunny')){
          const pose=n.classList.contains('smiling')?'M96 136q11 10 22 0M142 136q11 10 22 0':'M107 132v7M153 132v7';
          n.innerHTML='<g fill="#fff2d9" stroke="#976283" stroke-width="4"><ellipse cx="130" cy="209" rx="64" ry="72"/><ellipse cx="90" cy="55" rx="21" ry="52"/><ellipse cx="168" cy="55" rx="21" ry="52"/><ellipse cx="130" cy="138" rx="78" ry="60"/><path d="'+pose+'M121 153q10 12 18 0" fill="none" stroke-linecap="round" stroke-width="7"/></g>';
        }
        for(const n of c.querySelectorAll('*')){
          if(n.classList.contains('toy-hand')) n.setAttribute('opacity','0.67');
          for(const k of n.getAttributeNames()) if(k.startsWith('data-')||['style','class','id','onclick','href'].includes(k))n.removeAttribute(k);
        }
        return '<svg viewBox="0 0 1000 520" xmlns="http://www.w3.org/2000/svg">'+c.innerHTML+'</svg>';
    }""")
    (out/(title+".svg")).write_text(svg,"utf8")

def stroke(*points, hold=0, shot=None, pause=0, wait=60):
    send('Start',points[0])
    if name=='train' and len(points)>1:
        assert not board.locator('.toy-hand').count(), "guide still on top of train"
    for pt in points[1:]:
        send('Move',pt)
        if pause:
            p.wait_for_timeout(pause)
    if hold:
        p.wait_for_timeout(hold)
    if shot:
        snap(name+'-'+shot,60)
    send('End')
    p.wait_for_timeout(wait)

def hit(x,y,**opts):
    stroke((x,y),**opts)

def state():
    return p.evaluate("""async()=>{
        const db=await new Promise((ok,no)=>{const q=indexedDB.open('aoao-math',1);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
        const s=await new Promise((ok,no)=>{const q=db.transaction('save').objectStore('save').get('main');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
        db.close();return s;
    }""")

def plays():
    return [e for e in state()['events'] if e.get('part')=='moon-box']

def done(yes=True):
    assert board.get_attribute('data-done')==str(yes).lower(), (name,p.locator('.moon-box p').inner_text(),errors)

def mark(key):
    assert plays()[-1]['result']==key, (name,plays()[-1]['result'],key)

def guard():
    # Use the actual finger origin, so a cancel tests a real grabbed object.
    bx,by = board.locator('.toy-hand').evaluate("e=>{let m=e.parentElement.getScreenCTM();return [m.e,m.f]}")
    a=((bx-ox)/scale,(by-oy)/scale)
    b=(max(56,min(939,a[0]+120)),max(55,min(460,a[1]-90)))
    saved=plays()
    send('Start',a)
    assert not board.locator('.toy-hand').count(),(name,'cannot grab hint',a)
    send('Move',b)
    send('Start',b,(115,114))
    send('Move',b,(555,384))
    send('Cancel')
    assert board.locator('.toy-hand').count()==1
    p.evaluate("document.addEventListener('pointerdown',e=>window.theFinger=e.pointerId,{once:true})")
    send('Start',a)
    send('Move',b)
    board.evaluate('e=>e.releasePointerCapture(theFinger)')
    send('Move',(700,100))
    send('End')
    send('Start',a)
    send('Move',b)
    p.evaluate("window.dispatchEvent(new Event('pagehide'))")
    send('End')
    p.evaluate("window.dispatchEvent(new Event('pageshow'))")
    done(False)
    assert plays()==saved and board.locator('.toy-hand').count()==1, name
    assert not p.evaluate("getSelection().toString()||scrollX||scrollY"),name
    assert p.locator('[data-toy-action=undo]').is_disabled()

@game
def cone():
    before=plays()
    stroke((350,406),(468,311),(501,215))
    assert plays()==before
    stroke((350,406),(671,252),(886,379),shot="near")
    mark('scoop')
    hit(508,409)
    done()
    snap('cone-pair',510)
    hit(646,405)
    snap('cone-tall',490)
    hit(153,246)
    mark('taste')
    snap('cone-taste',125)

@game
def train():
    hit(120,345)
    done(False)
    stroke((118,345),(209,232),(317,152),(479,229),(592,328),(742,295),(850,238),shot="bend")
    mark('lay-track')
    done(False)
    route = board.locator('.toy-hand.toy-route')
    route.wait_for(state="attached")
    assert route.evaluate("e=>e.style.getPropertyValue('--arc8')")=="translate(674px,-105px)"
    assert route.evaluate("e=>parseInt(e.style.getPropertyValue('--arc2').split(',')[1]) < -115")
    stroke((118,343),(309,153),(588,321),(850,238),shot="station")
    done()
    mark('station')
    stroke((850,238),(689,300),(481,226),shot="back")

@game
def pairs():
    hit(323,150)
    hit(494,150)
    done(False)
    snap("pairs-mismatch",480)
    for i,j in [(0,6),(1,4),(2,7),(3,5)]:
        hit(323+i%4*171,150 if i<4 else 361)
        hit(323+j%4*171,150 if j<4 else 361)
        mark("pair")
        if i==0:
            snap("pairs-first",510)
    done()

@game
def corn():
    stroke((710,320),(487,320),(766,321),(495,314),shot='pop')
    done()
    mark('popcorn')

@game
def roll():
    stroke((367,276),(580,260),(719,260),(878,278),shot='wrap')
    snap('roll-roll')
    for x in (481,624,749):
        stroke((x,132),(x,399))
    mark('slices')

@game
def soda():
    hit(202,134,hold=690)
    hit(381,135,hold=710,shot='full')
    hit(809,129,hold=320,shot='straw')
    mark('sip')
    for _ in range(5):
        hit(624,129)
        mark('squeeze')
        hit(780,129)
        mark('sip')

@game
def noodle():
    stroke((684,319),(640,150),shot='up')
    stroke((645,150),(406,125),(179,260),shot='near')
    mark('slurp')

@game
def floss():
    stroke((787,247),(715,314),(609,338),(495,322),(431,247),(501,173),(609,156),(720,182),(787,247),shot='spun')
    snap('floss-raise',370)
    stroke((640,239),(606,117))
    mark('cloud')

@game
def pudding():
    hit(831,360,hold=1200,shot='tilt')
    mark('cherry')

@game
def peel():
    for x in [490,594,542]:
        stroke((x,132),(x,275),(x,376))
    board.locator('.toy-hand').wait_for(state="attached")
    assert not board.locator('.toy-grow').count()
    snap('peel-ready',425)
    for i in range(3):
        hit(542,247)
    mark('bite')

@game
def dive():
    stroke((161,232),(374,139),(620,380),(864,162),shot="dive")
    mark('pearl')
    done()
    hit(374,139)
    done(False)
    hit(374,139)
    done()

@game
def dig():
    stroke((410,330),(439,391))
    mark('dig')
    snap('dig-load')
    stroke((374,381),(780,286))
    stroke((374,381),(460,300),(765,285),shot='lift')
    mark('pour')
    stroke((776,310),(770,200))
    mark('castle')

@game
def lily():
    for a in ((321,270),(493,430),(682,262),(856,399),(133,385)):
        hit(*a,wait=230)
    mark('garden')

@game
def skip():
    stroke((198,393),(325,372),(611,344),shot="aim")
    snap("skip-flight",360)
    p.wait_for_timeout(1200)
    mark('lotus')

@game
def leaf():
    stroke((332,391),(511,395),(810,369),hold=1220,shot="wind")
    mark('land')
    p.wait_for_timeout(840)

@game
def cable():
    stroke((91,230),(93,91))
    snap("cable-mid",525)
    p.wait_for_timeout(830)
    done()
    mark('ride')
    stroke((909,255),(909,77))
    p.wait_for_timeout(1210)
    mark('ride')

@game
def camera():
    for a,b in [((203,169),(380,172)),((380,172),(634,249)),((634,249),(873,133))]:
        stroke(a,b)
        mark('photo')

@game
def bee():
    stroke((246,127),(340,326))
    mark('pollen')
    snap("bee-full",330)
    stroke((368,222),(585,212))
    mark('mix')

@game
def prism():
    stroke((529,180),(590,111),(541,72),(500,112),(529,180))
    mark('petals')
    hit(868,259)
    stroke((451,201),(380,127),(420,220),(320,263),(402,285),shot="mirror")
    hit(868,164)
    hit(505,136)
    mark('petals')

@game
def paint():
    hit(888,95)
    hit(888,241)
    mark('blend')
    snap('paint-orange',480)
    hit(533,119)
    mark('stain')
    stroke((888,387),(671,173))
    hit(888,241)
    hit(888,387)
    mark('blend')
    hit(533,255)
    mark('stain')

@game
def weave():
    stroke((273,394),(499,370))
    mark('pull')
    snap('weave-half',485)
    stroke((499,394),(681,370))
    hit(910,421)
    mark('thread')
    stroke((750,330),(550,300),(341,265),shot="pull")
    mark("weave")
    for i in range(2,5):
        a,b=(273,750) if i%2==0 else (750,273)
        stroke((a,394-64*i),(b,380-64*i))
    mark("blanket")

@game
def pot():
    stroke((624,204),(600,175),(540,198),(573,225),(698,314),shot="press")
    mark('shape')
    snap('pot-shape',485)
    hit(874,262)
    stroke((874,117),(561,305))
    mark('decorate')

@game
def salon():
    stroke((309,145),(559,151),(725,156),shot="tuft")
    mark('trim')
    hit(897,170)
    mark('grow')
    for x,y,z in [(296,149,730),(404,256,774),(448,348,720)]:
        stroke((x,y),(z,y))
    mark('trim')

@game
def gears():
    stroke((123,390),(413,308),(583,281),shot='slot')
    mark('fit')
    snap('gears-fit',480)
    stroke((380,177),(480,268),(405,388),(290,293),(380,177),shot='spin')
    mark('hatch')

@game
def snip():
    stroke((404,197),(470,206),shot='trim')
    mark('notch')
    snap('snip-edge',495)
    hit(618,271)
    stroke((795,85),(859,158),(901,222))
    p.wait_for_timeout(470)
    mark('open')
    hit(518,300)
    hit(404,197)
    hit(795,85)
    mark('open')
    p.wait_for_timeout(320)

@game
def puppet():
    stroke((279,96),(285,147))
    mark('pose')
    hit(127,409)
    mark('record')
    stroke((658,96),(652,51))
    stroke((804,96),(804,166))
    hit(127,409)
    snap('puppet-poses',360)
    hit(911,408)
    mark('dance')
    assert '方块' in p.locator('.moon-box p').inner_text()
    snap('puppet-dance',580)
    p.wait_for_timeout(840)

@game
def harp():
    hit(313,282)
    mark('pluck')
    stroke((313,282),(861,290),shot='scale')
    mark('glissando')
    stroke((861,240),(653,245),(313,225))
    mark('glissando')

@game
def score():
    hit(305,260)
    hit(445,125)
    hit(445,125)
    mark('erase')
    stroke((445,395),(584,260),(723,125),(865,260))
    mark('write')
    hit(117,410)
    saved=plays()
    hit(117,410)
    assert saved==plays()
    hit(117,410)
    snap('score-sing',1160)
    assert '方块' in p.locator('.moon-box p').inner_text()
    p.wait_for_timeout(1150)
    assert '三角' in p.locator('.moon-box p').inner_text()
    mark('song')

@game
def echo():
    hit(149,146)
    mark('show')
    snap('echo-glow',312)
    before=plays()
    hit(364,325)
    assert not board.locator('.toy-hand').count()
    assert plays()==before and '先看' in p.locator('.moon-box p').inner_text()
    p.wait_for_timeout(1460)
    assert '照着' in p.locator('.moon-box p').inner_text()
    hit(598,211)
    mark('glow')
    done(False)
    hit(149,146,wait=1810)
    hit(364,325)
    hit(831,333)
    mark('chorus')

@game
def band():
    hit(317,429)
    mark('solo')
    stroke((567,429),(589,339))
    mark('band')
    stroke((820,429),(820,250))
    saved=plays()
    hit(111,403)
    assert saved==plays()
    hit(111,403)
    snap('band-music',562)
    assert '方块' in p.locator('.moon-box p').inner_text()
    p.wait_for_timeout(2960)
    mark('band')

@game
def fireworks():
    hit(337,102,wait=421)
    mark("spark")
    stroke((538,340),(717,315),(711,166),hold=1010,shot="charge")
    mark("grand")
    snap("fireworks-bloom",553)
    p.wait_for_timeout(639)

@game
def magnet():
    stroke((445,302),(597,265),(720,251),hold=631,shot="field")
    mark("gather")
    hit(720,251,wait=863)
    mark("scatter")
    snap("magnet-push")
    hit(720,251,wait=854)
    mark("gather")

@game
def orbit():
    stroke((425,441),(276,372),(246,262))
    mark('phase')
    snap('orbit-new',135)
    stroke((246,262),(337,100),(425,83),(530,99),(604,262),shot="full")
    stroke((604,262),(531,423),(425,441))
    mark('orbit')

@game
def hoops():
    stroke((577,426),(244,424))
    mark("bounce")
    p.wait_for_timeout(820)
    for x,y in [(333,217),(578,163),(822,241)]:
        stroke((577,426),(x,y),shot="aim" if x==333 else None)
        mark("ring")
        p.wait_for_timeout(675)

@game
def carousel():
    stroke((395,327),(505,323),(728,321))
    mark("spin")
    snap("carousel-spin",550)
    stroke((747,327),(560,300),(309,293))
    mark("reverse")

@game
def claw():
    hit(582,128,wait=955)
    mark("lower")
    for x in [331,844,673,502]:
        stroke((582,116),(x,117),shot="aim" if x==331 else None)
        mark("prize")
        if x==331:
            snap("claw-prize",897)
            p.wait_for_timeout(721)
        else:
            p.wait_for_timeout(1580)

@game
def pipes():
    hit(330,169,wait=277)
    mark('bend')
    snap('pipes-partial')
    hit(510,169)
    mark('wheel')
    snap('pipes-flow',972)
    hit(510,349,wait=271)
    done(False)
    for _ in range(3):hit(510,349)
    mark('wheel')

@game
def rocket():
    count=len(plays())
    stroke((208,135),(401,365))
    assert len(plays())==count
    stroke((208,135),(525,125))
    stroke((815,339),(660,334),shot="attach")
    hit(177,364)
    mark("join")
    snap("rocket-ready",384)
    stroke((514,277),(514,116),shot="push")
    mark("launch")
    p.wait_for_timeout(1467)

@game
def pinball():
    stroke((897,355),(897,437),shot="pull")
    mark("launch")
    # Interrupt the launch with a second gesture, then cancel it. The
    # original ball should still be in flight without a second play entry.
    saved=plays()
    send("Start",(701,429))
    send("Cancel")
    before=board.locator("[data-scene]").inner_html()
    p.wait_for_timeout(170)
    assert before!=board.locator("[data-scene]").inner_html(), "ball froze after cancel"
    assert plays()==saved
    stroke((897,355),(865,291))
    assert plays()==saved
    p.wait_for_timeout(130)
    assert not board.locator('.toy-hand').count()
    snap("pinball-flight",420)
    hit(693,431,hold=160,shot="paddle")
    mark("flip")
    p.wait_for_timeout(3710)
    hit(358,421,wait=650)
    mark("flip")
    stroke((897,355),(897,380))
    mark("launch")
    p.wait_for_timeout(2420)
    snap("pinball-tray")
    hit(356,437)
    mark("flip")

@game
def keeper():
    stroke((559,410),(838,407),wait=1480)
    mark('return')
    done(False)
    stroke((838,407),(645,411),(319,398),hold=869,shot="left",wait=1305)
    mark('save')
    stroke((319,398),(635,411),(789,410),hold=1998,shot="right",wait=791)
    mark('save')

def run():
    global name, ox,oy,scale
    initial=state()
    p.locator("[data-act=pet-toys]").tap()
    snap("shelf",300)
    for name in sys.argv[2:] or toys.keys():
        count=len(plays())
        press(name)
        ox,oy,scale=board.evaluate('e=>{let m=e.getScreenCTM();return [m.e,m.f,m.a]}')
        assert ox>=-1 and oy>=-1 and ox+1000*scale<=w+1 and oy+520*scale<=h+1
        done(False)
        assert not p.locator('.pet-stage').count()
        line=p.locator('.moon-box p').inner_text()
        assert line in manifest,line
        press('hear')
        assert p.evaluate('clips.at(-1)')==manifest[line], (name, line)
        p.wait_for_function("played.at(-1) === clips.at(-1)")
        snap(name+'-start',482)
        guard()
        toys[name]()
        done()
        snap(name+'-done',510)
        inserted=plays()[count:]
        assert inserted and all(e['type']=='pet_interact' and e['toy']==name and
            e['action']=='play' and all(e[k] is None for k in ('runId','level','displayLevel','questionIndex'))
            for e in inserted)
        press('undo')
        if name=='pinball' and not board.locator('.toy-hand').count():
            board.locator('.toy-hand').wait_for(state="attached",timeout=10000)
        assert board.locator('.toy-hand').count()==1
        press('again')
        done(False)
        assert p.locator('[data-toy-action=undo]').is_disabled()
        assert board.locator('.toy-hand').count()==1
        press('shelf')
        assert name not in card_names(p) or p.locator('.toy-shelf[data-archive="true"]').count()
        assert not errors,errors
        print("PASS",name,[e["result"] for e in inserted],flush=True)
        results.append(dict(toy=name,gestures=len(inserted),outcomes=[e["result"] for e in inserted]))
    p.locator('.toy-books [data-book=played]').tap()
    snap('archive',305)
    archive=browse(p)
    assert set(archive)=={r["toy"] for r in results}
    p.locator('[data-act=home]').tap()
    p.reload()
    p.locator('#welcome-start').tap()
    p.locator("[data-act=pet-toys]").tap()
    p.locator('.toy-books [data-book=played]').tap()
    assert browse(p)==archive
    after=state()
    assert not [e for e in after['events'] if e['type']=='attempt']
    assert all(initial.get(k)==after.get(k) for k in ('balance','pet','ledger','active','runs','completed','memories','party'))
    assert not errors,errors
    embedded = p.evaluate("!!window.__AOAO_AUDIO__")
    if embedded:
        assert not resources, resources
    (out/"play.json").write_text(json.dumps(dict(size=[w,h],scale=scale,games=results,archive=archive,
        embedded=embedded,externalResources=len(resources),errors=errors),indent=2),"utf8")

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    ctx=browser.new_context(has_touch=True,is_mobile=True,viewport=dict(width=w,height=h))
    p=ctx.new_page()
    p.set_default_timeout(6000)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("console",lambda e:errors.append(e.text[:200]) if e.type=="error" else None)
    resources = set()
    p.on("request",lambda req: resources.add(req.url) if
         req.resource_type != 'document' and not req.url.startswith(('data:', 'blob:')) else None)
    p.add_init_script("""
        window.clips=[]; window.played=[];
        const oldPlay=HTMLMediaElement.prototype.play, expected=__LOCAL_FILES__;
        let embedded;
        const file=e=>{
          if (!e.src.startsWith('data:')) return new URL(e.src).pathname.split('/').at(-1);
          embedded ??= new Map(Object.entries(window.__AOAO_AUDIO__).map(([line,src])=>[src,expected[line]]));
          return embedded.get(e.src) || 'unknown';
        };
        HTMLMediaElement.prototype.play=function(){
          clips.push(file(this));
          this.addEventListener("playing",()=>played.push(file(this)),{once:true});
          return oldPlay.call(this);
        };
    """.replace("__LOCAL_FILES__",json.dumps(manifest)))
    cdp=ctx.new_cdp_session(p)
    p.goto(url)
    p.locator('#welcome-start').tap()
    board=p.locator('.toy-board')
    try:
        run()
    except Exception:
        print("ERROR",errors,flush=True)
        p.screenshot(path=out/"error.png")
        raise
    finally:
        browser.close()
