"""Check interruptions and failed writes with real gestures and an isolated IndexedDB."""
from pathlib import Path
import sys
from adventure_replay import game, Replay, record

board = ".dew-board"
cloud = (604, 66)
album = (1045, 145)


def exercise(t):
    p = t.page
    p.set_default_timeout(7500)
    initial = t.state()

    def enter():
        t.tap("[data-act=pet-garden]")
        t.waiting(board)

    def again():
        p.reload()
        t.welcome()
        enter()

    def fresh():
        return t.state()["pet"]["dewGarden"]["free"]

    def drag(*points, **kw):
        t.stroke(board, points, **kw)

    def settle(expected):
        p.locator(board + "[data-raining=false]").wait_for(timeout=25000)
        t.await_save(lambda: fresh()["drop"] is None)
        b = fresh()
        assert b["water"] == expected and b["queue"] == 0, b

    def dispatch(kind, point=None):
        values = p.locator(board).evaluate("""(el,[x,y])=>{
          const pt=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());
          return [{x:pt.x,y:pt.y,id:0}]
        }""", point) if point else []
        t.cdp.send("Input.dispatchTouchEvent", dict(type="touch"+kind, touchPoints=values))

    def hide():
        p.evaluate("""()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        }""")

    def show():
        p.evaluate("""()=>{
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        }""")

    def bead():
        return p.locator("[data-dew-drop]").get_attribute("transform")

    enter()
    # Offset taps and long, slow strokes should be as usable as fast ones.
    drag((819, 145), (820, 232))
    assert fresh()["side"][0] == 1
    drag((386, 142), (386, 158), (380, 178), (388, 210), (390, 230), delay=570)
    assert fresh()["side"][0] == -1
    before = fresh()
    if t.cdp:
        p.locator(board).evaluate("""e=>e.addEventListener('gotpointercapture',
            ev=>e.releasePointerCapture(ev.pointerId),{once:true})""")
        drag((788, 143), (799, 258))
        drag((793, 153), (793, 228), cancel=True, extra=True)
        assert fresh() == before
        dispatch("Start", cloud)
        dispatch("Move", (212, 114))
        p.wait_for_timeout(570)
        dispatch("End")
        assert fresh() == before
        # A genuine long press releases only one if the child lets go early.
        dispatch("Start", cloud)
        t.waiting(board+"[data-raining=true]")
        dispatch("End")
        settle([1, 0, 0])
        t.tap("[data-dew=undo]")
        t.await_save(lambda: fresh() == before)
        # Interrupt a hold before the second bead. Page restore alone must
        # restart the unfinished bead without keeping the press alive.
        dispatch("Start", cloud)
        t.waiting(board+"[data-raining=true]")
        p.evaluate("window.dispatchEvent(new Event('pagehide'))")
        paused = bead()
        dispatch("End")
        p.wait_for_timeout(520)
        assert bead() == paused
        assert fresh()["drop"] and fresh()["queue"] == 0
        p.evaluate("window.dispatchEvent(new Event('pageshow'))")
        settle([1, 0, 0])
        t.tap("[data-dew=undo]")
        t.await_save(lambda: fresh() == before)

    # Change direction while rolling, then check that opening the book and
    # background/foreground transitions leave the active drop in place.
    drag(cloud)
    p.wait_for_timeout(210)
    drag((809, 158), (814, 231))
    assert fresh()["side"][0] == 1
    drag(album)
    t.waiting(".dew-book")
    still = bead()
    hide()
    p.wait_for_timeout(450)
    show()
    p.wait_for_timeout(450)
    assert still == bead() and fresh()["drop"]
    t.tap("[data-flower=close]")
    settle([0, 0, 1])
    t.tap("[data-dew=undo]")
    t.await_save(lambda: fresh() == before)
    for _ in range(3):
        drag(cloud)
    hide()
    paused = bead()
    p.wait_for_timeout(430)
    assert paused == bead()
    snapshot = fresh()
    assert snapshot["drop"] and snapshot["queue"] == 2, snapshot
    show()
    again()
    settle([3, 0, 0])
    t.snap("restored")
    drag((230, 551), (221, 517))  # distinguish incidental movement from a return
    settle([3, 0, 0])
    drag((219, 550), (213, 445))
    settle([2, 0, 0])
    # Force a failed real transaction on the launch. The frozen screen cannot
    # initiate a later save that accidentally commits the failed gesture.
    good = fresh()
    p.evaluate("""()=>{
      const real=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args){
        IDBObjectStore.prototype.put=real;
        const r=real.apply(this,args);
        this.transaction.abort();
        return r;
      };
    }""")
    drag(cloud)
    t.waiting(".saving-error")
    t.snap("storage-error")
    hide()
    p.evaluate("window.dispatchEvent(new Event('pagehide'))")
    show()
    p.wait_for_timeout(360)
    assert fresh() == good
    again()
    assert fresh() == good
    settle([2, 0, 0])
    drag(cloud)
    settle([3, 0, 0])
    t.tap("[data-dew=home]")
    t.waiting(".adventure")
    assert not p.evaluate("()=>scrollX||scrollY||getSelection().toString()")
    end = t.state()
    for key in ["balance", "ledger", "runs", "completed", "active"]:
        assert initial.get(key) == end.get(key), key
    assert not [e for e in end["events"] if e.get("type") in ("attempt", "hint")]
    return dict(offset=True, lostCapture=bool(t.cdp), twoFingers=bool(t.cdp),
                pageRestore=bool(t.cdp), interruptedHold=bool(t.cdp), queuedOnce=True,
                visibility=True, albumPause=True, midRollSteer=True, abortRecovered=True,
                unchangedLedger=True)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    with game(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "") as (browser, url):
        t = Replay(browser, url, out)
        try:
            row = exercise(t)
            record(out, row)
            print("PASS", row)
        except Exception:
            t.snap("failed")
            print(t.errors)
            raise
        finally:
            t.close()
