import { test } from "node:test";
import assert from "node:assert/strict";
import { pageSize, toyGroups, shelfPage } from "../src/moon-pages.js";

const keys = Array.from({ length: 52 }, (_, i) => "game-" + i);
const play = (toy) => ({
  type: "pet_interact",
  part: "moon-box",
  action: "play",
  toy,
});

test("read old successful gestures in save order, with no new data, duplicates or unrelated records", () => {
  const events = [
    play("boat"),
    play("skate"),
    play("boat"),
    null,
    play("missing"),
    { ...play("snow"), action: "open" },
    { ...play("snow"), part: "outing" },
    { ...play("snow"), type: "attempt" },
    { toy: "snow" },
    play("__proto__"),
  ];
  const snapshot = structuredClone(events);
  const groups = toyGroups(["skate", "boat", "snow"], events);
  assert.deepEqual(groups, { fresh: ["snow"], played: ["boat", "skate"] });
  assert.deepEqual(events, snapshot);
  assert.deepEqual(toyGroups(["boat"]), { fresh: ["boat"], played: [] });
});

test("for every history size, only the final section contains played toys, accessible in both directions", () => {
  for (let n = 0; n <= keys.length; n++) {
    const played = keys.slice(0, n);
    const groups = toyGroups(keys, played.map(play));
    let page = shelfPage(groups);
    assert.equal(page.previous, null);
    const forward = [],
      back = [];
    for (;;) {
      assert.ok(page.keys.length > 0 && page.keys.length <= pageSize);
      assert.ok(page.keys.every((k) => played.includes(k) === page.archive));
      forward.push(...page.keys);
      assert.ok(forward.length <= keys.length);
      if (!page.next) break;
      page = shelfPage(groups, page.next);
    }
    assert.equal(page.archive, n > 0);
    assert.deepEqual(forward, [...keys.slice(n), ...played.reverse()]);
    for (;;) {
      back.unshift(...page.keys);
      if (!page.previous) break;
      page = shelfPage(groups, page.previous);
      assert.ok(back.length <= keys.length);
    }
    assert.deepEqual(back, forward);
  }
});

test("the disappearing last card clamps to the last unplayed page, then the archive", () => {
  const groups = toyGroups(keys, keys.slice(0, 4).map(play));
  assert.equal(shelfPage(groups, { index: 4 }).index, 3);
  assert.equal(shelfPage(groups, { index: 3 }).next.archive, true);
  assert.equal(shelfPage(toyGroups(keys, keys.map(play))).archive, true);
  assert.equal(shelfPage(toyGroups(keys), { archive: true }).archive, false);
});
