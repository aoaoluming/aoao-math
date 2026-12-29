import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { course, paradeKind } from "../src/course.js";
import {
  newAdventure,
  adventureQuestionVariants,
} from "../src/adventure-model.js";
import {
  gardenState,
  answerGarden,
  currentGardenQuestion,
  resolveGardenThrow,
  nextGardenQuestion,
} from "../src/garden-challenge-model.js";
import {
  formation,
  seedFor,
  paradeInstruction,
  fortReminders,
  shortRules,
  targetAt,
} from "../src/parade-model.js";
import {
  fork,
  stretch,
  birdAt,
  returnTime,
  fortSolids,
  fortTimbers,
  onBird,
  ground,
  flightFor,
  dottedPath,
  fortTouch,
} from "../src/fort-physics.js";
import { fortArt } from "../src/fort-art.js";
import { voicePlan } from "../src/voice-plan.js";

const targets = [...course.keys()].filter((id) => paradeKind(id) === "fort");
const manifest = JSON.parse(
  readFileSync(
    new URL("../assets/audio/manifest.json", import.meta.url),
    "utf8",
  ),
);
const close = (a, b, tolerance = 0.0001) =>
  assert(Math.abs(a - b) <= tolerance, `${a} vs ${b}`);
const pull = (dx, dy) => stretch(fork, { x: fork.x - dx, y: fork.y + dy });
const base = (wave = 0, cleared = []) => ({
  kind: "fort",
  wave,
  cleared,
  time: 0,
});
const aim = (slots, x, y) => flightFor(pull(x, y), fortSolids(slots));
test("the finger offset is preserved; forward and slack pulls cannot launch", () => {
  assert(onBird({ x: fork.x + 56, y: fork.y + 17 }));
  assert(!onBird({ x: fork.x + 74, y: fork.y }));
  for (const [x, y] of [
    [0, 0],
    [34, 14],
    [-44, 7],
    [0, 39],
  ]) {
    const origin = { x: fork.x + x, y: fork.y + y };
    const dragged = stretch(origin, { x: origin.x - 83, y: origin.y + 47 });
    assert.deepEqual(dragged, pull(83, 47));
    assert.equal(dragged.x, fork.x - 83);
    assert.equal(dragged.y, fork.y + 47);
  }
  for (const dx of [-570, -18, 0, 2, 19, 21])
    for (const dy of [-80, 0, 4, 89]) {
      assert.equal(flightFor(pull(dx, dy), []), null);
    }
  for (const dx of [-160, -2, 0, 2, 80, 200, 500]) {
    for (let dy = -130; dy < 160; dy++) {
      const a = pull(dx, dy),
        b = pull(dx + 1, dy),
        c = pull(dx, dy + 1);
      assert(Math.hypot(a.x - b.x, a.y - b.y) < 1.01);
      assert(Math.hypot(a.x - c.x, a.y - c.y) < 1.01);
      assert(a.x >= 85 && a.y <= 415);
    }
  }
});

test("the bird starts in the pouch, crosses the fork continuously and follows one ballistic arc", () => {
  const solids = fortSolids(formation(base(), 0));
  for (const [x, y] of [
    [130, 20],
    [94, 74],
    [138, 90],
    [35, 80],
    [144, -38],
  ]) {
    const release = pull(x, y),
      shot = flightFor(release, solids);
    const a = birdAt(release, 0),
      b = birdAt(release, returnTime);
    close(a.x, release.x);
    close(a.y, release.y);
    close(b.x, fork.x);
    close(b.y, fork.y);
    const h = 0.0001,
      c = birdAt(release, returnTime - h),
      d = birdAt(release, returnTime + h);
    close((b.x - c.x) / h, (d.x - b.x) / h, 0.08);
    close((b.y - c.y) / h, (d.y - b.y) / h, 0.08);
    const paths = dottedPath(shot);
    for (const p of paths) {
      const t =
        returnTime + ((p.x - fork.x) / (x * 6.5)) * (x / (fork.x - release.x));
      assert(t <= shot.duration + 0.00001);
      close(birdAt(release, t).y, p.y);
    }
    assert.deepEqual(birdAt(release, shot.duration), shot.stop);
  }
});

test("slightly different grips change the impact within the same piece and blank air does not score", () => {
  const slots = formation(base(), 0);
  assert.equal(fortTouch(slots, slots[1]), 1);
  assert.equal(targetAt("fort", slots, slots[1]), null);
  assert.equal(aim(slots, 32, -8).impact.type, "grass");
  const a = aim(slots, 125, -32),
    b = aim(slots, 125, -17);
  assert.equal(a.impact.slot, b.impact.slot);
  assert(Math.hypot(a.impact.x - b.impact.x, a.impact.y - b.impact.y) > 10);
  const empty = flightFor(pull(139, 95), []);
  assert.equal(empty.impact.type, "out");
  const floor = flightFor(pull(28, 20), []);
  assert.equal(floor.impact.y, ground);
  assert.equal(floor.impact.slot, undefined);
});

test("all eleven chapters and eight decks support either order through all three collapses", () => {
  assert.equal(targets.length, 11);
  for (const level of targets)
    for (const questions of adventureQuestionVariants(level))
      for (const first of [0, 1]) {
        const r = {
          id: "sling",
          questions,
          level,
          adventure: newAdventure(level),
        };
        const p = gardenState(r).parade;
        const seed = seedFor(r);
        for (let wave = 0; wave < 3; wave++) {
          const rows = formation(p, seed);
          for (const slot of rows) {
            const wood = fortTimbers(slot);
            assert.equal(
              (fortArt(slot).match(/data-timber=/g) || []).length,
              wood.length,
            );
            assert(
              wood.every(
                (b) =>
                  b.y + slot.y >= 125 &&
                  b.x + slot.x > 400 &&
                  b.x + b.w + slot.x < 970,
              ),
            );
          }
          const deck = fortTimbers(rows[0])[0],
            post = fortTimbers(rows[1]).filter((b) => b.type === "post")[0];
          const topOfBase =
            rows[1].y + Math.min(...fortTimbers(rows[1]).map((b) => b.y));
          close(deck.y + deck.h + rows[0].y, topOfBase);
          assert(post);
          for (let i = 0; i < 2; i++) {
            assert(answerGarden(r, currentGardenQuestion(r).answer).correct);
            const slots = formation(p, seed);
            const shot =
              i === 1
                ? aim(slots, 130, 22)
                : first === 0
                  ? aim(slots, 120, 84)
                  : wave === 0
                    ? aim(slots, 121, -21)
                    : aim(slots, 130, 4);
            assert.equal(
              shot.impact.slot,
              i === 0 ? first : 1 - first,
              JSON.stringify({ level, seed, first, wave, i, shot }),
            );
            assert(resolveGardenThrow(r, true, shot.impact.slot, shot.impact));
            assert.equal(p.contact.x, shot.impact.x);
            assert.equal(p.contact.y, shot.impact.y);
            assert(!resolveGardenThrow(r, true, shot.impact.slot, shot.impact));
            assert(nextGardenQuestion(r));
            if (!i && first === 1) assert(formation(p, seed)[0].fallen);
          }
        }
        assert.equal(gardenState(r).hits, 6);
        assert.equal(gardenState(r).phase, "won");
      }
});

// Check the impact against independent signed distances, with finer time
// samples than the game. Includes the beak as well as the main body.
function gap(p, solids) {
  const a = (p.angle * Math.PI) / 180;
  let distance = Infinity;
  for (const [x, y, r] of [
    [p.x, p.y, 26],
    [p.x + 32 * Math.cos(a), p.y + 32 * Math.sin(a), 5],
  ]) {
    distance = Math.min(distance, ground - y - r);
    for (const b of solids) {
      const dx = b.w
        ? Math.max(b.left + b.r - x, 0, x - b.left - b.w + b.r)
        : b.x - x;
      const dy = b.h
        ? Math.max(b.top + b.r - y, 0, y - b.top - b.h + b.r)
        : b.y - y;
      distance = Math.min(distance, Math.hypot(dx, dy) - b.r - r);
    }
  }
  return distance;
}
test("first contact is on visible geometry, with no path passing through a nearer beam", () => {
  const kinds = new Set();
  for (let wave = 0; wave < 3; wave++)
    for (const cleared of [[], [1], [0]]) {
      const solids = fortSolids(formation(base(wave, cleared), wave + 1));
      for (let dx = 27; dx < 166; dx += 19)
        for (let dy = -50; dy <= 110; dy += 19) {
          const launch = pull(dx, dy),
            plan = flightFor(launch, solids);
          kinds.add(plan.impact.type);
          assert(plan.duration >= returnTime && plan.duration < 2);
          if (plan.impact.type !== "out")
            close(gap(plan.stop, solids), 0, 0.001);
          for (let t = returnTime; t < plan.duration - 0.0002; t += 1 / 520) {
            const p = birdAt(launch, t);
            assert(p.y > 123);
            assert(
              gap(p, solids) > -0.001,
              JSON.stringify({ wave, cleared, dx, dy, t, p }),
            );
          }
        }
    }
  for (const kind of [
    "eaves",
    "beam",
    "crate",
    "post",
    "wolf",
    "grass",
    "tile",
  ])
    assert(kinds.has(kind), kind);
});

test("all current prompts, gestures and hints have complete local takes in the original audio format", () => {
  const phrases = new Set([
    paradeInstruction(base()),
    paradeInstruction(base(0, [0])),
    shortRules.fort,
    ...fortReminders,
  ]);
  for (const id of course.keys())
    for (const q of adventureQuestionVariants(id).flat()) {
      for (const key of ["prompt", "gesture", "hint"])
        if (typeof q[key] === "string" && q[key]) phrases.add(q[key]);
    }
  for (const phrase of phrases) {
    assert(manifest[phrase], phrase);
    assert.deepEqual(voicePlan(phrase, manifest), [manifest[phrase]]);
  }
  for (const file of new Set(Object.values(manifest))) {
    const bytes = readFileSync(
      new URL("../assets/audio/" + file, import.meta.url),
    );
    assert.equal(bytes.subarray(0, 4).toString("hex"), "fff364c4", file);
    assert(bytes.length > 1400);
  }
});
