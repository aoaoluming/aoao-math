import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { chapters, course } from "../src/course.js";
import { latestAdventure } from "../src/level-order.js";
import {
  positions,
  parkedCloud,
  nightInvitation,
} from "../src/night-explore.js";
import {
  adventureQuestionVariants as draws,
  adventureQuestions,
} from "../src/adventure-model.js";
import { voicePlan } from "../src/voice-plan.js";
import { brush, workView, settle, follow } from "../src/moon-create-model.js";
import { adjustedFirst } from "../parent/room.js";
import { art, lanternCover } from "../src/lantern-art.js";
import {
  progress,
  fresh,
  capture,
  answer,
  previewMove,
  release,
} from "../src/lantern-model.js";
import {
  moveGift,
  counts,
  giftPoint,
  giftDestination,
} from "../src/share-picnic.js";
import { checkpointMath } from "../src/checkpoint-art.js";
import { parcelMove, parcelDraft, parcelRelease } from "../src/trip-model.js";
const audio = JSON.parse(fs.readFileSync("assets/audio/manifest.json", "utf8"));

test("return to a house below the most recent tower, discard stale views and destructive tools", () => {
  const town = settle([
    { x: -4, kind: 3 },
    ...Array(20).fill({ x: 2, kind: 1 }),
  ]);
  assert.deepEqual(workView(town, { left: -6, bottom: 0 }), {
    left: -6,
    bottom: 0,
  });
  for (const bad of [
    null,
    { left: -6, bottom: -1 },
    { left: 9, bottom: 2 },
    { left: 1, bottom: 40 },
    { left: NaN, bottom: 1 },
    { left: 4.2, bottom: 0 },
  ])
    assert.deepEqual(workView(town, bad), follow(town));
  assert.deepEqual(
    brush({ color: 5, size: 8, stamp: true, mirror: true, erase: true }),
    { color: 5, size: 8, stamp: true, mirror: true },
  );
  assert.deepEqual(
    brush({ color: "map", size: 999, stamp: 1, mirror: "false" }),
    brush(),
  );
  assert.equal(
    new Set([153, 180, 189, 198].map((id) => lanternCover(id))).size,
    4,
  );
});
test("parent annotations affect the separate sample, leaving recorded outcomes untouched", () => {
  const sample = {
    type: "attempt",
    question: {},
    correct: true,
    attemptNumber: 1,
    hintLevel: 0,
  };
  const events = [
    { ...sample, correct: false },
    sample,
    ...["我提示了", "误触"].map((parentNote) => ({ ...sample, parentNote })),
    { ...sample, attemptNumber: 2 },
    { ...sample, hintLevel: 1 },
  ];
  const snapshot = structuredClone(events);
  assert.equal(adjustedFirst(events), "1 / 2 次");
  assert.equal(adjustedFirst(events.slice(2)), "暂无记录");
  assert.deepEqual(events, snapshot);
});
test("only a full recorded utterance or a complete set of recorded sentences qualifies", () => {
  const clips = { "一起玩。": "one", "拿几件？": "two" };
  assert.deepEqual(voicePlan("一起玩。拿几件？", clips), ["one", "two"]);
  assert.deepEqual(voicePlan("一起玩。要几件？", clips), []);
  assert.deepEqual(voicePlan("一起玩。 拿几件？", clips), []);
  assert.deepEqual(
    voicePlan("一起玩。拿几件？", { ...clips, "一起玩。拿几件？": "whole" }),
    ["whole"],
  );
  assert.deepEqual(voicePlan("__proto__", clips), []);
  assert.deepEqual(
    voicePlan("一起玩。拿几件？", { ...clips, "拿几件？": "" }),
    [],
  );
  assert.deepEqual(voicePlan("“一起玩。”拿几件？", clips), []);
  assert.deepEqual(voicePlan("一起玩。……", clips), []);
  assert.deepEqual(voicePlan("一起玩。拿几件", { ...clips, 拿几件: "end" }), [
    "one",
    "end",
  ]);
  for (const id of course.keys())
    for (const q of draws(id).flat()) {
      const files = voicePlan(q.prompt, audio);
      assert(files.length, q.prompt);
      for (const file of files)
        assert(fs.existsSync("assets/audio/" + file), q.prompt);
    }
  assert.equal(voicePlan(nightInvitation, audio).length, 1);
});
test("a gap may be inside the repeat or at its end, without leaking a hidden star group", () => {
  for (const { id } of chapters[25].practice) {
    const qs = draws(id).flatMap((ds) => ds.slice(0, 2));
    const starts = [...new Map(qs.map((q) => [q.variant, q])).values()];
    assert.equal(new Set(starts.map((q) => q.answer)).size, 3);
    assert(starts.filter((q) => q.answer !== q.pattern[0]).length >= 2);
    assert.equal(starts.filter((q) => q.gap === q.pattern.length).length, 1);
    for (const q of qs) {
      const html = art(q, { ...fresh(), phase: "math" });
      assert.equal((html.match(/data-yard="demo"/g) || []).length, 1);
      assert.equal(
        (html.match(/data-yard="count"/g) || []).length,
        q.pattern.length - Number(q.gap < q.pattern.length),
      );
      assert.equal(q.answer, q.pattern[q.gap % (q.pattern.length / 2)]);
    }
  }
  for (const deck of draws(226)) {
    assert(deck.filter((q) => q.answer !== q.sequence[0]).length >= 2);
    assert.equal(deck.filter((q) => q.gap === q.sequence.length).length, 1);
    const counts = deck.slice(0, 4).map((q) => q.answer);
    assert.equal(new Set(counts).size, 3);
    assert(counts.every((n, i) => n !== counts[i - 1]));
    assert.notEqual(deck[4].answer, deck[5].answer);
  }
  const old = { ...draws(226)[0][2] };
  delete old.gap;
  old.answer = old.sequence[0];
  assert(!checkpointMath(old).includes("data-pattern-gap"));
  const oldFlower = {
    id: "A172-Q1",
    level: 172,
    variant: 0,
    version: 1,
    kind: 0,
    rule: 7,
    a: 4,
    b: 0,
    answer: 2,
  };
  const d = { ...fresh(), phase: "math", mask: 3 };
  assert(art(oldFlower, d).includes('data-yard="bloom"'));
  assert(progress(oldFlower, d));
  assert.equal(d.phase, "action");
});
test("four physical starts, a real transfer, independent trays, no adjacent arithmetic shortcut in the sharing guard", () => {
  const types = new Set();
  for (const { id } of chapters[42].practice) {
    for (const [q, second, third] of draws(id)) {
      const start = counts(q.giftStart);
      types.add(start.sort().join("/"));
      assert.notDeepEqual(start, q.answer);
      assert(second.giftStart.every((x) => x !== -1));
      assert.notDeepEqual(counts(second.giftStart), second.answer);
      assert.notDeepEqual(second.answer, q.answer);
      assert.equal(third.task, "share");
      for (const r of [q, second]) {
        const d = { ...fresh(), phase: "math", split: [...r.giftStart] };
        for (let i = 0; i < r.a; i++) {
          const [x, y] = giftPoint(d.split, i);
          const before = capture(d);
          const dest = { x: i < r.a / 2 ? 260 : 740, y: 329 };
          const g = {
            role: "gift",
            index: i,
            moved: true,
            ox: x,
            oy: y,
            start: { x: x + 24, y: y + 29 },
          };
          const { d: next, g: drag } = moveGift(d, g, dest);
          assert.deepEqual(capture(d), before);
          if (release(r, d, next, drag)) Object.assign(d, next);
          assert.equal(d.attempts, 0);
        }
        assert.deepEqual(answer(r, d), r.answer);
        assert(progress(r, d));
        assert.equal(d.phase, "action");
      }
    }
  }
  assert.equal(types.size, 4);
  for (const deck of draws(243)) {
    assert(deck.every((q) => q.scatter != null));
    assert(
      deck.some((q, i) => i > 0 && q.answer !== 1 + (deck[i - 1].answer % 4)),
    );
    assert.equal(new Set(deck.map((q) => q.answer)).size, 4);
  }
});
test("gift preview works with either centre, gap releases do not count, tapped gifts stay put", () => {
  const old = { split: [-1, -1, 0, 1] };
  const [x, y] = giftPoint(old.split, 0);
  const g = {
    role: "gift",
    index: 0,
    ox: x,
    oy: y,
    moved: true,
    start: { x, y: y - 38 },
  };
  const p = moveGift(old, g, { x: 220, y: 161 });
  assert.equal(p.g.dest, 0);
  assert.deepEqual(p.d.split, [0, -1, 0, 1]);
  assert.deepEqual(old.split, [-1, -1, 0, 1]);
  assert.equal(giftDestination(499, 316), undefined);
  assert.equal(
    moveGift(old, { ...g, moved: false }, { x, y }).d.split,
    old.split,
  );
  assert.equal(moveGift(old, { ...g }, { x: 500, y: 318 }).d.split, old.split);
});
test("moon points count once, reversible steps never commit a mathematical answer", () => {
  const q = draws(123)[0][0],
    d = { ...fresh(), phase: "math" };
  for (const [role, index, expected] of [
    ["starPoint", 4, 31],
    ["starPoint", 2, 31],
    ["moonStep", 0, 15],
    ["moonStep", 1, 31],
  ]) {
    const g = {
      role,
      index,
      start: { x: 500, y: 335 },
      ox: 500,
      oy: 335,
      moved: false,
    };
    const p = previewMove(q, d, g, g.start);
    if (release(q, d, p.d, p.g)) Object.assign(d, p.d);
    assert.equal(d.mask, expected);
    assert.equal(d.attempts, 0);
  }
  const third = draws(123)[1][2],
    lights = parcelDraft(third);
  const g = {
    role: "newLight",
    index: 1,
    ox: 500,
    oy: 391,
    start: { x: 501, y: 392 },
    moved: false,
  };
  const tap = parcelMove(third, lights, g, g.start);
  assert(parcelRelease(third, lights, tap.d, tap.g));
  assert.equal(tap.d.places[0], 1);
  assert(lights.places.every((x) => x === -1));
});

test("when the active adventure ends, return to the last unfinished one, including older saves", () => {
  const draft = (level, hour, extra = {}) => ({
    level,
    adventure: { version: 2 },
    startedAt: "2026-01-01T0" + hour + ":00:00.000Z",
    ...extra,
  });
  const runs = {
    a: draft(123, 1, { lastPlayedAt: "2026-01-01T08:30:00.000Z" }),
    b: draft(172, 3),
    c: draft(30, 7, { settled: true }),
    d: draft(3, 9, { failed: true }),
    e: draft(171, 9, { adventure: { version: 1 } }),
    f: draft(999, 9),
  };
  assert.equal(latestAdventure({ active: "b", runs }), runs.b);
  assert.equal(latestAdventure({ active: "c", runs }), runs.a);
  runs.a.settled = true;
  assert.equal(latestAdventure({ runs }), runs.b);
  runs.b.settled = true;
  assert.equal(latestAdventure({ runs }), null);
});

test("the visible stars, empty sockets and covered widths match the saved question", () => {
  let tested = 0;
  for (let level = 109; level <= 201; level++)
    for (const pair of draws(level)) {
      for (const q of pair.slice(0, 2)) {
        if (![3, 7, 9, 12].includes(q.rule) || q.giftStart) continue;
        const text = art(q, { ...fresh(), phase: "math" });
        const marks = [
          ...text.matchAll(
            /<g data-yard="count"[^>]+data-x="([^"]+)" data-y="([^"]+)">/g,
          ),
        ]
          .map((m) => [+m[1], +m[2]])
          .filter(([, y]) => y < 154);
        if (q.rule === 3) {
          const blanks =
            text.match(/r="30" fill="none" stroke="#323456"/g) || [];
          assert.equal(marks.length, q.a);
          assert.equal(blanks.length, q.answer);
          assert.equal(marks.length - blanks.length, q.b);
        } else if (q.rule === 9) {
          assert.equal(marks.filter(([, y]) => y === 48).length, q.a);
          assert.equal(marks.filter(([, y]) => y === 111).length, q.b);
          assert.equal(
            Number(
              text.match(/width="(\d+)" height="52" rx="26" fill="#a8bee9"/)[1],
            ) / 76,
            q.answer,
          );
        } else {
          assert.equal(marks.length, 2 * q.answer);
          if (q.rule === 7) {
            assert.equal(new Set(marks.map(([x]) => x)).size, marks.length);
            assert(
              marks.every(([x, y]) => x > 250 && x < 750 && y > 38 && y < 122),
            );
          } else assert.equal(new Set(marks.map(([x]) => x)).size, q.answer);
        }
        tested++;
      }
    }
  assert(tested >= 432);
});

test("night decks change the second quantity and the replay opener without duplicating pairs", () => {
  for (let level = 109; level <= 201; level++) {
    const decks = draws(level),
      seen = new Set();
    for (const deck of decks) {
      const [q, next] = deck;
      const key = q.variant + "-" + next.variant;
      assert(!seen.has(key));
      seen.add(key);
      assert.equal(next.needsAdjustment, true);
      assert.notDeepEqual(q.answer, next.answer);
      for (const r of [0, 0.5, 0.9999])
        assert.notDeepEqual(
          adventureQuestions(level, deck, () => r)[0].answer,
          q.answer,
        );
    }
    assert(seen.size >= 8);
  }
});

test("a sparse free collection can be covered, rearranged and revealed without changing the lower toy", () => {
  const q = draws(109)[0][0],
    d = { ...fresh(), mask: 0b100101 };
  const gesture = (role, index = 0) => {
    const g = {
      role,
      index,
      start: { x: 500, y: 80 },
      ox: 500,
      oy: 80,
      moved: false,
    };
    const before = structuredClone(d);
    const next = previewMove(q, d, g, g.start);
    assert.deepEqual(d, before);
    if (release(q, d, next.d, next.g)) Object.assign(d, next.d);
  };
  gesture("rearrange");
  assert.equal(d.formation, 1);
  gesture("veil");
  assert.equal(d.cloudX, positions(3, 1).at(-1)[0]);
  gesture("echoDot", 2);
  assert.equal(d.mask, 0b100101);
  gesture("bloom", 5);
  assert.equal(d.mask, 0b100101);
  gesture("bloom", 1);
  assert.equal(d.mask, 0b100111);
  assert.equal(d.cloudX ?? parkedCloud, parkedCloud);
  gesture("veil");
  assert(d.cloudX < parkedCloud);
  const before = d.operations;
  assert(progress(q, d));
  assert.equal(d.phase, "math");
  for (const key of [
    "formation",
    "cloudX",
    "discovered",
    "compared",
    "introduced",
  ])
    assert(!(key in d));
  gesture("rearrange");
  gesture("veil");
  assert.equal(d.mask, 0);
  assert.equal(d.operations, before);
  assert.equal(d.attempts, 0);
});
