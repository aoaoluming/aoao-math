import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  capacity,
  slope,
  beadSlots,
  countBead,
  restoreGarden,
  currentBoard,
  hitGarden,
  tip,
  leaves,
  pots,
  wishes,
  newWish,
  undo,
  steer,
  flipMode,
  pour,
  aimLeaf,
  matched,
  inCloud,
  takeBack,
  refill,
  step,
  beadPoint,
} from "../src/dew-model.js";
import { nightScene } from "../src/night-scenes.js";
import { lanternCover, art } from "../src/lantern-art.js";
import { fresh, variants } from "../src/lantern-model.js";
import { homeFlower, bloomBook, specimen } from "../src/dew-flowers.js";
import { cloudArt, potArt } from "../src/dew-art.js";
import { firstPostcard } from "../src/moon-postcards.js";
import { voicePlan } from "../src/voice-plan.js";
import { words, hint, demonstration } from "../src/dew-ui.js";
const sum = (a) => a.reduce((p, c) => p + c, 0);
const verify = (g) => {
  for (const b of [g.free, g.wish]) {
    assert.equal(inCloud(b) + sum(b.water) + Number(!!b.drop), capacity);
    assert(b.water.every((n) => Number.isInteger(n) && n >= 0 && n <= 6));
    assert(b.queue >= 0 && b.queue <= inCloud(b));
    assert(b.history.length <= 18);
    const loc = beadPoint(b);
    if (loc)
      assert(
        loc.every(Number.isFinite) &&
          loc[0] > 0 &&
          loc[0] < 1200 &&
          loc[1] > 0 &&
          loc[1] < 625,
      );
  }
};
function finish(g) {
  const events = [];
  for (let i = 0; currentBoard(g).drop; i++) {
    assert(i < 3200);
    const e = step(g);
    if (e) events.push(e);
    verify(g);
  }
  return events;
}
function machine(mask) {
  const g = restoreGarden();
  for (let i = 0; i < 3; i++) {
    steer(g.free, i, (mask >> i) & 1 ? 1 : -1);
    if (mask & (8 << i)) flipMode(g.free, i);
  }
  return g;
}
test("all 64 leaf machines conserve six drops with one turn per visited spring", () => {
  const outcomes = new Set();
  for (let mask = 0; mask < 64; mask++) {
    const g = machine(mask),
      b = g.free;
    for (let j = 0; j < 6; j++) assert(pour(b));
    assert(!pour(b));
    const expected = [],
      dir = [...b.side];
    for (let j = 0; j < 6; j++) {
      const i = dir[0] === -1 ? 1 : 2;
      expected.push(i - 1 + Number(dir[i] === 1));
      for (const v of [0, i]) if (b.spring[v]) dir[v] *= -1;
    }
    const events = finish(g);
    assert.deepEqual(
      events.filter((e) => e.type === "water").map((e) => e.pot),
      expected,
    );
    assert.equal(events.filter((e) => e.type === "drip").length, 12);
    assert.deepEqual(b.side, dir);
    assert.equal(g.flowers, 0);
    outcomes.add(b.water.join(""));
    assert(refill(b));
    assert.equal(inCloud(b), 6);
    assert(undo(b));
    for (let j = 5; j >= 0; j--) {
      assert(undo(b));
      assert.equal(sum(b.water), j);
    }
  }
  assert.equal(outcomes.size, 18);
  assert.equal(wishes.filter((w) => outcomes.has(w.join(""))).length, 8);
});
test("each flower wish can be completed, remembered, undone and replayed without mixing modes", () => {
  const g = restoreGarden();
  pour(g.free);
  for (let t = 0; t < 63; t++) step(g);
  const unchanged = structuredClone(g.free);
  g.mode = "wish";
  const b = g.wish;
  for (const [goal, w] of wishes.entries()) {
    assert.equal(b.goal, goal);
    assert(!matched(b));
    assert(!newWish(g));
    assert.equal(sum(w), capacity);
    w.forEach((amount, i) => {
      steer(b, 0, i === 0 ? -1 : 1);
      steer(b, 2, i === 1 ? -1 : 1);
      for (let n = 0; n < amount; n++) {
        assert(pour(b));
        finish(g);
      }
    });
    assert(matched(b));
    assert.equal(g.pick, 0);
    assert.equal(g.flowers, (1 << (goal + 1)) - 1);
    assert(homeFlower({ ...g, pick: goal }).includes(specimen(goal)));
    assert.match(bloomBook(g), /role="dialog"/);
    assert(takeBack(b, 0));
    assert(!matched(b));
    assert(undo(b));
    assert(matched(b));
    assert(newWish(g));
    assert(undo(b));
    assert.equal(b.goal, goal);
    assert(newWish(g));
    assert.equal(inCloud(b), 6);
    assert.deepEqual(restoreGarden(JSON.parse(JSON.stringify(g))), g);
  }
  assert.equal(b.goal, 0);
  assert.equal(g.flowers, 1023);
  assert.deepEqual(g.free, unchanged);
  assert.equal(new Set(wishes.map((w) => w.join(""))).size, 10);
  assert.equal(new Set(wishes.map((_, i) => specimen(i))).size, 10);
});
test("restore between ticks on either leaf, including automatic flips, never double-delivers", () => {
  const g = machine(60);
  for (let i = 0; i < 6; i++) pour(g.free);
  const checkpoints = [];
  for (let n = 0; g.free.drop; n++) {
    const event = step(g);
    if ((event || n % 151 === 0) && g.free.drop)
      checkpoints.push(structuredClone(g));
  }
  for (const raw of checkpoints) {
    const r = restoreGarden(JSON.parse(JSON.stringify(raw)));
    const old = structuredClone(raw);
    finish(r);
    assert.deepEqual(r, g);
    assert.deepEqual(raw, old);
  }
  assert(checkpoints.length > 25);
});
test("slow steering reverses an active bead, including a stalled drag and a regrip near the exit", () => {
  for (const row of [0, 1]) {
    const g = machine(4),
      b = g.free;
    pour(b);
    for (
      let t = 0;
      t < 500 && !(b.drop?.row === row && b.drop.rolling && b.drop.u < -125);
      t++
    )
      step(g);
    assert.equal(b.drop.row, row);
    assert(b.drop.rolling);
    assert(steer(b, row, 1));
    finish(g);
    assert.equal(b.water[row === 0 ? 2 : 1], 1);
    assert(undo(b));
    assert.equal(inCloud(b), capacity);
    assert(!b.drop);
  }
});
test("press regions include edges of all visible controls without choosing an adjacent tip", () => {
  for (let k = 0; k < 8; k++) {
    const b = machine(k).free;
    for (const [i, l] of leaves.entries()) {
      const a = b.side[i];
      for (const dir of [-1, 1]) {
        const [x] = tip(i, dir),
          y = l.y + dir * a * l.length * Math.sin(slope);
        for (const [u, v] of [
          [0, 0],
          [-25, -14],
          [25, 14],
          [0, 25],
          [20, -20],
        ]) {
          assert.deepEqual(hitGarden(b, { x: x + u, y: y + v }), {
            part: "leaf",
            i,
          });
        }
        assert.equal(aimLeaf(i, a, { x, y }, { x, y: y - 94 * dir * a }), -a);
      }
      for (const dx of [-30, 0, 30])
        assert.deepEqual(hitGarden(b, { x: l.x + dx, y: l.y + 52 }), {
          part: "spring",
          i,
        });
    }
    pots.forEach((x, i) =>
      assert.deepEqual(hitGarden(b, { x, y: 531 }), { part: "pot", i }),
    );
    assert.equal(hitGarden(b, { x: 744, y: 76 }).part, "cloud");
  }
});
test("older and malformed profiles start with valid independent beds", () => {
  const saved = restoreGarden();
  for (const bad of [
    null,
    42,
    {},
    { version: 1, flowers: -1, pick: 71, mode: "x", free: { drop: "water" } },
    { version: 1, wish: { ...saved.wish, water: [-1, 5, 2] } },
  ]) {
    const g = restoreGarden(bad);
    verify(g);
    assert.equal(inCloud(g.free), 6);
    assert.equal(inCloud(g.wish), 6);
    assert.notEqual(g.free.water, g.wish.water);
  }
  const b = saved.free;
  b.drop = { v: NaN, row: 2, u: Infinity, rolling: false, y: -22 };
  b.queue = 18;
  saved.wish.side = null;
  assert.deepEqual(restoreGarden(saved), restoreGarden());
});
test("a return gesture points only at the surplus water, including when another pot needs more", () => {
  const g = restoreGarden();
  g.mode = "wish";
  const b = g.wish;
  b.water = [1, 3, 1];
  assert.deepEqual(hint(g, b), ["back", words.back]);
  assert.match(demonstration(b, "back", 0), /translate\(656 546\)/);
  b.water = [1, 2, 1];
  assert.notEqual(hint(g, b)[0], "back");
  b.water = [1, 2, 3];
  assert.match(demonstration(b, "back", 2), /translate\(1036 546\)/);
});
test("adjacent droplets leave no dead strips, and an unfilled ring never counts", () => {
  const b = machine(4).free;
  for (let n = 1; n <= capacity; n++) {
    b.water[0] = n;
    const slots = beadSlots(b, 0);
    for (const { x } of slots)
      assert.equal(
        countBead(slots, x),
        slots.findIndex((a) => a.x === x),
      );
    for (let i = Math.ceil(slots[0].x); i < slots.at(-1).x; i++)
      assert(countBead(slots, i) >= 0);
  }
  const w = restoreGarden().wish;
  w.water[1] = 1;
  const slots = beadSlots(w, 1);
  assert.equal(countBead(slots, slots[1].x), -1);
  assert.equal(countBead([], 0), -1);
});
test("six blue beads are allocated to the cloud and the three pots without numeric text", () => {
  const g = machine(60),
    b = g.free;
  for (let v = 0; v <= 6; v++) {
    const svg = cloudArt(b) + pots.map((_, i) => potArt(b, i)).join("");
    assert.equal(svg.match(/#31d5f2/g).length, 6);
    assert(!svg.includes("<text"));
    if (v < 6) {
      pour(b);
      finish(g);
    }
  }
});
test("backgrounds and activity cards distinguish all nine themes, with the saved layout still available", () => {
  const qs = Array.from({ length: 9 }, (_, k) => variants[109 + k][0][0]);
  assert.equal(new Set(qs.map((q) => nightScene(q.kind))).size, 9);
  assert.equal(new Set(qs.map((q) => lanternCover(q.level))).size, 9);
  assert.equal(
    new Set(Object.keys(variants).map((id) => lanternCover(+id))).size,
    93,
  );
  for (const q of qs) {
    const html = art(q, { ...fresh(), phase: "math" });
    assert(html.includes('data-night-place="' + q.kind + '"'));
    assert(!nightScene(q.kind).includes("data-yard="));
  }
  assert.equal(new Set([1, 2, 3, 4].map(firstPostcard)).size, 4);
  const dictionary = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const text of [...Object.values(words), "1", "2", "3", "4", "5", "6"])
    assert.deepEqual(voicePlan(text, dictionary), [dictionary[text]], text);
});
