"""Open every visible card and return home through its own controller, without answering."""
from pathlib import Path
from adventure_replay import game, record, Replay
import sys

back = ", ".join([
    "[data-world=home]", "[data-weekend=home]", "[data-bonus=home]",
    "[data-story-home]", "[data-family-home]", "[data-yard-home]",
    "[data-garden-home]", "button[aria-label=回家]"
])


def run(t, start, end):
    p = t.page
    p.set_default_timeout(10000)
    rows = []
    initial = t.state()
    failed = []
    p.on("response",lambda r: failed.append(r.url) if r.status>=400 and "/src/packs/" in r.url else None)
    if start>1:
        n = 1+10*((start-1)//10)
        t.tap("[data-map]")
        t.tap(f'[data-chapter="{n}"]')
        for _ in range(n,start):
            t.tap("[data-adventure-page]")
    for chapter in range(start,end+1):
        first = chapter*5-4
        t.waiting(f'[data-number="{first}"]')
        cards = p.locator("[data-level]").evaluate_all("""cs=>cs.map(c=>[+c.dataset.number,+c.dataset.level])""")
        assert [n for n,_ in cards] == list(range(first,first+5)),cards
        p.locator("[data-waiting-cover]").first.wait_for(state="detached")
        assert p.locator('.level-art svg').count() >= 5
        if chapter in (1, 7, 26, 43, 50):
            t.snap(f"chapter-{chapter}")
        for number,id in cards:
            t.tap(f'[data-level="{id}"]')
            t.waiting(back)
            assert not p.locator(".activity-wait,.saving-error").count()
            current = t.run()
            assert current["level"] == id and current["questions"]
            assert not current["settled"] and current["step"] == 0
            assert not t.errors and not failed,(t.errors,failed)
            rows.append({"number":number,"level":id,"questions":len(current["questions"])})
            t.tap(back)
            t.waiting(f'[data-level="{id}"]')
        print("PASS chapter",chapter,[id for _,id in cards],flush=True)
        record(t.out,rows)
        if chapter<end:
            t.tap("[data-adventure-page]")
    state = t.state()
    assert state["ledger"] == initial["ledger"] and state["balance"] == initial["balance"]
    assert not [e for e in state["events"] if e.get("type") in ("attempt","hint")]
    assert not state["completed"] and len(state["runs"]) == len(rows)
    assert len(set(r["level"] for r in rows))==len(rows)
    if start==1 and end==50:
        assert {r['level'] for r in rows}==set(range(1,251))
    print("PASS",len(rows),"live cards, illustrations and return buttons")


if __name__=="__main__":
    out=Path(sys.argv[1])
    engine=sys.argv[2]
    start,end=(map(int,sys.argv[3:5]) if len(sys.argv)>=5 else (1,50))
    with game(engine,"dist/") as (browser,base):
        t=Replay(browser,base,out)
        try:run(t,start,end)
        except Exception:
            print(t.errors,t.page.locator('body').inner_text()[:130])
            t.snap("failed")
            raise
        finally:t.close()
