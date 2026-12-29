"""Isolated wardrobe checks. Use the project preview and disposable browser contexts."""
import argparse
import json
import os
from pathlib import Path

from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("out", type=Path)
parser.add_argument("engine", choices=["chromium", "webkit"], nargs="?", default="chromium")
parser.add_argument("--url", default="http://127.0.0.1:4174/")
parser.add_argument("--only", choices=["interaction", "sets", "audio", "wallet"])
args = parser.parse_args()
if args.engine == "webkit":
    os.environ["PLAYWRIGHT_BROWSERS_PATH"] = str(Path(".tools/pw-browsers").resolve())
out = args.out
out.mkdir(exist_ok=True, parents=True)
rows = []
home = '[data-act=home]'
shop = '[data-act=pet-clothes]'
door = '[data-studio]'
mirror = '[data-pose]'
book = '[data-studio-book]'
undo = '[data-back-one]'
goto = '[data-find-piece]'
pay = '[data-keep-outfit]'
first = '[data-trial]:first-child'
repeat = '[data-companion-repeat]'
take_off = '[data-take-off]'
cards = '[data-trial]'
chips = '[data-trial-slot]'
errors = []


def page_at(browser, w=1024, h=650):
    p = browser.new_page(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)
    quiet_playback(p)
    p.set_default_timeout(6000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script("""{
      window.voiceRequests=[];
      window.starts=[];
      const original=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(...args) {
        const file=new URL(this.src).pathname.split("/").pop();
        const record={file,playing:false};
        window.voiceRequests.push(record);
        this.addEventListener("playing",()=>record.playing=true,{once:true});
        const playing=original.apply(this,args);
        record.silent=this.muted;
        return playing;
      };
      document.addEventListener("animationstart",e=>starts.push(e.animationName));
    }""")
    p.goto(args.url)
    p.locator("#welcome-start").tap()
    p.locator(shop).tap()
    return p


def state(p):
    return p.evaluate("async()=>await(await import('./src/store.js')).readKey('main')")


def worn(p):
    return sorted(p.locator('.companion-rabbit [data-wear-item]').evaluate_all('es=>es.map(e=>e.dataset.wearItem)'))


def point(p, selector):
    b = p.locator(selector).bounding_box()
    assert b, selector
    return (b['x'] + b['width']/2, b['y'] + b['height']/2)


def tap(p, selector):
    p.locator(selector).tap()


def frame(p, name, wait=0):
    if wait:
        p.wait_for_timeout(wait)
    p.screenshot(path=out/(name+".jpg"), quality=92)
    if p.locator('.studio-browser').count() and not name.startswith('failure'):
        script=Path('scripts/starlight-frame.js').read_text(encoding='utf8')
        (out/(name+'.svg')).write_text(p.evaluate(script),encoding='utf8')


def geometry(p):
    report = p.evaluate("""()=>{
      const rect=e=>e.getBoundingClientRect();
      const visible=e=>rect(e).width && rect(e).height && getComputedStyle(e).visibility!=="hidden";
      const buttons=[...document.querySelectorAll('.companion-shell button')].filter(visible);
      const errors=[];
      for(const [i,button] of buttons.entries()){
        const r=rect(button);
        const label=button.getAttribute('aria-label') || button.textContent.trim();
        if(r.left<-.5 || r.top<-.5 || r.right>innerWidth+.5 || r.bottom>innerHeight+.5 ||
            r.height<43.99 || r.width<43.99) errors.push([label,r.toJSON()]);
        if(!button.disabled && !button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
          errors.push([label,'covered']);
        for(const other of buttons.slice(i+1)){
          const b=rect(other);
          if(Math.min(r.right,b.right)-Math.max(r.left,b.left)>1 &&
             Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1)
             errors.push([label,'overlaps',other.getAttribute('aria-label')||other.textContent.trim()]);
        }
      }
      if(scrollX || scrollY || document.documentElement.scrollWidth>innerWidth ||
         document.documentElement.scrollHeight>innerHeight+1 || getSelection().toString())
        errors.push("scroll or selection");
      return {errors,targets:buttons.length,minimum:Math.min(...buttons.map(b=>Math.min(rect(b).width,rect(b).height)))};
    }""")
    assert not report['errors'], report
    return report['minimum']


def all_sets(browser):
    p = page_at(browser)
    tap(p, door)
    base = state(p)
    all_ids = set()
    themes = []
    # Check every card against its three actual visible products. No fixture
    # supplies the answer during interaction. Hit real screen coordinates.
    for n in range(90):
        group = p.locator(cards).evaluate_all("""es=>es.map(e=>({
          id:e.dataset.trial, products:[...e.querySelectorAll('[data-wear-item]')].map(x=>x.dataset.wearItem)
        }))""")
        assert len(group) == 5, (n,group)
        themes.append(group[0]['id'])
        for i, item in enumerate(group):
            key = item['id']
            assert len(item['products'])==3 and key=='look-'+item['products'][1]
            assert key not in all_ids
            all_ids.add(key)
            p.touchscreen.tap(*point(p, f'[data-trial="{key}"]'))
            assert worn(p)==sorted(item['products']), (n,i,worn(p),item)
            assert p.locator('[data-trial][aria-pressed=true]').get_attribute('data-trial')==key
            assert p.locator(pay).is_hidden()
        if n in (0, 9, 19, 29, 39, 40, 49, 50, 89):
            print(args.engine,"sets",len(all_ids),flush=True)
            geometry(p)
        if n<89:
            tap(p,'[data-step="1"]')
    assert p.locator('[data-step="1"]').is_disabled()
    assert len(all_ids)==450 and len(set(themes))==90
    assert state(p)==base
    tap(p,home)
    tap(p,shop)
    tap(p,door)
    assert not worn(p)
    assert not errors, errors
    p.close()
    return dict(case='sets',sets=450,new=200,pieces=1350,free=True,leaveClearsDraft=True)


class Move:
    """Use true CDP touch sequences on Chromium. WebKit exposes tap and mouse drag."""
    def __init__(self,p):
        self.p=p
        self.cdp = p.context.new_cdp_session(p) if args.engine=='chromium' else None

    def emit(self,kind,*points):
        self.cdp.send('Input.dispatchTouchEvent', {'type':'touch'+kind,
            'touchPoints':[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]})

    def start(self,selector):
        self.x,self.y=point(self.p,selector)
        if self.cdp:
            self.emit('Start',(self.x,self.y))
        else:
            self.p.mouse.move(self.x,self.y)
            self.p.mouse.down()

    def move(self,x,y):
        if self.cdp:
            for i in range(1,5):
                self.emit('Move',(self.x+(x-self.x)*i/4,self.y+(y-self.y)*i/4))
        else:
            self.p.mouse.move(x,y,steps=4)
        self.x,self.y=x,y
        self.p.wait_for_timeout(50)

    def end(self):
        if self.cdp:
            self.emit('End')
        else:
            self.p.mouse.up()

    def cancel(self):
        if self.cdp:
            self.emit('Cancel')
        else:
            self.p.evaluate("dispatchEvent(new Event('blur'))")
            self.p.mouse.up()


def interaction(browser,w,h):
    label=f'{w}x{h}'
    p=page_at(browser,w,h)
    move=Move(p)
    t=lambda selector:tap(p,selector)
    base=state(p)
    assert p.locator('[data-studio] [data-gesture=tap]').count()==1
    if h==650 and args.engine=='chromium':
        frame(p,label+'-entrance',5010)
    t(door)
    sizes=[geometry(p)]
    assert p.locator(pay).is_hidden() and p.locator("[data-companion-balance]").is_hidden()
    t(mirror)
    assert '小叉' not in p.locator('.companion-line').inner_text()
    t(repeat)
    p.locator('[data-gesture=give]').wait_for(state="attached")
    p.wait_for_timeout(30)
    if h==650:
        frame(p,label+'-give',540)
    t(first)
    set_ids=worn(p)
    assert len(set_ids)==3
    assert p.locator('[data-gesture]').count()==0
    t(repeat)
    p.locator('[data-gesture=stroke]').wait_for(state="attached")
    sizes.append(geometry(p))
    if h==650:
        frame(p,label+'-look',950)
    t('[data-studio-tab=scarves]')
    t(first)
    assert len(worn(p))==4 and 'scarves-chime-deer-0' in worn(p)
    t('[data-studio-tab=jewelry]')
    x,y=point(p,mirror)
    ear='[data-trial="jewelry-chime-deer-1"]'
    old=worn(p)
    if h==650:
        # The raised sample is inside the mirror with the finger still below.
        r=p.locator(mirror).bounding_box()
        move.start(ear)
        move.move(x,r['y']+r['height']+34)
        assert p.locator('.can-fit').count()==1 and len(worn(p))==5
        move.end()
        assert len(worn(p))==5
        t(undo)
        assert worn(p)==old
        # Just beyond the permitted side margin, release returns the sample.
        move.start(ear)
        move.move(r['x']+r['width']+28,y)
        move.end()
        assert worn(p)==old
        # Verify iPad-style text/drag/context-menu suppression on a card.
        assert p.locator(ear).evaluate("""el=>['contextmenu','dragstart','selectstart'].every(type=>
            !el.dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))""")
    # Pass over the mirror and move out again. Releasing elsewhere is free.
    move.start(ear)
    move.move(x+15,y+28)
    assert len(worn(p))==5 and p.locator(chips).count()==4
    assert p.locator('.can-fit').count()==1
    assert p.locator('.fitting-sample').evaluate('e=>Number(getComputedStyle(e).opacity)<.2')
    move.move(*point(p,'[data-step="1"]'))
    assert worn(p)==old
    move.end()
    assert worn(p)==old and not p.locator('.fitting-sample').count()
    move.start(ear)
    move.move(x,y)
    move.cancel()
    assert worn(p)==old and not p.locator('.picked-up,.can-fit,.fitting-sample').count()
    if move.cdp and h==650:
        move.start(ear)
        move.move(x,y)
        move.emit('Start',(x,y),point(p,goto))
        assert p.locator('.in-studio').count()==1 and p.locator(chips).count()==4
        move.emit('Cancel')
        assert worn(p)==old
        # A real pointer capture can be lost without an explicit touchCancel.
        p.evaluate("""document.addEventListener("pointerdown",e=>window.heldId=e.pointerId,{once:true,capture:true})""")
        move.start(ear)
        move.move(x,y)
        p.locator(ear).evaluate("e=>e.releasePointerCapture(window.heldId)")
        move.move(x+35,y+25)
        move.end()
        assert worn(p)==old and not p.locator('.fitting-sample').count()
    move.start(ear)
    if h==650:
        p.wait_for_timeout(750)
    move.move(x,y)
    if h==650:
        frame(p,label+'-drag',120)
    move.end()
    assert len(worn(p))==5 and p.locator('[data-trial-slot=ear]').count()
    for i in [3,4,5]:
        t(f'[data-trial]:nth-child({i})')
    full=worn(p)
    assert len(full)==8
    assert p.locator(chips).count()==8
    sizes.append(geometry(p))
    if h==650:
        frame(p,label+'-eight',900)
    move.start(mirror)
    move.move(x+105,y+13)
    p.wait_for_timeout(160)
    assert p.locator('.breezy').count()==1
    gust=lambda:p.locator('.companion-dress').evaluate("e=>Number(e.style.getPropertyValue('--gust'))")
    assert gust()>.9
    tail=p.locator('.companion-rabbit .scarf-tail')
    swing=tail.evaluate('e=>getComputedStyle(e).transform')
    assert swing!='none'
    if h in (650,820):
        frame(p,label+'-wind')
    move.move(x-60,y+15)
    p.wait_for_timeout(150)
    assert gust()<-.9
    assert tail.evaluate('e=>getComputedStyle(e).transform')!=swing
    move.end()
    assert not gust() and not p.locator('.breezy').count() and worn(p)==full
    t('[data-trial-slot=head]')
    t(repeat)
    p.locator('[data-gesture=tap]').wait_for(state='attached')
    assert len(worn(p))==8
    assert p.locator('[data-trial-slot=head]').get_attribute('aria-pressed')=='true'
    t(take_off)
    assert len(worn(p))==7
    t(undo)
    assert worn(p)==full
    if h==650:
        # Try the gap suggested by the last usability review. Browser touch
        # retargeting must not activate the neighbouring "shop" action.
        left=p.locator(take_off).bounding_box()
        right=p.locator(goto).bounding_box()
        gap=right['x']-(left['x']+left['width'])
        assert gap>=13.5,gap
        p.touchscreen.tap(right['x']-gap/2,left['y']+left['height']/2)
        assert p.locator('.in-studio').count()==1 and worn(p)==full
        for slot in ['scarf','shoes','ear','head']:
            t(f'[data-trial-slot={slot}]')
            p.touchscreen.tap(left['x']+left['width']-6,left['y']+left['height']/2)
            assert len(worn(p))==7 and p.locator('.in-studio').count()==1
            t(undo)
            assert worn(p)==full
    # Visit a single product, see no debit, and resume the entire draft.
    to_shop=point(p,goto)
    t(goto)
    assert p.locator(pay).is_disabled()
    assert worn(p)==['jewelry-chime-deer-0']
    p.touchscreen.tap(*to_shop)
    assert state(p)==base
    t(door)
    assert worn(p)==full
    assert p.locator('[data-studio-tab=jewelry]').get_attribute('aria-pressed')=='true'
    t('[data-studio-tab=sets]')
    t(book)
    for sheet in range(5):
        assert p.locator('[data-studio-index]').count()==(10 if sheet==4 else 20)
        sizes.append(geometry(p))
        if sheet==0 and h in (650,820):
            frame(p,label+'-book')
        if sheet<4:
            t('[data-step="1"]')
    t('[data-studio-index="89"]')
    assert p.locator(cards).count()==5
    t(first)
    assert len(worn(p))==4 and 'scarves-chime-deer-0' in worn(p)
    t(undo)
    assert worn(p)==full
    t('[data-studio-tab=scarves]')
    t(book)
    assert p.locator('[data-studio-index]').count()==8
    t('[data-studio-index="7"]')
    t('[data-trial="scarves-guitar-0"]')
    t('[data-studio-tab=clothes]')
    assert p.locator('[data-trial="clothes-guitar-0"]').count()==1
    t(book)
    t('[data-step="1"]')
    t('[data-studio-index="50"]')
    assert p.locator('[data-trial=sky]').count()
    t('[data-trial=sky]')
    assert len(worn(p))==8 and "sky" in worn(p)
    assert p.locator('.companion-rabbit [data-wear-item=sky]').get_attribute('transform')=='translate(258 7) scale(-1 1)'
    sizes.append(geometry(p))
    if h==650:
        frame(p,label+'-old-new',980)
    t(door)
    assert not worn(p)
    t(door)
    assert not worn(p) and p.locator(undo).is_disabled()
    p.emulate_media(reduced_motion='reduce')
    p.evaluate("starts.length=0")
    t(first)
    t('[data-studio-tab=scarves]')
    t(first)
    t(repeat)
    move.start(mirror)
    move.move(x+106,y)
    assert tail.evaluate('e=>getComputedStyle(e).transform')=='none'
    move.end()
    assert not p.locator('.fitting-demo').is_visible()
    assert not set(p.evaluate("starts")).intersection({'give-costume','show-breeze','unfold-silk','lift-scarf','shoe-tap'})
    assert state(p)==base
    t(home)
    p.locator('.companion-links').wait_for()
    assert not p.locator('.studio-browser,.fitting-sample,.fitting-demo').count()
    assert not p.locator('.rabbit-button [data-wear-item]').count()
    p.reload()
    t('#welcome-start')
    t(shop)
    assert not worn(p)
    assert not errors, errors
    p.close()
    print(args.engine,label,'OK',flush=True)
    return dict(case='interaction',viewport=[w,h],targetMin=min(sizes),layouts=len(sizes),slots=8,
                drag='CDP touch' if move.cdp else 'mouse',cancel=True,wind=True,undo=True,
                noCharge=True,legacy=True,reducedMotion=True)



def wallet(browser):
    p=page_at(browser)
    t=lambda selector:tap(p,selector)
    move=Move(p)
    before=state(p)
    scarf='scarves-chime-deer-0'
    t(door)
    t(first)
    t('[data-studio-tab=scarves]')
    t(first)
    trial=worn(p)
    origin=point(p,goto)
    t(goto)
    assert p.locator(pay).is_enabled()
    assert worn(p)==[scarf]
    # A second tap at the same location must not turn inspection into a sale.
    p.touchscreen.tap(*origin)
    assert state(p)==before
    t(door)
    assert worn(p)==trial
    t(goto)
    x,y=point(p,pay)
    move.start(pay)
    move.move(*point(p,mirror))
    move.move(x,y)
    move.end()
    assert state(p)==before
    move.start('[data-outfit=scarves-snow-pal-0]')
    move.move(x,y)
    move.end()
    assert state(p)==before and worn(p)==[scarf]
    t('[data-outfit=scarves-snow-pal-0]')
    assert p.locator(pay).is_disabled()
    frame(p,'reserved')
    t('[data-bare]')
    move.start(f'[data-outfit={scarf}]')
    move.move(*point(p,mirror))
    move.end()
    assert worn(p)==[scarf] and state(p)==before
    geometry(p)
    frame(p,'buy-one',900)
    p.touchscreen.tap(x,y)
    p.touchscreen.tap(x,y)
    p.locator(pay).wait_for(state='hidden')
    purchased=state(p)
    assert purchased['balance']==2
    assert purchased['pet']['wardrobe']==[scarf]
    assert purchased['pet']['accessories']==dict(scarf=scarf)
    assert purchased['ledger'][:-1]==before['ledger']
    entry=purchased['ledger'][-1]
    assert (entry['kind'],entry['item'],entry['amount'])==('outfit',scarf,-1)
    t(door)
    assert worn(p)==trial
    t('[data-trial-slot=scarf]')
    t(goto)
    assert p.locator('[data-owned-only]').get_attribute('aria-pressed')=='true'
    assert p.locator(pay).is_disabled()
    t('[data-remove-slot=scarf]')
    p.locator('[data-remove-slot=scarf]').wait_for(state='detached')
    assert not worn(p)
    t(f'[data-outfit={scarf}]')
    t(pay)
    p.locator('[data-remove-slot=scarf]').wait_for()
    t(home)
    frame(p,'home',350)
    assert p.locator(f'.rabbit-button [data-wear-item="{scarf}"]').count()==1
    for room in ['walk','bubbles','music']:
        t(f'[data-act="pet-{room}"]')
        p.locator(f'[data-wear-item="{scarf}"]').first.wait_for(state='attached')
        t(home)
    p.reload()
    t('#welcome-start')
    t(shop)
    assert worn(p)==[scarf]
    saved=state(p)
    assert saved['ledger']==purchased['ledger']
    assert saved['pet']['wardrobe']==[scarf] and saved['balance']==2
    # A full legacy outfit under a new scarf still fits the smallest view.
    p.evaluate("""async()=>{
      const db=await import('./src/store.js'),s=await db.readKey('main');
      const {keepOutfit}=await import('./src/wardrobe-model.js');
      s.balance=90;
      for(const id of ['sky','jewelry-crown','jewelry-butterfly','jewelry-pearl',
           'jewelry-brooch','jewelry-bracelet','shoes-mary']) {
        if(!keepOutfit(s,id)) throw Error(id);
      }
      await db.write(s);
    }""")
    p.reload()
    t('#welcome-start')
    t(shop)
    assert len(worn(p))==8 and p.locator('[data-remove-slot]').count()==8
    assert p.locator('.companion-rabbit [data-wear-item=sky]').get_attribute('transform')=='translate(258 7) scale(-1 1)'
    minimum=geometry(p)
    frame(p,'eight-owned',500)
    t(door)
    assert len(worn(p))==8
    t('[data-studio-tab=scarves]')
    t('[data-trial="scarves-snow-pal-0"]')
    t(goto)
    assert p.locator('.temporarily-stored[data-remove-slot=scarf]').count()==1
    geometry(p)
    before_failure=state(p)
    p.evaluate("""()=>{
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args){
        IDBObjectStore.prototype.put=put;
        throw Error("synthetic interrupted purchase");
      }
    }""")
    t(pay)
    p.locator('.saving-error').wait_for()
    assert p.locator(pay).is_disabled()
    assert str(before_failure['balance']) in p.locator('[data-companion-balance]').inner_text()
    p.reload()
    t('#welcome-start')
    t(shop)
    restored=state(p)
    for key in ('balance','ledger','pet','completed','runs'):
        assert restored.get(key)==before_failure.get(key),key
    assert len(worn(p))==8 and scarf in worn(p)
    assert not [e for e in restored['events'] if e['type']=='attempt']
    # During a sellout the mixing room still exposes every piece and the
    # "go to" action selects the correct page of the newest-first closet.
    p.evaluate("""async()=>{
      const db=await import('./src/store.js'),s=await db.readKey('main');
      const {wardrobeItems}=await import('./src/wardrobe-art.js');
      s.pet.wardrobe=Object.keys(wardrobeItems);
      await db.write(s);
    }""")
    p.reload()
    t('#welcome-start')
    t(shop)
    assert p.locator('.empty-wardrobe').count()==1
    snapshot=state(p)
    t(door)
    t(first)
    t(goto)
    assert p.locator('[data-outfit="clothes-chime-deer-0"][aria-pressed=true]').count()==1
    assert p.locator('[data-owned-only]').get_attribute('aria-pressed')=='true'
    t(pay)
    p.locator('[data-keep-outfit][data-wearing]').wait_for()
    assert state(p)['balance']==snapshot['balance'] and state(p)['ledger']==snapshot['ledger']
    assert not errors, errors
    p.close()
    return dict(case='wallet',minTarget=minimum,inspectionFree=True,confirmedDebit=1,reserved=2,
                doubleTap=True,freeRewear=True,loadEight=True,failedSaveRestored=True,soldOut=True)



def audio(browser):
    p=page_at(browser)
    clips=p.evaluate("""async()=>{
      const {fittingLines}=await import('./src/starlight/lines.js');
      const data=await (await fetch('./assets/audio/manifest.json')).json();
      return Object.fromEntries(Object.entries(fittingLines).map(([k,v])=>[k,data[v]]));
    }""")
    def voice(key):
        file=clips[key]
        p.wait_for_function("f=>voiceRequests.some(r=>r.file===f && r.playing)",arg=file)
    t=lambda s:tap(p,s)
    t(repeat)
    voice('shop')
    points = p.locator('.outfit-rack [data-outfit]').evaluate_all("""bs=>bs.map(b=>{
        const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];
    })""")
    assert len(points)==5
    for i in range(20):
        p.touchscreen.tap(*points[i%5])
        p.wait_for_timeout(135)
    voice('locked')
    requests = lambda key:p.evaluate("f=>voiceRequests.filter(r=>r.file===f).length",arg=clips[key])
    assert requests('locked')==1
    t(repeat)
    assert requests('locked')==2
    t('[data-bare]')
    t(door)
    voice('studio')
    t(book)
    voice('atlas')
    t('[data-studio-index="0"]')
    t(first)
    voice('wear')
    t('[data-studio-tab=scarves]')
    voice('switch')
    t(first)
    voice('scarf')
    for i in (2,3,4,5):
        t(f'[data-trial]:nth-child({i})')
    assert requests('scarf')==1
    t('[data-trial-slot=scarf]')
    voice('remove')
    count=p.evaluate('voiceRequests.length')
    t(repeat)
    p.wait_for_function('n=>voiceRequests.length>n',arg=count)
    assert p.evaluate('voiceRequests.at(-1).file')==clips['remove']
    assert p.evaluate("voiceRequests.every(r=>r.silent)")
    media=p.evaluate("""async files=>{
      const context=window.AudioContext && new AudioContext();
      const result=[];
      for(const file of files){
        const res=await fetch('./assets/audio/'+file);
        const data=await res.arrayBuffer();
        const row={file,status:res.status,size:data.byteLength,
          playing:voiceRequests.some(r=>r.file===file && r.playing)};
        if(context){
          const sound=await context.decodeAudioData(data);
          row.seconds=Number(sound.duration.toFixed(3));
          const samples=sound.getChannelData(0);
          row.peak=Number(samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0).toFixed(3));
          row.clipped=samples.reduce((n,x)=>n+Number(Math.abs(x)>=1),0);
          row.rms=Number(Math.sqrt(samples.reduce((m,x)=>m+x*x,0)/samples.length).toFixed(4));
        }
        result.push(row);
      }
      if(context) await context.close();
      return result;
    }""", list(clips.values()))
    assert len(media)==8 and all(c['status']==200 and c['size']>1500 and c['playing'] for c in media)
    if args.engine=='chromium':
        assert all(c['seconds']>.7 and c['peak']>.03 and c['rms']>.005
                   and not c['clipped'] for c in media)
    t(home)
    assert not errors,errors
    p.close()
    return dict(case='audio',played=sum(c['playing'] for c in media),files=media,
                rapidTaps=20,autoStarts=1,manualReplay=True,scarfChanges=5,scarfStarts=1,silent=True,
                decoded=sum('seconds' in c for c in media))


with sync_playwright() as pw:
    browser=getattr(pw,args.engine).launch()
    try:
        if args.only in (None,'sets'):
            rows.append(all_sets(browser))
        if args.only in (None,'interaction'):
            for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
                rows.append(interaction(browser,w,h))
        if args.only in (None,'wallet'):
            rows.append(wallet(browser))
        if args.only in (None,'audio'):
            rows.append(audio(browser))
    except Exception:
        print('Page errors',errors[:4],flush=True)
        for i,ctx in enumerate(browser.contexts):
            if ctx.pages:
                frame(ctx.pages[0],"failure-"+str(i))
        raise
    finally:
        browser.close()

assert not errors, errors
data=dict(engine=args.engine,rows=rows,errors=errors)
(out/'results.json').write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf8')
print('PASS',args.engine,rows,flush=True)
