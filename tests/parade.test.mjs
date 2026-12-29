import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  newAdventure,
  adventureQuestionVariants,
} from "../src/adventure-model.js";
import { course, chapters, paradeKind } from "../src/course.js";
import { displayLevel } from "../src/level-order.js";
import { paradeCover } from "../src/parade-cover.js";
import {
  fortSolids,
  fortTouch,
  fork,
  stretch,
  flightFor,
} from "../src/fort-physics.js";
import { initial, finish, validBackup } from "../src/model.js";
import {
  answerGarden,
  currentGardenQuestion,
  gardenState,
  nextGardenQuestion,
  resolveGardenThrow,
  failGarden,
  newGardenState,
} from "../src/garden-challenge-model.js";
import {
  formation,
  lanes,
  newParade,
  remaining,
  origin,
  byLauncher,
  targetAt,
  pathPoint,
  seedFor,
  instructions,
  paradeLines,
  shortRules,
  groupSize,
  followThrough,
} from "../src/parade-model.js";

const future = chapters.slice(7).map((c) => c.gate);
const themes = ["march", "fort", "fleet", "sky"];
function start(level, v = 0) {
  return {
    level,
    id: "guard-" + level,
    questions: adventureQuestionVariants(level)[v],
    adventure: newAdventure(level),
    step: 0,
    settled: false,
  };
}
const correct = (r) => answerGarden(r, currentGardenQuestion(r).answer);
const wrong = (r) => {
  const q = currentGardenQuestion(r);
  return answerGarden(
    r,
    q.options.find((n) => n !== q.answer),
  );
};

test("only the 43 later gold cards change, including the artwork and no practice IDs", () => {
  const count = { march: 0, fort: 0, fleet: 0, sky: 0 };
  for (const [level, c] of course) {
    const expected =
      c.gate && c.number > 35 ? themes[(c.chapter - 8) % 4] : null;
    assert.equal(paradeKind(level), expected);
    assert.equal(
      newAdventure(level).garden?.parade?.kind,
      expected || undefined,
    );
    if (expected) {
      assert.equal(displayLevel(level), c.chapter * 5);
      count[expected]++;
      assert.match(
        paradeCover(level),
        new RegExp(`data-parade-cover="${expected}"`),
      );
      assert(
        !paradeCover(level, newGardenState()).includes("data-parade-cover"),
      );
    }
  }
  assert.deepEqual(count, { march: 11, fort: 11, fleet: 11, sky: 10 });
  assert.deepEqual(newAdventure(63).garden, newGardenState());
});

test("each new cue has a packaged local voice", () => {
  const manifest = JSON.parse(
    readFileSync(
      new URL("../assets/audio/manifest.json", import.meta.url),
      "utf8",
    ),
  );
  for (const group of [instructions, paradeLines, shortRules]) {
    for (const line of Object.values(group)) {
      assert(manifest[line], line);
      assert(
        readFileSync(
          new URL("../assets/audio/" + manifest[line], import.meta.url),
        ).length > 1400,
      );
    }
  }
});

test("each lane only travels left, keeps its row and stays on screen for any question deck", () => {
  for (const id of future.filter((i) => paradeKind(i) === "march")) {
    for (const q of adventureQuestionVariants(id)) {
      const p = newParade("march"),
        seed = seedFor({ level: id, questions: q });
      for (const wave of [0, 1]) {
        p.wave = wave;
        let prev;
        for (let k = 0; k <= 180; k++) {
          p.time = k / 10;
          const slots = formation(p, seed);
          for (const s of slots) {
            assert.equal(s.y, lanes[s.i]);
            assert(s.x >= 354 && s.x + 132 * (s.count - 1) <= 944);
            assert(!prev || s.x <= prev[s.i].x);
            assert(wave ? s.count > 1 : s.count === 1);
            for (let j = 0; j < s.count; j++)
              assert.equal(
                targetAt("march", slots, { x: s.x + j * 132, y: s.y })?.i,
                s.i,
              );
          }
          if (wave) assert(slots.some((s) => s.count === 3));
          prev = slots;
        }
        assert(prev.every((a) => a.arrived));
      }
    }
  }
});

test("direct targeting uses one target at all speeds, including balloon tops and lane gaps", () => {
  for (const kind of themes.filter((k) => k !== "fort")) {
    const p = newParade(kind);
    for (let seed = 0; seed < 12; seed++)
      for (let wave = 0; wave < 6 / groupSize(p); wave++)
        for (let time = 0; time < 19; time += 0.25) {
          Object.assign(p, { time, wave });
          const slots = formation(p, seed);
          assert(byLauncher(kind, origin[kind]));
          assert.equal(targetAt(kind, slots, origin[kind], true), null);
          for (const s of slots) {
            assert.equal(targetAt(kind, slots, s), s);
            for (const [dx, dy] of [
              [-21, -18],
              [28, 20],
              [20, -25],
              [-21, 21],
            ]) {
              const q = { x: s.x + dx, y: s.y + dy };
              assert.equal(
                targetAt(kind, slots, q),
                s,
                JSON.stringify([q, s, kind]),
              );
              assert.equal(targetAt(kind, slots, q, true), s);
            }
            if (kind === "sky") {
              assert.equal(targetAt(kind, slots, { x: s.x, y: s.y - 138 }), s);
              assert(s.y - 150 > 85);
            }
            const hit = pathPoint(kind, s, 1);
            assert(Math.hypot(hit.x - s.x, hit.y - s.y) < 0.001);
            const clear = slots.map((a) => ({ ...a, gone: a === s }));
            assert.equal(targetAt(kind, clear, s), null);
          }
        }
  }
  const slots = formation(newParade("march"), 0);
  for (const y of [10, 93, 238, 381, 532])
    assert.equal(targetAt("march", slots, { x: 512, y }), null);
});

test("wrong answers, cancellations, and mode switches share one marked target per success, 344 replayable decks", () => {
  let decks = 0;
  for (const level of future) {
    const variants = adventureQuestionVariants(level);
    for (const [v] of variants.entries()) {
      let r = start(level, v);
      const s0 = gardenState(r);
      const first = structuredClone(s0.parade);
      assert.equal(wrong(r).correct, false);
      assert.equal(correct(r), null);
      assert.equal(s0.lives, 3);
      assert.deepEqual(first, s0.parade);
      assert(nextGardenQuestion(r));
      for (let h = 0; h < 6; h++) {
        const s = gardenState(r),
          p = s.parade,
          n = groupSize(p);
        assert.equal(p.wave, Math.floor(h / n));
        assert.equal(p.cleared.length, h % n);
        assert.equal(s.hits, h);
        assert.equal(resolveGardenThrow(r, true, 0), false);
        s.slingOnly = h % 2 === 1;
        if (h === 2) {
          s.slingOnly = true;
          assert(correct(r).correct);
          assert(resolveGardenThrow(r, false));
          assert(nextGardenQuestion(r));
          assert.equal(s.hits, h);
          s.slingOnly = false;
        }
        assert(correct(r).correct);
        const slot = remaining(p).at(-1);
        const before = structuredClone(s);
        assert.equal(resolveGardenThrow(r, true, 7), false);
        assert.deepEqual(s, before);
        assert(resolveGardenThrow(r, true, s.slingOnly ? undefined : slot));
        assert(!resolveGardenThrow(r, true));
        assert.equal(s.hits, h + 1);
        r = JSON.parse(JSON.stringify(r));
        assert(nextGardenQuestion(r));
        assert(!nextGardenQuestion(r));
      }
      assert.equal(gardenState(r).phase, "won");
      const state = initial();
      state.active = r.id;
      state.runs[r.id] = r;
      assert.equal(finish(state, r), 4);
      assert.equal(finish(state, r), 0);
      assert.equal(state.ledger.filter((x) => x.id === r.id).length, 1);
      assert(validBackup(state));
      decks++;
    }
  }
  assert.equal(decks, 344);
});

test("a lower hit drops the intact upper storey to its new physical position", () => {
  const r = start(209),
    s = gardenState(r),
    seed = seedFor(r);
  correct(r);
  assert(resolveGardenThrow(r, true, 1));
  const during = formation(s.parade, seed, true);
  assert(!during[0].fallen);
  nextGardenQuestion(r);
  correct(r);
  const after = formation(s.parade, seed);
  assert(after[0].fallen && after[1].gone);
  assert.equal(targetAt("fort", after, during[0]), null);
  assert.equal(targetAt("fort", after, after[0]), null);
  assert.equal(fortTouch(after, after[0]), 0);
  assert.equal(fortTouch(after, during[0]), undefined);
  const shot = flightFor(stretch(fork, { x: 114, y: 342 }), fortSolids(after));
  assert.equal(shot.impact.slot, 0);
  assert(!resolveGardenThrow(r, true, 1));
  assert.equal(s.phase, "loaded");
  assert(resolveGardenThrow(r, true, 0));
  assert(nextGardenQuestion(r));
  assert.deepEqual(s.parade.cleared, []);
  assert.equal(s.parade.wave, 1);
});

test("the unhit lanes keep moving once during the explosion, even on repeat resumes", () => {
  const r = start(208),
    s = gardenState(r),
    p = s.parade;
  p.time = 1.5;
  correct(r);
  resolveGardenThrow(r, true, 0);
  followThrough(p, 0.67);
  assert.equal(p.time, 2.17);
  const restored = structuredClone(p);
  followThrough(restored, 0.41);
  assert.equal(restored.time, 2.17);
  for (let n = 0; n < 3; n++) followThrough(restored, 1.97);
  assert.equal(restored.time, 2.74);
  nextGardenQuestion(r);
  const t = p.time;
  followThrough(p, 97);
  assert.equal(p.time, t);
});

test("old later chapters do not grow a new scene on resume, and four wrong answers still fail without a payout", () => {
  for (const level of future) {
    const old = start(level);
    delete old.adventure.garden.parade;
    assert(correct(old).correct);
    assert(resolveGardenThrow(old, true));
    assert(nextGardenQuestion(old));
    assert.equal(gardenState(old).parade, undefined);
    const r = start(level);
    for (let i = 0; i < 4; i++) {
      assert(!wrong(r).correct);
      assert(nextGardenQuestion(r));
    }
    assert(failGarden(r));
    assert(!failGarden(r));
    assert.equal(r.reward, 0);
    assert.equal(r.seed, undefined);
  }
});
