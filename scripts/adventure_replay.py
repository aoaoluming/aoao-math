"""Fresh browser and loopback server for the chapter and checkpoint replays."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
import time

from playwright.sync_api import sync_playwright
from quiet_playback import quiet_playback


ROOT = Path(__file__).resolve().parents[1]


class ReplayServer(ThreadingHTTPServer):
    # Tablet browsers can open several sockets while importing the source
    # graph. Keep loopback tests independent of the tiny default backlog.
    request_queue_size = 64


class Files(SimpleHTTPRequestHandler):
    # Reuse connections for the 160+ small modules, as the Node server does.
    # Contents still come from this run's snapshot, with no browser cache.
    protocol_version = "HTTP/1.1"

    # Each series reloads repeatedly. Keep the whole source module graph
    # on one revision, even when running a second edit in the working tree.
    source = {
        "/" + f.relative_to(ROOT).as_posix(): (f.read_bytes(), mime)
        for files, mime in [
            ((ROOT / "src").rglob("*.js"), "text/javascript"),
            ([ROOT / "style.css"], "text/css"),
            ([ROOT / "index.html"], "text/html"),
        ]
        for f in files
    }

    def handle_one_request(self):
        # WebKit may reset an idle socket on context.close(). Suppress only
        # that disconnect, never a failure while serving the requested file.
        self.raw_requestline = None
        try:
            super().handle_one_request()
        except ConnectionResetError:
            if self.raw_requestline is not None:
                raise
            self.close_connection = True

    def do_GET(self):
        path = self.path.partition("?")[0]
        match = self.source.get("/index.html" if path == "/" else path)
        if not match:
            return super().do_GET()
        content, mime = match
        self.send_response(200)
        self.send_header("Content-Type", mime+"; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, *args):
        pass


@contextmanager
def game(engine="chromium", path=""):
    if engine == "webkit":
        os.environ["PLAYWRIGHT_BROWSERS_PATH"] = str(next(
            f / ".tools/pw-browsers" for f in [ROOT, *ROOT.parents]
            if (f / ".tools/pw-browsers").is_dir()))
    with ReplayServer(("127.0.0.1", 0), partial(Files, directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = getattr(pw, engine).launch()
        try:
            yield browser, f"http://127.0.0.1:{server.server_port}/" + path
        finally:
            browser.close()
            server.shutdown()


class Replay:
    def __init__(self, browser, base, out, width=1024, height=650):
        self.context = browser.new_context(has_touch=True, is_mobile=True,
                                           viewport=dict(width=width, height=height))
        quiet_playback(self.context,record_prompts=True)
        self.page = self.context.new_page()
        self.page.set_default_timeout(18000)
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.offline_requests=[]
        if base.startswith("file:"):
            def block_network(route):
                self.offline_requests.append(route.request.url)
                route.abort()
            self.context.route("http*://**",block_network)
        self.cdp = self.context.new_cdp_session(self.page) if browser.browser_type.name=="chromium" else None
        self.out = Path(out)
        self.out.mkdir(parents=True, exist_ok=True)
        self.page.goto(base)
        self.welcome()

    def waiting(self, selector):
        self.page.locator(selector).first.wait_for()

    def tap(self, selector):
        self.page.locator(selector).first.tap()

    def welcome(self):
        self.tap("#welcome-start")
        self.page.locator("#welcome-start").wait_for(state="hidden")
        self.waiting(".adventure")

    def close(self):
        self.context.close()
        assert not getattr(self, "offline_requests", []), self.offline_requests
        assert not self.errors, self.errors

    def snap(self, name):
        self.page.screenshot(path=self.out/(name+".png"))

    def state(self):
        return self.page.evaluate("""()=>new Promise((ok,fail)=>{
          const open=indexedDB.open('aoao-math',1);
          open.onsuccess=()=>{
            const db=open.result,r=db.transaction('save').objectStore('save').get('main');
            r.onsuccess=()=>{db.close();ok(r.result)};
            r.onerror=()=>fail(r.error)
          };
        })""")

    def run(self):
        s = self.state()
        return s["runs"][s["active"]]

    def await_save(self, fn, timeout=12):
        end = time.monotonic() + timeout
        while time.monotonic() < end:
            if fn():
                return
            self.page.wait_for_timeout(40)
        raise AssertionError(("save not reached",self.errors,self.run()["level"],self.run()["step"]))

    def reach(self, level):
        target = f'[data-level="{level}"]'
        self.waiting(".adventure")
        if not self.page.locator(target).count() and self.page.locator("[data-map]").count():
            if self.page.url.endswith("/") and "/release/" not in self.page.url:
                chapter = self.page.evaluate("async id=>(await import('./src/course.js')).course.get(id).chapter",level)
                self.tap("[data-map]")
                self.tap(f'[data-chapter="{1+10*((chapter-1)//10)}"]')
        for _ in range(52):
            if self.page.locator(target).count():
                return
            self.tap("[data-adventure-page]")
        raise AssertionError((level, self.errors))

    def enter(self, level):
        self.reach(level)
        self.tap(f'[data-level="{level}"]')

    def resume(self, level):
        self.page.reload()
        self.welcome()
        self.enter(level)

    def touch_point(self, selector, point):
        x,y=self.page.locator(selector).first.evaluate("""(svg,[x,y])=>{
          const q=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
          return [q.x,q.y];
        }""",point)
        self.page.touchscreen.tap(x,y)

    def stroke(self, selector, points, cancel=False, extra=False, delay=0):
        screen = self.page.locator(selector).first.evaluate("""(e,pts)=>{
          const m=e.getScreenCTM();
          return pts.map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(m);
              return {x:p.x,y:p.y,id:0}});
        }""",points)

        if not self.cdp:
            # Playwright WebKit supports touch taps, but has no CDP touch
            # stream. Never claim to have simulated two fingers or cancel.
            if cancel or extra:
                raise ValueError("Multi-touch and touchcancel require Chromium")
            mouse = self.page.mouse
            mouse.move(screen[0]['x'], screen[0]['y'])
            mouse.down()
            for p in screen[1:]:
                mouse.move(p['x'], p['y'], steps=4)
            if delay:
                self.page.wait_for_timeout(delay)
            mouse.up()
            self.page.wait_for_timeout(75)
            return

        def send(kind, pts):
            self.cdp.send("Input.dispatchTouchEvent",dict(type="touch"+kind,touchPoints=pts))

        send("Start", screen[:1])
        second = [dict(x=290,y=420,id=1)] if extra else []
        if second:
            send("Start", screen[:1]+second)
        for p in screen[1:]:
            send("Move",[p]+second)
        if delay:
            self.page.wait_for_timeout(delay)
        send("Cancel" if cancel else "End", [])
        self.page.wait_for_timeout(75)

    def mission(self, task):
        sel = "[data-mission-area]"
        self.waiting(sel)
        c, d = task["course"], task["outing"]
        route = task["route"]
        if route == "turn":
            for index, lit in enumerate(d["marks"]):
                if not lit:
                    self.tap(f'[data-story="outing-target"][data-index="{index}"]')
                    self.page.wait_for_timeout(90)
        if route == "trail":
            for n in c["nodes"][d["progress"]+1:]:
                self.stroke(sel, [(n["x"],n["y"])])
        if route == "sweep":
            for i,pt in enumerate(c["patches"]):
                x,y=pt["x"],pt["y"]
                for _ in range(d["marks"][i],c["strokes"]):
                    self.stroke(sel, [(x-86,y),(x+86,y+9)])
        if route == "catch":
            for _ in range(c["count"]-d["caught"]):
                x=c["lanes"][0]
                self.stroke(sel,[(490,379),(x,385)],delay=274000/c["speed"]+1100)


def record(out, rows):
    (Path(out)/"results.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n","utf8")
