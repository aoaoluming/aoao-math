import test from "node:test";
import assert from "node:assert/strict";
import {
  adventureQuestions,
  taskDraft,
  operate,
  isCorrect,
  neighbors,
} from "../src/adventure-model.js";
test("all puzzle solutions are reachable through reversible concrete operations", () => {
  for (const level of [1, 2, 3])
    for (const q of adventureQuestions(level)) {
      const d = taskDraft(q);
      if (q.type === "split") {
        for (let i = 0; i < q.bowls; i++)
          for (let n = 0; n < q.answer; n++) assert.ok(operate(q, d, "add", i));
        assert.equal(operate(q, d, "add", 0), false);
        assert.ok(isCorrect(q, d));
        assert.ok(operate(q, d, "remove", 0));
        assert.ok(!isCorrect(q, d));
        operate(q, d, "add", 0);
      } else {
        while (d.value < q.answer) operate(q, d, "add");
        while (d.value > q.answer) operate(q, d, "remove");
      }
      assert.ok(isCorrect(q, d));
      assert.equal(d.attempts, 0, "exploration is not an attempt");
      d.solved = true;
      assert.equal(operate(q, d, "remove"), false);
    }
});
test("map has reversible branches and a reachable pond", () => {
  const seen = new Set([0]),
    queue = [0];
  while (queue.length) {
    let n = queue.shift();
    for (const next of neighbors(n)) {
      assert.ok(neighbors(next).includes(n));
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  assert.ok(seen.has(5));
  assert.ok(seen.has(7));
  assert.ok(seen.has(9));
});
