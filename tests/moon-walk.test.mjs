import assert from "node:assert/strict";
import test from "node:test";
import { initial, validBackup } from "../src/model.js";
import {
  at,
  beginWalk,
  blooms,
  butterflyHome,
  caps,
  endWalk,
  feet,
  inPond,
  moveWalk,
  onEar,
  parking,
  recallWalk,
  schoolPositions,
  stops,
  sun,
  targetAt,
  wingPosition,
} from "../src/moon-walk-model.js";

function visit(state, ...points) {
  const old = structuredClone(state);
  const g = beginWalk(state, ...points[0]);
  for (const p of points.slice(1, -1)) moveWalk(g, ...p);
  const result = endWalk(g, ...points.at(-1));
  assert.deepEqual(state, old);
  return { result, state: g.next, g };
}

test("a walk can be abandoned after every preview without altering the saved garden", () => {
  const s = initial();
  const start = recallWalk(s.pet);
  const g = beginWalk(start, 100, 355);
  for (const p of [[83, 219], ...caps, [811, 426]]) moveWalk(g, ...p);
  assert.notDeepEqual(g.next, start);
  assert.deepEqual(start, recallWalk(s.pet));
  assert.equal(s.pet.gardenWalk, undefined);
  const after = visit(start, [100, 355], [353, 339], [602, 312]);
  assert.deepEqual(after.state.pos, [602, 312]);
  assert.equal(after.result.action, "walk");
  assert.deepEqual(visit(start, [362, 259]).state.pos, [362, 259]);
  assert.equal(visit(start, [102, 354]).result.action, "hop");
});

test("old footprints stay usable, optional memory is bounded and backup-compatible", () => {
  for (let i = 0; i < 3; i++) {
    const s = initial();
    s.pet.lastStop = i;
    const fromOld = recallWalk(s.pet);
    assert.deepEqual(fromOld.pos, parking[i]);
    const v = visit(recallWalk({}), stops[i]);
    assert.deepEqual(v.result, { action: "visit", stop: i });
    assert.deepEqual(v.state.pos, parking[i]);
  }
  const s = initial();
  const old = structuredClone(s);
  const bad = {
    version: 1,
    pos: [1, "abc"],
    wing: [NaN, 2],
    flower: 5,
    night: "true",
    open: 15,
  };
  const restored = recallWalk({ gardenWalk: bad });
  assert.deepEqual(restored.pos, [101, 439]);
  assert.equal(restored.open, 7);
  assert.equal(restored.night, false);
  assert.deepEqual(restored.wing, butterflyHome);
  assert.equal(restored.flower, null);
  assert.deepEqual(
    recallWalk({ gardenWalk: { version: 99, friend: true } }),
    recallWalk({}),
  );
  let draft = visit(recallWalk({}), ...blooms).state;
  draft = visit(draft, butterflyHome).state;
  draft = visit(draft, sun).state;
  draft = visit(draft, [101, 363], [994, 438]).state;
  s.pet.gardenWalk = draft;
  const backup = JSON.parse(JSON.stringify(s));
  assert.ok(validBackup(backup));
  assert.deepEqual(recallWalk(backup.pet), draft);
  delete s.pet.gardenWalk;
  assert.deepEqual(s, old);
});

test("flowers cycle without emptying the rabbit's hand and do not play distant mushrooms", () => {
  const sweep = visit(recallWalk({}), blooms[0], blooms[2]);
  assert.equal(sweep.state.open, 7);
  assert.equal(sweep.state.flower, 2);
  assert.equal(sweep.g.events.length, 3);
  const twice = visit(sweep.state, blooms[2], blooms[0], blooms[2]);
  assert.equal(twice.state.open, 0);
  assert.equal(twice.state.flower, 0);
  let s = twice.state;
  for (let j = 0; j < 5; j++) {
    s = visit(s, blooms[0]).state;
    assert.equal(s.flower, 0);
    assert.equal(s.open, 1 - (j % 2));
  }
  assert.equal(visit(s, blooms[1], caps[0]).g.notes, 0);
  assert.equal(visit(s, caps[0], blooms[2]).state.flower, 0);
});

test("the same mushroom path can be played both ways and a stationary note is not retriggered", () => {
  const start = recallWalk({});
  const path = visit(start, caps[0], caps[2], caps[2], caps[0]);
  assert.deepEqual(
    path.g.events.map((e) => e.i),
    [0, 1, 2, 1, 0],
  );
  assert.equal(path.g.notes, 5);
  assert.equal(path.result.action, "music");
  assert.deepEqual(path.state.pos, start.pos);
  assert.equal(visit(start, [101, 360], [675, 404]).g.notes, 3);
  assert.equal(visit(start, caps[1]).g.notes, 1);
  assert.equal(
    visit(start, caps[1], [525, 439], [522, 429], caps[1]).g.notes,
    1,
  );
});

test("day and night require a tap; a butterfly can perch, take off and also visit flowers", () => {
  const start = recallWalk({});
  assert.equal(visit(start, sun, [602, 188]).result, null);
  const night = visit(start, sun);
  assert.equal(night.state.night, true);
  assert.equal(visit(night.state, sun).state.night, false);
  const [x, y] = onEar(start.pos);
  const perched = visit(start, butterflyHome, [x, y + 36]);
  assert.ok(perched.state.friend);
  assert.equal(perched.result.action, "friend");
  const off = visit(perched.state, wingPosition(perched.state));
  assert.equal(off.state.friend, false);
  const pollinate = visit(off.state, off.state.wing, blooms[2]);
  assert.equal(pollinate.state.flower, 2);
  assert.equal(pollinate.state.open, 4);
  assert.equal(targetAt(pollinate.state, ...blooms[2]), "flower");
  assert.equal(targetAt(pollinate.state, ...pollinate.state.wing), "wing");
  const water = visit(start, [791, 409], [990, 372], [861, 438]);
  assert.equal(water.result.action, "swim");
  assert.equal(water.result.stop, 2);
  assert.deepEqual(water.state.pos, start.pos);
});

test("the perched butterfly remains catchable all over the map, even beside the sun", () => {
  const state = { ...recallWalk({}), friend: true };
  for (let x = 0; x <= 1000; x += 12)
    for (let y = 210; y <= 493; y += 9) {
      state.pos = feet(x, y);
      const wing = wingPosition(state);
      assert.ok(wing[0] >= 66 && wing[0] <= 912 && wing[1] >= 55);
      assert.equal(targetAt(state, ...wing), "wing");
      assert.equal(targetAt(state, state.pos[0], state.pos[1] - 83), "bunny");
    }
});

test("the fish remain in touchable water all the way round the raft", () => {
  const state = { ...recallWalk({}), friend: true };
  for (let x = 683; x <= 870; x += 5)
    for (let y = 332; y <= 470; y += 5) {
      state.pos = feet(x, y);
      if (!inPond(...state.pos)) continue;
      for (const touch of [null, [704, 398], [966, 415], [817, 394]]) {
        const fish = schoolPositions(state.pos, touch);
        assert.equal(fish.length, 3);
        for (const [i, p] of fish.entries()) {
          assert.equal(targetAt(state, ...p), "pond");
          assert.ok(p[0] <= 930 && p[1] <= 485);
          assert.ok(!at(...p, state.pos, 102, 41));
          assert.ok(
            !at(...p, fish[(i + 1) % 3], 56, 28),
            JSON.stringify({ fish, touch, pos: state.pos }),
          );
        }
      }
    }
});

test("glancing the bank at speed, sliding off the sun, and tapping empty sky twice", () => {
  const fresh = recallWalk({});
  const fast = visit(fresh, [700, 340], [700, 468]),
    slow = visit(fresh, [700, 340], [700, 421], [700, 468]);
  assert.equal(fast.result.stop, 2);
  assert.deepEqual(fast.g.events, slow.g.events);
  assert.equal(fast.g.events.filter((e) => e.kind === "splash").length, 1);
  assert.equal(visit(fresh, sun, [700, 90], sun).result, null);
  assert.equal(visit(fresh, sun, [875, 88], [880, 90]).state.night, true);
  const perched = visit(fresh, butterflyHome).state;
  const empty = visit(perched, butterflyHome);
  assert.equal(empty.result, null);
  assert.deepEqual(empty.state, perched);
});

test("a resting butterfly has the same position after reload, clear of all fixed controls", () => {
  for (let x = 0; x <= 1000; x += 5)
    for (let y = 0; y <= 520; y += 5) {
      const gardenWalk = recallWalk({
        gardenWalk: { version: 1, wing: [x, y] },
      });
      assert.deepEqual(recallWalk({ gardenWalk }).wing, gardenWalk.wing);
      for (const p of [...stops, ...blooms, sun])
        assert.notEqual(targetAt(gardenWalk, ...p), "wing");
    }
});
