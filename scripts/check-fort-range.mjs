// Deterministic field-of-view and difficulty sweep. Counts are samples of
// possible gestures and do not estimate the success rate of real players.
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { formation } from "../src/parade-model.js";
import {
  grip,
  fork,
  stretch,
  fortSolids,
  flightFor,
  fortTimbers,
} from "../src/fort-physics.js";
import { panorama, project, chase } from "../src/fort-camera.js";

const data = [0, 1, 2].map((wave) => ({
  castle: wave + 1,
  samples: 0,
  top: 0,
  bottom: 0,
  water: 0,
  short: 0,
  beyond: 0,
  otherGrass: 0,
  minGap: Infinity,
  maxGap: 0,
  minTowerLeftAfterOvershoot: Infinity,
  minHitTime: Infinity,
  maxHitTime: 0,
}));
let sweeps = 0,
  uniformClears = 0;
for (let seed = 0; seed < 22; seed++) {
  const maps = data.map((row, wave) => {
    const get = (cleared = []) =>
      formation({ kind: "fort", wave, time: 0, cleared }, seed);
    const slots = get(),
      s = slots[1],
      zoom = panorama(s).k;
    const pieces = slots.flatMap((a) =>
      fortTimbers(a).map((b) => [a.x + b.x, a.x + b.x + b.w]),
    );
    const front = Math.min(...pieces.map((b) => b[0])),
      back = Math.max(...pieces.map((b) => b[1]));
    const gap = zoom * (front - fork.x);
    row.minGap = Math.min(row.minGap, gap);
    row.maxGap = Math.max(row.maxGap, gap);
    return {
      s,
      front,
      back,
      solids: fortSolids(slots),
      after: [0, 1].map((i) => fortSolids(get([i]))),
    };
  });
  for (let dx = 30; dx <= 190; dx += 5)
    for (let dy = 0; dy <= 125; dy += 5) {
      let clears = true;
      sweeps++;
      for (const [i, scene] of maps.entries()) {
        const row = data[i],
          { s, front, back, solids, after } = scene;
        const pull = stretch(grip, { x: grip.x - dx, y: grip.y + dy }, i);
        const shot = flightFor(pull, solids),
          c = shot.impact;
        const view = chase(s, shot.stop),
          pixel = project(view, c);
        assert(
          pixel.x >= 190 && pixel.x < 922 && pixel.y > 96 && pixel.y < 510,
        );
        row.samples++;
        if (c.slot !== undefined) {
          if (c.slot === 0) row.top++;
          else row.bottom++;
          row.minHitTime = Math.min(row.minHitTime, shot.duration);
          row.maxHitTime = Math.max(row.maxHitTime, shot.duration);
          if (clears)
            clears = flightFor(pull, after[c.slot]).impact.slot === 1 - c.slot;
        } else {
          clears = false;
          if (c.type === "water") row.water++;
          else if (c.x > back) {
            row.beyond++;
            const left = project(view, { x: front, y: s.base }).x;
            row.minTowerLeftAfterOvershoot = Math.min(
              row.minTowerLeftAfterOvershoot,
              left,
            );
            assert(left > 60);
          } else if (c.x < front) row.short++;
          else row.otherGrass++;
        }
      }
      if (clears) uniformClears++;
    }
}
assert.equal(uniformClears, 0);
for (const row of data) {
  assert(
    row.top > 0 &&
      row.bottom > 0 &&
      row.water > 0 &&
      row.short > 0 &&
      row.beyond > 0,
  );
  assert.equal(
    row.samples,
    row.top + row.bottom + row.water + row.short + row.beyond + row.otherGrass,
  );
  for (const key of Object.keys(row)) row[key] = +row[key].toFixed(3);
}
const report = {
  board: [1000, 540],
  seeds: 22,
  back: [30, 190, 5],
  down: [0, 125, 5],
  sweeps,
  uniformClears,
  data,
};
const result = JSON.stringify(report, null, 2) + "\n";
if (process.argv[2]) writeFileSync(process.argv[2], result);
console.log(result);
