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
  grip,
  fortSolids,
  fortTimbers,
  onBird,
  valley,
  flightFor,
  fortTouch,
} from "../src/fort-physics.js";
import { panorama, project, unproject, chase } from "../src/fort-camera.js";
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
const pull = (dx, dy, wave = 0) =>
  stretch(grip, { x: grip.x - dx, y: grip.y + dy }, wave);
const base = (wave = 0, cleared = []) => ({
  kind: "fort",
  wave,
  cleared,
  time: 0,
});
const aim = (slots, x, y) =>
  flightFor(pull(x, y, slots[0].wave), fortSolids(slots));
const shots = [
  { high: [100, 52], low: [108, 8], last: [116, 24] },
  { high: [120, 72], low: [136, 36], last: [124, 52] },
  { high: [116, 96], low: [120, 72], last: [120, 88] },
];
test("the bird gets smaller while the grab radius and physical finger travel stay constant", () => {
  assert(onBird({ x: grip.x + 56, y: grip.y + 17 }));
  assert(!onBird({ x: grip.x + 74, y: grip.y }));
  for (let wave = 0; wave < 3; wave++) {
    const slot = formation(base(wave), 3)[1];
    const view = panorama(slot);
    assert.deepEqual(project(view, fork), grip);
    for (const [x, y] of [
      [0, 0],
      [34, 14],
      [-44, 7],
      [0, 39],
    ]) {
      const origin = { x: grip.x + x, y: grip.y + y };
      const dragged = stretch(
        origin,
        { x: origin.x - 83, y: origin.y + 47 },
        wave,
      );
      assert.deepEqual(dragged, pull(83, 47, wave));
      const pt = project(view, dragged);
      close(pt.x, grip.x - 83);
      close(pt.y, grip.y + 47);
      close(unproject(view, pt).x, dragged.x);
      close(unproject(view, pt).y, dragged.y);
    }
    for (const dx of [-570, -18, 0, 2, 19, 21])
      for (const dy of [-80, 0, 4, 89])
        assert.equal(flightFor(pull(dx, dy, wave), []), null);
    for (const dx of [-160, -2, 0, 2, 80, 200, 500])
      for (let dy = -130; dy < 160; dy++) {
        const a = project(view, pull(dx, dy, wave)),
          b = project(view, pull(dx + 1, dy, wave)),
          c = project(view, pull(dx, dy + 1, wave));
        assert(Math.hypot(a.x - b.x, a.y - b.y) < 1.01);
        assert(Math.hypot(a.x - c.x, a.y - c.y) < 1.01);
        assert(a.x >= 45 && a.y <= 418);
      }
  }
});

test("a wider view never grants more speed, the player must estimate range", () => {
  const results = [];
  for (let wave = 0; wave < 3; wave++) {
    const slots = formation(base(wave), 0);
    const view = panorama(slots[1]);
    const front = project(view, {
      x: slots[1].x - slots[1].half - 17,
      y: slots[1].base,
    });
    const width = (2 * slots[1].half + 34) * view.k;
    const terminal = aim(slots, 95, 57);
    results.push({
      gap: front.x - grip.x,
      y: front.y,
      width,
      hit: terminal.impact.slot,
    });
    for (const [x, y] of [
      [130, 20],
      [94, 74],
      [138, 90],
      [35, 80],
      [144, -38],
    ]) {
      const release = pull(x, y, wave);
      const { returnTime } = release;
      const a = birdAt(release, 0),
        b = birdAt(release, returnTime);
      close(a.x, release.x);
      close(a.y, release.y);
      close(b.x, fork.x);
      close(b.y, fork.y);
      const h = 0.0001,
        c = birdAt(release, returnTime - h),
        d = birdAt(release, returnTime + h);
      close((b.x - c.x) / h, (d.x - b.x) / h, 0.1);
      close((b.y - c.y) / h, (d.y - b.y) / h, 0.1);
      const ref = pull(x, y, 0);
      const other = birdAt(ref, ref.returnTime + 0.34);
      const actual = birdAt(release, returnTime + 0.34);
      close(actual.x, other.x);
      close(actual.y, other.y);
    }
  }
  assert.deepEqual(
    results.map((e) => e.hit),
    [0, 1, undefined],
  );
  assert(results[0].gap > 350 && results[2].gap > 575);
  for (let n = 1; n < 3; n++) {
    assert(results[n].gap > results[n - 1].gap + 75);
    assert(results[n].width < results[n - 1].width - 20);
    assert(results[n].y < results[n - 1].y - 35);
  }
});

test("the three physical landing areas read short, grass and beyond the intact castle", () => {
  const slots = formation(base(), 0);
  assert.equal(fortTouch(slots, slots[1]), 1);
  assert.equal(targetAt("fort", slots, slots[1]), null);
  const { left, right, water } = valley(slots[1]);
  const wet = aim(slots, 37, 28).impact,
    near = aim(slots, 62, 18).impact,
    far = aim(slots, 125, 80).impact;
  for (const p of [wet, near, far]) assert.equal(p.slot, undefined);
  assert.equal(wet.type, "water");
  close(wet.y, water);
  assert(wet.x > left && wet.x < right);
  assert.equal(near.type, "grass");
  assert(near.x > right && near.x < slots[1].x - slots[1].half);
  assert.equal(far.type, "grass");
  assert(far.x > slots[1].x + slots[1].half);
  // Two strikes on the vertical side of the crate, away from its corner.
  const a = aim(slots, 108, 2),
    b = aim(slots, 108, 5);
  assert.equal(a.impact.type, "crate");
  assert.equal(b.impact.type, "crate");
  assert.equal(a.impact.slot, b.impact.slot);
  assert(Math.hypot(a.impact.x - b.impact.x, a.impact.y - b.impact.y) > 12);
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
        const p = gardenState(r).parade,
          seed = seedFor(r);
        for (let wave = 0; wave < 3; wave++) {
          const rows = formation(p, seed);
          for (const slot of rows) {
            const wood = fortTimbers(slot),
              view = panorama(slot);
            assert.equal(
              (fortArt(slot).match(/data-timber=/g) || []).length,
              wood.length,
            );
            for (const b of wood) {
              const screen = project(view, {
                x: slot.x + b.x,
                y: slot.y + b.y,
              });
              assert(
                screen.x > 550 &&
                  screen.x + b.w * view.k < 965 &&
                  screen.y > 165 &&
                  screen.y + b.h * view.k < 465,
              );
            }
          }
          const deck = fortTimbers(rows[0])[0],
            foot = fortTimbers(rows[1]);
          const posts = foot.filter((b) => b.type === "post");
          assert(posts.some((b) => b.x < 0) && posts.some((b) => b.x > 0));
          close(
            deck.y + deck.h + rows[0].y,
            rows[1].y + Math.min(...foot.map((b) => b.y)),
          );
          for (let i = 0; i < 2; i++) {
            assert(answerGarden(r, currentGardenQuestion(r).answer).correct);
            const slots = formation(p, seed),
              test = shots[wave];
            const shot = aim(
              slots,
              ...(i ? test.last : first ? test.low : test.high),
            );
            const contact = { ...shot.impact, stop: shot.stop };
            assert.equal(
              contact.slot,
              i === 0 ? first : 1 - first,
              JSON.stringify({ wave, i, seed, level, contact }),
            );
            assert(resolveGardenThrow(r, true, contact.slot, contact));
            const copy = JSON.parse(JSON.stringify(p));
            assert(copy.contact.range);
            assert.equal(copy.contact.x, contact.x);
            assert.equal(copy.contact.y, contact.y);
            assert.deepEqual(
              chase(slots[1], copy.contact.stop),
              chase(slots[1], shot.stop),
            );
            assert(!resolveGardenThrow(r, true, contact.slot, contact));
            assert(nextGardenQuestion(r));
            if (!i && first === 1) assert(formation(p, seed)[0].fallen);
          }
        }
        assert.equal(gardenState(r).hits, 6);
        assert.equal(gardenState(r).phase, "won");
      }
});
// Independent distance check against rounded rectangles, circles and the
// piecewise-linear banks, sampled at a finer cadence than any display.
function gap(p, solids) {
  const a = (p.angle * Math.PI) / 180;
  let distance = Infinity;
  for (const [x, y, r] of [
    [p.x, p.y, 26],
    [p.x + 32 * Math.cos(a), p.y + 32 * Math.sin(a), 5],
  ]) {
    for (const b of solids) {
      if (b.length2) {
        const ux = x - b.x,
          uy = y - b.y,
          m = ux * b.vx + uy * b.vy;
        const d =
          m < 0
            ? Math.hypot(ux, uy)
            : m > b.length2
              ? Math.hypot(ux - b.vx, uy - b.vy)
              : Math.abs(ux * b.vy - uy * b.vx) / Math.sqrt(b.length2);
        distance = Math.min(distance, d - r);
      } else {
        const dx = b.w
          ? Math.max(b.left + b.r - x, 0, x - b.left - b.w + b.r)
          : b.x - x;
        const dy = b.h
          ? Math.max(b.top + b.r - y, 0, y - b.top - b.h + b.r)
          : b.y - y;
        distance = Math.min(distance, Math.hypot(dx, dy) - b.r - r);
      }
    }
  }
  return distance;
}

test("the camera follows only after release, retains the bird and never goes past the first collision", () => {
  const kinds = new Set();
  for (let wave = 0; wave < 3; wave++)
    for (const cleared of [[], [1], [0]]) {
      const slots = formation(base(wave, cleared), wave + 1),
        s = slots[1],
        solids = fortSolids(slots);
      for (let dx = 22; dx < 176; dx += 17)
        for (let dy = -102; dy <= 113; dy += 17) {
          const launch = pull(dx, dy, wave),
            plan = flightFor(launch, solids);
          if (!launch.ready) {
            assert.equal(plan, null);
            continue;
          }
          kinds.add(plan.impact.type);
          assert(plan.duration > launch.returnTime && plan.duration < 2.5);
          close(gap(plan.stop, solids), 0, 0.0001);
          assert.deepEqual(chase(s, birdAt(launch, 0)), panorama(s));
          let prev = grip.x;
          for (let t = launch.returnTime; t < plan.duration; t += 1 / 520) {
            const p = birdAt(launch, t),
              view = chase(s, p),
              screen = project(view, p);
            assert(
              screen.x >= prev - 0.0001 &&
                screen.x <= 860 &&
                screen.y >= 125 &&
                screen.y <= 464,
            );
            prev = screen.x;
            assert(
              gap(p, solids) > -0.0001,
              JSON.stringify({ wave, dx, dy, t, p }),
            );
          }
          const spot = project(chase(s, plan.stop), plan.impact);
          assert(spot.y >= 90 && spot.y < 510 && spot.x < 940);
        }
    }
  for (const kind of [
    "beam",
    "eaves",
    "crate",
    "post",
    "wolf",
    "grass",
    "water",
    "tile",
  ])
    assert(kinds.has(kind), kind);
});

test("a hard high shot can go long in every terrain with the whole castle and landing still visible", () => {
  for (let seed = 0; seed < 22; seed++)
    for (let wave = 0; wave < 3; wave++) {
      const slots = formation(base(wave), seed);
      const shot = aim(slots, 130, 110);
      assert.equal(
        shot.impact.type,
        "grass",
        JSON.stringify({ wave, seed, impact: shot.impact }),
      );
      assert(shot.impact.x > slots[1].yard + 175);
      const view = chase(slots[1], shot.stop);
      const landing = project(view, shot.impact);
      assert(landing.x < 915 && landing.y < 505);
      for (const s of slots)
        for (const b of fortTimbers(s)) {
          const start = project(view, { x: s.x + b.x, y: s.y + b.y });
          const end = project(view, { x: s.x + b.x + b.w, y: s.y + b.y + b.h });
          assert(
            start.x > 65 &&
              start.y > 100 &&
              end.x < landing.x - 80 &&
              end.y < 500,
          );
        }
    }
});

test("a graze entirely between two previous sample times is not lost", () => {
  const launch = pull(37, 28),
    t = launch.returnTime + 69.5 / 360;
  const mid = birdAt(launch, t);
  const obstacle = {
    x: mid.x,
    y: mid.y - 35.999,
    r: 10,
    type: "graze",
    slot: 0,
  };
  for (const u of [t - 0.5 / 360, t + 0.5 / 360])
    assert(gap(birdAt(launch, u), [obstacle]) > 0);
  const hit = flightFor(launch, [
    ...fortSolids(formation(base(), 7)),
    obstacle,
  ]);
  assert.equal(hit.impact.type, "graze");
  assert(hit.duration < t && hit.duration > t - 0.5 / 360);
  close(gap(hit.stop, [obstacle]), 0, 0.0001);
});

test("the three stages require different releases even after the top is gone", () => {
  for (let seed = 0; seed < 22; seed++) {
    for (let w = 0; w < 2; w++) {
      const low = shots[w].last;
      assert.equal(aim(formation(base(w, [0]), seed), ...low).impact.slot, 1);
      assert.equal(
        aim(formation(base(w + 1, [0]), seed), ...low).impact.slot,
        undefined,
      );
    }
  }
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
