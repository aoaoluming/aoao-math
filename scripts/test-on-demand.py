"""Cancel, retry, interrupt and race real dynamic imports. Loopback guests only."""
from pathlib import Path
import re
import sys
from adventure_replay import game, record, Replay


def exercise(t, base):
    p = t.page
    p.set_default_timeout(8000)
    files = []
    p.on("request", lambda r: files.append(r.url))

    def module(name):
        return re.compile(r"/src/packs/[a-f0-9]{16}/"+name+r"-[a-z0-9]{8}\.js$")

    def leave_wait():
        t.tap("[data-wait-back]")
        p.locator(".activity-wait").wait_for(state="detached")

    def assert_same(before):
        now = t.state()
        for k in ("ledger","runs","balance","completed","party","active","pet"):
            assert before.get(k) == now.get(k), k

    def wait_held(held):
        t.waiting(".activity-wait.visible [data-wait-back]")
        assert len(held) == 1

    # A mid-download return cannot leave an empty run. Let the old import
    # arrive after entering a different room and check it cannot replace it.
    initial = t.state()
    held = []
    p.route(module("adventure"), lambda r: held.append(r), times=1)
    t.tap('[data-level="1"]')
    wait_held(held)
    t.snap("waiting")
    leave_wait()
    assert_same(initial)
    t.tap('[data-act=pet-garden]')
    t.waiting('.dew-board')
    held.pop().continue_()
    p.wait_for_timeout(550)
    assert p.locator('.dew-board').is_visible()
    assert_same(initial)
    t.tap('[data-dew=home]')
    t.waiting('.adventure')
    t.tap('[data-level="1"]')
    t.waiting('[data-world=home]')
    assert len(t.state()['runs']) == 1
    t.tap('[data-world=home]')
    t.waiting('.adventure')
    run = t.run()
    t.tap('[data-level="1"]')
    t.waiting('[data-world=home]')
    assert run['id'] == t.run()['id'] and run['questions'] == t.run()['questions']
    t.tap('[data-world=home]')
    t.waiting('.adventure')
    # Hiding while a new room is opening also cancels the pending choice.
    before = t.state()
    p.route(module("moon-create"), lambda r: held.append(r), times=1)
    t.tap('[data-act=pet-build]')
    wait_held(held)
    p.evaluate("""()=>{
     Object.defineProperty(document,'hidden',{configurable:true,value:true});
     document.dispatchEvent(new Event('visibilitychange'))
    }""")
    p.locator(".activity-wait").wait_for(state="detached")
    held.pop().continue_()
    p.evaluate("""()=>{
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    p.wait_for_timeout(480)
    assert_same(before)
    t.waiting('.adventure')

    # Use a separate synthetic wallet, outside the live page's save hooks.
    p.goto(base+"style.css")
    p.evaluate("""async()=>{
      const {openStore,write}=await import('./src/store.js');
      const s=await openStore();
      s.balance+=30;
      s.ledger.push({kind:"fixture",amount:30});
      await write(s);
    }""")
    p.goto(base)
    t.welcome()
    before = t.state()
    assert before['balance'] == 33
    t.tap('[data-act=birthday]')
    t.waiting('[data-buy=birthday]')
    assert not any(module('party-play').search(f) for f in files)
    p.route(module("party-play"), lambda r: r.abort(), times=1)
    t.tap('[data-buy=birthday]')
    t.waiting(".activity-wait.load-error")
    t.snap("failed-import")
    assert_same(before)
    leave_wait()
    assert p.locator('[data-buy=birthday]').is_enabled()
    assert_same(before)
    # Some engines remember failed module URLs until a fresh navigation.
    p.reload()
    t.welcome()
    t.tap('[data-act=birthday]')
    p.route(module("party-play"), lambda r: held.append(r), times=1)
    t.tap('[data-buy=birthday]')
    wait_held(held)
    assert_same(before)
    # A second activation during the import must not buy a second party.
    p.locator('[data-buy=birthday]').evaluate("b=>b.click()")
    held.pop().continue_()
    t.waiting('.rabbit-party-board')
    after = t.state()
    assert not any(module("dressed-rabbit").search(url) for url in files)
    assert after['balance'] == before['balance'] - 12
    assert len(after["ledger"]) == len(before["ledger"])+1
    assert len([e for e in after["events"] if e["type"]=="activity_purchased"]) == 1
    t.tap('[data-act=home]')
    t.waiting('.home')
    t.tap('[data-act=birthday]')
    t.waiting('.rabbit-party-board')
    assert t.state()['ledger'] == after['ledger']
    return dict(cancelled=True,hidden=True,lateImportIgnored=True,sameQuestion=True,
                failedImportNoDebit=True,duplicatePressSingleDebit=True,reopenNoDebit=True)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    with game(sys.argv[2],"dist/") as (b, base):
        t = Replay(b,base,out)
        try:
            result = exercise(t,base)
            print("PASS",result)
            record(out,result)
        except Exception:
            t.snap("failure")
            print(t.errors, t.page.locator('body').inner_text()[:160])
            raise
        finally:
            t.close()
