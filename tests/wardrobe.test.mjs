import assert from "node:assert/strict";
import test from "node:test";
import { initial, rollDay, validBackup } from "../src/model.js";
import { wardrobe, wardrobeItems, itemArt } from "../src/wardrobe-art.js";
import {
  keepOutfit,
  buyBubbleToy,
  removeWear,
  wardrobePages,
} from "../src/wardrobe-model.js";
test("1450 distinct wardrobe objects preserve old purchases and independent body parts", () => {
  for (const [category, items] of Object.entries(wardrobe)) {
    assert.equal(items.length, category === "scarves" ? 40 : 470);
    assert.equal(
      new Set(
        items.map((o) =>
          itemArt(o.id)
            .replace(/data-wear-item="[^"]+"/g, "")
            .replace(/#[0-9a-f]{6}/gi, "COLOR"),
        ),
      ).size,
      items.length,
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
test("the original 50 themed collections of clothes, shoes and the five independent accessory slots have stable prices and themes", () => {
  const state = initial();
  state.balance = 5000;
  for (const [category, expected] of Object.entries({
    clothes: 1100,
    jewelry: 650,
    shoes: 850,
  })) {
    const added = wardrobe[category].filter((o) => o.theme && !o.starlight);
    assert.equal(added.length, 250);
    assert.equal(new Set(added.map((o) => o.name)).size, 250);
    assert.equal(new Set(added.map((o) => o.theme.key)).size, 50);
    assert.equal(
      added.reduce((sum, o) => sum + o.price, 0),
      expected,
    );
    if (category === "jewelry") {
      for (const slot of ["head", "ear", "neck", "chest", "wrist"])
        assert.equal(added.filter((o) => o.slot === slot).length, 50);
      assert.ok(
        added
          .filter((o) => o.slot === "head")
          .every((o) => o.name.endsWith("帽")),
      );
    }
    for (const item of added) assert.ok(keepOutfit(state, item.id));
  }
  assert.equal(state.balance, 2400);
  assert.equal(state.pet.wardrobe.length, 750);
  assert.equal(state.pet.accessories.head, "jewelry-polar-moth-0");
  assert.equal(state.pet.accessories.ear, "jewelry-polar-moth-1");
  const equipped = { ...state.pet.accessories };
  assert.ok(keepOutfit(state, "jewelry-crown"));
  assert.deepEqual(state.pet.accessories, {
    ...equipped,
    head: "jewelry-crown",
  });
  assert.ok(validBackup(JSON.parse(JSON.stringify(state))));
});

test("shop and closet stay disjoint through all 1450 purchases, old saves and empty pages", () => {
  const state = initial();
  state.balance = 5000;
  state.pet.wardrobe = ["future-unknown", "sky", "sky"];
  for (const [category, items] of Object.entries(wardrobe)) {
    const ids = (mine) =>
      wardrobePages(state, category, mine)
        .flat()
        .map((o) => o.id);
    assert.equal(
      wardrobePages(state, category, false).length,
      category === "scarves" ? 8 : 90,
    );
    for (const o of items) {
      const shop = ids(false),
        owned = ids(true);
      assert.equal(new Set([...shop, ...owned]).size, items.length);
      assert.equal(shop.length + owned.length, items.length);
      assert.equal(owned.includes(o.id), !shop.includes(o.id));
      const n = state.ledger.length;
      assert.ok(keepOutfit(state, o.id));
      assert.equal(state.ledger.length, n + Number(shop.includes(o.id)));
      assert.equal(ids(true)[0], o.id);
      assert.ok(!ids(false).includes(o.id));
    }
    assert.equal(wardrobePages(state, category, false).length, 0);
    assert.equal(
      wardrobePages(state, category, true).length,
      Math.ceil(items.length / 6),
    );
    assert.ok(wardrobePages(state, category, true).every((p) => p.length <= 6));
  }
  assert.ok(state.pet.wardrobe.includes("future-unknown"));
});

test("all ten front collections cover every slot and never reorder owned items", () => {
  const s = initial();
  s.balance = 1000;
  for (const category of ["clothes", "jewelry", "shoes"]) {
    const pages = wardrobePages(s, category, false);
    assert.deepEqual(
      pages.slice(0, 11).map((p) => p[0].chapter),
      [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
    );
    for (const [index, key] of [
      "milk-bun",
      "plum-wings",
      "berry-bun",
      "wish-moon",
      "tide-bun",
      "ruby-rose",
      "honey-bun",
      "spark-band",
      "petal-bun",
      "polar-moth",
    ].entries()) {
      const pack = pages[index];
      assert.equal(pack.length, 5);
      assert.ok(pack.every((o) => o.theme.key === key));
      if (category === "jewelry")
        assert.deepEqual(
          pack.map((o) => o.slot),
          ["head", "ear", "neck", "chest", "wrist"],
        );
      for (const o of pack) assert.ok(keepOutfit(s, o.id));
      assert.equal(wardrobePages(s, category, false)[0][0].chapter, 41 + index);
    }
    const ids = pages
      .slice(0, 10)
      .flat()
      .map((o) => o.id)
      .reverse();
    assert.deepEqual(
      wardrobePages(s, category, true)
        .flat()
        .map((o) => o.id),
      ids,
    );
  }
  assert.equal(s.balance, 480);
  assert.ok(validBackup(JSON.parse(JSON.stringify(s))));
});
