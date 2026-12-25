import assert from "node:assert/strict";
import test from "node:test";
import {
  adventureQuestionVariants,
  adventureQuestions,
} from "../src/adventure-model.js";
import {
  parcelDraft,
  parcelMove,
  parcelProgress,
  parcelAnswer,
  parcelRelease,
  cargoPoint,
  lightPoint,
} from "../src/trip-model.js";
import { parcelBoard } from "../src/trip-art.js";
import {
  distribution,
  railX,
  engineStart,
  receiverX,
  letterX,
  wheel,
  fog,
} from "../src/delivery-model.js";
import { chapters } from "../src/course.js";
import {
  toyJourney,
  toyScene,
  toyGuide,
  toyInput,
} from "../src/toy-journey.js";

const plain = (x) => JSON.parse(JSON.stringify(x));
function stroke(q, d, role, i, from, to, cancel = false) {
  const [x, y] = from;
  const grip = { role, index: i, ox: x, oy: y, start: { x, y }, moved: true };
  const copy = plain(d);
  const result = parcelMove(q, d, grip, { x: to[0], y: to[1] });
  assert.deepEqual(d, copy, "preview did not edit the saved board");
  if (cancel || !parcelRelease(q, d, result.d, result.g)) return false;
  Object.assign(d, result.d);
  return true;
}
function solve(q, d) {
  if (distribution(q)) {
    const [left, right] = q.answer;
    assert.equal(left + right, q.total);
    assert.ok(left > 0 && right > 0 && q.total <= 6);
    const intended = {
      add: q.a + q.b,
      sub: q.a - q.b,
      hidden: q.a - q.b,
      fill: q.a - q.b,
      diff: q.a - q.b,
      match: q.a,
      double: 2 * q.a,
      share: right,
      more: right + 1,
      less: right - 1,
    };
    assert.equal(left, intended[q.task]);
    if (q.type === "train") {
      assert(
        stroke(
          q,
          d,
          "divider",
          0,
          [railX(q, 0), 394],
          [railX(q, q.total), 394],
        ),
      );
      assert.deepEqual(parcelAnswer(q, d), [q.total, 0]);
      assert(
        stroke(q, d, "wagon", 0, [railX(q, 0.5), 267], [railX(q, left), 267]),
      );
      return;
    }
    if (q.type === "dew") {
      const tap = (role, side) => {
        const x = receiverX(side),
          y = 397;
        const g = {
          role,
          index: side,
          start: { x, y },
          ox: x,
          oy: y,
          moved: false,
        };
        const preview = parcelMove(q, d, g, { x, y });
        if (!parcelRelease(q, d, preview.d, preview.g)) return false;
        Object.assign(d, preview.d);
        return true;
      };
      assert(!tap("backDrop", 0));
      assert(tap("pump", 1));
      assert(tap("backDrop", 1));
      assert(d.places.every((v) => v === -1));
      for (let j = 0; j < q.total; j++) assert(tap("pump", Number(j >= left)));
      assert(!tap("pump", 1));
      return;
    }
    if (q.type === "post") {
      for (let j = 0; j < q.total; j++) {
        const x = letterX(q, j);
        assert(!stroke(q, d, "letter", j, [x, 192], [x + 34, 200]));
        assert(
          stroke(q, d, "letter", j, [x, 192], [x + (j < left ? -74 : 75), 184]),
        );
      }
      assert(stroke(q, d, "letter", 0, [261, 350], [743, 360]));
      assert(stroke(q, d, "letter", 0, [740, 350], [480, 194]));
      assert.equal(d.places[0], -1);
      assert(stroke(q, d, "letter", 0, [letterX(q, 0), 192], [245, 355]));
      return;
    }
    for (let j = 0; j < q.total; j++) {
      const position = cargoPoint(q, d, j);
      assert(stroke(q, d, "cargo", j, position, [j < left ? 264 : 736, 322]));
    }
    const saved = plain(d);
    assert(stroke(q, d, "cargo", 0, cargoPoint(q, d, 0), [471, 182]));
    assert.equal(d.places[0], -1);
    assert(stroke(q, d, "cargo", 0, cargoPoint(q, d, 0), [258, 362]));
    assert.deepEqual(d.places, saved.places);
  } else if (q.type === "chain") {
    const period =
      q.period ?? (q.repeat ? q.sequence.length / 2 : q.sequence.length);
    const expected = q.mirror
      ? [...q.sequence].reverse()
      : Array.from(
          { length: period },
          (_, i) => q.sequence[(q.sequence.length + i) % period],
        );
    assert.deepEqual(q.answer, expected);
    for (const [j, colour] of expected.entries()) {
      assert(
        stroke(
          q,
          d,
          "newLight",
          colour,
          [286 + 214 * colour, 391],
          lightPoint(q, j),
        ),
      );
    }
    const first = lightPoint(q, 0),
      second = lightPoint(q, 1);
    assert.equal(
      stroke(q, d, "light", 0, first, [5, 5]),
      false,
      "invalid drop is not removal",
    );
    if (expected[0] !== expected[1]) {
      assert(stroke(q, d, "light", 0, first, second));
      assert.equal(d.places[0], expected[1]);
      assert(stroke(q, d, "light", 1, second, first));
    }
    assert(stroke(q, d, "light", 0, first, [498, 394]));
    assert.equal(d.places[0], -1);
    assert(
      stroke(
        q,
        d,
        "newLight",
        expected[0],
        [286 + 214 * expected[0], 391],
        first,
      ),
    );
  } else {
    assert.equal(q.type, "bridge");
    const sets = Array.from({ length: 64 }, (_, mask) =>
      q.blocks
        .map((size, i) => (mask & (1 << i) ? i : -1))
        .filter((i) => i >= 0),
    );
    const selected = sets.find(
      (list) =>
        list.length === q.pieces &&
        list.reduce((n, i) => n + q.blocks[i], 0) === q.length,
    );
    assert(selected);
    for (const i of selected) {
      const left =
        66 + q.blocks.slice(0, i).reduce((n, l) => n + 78 * l + 18, 0);
      assert(
        stroke(q, d, "board", i, [left + q.blocks[i] * 39, 385], [520, 226]),
      );
    }
    const spare = q.blocks.findIndex((_, i) => !selected.includes(i));
    assert(!stroke(q, d, "board", spare, [145, 385], [500, 219]));
  }
}
test("four complete draws per extended game, real changes between acts, reversible final scene and no implicit answer", () => {
  const visited = new Set();
  for (let level = 74; level <= 201; level++) {
    for (const qs of adventureQuestionVariants(level)) {
      assert.equal(qs.length, 3);
      const [first, second, q] = qs;
      assert.equal(new Set(qs.map((q) => q.id)).size, 3);
      assert.notEqual(first.variant, second.variant);
      if (level >= 109) assert.notEqual(first.answer, second.answer);
      if (first.rule === 13) {
        const n = first.pattern.length / 2;
        assert.deepEqual(first.pattern.slice(0, n), first.pattern.slice(n));
        for (const item of [first, second]) {
          assert(
            item.gap >= item.pattern.length / 2 &&
              item.gap <= item.pattern.length,
          );
          assert.equal(
            item.answer,
            item.pattern[item.gap % (item.pattern.length / 2)],
          );
        }
      }
      assert.deepEqual(qs, plain(qs));
      assert.notEqual(
        adventureQuestions(level, qs, () => 0)[0].variant,
        first.variant,
      );
      visited.add(q.type);
      const d = parcelDraft(q);
      const board = parcelBoard(q, { title: "试一试" });
      const view = () =>
        assert.doesNotMatch(board.art(q, d), /NaN|undefined|Infinity/);
      view();
      assert.equal(d.attempts, 0);
      assert(parcelProgress(q, d));
      assert.equal(d.attempts, 1);
      assert(!parcelProgress(q, d));
      solve(q, d);
      view();
      assert.deepEqual(parcelAnswer(q, d), q.answer);
      assert.equal(d.attempts, 1);
      assert.equal(d.phase, "math");
      assert(parcelProgress(q, d));
      assert.equal(d.phase, "action");
      view();
      assert(!parcelProgress(q, d));
      if (q.type === "bridge") {
        assert(stroke(q, d, "car", 0, [107, 149], [889, 115]));
        assert(d.returning && !d.actions);
        assert(stroke(q, d, "car", 0, [893, 149], [109, 156]));
      } else if (q.type === "train") {
        for (const i of [1, 0]) {
          const x = engineStart(d, i);
          assert(stroke(q, d, "engine", i, [x, 286], [i ? 920 : 80, 270]));
          if (i) assert(!d.actions);
          view();
        }
      } else if (q.type === "dew") {
        assert(stroke(q, d, "mist", 0, fog[0], fog[1]));
        assert(!d.actions);
        for (const [x, y] of fog)
          stroke(q, d, "mist", 0, [x - 17, y], [x + 33, y]);
      } else if (q.type === "post") {
        const { x, y, radius: r } = wheel;
        for (let j = 0; j < 6; j++) {
          const above = j % 2 === 1;
          assert(
            stroke(q, d, "wheel", 0, [x + r, y], [x, y + (above ? -r : r)]),
          );
          if (j < 5) assert(!d.actions);
        }
      } else {
        for (const i of [1, 0]) {
          const y = q.type === "boats" ? 402 : 350;
          assert(stroke(q, d, "sail", i, [260, y], [271, y - 124]));
          assert(!d.actions);
          view();
          assert(stroke(q, d, "sail", i, [260, y - 124], [259, y - 214]));
          if (i) assert(!d.actions);
        }
      }
      assert.equal(d.actions, 1);
      assert(parcelProgress(q, d));
      assert.equal(d.phase, "done");
      view();
      assert(!parcelProgress(q, d));
      assert.equal(d.attempts, 2);
    }
  }
  assert.deepEqual(
    visited,
    new Set(["boats", "bridge", "chain", "post", "dew", "train"]),
  );
});
test("distribution endings vary inside each chapter and old boat drafts still work", () => {
  for (const unit of chapters) {
    const names = unit.practice
      .filter((p) => p.id >= 74)
      .map((p) => adventureQuestionVariants(p.id)[0][2])
      .filter(distribution)
      .map((q) => q.type);
    assert.equal(new Set(names).size, names.length);
  }
  for (const id of [110, 111, 115]) {
    const old = { ...adventureQuestionVariants(id)[0][2], type: "boats" };
    const d = parcelDraft(old);
    solve(old, d);
    assert(parcelProgress(old, d));
    assert.match(parcelBoard(old, {}).art(old, d), /data-yard="sail"/);
  }
});
test("edge grabs place lamps in the intended socket and let either the gift or the finger land in the boat", () => {
  for (const [, , q] of adventureQuestionVariants(151)) {
    for (const offset of [-68, -59, 57, 66]) {
      for (let slot = 0; slot < q.answer.length; slot++) {
        const [x, y] = lightPoint(q, slot);
        const d = parcelDraft(q);
        const g = {
          role: "newLight",
          index: 0,
          start: { x: 286 + offset, y: 391 },
          ox: 286,
          oy: 391,
          moved: true,
        };
        for (const px of [x, x + offset]) {
          const preview = parcelMove(q, d, g, { x: px, y });
          assert.equal(preview.g.slot, slot);
          assert.equal(preview.d.places[slot], 0);
          assert.equal(preview.d.places.filter((n) => n !== -1).length, 1);
          assert(parcelRelease(q, d, preview.d, preview.g));
          assert.equal(d.operations, 0);
        }
      }
    }
  }
  const q = adventureQuestionVariants(109)[0][2],
    d = parcelDraft(q);
  const [ox, oy] = cargoPoint(q, d, 0);
  for (const side of [0, 1]) {
    const x = 264 + side * 472;
    for (const offset of [-38, 38]) {
      const g = {
        role: "cargo",
        index: 0,
        start: { x: ox, y: oy + offset },
        ox,
        oy,
        moved: true,
      };
      const result = parcelMove(q, d, g, { x, y: offset === 38 ? 276 : 258 });
      assert.equal(result.d.places[0], side);
      assert(parcelRelease(q, d, result.d, result.g));
      assert.equal(d.places[0], -1);
    }
  }
});
test("a child's quick sweep, reverse, cancel and failed release remain play", () => {
  for (const flavor of [0, 1, 2, 3, 4, 6, 8]) {
    for (let seed = 0; seed < 12; seed++) {
      const t = toyJourney(flavor, seed, 1 + (seed % 6));
      const before = plain(t);
      assert.doesNotMatch(toyScene(t) + toyGuide(t), /NaN|undefined|Infinity/);
      const g = {
        role: "outing-fly",
        start: { x: 116, y: 323 },
        last: { x: 116, y: 323 },
        moved: true,
      };
      const scratch = plain(t);
      toyInput(t, scratch, g, { x: 802, y: 134 });
      assert.deepEqual(t, before);
      assert(!t.hit);
    }
  }
});
