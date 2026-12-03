import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { adventureQuestions } from "../src/adventure-model.js";
import {
  bonusAnswer,
  bonusDraft,
  bonusStories,
  bonusVariants,
  fitCartridge,
  tooBigLine,
} from "../src/bonus-model.js";

test("every fuel puzzle has a reversible exact fit and rejects oversize", () => {
  for (const q of bonusVariants(9).flat()) {
    const d = bonusDraft(q);
    const exact = q.sizes.indexOf(q.capacity - q.initial);
    const oversize = q.sizes.indexOf(6);
    assert(exact >= 0);
    assert.equal(fitCartridge(q, d, oversize), false);
    assert.equal(bonusAnswer(q, d), q.initial);
    assert.equal(fitCartridge(q, d, exact), true);
    assert.equal(bonusAnswer(q, JSON.parse(JSON.stringify(d))), q.answer);
    assert.equal(fitCartridge(q, d, null), true);
    assert.equal(bonusAnswer(q, d), q.initial);
  }
});

test("fish questions count the stated group, and a replay changes the question set", () => {
  for (const [catching, remaining] of bonusVariants(15)) {
    const catchDraft = bonusDraft(catching);
    const remainingDraft = bonusDraft(remaining);
    catchDraft.inBucket.fill(true, 0, catching.answer);
    remainingDraft.inBucket.fill(true, 0, remaining.initial - remaining.answer);
    assert.equal(bonusAnswer(catching, catchDraft), catching.answer);
    assert.equal(bonusAnswer(remaining, remainingDraft), remaining.answer);
  }
  for (const level of [9, 15]) {
    const previous = adventureQuestions(level, [], () => 0);
    const next = adventureQuestions(level, previous, () => 0);
    assert.notDeepEqual(
      previous.map((q) => q.prompt),
      next.map((q) => q.prompt),
    );
  }
});

test("bonus stories and all generated questions ship local Mandarin recordings", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  for (const words of [
    tooBigLine,
    ...Object.entries(bonusStories).flatMap(([id, story]) => [
      story.intro,
      story.bridge,
      story.ending,
      ...bonusVariants(Number(id))
        .flat()
        .map((q) => q.prompt),
    ]),
  ]) {
    assert(manifest[words], words);
    assert(statSync(`assets/audio/${manifest[words]}`).size > 500);
  }
});
