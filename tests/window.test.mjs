import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  windowVariants,
  windowAudio,
  windowDraft,
  restoreWindow,
  windowAnswer,
  previewMove,
  release,
  progress,
  capture,
} from "../src/window-model.js";
import { windowArt } from "../src/window-art.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { levels } from "../src/content.js";
import { initial, finish } from "../src/model.js";
for (let level = 88; level <= 94; level++) {
  test("窗边剧场 " + level + " 四种新局都能独立操作完成", () => {
    const signatures = new Set();
    for (const [q] of windowVariants(level)) {
      const { variant, ...shape } = q;
      signatures.add(JSON.stringify(shape));
      assert.notEqual(adventureQuestions(level, [q])[0].variant, variant);
      let d = windowDraft(q);
      const render = () =>
        assert.doesNotMatch(windowArt(q, d), /NaN|undefined|Infinity/);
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
        ["rail", 93, 0],
        ["lamp", 186, 0],
        ["ribbon", 122, 0],
        ["door", 200, 0],
        ["bunny", 202, 0],
        ["ring", 0, -112],
        ["light", 300, 0],
      ][level - 88];
      assert.equal(move(role, 0, 0, 0), false);
      assert(!progress(q, d));
      assert(
        move(
          role,
          0,
          x,
          y,
          level === 92 ? (q.horizontal ? 536 : 274) : 0,
          level === 92 ? (q.horizontal ? 75 : 97) : 0,
        ),
      );
      assert(progress(q, d));
      render();
      assert.equal(d.phase, "math");
      assert(progress(q, d));
      assert.equal(d.phase, "math");
      assert(!progress(q, d));
      assert.equal(d.attempts, 1);
      const before = capture(d);
      switch (level) {
        case 88:
          move("rail", 0, (d.panels[1] - d.panels[0]) * 93, 0);
          break;
        case 89:
          move("lamp", 0, (q.answer - d.units) * 93, 0);
          break;
        case 90:
          move("ribbon", 0, (q.count - d.units) * 122, 0);
          for (let i = 0; i < q.count; i++)
            assert(move("puppet", i, 220 + 122 * i, 269));
          break;
        case 91:
          assert.doesNotMatch(windowArt(q, d), /data-yard="door"/);
          d.hint = 1;
          assert.deepEqual(before, capture(d));
          for (let i = 0; i < q.answer; i++)
            assert(move("token", i, 305 + 142 * i, 302));
          break;
        case 92: {
          const [x, y] = q.source;
          const dest = q.horizontal ? [x, 3 - y] : [3 - x, y];
          assert.deepEqual(q.answer, dest);
          move(
            "bunny",
            0,
            q.horizontal ? 334 + x * 202 : 274 + dest[0] * 177,
            q.horizontal ? 75 + dest[1] * 110 : 97 + y * 143,
          );
          break;
        }
        case 93:
          move("ring", 0, 0, (d.units - q.answer) * 56);
          break;
        case 94:
          assert.equal(move("letter", 0, 40, 50), false);
          q.answer.forEach((a, i) =>
            assert(move("letter", i, 292 + 265 * a, 247)),
          );
          break;
      }
      assert.notDeepEqual(before, capture(d));
      d = restoreWindow(q, JSON.parse(JSON.stringify(d)));
      assert.throws(() =>
        restoreWindow(q, { ...d, variant: (q.variant + 1) % 4 }),
      );
      assert.deepEqual(windowAnswer(q, d), q.answer);
      assert(progress(q, d));
      assert.equal(d.phase, "action");
      assert(!progress(q, d));
      render();
      assert(
        move(
          "finish",
          0,
          level === 91 && !q.side ? -200 : 200,
          level === 92 && q.horizontal ? 200 : -200,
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
test("窗边剧场的语音、本地清单、跨批复玩与重复结算", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const line of windowAudio())
    assert(readFileSync("assets/audio/" + manifest[line]).length > 1000, line);
  const state = initial();
  for (const { id } of levels.filter(l=>l.id<=94)) {
    const run = { id: "first-" + id, level: id };
    finish(state, run);
    assert.equal(finish(state, run), 0);
  }
  assert.equal(state.balance, 381);
  for (let level = 80; level <= 94; level++)
    finish(state, { level, id: "again-" + level });
  assert.equal(state.balance, 389);
});
