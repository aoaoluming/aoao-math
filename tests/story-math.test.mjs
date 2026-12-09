import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  storyMathStories,
  storyMathVariants,
  storyMathDraft,
  storyMathCorrect,
  storyMathAnswer,
  chooseStoryRoute,
  flightPoint,
  segmentNear,
  allStoryMathLines,
} from "../src/story-math-model.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { initial, finish } from "../src/model.js";
test("ten new stories have two valid concrete randomized tasks, reversible drafts and different replays", () => {
  for (const level of Object.keys(storyMathStories).map(Number)) {
    const variants = storyMathVariants(level);
    assert.equal(variants.length, 8);
    for (const pair of variants) {
      assert.equal(pair.length, 2);
      for (const base of pair)
        for (const q of base.routes ? Object.values(base.routes) : [base]) {
          assert.ok(q.answer >= 0 && q.answer <= 10);
          assert.ok(q.left <= 10 && q.right <= 10);
          assert.ok(q.prompt.includes("绳"));
          const d = storyMathDraft(q);
          assert.equal(storyMathCorrect(q, d), false);
          if (q.type === "equal") {
            for (let i = 0; i < q.left; i++) d.split[i] = i < q.answer ? 0 : 1;
            assert.deepEqual(storyMathAnswer(q, d), [q.answer, q.answer]);
            d.split[0] = -1;
            assert.equal(storyMathCorrect(q, d), false);
            d.split[0] = 0;
          } else {
            d.beads = q.answer;
            assert.equal(storyMathCorrect(q, d), true);
            d.beads--;
            assert.equal(storyMathCorrect(q, d), false);
            d.beads++;
          }
          assert.equal(storyMathCorrect(q, d), true);
          assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
        }
    }
    const first = adventureQuestions(level, [], () => 0),
      second = adventureQuestions(level, first, () => 0);
    assert.notEqual(first[0].variant, second[0].variant);
  }
});
test("festival route selection persists its matching prompt, relation and answer without mutating other choices", () => {
  const r = { questions: storyMathVariants(42)[0] };
  const before = structuredClone(r.questions[0].routes.launch);
  assert.ok(chooseStoryRoute(r, 0, "spray"));
  assert.equal(r.questions[0].route, "spray");
  assert.equal(r.questions[0].type, "sub");
  assert.deepEqual(r.questions[0].routes.launch, before);
  assert.equal(chooseStoryRoute(r, 1, "bad"), false);
  assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
  assert.notEqual(
    adventureQuestions(42, r.questions, () => 0)[0].variant,
    r.questions[0].variant,
  );
});
test("prediction trajectory and fast segment intersections use the same visible physics", () => {
  const a = flightPoint(30, 0);
  assert.deepEqual(a, { x: 220, y: 390 });
  assert.ok(flightPoint(30, 0.5).x > a.x);
  assert.equal(
    segmentNear({ x: 600, y: 365 }, { x: 900, y: 365 }, { x: 795, y: 365 }, 60),
    true,
  );
  assert.equal(
    segmentNear({ x: 600, y: 200 }, { x: 900, y: 200 }, { x: 795, y: 365 }, 60),
    false,
  );
});
test("ten first clears settle once and share the existing daily repeat budget", () => {
  const s = initial();
  for (let level = 33; level <= 42; level++) {
    const r = { id: `first${level}`, level };
    assert.equal(finish(s, r), 4);
    assert.equal(finish(s, r), 0);
  }
  assert.equal(s.balance, 43);
  let repeat = 0;
  for (let level = 33; level <= 42; level++)
    repeat += finish(s, { id: `repeat${level}`, level });
  assert.equal(repeat, 8);
});
test("new story instructions and every generated prompt have local Mandarin files", () => {
  const m = JSON.parse(fs.readFileSync("assets/audio/manifest.json", "utf8"));
  for (const line of allStoryMathLines()) {
    assert.ok(m[line], line);
    assert.ok(fs.statSync(`assets/audio/${m[line]}`).size > 500);
  }
});
