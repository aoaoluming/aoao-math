import test from "node:test";
import assert from "node:assert/strict";
import {
  gardenState,
  answerGarden,
  resolveGardenThrow,
  nextGardenQuestion,
  currentGardenQuestion,
  gardenVariants,
  failGarden,
} from "../src/garden-challenge-model.js";
import { initial, finish } from "../src/model.js";
import { displayLevel } from "../src/level-order.js";
import { levels } from "../src/content.js";
const run = () => ({
  id: "garden",
  level: 63,
  step: 0,
  questions: gardenVariants()[0],
  adventure: { version: 2 },
  settled: false,
});
test("new displayed level35 leaves all original storage IDs and content in place", () => {
  assert.deepEqual(levels.slice(0,73).map(l=>displayLevel(l.id)), Array.from({length:73},(_,i)=>i+1));
  assert.deepEqual(
    levels.slice(32, 36).map((l) => l.id),
    [33, 34, 63, 35],
  );
  assert.equal(displayLevel(35), 36);
  assert.equal(displayLevel(62), 154);
  assert.equal(displayLevel(63), 35);
});
test("all addition/subtraction pictures and three unique choices agree", () => {
  for (const deck of gardenVariants())
    for (const q of deck) {
      assert.equal(q.answer, q.op === "add" ? q.a + q.b : q.a - q.b);
      assert(q.answer >= 0 && q.answer <= 10);
      assert.equal(new Set(q.options).size, 3);
      assert(q.options.includes(q.answer));
    }
});
test("each throw needs a correct answer; misses spend ammunition but neither food nor maths attempts", () => {
  const r = run(),
    s = gardenState(r);
  assert.equal(resolveGardenThrow(r, true), false);
  answerGarden(r, currentGardenQuestion(r).answer);
  assert.equal(s.phase, "loaded");
  assert.equal(answerGarden(r, 0), null);
  resolveGardenThrow(r, false);
  assert.equal(s.lives, 4);
  assert.equal(s.hits, 0);
  assert.equal(s.shots, 1);
  nextGardenQuestion(r);
  assert.equal(s.phase, "question");
  assert.equal(s.index, 1);
});
test("four wrong releases steal exactly four local props and fail without any reward", () => {
  const r = run(),
    state = initial(),
    ledger = structuredClone(state.ledger);
  for (let i = 0; i < 4; i++) {
    const q = currentGardenQuestion(r);
    answerGarden(
      r,
      q.options.find((n) => n !== q.answer),
    );
    assert.equal(answerGarden(r, q.answer), null);
    nextGardenQuestion(r);
  }
  assert.equal(gardenState(r).phase, "lost");
  assert(failGarden(r));
  assert(!failGarden(r));
  assert.equal(finish(state, r), 0);
  assert.equal(state.balance, 3);
  assert.deepEqual(state.ledger, ledger);
  assert.deepEqual(state.completed, {});
});
test("six hits win once and enter normal capped reward economy", () => {
  const r = run(),
    state = initial();
  for (let i = 0; i < 6; i++) {
    answerGarden(r, currentGardenQuestion(r).answer);
    resolveGardenThrow(r, true);
    nextGardenQuestion(r);
  }
  assert.equal(gardenState(r).phase, "won");
  assert.equal(gardenState(r).hits, 6);
  assert.equal(finish(state, r), 4);
  assert.equal(finish(state, r), 0);
  assert.equal(state.ledger.filter((e) => e.id === r.id).length, 1);
});
test("JSON refresh keeps same question/options, lives, hits and a won bomb; long games extend saved deck", () => {
  const r = run();
  answerGarden(
    r,
    currentGardenQuestion(r).options.find(
      (n) => n !== currentGardenQuestion(r).answer,
    ),
  );
  nextGardenQuestion(r);
  answerGarden(r, currentGardenQuestion(r).answer);
  const copy = JSON.parse(JSON.stringify(r));
  assert.deepEqual(currentGardenQuestion(copy), currentGardenQuestion(r));
  assert.deepEqual(gardenState(copy), gardenState(r));
  for (let i = 0; i < 30; i++) {
    resolveGardenThrow(copy, false);
    nextGardenQuestion(copy);
    answerGarden(copy, currentGardenQuestion(copy).answer);
  }
  assert(copy.questions.length > 24);
  assert.equal(gardenState(copy).lives, 3);
});
