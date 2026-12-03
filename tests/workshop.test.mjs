import assert from "node:assert/strict";
import test from "node:test";
import { adventureQuestions } from "../src/adventure-model.js";
import { initial, finish } from "../src/model.js";
import { bonusVariants } from "../src/bonus-model.js";
import {
  workshopAnswer,
  workshopCorrect,
  workshopDraft,
} from "../src/workshop-model.js";
import { moveWorkshop, releaseWorkshop } from "../src/workshop-play.js";

const win = (draft, q, role, point, end, index = 0) => {
  const held = {
    role,
    index,
    start: point,
    point,
    moved: false,
    temp: {},
    ...(role === "roller" ? { stamped: new Set() } : {}),
  };
  if (end) moveWorkshop(q, draft, held, end);
  return releaseWorkshop(q, draft, held, end ?? point);
};
const xy = (x, y) => ({ x, y });

test("the five workshop levels produce reachable, serializable questions with changing replays", () => {
  for (let level = 10; level <= 14; level++) {
    const first = adventureQuestions(level, [], () => 0);
    const next = adventureQuestions(level, first, () => 0);
    assert.notDeepEqual(
      next.map((q) => q.prompt),
      first.map((q) => q.prompt),
    );
    for (const [variant, pair] of bonusVariants(level).entries()) {
      for (const [phase, q] of pair.entries()) {
        assert.equal(q.variant, variant);
        const d = workshopDraft(q, 2 * phase + 1);
        assert.equal(d.items.length, q.initial);
        assert(q.initial >= q.answer.reduce((a, b) => a + (b ?? 0), 0));
        assert(!workshopCorrect(q, workshopAnswer(d)));
        assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
      }
    }
  }
});

test("delivery obeys parking and capacity while preserving the wood boxes", () => {
  const q = bonusVariants(12)[0][1],
    d = workshopDraft(q, 3);
  for (let i = 0; i < 3; i++)
    assert(win(d, q, "item", xy(150, 215), xy(275, 421), i));
  assert.equal(win(d, q, "item", xy(150, 215), xy(275, 421), 3), null);
  assert.equal(win(d, q, "tip", xy(298, 410)), null);
  assert.deepEqual(workshopAnswer(d), [0, 0]);
  assert(win(d, q, "truck", xy(450, 405), xy(547, 405)));
  assert(win(d, q, "tip", xy(408, 402)));
  assert.deepEqual(workshopAnswer(d), [1, 0]);
  assert(win(d, q, "item", xy(446, 223), xy(394, 423), 0));
  assert.equal(d.items.filter((p) => p === "cart").length, 3);
  assert.equal(d.items.length, q.initial);
});

test("roller movement previews without consuming dough until release", () => {
  const q = bonusVariants(13)[0][1],
    d = workshopDraft(q, 3);
  const held = {
    role: "roller",
    temp: {},
    start: xy(250, 224),
    point: xy(250, 224),
    moved: false,
    stamped: new Set(),
  };
  moveWorkshop(q, d, held, xy(730, 248));
  assert(d.items.every((p) => p === "raw"));
  assert.equal(held.stamped.size, q.initial);
  assert(releaseWorkshop(q, d, held, xy(730, 248)));
  assert(d.items.every((p) => p === "ready"));
  assert.equal(win(d, q, "roller", xy(250, 224), xy(730, 248)), null);
});

test("the same water drop and toy can be moved back without duplication", () => {
  const water = bonusVariants(11)[0][0],
    garden = workshopDraft(water, 0);
  assert(win(garden, water, "valve", xy(558, 230), xy(650, 230)));
  assert(win(garden, water, "pump", xy(558, 153)));
  assert.deepEqual(workshopAnswer(garden), [0, 1]);
  assert(win(garden, water, "item", xy(780, 408), xy(350, 402), 0));
  assert.deepEqual(workshopAnswer(garden), [1, 0]);
  assert(win(garden, water, "item", xy(350, 402), xy(245, 190), 0));
  assert(garden.items.every((p) => p === "stock"));
  const lift = bonusVariants(14)[0][0],
    room = workshopDraft(lift, 1);
  assert(win(room, lift, "item", xy(300, 175), xy(643, 175), 0));
  assert(win(room, lift, "lift", xy(837, 209), xy(837, 299)));
  assert.equal(win(room, lift, "item", xy(643, 268), xy(333, 364), 0), null);
  assert(win(room, lift, "lift", xy(837, 299), xy(837, 392)));
  assert(win(room, lift, "item", xy(643, 366), xy(333, 364), 0));
  assert.equal(room.items.length, lift.initial);
  assert.equal(room.items[0], "right");
});

test("new workshop rewards share the existing daily repeat budget", () => {
  const save = initial();
  const makeRun = (level) => ({
    id: crypto.randomUUID(),
    level,
    settled: false,
  });
  const newLevels = [10, 11, 12, 13, 14];
  for (const level of newLevels) {
    const run = makeRun(level);
    assert.equal(finish(save, run), 4);
    assert.equal(finish(save, run), 0);
  }
  assert.deepEqual(
    newLevels.map((level) => finish(save, makeRun(level))),
    [2, 2, 2, 2, 0],
  );
  assert.equal(finish(save, makeRun(9)), 4);
  assert.equal(finish(save, makeRun(9)), 0);
});
