import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { skate } from "../src/moon-skate.js";
import { snow } from "../src/moon-snow.js";
import { bath } from "../src/moon-bath.js";
import {
  bathLines,
  snowLines,
  skateLines,
  walkLines,
} from "../src/companion-lines.js";

function start(toy, state, [x, y]) {
  assert.ok(toy.hit(state, x, y), toy.name + " " + [x, y]);
  const effects = [];
  const g = {
    x,
    y,
    startX: x,
    startY: y,
    base: structuredClone(state),
    distance: 0,
    dx: 0,
    dy: 0,
    sound: (k) => effects.push(k),
  };
  const s = structuredClone(state);
  toy.begin(s, g);
  function move([x, y]) {
    g.distance += Math.hypot(g.x - x, g.y - y);
    Object.assign(g, {
      prevX: g.x,
      prevY: g.y,
      x,
      y,
      dx: x - g.startX,
      dy: y - g.startY,
    });
    toy.move(s, g);
  }
  function up() {
    move([g.x, g.y]);
    if (!toy.release(s, g)) return g.base;
    s.done = toy.goal(s);
    toy.animate(s, 10000);
    assert.ok(!/NaN|undefined/.test(toy.paint(s, () => "<g/>")));
    return s;
  }
  return { s, g, move, up, effects };
}
function play(toy, state, p, ...points) {
  const a = start(toy, state, p);
  points.forEach(a.move);
  return a.up();
}
function follow(toy, s) {
  const [x, y, dx, dy, press] = toy.hint(s);
  assert.ok([x, y, dx, dy].every(Number.isFinite));
  return press ? play(toy, s, [x, y]) : play(toy, s, [x, y], [x + dx, y + dy]);
}

test("a single tracing finger can follow every teaching gesture, including after a new round", () => {
  for (const toy of [skate, bath, snow])
    for (let n = 0; n < 3; n++) {
      let s = toy.init(n);
      for (let j = 0; j < 12 && !s.done; j++) s = follow(toy, s);
      assert.equal(s.done, true, toy.name + " " + JSON.stringify(s));
      assert.ok(toy.hit(s, ...toy.hint(s)));
      assert.ok(toy.paint(s, () => "<g/>").length > 500);
    }
});

test("skating stops where the finger stops, turns immediately and joins no distant gap", () => {
  const fresh = skate.init(0);
  const a = start(skate, fresh, [166, 290]);
  a.move([402, 275]);
  const xy = [a.s.x, a.s.y];
  for (let t = 0; t < 2000; t += 40) skate.hold(a.s, a.g, t);
  assert.deepEqual([a.s.x, a.s.y], xy);
  assert.equal(a.s.joy, 0);
  assert.equal(a.s.lean, 0);
  assert.equal(skate.hold(a.s, a.g, 2040), "idle");
  a.move([115, 352]);
  assert.equal(a.s.turn, -1);
  assert.deepEqual(a.effects, ["moon-note-0"]);
  assert.deepEqual(fresh, skate.init(0));
  const distant = play(skate, fresh, [705, 277], [736, 302]);
  assert.ok(!distant.bells.some((b) => b.lit));
  assert.deepEqual(distant.trace[0], [705, 277]);
  assert.deepEqual(play(skate, fresh, [166, 290], [170, 291]), fresh);
});

test("skating supports one-step taps, long curves, directional star sequences and repeat play", () => {
  let s = skate.init(0);
  for (const b of s.bells) {
    for (let i = 0; i < 8 && !s.bells[b.note].lit; i++) {
      const before = structuredClone(s);
      s = play(skate, s, [b.x, b.y]);
      assert.ok(Math.hypot(s.x - before.x, s.y - before.y) <= 115.01);
    }
    assert.ok(s.bells[b.note].lit);
  }
  assert.equal(s.done, true);
  const second = play(skate, s, [830, 178], [699, 329], [453, 424], [192, 261]);
  assert.equal(second.round, 1);
  assert.equal(second.done, true);
  assert.notDeepEqual(s.bells, second.bells);
  const a = start(skate, second, [192, 200]);
  for (let j = 0; j < 400; j++)
    a.move([475 + 330 * Math.cos(j * 0.053), 355 + 97 * Math.sin(j * 0.053)]);
  assert.ok(a.s.trace.length <= 180);
  assert.equal(a.up().round, 2);
});

test("foam lives on the actual stroke, rinse is reversible and only a tap shakes the rabbit", () => {
  const s = bath.init(0);
  const a = start(bath, s, [137, 268]);
  a.move([435, 148]);
  assert.ok(a.s.foam[0]);
  assert.ok(!a.s.foam[1]);
  a.move([578, 144]);
  const lathered = a.up();
  assert.equal(lathered.phase, "rinse");
  assert.ok(lathered.foam[0] && lathered.foam[1]);
  assert.ok(!s.foam.some(Boolean));
  const partial = play(bath, lathered, [845, 152]);
  assert.equal(
    partial.foam.filter(Boolean).length,
    lathered.foam.filter(Boolean).length - 1,
  );
  assert.equal(partial.phase, "rinse");
  const rinsed = play(bath, partial, [845, 152], [619, 165], [373, 149]);
  assert.equal(rinsed.phase, "shake");
  assert.ok(!rinsed.foam.some(Boolean));
  assert.deepEqual(play(bath, rinsed, [500, 240], [910, 490]), rinsed);
  const clean = play(bath, rinsed, [505, 241]);
  assert.ok(clean.done);
  const again = play(bath, clean, [137, 268]);
  assert.ok(!again.done);
  assert.equal(again.phase, "soap");
  assert.deepEqual(play(bath, s, [137, 268], [243, 453]), s);
  const spray = start(bath, s, [844, 152]);
  spray.up();
  assert.ok(spray.g.preview);
});

test("the duck can be dragged back, squeezed at both edges and never removes a patch", () => {
  let s = play(bath, bath.init(0), [432, 142]);
  for (const target of [50, 920, 260, 807]) {
    const foam = [...s.foam];
    s = play(bath, s, [s.duck, 350], [target, 333]);
    assert.equal(s.duck, target < 500 ? 320 : 738);
    s = play(bath, s, [s.duck - 33, 341]);
    assert.equal(s.fx, "squirt");
    assert.deepEqual(s.foam, foam);
    assert.equal(s.phase, "soap");
    assert.ok(!s.done);
  }
});

test("the snowball grows over multiple strokes, waits for a deliberate lift and position survives an early release", () => {
  const s = snow.init(0);
  const first = play(snow, s, [314, 418], [414, 400]);
  assert.equal(first.phase, "roll");
  assert.ok(first.rolled >= 100 && first.x > 314 && first.y < 418);
  assert.ok(!snow.hit(first, 108, 92));
  const ready = play(snow, first, [first.x, first.y], [200, 400], [397, 380]);
  assert.equal(ready.phase, "lift");
  const miss = play(snow, ready, [ready.x, ready.y], [328, 94]);
  assert.equal(miss.phase, "lift");
  const a = start(snow, miss, [miss.x, miss.y]);
  a.move([735, 214]);
  assert.equal(a.s.ready, true);
  assert.equal(a.s.phase, "lift");
  const friend = a.up();
  assert.equal(friend.phase, "dress");
  assert.equal(friend.done, false);
  assert.equal(friend.hat, null);
  assert.equal(friend.tie, null);
});

test("a tap-only snow friend accepts replacements, rejects a missed drop and lets a child put clothes back", () => {
  let s = snow.init(1);
  for (let j = 0; j < 4; j++) s = play(snow, s, [s.x, s.y]);
  assert.equal(s.phase, "lift");
  s = play(snow, s, [s.base, 205]);
  s = play(snow, s, [108, 91]);
  const dressed = play(snow, s, [108, 202]);
  assert.equal(dressed.done, true);
  assert.deepEqual(play(snow, dressed, [248, 91], [492, 414]), dressed);
  const hat = play(snow, dressed, [248, 91], [854, 130]);
  assert.equal(hat.hat, 1);
  const bow = play(snow, hat, [248, 201]);
  assert.equal(bow.tie, 3);
  assert.equal(play(snow, bow, [bow.base, 193]).fx, "bounce");
  const back = play(snow, bow, [bow.base, 87], [315, 257]);
  assert.equal(back.hat, null);
  assert.equal(back.tie, 3);
  assert.equal(back.done, false);
});

test("all toy and walking instructions have separate local Mandarin recordings", () => {
  const dir = new URL("../assets/audio/", import.meta.url);
  const manifest = JSON.parse(fs.readFileSync(new URL("manifest.json", dir)));
  const lines = [bathLines, snowLines, skateLines, walkLines].flatMap(
    Object.values,
  );
  const clips = new Set();
  for (const line of lines) {
    const name = manifest[line];
    assert.match(name, /^[a-f0-9]{16}\.mp3$/);
    assert.ok(fs.statSync(new URL(name, dir)).size > 2000);
    clips.add(name);
  }
  assert.equal(clips.size, lines.length);
});
