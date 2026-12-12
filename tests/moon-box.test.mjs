import { test } from "node:test";
import assert from "node:assert/strict";
import { jump, kite, swing } from "../src/moon-outdoor.js";
import { boat, fog, light } from "../src/moon-window.js";
function drag(t, s, from, ...points) {
  const [startX, startY] = from;
  assert.ok(t.hit(s, startX, startY), t.name);
  const g = {
    base: structuredClone(s),
    distance: 0,
    startX,
    startY,
    x: startX,
    y: startY,
  };
  for (const [x, y] of points) {
    g.distance += Math.hypot(x - g.x, y - g.y);
    Object.assign(g, {
      prevX: g.x,
      prevY: g.y,
      x,
      y,
      dx: x - startX,
      dy: y - startY,
    });
    t.move(s, g);
  }
  return t.release(s, g);
}
test("free toys have a real start, first gesture, changed replay and no auto completion", () => {
  for (const t of [jump, kite, swing, boat, fog, light]) {
    const s = t.init(0);
    assert.ok(!t.goal(s));
    assert.notDeepEqual(t.init(1), s);
    assert.ok(t.hit(s, ...t.hint(s)), t.name);
    assert.doesNotMatch(
      t.paint(s, () => ""),
      /NaN|undefined|Infinity/,
    );
  }
});
test("shallow vs deep bounce and interrupted swing", () => {
  const s = jump.init(0);
  drag(jump, s, [500, 300], [500, 329]);
  assert.ok(!jump.goal(s));
  drag(jump, s, [500, 300], [500, 390]);
  assert.ok(jump.goal(s));
  for (const t of [0, 370, 740]) {
    jump.animate(s, t);
    assert.ok(Number.isFinite(s.lift));
  }
  const bed = swing.init(0);
  drag(swing, bed, [500, 310], [640, 310], [340, 310]);
  assert.ok(swing.goal(bed));
  swing.animate(bed, 10000);
  assert.equal(bed.x, 500);
});
test("offset pickup, crossing and near miss use the actual kite position", () => {
  const s = kite.init(0);
  drag(kite, s, [365, 338], [433, 443]);
  assert.ok(!kite.goal(s));
  drag(kite, s, [433, 300], [911, 100]);
  assert.ok(kite.goal(s));
});
test("reverse lamp and water, sweep straight over the bird", () => {
  const s = light.init(0);
  drag(light, s, [113, 347], [351, 347]);
  assert.ok(light.goal(s));
  drag(light, s, [s.x, 347], [122, 347]);
  assert.ok(!light.goal(s));
  const b = boat.init(0);
  drag(boat, b, [242, 370], [511, 367]);
  assert.ok(boat.goal(b));
  drag(boat, b, [845, 360], [600, 360]);
  assert.ok(!boat.goal(b));
  const f = fog.init(0);
  drag(fog, f, [320, 260], [900, 261]);
  assert.ok(fog.goal(f));
});
import { stamp, clay, rain } from "../src/moon-studio.js";
test("hold determines ink size, using one pair per release", () => {
  const s = stamp.init(0);
  stamp.hold(s, { time: 0 }, 16);
  stamp.release(s);
  s.x += 90;
  stamp.hold(s, { time: 0 }, 1500);
  stamp.release(s);
  assert.equal(s.prints.length, 2);
  assert.ok(s.prints[1][2] > s.prints[0][2]);
});
test("rain follows the seed and pauses when moved off", () => {
  for (const n of [0, 1]) {
    const s = rain.init(n),
      g = { time: 0 };
    rain.hold(s, g, 0);
    rain.hold(s, g, 67);
    assert.equal(s.growth, 0);
    s.x = s.seed;
    rain.hold(s, g, 124);
    assert.ok(s.growth > 0);
    const saved = s.growth;
    s.x = 180;
    rain.hold(s, g, 180);
    assert.equal(s.growth, saved);
    s.x = s.seed;
    for (let i = 1; i <= 22; i++) rain.hold(s, g, 180 + i * 65);
    assert.ok(rain.goal(s));
  }
});
test("clay stays inside mat after repeated strong pulls", () => {
  const s = clay.init(0);
  for (let i = 0; i < 80; i++) {
    const p = s.points[i % 20];
    drag(clay, s, p, [i % 2 ? 30 : 993, i % 3 ? 0 : 520]);
    assert.ok(
      s.points.every(([x, y]) => x > 279 && x < 945 && y > 24 && y < 495),
    );
  }
});
test("mist brush storage bounded by pane, not by session duration", () => {
  const s = fog.init(0);
  for (let i = 0; i < 500; i++)
    drag(fog, s, [300, 75 + (i % 344)], [921, 430 - (i % 321)]);
  assert.ok(s.brush.size < 1600);
});
