import test from "node:test";
import assert from "node:assert/strict";
import { initial, startParty } from "../src/model.js";
import { partyPlay, completeParty, replayParty } from "../src/party-model.js";
import fs from "node:fs";

test("new paid play, completion, free replay and interrupted replay never duplicate ledger or memories", () => {
  const s = initial();
  s.balance = 60;
  assert.ok(startParty(s, "birthday"));
  const id = s.party.id;
  const d = partyPlay(s.party);
  d.fruit.push({ kind: 0, x: 450, y: 330 });
  d.out = [0, 1, 2];
  completeParty(s);
  completeParty(s);
  assert.equal(s.memories.length, 1);
  assert.equal(s.memories[0].id, id);
  replayParty(s.party);
  assert.equal(d.phase, "candles");
  assert.equal(d.fruit.length, 1);
  assert.equal(startParty(s, "dinner"), false);
  assert.equal(s.balance, 48);
  assert.equal(s.ledger.length, 2);
  const restored = JSON.parse(JSON.stringify(s));
  assert.deepEqual(partyPlay(restored.party), d);
  completeParty(restored);
  assert.equal(restored.memories.length, 1);
  assert.equal(restored.balance, 48);
  replayParty(restored.party, true);
  assert.equal(restored.party.play.phase, "decorate");
  assert.equal(restored.party.play.fruit.length, 1);
});

test("every new rabbit instruction ships a local Mandarin recording", () => {
  const manifest = JSON.parse(
    fs.readFileSync("assets/audio/manifest.json", "utf8"),
  );
  const party = fs
    .readFileSync("src/party-play.js", "utf8")
    .split("export const PARTY_LINES = {")[1]
    .split("};")[0];
  const bubble = fs.readFileSync("src/pet-bubbles.js", "utf8");
  const lines = [...party.matchAll(/: "([^"]+)"/g)].map((m) => m[1]);
  lines.push(bubble.match(/export const BUBBLE_LINE =\s*"([^"]+)"/)[1]);
  assert.ok(lines.length >= 6);
  for (const line of lines) {
    assert.ok(manifest[line], line);
    assert.ok(fs.statSync(`assets/audio/${manifest[line]}`).size > 500);
  }
});
