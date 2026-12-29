"""Verify the dinner and birthday prompts in a fresh, silent Chromium context."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright
from quiet_playback import quiet_playback

manifest = json.loads(Path("assets/audio/manifest.json").read_text(encoding="utf8"))
dinner = "谢谢你！一起拍张照片吧！还可以再玩一次哦！"
birthday = "谢谢你！拉开礼物的丝带，送给兔子，还可以拍照和再吹蜡烛！"
opened = "礼盒开啦！把小礼物拖给兔子，也能拿回来换一换。"
output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("test-results/party-audio/results.json")
output.parent.mkdir(exist_ok=True, parents=True)


def enter(kind):
    page.evaluate("""async kind => {
      const m=await import('./src/model.js'),pm=await import('./src/party-model.js');
      const st=await import('./src/store.js'),wm=await import('./src/wardrobe-model.js');
      await st.openStore();
      const s=m.initial();
      s.balance=60;
      if (!m.startParty(s,kind)) throw Error(kind);
      const d=pm.partyPlay(s.party);
      if (kind==='dinner') {
        d.phase='serve';
        d.bowls=[true,true,false];
      } else {
        for (const id of ['jewelry-chime-deer-0','scarves-lotus-0'])
          if (!wm.keepOutfit(s,id)) throw Error(id);
        d.phase='candles';
      }
      await st.write(s);
    }""", kind)
    page.reload()
    page.locator("#welcome-start").tap()
    page.locator("[data-act=party-menu]").tap()
    page.locator(f"[data-party-select={kind}]").tap()
    page.locator(".rabbit-party-board").wait_for()


def center(sel):
    r = page.locator(sel).bounding_box()
    return r["x"] + r["width"]/2, r["y"] + r["height"]/2


def point(x, y):
    return page.locator(".rabbit-party-board").evaluate("""(svg,[x,y])=>{
        const m=svg.getScreenCTM();
        return [m.e+x*m.a,m.f+y*m.d];
    }""", [x, y])


def check_gesture(start, end, expected):
    def send(kind, coords=None):
        points = [{"id":1,"x":coords[0],"y":coords[1]}] if coords else []
        cdp.send("Input.dispatchTouchEvent", {"type":"touch"+kind,"touchPoints":points})

    with page.expect_request(lambda req: req.url.partition('?')[0].endswith(manifest[expected])):
        send("Start", start)
        for i in range(1, 13):
            send("Move", [a+(b-a)*i/12 for a,b in zip(start,end)])
        send("End")
    assert page.locator(".party-play-tools span").inner_text() == expected


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width":1180,"height":820},has_touch=True,is_mobile=True)
    quiet_playback(ctx)
    page = ctx.new_page()
    page.set_default_timeout(6000)
    cdp = ctx.new_cdp_session(page)
    page.goto("http://127.0.0.1:4174")
    page.locator("#welcome-start").tap()
    enter("dinner")
    check_gesture(center("[data-play=ladle]"), center('[data-bowl="2"]'), dinner)
    page.locator("[data-act=home]").tap()
    enter("birthday")
    check_gesture(point(370,226), point(650,226), birthday)
    check_gesture(point(250,315), point(345,315), opened)
    rabbit = page.locator('[data-rabbit="0"]')
    assert rabbit.locator('[data-wear-item="scarves-lotus-0"]').count() == 1
    assert rabbit.locator('[data-wear-item="jewelry-chime-deer-0"]').count() == 0
    page.locator("[data-act=home]").tap()
    for item in ["jewelry-chime-deer-0","scarves-lotus-0"]:
        page.locator(f'.rabbit-button [data-wear-item="{item}"]').wait_for(state="attached")
    browser.close()

result = {"completionLine":dinner, "requestedFile":manifest[dinner],
          "birthday":manifest[birthday], "opened":manifest[opened],
          "birthdayScarf":True, "homeHatRestored":True}
output.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf8")
print("PASS dinner, birthday, gift audio requests, birthday scarf and home hat")
