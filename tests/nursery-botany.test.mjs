import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dayKey, initial, validBackup } from "../src/model.js";
import {
  gardenSeeds,
  gardenSheets,
  wishSeeds,
  numberSeeds,
  varieties,
  flowers,
  newNursery,
  nursery,
  upgradedSeeds,
  validNursery,
  awardSeed,
} from "../src/seed-catalog.js";
import { applyChanges, placeGift } from "../src/friend-changes.js";
import {
  harvest,
  sow,
  takeBackSeed,
  waterPlants,
} from "../src/nursery-model.js";
import {
  albumCount,
  albumPage,
  numberPage,
  seedPages,
  specimenView,
} from "../src/nursery-view.js";
import { plantArt, specimenIcon, habitat } from "../src/nursery-art.js";
import { blossom } from "../src/botany.js";
import { voicePlan } from "../src/voice-plan.js";
import { nameOf, words } from "../src/nursery-lines.js";

const today = dayKey();
const snapshot = (s) => JSON.parse(JSON.stringify(s));
const botany = varieties.filter(
  (k) => !wishSeeds.includes(k) && !numberSeeds.includes(k),
);
function legacy(version) {
  const state = initial(),
    g = (state.pet.nursery = newNursery());
  delete g.gardenGift;
  g.version = version;
  if (version === 4) {
    g.pots = g.pots.map((p) => p || null);
    g.extraRooms = [Array(32).fill(false).fill(null, 0, 8)];
    g.gifts = [{ id: "gift-72", seed: "hearts", from: "妈妈" }];
  }
  for (const k of gardenSeeds) delete g.seeds[k];
  if (version < 3) for (const k of numberSeeds) delete g.seeds[k];
  if (version === 1) for (const k of wishSeeds) delete g.seeds[k];
  Object.assign(g, {
    pool: ["rose", "lavender"],
    misses: 2,
    day: today,
    drops: 2,
    newest: "hyacinth",
  });
  Object.assign(g.seeds, { tulip: 0, hyacinth: 4 });
  return state;
}

test("one stable name and album card per flower, with a leafy portrait for all 112 real flowers", () => {
  assert.equal(botany.length, 112);
  assert.equal(new Set(varieties.map((k) => flowers[k].name)).size, 137);
  assert.equal(gardenSeeds.length, 64);
  assert.equal(numberPage, 5);
  assert.equal(albumCount, 12);
  const g = newNursery(),
    ids = [];
  for (let i = 0; i < albumCount; i++) {
    const { html } = albumPage(g, i);
    const here = [...html.matchAll(/data-specimen="([^"]+)"/g)].map(
      (m) => m[1],
    );
    ids.push(...here);
    assert.equal((html.match(/data-bookmark="/g) || []).length, 12);
    assert.match(
      html,
      new RegExp('data-bookmark="' + i + '" aria-pressed="true"'),
    );
    if (i > numberPage)
      assert.deepEqual(here, gardenSheets[i - numberPage - 1].seeds);
    if (i !== 0 && i !== numberPage)
      assert.equal(
        (html.match(/botanical-portrait/g) || []).length,
        here.length,
      );
  }
  assert.deepEqual(ids, varieties);
  for (const k of botany) {
    const spec = specimenIcon(k);
    assert.match(spec, /botanical-portrait/);
    assert.ok(spec.includes(blossom(k)), k);
    const steps = new Set();
    for (let water = 0; water <= flowers[k].days; water++) {
      const p = { seed: k, water, last: today };
      const art = plantArt(p, { detail: true });
      assert.doesNotMatch(art, /undefined|NaN|Infinity|<script/);
      steps.add(art);
      if (water === flowers[k].days)
        assert.ok(art.includes(blossom(k, true)), k);
    }
    assert.equal(steps.size, flowers[k].days + 1, k);
  }
  assert.equal(habitat("cactus"), "sand");
  assert.equal(habitat("lotus"), "pond");
  for (const k of gardenSheets.at(-1).seeds) assert.equal(habitat(k), "vine");
});

test("packets follow half-sheets, retain their neighbours and support a newest-page shortcut", () => {
  const g = newNursery();
  assert.equal(Object.keys(g.seeds).length, 94);
  assert.equal(g.pool.length, 40);
  const trays = seedPages(g);
  assert.equal(trays.length, 18);
  assert.ok(trays.every((keys) => keys.length <= 6 && keys.length > 0));
  assert.deepEqual(trays.slice(3, -3).flat(), gardenSeeds);
  assert.equal(
    gardenSeeds.reduce((n, k) => n + flowers[k].days, 0),
    224,
  );
  assert.equal(
    gardenSeeds.reduce((n, k) => n + flowers[k].yieldCount, 0),
    128,
  );
  for (const { seeds } of gardenSheets) {
    for (let days = 2; days <= 5; days++)
      assert.equal(
        seeds.filter((k) => flowers[k].days === days).length,
        seeds.length / 4,
      );
  }
  g.seeds.cherry = 0;
  assert.deepEqual(seedPages(g)[3], trays[3].slice(1));
  assert.deepEqual(seedPages(g)[4], trays[4]);
  g.newest = "banksia";
  assert.deepEqual(seedPages(g)[0], trays.at(-4));
});

for (const version of [1, 2, 3, 4]) {
  test(
    "v" +
      version +
      " gifts survive viewing, undo, reload and a successful completion without refills",
    () => {
      const s = legacy(version),
        before = snapshot(s);
      assert.ok(validBackup(s));
      const view = nursery(s);
      assert.deepEqual(view.seeds, upgradedSeeds(s.pet.nursery));
      assert.deepEqual(s, before);
      for (const id of gardenSeeds) assert.equal(view.seeds[id], 1);
      assert.equal(sow(s, 0, "cherry"), false);
      assert.deepEqual(s, before);
      const house = version === 4 ? 1 : 0;
      assert.ok(sow(s, 1, "cherry", house));
      assert.ok(takeBackSeed(s, 1, house));
      assert.ok(sow(s, 1, "cherry", house));
      const restored = snapshot(s),
        g = nursery(restored);
      assert.equal(g.gardenGift, true);
      assert.equal(g.version, version === 4 ? 4 : 3);
      assert.equal(g.seeds.cherry, 0);
      for (const key of [
        "pool",
        "album",
        "day",
        "drops",
        "misses",
        "gifts",
        "newest",
      ])
        assert.deepEqual(g[key], before.pet.nursery[key]);
      assert.equal(g.seeds.tulip, 0);
      assert.equal(g.seeds.hyacinth, 4);
      assert.ok(validBackup(restored));
      assert.equal(
        awardSeed(restored, "repeat", today, () => 0),
        "rose",
      );
      assert.equal(nursery(restored).seeds.cherry, 0);
      assert.deepEqual(restored.ledger, before.ledger);
      assert.deepEqual(restored.events, before.events);
      assert.deepEqual(restored.completed, before.completed);
      const viaAward = legacy(version);
      assert.equal(
        awardSeed(viaAward, "first", today, () => 0),
        "rose",
      );
      assert.ok(viaAward.pet.nursery.gardenGift);
      assert.equal(viaAward.pet.nursery.seeds.magnolia, 1);
      assert.ok(validBackup(viaAward));
    },
  );
}

test("incoming seeds with an explicit zero or an existing stack win over the one-time packet", () => {
  const g = legacy(4).pet.nursery;
  g.seeds.cherry = 0;
  g.seeds.plum = 5;
  assert.equal(upgradedSeeds(g).cherry, 0);
  assert.equal(upgradedSeeds(g).plum, 5);
  assert.equal(upgradedSeeds(g).pear, 1);
  assert.ok(!validNursery({ ...g, gardenGift: "true" }));
});

test("book selection needs a free pot and a packet, and never presents a harvest", () => {
  const manifest = JSON.parse(
    readFileSync(new URL("../assets/audio/manifest.json", import.meta.url)),
  );
  for (const k of gardenSeeds) {
    const g = newNursery(),
      p = { id: "crop", water: flowers[k].days, seed: k, last: today };
    const card = specimenView(k, null, today, g);
    assert.match(card.html, /data-grow="choose"/);
    assert.doesNotMatch(card.html, /data-grow="harvest"/);
    assert.ok(voicePlan(nameOf[k] + card.line, manifest).length >= 2, k);
    assert.doesNotMatch(
      specimenView(k, p, today, g).html,
      /data-grow="choose"/,
    );
    assert.doesNotMatch(
      specimenView(k, null, today, {
        ...g,
        pots: g.pots.map((x) => x || false),
      }).html,
      /data-grow="choose"/,
    );
    g.seeds[k] = 0;
    assert.doesNotMatch(
      specimenView(k, null, today, g).html,
      /data-grow="choose"/,
    );
  }
  assert.ok(manifest[words.bookmarks] && manifest[words.chooseFlower]);
});

test("gift migration, placement and a repeated visit preserve the flower identity and one harvest", () => {
  for (const k of gardenSeeds) {
    const s = legacy(4),
      seq = 84,
      change = { seq, kind: "garden.gift", name: "妈妈", seed: k };
    assert.ok(applyChanges(s, "sample", [change]));
    assert.ok(!applyChanges(s, "sample", [change]));
    assert.ok(placeGift(s, "gift-84", 1, 1));
    assert.ok(!placeGift(s, "gift-84", 1, 2));
    const g = s.pet.nursery;
    assert.ok(g.album.includes(k));
    assert.equal(g.gifts.length, 1);
    assert.equal(g.seeds[k], 1);
    assert.equal(g.extraRooms[0][1].from, "妈妈");
    assert.equal(waterPlants(s, 1, today, 1), false);
    const amount = s.balance;
    assert.ok(harvest(s, 1, "gift-84", new Date(), 1));
    assert.equal(harvest(s, 1, "gift-84", new Date(), 1), false);
    assert.equal(s.balance, amount + flowers[k].yieldCount);
    assert.ok(validBackup(snapshot(s)));
  }
});
