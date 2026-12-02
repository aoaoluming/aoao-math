import test from "node:test";
import assert from "node:assert/strict";
import {
  weekendVariants,
  weekendDraft,
  weekendCorrect,
  weekendAnswer,
} from "../src/weekend-model.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { initial, finish, dayKey, validBackup } from "../src/model.js";
import { quoteReward } from "../src/economy.js";
test("five new stories: every generated task is concrete, <=10 and serializable", () => {
  for (let level = 4; level <= 8; level++)
    for (const qs of weekendVariants(level)) {
      const next = adventureQuestions(level, qs, () => 0);
      assert.notDeepEqual(
        next.map((q) => [q.initial, q.answer, q.bowls]),
        qs.map((q) => [q.initial, q.answer, q.bowls]),
      );
      for (const q of qs) {
        const d = weekendDraft(q);
        assert(q.answer <= 10);
        assert(q.initial <= 10);
        assert(!weekendCorrect(q, d));
        if (q.type === "wash")
          d.items = d.items.map((_, i) => (i < q.answer ? 1 : 0));
        else if (q.type === "rope")
          d.items = d.items.map((_, i) => (i < q.initial - q.answer ? 1 : 0));
        else if (q.type === "press") d.plates.fill(q.answer);
        else d.count = q.answer;
        assert(weekendCorrect(q, d));
        assert(
          weekendCorrect(
            JSON.parse(JSON.stringify(q)),
            JSON.parse(JSON.stringify(d)),
          ),
        );
        assert.notEqual(weekendAnswer(q, d), null);
      }
    }
});
test("eight story economy retains legacy balances, caps repeat source and settles once", () => {
  const s = initial();
  assert(validBackup(s));
  for (let l = 1; l <= 8; l++) {
    const r = { id: `first-${l}`, level: l };
    finish(s, r);
    const balance = s.balance;
    finish(s, r);
    assert.equal(s.balance, balance);
  }
  assert.equal(s.balance, 37);
  for (let i = 0; i < 4; i++)
    for (let l = 1; l <= 8; l++)
      finish(s, { id: `repeat-${i}-${l}`, level: l });
  assert.equal(
    s.ledger
      .filter((e) => e.kind === "repeat")
      .reduce((n, e) => n + e.amount, 0),
    8,
  );
  assert.equal(quoteReward(s, 8, dayKey()).amount, 0);
  assert.equal(new Set(s.ledger.map((e) => e.id)).size, s.ledger.length);
  assert(validBackup(s));
});
