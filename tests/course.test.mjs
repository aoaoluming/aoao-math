import assert from "node:assert/strict";
import test from "node:test";
import { levels } from "../src/content.js";
import {
  adventureQuestions,
  adventureQuestionVariants,
  newAdventure,
} from "../src/adventure-model.js";
import {
  chapters,
  checkpoints,
  course,
  isCheckpoint,
  skills,
  skillLabels,
  starCycles,
} from "../src/course.js";
import { displayLevel, formerNumber } from "../src/level-order.js";
import { firstChapter, shelfList } from "../src/level-order.js";
import { initial, finish, validBackup } from "../src/model.js";
import { checkpointMath } from "../src/checkpoint-art.js";
import {
  checkpointQuestion,
  sides,
  symbols,
  directions,
  pipes,
  sizes,
  routesFor,
} from "../src/checkpoint-model.js";
import {
  answerGarden,
  resolveGardenThrow,
  nextGardenQuestion,
  currentGardenQuestion,
  countGardenCarrot,
  failGarden,
} from "../src/garden-challenge-model.js";

test("50 chapters each review four distinct games, without reusing any of the previous storage ids", () => {
  assert.equal(chapters.length, 50);
  assert.deepEqual(
    [...course.keys()].sort((a, b) => a - b),
    Array.from({ length: 250 }, (_, i) => i + 1),
  );
  for (const [i, c] of chapters.entries()) {
    assert.equal(c.number, i + 1);
    assert.equal(c.practice.length, 4);
    const members = levels.slice(5 * i, 5 * i + 5);
    assert.deepEqual(
      members.map((m) => m.id),
      [...c.practice.map((m) => m.id), c.gate],
    );
    assert.deepEqual(
      members.map((m) => isCheckpoint(m.id)),
      [false, false, false, false, true],
    );
    assert.ok(
      c.practice.every((m) => m.id <= 201 && m.id !== 63 && skills[m.skill]),
    );
    assert.equal(displayLevel(c.gate), (i + 1) * 5);
    assert.equal(new Set(routesFor(c.gate)).size, 3);
  }
  assert.equal(chapters[6].gate, 63);
  assert.equal(formerNumber(63), 35);
  assert.equal(displayLevel(63), 35);
  assert.equal(formerNumber(109), 109);
  assert.equal(displayLevel(109), 6);
});

test("existing paid records still move to the back in reward-first mode, incomplete adventures resume in their chapter", () => {
  const s = initial();
  s.runs.old = { level: 177, id: "old", settled: true, reward: 4 };
  s.ledger.push({ id: "first", kind: "first", level: 109, amount: 4 });
  s.completed[109] = 1;
  s.active = "active";
  s.runs.active = { id: s.active, level: 108, settled: false };
  const frozen = structuredClone(s);
  assert.equal(firstChapter(levels, s), 24);
  assert.deepEqual(
    shelfList(levels, s, "rewards")
      .slice(-2)
      .map((l) => l.id),
    [109, 177],
  );
  assert.equal(shelfList(levels, s, "challenges").length, 50);
  assert.equal(shelfList(levels, s, "night").length, 93);
  assert.deepEqual(s, frozen);
  for (const [key, types] of [
    ["add", ["add", "more"]],
    ["sub", ["sub", "less"]],
    ["pattern", ["pattern", "spacing", "order"]],
  ]) {
    const list = shelfList(levels, s, key);
    assert(list.length >= 5 && list.length % 5 === 0);
    list.forEach(({ id }, i) => {
      if (i % 5 === 4) {
        assert.deepEqual(
          checkpoints.get(id).practice.map((x) => x.id),
          list.slice(i - 4, i).map((x) => x.id),
        );
      } else assert.ok(types.includes(course.get(id).skill));
    });
  }
  assert.equal(finish(s, { id: "again", level: 109 }), 2);
  assert.ok(validBackup(s));
});

test("finishing a chapter reached from the map advances nearby instead of jumping to the first chapter", () => {
  const s = initial();
  s.active = "current";
  const r = (s.runs.current = { level: 243, settled: true });
  const complete = (number) => {
    const c = chapters[number - 1];
    for (const { id } of c.practice) s.completed[id] = 1;
    s.completed[c.gate] = 1;
  };
  assert.equal(firstChapter(levels, s), 42);
  complete(43);
  assert.equal(firstChapter(levels, s), 43);
  complete(44);
  assert.equal(firstChapter(levels, s), 44);
  r.failed = true;
  assert.equal(firstChapter(levels, s), 42);
  r.failed = false;
  r.level = 250;
  complete(50);
  assert.equal(firstChapter(levels, s), 0);
  for (const c of chapters) complete(c.number);
  assert.equal(firstChapter(levels, s), 49);
});

function derive(q) {
  const { skill, a, b } = q;
  switch (skill) {
    case "add":
    case "more":
      return a + b;
    case "sub":
    case "less":
    case "fill":
    case "hidden":
    case "diff":
    case "balance":
      return a - b;
    case "count":
    case "countPairs":
    case "group":
    case "match":
    case "measure":
      return a;
    case "double":
      return a * 2;
    case "units":
    case "halves":
    case "share":
      return a;
    case "record":
    case "sort":
      return q.sequence.filter((s) => s === q.focus).length;
    case "pattern": {
      const period = [2, 3].find((k) =>
        q.sequence.every((s, i) => s === q.sequence[i % k]),
      );
      assert.ok(period);
      return q.sequence[(q.gap ?? q.sequence.length) % period];
    }
    case "order":
      return q.sequence[q.which - 1];
    case "extra":
      return b;
    case "spacing":
    case "cover":
      return new Set(q.gaps).size;
    case "compare":
      return sides[a > b ? 0 : a === b ? 1 : 2];
    case "longer":
      return sizes[q.widths.indexOf(Math.max(...q.widths))];
    case "fit":
      return sizes[q.target];
    case "mirror":
      return directions[4 - q.dir];
    case "turn":
      return directions[q.dir];
    case "pipe":
      return pipes[q.joint];
    case "pair":
      return q.match;
    default:
      throw Error(skill);
  }
}
function face(q) {
  return JSON.stringify([
    q.skill,
    q.a,
    q.b,
    q.answer,
    q.sequence,
    q.target,
    q.gaps,
  ]);
}
for (const { number, practice, gate } of chapters.filter(
  (c) => c.gate !== 63,
)) {
  test(
    "chapter " +
      number +
      " reviews only its four sources and every pictured problem has one valid answer",
    () => {
      const sources = new Map(practice.map((p) => [p.id, p.skill]));
      const decks = adventureQuestionVariants(gate);
      assert.equal(decks.length, 8);
      for (const [v, deck] of decks.entries()) {
        assert.equal(deck.length, 6);
        assert.deepEqual(
          new Set(deck.slice(0, 4).map((q) => q.sourceLevel)),
          new Set(sources.keys()),
        );
        assert.equal(
          new Set(deck.map((q) => q.options.indexOf(q.answer))).size >= 2,
          true,
        );
        for (let i = 0; i < 24; i++) {
          const q = checkpointQuestion(gate, i, v);
          assert.equal(q.skill, sources.get(q.sourceLevel));
          assert.equal(q.options.length, 3);
          assert.equal(new Set(q.options).size, 3);
          assert(q.options.includes(q.answer));
          assert.equal(q.answer, derive(q), JSON.stringify(q));
          if (q.skill === "compare") assert.equal(q.options[1], "一样多");
          if (typeof q.answer === "number")
            assert(
              q.options.every((n) => Number.isInteger(n) && n >= 0 && n <= 10),
            );
          const html = checkpointMath(q);
          assert(!/NaN|undefined|Infinity/.test(html));
          assert.equal(html.match(/data-garden-answer=/g).length, 3);
          if (i < 6) assert.deepEqual(q, deck[i]);
          if (i)
            assert.notEqual(face(q), face(checkpointQuestion(gate, i - 1, v)));
        }
        const next = adventureQuestions(gate, deck, () => 0.5);
        assert.notDeepEqual(deck.map(face), next.map(face));
      }
    },
  );
}

test("the night pattern checkpoint starts with the same quantity groups, then applies each grouping to shapes", () => {
  const group = chapters[25];
  assert.deepEqual(skillLabels(group.gate), ["数量规律", "图形规律"]);
  const practice = group.practice.flatMap(({ id }) =>
    adventureQuestionVariants(id).map(([q]) => q.pattern),
  );
  for (const qs of adventureQuestionVariants(group.gate)) {
    for (const [i, q] of qs.entries()) {
      assert.equal(q.quantity, i < 4);
      const svg = checkpointMath(q);
      if (q.quantity) {
        assert(
          practice.some(
            (pattern) => JSON.stringify(q.sequence) === JSON.stringify(pattern),
          ),
        );
        assert.deepEqual([...q.options].sort(), [1, 2, 3]);
        const cells = Array.from(svg.matchAll(/data-star-cell="(\d+)"/g), (m) =>
          Number(m[1]),
        );
        assert.equal(svg.match(/data-pattern-gap=/g)?.length, 1);
        assert.ok(q.gap >= q.period && q.gap <= q.sequence.length);
        assert.deepEqual(cells, [
          ...q.sequence.filter((_, j) => j !== q.gap),
          ...q.options,
        ]);
      } else {
        const earlier = qs[i - 2];
        assert.equal(q.period, earlier.period);
        assert.equal(q.gap, earlier.gap);
        const samePositions = (seq) => seq.map((v) => seq.indexOf(v));
        assert.deepEqual(
          samePositions(q.sequence),
          samePositions(earlier.sequence),
        );
        assert(!svg.includes("data-star-cell"));
      }
    }
    assert(qs.some((q) => q.sequence[0] !== q.answer));
    assert(qs.some((q) => q.gap === q.sequence.length));
    assert.equal(
      new Set(qs.slice(0, 4).map((q) => String(q.sequence))).size,
      starCycles.length,
    );
  }
});

test("arithmetic counts each touched carrot once, skips removed items and resets on the next problem", () => {
  for (const { gate } of chapters.filter(({ number }) =>
    [3, 4, 32, 33].includes(number),
  )) {
    for (const deck of adventureQuestionVariants(gate)) {
      for (const q of deck) {
        const run = {
          level: gate,
          questions: [q, q],
          adventure: newAdventure(gate),
        };
        const total = q.op === "add" ? q.a + q.b : q.a;
        const positions = [
          ...checkpointMath(q).matchAll(/data-garden-count="(\d+)"/g),
        ].map((m) => +m[1]);
        assert.deepEqual(
          positions,
          Array.from({ length: total }, (_, i) => i),
        );
        assert.equal(countGardenCarrot(run, q.answer), null);
        for (let i = 0; i < q.answer; i++) {
          const index = q.answer - 1 - i;
          assert.deepEqual(countGardenCarrot(run, index), {
            ordinal: i + 1,
            fresh: true,
          });
          assert.deepEqual(countGardenCarrot(structuredClone(run), index), {
            ordinal: i + 1,
            fresh: false,
          });
        }
        const state = run.adventure.garden;
        assert.equal(state.phase, "question");
        assert.equal(state.lives, 4);
        const html = checkpointMath(q, state.counted);
        assert.equal(html.match(/data-garden-ordinal=/g).length, q.answer);
        assert.equal(answerGarden(run, q.answer).correct, true);
        assert.equal(countGardenCarrot(run, 0), null);
        assert(resolveGardenThrow(run, true));
        assert(nextGardenQuestion(run));
        assert.equal(state.counted, undefined);
      }
    }
  }
});

test("checkpoint continuation, failed shots, four stolen carrots and one-time reward are separate from the wallet", () => {
  const s = initial();
  function start(level) {
    const run = {
      id: "run" + Object.keys(s.runs).length,
      level,
      adventure: newAdventure(level),
      questions: adventureQuestions(level, [], () => 0.27),
      step: 0,
      settled: false,
    };
    s.active = run.id;
    s.runs[run.id] = run;
    return run;
  }
  for (const { gate } of chapters) {
    const fail = start(gate),
      before = s.balance;
    for (let i = 0; i < 4; i++) {
      const q = currentGardenQuestion(fail);
      assert.equal(answerGarden(fail, ""), null);
      const res = answerGarden(
        fail,
        q.options.find((x) => x !== q.answer),
      );
      assert.equal(res.correct, false);
      assert.equal(answerGarden(fail, q.answer), null);
      assert(nextGardenQuestion(fail));
    }
    assert(failGarden(fail));
    assert.equal(finish(s, fail), 0);
    assert.equal(s.balance, before);
    assert(!s.completed[gate]);
    const win = start(gate);
    for (let i = 0; i < 10; i++) {
      const q = currentGardenQuestion(win);
      assert(answerGarden(win, q.answer).correct);
      assert.equal(answerGarden(win, q.answer), null);
      const copy = JSON.parse(JSON.stringify(win));
      assert.equal(copy.adventure.garden.phase, "loaded");
      assert.deepEqual(currentGardenQuestion(copy), q);
      assert(resolveGardenThrow(win, i >= 4));
      assert(!resolveGardenThrow(win, true));
      assert(nextGardenQuestion(win));
    }
    assert.equal(win.adventure.garden.lives, 4);
    assert.equal(win.adventure.garden.phase, "won");
    assert.equal(finish(s, win), 4);
    assert.equal(finish(s, win), 0);
    assert.equal(s.ledger.filter((l) => l.id === win.id).length, 1);
  }
  assert.equal(s.balance, 203);
  const repeats = chapters.map(({ gate }) => finish(s, start(gate)));
  assert.equal(
    repeats.reduce((a, b) => a + b),
    8,
  );
});
