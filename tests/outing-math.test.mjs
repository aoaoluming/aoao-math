import assert from "node:assert/strict";
import test from "node:test";
import { storyMathVariants } from "../src/story-math-model.js";
import { outingDraft } from "../src/outing-courses.js";
import {
  beginOuting,
  finishOuting,
  moveOuting,
  tickOuting,
} from "../src/outing-play.js";
import { initial, finish } from "../src/model.js";

test("twenty outdoor levels have two concrete questions and layout variation", () => {
  for (let level = 43; level <= 62; level++) {
    const variants = storyMathVariants(level);
    assert.equal(variants.length, 8);
    for (const [a, b] of variants) {
      assert.notDeepEqual(a.course, b.course);
      for (const q of [a, b]) {
        const correct =
          q.type === "add"
            ? q.left + q.right
            : q.type === "missing"
              ? q.right - q.left
              : q.left - q.right;
        assert.equal(q.answer, correct);
        assert.ok(correct >= 1 && correct <= 10);
        assert.ok(q.prompt.includes(q.material));
      }
    }
    const s = initial();
    const run = { id: "fixture", level };
    assert.equal(finish(s, run), 4);
    assert.equal(finish(s, run), 0);
    assert.equal(s.balance, 7);
  }
});
test("sweeping recognizes a fast pass but stationary events do not count as another stroke", () => {
  const q = storyMathVariants(45)[0][0],
    d = { outing: outingDraft(q) };
  const p = q.course.patches[0],
    h = {
      start: { x: p.x - 80, y: p.y },
      last: { x: p.x - 80, y: p.y },
      moved: true,
      role: "outing-sweep",
    };
  beginOuting(q, d, h);
  moveOuting(q, d, h, p);
  h.last = p;
  moveOuting(q, d, h, p);
  assert.equal(d.outing.marks[0], 1);
  moveOuting(q, d, h, { x: p.x + 95, y: p.y });
  assert.equal(d.outing.marks[0], 1);
  h.last = { x: p.x + 95, y: p.y };
  moveOuting(q, d, h, p);
  assert.equal(d.outing.marks[0], 2);
});
test("catch and trail keep their saved checkpoint between gestures", () => {
  const q = storyMathVariants(48)[0][0],
    d = { outing: outingDraft(q) },
    h = { start: { x: q.course.lanes[0], y: 398 }, role: "outing-basket" };
  beginOuting(q, d, h);
  for (let i = 0; i < 60; i++) tickOuting(q, d, h, 0.05);
  assert.equal(d.outing.caught, 1);
  assert.ok(finishOuting(q, d, h));
  const trail = storyMathVariants(58)[0][0],
    s = { outing: outingDraft(trail) },
    path = trail.course.nodes;
  for (let i = 1; i < path.length; i++) {
    const held = {
      start: path[i - 1],
      last: path[i - 1],
      role: "outing-trail",
      moved: true,
    };
    beginOuting(trail, s, held);
    moveOuting(trail, s, held, path[i]);
  }
  assert.ok(s.hit);
});
