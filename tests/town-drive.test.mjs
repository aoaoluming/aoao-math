import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sampleBridge,
  limits,
  driveAt,
  driveMove,
  driveStart,
  moveRoadBrick,
  distance,
  opening,
  threshold,
  vehicleHeight,
  roadStart,
  followCar,
} from "../src/town-drive-model.js";
import { settle } from "../src/moon-create-model.js";
import { roadway, driveGuide } from "../src/town-drive-art.js";
test("actual spans govern the two vehicles, including negative coordinates and supports", () => {
  for (const offset of [-193, -1, 0, 38, 291]) {
    const town = sampleBridge().map((p) => ({ ...p, x: p.x + offset }));
    const current = structuredClone(town);
    for (const tall of [false, true]) {
      const base = { tall, left: offset, lane: offset + 3, travel: 0 };
      for (const j of [2, 3, 4, 7, 8, 9, 10]) {
        const collision = driveAt(town, base, offset + j, 10000);
        const released = driveAt(town, base, offset + j, 10000, true);
        assert.equal(collision.passed, j === 8 || (j === 3 && !tall));
        if (j === 10) {
          assert.equal(collision.blocked, -1);
          assert(collision.reached && !collision.passed);
          continue;
        }
        if (!collision.passed) {
          const { space, blocker } = opening(town, offset + j);
          assert.equal(collision.blocked, blocker);
          assert.equal(
            roadStart - collision.travel - vehicleHeight(tall),
            threshold - space * 90,
          );
          assert.equal(released.travel, collision.travel - 39);
          const reloaded = driveStart(
            town,
            { left: offset },
            { ...released, blocked: true },
          );
          assert.deepEqual(reloaded, released);
        }
        assert.equal(driveMove(town, released, 0, 1000, true).travel, 0);
        assert(
          !/NaN|undefined|Infinity/.test(
            roadway(town, released, () => "<g/>") + driveGuide(released, town),
          ),
        );
      }
    }
    assert.deepEqual(town, current);
  }
});
test("a fast diagonal is stopped at the column crossed, reversing unlocks steering", () => {
  const town = sampleBridge();
  const base = driveAt(town, { left: 0, tall: true }, 6, 0);
  const flick = driveMove(town, base, 2 * 90, -205, true);
  assert.equal(flick.lane, 7);
  assert.equal(flick.blocked, 3);
  let last = base;
  for (let i = 1; i <= 20; i++)
    last = driveMove(
      town,
      base,
      (2 * 90 * i) / 20,
      (-205 * i) / 20,
      i === 20,
      last,
    );
  assert.deepEqual(last, flick);
  const parked = driveAt(town, base, 8, distance, true);
  assert.equal(driveMove(town, parked, -90, 0, true).lane, 8);
  assert.equal(driveMove(town, parked, -90, 221, true).lane, 7);
  let edge = driveMove(town, base, 48, 0);
  assert.equal(edge.lane, 6);
  edge = driveMove(town, base, 53, 0, false, edge);
  assert.equal(edge.lane, 7);
  edge = driveMove(town, base, 42, 0, false, edge);
  assert.equal(edge.lane, 7);
});
test("a preview never writes to the building, invalid drops and excessive heights stay put", () => {
  const town = sampleBridge(),
    before = structuredClone(town);
  const next = moveRoadBrick(town, 2, 180, { x: 495, y: 137 });
  assert.equal(next.at(-1).x, 4);
  assert.equal(opening(next, 3).space, Infinity);
  for (const pt of [
    { x: 450, y: 440 },
    { x: -1, y: 212 },
    { x: 1300, y: 290 },
  ])
    assert.equal(moveRoadBrick(town, 2, 270, pt), null);
  assert.equal(moveRoadBrick(town, 2, 29, { x: 360, y: 123 }), null);
  assert.equal(moveRoadBrick(town, 2, 450, { x: 740, y: 220 }), null);
  assert.deepEqual(town, before);
});
test("edges follow the car over long works; off-screen beams and invalid old views", () => {
  const pieces = settle([
    { kind: 0, x: -36 },
    { kind: 0, x: 37 },
    { kind: 0, x: 39 },
    { kind: 3, x: 37 },
  ]);
  assert.deepEqual(limits(pieces), { low: -38, high: 41 });
  assert.equal(opening(pieces, 38).space, 1);
  const car = driveAt(pieces, { left: 38, tall: true }, 38, 240, true);
  assert.equal(car.blocked, 3);
  const followed = followCar(pieces, car);
  assert.equal(followed.left, 35);
  assert.equal(followed.lane, 38);
  const invalid = driveStart(
    pieces,
    { left: -42 },
    { left: 100000, lane: 100003, travel: Infinity },
  );
  assert.equal(invalid.lane, -33);
  assert.equal(invalid.travel, 0);
});
