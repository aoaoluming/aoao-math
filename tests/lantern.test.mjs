import test from "node:test";
import assert from "node:assert/strict";
import { levels } from "../src/content.js";
import {
  adventureQuestions,
  adventureQuestionVariants,
} from "../src/adventure-model.js";
import { ECONOMY } from "../src/economy.js";
import { adventurePageStarts, displayLevel } from "../src/level-order.js";
import {
  fresh,
  previewMove,
  release,
  count,
  progress,
  arc,
  lanternStory,
} from "../src/lantern-model.js";
import { parent } from "../parent/room.js";
import { counts, giftPoint } from "../src/share-picnic.js";
test("250 distinct card titles and four different physical activities in the number pattern chapter", () => {
  assert.equal(new Set(levels.map((l) => l.title)).size, 250);
  const activities = [123, 151, 162, 171].map(
    (id) => adventureQuestionVariants(id)[0][0],
  );
  assert.deepEqual(
    activities.map((q) => q.kind),
    [5, 6, 8, 4],
  );
  assert.deepEqual(
    activities.map((q) => lanternStory(q).title),
    activities.map((q) => levels.find((l) => l.id === q.level).title),
  );
  assert.match(lanternStory({ ...activities.at(-1), kind: 8 }).gesture, /车头/);
  assert.match(lanternStory(activities.at(-1)).gesture, /印章/);
});
test("catalog, first clears and parent filter include all adventures", () => {
  assert.deepEqual(
    levels.map((l) => displayLevel(l.id)),
    Array.from({ length: 250 }, (_, i) => i + 1),
  );
  assert.equal(adventurePageStarts(levels.length).length, 50);
  assert.equal(
    levels.reduce((n, l) => n + ECONOMY.levels[l.id].first, 0),
    1002,
  );
  assert.equal(ECONOMY.dailyRepeatBudget, 8);
  const html = parent({
    state: { events: [], completed: {}, balance: 0, pet: {}, ledger: [] },
    levels,
    displayLevel,
    parentFilter: "all",
    esc: String,
    ECONOMY,
  });
  for (let i = 102; i <= 250; i++)
    assert.ok(html.includes('value="' + i + '"'), i);
});
function move(q, d, role, i, x, y, u, v) {
  const g = {
    role,
    index: i,
    ox: x,
    oy: y,
    start: { x, y },
    moved: x !== u || y !== v,
  };
  const p = previewMove(q, d, g, { x: u, y: v });
  if (release(q, d, p.d, p.g)) Object.assign(d, p.d);
}
for (let level = 109; level <= 201; level++)
  test("reachable and reversible " + level, () => {
    const all = adventureQuestionVariants(level);
    assert.equal(new Set(all.map(([q]) => q.variant)).size, 4);
    const starts = new Map(
      all.map(([q]) => [q.variant, JSON.stringify(q.answer)]),
    );
    const pairs = [...starts.values()].reduce(
      (sum, a) => sum + [...starts.values()].filter((b) => b !== a).length,
      0,
    );
    assert.equal(all.length, pairs);
    for (const [q] of all) {
      const { a, b, rule, answer: n } = q;
      if (q.giftStart) {
        const d = { ...fresh(), split: Array(q.a).fill(-1) };
        assert.deepEqual(n, [a / 2, a / 2]);
        const dragGift = (i, to) =>
          move(q, d, "gift", i, ...giftPoint(d.split, i), ...to);
        dragGift(0, [261, 341]);
        dragGift(0, [754, 334]);
        dragGift(0, [503, 82]);
        assert.deepEqual(d.split, Array(q.a).fill(-1));
        assert.equal(d.attempts, 0);
        assert(progress(q, d));
        assert.equal(d.phase, "math");
        assert.deepEqual(d.split, q.giftStart);
        assert(progress(q, d));
        assert(!progress(q, d));
        for (let i = 0; i < a; i++) dragGift(i, [i % 2 ? 754 : 261, 330]);
        assert.deepEqual(counts(d.split), n);
        assert(progress(q, d));
        assert.equal(d.phase, "action");
        move(q, d, "ride", 0, 110, 349, 895, 310);
        assert(progress(q, d));
        assert.equal(d.phase, "done");
        continue;
      }
      assert.equal(
        n,
        [
          a,
          a + b,
          a - b,
          a - b,
          a - b,
          a + 1,
          a - 1,
          a / 2,
          a * 2,
          a - b,
          a,
          a,
          a / 2,
          q.pattern?.[q.gap % (q.pattern.length / 2)],
        ][rule],
      );
      assert.ok(n >= 1 && n <= 6);
      assert.notEqual(adventureQuestions(level, [q])[0].variant, q.variant);
      const d = fresh();
      const set = (m) => {
        const now = count(d.mask);
        const drag = (...args) => move(q, d, ...args);
        switch (q.kind) {
          case 0:
            if (m) drag("bloom", 0, 200, 315, 200 + 120 * (m - 1) + 38, 315);
            else drag("bloom", now - 1, 200 + (now - 1) * 120, 315, 170, 315);
            break;
          case 1:
            drag("cart", 0, 140 + 120 * now, 397, 140 + 120 * m, 397);
            break;
          case 2:
            drag("kite", 0, 500, 420 - 36 * now, 500, 420 - 36 * m);
            break;
          case 3:
            for (let i = 0; i < (m || now); i++)
              drag("cap", i, 200 + i * 120, 315, 200 + i * 120, m ? 315 : 388);
            break;
          case 4:
            for (let i = 0; i < (m || now); i++)
              m
                ? drag("seal", 0, 76, 315, 200 + i * 120, 315)
                : drag("shell", i, 200 + i * 120, 315, 76, 315);
            break;
          case 5:
            drag("moon", 0, ...arc(now), ...arc(m));
            break;
          case 6:
            for (let i = 0; i < (m || now); i++)
              drag("fish", i, m ? 120 : 600, 250, m ? 600 : 120, 250);
            break;
          case 7:
            for (let i = 0; i < (m || now); i++)
              m
                ? drag("tree", 0, 165, 325, 225, 325)
                : drag("fruit", i, 363 + i * 109, 358, 363 + i * 109, 240);
            break;
          case 8:
            for (let i = 0; i < 2; i++) {
              const pos = (j) =>
                i ? 902 - 104 * Math.max(0, j - 3) : 98 + 104 * Math.min(j, 3);
              drag("train", i, pos(now), 314, pos(m), 314);
            }
            break;
        }
        assert.equal(count(d.mask), m);
      };
      set(n);
      set(0);
      assert.equal(d.attempts, 0);
      assert.ok(progress(q, d));
      assert.equal(d.phase, "math");
      assert.ok(progress(q, d));
      assert.ok(!progress(q, d));
      assert.equal(d.attempts, 1);
      set(n);
      assert.ok(progress(q, d));
      assert.equal(d.phase, "action");
      assert.ok(!progress(q, d));
      move(q, d, "ride", 0, 110, 349, 895, 310);
      assert.ok(progress(q, d));
      assert.equal(d.phase, "done");
      assert.ok(!progress(q, d));
    }
  });

test("quick strokes, invalid drops, tiny adjustments and cancelling previews", () => {
  const d = fresh();
  const [q] = adventureQuestionVariants(109)[0];
  move(q, d, "bloom", 0, 200, 315, 200, 315);
  move(q, d, "bloom", 0, 200, 315, 200, 315);
  assert.equal(d.mask, 1);
  move(q, d, "bloom", 0, 200, 315, 819, 315);
  assert.equal(d.mask, 63);
  move(q, d, "bloom", 5, 800, 315, 741, 315);
  assert.equal(d.mask, 31);
  const [stamp] = adventureQuestionVariants(113)[0];
  const blank = fresh();
  move(stamp, blank, "seal", 0, 76, 315, 640, 158);
  assert.equal(blank.mask, 0);
  move(stamp, blank, "slot", 1, 320, 315, 320, 315);
  assert.equal(blank.mask, 2);
  move(stamp, blank, "shell", 1, 320, 315, 320, 315);
  assert.equal(blank.mask, 2);
  const before = structuredClone(blank);
  const preview = previewMove(
    stamp,
    blank,
    {
      role: "shell",
      index: 1,
      start: { x: 320, y: 315 },
      ox: 320,
      oy: 315,
      moved: true,
    },
    { x: 133, y: 313 },
  );
  assert.equal(preview.d.mask, 0);
  assert.deepEqual(blank, before);
});
