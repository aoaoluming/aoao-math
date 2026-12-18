import assert from "node:assert/strict";
import test from "node:test";
import { levels } from "../src/content.js";
import {
  adventurePageStarts,
  displayLevel,
  orderHomeLevels,
  resumePage,
  rewardedLevels,
} from "../src/level-order.js";
import { initial, finish, feed, rollDay, validBackup } from "../src/model.js";
import { quoteReward } from "../src/economy.js";

const numbered = (s) =>
  orderHomeLevels(levels, s).map((l) => displayLevel(l.id));
const count = levels.length;
const range = Array.from({ length: count }, (_, i) => i + 1);

test("the lowest unrewarded adventure comes first and moves only after a carrot is earned", () => {
  const s = initial();
  assert.deepEqual(numbered(s), range);
  s.runs.a = { id: "a", level: 1, settled: false };
  s.runs.b = { id: "b", level: 63, settled: true, failed: true, reward: 0 };
  s.active = "a";
  s.ledger.push({ id: "zero", level: 3, amount: 0, kind: "repeat" });
  s.ledger.push({ id: "unrelated", level: 4, amount: 9, kind: "welcome" });
  s.events.push({ type: "attempt", level: 1, correct: true });
  assert.deepEqual(numbered(s), range);
  assert.equal(finish(s, s.runs.a), 3);
  assert.deepEqual(numbered(s), [...range.slice(1), 1]);
  feed(s);
  for (let i = 0; i < 4; i++) finish(s, { id: "again" + i, level: 1 });
  assert.equal(quoteReward(s, 1, s.pet.day).amount, 0);
  assert.deepEqual(numbered(s), [...range.slice(1), 1]);
  rollDay(s, "2099-12-31");
  assert.ok(quoteReward(s, 1, s.pet.day).amount > 0);
  assert.deepEqual(numbered(s), [...range.slice(1), 1]);
});

test("both groups use displayed difficulty order across the special saved ID 63", () => {
  const s = initial();
  const before = levels.map((l) => l.id);
  for (const id of [62, 3, 63, 35, 1, 3])
    finish(s, { id: "r" + s.ledger.length, level: id });
  const paid = [1, 3, 35, 36, 63];
  const copy = structuredClone(s);
  assert.deepEqual(numbered(s), [
    ...range.filter((n) => !paid.includes(n)),
    ...paid,
  ]);
  assert.deepEqual(numbered(s).slice(0, 8), [2, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(
    orderHomeLevels([...levels].reverse(), s)
      .slice(-5)
      .map((l) => l.id),
    [1, 3, 63, 35, 62],
  );
  assert.deepEqual(
    levels.map((l) => l.id),
    before,
  );
  assert.deepEqual(s, copy);
  assert.ok(validBackup(copy));
});

test("legacy payments use the linked run and a positive settlement survives a missing ledger row", () => {
  const s = initial();
  s.runs.old = { id: "old", level: 2, settled: true };
  s.ledger.push({ id: "old", amount: 5, reason: "第2关首次完成" });
  s.runs.paid = { id: "paid", level: 6, settled: true, reward: 4 };
  s.runs.failed = {
    id: "failed",
    level: 7,
    settled: true,
    failed: true,
    reward: 0,
  };
  s.runs.draft = { id: "draft", level: 8, reward: 4, settled: false };
  s.ledger.push(
    { id: "refund", amount: -5, level: 4 },
    { id: "free", amount: 0, level: 5 },
  );
  assert.deepEqual([...rewardedLevels(s)], [2, 6]);
  assert.deepEqual(numbered(s).slice(0, 7), [1, 3, 4, 5, 7, 8, 9]);
  assert.deepEqual(numbered(s).slice(-2), [2, 6]);
});

test("whole-catalog pagination never drops a card; unfinished runs resume on their new page", () => {
  const s = initial(),
    starts = adventurePageStarts(count);
  assert.deepEqual(starts.slice(0, 9), [0, 8, 15, 20, 23, 29, 32, 37, 42]);
  for (const level of levels.filter((l) => l.id % 3 === 1))
    finish(s, { id: "paid" + level.id, level: level.id });
  s.active = "draft";
  const cards = orderHomeLevels(levels, s);
  const all = starts.flatMap((start, i) => {
    const page = cards.slice(start, starts[i + 1]);
    assert.ok(page.length > 0 && page.length <= 8);
    for (const l of page) {
      s.runs.draft = { id: "draft", level: l.id, settled: false };
      assert.equal(resumePage(levels, s), i);
    }
    return page.map((l) => l.id);
  });
  assert.equal(all.length, count);
  assert.equal(new Set(all).size, count);
  s.runs.draft.settled = true;
  assert.equal(resumePage(levels, s), 0);
  for (const l of levels) finish(s, { id: "full" + l.id, level: l.id });
  assert.deepEqual(numbered(s), range);
});
