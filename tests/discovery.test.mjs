import assert from "node:assert/strict";
import test from "node:test";
import { bonusVariants } from "../src/bonus-model.js";
import { adventureQuestions } from "../src/adventure-model.js";
import {
  discoveryAnswer,
  discoveryDraft,
  discoveryNeeds,
  laneY,
  measured,
  unitWidth,
} from "../src/discovery-model.js";
import {
  beadHandle,
  measureEnd,
  releaseDiscovery,
  shoeSlot,
} from "../src/discovery-play.js";

const tap = (q, d, role, index) =>
  releaseDiscovery(q, d, { role, index, moved: false }, { x: 0, y: 0 });
function drop(q, d, role, index, p, start = { x: 0, y: 0 }) {
  return releaseDiscovery(
    q,
    d,
    { role, index, moved: true, point: p, start },
    p,
  );
}

test("nine discovery levels select different layouts and preserve serializable drafts", () => {
  for (let level = 24; level <= 32; level++) {
    const first = adventureQuestions(level, [], () => 0);
    const next = adventureQuestions(level, first, () => 0);
    assert.notEqual(first[0].layoutKey, next[0].layoutKey);
    for (const pair of bonusVariants(level)) {
      for (const q of pair) {
        const d = discoveryDraft(q, 1);
        assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
      }
    }
  }
});

test("stretching, pairing and threading change only their own aspect of a rope", () => {
  const q = bonusVariants(26)[2][0],
    d = discoveryDraft(q, 1);
  const original = d.beads.map((row) => row.length);
  drop(
    q,
    d,
    "rope-pull",
    0,
    { x: 731, y: 224 },
    { x: beadHandle(d.beads[0]), y: 224 },
  );
  assert.deepEqual(
    d.beads.map((row) => row.length),
    original,
  );
  tap(q, d, "rope-align", 0);
  assert.deepEqual(d.beads[1].slice(0, original[0]), d.beads[0]);
  while (d.beads[0].length < q.answer[0])
    drop(q, d, "bead-stock", 0, { x: 851, y: 223 });
  assert.deepEqual(discoveryAnswer(q, d), q.answer);
  drop(q, d, "field-bead", d.beads[0].length - 1, { x: 250, y: 445 });
  assert.equal(d.beads[0].length, q.answer[0] - 1);
});

test("all shoe rounds can be completed using only compatible feet and real leftovers", () => {
  for (const level of [27, 28, 29]) {
    for (const pair of bonusVariants(level)) {
      for (const q of pair) {
        const d = discoveryDraft(q, 1);
        for (const [i, item] of q.stock.entries()) {
          if (d.shoes[i] !== null || item.owner === 3) continue;
          const slot = q.slots.findIndex(
            (s) => s.owner === item.owner && s.foot === item.foot,
          );
          drop(q, d, "field-shoe", i, shoeSlot(q, slot));
          assert.equal(d.shoes[i], slot);
        }
        for (const [i, place] of d.shoes.entries()) {
          if (place !== null) continue;
          if (level === 28) drop(q, d, "field-shoe", i, { x: 850, y: 329 });
          if (level === 29) {
            tap(q, d, "field-shoe", i);
            tap(q, d, "field-shoe", i);
          }
        }
        assert.deepEqual(discoveryAnswer(q, d), q.answer);
        assert.equal(discoveryNeeds(q, d), null);
      }
    }
  }
});

test("all mats take whole matching units and retain the physical length with either ruler", () => {
  for (const level of [30, 31, 32]) {
    for (const pair of bonusVariants(level)) {
      for (const q of pair) {
        const d = discoveryDraft(q, 1);
        for (const [lane, n] of q.lanes.entries()) {
          const kind = q.units[lane],
            y = laneY(lane, q.lanes.length);
          assert.equal(n % kind, 0);
          for (let k = 0; k < n / kind; k++) {
            const x = measureEnd(q, d, lane) + (kind * unitWidth) / 2;
            assert(drop(q, d, "unit-stock", kind, { x, y }));
          }
          assert.equal(measureEnd(q, d, lane), q.starts[lane] + n * unitWidth);
        }
        assert(measured(q, d));
        if (q.mode !== "lay") tap(q, d, "mat-choice", q.answer.at(-1));
        assert.deepEqual(discoveryAnswer(q, d), q.answer);
        drop(q, d, "unit-piece", 0, { x: 225, y: 453 });
        assert(!measured(q, d));
      }
    }
  }
});
