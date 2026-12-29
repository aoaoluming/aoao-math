"""Play the garden and three winter toys in a fresh, disposable browser context."""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright
from moon_shelf import find_toy

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
width = int(os.environ.get('MOON_WIDTH', '1024'))
height = {1024: 650, 1180: 820, 1366: 1024}[width]
url = os.environ.get('MOON_URL', 'http://127.0.0.1:4174/')
prefix = f'{engine}-{width}'
errors = []
results = dict(width=width, height=height, engine=engine, errors=errors)
manifest = json.loads(Path('assets/audio/manifest.json').read_text('utf8'))

with sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    ctx = browser.new_context(viewport=dict(width=width, height=height),
                              has_touch=True, is_mobile=True)
    page = ctx.new_page()
    page.set_default_timeout(7500)
    page.on('pageerror', lambda error: errors.append(str(error)))
    resources = set()
    page.on('request', lambda req: resources.add(req.url) if
            req.resource_type != 'document' and not req.url.startswith(('data:', 'blob:')) else None)
    page.add_init_script("""
        window.clips=[]; window.played=[]; window.paused=[];
        window.mediaErrors=[];window.blocked=0;window.unavailable=0;
        document.addEventListener("audio-blocked",()=>blocked++);
        document.addEventListener("embedded-audio-unavailable",()=>unavailable++);
        const play=HTMLMediaElement.prototype.play, pause=HTMLMediaElement.prototype.pause;
        const expected=__LOCAL_FILES__;
        let embedded;
        const name=e=>{
          if (!e.src.startsWith('data:')) return new URL(e.src).pathname.split('/').at(-1);
          // Identify the actual embedded clip, even with no file name in its URL.
          embedded ??= new Map(Object.entries(window.__AOAO_AUDIO__).map(([line,src])=>[src,expected[line]]));
          return embedded.get(e.src) || 'unknown';
        };
        HTMLMediaElement.prototype.play=function(){
          clips.push(name(this));this.addEventListener("playing",()=>played.push(name(this)),{once:true});
          this.addEventListener("error",()=>mediaErrors.push(this.error?.code),{once:true});
          return play.call(this)
        };
        HTMLMediaElement.prototype.pause=function(){
          paused.push(name(this));return pause.call(this)
        };
    """.replace('__LOCAL_FILES__', json.dumps(manifest)))
    cd = ctx.new_cdp_session(page) if engine == 'chromium' else None

    def tap(selector):
        page.locator(selector).tap()

    def press(key):
        find_toy(page, key).tap()

    def snap(name, wait=160):
        page.wait_for_timeout(wait)
        page.screenshot(path=out / f'{prefix}-{name}.png')

    def state():
        return page.evaluate("""async ()=>{
          const db=await new Promise((ok,fail)=>{
            const req=indexedDB.open("aoao-math",1);
            req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)
          });
          const result=await new Promise((ok,fail)=>{
            const req=db.transaction("save").objectStore("save").get("main");
            req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)
          });
          db.close();return result
        }""")

    def frame(selector):
        global board, ox, oy, k
        board = page.locator(selector)
        ox, oy, k = board.evaluate('e=>{const m=e.getScreenCTM();return [m.e,m.f,m.a]}')
        assert all((ox >= 0, oy >= 0, ox + 1000*k <= width+1, oy + 520*k <= height+1))
        assert board.evaluate("e=>getComputedStyle(e).touchAction==='none'")
        if dressed:
            assert board.locator('.tailored.shod').count() == 1
            assert board.locator('[data-pet-wear]').count() == 6
            assert board.locator('[data-pet-outfit]').count() == 1
        for event in ('selectstart', 'contextmenu', 'dragstart'):
            assert board.evaluate("(e,t)=>!e.dispatchEvent(new Event(t,{bubbles:true,cancelable:true}))", event)

    def touch(t, *points):
        cd.send('Input.dispatchTouchEvent', dict(type='touch'+t, touchPoints=[
            dict(x=ox+x*k, y=oy+y*k, id=i+1) for i, (x, y) in enumerate(points)]))

    def hit(x, y):
        page.touchscreen.tap(ox+x*k, oy+y*k)
        page.wait_for_timeout(55)

    def stroke(a, *points, mid=None):
        touch('Start', a)
        for point in points:
            touch('Move', point)
        if mid:
            snap(mid, 85)
        touch('End')
        page.wait_for_timeout(110)

    def interactions():
        return [e for e in state()['events'] if e.get('part') in ('moon-box', 'outing')]

    def phase(name):
        assert board.get_attribute('data-phase') == name, (board.get_attribute('data-phase'), name, errors)

    def guard(a, b):
        before = interactions()
        page.evaluate("document.addEventListener('pointerdown',e=>window.pid=e.pointerId,{once:true})")
        touch('Start', a)
        page.wait_for_timeout(520)
        touch('Move', b)
        touch('Start', b, (360, 199))
        touch('Move', b, (630, 305))
        touch('Cancel')
        assert page.evaluate("!getSelection().toString()&&!scrollX&&!scrollY")
        touch('Start', a)
        touch('Move', b)
        # Capture the current pointer for an explicit browser loss.
        touch('Cancel')
        page.evaluate("document.addEventListener('pointerdown',e=>window.pid=e.pointerId,{once:true})")
        touch('Start', a)
        touch('Move', b)
        board.evaluate("e=>e.releasePointerCapture(pid)")
        touch('Move', (644, 280))
        touch('End')
        touch('Start', a)
        touch('Move', b)
        page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
        touch('End')
        page.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
        touch('Start', a)
        touch('Move', b)
        page.evaluate("window.dispatchEvent(new Event('pagehide'))")
        touch('End')
        page.evaluate("window.dispatchEvent(new Event('pageshow'))")
        page.wait_for_timeout(140)
        assert interactions() == before
        assert page.locator('.toy-hand').count() == 1

    def hear(walk=False):
        old = page.evaluate('clips.length')
        label = page.locator('.companion-line' if walk else '.moon-box p').inner_text()
        tap('[data-companion-repeat]' if walk else '[data-toy-action="hear"]')
        page.wait_for_timeout(110)
        current = page.evaluate('clips.at(-1)')
        assert page.evaluate('clips.length') == old + 1
        assert current == manifest[label], (current, label)

    def home():
        tap('[data-act=home]')
        page.locator('.companion-links').wait_for()
        assert page.locator('.toy-board,.toy-hand,.walk-room').count() == 0

    page.goto(url)
    tap('#welcome-start')
    results['standalone'] = page.evaluate("!!window.__AOAO_AUDIO__")
    dressed = os.environ.get('MOON_DRESSED') == '1'
    if dressed:
        page.evaluate("""async ()=>{
          const db=await import('./src/store.js');
          const {keepOutfit}=await import('./src/wardrobe-model.js');
          const s=await db.openStore();
          const items=['clothes-milk-bun-0','shoes-milk-bun-0',
                       ...Array.from({length:5},(_,i)=>'jewelry-milk-bun-'+i)];
          s.pet.wardrobe=items;
          for(const id of items)if(!keepOutfit(s,id))throw Error(id);
          await db.write(s)
        }""")
        page.reload()
        tap('#welcome-start')
    results['dressed'] = dressed
    # Leave a real unfinished level open in the same fresh save.
    tap('[data-level="1"]')
    tap('[data-world=home]')
    page.locator('.companion-links').wait_for()
    page.wait_for_timeout(450)
    before = state()
    assert before['active'] and not before['runs'][before['active']]['settled']
    tap('[data-act=pet-toys]')
    tap('[data-act=pet-walk]')
    frame('.companion-park>svg')
    hear(True)
    snap('garden', 465)
    if cd:
        guard((101, 361), (653, 407))
        assert 'gardenWalk' not in state()['pet']
        stroke((877, 85), (780, 89), (877, 85))
        assert interactions() == []
        stroke((700, 340), (700, 468))
        assert state()['pet']['lastStop'] == 2
        hit(251, 363)
        page.wait_for_timeout(510)
        stroke((84, 217), (290, 229))
        assert state()['pet']['gardenWalk']['open'] == 7
    else:
        for p in [(84, 217), (187, 181), (290, 229)]:
            hit(*p)
    hit(553, 146)
    hit(553, 146)
    assert state()['pet']['gardenWalk']['friend']
    assert interactions()[-1]['action'] == 'friend'
    if cd:
        stroke((157, 330), (384, 400), (520, 433), (637, 395), mid='song')
        stroke((637, 313), (755, 388), (999, 450))
        assert round(state()['pet']['gardenWalk']['pos'][0]) == 866
        stroke((947, 404), (846, 459), (743, 397), mid='fish')
        assert interactions()[-1]['action'] == 'swim'
    else:
        for p in [(406, 407), (521, 433), (632, 394), (755, 412)]:
            hit(*p)
    hit(877, 85)
    snap('night', 500)
    hear(True)
    garden = state()['pet']['gardenWalk']
    assert garden['night'] and garden['flower'] == 2 and garden['friend']
    home()
    page.reload()
    tap('#welcome-start')
    tap('[data-act=pet-toys]')
    tap('[data-act=pet-walk]')
    assert state()['pet']['gardenWalk'] == garden
    assert page.locator('.is-night .perched').count() == 1
    assert page.locator('.walk-room .open').count() == 3
    home()
    print('PASS garden restore', engine, width, flush=True)

    tap('[data-act=pet-toys]')
    snap('shelf', 340)
    cards = page.locator('.toy-shelf button')
    assert cards.count() == 12
    rects = cards.evaluate_all("es=>es.map(e=>{let b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})")
    for i, (x,y,w,h) in enumerate(rects):
        assert x >= 15 and y >= 0 and x+w <= width-15 and y+h < height and min(w,h) >= 95
        if i % 4:
            previous = rects[i-1]
            assert x - previous[0] - previous[2] >= 14
            page.touchscreen.tap(x-8, y+h/2)
        if i >= 4:
            page.touchscreen.tap(x+w/2, y-9)
    assert page.locator('.toy-board').count() == 0
    results['tile'] = rects[0]
    press('skate')
    frame('.toy-board')
    hear()
    snap('ice', 530)
    if cd:
        guard((166, 286), (410, 270))
        phase('play')
        touch('Start', (166, 282))
        touch('Move', (400, 275))
        touch('Move', (504, 344))
        # The body straightens and the ears settle above the same spot.
        # Check the contact shadow on the ice rather than the rotating head.
        get_pose = """e=>{const shadow=e.querySelector('[data-scene]>ellipse');
          return [shadow.cx.baseVal.value,shadow.cy.baseVal.value]}"""
        page.wait_for_function("""()=>Math.abs(document.querySelector(
            '.toy-board [data-scene]>ellipse').cx.baseVal.value-504)<1""")
        pos = board.evaluate(get_pose)
        page.wait_for_timeout(730)
        assert board.evaluate(get_pose) == pos, (pos, board.evaluate(get_pose))
        touch('Start', (504, 344), (395, 256))
        touch('Move', (612, 409), (150, 190))
        touch('Move', (831, 234), (843, 453))
        snap('glide', 60)
        touch('End')
        snap('ice-next', 670)
        phase('done')
        label = page.locator('.moon-box p').inner_text()
        assert page.evaluate('clips.at(-1)') == manifest[label]
        old = page.evaluate('paused.length')
        press('undo')
        assert page.evaluate('paused.length') > old
        phase('play')
        stroke((166, 282), (400, 275), (614, 414), (836, 233))
        stroke((836, 165), (699, 329), (453, 424), (192, 261))
        phase('done')
        press('again')
        phase('play')
        assert 'translate(295 398)' in board.inner_html()
    else:
        for point in [(400,275), (614,413), (830,238)]:
            for _ in range(4):
                hit(*point)
                if board.get_attribute('data-phase') == 'done':
                    break
        phase('done')
    press('shelf')
    print('PASS skating', engine, width, flush=True)

    press('bath')
    frame('.toy-board')
    hear()
    if cd:
        guard((137, 268), (439, 144))
    old = interactions()
    hit(844, 154)
    assert interactions() == old
    if cd:
        stroke((137,268), (436,149), (565,141), (582,270), (405,288), mid='foam')
        phase('rinse')
        hear()
        stroke((844,154), (612,175), (481,162), (368,171), mid='rinse')
    else:
        for _ in range(2):
            hit(137, 268)
        phase('rinse')
        for _ in range(2):
            hit(844, 154)
    phase('shake')
    hear()
    snap('wet', 275)
    hit(506, 243)
    phase('clean')
    snap('shake', 126)
    hear()
    if cd:
        stroke((728,356), (522,365), (195,392))
        hit(320,352)
    else:
        hit(728, 353)
    snap('duck', 80)
    phase('clean')
    hit(137, 268)
    phase('soap')
    press('undo')
    phase('clean')
    press('again')
    phase('soap')
    press('shelf')
    print('PASS bath', engine, width, flush=True)

    press('snow')
    frame('.toy-board')
    hear()
    snap('roll', 514)
    if cd:
        guard((314,418), (511,421))
        stroke((314,418), (418,402))
        phase('roll')
        stroke((418,398), (540,394), (616,377))
    else:
        for x in (314, 391, 468, 391):
            hit(x, 392)
    phase('lift')
    hear()
    snap('lift', 483)
    if cd:
        stroke((556,370), (613,221), (783,211), mid='stack')
    else:
        hit(770, 211)
    phase('dress')
    hear()
    if cd:
        before_miss = interactions()
        stroke((105,88), (429,426))
        assert interactions() == before_miss
        stroke((105,88), (555,121), (757,123))
    else:
        hit(106, 88)
    hit(108,202)
    assert board.get_attribute('data-done') == 'true'
    snap('scarf', 533)
    hit(245,91)
    hit(249,203)
    snap('hat', 620)
    hit(768,213)
    if cd:
        stroke((761,98), (520,116), (303,248), mid='back')
    else:
        hit(770, 128)
    assert board.get_attribute('data-done') == 'false'
    press('undo')
    assert board.get_attribute('data-done') == 'true'
    press('again')
    phase('roll')
    home()
    print('PASS snow', engine, width, flush=True)

    after = state()
    for key in ('runs', 'active', 'ledger', 'balance', 'completed'):
        assert before[key] == after[key], key
    for key,value in before['pet'].items():
        assert value == after['pet'][key], key
    events = interactions()
    assert {e.get('toy') for e in events} == {None, 'skate', 'snow', 'bath'}
    for event in events:
        assert event['type'] == 'pet_interact'
        assert all(event[k] is None for k in ('runId','level','displayLevel','questionIndex'))
    assert not [e for e in after['events'] if e['type']=='attempt']
    results['interactions'] = len(events)
    results['audioRequested'] = len(set(page.evaluate('clips')))
    results['audioPlaying'] = len(set(page.evaluate('played')))
    results['mediaErrorCodes'] = sorted(set(page.evaluate('mediaErrors')))
    assert page.evaluate('blocked') == 0
    if results['standalone'] and engine == 'webkit' and not results['audioPlaying']:
        # Windows WebKit without a decoder for embedded MP3 sources. Keep this
        # limitation visible, separate from MP3 playback over local HTTP.
        assert results['mediaErrorCodes'] == [4] and page.evaluate('unavailable') > 0
        assert page.locator('#toast.show').count() == 0
        results['mediaLimitation'] = 'embedded MP3 unsupported, touch only'
        print('LIMITATION:', results['mediaLimitation'], flush=True)
    else:
        assert not results['mediaErrorCodes']
        assert results['audioPlaying'] >= 10, results
    assert 'unknown' not in page.evaluate('clips')
    if results['standalone']:
        assert not resources, resources
        results['additionalRequests'] = 0
    tap('[data-act=mute]')
    page.wait_for_timeout(260)
    silent = page.evaluate('clips.length')
    tap('[data-act=pet-toys]')
    press('bath')
    press('hear')
    assert page.evaluate('clips.length') == silent
    home()
    tap('[data-act=pet-toys]')
    tap('[data-act=pet-walk]')
    frame('.companion-park>svg')
    tap('[data-companion-repeat]')
    hit(877, 85)
    assert page.evaluate('clips.length') == silent
    page.wait_for_timeout(160)
    page.evaluate("()=>{window.failedWrites=0;IDBObjectStore.prototype.put=function(){failedWrites++;throw Error('simulated disk failure')}}")
    hit(877,85)
    page.locator('#emergency').wait_for()
    assert page.locator('.walk-room').evaluate("e=>e.inert")
    hit(877,85)
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    page.wait_for_timeout(160)
    assert page.evaluate('failedWrites') == 1
    assert not errors, errors
    results.update(mute=True, saveFailureLock=True, restoredNight=True, untouchedRun=True,
                   untouchedEconomy=True, touch='CDP' if cd else 'WebKit tap')
    (out / f'{prefix}.json').write_text(json.dumps(results, indent=2), 'utf8')
    print('PASS', results, flush=True)
    browser.close()
