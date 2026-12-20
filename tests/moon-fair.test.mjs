import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { fair } from "../src/moon-fair/index.js";
import { lines, pages } from "../src/moon-fair/lines.js";
import { guide } from "../src/moon-art.js";

const toys = Object.entries(fair);
const draw = (toy, s) => {
  const result = toy.paint(s, () => "<g/>");
  assert.ok(
    result.length > 0 &&
      !/NaN|undefined|Infinity|<script|foreignObject/i.test(result),
    toy.name + " drawing",
  );
};
function hint(toy, s) {
  const h = toy.hint(s);
  assert.ok(h.slice(0, 4).every(Number.isFinite), toy.name + " invalid guide");
  assert.ok(
    h[0] >= 0 &&
      h[0] <= 1000 &&
      h[1] >= 0 &&
      h[1] <= 520 &&
      toy.hit(s, h[0], h[1]),
    toy.name + " unreachable guide " + h,
  );
  assert.ok(!/NaN|undefined|Infinity/.test(guide(h)));
  assert.ok(toy.prompt(s)?.length, toy.name + " voice");
  return h;
}
function pathFor([x, y, dx, dy, press, kind, rx, ry, a = 0]) {
  if (Array.isArray(kind))
    return [[x, y], ...kind.map(([a, b]) => [x + a, y + b])];
  if (kind === "circle") {
    return Array.from({ length: 25 }, (_, i) => {
      const t = a + (i * Math.PI) / 12;
      return [
        x + rx * (Math.cos(t) - Math.cos(a)),
        y + ry * (Math.sin(t) - Math.sin(a)),
      ];
    });
  }
  if (!dx && !dy) return [[x, y]];
  return Array.from({ length: 13 }, (_, i) => [
    x + (dx * i) / 12,
    y + (dy * i) / 12,
  ]);
}
// Exercise the rendered toy's actual gesture callbacks. Browser tests also
// cover pointer capture, extra fingers, persistence and cancellation.
function stroke(toy, s, points, hold = 0) {
  const [x, y] = points[0],
    sounds = [];
  assert.ok(toy.hit(s, x, y));
  const base = structuredClone(s);
  const g = {
    base,
    x,
    y,
    startX: x,
    startY: y,
    dx: 0,
    dy: 0,
    time: performance.now(),
    distance: 0,
    sound: (k) => sounds.push(k),
  };
  toy.begin(s, g);
  let now = g.time;
  if (toy.hold) {
    toy.move(s, g);
    toy.hold(s, g, now);
  }
  draw(toy, s);
  for (const [a, b] of [...points.slice(1), points.at(-1)]) {
    g.distance += Math.hypot(a - g.x, b - g.y);
    Object.assign(g, {
      prevX: g.x,
      prevY: g.y,
      x: a,
      y: b,
      dx: a - x,
      dy: b - y,
    });
    toy.move(s, g);
    now += 46;
    toy.hold?.(s, g, now);
  }
  if (toy.hold) for (let t = 40; t <= hold; t += 40) toy.hold(s, g, now + t);
  draw(toy, s);
  if (!toy.release(s, g)) return null;
  s.done = !!toy.goal(s);
  const end = s.duration || 460;
  for (const t of [0, 73, 216, Math.max(300, end * 0.62), 10000]) {
    const more = toy.animate(s, t, g.sound);
    draw(toy, s);
    if (!more) break;
    assert.notEqual(t, 10000, toy.name + " animation never settles");
  }
  assert.doesNotThrow(() => structuredClone(s));
  assert.ok(
    sounds.every((k) => typeof k === "string" && !/NaN|undefined/.test(k)),
  );
  return toy.outcome(s, g);
}

test("40 distinct toys have original covers, local prompts, and replayable brief instructions", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  const audioLines = JSON.parse(
    readFileSync("assets/audio/lines.json", "utf8"),
  );
  assert.equal(toys.length, 40);
  assert.deepEqual(Object.keys(fair).sort(), Object.keys(lines).sort());
  assert.equal(new Set(toys.map(([id, t]) => t.name)).size, 40);
  assert.equal(new Set(toys.map(([id, t]) => t.icon)).size, 40);
  for (const [id, t] of toys) {
    assert.ok(
      t.icon.length > 240 && !/NaN|undefined|http:|data:image/.test(t.icon),
      id,
    );
    assert.ok(lines[id].includes(t.prompt(t.init(0))));
  }
  for (const line of [
    ...Object.values(pages),
    ...Object.values(lines).flat(),
  ]) {
    assert.ok(audioLines.includes(line), line);
    assert.match(manifest[line], /^[a-f0-9]{16}\.mp3$/);
    assert.ok(statSync("assets/audio/" + manifest[line]).size > 1000);
  }
});

for (const [id, toy] of toys) {
  test(id + " follows its own visual guide across six rounds", () => {
    for (let round = 0; round < 6; round++) {
      const s = toy.init(round);
      const outcomes = [];
      for (let k = 0; k < 22 && !s.done; k++) {
        const h = hint(toy, s);
        const event = stroke(toy, s, pathFor(h), h[4] ? 1040 : 100);
        assert.ok(
          event,
          id + " #" + round + " stuck on " + h + " after " + outcomes,
        );
        outcomes.push(event);
      }
      assert.ok(s.done, id + " #" + round + " timeout " + outcomes);
      hint(toy, s);
      assert.deepEqual(s.done, !!s.complete);
    }
  });
}

test("off-course play keeps each current guide reachable and the scene valid", () => {
  // Alternate free exploration with the current demonstration, even after a
  // success. Keep the seed local so a failure can be reproduced as-is.
  for (const [id, toy] of toys) {
    let seed = 7891;
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const spot = () => [random() * 1000, random() * 520];
    for (let round = 0; round < 3; round++) {
      let s = toy.init(round);
      for (let k = 0; k < 24; k++) {
        const h = hint(toy, s);
        let a = h.slice(0, 2);
        if (k % 3 === 1) {
          for (let i = 0; i < 32; i++) {
            const b = spot();
            if (toy.hit(s, ...b)) {
              a = b;
              break;
            }
          }
        }
        const path =
          k % 3 === 0
            ? pathFor(h)
            : k % 4 === 1
              ? [a]
              : [a, spot(), spot(), spot()];
        const before = structuredClone(s);
        try {
          if (
            !stroke(
              toy,
              s,
              path,
              k % 3 === 0 && h[4] ? 1030 : Math.floor(random() * 1300),
            )
          )
            s = before;
          hint(toy, s);
          draw(toy, s);
        } catch (err) {
          err.message +=
            " at " +
            id +
            " #" +
            round +
            " step " +
            k +
            " with " +
            JSON.stringify({ path, before, s });
          throw err;
        }
      }
    }
  }
});

test("rail guide follows the drawn bends and reverses at the station", () => {
  const toy = fair.train,
    s = toy.init();
  const route = [
    [118, 343],
    [325, 129],
    [532, 397],
    [792, 237],
  ];
  assert.equal(stroke(toy, s, route), "lay-track");
  const first = pathFor(hint(toy, s));
  assert.deepEqual(first[0], route[0]);
  assert.deepEqual(first.at(-1), route.at(-1));
  assert.ok(
    first.some(([x, y]) => x < 400 && y < 190) &&
      first.some(([x, y]) => x > 400 && y > 335),
  );
  assert.equal(stroke(toy, s, first), "station");
  const back = pathFor(hint(toy, s));
  assert.deepEqual(back[0], route.at(-1));
  assert.deepEqual(back.at(-1), route[0]);
  stroke(toy, s, back.slice(0, 4));
  assert.deepEqual(pathFor(hint(toy, s)).at(-1), route[0]);
});

test("every strength of the plunger catches the ball and allows another bounce", () => {
  const t = fair.pinball;
  for (const pull of [0, 24, 32, 41, 54, 71, 82]) {
    for (const early of [false, true]) {
      const s = t.init();
      const shot = { x: 897, y: 355, dy: pull, distance: pull };
      t.begin(s, shot);
      t.move(s, shot);
      assert.ok(t.release(s, shot));
      assert.ok(t.inMotion(s));
      const approach = early ? 193 : 9800;
      t.animate(s, approach);
      assert.equal(s.rest, !early);
      if (early) t.interrupt(s);
      const flip = { x: 379, y: 413 };
      t.begin(s, flip);
      assert.ok(t.release(s, flip));
      const snapshot = structuredClone(s);
      for (let ms = 0; ms < 6000; ms += 31) {
        if (!t.animate(s, ms)) break;
        assert.ok(
          s.ball.y >= 30 && s.ball.y <= 461 && s.ball.x > 210 && s.ball.x < 948,
        );
      }
      t.animate(s, 9800);
      t.animate(snapshot, 9800);
      assert.equal(s.bounces, 1);
      assert.equal(t.inMotion(s), false);
      assert.deepEqual(snapshot.ball, s.ball);
    }
  }
});
test("the banana stem is also a grip and the next peel is distinct", () => {
  const t = fair.peel,
    s = t.init();
  assert.equal(
    stroke(t, s, [
      [446, 47],
      [407, 195],
      [361, 321],
    ]),
    "peel",
  );
  assert.deepEqual(s.skin, [1, 0, 0]);
  assert.deepEqual(hint(t, s).slice(0, 2), [524, 137]);
});
