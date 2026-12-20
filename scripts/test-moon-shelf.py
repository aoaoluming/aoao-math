"""Touch the complete shelf and import only synthetic backups into a disposable profile."""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright
from moon_shelf import card_names, find_toy

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
url = os.environ.get("MOON_URL", "http://127.0.0.1:4174/")
errors, records = [], []
legacy = 'skate jump kite swing bath fog light boat snow stamp clay rain'.split()


def tap(selector):
    p.locator(selector).tap()


def loc(action):
    return p.locator(f'[data-toy-action="{action}"]')


def touch(kind, *points):
    cdp.send("Input.dispatchTouchEvent", dict(type="touch"+kind, touchPoints=[
        dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))


def glide(*points):
    touch("Start",points[0])
    for pt in points[1:]:
        touch("Move",pt)
    touch("End")


def shot(name, geometry=False):
    p.screenshot(path=out/(name+'.png'))
    if geometry:
        # The scene summaries sent for visual review contain measured card frames
        # and navigation only. No profile, character artwork, scripts or CSS.
        body = p.evaluate("""()=>{
          let result='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+innerWidth+' '+innerHeight+'"><rect width="100%" height="100%" fill="#373261"/>';
          for(const b of document.querySelectorAll('.moon-box button,.toy-heading h1,.toy-pager span')){
            const r=b.getBoundingClientRect(),style=getComputedStyle(b);
            let label=b.innerText||b.getAttribute("aria-label")||'';
            const image=b.querySelector('svg'),card=b.closest('.toy-shelf'),archive=b.querySelector('.toy-footprint');
            const bg=card?style.getPropertyValue('--air'):b.hasAttribute('data-page')?'#ffdb9b':style.backgroundColor;
            result+='<g transform="translate('+Math.round(r.x)+' '+Math.round(r.y)+')" opacity="'+style.opacity+'"><rect width="'+Math.round(r.width)+'" height="'+Math.round(r.height)+'" rx="20" fill="'+bg+'" stroke="'+style.borderTopColor+'" stroke-width="'+style.borderTopWidth+'"/>';
            if(card) {
              result+='<ellipse cx="'+r.width/2+'" cy="'+r.height/2+'" rx="43" ry="36" fill="#fff4d9" opacity=".42"/>';
              label='';
            }
            if(image&&(!card||archive)&&!b.hasAttribute('data-act')&&!b.hasAttribute('data-toy-action')||archive){
              const svg=archive?archive.querySelector("svg"):image;
              const q=svg.getBoundingClientRect();
              result+='<svg viewBox="'+svg.getAttribute("viewBox")+'" x="'+(q.x-r.x)+'" y="'+(q.y-r.y)+'" width="'+q.width+'" height="'+q.height+'">'+svg.innerHTML+'</svg>';
              if(!b.innerText)label='';
            }
            if(label) result+='<text x="'+(r.width/2+(b.hasAttribute('aria-pressed')?17:0))+'" y="'+(r.height/2+6)+'" text-anchor="middle" font-size="17" fill="'+style.color+'">'+label.replaceAll('\\n',' ')+'</text>';
            result+='</g>';
          }
          return result+'</svg>';
        }""")
        (out/(name+'.svg')).write_text(body, 'utf8')


def check(items=None, archive=False, index=0):
    assert shelf.count()==1 and not p.locator('.toy-board').count()
    assert shelf.get_attribute("data-index")==str(index)
    assert shelf.get_attribute("data-archive")==str(archive).lower()
    assert p.locator('.toy-tabs [aria-current=page]').count()==1
    assert p.locator('.toy-books [aria-pressed=true]').get_attribute('data-book')==('played' if archive else 'fresh')
    names=card_names(p)
    assert len(names)==len(set(names)) and 0<len(names)<=12
    assert p.locator('.toy-footprint').count()==(len(names) if archive else 0)
    if items is not None:
        assert names==items,(names,items)
    bounds=p.locator('.moon-box button').evaluate_all("""bs=>bs.map(b=>{
        const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})""")
    for x,y,w,h in bounds:
        assert x>=0 and y>=0 and w>=44 and h>=44 and x+w<=1025 and y+h<=651, (x,y,w,h)
    assert not p.evaluate('scrollX||scrollY||getSelection().toString()')
    return names


def check_all(keys,played,title):
    fresh = [k for k in keys if k not in played]
    assert p.locator('.toy-books [data-book=fresh] b').inner_text()==str(len(fresh))
    assert p.locator('.toy-books [data-book=played] b').inner_text()==str(len(played))
    expected=[(group,j//12,items[j:j+12]) for group,items in ((False,fresh),(True,played)) for j in range(0,len(items),12)]
    fixed = p.locator('.toy-pager button').evaluate_all('bs=>bs.map(b=>b.getBoundingClientRect().x)')
    for i,(group,j,chunk) in enumerate(expected):
        check(chunk,group,j)
        label = p.locator('.toy-pager span')
        assert label.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        if len(played)>12:
            size = len(played) if group else len(fresh)
            assert f"{j+1} / {(size+11)//12}" in label.inner_text()
        else:
            assert label.inner_text()==f"{i+1} / {len(expected)}"
        assert p.locator('.toy-pager button').evaluate_all('bs=>bs.map(b=>b.getBoundingClientRect().x)') == fixed
        assert prev.is_disabled()==(i==0)
        assert nex.is_disabled()==(i+1==len(expected))
        if title in ('fresh','mixed','all','last'):
            shot(f'{title}-{i+1}', title in ('mixed','last') and (i==0 or group and j==0))
        if i+1<len(expected):
            nex.tap()
    for group,j,chunk in expected[-2::-1] if len(expected)>1 else []:
        prev.tap()
        check(chunk,group,j)
    if len(played)>12:
        p.locator('.toy-tabs [data-group=played]').last.tap()
        check(expected[-1][2], True, expected[-1][1])
        p.locator('.toy-tabs [data-sheet="0"]').first.tap()
        check(expected[0][2], expected[0][0], 0)
    records.append(dict(title=title,fresh=len(fresh),played=len(played),sheets=len(expected),fixedArrows=True))
    print('PASS',title,len(fresh),len(played),flush=True)


def backup():
    tap('[data-act=home]')
    tap('[data-act=parent-gate]')
    p.locator('#gate-input').fill('家长')
    tap('#gate-enter')
    with p.expect_download() as dl:
        tap('[data-act=backup]')
    return json.loads(dl.value.path().read_text('utf-8-sig'))


def install(data):
    p.locator("#import-file").set_input_files(dict(name="demo.json",mimeType="application/json",
        buffer=json.dumps(data,ensure_ascii=False).encode('utf8')))
    with p.expect_download() as dl:
        tap('#yes')
    assert dl.value.suggested_filename.startswith("aoao-before-import")
    p.locator('#yes').wait_for(state='detached')
    tap('[data-act=home]')
    tap('[data-act=pet-toys]')
    p.wait_for_function("document.querySelector('#toast').getBoundingClientRect().top >= innerHeight")


def gesture_suite():
    first=check()
    assert prev.is_disabled()
    assert p.locator('.toy-books [data-book=played]').is_disabled()
    a=(168,163)
    # Backtracking is not a tap. Edge swipes, diagonal/vertical motion, a gap,
    # short horizontal movement, pointer-cancel and losing capture stay put.
    for points in [[a,(650,163),a],[a,(698,176)],[a,(380,333)],[a,(163,411)],
                   [a,(118,163)],[(281,163)]]:
        glide(*points)
        check(first)
    touch('Start',a)
    touch('Move',(81,150))
    touch('Cancel')
    check(first)
    p.evaluate("document.addEventListener('pointerdown',e=>window.owner=e.pointerId,{once:true})")
    touch('Start',a)
    touch('Move',(81,150))
    shelf.evaluate("e=>e.releasePointerCapture(owner)")
    touch('Move',(41,150))
    touch('End')
    check(first)
    touch('Start',a)
    touch('Move',(49,150))
    p.evaluate("dispatchEvent(new Event('pagehide'))")
    touch('End')
    p.evaluate("dispatchEvent(new Event('pageshow'))")
    check(first)
    touch('Start',a)
    touch('Start',a,(873,319))
    touch('Move',a,(168,319))
    touch('Cancel')
    check(first)
    b=nex.bounding_box()
    x,y=b['x']+b['width']/2,b['y']+b['height']/2
    glide((x,y),(x-78,y),(x,y))
    glide((b['x']+4,y),(b['x']-9,y))
    check(first)
    glide((861,161),(500,170),(169,170))
    check(index=1)
    glide((168,161),(870,179))
    check(first)
    p.locator('[data-sheet="3"]').tap()
    check(index=3)
    p.locator('[data-sheet="4"]').tap()
    check(index=4)
    assert nex.is_disabled()
    glide((885,320),(160,310))
    check(index=4)
    tap('[data-book=fresh]')
    loc(first[0]).focus()
    p.keyboard.press('Enter')
    assert p.locator('.toy-board').get_attribute('data-toy')==first[0]
    loc('shelf').tap()
    loc(first[0]).click()
    loc('hear').tap()
    loc('again').tap()
    loc('shelf').tap()
    check(first)
    assert p.locator('.toy-books [data-book=played]').is_disabled()


def play_one(key):
    find_toy(p,key).tap()
    board=p.locator('.toy-board')
    x,y,k=board.evaluate("e=>{let m=e.getScreenCTM();return [m.e,m.f,m.a]}")
    if key=='cone':
        glide((x+348*k,y+408*k))
        assert loc("undo").is_enabled()
        loc('undo').tap()
    elif key=='jump':
        glide((x+500*k,y+307*k),(x+500*k,y+387*k))
        assert board.get_attribute('data-done')=='true'
    else:
        raise AssertionError(key)
    loc('shelf').tap()


def run():
    p.goto(url)
    tap('#welcome-start')
    tap('[data-act=pet-toys]')
    gesture_suite()
    keys=[]
    for j in range(5):
        keys.extend(check(index=j))
        if j<4:nex.tap()
    assert len(keys)==len(set(keys))==52 and set(legacy)<=set(keys)
    tap('[data-book=fresh]')
    check_all(keys,[],'fresh')
    play_one('cone')
    assert 'cone' not in check()
    assert p.locator('.toy-pager span').inner_text()=='1 / 6'
    tap('.toy-tabs [data-group=played]')
    check(['cone'],True)
    shot('first-paw',True)
    assert nex.is_disabled()
    prev.tap()
    check(index=4)
    glide((812,310),(264,320))
    check(['cone'],True)
    tap('.toy-books [data-book=fresh]')
    play_one("jump")
    p.reload()
    tap('#welcome-start')
    tap('[data-act=pet-toys]')
    check_all(keys,['jump','cone'],'reload')
    play_one('cone')
    check(['cone','jump'],True)
    tap('.toy-books [data-book=fresh]')
    check_all(keys,['cone','jump'],'replay')
    real=backup()
    actual=[e for e in real["events"] if e.get("part")=="moon-box"]
    assert [e['toy'] for e in actual]==['cone','jump','cone']
    assert not any(e['type']=='attempt' for e in real['events'])
    for title,order in [
        ('old',legacy),('mixed',keys[:13]+legacy+['cone']),('boundary',keys[:4]),
        ('last',keys[1:]),('all',keys)]:
        # Import a fresh synthetic history through the same parent controls.
        seen=list(dict.fromkeys(reversed(order)))
        events=[dict(actual[0],id=f"trial-{i}",toy=k) for i,k in enumerate(order)]
        events.extend([dict(actual[0],id="removed",toy="unknown"),
                       dict(actual[0],id="other",toy="snow",part="outside")])
        install(dict(real,events=events))
        check_all(keys,seen,title)
        if title=='last':
            play_one('cone')
            check(['cone',*seen[:11]],True)
            assert p.locator('.toy-books [data-book=fresh]').is_disabled()
        after=backup()
        assert all(after.get(k)==real.get(k) for k in ('balance','pet','ledger','active','runs','completed','memories','party'))
    install(real)
    check_all(keys,['cone','jump'],'restored')
    assert not errors, errors
    (out/'shelf.json').write_text(json.dumps(dict(tests=records,keys=keys,errors=errors),indent=2),'utf8')


with sync_playwright() as pw:
    b=pw.chromium.launch()
    ctx=b.new_context(viewport=dict(width=1024,height=650),has_touch=True,is_mobile=True,accept_downloads=True)
    p=ctx.new_page()
    p.set_default_timeout(7500)
    cdp=ctx.new_cdp_session(p)
    p.on("pageerror",lambda error:errors.append(str(error)))
    shelf=p.locator('.toy-shelf')
    prev=p.locator('[data-page=previous]')
    nex=p.locator('[data-page=next]')
    try:
        run()
    except Exception:
        p.screenshot(path=out/"error.png")
        print(errors)
        raise
    finally:
        b.close()
