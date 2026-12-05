"""Run nine discovery levels using Chromium touch on a separate save."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
levels = [int(n) for n in sys.argv[2:]] or list(range(24, 33))
size = (1024, 650) if "small" in out.name else (1180, 820)

with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={"width": size[0], "height": size[1]},
                      is_mobile=True, has_touch=True)
    pg = c.new_page()
    pg.set_default_timeout(9000)
    cdp = c.new_cdp_session(pg)
    errors, requests = [], set()
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("request", lambda r: requests.add(r.url.rsplit("/", 1)[-1]))
    manifest = json.loads(Path("assets/audio/manifest.json").read_text(encoding="utf8"))

    def saved():
        return pg.evaluate("async () => (await import('./src/store.js')).openStore()")

    def current():
        s = saved()
        run = s["runs"][s["active"]]
        d = run["adventure"]["bonus"]
        n = d["stage"]
        return run["questions"][n//2], d["drafts"][str(n)]

    def attempts():
        return [e for e in saved()["events"] if e["type"] == "attempt"]

    def shot(name):
        pg.screenshot(path=out / f"{name}.png")

    def role(name, i=None):
        css = f'[data-workshop="{name}"]'
        return css if i is None else css + f'[data-index="{i}"]'

    def point(x, y):
        box = pg.locator(".weekend-board").bounding_box()
        scale = min(box["width"] / 1000, box["height"] / 540)
        return (box["x"] + (box["width"] - 1000 * scale) / 2 + x * scale,
                box["y"] + (box["height"] - 540 * scale) / 2 + y * scale)

    def center(selector):
        bb = pg.locator(selector).first.bounding_box()
        assert bb, selector
        return bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2

    def event(kind, *pts):
        cdp.send("Input.dispatchTouchEvent", {"type":kind, "touchPoints":[
          {"id":i,"x":x,"y":y} for i,(x,y) in enumerate(pts)]})

    def tap(css):
        event("touchStart", center(css))
        event("touchEnd")
        pg.wait_for_timeout(85)

    def drag(css, xy, cancel=False, two=False, picture=None):
        start = center(css)
        event("touchStart", start)
        for i in range(1, 8):
            event("touchMove", tuple(a + (b-a)*i/7 for a,b in zip(start,xy)))
        if two:
            second = center('[data-bonus="home"]')
            event("touchStart", xy, second)
            event("touchMove", xy, second)
        if picture:
            shot(picture)
        event("touchCancel" if cancel else "touchEnd")
        pg.wait_for_timeout(105)

    def open_level(level):
        selector = f'[data-level="{level}"]'
        page = 5 if level >= 30 else 4
        for _ in range(6):
            if pg.locator(selector).count():
                break
            current_page = pg.locator('.adventure-page-dots i').evaluate_all(
                "(items) => items.findIndex(i => i.classList.contains('current'))")
            css = "[data-adventure-back]" if current_page > page and pg.locator("[data-adventure-back]").count() else "[data-adventure-page]"
            tap(css)
        visibility = pg.locator("[data-adventure-page]").evaluate("""el => {
          const box = el.getBoundingClientRect();
          return [...el.querySelectorAll('svg,i')].every(child => {
            const r = child.getBoundingClientRect();
            return r.left >= box.left && r.right <= box.right;
          });
        }""")
        assert visibility, level
        if level == 24 and not (out / "home-5.png").exists():
            shot("home-5")
        tap(selector)
        pg.locator(".weekend-board").wait_for()

    def stage(n):
        pg.locator(f'.bonus-stage[data-stage="{n}"]').wait_for()

    def advance():
        tap('[data-bonus="advance"]')

    def resume(level, n, from_home):
        q, d = current()
        if from_home:
            tap('[data-bonus="home"]')
        else:
            pg.reload()
            tap("#welcome-start")
        open_level(level)
        stage(n)
        q2, d2 = current()
        assert q == q2
        assert {k:v for k,v in d.items() if k!="activeMs"} == {k:v for k,v in d2.items() if k!="activeMs"}

    def feet(q, slot):
        x = ([276, 513, 750] if len(q["profiles"])==3 else [354, 672])[slot//2]
        return point(x + (42 if slot%2 else -42), 284)

    def put_shoes(q, first_only=False):
        for slot, expect in enumerate(q["slots"]):
            d = current()[1]
            if slot in d["shoes"]:
                continue
            item = next(i for i, shoe in enumerate(q["stock"]) if
                        shoe["owner"]==expect["owner"] and shoe["foot"]==expect["foot"])
            drag(role("field-shoe", item), feet(q, slot))
            assert current()[1]["shoes"][item] == slot, (slot, item, current())
            if first_only:
                return

    def piece(q, lane, cancel=False, picture=None):
        d = current()[1]
        kind = q["units"][lane]
        pos = q["starts"][lane] + (d["pieces"][lane] + 0.5)*kind*58
        y = 265 if len(q["lanes"])==1 else 202+121*lane
        drag(role("unit-stock",kind), point(pos,y),cancel=cancel,two=cancel,picture=picture)
        assert current()[1]["pieces"][lane] == d["pieces"][lane] + int(not cancel)

    def free_play(level, phase):
        q, d = current()
        before = len(attempts())
        if level <= 26:
            row = int(level==26)
            drag(role("rope-pull",row*10), point(d["beads"][row][-1]-60,224+row*107))
            assert current()[1]["beads"][row] != d["beads"][row]
            assert len(current()[1]["beads"][row]) == len(d["beads"][row])
        elif level <= 29:
            put_shoes(q, first_only=True)
        else:
            piece(q,0)
            tap(role("mat-car"))
            assert current()[1]["drove"]
        assert len(attempts()) == before
        shot(f"{level}-free" if phase == 0 else f"{level}-free-{phase}")
        advance()

    pg.goto("http://127.0.0.1:4174")
    tap("#welcome-start")
    original = saved()
    for level in levels:
        open_level(level)
        stage(0)
        free_play(level, 0)
        for n in (1,3):
            stage(n)
            q,d = current()
            if q["prompt"] in manifest:
                assert manifest[q["prompt"]] in requests, level
            before_math = len(attempts())
            if level <= 26:
                row = int(level==26)
                drag(role("rope-pull",row*10), point(690,224+row*107),cancel=True,two=True)
                assert current()[1]["beads"] == d["beads"]
                if level < 26:
                    tap(role("rope-align"))
                    assert current()[1]["linked"]
                    wrong = (q["answer"][0]+1)%3
                    if n==1:
                        tap(role("bead-choice",wrong))
                        tap(role("bead-bell"))
                        assert not attempts()[-1]["correct"]
                    tap(role("bead-choice",q["answer"][0]))
                else:
                    assert pg.locator(f'{role("bead-bell")} .discovery-bell-idle').count() == 1
                    if n==1:
                        tap(role("bead-bell"))
                        assert not attempts()[-1]["correct"]
                    target = q["answer"][0]
                    while len(current()[1]["beads"][0]) < target:
                        drag(role("bead-stock"),point(852,224),picture=f"{level}-{n}-threading")
                    while len(current()[1]["beads"][0]) > target:
                        last = len(current()[1]["beads"][0])-1
                        drag(role("field-bead",last),point(260,448))
                    assert pg.locator(f'{role("bead-bell")} .discovery-bell-ready').count() == 1
                resume(level,n,n==3)
                shot(f"{level}-{n}-ready")
                tap(role("bead-bell"))
            elif level <= 29:
                tap(role("shoe-gate"))
                assert len(attempts()) == before_math
                item = next(i for i, place in enumerate(d["shoes"]) if place is None)
                drag(role("field-shoe",item),point(430,280),cancel=True,two=True)
                assert current()[1]["shoes"] == d["shoes"]
                if n==1:
                    empty = d["shoes"].index(None)
                    bad_slot = next(i for i, s in enumerate(q["slots"]) if
                        s["owner"]!=q["stock"][empty]["owner"] or s["foot"]!=q["stock"][empty]["foot"])
                    drag(role("field-shoe",empty),feet(q,bad_slot))
                    assert current()[1]["shoes"] == d["shoes"]
                put_shoes(q)
                rest = [i for i, location in enumerate(current()[1]["shoes"]) if location is None]
                if q["mode"]=="box":
                    for i in rest:
                        drag(role("field-shoe",i),point(896,346),picture=f"{level}-{n}-boxing")
                    assert current()[1]["shoes"].count("box") == len(rest)
                    box = pg.locator("[data-shoe-box]").bounding_box()
                    for i in rest:
                        shoe = pg.locator(role("field-shoe",i)).bounding_box()
                        assert box["x"] < shoe["x"] and shoe["x"]+shoe["width"] < box["x"]+box["width"]
                if q["mode"]=="count":
                    for i in rest:
                        tap(role("field-shoe",i))
                    tap(role("field-shoe",rest[0]))
                    assert len(current()[1]["counted"]) == len(rest)
                resume(level,n,n==3)
                shot(f"{level}-{n}-ready")
                tap(role("shoe-gate"))
            else:
                tap(role("mat-car"))
                assert len(attempts()) == before_math
                piece(q,0,True)
                if n==1:
                    piece(q,0,picture=f"{level}-{n}-measuring")
                    drag(role("unit-piece",0),point(215,455))
                    assert current()[1]["pieces"][0] == 0
                for lane, length in enumerate(q["lanes"]):
                    count = length//q["units"][lane]
                    for _ in range(count):
                        piece(q,lane)
                if q["mode"] != "lay":
                    if q["mode"] == "units":
                        boxes = [pg.locator(css).bounding_box() for css in
                                 ("[data-unit-tray]", role("mat-choice",0), role("mat-choice",1), role("mat-car"))]
                        assert all(right["x"] - (left["x"] + left["width"]) > 20
                                   for left,right in zip(boxes,boxes[1:]))
                    if n==1:
                        tap(role("mat-choice",(q["answer"][-1]+1)%3))
                        tap(role("mat-car"))
                        assert not attempts()[-1]["correct"]
                    tap(role("mat-choice",q["answer"][-1]))
                resume(level,n,n==3)
                shot(f"{level}-{n}-ready")
                tap(role("mat-car"))
            assert attempts()[-1]["correct"], (level,q,current()[1],attempts()[-1])
            shot(f"{level}-{n}-solved")
            advance()
            if n==1:
                stage(2)
                free_play(level, 2)
        pg.locator('.weekend-result-art').wait_for()
        shot(f"{level}-complete")
        tap('[data-bonus="home"]')
    final = saved()
    assert final["pet"] == original["pet"]
    assert final["balance"] == original["balance"] + 4*len(levels)
    assert set(final["completed"]) == {str(x) for x in levels}
    assert not errors, errors
    pg.wait_for_timeout(450)
    shot("home")
    stats={"levels":levels, "viewport":size, "attempts":len(attempts()),
           "correct":sum(e["correct"] for e in attempts()), "reward":4*len(levels), "errors":errors}
    (out / "results.json").write_text(json.dumps(stats,indent=2),encoding="utf8")
    print(stats,flush=True)
