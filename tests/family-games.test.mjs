import test from "node:test";
import assert from "node:assert/strict";
import {
  familyStories,
  familyVariants,
  familyMathDraft,
  familyMathAnswer,
  familyMathCorrect,
  familyActionDraft,
} from "../src/family-games-model.js";
import {
  beginFamilyAction,
  moveFamilyAction,
  tickFamilyAction,
  finishFamilyAction,
  TAU,
} from "../src/family-games-actions.js";
test("ten distinct family themes have reproducible two-part bounded mathematical questions", () => {
  assert.equal(Object.keys(familyStories).length, 10);
  assert.equal(
    new Set(Object.values(familyStories).map((s) => s.route)).size,
    10,
  );
  for (const id of Object.keys(familyStories))
    for (const pair of familyVariants(+id)) {
      assert.equal(pair.length, 2);
      for (const q of pair) {
        assert(q.answer >= 1 && q.answer <= 10);
        assert(q.prompt && q.tag);
        assert.equal(
          q.answer,
          q.type === "add"
            ? q.a + q.b
            : q.type === "equal"
              ? q.a / 2
              : q.type === "missing"
                ? q.b - q.a
                : q.a - q.b,
        );
      }
    }
});
test("open answer mat holds child choices; equal sharing checks both plates explicitly", () => {
  for (const id of Object.keys(familyStories)) {
    const q = familyVariants(+id)[0][0],
      d = familyMathDraft(q);
    assert(!familyMathCorrect(q, d));
    if (q.type === "equal") {
      d.split = d.split.map((_, i) => (i < q.answer ? 0 : 1));
      assert.deepEqual(familyMathAnswer(q, d), [q.answer, q.answer]);
    } else d.values = Array(q.answer).fill(1);
    assert(familyMathCorrect(q, d));
    assert(familyMathCorrect(q, JSON.parse(JSON.stringify(d))));
  }
});
test("crank counts both directions, rejects center jitter and retains juice when stopped", () => {
  const q = familyVariants(70)[0][0],
    d = familyActionDraft(q),
    h = { point: { x: 740, y: 245 }, moved: true };
  beginFamilyAction(q, d, h);
  moveFamilyAction(q, d, h, { x: 650, y: 245 });
  moveFamilyAction(q, d, h, { x: 651, y: 245 });
  assert.equal(d.juice, 0);
  for (const direction of [1, -1]) {
    const start = d.angle;
    h.lastAngle = start;
    for (let i = 1; i <= 32; i++)
      moveFamilyAction(q, d, h, {
        x: 650 + 100 * Math.cos(start + (direction * i * TAU) / 32),
        y: 245 + 70 * Math.sin(start + (direction * i * TAU) / 32),
      });
  }
  assert(d.juice > 10);
  const before = d.juice;
  tickFamilyAction(q, d, null, 0.05, 0);
  assert.equal(d.juice, before);
});
test("ramp responds continuously to slope, supports reverse and slows without a hand", () => {
  const q = familyVariants(68)[0][0],
    d = familyActionDraft(q);
  d.ramp = 0.22;
  for (let i = 0; i < 20; i++)
    tickFamilyAction(q, d, { role: "ramp" }, 0.05, i * 0.05);
  assert(d.balls[0].x > 390);
  d.ramp = -0.22;
  const v = d.balls[0].v;
  tickFamilyAction(q, d, { role: "ramp" }, 0.05, 2);
  assert(d.balls[0].v < v);
  const angle = Math.abs(d.ramp);
  tickFamilyAction(q, d, null, 0.05, 3);
  assert(Math.abs(d.ramp) < angle);
});
test("fish only enters bucket on a valid release; cancelling a preview leaves source intact", () => {
  const q = familyVariants(64)[0][0],
    original = familyActionDraft(q),
    preview = structuredClone(original);
  preview.caught = 0;
  preview.hook = { x: 500, y: 200 };
  finishFamilyAction(q, preview, { moved: true, changed: true });
  assert.equal(preview.count, 0);
  assert.deepEqual(original.taken, []);
  preview.caught = 0;
  preview.hook = { x: 875, y: 200 };
  finishFamilyAction(q, preview, { changed: true });
  assert.equal(preview.count, 1);
  assert.deepEqual(original.taken, []);
});
import fs from "node:fs";
import { initial, finish } from "../src/model.js";
import { adventureQuestions } from "../src/adventure-model.js";
import { familyAudioLines } from "../src/family-games-model.js";
import { snapBead, beadPoint } from "../src/family-games-more.js";
test("new family saves retain exact questions and progress; replays vary and rewards settle once under shared cap", () => {
  const s = initial();
  for (let level = 64; level <= 73; level++) {
    const qs = adventureQuestions(level, [], () => 0);
    assert.notDeepEqual(
      adventureQuestions(level, qs, () => 0),
      qs,
    );
    const r = { id: `family-${level}`, level, questions: qs };
    assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
    assert.equal(finish(s, r), 4);
    assert.equal(finish(s, r), 0);
  }
  assert.equal(s.balance, 43);
  let paid = 0;
  for (let level = 64; level <= 73; level++)
    paid += finish(s, { id: `repeat-${level}`, level });
  assert.equal(paid, 8);
});
test("all new family Mandarin prompts exist as local recordings", () => {
  const manifest = JSON.parse(fs.readFileSync("assets/audio/manifest.json"));
  for (const line of familyAudioLines()) {
    assert(manifest[line], line);
    assert(fs.statSync(`assets/audio/${manifest[line]}`).size > 500);
  }
});
test("pancake flipping cannot teleport food to a plate in the same gesture", () => {
  const q = familyVariants(67)[0][0],
    d = familyActionDraft(q);
  const h = {
    role: "pan",
    start: { x: 650, y: 480 },
    point: { x: 650, y: 480 },
    moved: true,
  };
  beginFamilyAction(q, d, h);
  moveFamilyAction(q, d, h, { x: 650, y: 420 });
  moveFamilyAction(q, d, h, { x: 650, y: 325 });
  moveFamilyAction(q, d, h, { x: 430, y: 490 });
  h.point = { x: 430, y: 490 };
  finishFamilyAction(q, d, h);
  assert(d.cooked);
  assert.deepEqual(d.pancakes, [0, 0]);
});
test("light follows illumination only while held, and beads do not snap across distant occupied positions", () => {
  const q = familyVariants(69)[0][0],
    d = familyActionDraft(q);
  d.animals[0].awake = true;
  d.beam = { ...d.animals[0] };
  const before = { ...d.animals[0] };
  tickFamilyAction(q, d, null, 0.05, 0);
  assert.deepEqual(d.animals[0], before);
  tickFamilyAction(q, d, { role: "light" }, 0.05, 0);
  assert(d.animals[0].x > before.x);
  const beads = {
    beads: Array.from({ length: 5 }, (_, i) => ({ u: 0.06 + i * 0.097 })),
  };
  assert.equal(snapBead(beads, 0.06), undefined);
  assert(beadPoint(0.5).y > 300);
});
test("tilted tower collapses into reusable blocks and music never inflates its fixed task quantity", () => {
  const q = familyVariants(72)[0][0],
    d = familyActionDraft(q);
  d.blocks = [{ color: 0, x: 700 }];
  finishFamilyAction(q, d, {
    role: "block",
    index: 1,
    moved: true,
    point: { x: 770, y: 440 },
    block: { color: 1 },
  });
  assert.equal(d.blocks.length, 0);
  assert.equal(d.fallen.length, 2);
  const m = familyVariants(73)[0][0],
    mstate = familyActionDraft(m),
    h = { role: "music", point: { x: 372, y: 320 } };
  beginFamilyAction(m, mstate, h);
  for (let i = 0; i < 30; i++)
    moveFamilyAction(m, mstate, h, { x: 372 + (i % 6) * 100, y: 320 });
  assert.equal(mstate.count, mstate.goal);
  assert(mstate.notes.length <= 12);
});
test("pushed ball sweeps pins and coasts gently; flight continues while held and glides after release", () => {
  const q = familyVariants(65)[0][0],
    d = familyActionDraft(q),
    h = {
      role: "bowl",
      start: { ...familyActionDraft(q).ball },
      point: { x: 600, y: 445 },
      moved: true,
    };
  beginFamilyAction(q, d, h);
  moveFamilyAction(q, d, h, { x: 650, y: 170 });
  for (let i = 0; i < 30; i++) tickFamilyAction(q, d, h, 0.02, i * 0.02);
  assert(d.count > 0);
  finishFamilyAction(q, d, h);
  const v = Math.hypot(d.ball.vx, d.ball.vy);
  tickFamilyAction(q, d, null, 0.05, 1);
  assert(Math.hypot(d.ball.vx, d.ball.vy) < v);
  const fq = familyVariants(66)[0][0],
    f = familyActionDraft(fq),
    fh = {
      role: "plane",
      start: { x: 235, y: 365 },
      point: { x: 235, y: 365 },
      moved: true,
    };
  beginFamilyAction(fq, f, fh);
  moveFamilyAction(fq, f, fh, { x: 235, y: 245 });
  tickFamilyAction(fq, f, fh, 0.05, 0);
  assert(f.plane.x > 310 && f.plane.y < 325);
  const x = f.plane.x;
  finishFamilyAction(fq, f, fh);
  tickFamilyAction(fq, f, null, 0.05, 1);
  assert(f.plane.x > x && f.plane.vx < 108);
});
test("full crank can start a fresh recipe without erasing earned completion and cancel discards preview", () => {
  const q = familyVariants(70)[0][0],
    d = familyActionDraft(q);
  d.juice = d.goal * TAU;
  d.done = true;
  const preview = structuredClone(d);
  beginFamilyAction(q, preview, { role: "crank", point: { x: 740, y: 245 } });
  assert.equal(preview.juice, 0);
  assert(preview.done);
  assert.equal(d.juice, d.goal * TAU);
});
import {familyMathArt} from '../src/family-games-art.js';
test('comparison rows and color subsets count from one within their own group',()=>{for(const id of [69,71]){const q=familyVariants(id)[0][0],art=familyMathArt(q,familyMathDraft(q),null),indices=[...art.matchAll(/data-family-count="(-?\d+)"/g)].map(m=>+m[1]);assert.deepEqual(indices,id===69?[...Array(q.a).keys(),...Array(q.b).keys()]:[...Array(q.b).keys(),...Array(q.a-q.b).keys()]);}});
