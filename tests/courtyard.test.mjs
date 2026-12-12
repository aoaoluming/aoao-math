import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  restoreCourtyard,
  courtyardAudio,
  courtyardVariants,
  courtyardDraft,
  courtyardCorrect,
} from "../src/courtyard-model.js";
import { progress, release, previewMove } from "../src/courtyard-play.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { initial, finish } from "../src/model.js";
import { levels } from "../src/content.js";

for (let level = 74; level <= 80; level++) {
  test(`courtyard ${level} has recoverable variants and requires explicit progress`, () => {
    assert.equal(levels.find((l) => l.id === level)?.id, level);
    for (const [q] of courtyardVariants(level)) {
      const d = courtyardDraft(q);
      assert.equal(progress(q, d), false);
      d.operations++;
      assert.equal(progress(q, d), true);
      assert.equal(d.phase, "math");
      assert.equal(courtyardCorrect(q, d), false);
      assert.equal(progress(q, d), true);
      assert.equal(progress(q, d), false);
      assert.equal(d.attempts, 1);
      switch (level) {
        case 74:
          d.placements = Array.from({ length: q.answer }, (_, i) => i);
          break;
        case 75:
          d.cups = [3, 3];
          break;
        case 76:
          d.pair = [0, 1, 2].filter((i) => i !== q.answer);
          d.single = q.answer;
          break;
        case 77:
          d.choice = q.answer;
          break;
        case 78:
          d.angles = [...q.answer];
          break;
        case 79:
          d.gust = 2;
          d.seen = 2;
          d.records = [...q.answer];
          break;
        case 80:
          d.turned = true;
          d.marks = Array.from({ length: q.count }, (_, i) => i);
          break;
      }
      assert.equal(d.phase, "math");
      const resumed = JSON.parse(JSON.stringify(d));
      assert.equal(progress(q, resumed), true);
      assert.equal(resumed.phase, "action");
      assert.equal(progress(q, resumed), false);
      resumed.actions = 1;
      assert.equal(progress(q, resumed), true);
      assert.equal(resumed.phase, "done");
      assert.notEqual(adventureQuestions(level, [q])[0].variant, q.variant);
    }
  });
}
test("new first wins and cross-level replays share the global budget", () => {
  const s = initial();
  const ids = [74, 75, 76, 77, 78, 79, 80];
  for (const level of ids) {
    const run = { id: "first" + level, level };
    assert.equal(finish(s, run), 4);
    assert.equal(finish(s, run), 0);
  }
  assert.equal(s.balance, 31);
  for (const level of [73, ...ids]) {
    s.completed[level] = 1;
    finish(s, { id: "repeat" + level, level });
  }
  assert.equal(s.balance, 39);
});
test("every spoken courtyard prompt has a local clip", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const line of courtyardAudio()) assert.ok(manifest[line], line);
});
test("a drag preview never mutates saved placements, even for the last peg", () => {
  const q = courtyardVariants(74)[0][0],
    d = courtyardDraft(q);
  d.phase = "math";
  const grip = {
    role: "peg",
    index: 0,
    start: { x: 216, y: 362 },
    ox: 216,
    oy: 362,
    moved: true,
  };
  const preview = previewMove(q, d, grip, { x: 345, y: 170 });
  assert.deepEqual(d.placements, []);
  assert.equal(release(q, d, preview.d, preview.g), true);
  assert.deepEqual(preview.d.placements, [0]);
  assert.equal(preview.d.attempts, 0);
});

test("older pilot choices keep the prompt and cannot mark shirts automatically", () => {
  const q = courtyardVariants(80)[0][0];
  delete q.gesture;
  const d = restoreCourtyard(q, {
    phase: "math",
    choice: 2,
    attempts: 1,
    hint: 1,
  });
  assert.ok(q.gesture);
  assert.deepEqual(d.marks, []);
  assert.equal(d.attempts, 1);
  assert.equal(d.hint, 1);
  assert.equal(courtyardCorrect(q, d), false);
});

test("pilot drafts preserve the space between handkerchiefs and require actual observations", () => {
  const [q] = courtyardVariants(74)[0];
  assert.equal(
    restoreCourtyard(q, { version: 1, phase: "math", spread: 0 }).spread,
    42,
  );
  const [wind] = courtyardVariants(79)[0];
  const records = wind.answer.slice();
  const incomplete = restoreCourtyard(wind, {
    version: 1,
    phase: "math",
    records,
    seen: 0,
    gust: 1,
  });
  assert.equal(incomplete.seen, 1);
  assert.equal(courtyardCorrect(wind, incomplete), false);
  const watched = restoreCourtyard(wind, {
    version: 1,
    phase: "math",
    records,
    seen: 0,
    gust: 2,
  });
  assert.equal(courtyardCorrect(wind, watched), true);
});
