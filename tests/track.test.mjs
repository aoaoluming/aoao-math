import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  trackVariants,
  trackAudio,
  trackDraft,
  restoreTrack,
  trackAnswer,
  previewMove,
  release,
  progress,
  capture,
} from "../src/track-model.js";
import { trackArt } from "../src/track-art.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { levels } from "../src/content.js";
import { initial, finish } from "../src/model.js";
for (let level = 95; level <= 101; level++) {
  test("泥地车站 " + level + " 四种新局都能独立操作完成", () => {
    const signatures = new Set();
    for (const [q] of trackVariants(level)) {
      const { variant, ...shape } = q;
      signatures.add(JSON.stringify(shape));
      assert.notEqual(adventureQuestions(level, [q])[0].variant, variant);
      let d = trackDraft(q);
      const render = () =>
        assert.doesNotMatch(trackArt(q, d), /NaN|undefined|Infinity/);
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
      const sign = q.reverse ? -1 : 1;
      const point = (i) =>
        [
          [639, 237],
          [539, 337],
          [439, 237],
          [539, 137],
        ][i % 4];
      let [role, x, y] = [
        ["stone", 277, q.spots?.[0][1] + 24],
        ["lever", 0, 150],
        ["tire", 196 * sign, 0],
        ["arch", 423, 196],
        ["magnet", 261, 0],
        ["turn", 0, 0],
        ["cascade", 176, 0],
      ][level - 95];
      assert.equal(move(role, 0, 0, 0), false);
      assert(!progress(q, d));
      function turn(i) {
        const [x, y] = point(d.angle),
          [a, b] = point(i);
        assert(move("turn", 0, a - x, b - y, x, y));
      }
      if (level === 100) turn(q.initial + 1);
      else assert(move(role, 0, x, y));
      assert(progress(q, d));
      render();
      assert.equal(d.phase, "math");
      assert(progress(q, d));
      assert.equal(d.phase, "math");
      assert(!progress(q, d));
      assert.equal(d.attempts, 1);
      const before = capture(d);
      switch (level) {
        case 95:
          q.spots.forEach(([x, y], i) => assert(move("stone", i, x, y + 24)));
          assert(!move("stone", 6, q.spots[0][0], q.spots[0][1] + 24));
          break;
        case 96: {
          let j = 0;
          for (let i = 0; i < q.orders[0]; i++)
            assert(move("car", j++, 188, 0));
          assert(move("lever", 0, 0, 150));
          for (let i = 0; i < q.orders[1]; i++)
            assert(move("car", j++, 188, 0));
          break;
        }
        case 97:
          assert(move("tire", 0, q.answer * 88 * sign, 0));
          break;
        case 98:
          q.answer.forEach((i, j) =>
            assert(move("arch", i, 422 + 210 * j, 197)),
          );
          break;
        case 99:
          for (let i = 0; i < q.counts[0]; i++)
            assert(move("wagon", i, 355, 398));
          for (let i = q.answer; i < q.counts[0]; i++)
            assert(move("wagon", i, 355, 104));
          break;
        case 100:
          turn(q.answer);
          break;
        case 101:
          assert(!move("domino", 0, 196, 208));
          q.answer.forEach((j, i) =>
            assert(move("domino", i, 196 + 100 * j, 208)),
          );
          break;
      }
      assert.notDeepEqual(before, capture(d));
      d = restoreTrack(q, JSON.parse(JSON.stringify(d)));
      assert.throws(() =>
        restoreTrack(q, { ...d, variant: (q.variant + 1) % 4 }),
      );
      assert.deepEqual(trackAnswer(q, d), q.answer);
      assert(progress(q, d));
      assert.equal(d.phase, "action");
      assert(!progress(q, d));
      render();
      if (level === 96) {
        assert(move("drive", 1, 0, -148));
        assert(!d.actions);
      }
      if (level === 95) {
        for (const [x, y] of q.spots) assert(move("walk", 0, x, y));
        assert(move("walk", 0, q.spots.at(-1)[0] + 109, q.spots.at(-1)[1]));
      } else {
        const [dx, dy] = [
          [0, -149],
          [sign * 593, 0],
          [0, -168],
          [310, 0],
          [
            [175, 0],
            [0, 175],
            [-175, 0],
            [0, -175],
          ][q.answer],
          [180, 0],
        ][level - 96];
        assert(move(level === 101 ? "cascade" : "drive", 0, dx, dy));
      }
      assert(d.actions);
      assert(progress(q, d));
      assert.equal(d.phase, "done");
      assert.equal(d.attempts, 2);
      render();
    }
    assert.equal(signatures.size, 4);
  });
}
test("泥地车站的语音、本地清单、跨批复玩与重复结算", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const line of trackAudio())
    assert(readFileSync("assets/audio/" + manifest[line]).length > 1000, line);
  const state = initial();
  for (const { id } of levels.filter(l=>l.id<=101)) {
    const run = { id: "first-" + id, level: id };
    finish(state, run);
    assert.equal(finish(state, run), 0);
  }
  assert.equal(state.balance, 409);
  for (let level = 80; level <= 101; level++)
    finish(state, { level, id: "again-" + level });
  assert.equal(state.balance, 417);
});

test("近牌先传递，过宽的间距才断链", async () => {
  const { fallAngles } = await import("../src/track-model.js");
  const close = fallAngles([0, 1, 1.5, 3, 4], 8);
  assert.ok(close[1] > 0 && close[1.5] > 0);
  assert.equal(close[3], 0);
  const far = fallAngles([0, 1, 2.5, 3, 4], 8);
  assert.equal(far[2.5], 0);
  for (const [q] of trackVariants(101)) {
    const positions = [...q.initial, ...q.answer].sort((a, b) => a - b);
    assert.equal(fallAngles(positions, 8)[7], 35);
    assert.deepEqual(Object.values(fallAngles(positions, 0)), Array(8).fill(0));
  }
});
