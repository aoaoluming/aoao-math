"""Load real-format, synthetic v1 saves (generated on 02c2b18), never a household profile."""
from adventure_replay import ROOT, game, record
from trip_replay import Trip
import json
import sys


def seed(t, base):
    p=t.page
    p.goto(base+'style.css')
    legacy=json.loads((ROOT/'scripts/fixtures/legacy-chapters.json').read_text('utf8'))
    preview=json.loads((ROOT/'scripts/fixtures/preview-171.json').read_text('utf8'))
    legacy[preview['id']]=preview
    stored=p.evaluate("""async runs=>{
      const m=await import("./src/model.js");
      const store=await import("./src/store.js");
      await store.openStore();
      const s=m.initial();
      s.balance=43;
      s.runs=runs;
      s.active="prior-63";
      s.completed={99:1};
      s.pet.owned=["legacy-synthetic-test"];
      s.ledger.push({id:'old-99',level:99,amount:4,kind:"first",reason:"第99关第一次通关"});
      s.events.push({id:"test-history",level:99,displayLevel:99,type:"exploration"});
      await store.write(s);
      return s
    }""",legacy)
    p.goto(base)
    t.welcome()
    return stored


def test(t,base):
    prior=seed(t,base)
    p=t.page
    t.tap('[data-level="63"]')
    t.waiting("[data-garden-aim]")
    assert t.run()["questions"]==prior["runs"]["prior-63"]["questions"]
    assert t.run()["adventure"]["garden"]["lives"]==3
    assert t.state()["pet"]==prior["pet"]
    nursery=p.evaluate("async()=> (await import('./src/seed-catalog.js')).newNursery()")
    t.tap("[data-garden-home]")
    t.waiting(".adventure")
    for level in (123,115):
        t.enter(level)
        t.waiting('#yard[data-phase="math"]')
        old=prior["runs"][f"prior-{level}"]
        assert t.run()["questions"]==old["questions"] and t.run()["id"]==old["id"]
        q=t.run()["questions"][0]
        assert p.locator("#line").inner_text()==q["prompt"]
        assert t.run()["adventure"]["lantern"]["mask"]==old["adventure"]["lantern"]["mask"]
        t.tap("[data-yard-help]")
        if level==123:
            assert "连起来数" in p.locator("#line").inner_text()
        t.lights(q["answer"],q["kind"])
        t.tap("#next")
        t.waiting('#yard[data-phase="action"]')
        t.drag("ride",(892,325))
        if level==123:
            # Abort the final IndexedDB transaction and prove the previous
            # completed action remains available without an early payout.
            before=t.state()
            p.evaluate("""()=>{
             const put=IDBObjectStore.prototype.put;
             IDBObjectStore.prototype.put=function(...args){
               IDBObjectStore.prototype.put=put;
               const req=put.apply(this,args);this.transaction.abort();return req};
             }""")
            t.tap("#next")
            t.waiting(".saving-error")
            assert t.state()==before
            t.resume(level)
            t.waiting('#yard[data-phase="action"]')
        t.tap("#next")
        t.waiting('#yard[data-phase="done"]')
        assert t.run()["settled"] and t.run()["reward"]==4
        t.tap("[data-yard-again]")
        t.waiting('#yard[data-phase="free"]')
        assert len(t.run()["questions"])==3
        if level==123:assert "pattern" in t.run()["questions"][0]
        t.tap("[data-yard-home]")
    t.waiting(".adventure")
    t.reach(171)
    assert '双子列车' in p.locator('[data-level="171"] .level-title').inner_text()
    t.enter(171)
    t.waiting('#yard[data-phase="math"]')
    assert t.run()["questions"]==prior["runs"]["preview-171"]["questions"]
    assert t.run()["adventure"]["lantern"]["mask"]==3
    assert '双子列车' in p.locator('.courtyard h1').inner_text()
    t.snap("old-train")
    t.tap('[data-yard-home]')
    t.waiting(".adventure")
    t.enter(17)
    t.waiting(".weekend-board")
    assert t.run()["id"]=="prior-17" and not t.run()["adventure"].get("sideTrip")
    s=t.state()
    assert s["balance"]==prior["balance"]+8
    assert s["ledger"][:len(prior["ledger"])]==prior["ledger"]
    assert s["events"][0]==prior["events"][0]
    # Completing the two old runs now creates the nursery and awards seeds.
    # Reconstruct it solely from the two receipts. All original pet values
    # and all other nursery fields must still be exactly as we found them.
    receipts=s["ledger"][len(prior["ledger"]):]
    assert [e["id"] for e in receipts]==["prior-123","prior-115"]
    assert receipts[0].get("seed")
    for entry in receipts:
        packet=entry.get("seed")
        assert s["runs"][entry["id"]].get("seed")==packet
        nursery["day"]=entry["day"]
        if packet:
            nursery["seeds"][packet]=nursery["seeds"].get(packet,0)+1
            nursery["pool"].remove(packet)
            nursery["drops"]+=1
            nursery["misses"]=0
            nursery["newest"]=packet
        else:
            nursery["misses"]+=1
    assert s["pet"]==dict(prior["pet"],nursery=nursery)
    assert all(sum(x["id"]==f"prior-{i}" for x in s["ledger"])==1 for i in [115,123])
    assert all(e['hintLevel']==1 for e in s['events'] if e['type']=='attempt')
    return dict(loadedBomb=True,oldAmounts=True,oldAttempts=True,newRunThreeActs=True,previewTrain=True,
                actionRecoveredAfterAbort=True,originalPet=True,originalLedger=True,rewards=8,
                matchedSeedReceipts=nursery["drops"])


if __name__=="__main__":
    out=sys.argv[1]
    with game() as (b,base):
        r=Trip(b,base,out)
        try:
            result=test(r,base)
            record(out,result)
            print("PASS",result)
        except Exception:
            print(r.errors)
            r.snap("failed")
            raise
        finally:r.close()
