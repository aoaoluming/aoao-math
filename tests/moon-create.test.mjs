import test from "node:test";
import assert from "node:assert/strict";
import { settle, place, book, follow } from "../src/moon-create-model.js";
import { validTake, createDuet } from "../src/duet-model.js";

test("a span can bridge two pillars, then settle without mutating the undo state", () => {
  const bridge = settle([
    { kind: 0, x: 0 },
    { kind: 1, x: 2 },
    { kind: 3, x: 0 },
    { kind: 4, x: 1 },
  ]);
  assert.deepEqual(
    bridge.map((b) => b.y),
    [0, 0, 1, 2],
  );
  assert.deepEqual(
    settle(bridge.slice(2)).map((b) => b.y),
    [0, 1],
  );
  assert.equal(bridge[3].y, 2);
  assert.equal(place([], 3, 12)[0].x, 11);
  const tower = settle(Array(6).fill({ kind: 0, x: 1 }));
  assert.equal(place(tower, 0, 1.5).length, 7);
  assert.equal(place(tower, 0, 3.5, 0).length, 6);
});
test("old and malformed saves open without injecting tools or invalid strokes", () => {
  assert.deepEqual(book(), [[], [], []]);
  assert.deepEqual(
    settle([null, { kind: -1, x: 0 }, { kind: 2, x: 11.5 }]),
    [],
  );
  assert.deepEqual(book([[{ p: [0, 1, 2], c: 0, w: 10 }]]), [[], [], []]);
  for (const take of [
    null,
    [],
    [[8, 0]],
    [
      [0, 0],
      [1, -1],
    ],
    [
      [1, 0],
      [2, 3],
      [1, 2],
    ],
    [[0, "0"]],
  ])
    assert.equal(validTake(take), false);
});
test("album timing is relative, independent of the clock on reload and isolated from edits", () => {
  const room = createDuet({
    onHit() {},
    onReply() {},
    onState() {},
    silence() {},
  });
  room.start();
  room.strike(7, 70000);
  room.strike(0, 70700);
  room.release();
  const saved = room.take();
  assert.deepEqual(saved, [
    [7, 0],
    [0, 700],
  ]);
  assert.ok(room.load(saved, 120));
  room.start();
  room.strike(1, 350);
  room.release();
  assert.deepEqual(room.take(), [...saved, [1, 930]]);
  assert.equal(saved.length, 2);
  assert.equal(room.load([[9, 0]], 0), false);
  assert.equal(room.take().length, 3);
  room.dispose();
});

test("tall towers and long roads outlive the viewport", () => {
  const tower = settle(Array(200).fill({ kind: 0, x: 1 }));
  assert.equal(tower.length, 200);
  assert.equal(follow(tower).bottom, 192);
  const road = settle(
    Array.from({ length: 201 }, (_, i) => ({ kind: 0, x: i - 100 })),
  );
  assert.equal(road.length, 201);
  assert.deepEqual(settle(JSON.parse(JSON.stringify(road))), road);
  assert.equal(follow(road).left, 85);
});
