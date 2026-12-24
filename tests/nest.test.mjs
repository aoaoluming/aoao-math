import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  nestVariants,
  nestAudio,
  nestDraft,
  restoreNest,
  nestAnswer,
  previewMove,
  release,
  progress,
  capture,
} from "../src/nest-model.js";
import { nestArt } from "../src/nest-art.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { levels } from "../src/content.js";
import { initial, finish } from "../src/model.js";
for (let level = 102; level <= 108; level++) {
  test("窗外鸟站 " + level + " 四种新局都能独立操作完成", () => {
    const signatures = new Set();
    for (const [q] of nestVariants(level)) {
      const { variant, ...shape } = q;
      signatures.add(JSON.stringify(shape));
      assert.notEqual(adventureQuestions(level, [q])[0].variant, variant);
      let d = nestDraft(q);
      const render = () =>
        assert.doesNotMatch(nestArt(q, d), /NaN|undefined|Infinity/);
      function move(role, index, dx, dy, x = 0, y = 0) {
        const old = structuredClone(d);
        const grip = {
          role,
          index,
          start: { x, y },
          ox: x,
          oy: y,
          moved: !!(dx || dy),
        };
        const next = previewMove(q, d, grip, { x: x + dx, y: y + dy });
        assert.deepEqual(old, d);
        const result = release(q, d, next.d, next.g);
        if (result) d = next.d;
        render();
        return result;
      }
      render();
      const [role, x, y] = [
        ["perch", 124, 0],
        ["string", 150, 0],
        ["vine", 507, 344],
        ["shade", 0, -170],
        ["wood", 279 + 269 * q.answer, 221],
        ["knot", 0, 85],
        ["frame", 260, 0],
      ][level - 102];
      assert.equal(move(role, 0, 0, 0), false);
      assert(!progress(q, d));
      assert(move(role, 0, x, y));
      assert(progress(q, d));
      render();
      assert.equal(d.phase, "math");
      assert(progress(q, d));
      assert.equal(d.phase, "math");
      assert(!progress(q, d));
      assert.equal(d.attempts, 1);
      const before = capture(d);
      switch (level) {
        case 102:
          q.answer.forEach((n, k) => {
            for (let i = 0; i < n; i++) assert(move("leaf", k * 5 + i, 0, 0));
          });
          break;
        case 103:
          q.seats.forEach((j, i) =>
            assert(move("grain", i, 219 + 115 * j, 236)),
          );
          assert(!move("grain", 5, 219 + 115 * q.seats[0], 236));
          assert(move("string", 0, 155, 0));
          break;
        case 104: {
          let slot = 0;
          for (const i of [0, 1, 2, 3].sort((i, j) => q.pads[j] - q.pads[i])) {
            if (slot === 4) break;
            assert(
              move(
                "pad",
                i,
                347 + 373 * Math.floor(slot / 2) + (slot % 2 ? 38 : -38),
                191,
              ),
            );
            slot += q.pads[i];
          }
          break;
        }
        case 105:
          for (let i = 0; i < q.answer; i++)
            assert(move("seed", i, 223 + i * 122, 299));
          break;
        case 106:
          assert(move("wood", 0, 279 + 269 * q.answer, 221));
          break;
        case 107:
          q.answer.forEach((i, j) =>
            assert(move("mail", i, 394 + 290 * j, 283)),
          );
          break;
        case 108:
          q.visitors.forEach((i) => assert(move("stamp", i, 420, 275)));
          break;
      }
      assert.notDeepEqual(before, capture(d));
      d = restoreNest(q, JSON.parse(JSON.stringify(d)));
      assert.throws(() =>
        restoreNest(q, { ...d, variant: (q.variant + 1) % 4 }),
      );
      assert.deepEqual(nestAnswer(q, d), q.answer);
      assert(progress(q, d));
      assert.equal(d.phase, "action");
      assert(!progress(q, d));
      render();
      assert(
        move(
          "finish",
          0,
          ...[
            [0, -170],
            [155, 0],
            [0, 191],
            [0, -116],
            [0, 190],
            [q.backward ? 590 : -590, 0],
            [510, 0],
          ][level - 102],
        ),
      );
      assert(d.actions);
      assert(progress(q, d));
      assert.equal(d.phase, "done");
      assert.equal(d.attempts, 2);
      render();
    }
    assert.equal(signatures.size, 4);
  });
}
test("窗外鸟站的语音、本地清单、跨批复玩与重复结算", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const line of nestAudio())
    assert(readFileSync("assets/audio/" + manifest[line]).length > 1000, line);
  const state = initial();
  for (const { id } of levels.filter(l=>l.id<=108)) {
    const run = { id: "first-" + id, level: id };
    finish(state, run);
    assert.equal(finish(state, run), 0);
  }
  assert.equal(state.balance, 437);
  for (let level = 80; level <= 108; level++)
    finish(state, { level, id: "again-" + level });
  assert.equal(state.balance, 445);
});
