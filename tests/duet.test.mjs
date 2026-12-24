import test from "node:test";
import assert from "node:assert/strict";
import {
  createDuet,
  crossedDrums,
  drums,
  rowSize,
  listenDelay,
} from "../src/duet-model.js";

function fixture() {
  const hits = [],
    counts = [],
    pending = new Map();
  let state,
    next = 0,
    maxVisible = 0;
  const room = createDuet({
    onHit(index, response) {
      hits.push({ index, response });
    },
    onState(snapshot) {
      maxVisible = Math.max(maxVisible, snapshot.notes.length);
      state = snapshot;
    },
    onReply(n) {
      counts.push(n);
    },
    silence() {},
    schedule(fn, delay) {
      const id = ++next;
      pending.set(id, { fn, delay });
      return id;
    },
    cancel(id) {
      pending.delete(id);
    },
  });
  const fire = () => {
    assert.equal(pending.size, 1);
    const [id, task] = pending.entries().next().value;
    pending.delete(id);
    task.fn();
    return task.delay;
  };
  const tap = (key, t) => {
    assert(room.start());
    room.strike(key, t);
    room.release();
  };
  return {
    room,
    fire,
    tap,
    hits,
    counts,
    pending,
    read: () => state,
    peak: () => maxVisible,
  };
}

test("seven labelled keys, including Fa, without octave duplicates", () => {
  assert.deepEqual(
    drums.map((d) => d.label),
    ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"],
  );
  assert.equal(new Set(drums.map((d) => d.sound)).size, 7);
  assert.equal(new Set(drums.map((d) => d.name)).size, 7);
});
test("a long take is independent of the visible rows and the full reply uses one pending callback", () => {
  assert.equal(rowSize, 12);
  for (const n of [1, 3, 7, 12, 13, 23, 24, 25, 36, 37, 100, 100000]) {
    const f = fixture();
    for (let i = 0; i < n; i++)
      f.tap(i === 0 ? 0 : i === n - 1 ? 6 : 2, i * 210);
    assert.equal(f.pending.size, 0);
    assert.equal(f.read().total, n);
    assert(f.peak() <= 24);
    assert.equal(f.read().offset + f.read().notes.length, n);
    if (n > 24) {
      const last = f.read().offset;
      f.room.browse(-1);
      assert.equal(f.read().offset, last - 12);
      f.room.browse(1);
      assert.equal(f.read().offset, last);
    }
    f.room.rabbit();
    assert.equal(f.read().offset, 0);
    assert.equal(f.read().active, 0);
    while (f.pending.size) f.fire();
    assert.deepEqual(
      f.hits.filter((h) => h.response).map((h) => h.index),
      f.hits.filter((h) => !h.response).map((h) => h.index),
    );
    assert.deepEqual(f.counts, [n]);
    assert.equal(f.read().phase, "again");
    f.tap(3, 1e9);
    assert.equal(f.read().total, n + 1);
  }
});
test("manual pause can be arbitrarily long, replay can be interrupted, and new take can be undone", () => {
  const f = fixture();
  f.tap(4, 0);
  f.tap(4, 3600000);
  assert.equal(f.pending.size, 0);
  f.room.rabbit();
  assert.equal(f.pending.size, 1);
  const stale = [...f.pending.values()][0].fn;
  f.tap(4, 7200000);
  stale();
  assert.equal(f.pending.size, 0);
  assert.equal(f.read().total, 3);
  f.room.newTake();
  assert(f.read().canRestore);
  f.room.start();
  f.room.strike(0, 0);
  f.room.stop();
  assert(f.read().canRestore);
  f.room.newTake();
  assert.equal(f.read().total, 3);
  f.room.newTake();
  f.tap(5, 9999999);
  assert.equal(f.read().total, 1);
  assert.equal(f.read().canRestore, false);
  f.room.stop(true);
  assert.equal(f.read().total, 0);
});
test("automatic mode waits until release and respects timing, without waiting through a very long rest", () => {
  const f = fixture();
  f.room.toggleAuto();
  f.tap(3, 0);
  assert(f.room.start());
  assert.equal(f.pending.size, 0);
  assert(!f.room.start());
  f.room.strike(3, 1060);
  f.room.strike(3, 1070);
  f.room.strike(3, 4600);
  f.room.rabbit();
  assert.equal(f.pending.size, 0);
  f.room.release();
  assert.equal(f.fire(), listenDelay);
  assert.equal(f.fire(), 1060);
  assert.equal(f.fire(), 108);
  assert.equal(f.fire(), listenDelay);
  f.fire();
  assert.equal(f.read().phase, "again");
  f.tap(4, 7800);
  assert.equal(f.read().total, 1);
  f.room.toggleAuto();
  assert.equal(f.pending.size, 0);
  assert.equal(f.read().total, 1);
});
test("cancelled swipe, switching modes and leaving never play stale callbacks", () => {
  const f = fixture();
  f.room.toggleAuto();
  f.tap(2, 0);
  f.tap(2, 125);
  const prior = f.read().notes;
  const stale = [...f.pending.values()][0].fn;
  f.room.start();
  f.room.strike(5, 240);
  f.room.stop();
  assert.deepEqual(f.read().notes, prior);
  stale();
  assert.deepEqual(f.counts, []);
  f.room.rabbit();
  assert.equal(f.hits.at(-1).response, true);
  const orphan = [...f.pending.values()][0].fn;
  f.tap(5, 451);
  orphan();
  assert.deepEqual(
    f.read().notes.map((n) => n.index),
    [5],
  );
  assert.equal(f.hits.at(-1).response, false);
  f.room.stop(true);
  f.room.rabbit();
  f.room.dispose();
  const before = f.hits.length;
  assert(!f.room.start());
  f.room.strike(0, 0);
  assert.equal(f.hits.length, before);
  assert.equal(f.pending.size, 0);
});
test("fast one-move swipes cross keys in travel order without playing gaps or rows above them", () => {
  const boxes = drums.map((_, i) => ({
    left: 25 + 104 * i,
    right: 117 + 104 * i,
    top: 10,
    bottom: 110,
  }));
  const point = (x, y = 70) => ({ x, y });
  const path = (a, b) => crossedDrums(boxes, a, b).map((t) => t.index);
  const all = drums.map((_, i) => i);
  assert.deepEqual(path(point(65), point(698)), all);
  assert.deepEqual(path(point(701), point(55)), all.reverse());
  assert.deepEqual(path(point(123), point(123)), []);
  assert.deepEqual(path(point(1, 0), point(899, 0)), []);
  assert.deepEqual(path(point(25), point(25)), [0]);
  assert.deepEqual(path(point(55), point(59, 60)), [0]);
});
