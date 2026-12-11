import test from "node:test";
import assert from "node:assert/strict";
import { initial, startParty } from "../src/model.js";
import { partyPlay, completeParty } from "../src/party-model.js";
import {
  openParty,
  savedParty,
  addCream,
  moveGift,
} from "../src/party-studio-model.js";
test("birthday and unfinished dinner keep separate paid checkpoints and free resumes", () => {
  const s = initial();
  s.balance = 60;
  startParty(s, "dinner");
  const dinner = s.party.id;
  partyPlay(s.party).stirred = 123;
  assert.equal(openParty(s, "birthday").paid, 12);
  const id = s.party.id;
  const d = partyPlay(s.party);
  d.fruit.push({ kind: 3, x: 450, y: 330 });
  addCream(d, [{ x: 500, y: 330 }], 1);
  d.giftOpen = true;
  moveGift(d, 0, 1);
  assert.equal(s.balance, 42);
  assert.equal(openParty(s, "dinner").paid, 0);
  assert.equal(s.party.id, dinner);
  assert.equal(s.party.play.stirred, 123);
  assert.equal(openParty(s, "birthday").paid, 0);
  assert.equal(s.party.id, id);
  assert.equal(s.party.play.icing.length, 1);
  assert.equal(s.party.play.gifts[0], 1);
  assert.equal(openParty(s, "birthday", true).paid, 0);
  assert.equal(s.ledger.length, 3);
  completeParty(s);
  assert.equal(openParty(s, "birthday", true).paid, 12);
  assert.equal(s.balance, 30);
  assert.equal(s.partyAlbums[id].play.fruit[0].kind, 3);
  assert.equal(s.memories.length, 1);
});
test("paid historic birthday photo is recoverable after old code replaced current party with dinner", () => {
  const s = initial();
  s.balance = 60;
  startParty(s, "birthday");
  const id = s.party.id;
  partyPlay(s.party);
  completeParty(s);
  s.memories[0].fruit = [{ kind: 1, x: 480, y: 330 }];
  delete s.memories[0].partySnapshot;
  startParty(s, "dinner");
  const balance = s.balance,
    ledger = s.ledger.length;
  assert.equal(savedParty(s, "birthday").id, id);
  assert.equal(openParty(s, "birthday").paid, 0);
  assert.equal(s.party.play.fruit.length, 1);
  assert.equal(s.balance, balance);
  assert.equal(s.ledger.length, ledger);
  assert.equal(s.memories.length, 1);
});
test("unaffordable switching and prototype names do not disturb the current party or ledger", () => {
  const s = initial();
  s.balance = 10;
  startParty(s, "dinner");
  partyPlay(s.party).stirred = 88;
  const old = structuredClone(s);
  assert.equal(openParty(s, "birthday"), false);
  assert.equal(openParty(s, "__proto__"), false);
  assert.deepEqual(s, old);
});
test("cream can be repainted without unbounded saved points and gifts exchange without duplication", () => {
  const d = { icing: [], gifts: [null, null, null] };
  addCream(
    d,
    [
      { x: 0, y: 0 },
      { x: 500, y: 330 },
    ],
    0,
  );
  assert.equal(d.icing.length, 1);
  addCream(d, [{ x: 500, y: 330 }], 2);
  assert.equal(d.icing.length, 1);
  assert.equal(d.icing[0].color, 2);
  for (let y = 250; y < 410; y += 2)
    for (let x = 300; x < 720; x += 2) addCream(d, [{ x, y }], 1);
  assert.ok(d.icing.length <= 320);
  assert.deepEqual(JSON.parse(JSON.stringify(d)), d);
  moveGift(d, 0, 1);
  moveGift(d, 1, 1);
  assert.deepEqual(d.gifts, [null, 1, null]);
  moveGift(d, 1, null);
  assert.deepEqual(d.gifts, [null, null, null]);
  assert.equal(moveGift(d, 4, 0), false);
});

test("completed unphotographed artwork and an unfinished newer party remain reachable by id", () => {
  const s = initial();
  s.balance = 70;
  openParty(s, "birthday");
  const first = s.party.id;
  partyPlay(s.party).fruit = [{ kind: 2, x: 500, y: 330 }];
  addCream(s.party.play, [{ x: 510, y: 330 }], 2);
  s.party.play.giftOpen = true;
  moveGift(s.party.play, 0, 1);
  completeParty(s);
  assert.equal(s.memories[0].partySnapshot.play.fruit[0].kind, 2);
  openParty(s, "birthday", true);
  const newer = s.party.id;
  partyPlay(s.party).fruit = [{ kind: 3, x: 450, y: 330 }];
  const balance = s.balance,
    ledger = s.ledger.length;
  assert.equal(openParty(s, "birthday", false, first).paid, 0);
  assert.equal(s.party.play.fruit[0].kind, 2);
  assert.equal(s.party.play.gifts[0], 1);
  assert.equal(s.party.play.giftOpen, true);
  assert.equal(openParty(s, "birthday", false, newer).paid, 0);
  assert.equal(s.party.play.fruit[0].kind, 3);
  assert.equal(s.balance, balance);
  assert.equal(s.ledger.length, ledger);
  assert.equal(openParty(s, "birthday", false, "missing"), false);
});
test("old gift photos without explicit lid state recover an open box when toys are in paws", () => {
  const s = initial();
  s.balance = 50;
  startParty(s, "birthday");
  const id = s.party.id;
  partyPlay(s.party);
  completeParty(s);
  delete s.memories[0].partySnapshot;
  s.memories[0].gifts = [0, 1, 2];
  delete s.party;
  const old = savedParty(s, "birthday", id);
  assert.equal(old.play.giftOpen, true);
  assert.deepEqual(old.play.gifts, [0, 1, 2]);
});

test("an explicit archived id is always a free restore even with a stale new-party flag", () => {
  const s = initial();
  s.balance = 70;
  openParty(s, "birthday");
  const old = s.party.id;
  partyPlay(s.party);
  completeParty(s);
  openParty(s, "birthday", true);
  const unfinished = s.party.id;
  partyPlay(s.party).fruit = [{ kind: 3, x: 500, y: 330 }];
  const balance = s.balance,
    ledger = s.ledger.length;
  assert.equal(openParty(s, "birthday", true, old).paid, 0);
  assert.equal(s.balance, balance);
  assert.equal(s.ledger.length, ledger);
  assert.equal(openParty(s, "birthday", false, unfinished).paid, 0);
  assert.equal(s.party.play.fruit[0].kind, 3);
});
