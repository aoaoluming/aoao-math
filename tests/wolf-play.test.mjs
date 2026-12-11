import { flightPoint } from "../src/story-math-model.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  isWolfLaunch,
  wolfPose,
  wolfReaction,
  movingWolfHit,
  segmentBox,
  wolfArt,
  wolfBlast,
  wolfCollisionPose,
  WOLF_CRATE,
} from "../src/wolf-play.js";
test("only shared wolf launch routes move and explode; rabbit supply stays separate", () => {
  for (const level of [33, 34, 42])
    assert.equal(isWolfLaunch(level, { route: "launch" }), true);
  assert.equal(isWolfLaunch(35, { route: "launch" }), false);
  assert.equal(isWolfLaunch(42, { route: "spray" }), false);
});
test("slow wolf patrol and restrained dodge stay in the playable grass", () => {
  for (let t = 0; t < 20; t += 0.017) {
    const p = wolfPose(t, 1);
    assert(p.x >= 746 && p.x <= 830);
    assert(Math.abs(p.step) <= 10);
    assert.equal(p.y, 365);
  }
  assert(Math.abs(wolfPose(1, 1).x - wolfPose(1, 0).x) <= 22);
  assert.equal(wolfPose(0).x, wolfPose(4.8).x);
});
test("swept moving target collision follows its visible center and accepts crossed fast paths", () => {
  const a = { x: 790, y: 365 },
    b = { x: 800, y: 365 },
    old = { ...wolfPose(0), x: 900 },
    now = { ...wolfPose(0), x: 700 };
  assert(movingWolfHit(a, b, old, now));
  assert(!movingWolfHit({ x: 100, y: 0 }, { x: 1000, y: 0 }, old, now));
  assert(
    movingWolfHit(
      { x: 500, y: 365 },
      { x: 900, y: 365 },
      wolfPose(0),
      wolfPose(0),
    ),
  );
});
test("wooden obstacle catches fast segments and lets high arcs pass", () => {
  const box = { x: 495, y: 320, w: 105, h: 150 };
  assert(segmentBox({ x: 480, y: 350 }, { x: 620, y: 350 }, box));
  assert(!segmentBox({ x: 480, y: 250 }, { x: 620, y: 260 }, box));
  assert(!segmentBox({ x: 450, y: 330 }, { x: 450, y: 460 }, box));
});
test("boom has immediate squash, bounded flight, soot and automatic clean recovery", () => {
  assert(wolfReaction(0.08).sx < 0.9);
  assert(wolfReaction(0.08).spin > 10);
  assert(wolfReaction(0.42).lift > 75);
  assert(wolfReaction(1).sit);
  assert(wolfReaction(1).soot);
  assert(!wolfReaction(2.1).soot);
  assert.equal(wolfReaction(2.1).spin, 0);
  assert.equal(wolfBlast({ age: 1, blastAge: 0.5, point: { x: 0, y: 0 } }), "");
  assert.match(wolfArt(wolfPose(0), 1), /data-wolf-soot/);
  assert.equal((wolfArt(wolfPose(0)).match(/data-wolf-leg/g) || []).length, 2);
});

test("visible forehead, ears/hat and feet count as impact using the rendered pivot", () => {
  const p = { ...wolfPose(0), step: 0, lean: 0 },
    t = wolfCollisionPose(p);
  for (const [x, y] of [
    [0, -125],
    [45, -120],
    [0, -60],
    [-28, 124],
    [28, 135],
    [100, 60],
  ]) {
    assert(
      movingWolfHit(
        { x: t.x + x - 3, y: t.y + y },
        { x: t.x + x + 3, y: t.y + y },
        t,
        t,
      ),
      `missed visible ${x},${y}`,
    );
  }
  assert(
    !movingWolfHit(
      { x: t.x - 300, y: t.y - 220 },
      { x: t.x + 300, y: t.y - 220 },
      t,
      t,
    ),
  );
  assert.deepEqual(WOLF_CRATE, { x: 505, y: 330, w: 82, h: 130 });
});

test("wooden crate leaves a broad set of usable high arcs at patrol positions",()=>{
 for(const time of [0,1.2,3.6]){
  const target=wolfCollisionPose(wolfPose(time));let angles=[];
  for(let angle=15;angle<=70;angle++){
   let previous=flightPoint(angle,0);
   for(let t=.02;t<3;t+=.02){const point=flightPoint(angle,t);
    if(segmentBox(previous,point,WOLF_CRATE))break;
    if(movingWolfHit(previous,point,target,target)){angles.push(angle);break;}
    if(point.y>470||point.x>980)break;previous=point;
   }
  }
  assert(angles.length>=6,`patrol ${time}: only ${angles}`);
 }
});
