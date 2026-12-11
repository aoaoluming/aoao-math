import assert from "node:assert/strict";
import test from "node:test";
import { initial, rollDay, validBackup } from "../src/model.js";
import { wardrobe, wardrobeItems, itemArt } from "../src/wardrobe-art.js";
import { keepOutfit, buyBubbleToy, removeWear } from "../src/wardrobe-model.js";
test("60 distinct wardrobe objects preserve old purchases and independent body parts", () => {
  for (const items of Object.values(wardrobe)) {
    assert.equal(items.length, 20);
    assert.equal(
      new Set(
        items.map((o) =>
          itemArt(o.id)
            .replace(/data-wear-item="[^"]+"/g, "")
            .replace(/#[0-9a-f]{6}/gi, "COLOR"),
        ),
      ).size,
      20,
    );
  }
  const s = initial();
  s.balance = 100;
  s.pet.wardrobe = ["sky", "future-unknown"];
  s.pet.outfit = "sky";
  const ledger = s.ledger.length;
  assert.ok(keepOutfit(s, "sky"));
  assert.equal(s.ledger.length, ledger);
  for (const id of [
    "berry",
    "jewelry-crown",
    "jewelry-pearl",
    "jewelry-bracelet",
    "shoes-mary",
  ])
    assert.ok(keepOutfit(s, id));
  assert.equal(s.pet.outfit, "berry");
  assert.equal(s.pet.accessories.head, "jewelry-crown");
  assert.equal(s.pet.accessories.neck, "jewelry-pearl");
  assert.equal(s.pet.accessories.wrist, "jewelry-bracelet");
  assert.equal(s.pet.shoes, "shoes-mary");
  assert.ok(s.pet.wardrobe.includes("future-unknown"));
  const copy = JSON.parse(JSON.stringify(s));
  const n = copy.ledger.length;
  const balance = copy.balance;
  for (const id of copy.pet.wardrobe)
    if (wardrobeItems[id]) keepOutfit(copy, id);
  assert.equal(copy.balance, balance);
  assert.equal(copy.ledger.length, n);
  removeWear(copy, "head");
  assert.equal(copy.pet.accessories.head, undefined);
  assert.equal(copy.pet.accessories.neck, "jewelry-pearl");
  assert.equal(copy.balance, balance);
});
test("all wardrobe and toy purchases reserve food and keep an exact idempotent ledger", () => {
  for (const id of Object.keys(wardrobeItems)) {
    const s = initial();
    s.balance = wardrobeItems[id].price + 1;
    assert.equal(keepOutfit(s, id), false);
    s.balance++;
    assert.ok(keepOutfit(s, id));
    assert.equal(s.balance, 2);
    const n = s.ledger.length;
    assert.ok(keepOutfit(s, id));
    assert.equal(s.ledger.length, n);
    assert.equal(keepOutfit(s, "__proto__"), false);
  }
  const s = initial();
  assert.equal(buyBubbleToy(s), false);
  s.balance = 4;
  assert.ok(buyBubbleToy(s));
  assert.equal(s.balance, 2);
  const n = s.ledger.length;
  assert.ok(buyBubbleToy(s));
  assert.equal(s.ledger.length, n);
  assert.deepEqual(s.pet.toys, ["flower-bubbles"]);
});

test("legacy learning, party, pet feeding and reward data survive optional wardrobe fields and backup", () => {
  const s = initial();
  s.balance = 80;
  s.pet.fed = 1;
  s.pet.lastStop = 2;
  s.runs = { old: { id: "old", level: 1, settled: true, reward: 3 } };
  s.events = [{ id: "old-answer", type: "attempt", answer: 4, correct: true }];
  s.completed = { 1: 1 };
  s.memories = [{ id: "party-memory" }];
  s.party = { id: "old-party", done: true };
  const keep = structuredClone({
    runs: s.runs,
    events: s.events,
    completed: s.completed,
    memories: s.memories,
    party: s.party,
    ledger: s.ledger,
  });
  keepOutfit(s, "moon");
  keepOutfit(s, "jewelry-wreath");
  keepOutfit(s, "shoes-laces");
  buyBubbleToy(s);
  for (const k of ["runs", "events", "completed", "memories", "party"])
    assert.deepEqual(s[k], keep[k]);
  assert.deepEqual(s.ledger.slice(0, keep.ledger.length), keep.ledger);
  assert.equal(s.pet.fed, 1);
  assert.equal(s.pet.lastStop, 2);
  assert.ok(validBackup(s));
  const backup = JSON.parse(JSON.stringify(s));
  assert.deepEqual(backup.pet, s.pet);
  assert.deepEqual(backup.ledger, s.ledger);
});
