import assert from "node:assert/strict";
import test from "node:test";
import { adventureQuestions } from "../src/adventure-model.js";
import { bonusVariants } from "../src/bonus-model.js";
import {
  finishStudioAttempt,
  studioAnswer,
  studioDraft,
  studioNeeds,
} from "../src/math-studio-model.js";
import { releaseStudio, socketPoint } from "../src/math-studio.js";

function touch(q, d, role, index, to, from = to) {
  return releaseStudio(
    q,
    d,
    { role, index, moved: from !== to, start: from },
    to,
  );
}

test("all three studio stories have distinct new rounds and serializable drafts", () => {
  for (const level of [21, 22, 23]) {
    const first = adventureQuestions(level, [], () => 0);
    assert.notDeepEqual(
      adventureQuestions(level, first, () => 0),
      first,
    );
    for (const qs of bonusVariants(level)) {
      for (const [i, q] of qs.entries()) {
        const d = studioDraft(q, i * 2 + 1);
        assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
        assert(studioNeeds(q, d));
        if (level === 21) assert.equal(q.answer[0] + q.visible, q.initial);
        if (level === 22)
          assert.equal(q.answer[0] + q.answer[1], q.plan.length);
        if (level === 23) {
          const strip = q.fixed.concat(q.answer);
          assert(strip.every((bulb, i) => bulb === strip[i % q.answer.length]));
        }
      }
    }
  }
});

test("priming a snack guess and lifting the cloth are separate", () => {
  const q = bonusVariants(21)[0][0];
  const d = studioDraft(q, 1);
  const p = { x: 770, y: 275 };
  touch(q, d, "cloth", 0, { x: 770, y: 165 }, p);
  assert(d.peek && d.open);
  assert.equal(d.attempts, 0);
  touch(q, d, "cloth", 0, p, { x: 770, y: 165 });
  assert(!d.open && d.peek);
  touch(q, d, "snack-stock", 0, p);
  touch(q, d, "guess-cookie", 0, p);
  assert.deepEqual(studioAnswer(q, d), [1]);
  touch(q, d, "guess-cookie", 0, { x: 200, y: 447 }, p);
  assert.deepEqual(studioAnswer(q, d), [0]);
});

test("a prediction never changes the real outcome or records an extra bead", () => {
  const q = bonusVariants(22)[0][0];
  const d = studioDraft(q, 1);
  const start = { x: 391, y: 216 };
  const push = { x: 565, y: 270 };
  const bead = { x: 444, y: 376 };
  assert(touch(q, d, "trial-ball", 0, push, start).cue);
  assert.equal(d.pending, null);
  touch(q, d, "prediction", 1, push);
  touch(q, d, "trial-ball", 0, push, start);
  assert.equal(d.pending, 0);
  touch(q, d, "trial-bead", 0, { x: 811, y: 420 }, bead);
  assert.deepEqual(d.records, []);
  for (let i = 0; i < 2; i++)
    touch(q, d, "trial-bead", 0, { x: 604, y: 420 }, bead);
  assert.deepEqual(d.records, [0]);
  assert.equal(d.start, q.plan[1]);
  assert.equal(d.attempts, 0);
});

test("hanging, moving and choosing to check a light pattern are separate", () => {
  const q = bonusVariants(23)[3][1];
  const d = studioDraft(q, 3);
  const stock = { x: 304, y: 431 };
  const p = socketPoint(q, d, q.fixed.length);
  touch(q, d, "light-stock", 0, p, stock);
  touch(q, d, "light-socket", 0, stock, p);
  assert(d.sockets.every((n) => n === null));
  d.sockets = q.answer.map((n) => 1 - n);
  const ring = { x: 882, y: 395 };
  assert.equal(touch(q, d, "light-pull", 0, ring), null);
  assert.deepEqual(
    touch(q, d, "light-pull", 0, { x: 891, y: 412 }, ring),
    { submit: true },
  );
  finishStudioAttempt(q, d);
  assert(d.lit && d.peek);
  assert.equal(d.stopAt, 0);
});
