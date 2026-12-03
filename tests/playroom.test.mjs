import assert from "node:assert/strict";
import test from "node:test";
import { adventureQuestions } from "../src/adventure-model.js";
import { bonusVariants } from "../src/bonus-model.js";
import { pinPoint, balanceY } from "../src/playroom-art.js";
import {
  playroomAnswer,
  playroomCorrect,
  playroomDraft,
} from "../src/playroom-model.js";
import { movePlayroom, releasePlayroom } from "../src/playroom-play.js";

const point = (x, y) => ({ x, y });
function gesture(q, d, role, start, end, index = 0) {
  const held = { role, index, start, point: start, moved: false };
  if (end) movePlayroom(q, d, held, end);
  return releasePlayroom(q, d, held, end ?? start);
}
const levels = [16, 17, 18, 19, 20];

test("playroom questions replay with new quantities and serialize their initial state", () => {
  for (const level of levels) {
    const first = adventureQuestions(level, [], () => 0);
    assert.notDeepEqual(
      adventureQuestions(level, first, () => 0).map((q) => q.prompt),
      first.map((q) => q.prompt),
    );
    for (const [variant, questions] of bonusVariants(level).entries()) {
      for (const [stage, q] of questions.entries()) {
        assert.equal(q.variant, variant);
        const d = playroomDraft(q, stage * 2 + 1);
        assert(!playroomCorrect(q, playroomAnswer(q, d)));
        assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
        if (q.type === "bridge") {
          const feasible = Array.from(
            { length: 2 ** q.parts.length },
            (_, mask) => q.parts.filter((_, i) => mask & (1 << i)),
          ).some(
            (parts) =>
              parts.reduce((a, b) => a + b, 0) === q.capacity - q.initial &&
              (q.answer[1] === null || parts.length === q.answer[1]),
          );
          assert(feasible, q.prompt);
        }
      }
    }
  }
});

test("bowling accepts forward motion and a fallen pin can be restored", () => {
  const q = bonusVariants(16)[0][0],
    d = playroomDraft(q, 1),
    pin = pinPoint(q, 1);
  assert.equal(gesture(q, d, "ball", point(500, 436), point(500, 494)), null);
  assert.equal(
    gesture(q, d, "ball", point(500, 436), point(pin.x, pin.y)).name,
    "bowling_hit",
  );
  assert.deepEqual(playroomAnswer(q, d), [1]);
  assert(
    gesture(q, d, "item", point(pin.x + 30, pin.y), point(pin.x, pin.y), 1),
  );
  assert.deepEqual(playroomAnswer(q, d), [0]);
});

test("drums preserve stock and can reverse a beat without counting a tap on the wooden token", () => {
  const q = bonusVariants(17)[0][0],
    d = playroomDraft(q, 1);
  assert(gesture(q, d, "drum", point(311, 250), null, 0));
  assert(gesture(q, d, "drum", point(691, 250), null, 1));
  assert.equal(gesture(q, d, "item", point(220, 392), null, 0), null);
  assert.deepEqual(playroomAnswer(q, d), [1, 1]);
  assert(gesture(q, d, "item", point(220, 392), point(311, 251), 0));
  assert.deepEqual(playroomAnswer(q, d), [0, 1]);
  assert.equal(d.items.length, q.initial);
});

test("the bridge distinguishes length from number of planks", () => {
  const q = bonusVariants(18)[0][1],
    d = playroomDraft(q, 3);
  assert(gesture(q, d, "item", point(220, 420), point(430, 257), 0));
  assert(gesture(q, d, "item", point(310, 420), point(430, 257), 2));
  assert.equal(
    gesture(q, d, "item", point(310, 420), point(430, 257), 4),
    null,
  );
  assert(!playroomCorrect(q, playroomAnswer(q, d)));
  assert(gesture(q, d, "item", point(340, 255), point(240, 450), 0));
  assert(!d.planks.includes(0));
});

test("the lamp only changes projection, and scales tilt reversibly", () => {
  const light = bonusVariants(19)[0][1],
    theater = playroomDraft(light, 3);
  assert(gesture(light, theater, "item", point(224, 420), point(649, 334), 0));
  const before = playroomAnswer(light, theater);
  assert(gesture(light, theater, "lamp", point(500, 480), point(735, 480)));
  assert.deepEqual(playroomAnswer(light, theater), before);
  assert.equal(theater.clips[0], 5);
  assert(gesture(light, theater, "item", point(611, 349), point(225, 418), 0));
  assert(!Object.hasOwn(theater.clips, 0));
  const scale = bonusVariants(20)[0][1],
    trays = playroomDraft(scale, 3);
  assert(gesture(scale, trays, "item", point(202, 480), point(740, 301), 0));
  assert(balanceY(trays, 1) > balanceY(trays, 0));
  assert(gesture(scale, trays, "item", point(741, 299), point(225, 479), 0));
  assert.equal(balanceY(trays, 1), balanceY(trays, 0));
});
