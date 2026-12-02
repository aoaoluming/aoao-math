import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  feed,
  rollDay,
  finish,
  dayKey,
  classify,
  csvCell,
  validBackup,
  startParty,
  serveParty,
} from "../src/model.js";
import { questions, choices, allAudioLines } from "../src/content.js";
test("daily food cap and exact balance ledger", () => {
  const s = initial();
  assert.equal(s.balance, 3);
  for (let i = 0; i < 2; i++) assert.equal(feed(s), true);
  assert.equal(s.balance, 1);
  assert.equal(s.pet.fed, 2);
  assert.equal(feed(s), false);
  assert.equal(
    s.ledger.reduce((a, e) => a + e.amount, 0),
    s.balance,
  );
});
test("reward settlement is idempotent; first clear bonus only once", () => {
  const s = initial(),
    r = { id: "a", level: 3 };
  assert.equal(finish(s, r, 3), 8);
  assert.equal(finish(s, r, 3), 0);
  assert.equal(finish(s, { id: "b", level: 3 }, 3), 2);
  assert.equal(s.balance, 13);
  assert.equal(s.completed[3], 2);
});
test("missed days do not accumulate food debt; recover after three", () => {
  const s = initial();
  s.pet.day = "2020-01-01";
  rollDay(s);
  assert.equal(s.pet.weak, true);
  assert.equal(s.pet.fed, 0);
  feed(s);
  feed(s);
  feed(s);
  assert.equal(s.pet.weak, false);
});
test("midnight does not immediately weaken a fully fed rabbit", () => {
  const s = initial();
  s.pet.day = "2020-01-01";
  s.pet.fed = 3;
  rollDay(s, "2020-01-02");
  assert.equal(s.pet.weak, false);
  assert.equal(s.pet.fed, 0);
  rollDay(s, "2020-01-03");
  assert.equal(s.pet.weak, true);
});
test("boarding and backwards clocks preserve safe state", () => {
  const s = initial();
  s.pet.boarding = true;
  s.pet.day = "2020-01-01";
  rollDay(s);
  assert.equal(s.pet.weak, false);
  const d = s.pet.day;
  rollDay(s, "2019-01-01");
  assert.equal(s.pet.day, d);
});
test("Beijing date boundary", () =>
  assert.equal(dayKey(new Date("2026-12-01T16:01:00Z")), "2026-12-02"));
test("assisted answers separated from independent answers", () => {
  assert.equal(classify(1, 0), "首次独立答对");
  assert.equal(classify(2, 0), "独立重试后答对");
  assert.equal(classify(1, 2), "演示后完成");
});
test("generated problems stay mathematically valid and options unique", () => {
  for (let i = 0; i < 100; i++)
    for (const l of [1, 2, 3])
      for (const q of questions(l)) {
        const c = choices(q);
        if (q.type === "bus") assert.equal(q.answer, q.a + q.delta);
        if (q.type === "hidden" || q.type === "fill")
          assert.equal(q.answer, q.total - q.a);
        if (typeof q.answer === "number") {
          assert.ok(c.includes(q.answer));
          assert.equal(new Set(c).size, c.length);
          assert.ok(q.answer >= 0 && q.answer <= 10);
        }
      }
});
test("CSV escapes formula cells and quotes; invalid backups rejected", () => {
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell('a"b'), '"a""b"');
  assert.ok(validBackup(initial()));
  assert.equal(validBackup({ schemaVersion: 99 }), false);
});

test("repeat rewards expire after two paid runs per level per day", () => {
  const s = initial();
  finish(s, { id: "first", level: 1 });
  assert.equal(finish(s, { id: "a", level: 1 }), 1);
  assert.equal(finish(s, { id: "b", level: 1 }), 1);
  assert.equal(finish(s, { id: "c", level: 1 }), 0);
  assert.equal(s.balance, 8);
});
test("party reserves food and cannot charge twice while active", () => {
  const s = initial();
  s.balance = 7;
  assert.equal(startParty(s, "dinner"), false);
  s.balance = 8;
  assert.equal(startParty(s, "dinner"), true);
  assert.equal(s.balance, 2);
  assert.equal(startParty(s, "dinner"), false);
  assert.equal(s.balance, 2);
  for (const i of [0, 0, 1, 1, 2, 2]) assert.equal(serveParty(s, i), true);
  assert.equal(s.memories.length, 1);
  assert.equal(serveParty(s, 2), false);
  assert.equal(s.memories.length, 1);
});
test("first-day budget equals sources minus food and dinner", () => {
  const s = initial();
  for (let level = 1; level <= 3; level++)
    finish(s, { id: String(level), level });
  assert.equal(s.balance, 19);
  feed(s);
  feed(s);
  assert.equal(s.balance, 17);
  assert.equal(startParty(s, "dinner"), true);
  assert.equal(s.balance, 11);
  assert.equal(
    s.ledger.reduce((n, e) => n + e.amount, 0),
    s.balance,
  );
});
