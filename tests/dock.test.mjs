import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  dockVariants,
  dockDraft,
  dockAnswer,
  progress,
  previewMove,
  release,
  dockAudio,
} from "../src/dock-model.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { initial, finish } from "../src/model.js";
import { levels } from "../src/content.js";
import { displayLevel } from "../src/level-order.js";
import { ECONOMY } from "../src/economy.js";

for (let level = 81; level <= 87; level++)
  test(`dock ${level}: all four sets can be edited, reloaded, and submitted once`, () => {
    const signatures = new Set();
    for (const [q] of dockVariants(level)) {
      const d = dockDraft(q);
      assert.notEqual(adventureQuestions(level, [q])[0].variant, q.variant);
      const { variant, ...rest } = q;
      signatures.add(JSON.stringify(rest));
      assert.equal(progress(q, d), false);
      d.operations = 1;
      assert(progress(q, d));
      assert.equal(d.phase, "math");
      assert(progress(q, d));
      assert(!progress(q, d));
      assert.equal(d.phase, "math");
      switch (level) {
        case 81:
          d.water = q.answer;
          break;
        case 82:
          d.turns = [...q.answer];
          break;
        case 83:
          d.out = [...q.spots];
          d.marks = d.out.flatMap((v, i) => (v ? [] : [i]));
          break;
        case 84:
        case 86:
        case 87: {
          const target = q.counts || q.hits;
          for (let i = 0; i < target[0] + target[1]; i++)
            d.places[i] = +(i >= target[0]);
          if (level === 87) {
            assert.notDeepEqual(dockAnswer(q, d), q.answer);
            d.seen = [true, true];
          }
          break;
        }
        case 85:
          d.mallets = [...q.answer];
          break;
      }
      assert.equal(d.phase, "math");
      assert.equal(d.attempts, 1);
      const copy = JSON.parse(JSON.stringify(d));
      assert.deepEqual(dockAnswer(q, copy), q.answer);
      assert(progress(q, copy));
      assert.equal(copy.phase, "action");
      assert(!progress(q, copy));
      copy.actions = 1;
      assert(progress(q, copy));
      assert.equal(copy.phase, "done");
    }
    assert.equal(signatures.size, 4);
  });
test("water level preview never changes the draft, a missed spoon costs nothing", () => {
  const q = dockVariants(81)[0][0],
    d = dockDraft(q);
  const grip = {
    start: { x: 297, y: 267 },
    ox: 276,
    oy: 259,
    index: 0,
    role: "scoop",
    moved: true,
  };
  const projected = previewMove(q, d, grip, { x: 557, y: 267 });
  assert.equal(projected.d.water, 3);
  assert.equal(d.water, 2);
  const miss = previewMove(q, d, grip, { x: 115, y: 105 });
  assert.equal(release(q, d, miss.d, miss.g), false);
  assert.equal(d.attempts, 0);
});
test("unchanged first 80 IDs, 322+28 first rewards, and only 8 daily repeats in total", () => {
  assert.deepEqual(
    levels.slice(0, 87).map((l) => displayLevel(l.id)),
    Array.from({ length: 87 }, (_, i) => i + 1),
  );
  assert.equal(levels[34].id, 63);
  assert.equal(levels[35].id, 35);
  const s = initial();
  for (let level = 1; level <= 87; level++) {
    const r = { level, id: "first-" + level };
    assert.equal(finish(s, r), ECONOMY.levels[level].first);
    assert.equal(finish(s, r), 0);
  }
  assert.equal(s.balance, 353);
  for (const level of [73, 74, 81, 82, 83, 84, 85, 86, 87])
    finish(s, { level, id: "again-" + level });
  assert.equal(s.balance, 361);
});
test("all dock stories, prompts, help and gestures have local Mandarin recordings", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const text of dockAudio())
    assert.ok(
      readFileSync("assets/audio/" + manifest[text]).length > 1000,
      text,
    );
});
