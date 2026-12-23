import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { initial, validBackup } from "../src/model.js";
import { wardrobe, wardrobeItems, itemIcon } from "../src/wardrobe-art.js";
import {
  keepOutfit,
  removeWear,
  wardrobePages,
} from "../src/wardrobe-model.js";
import { stories } from "../src/starlight/marks.js";
import {
  createStudio,
  slots,
  studioLook,
  studioPages,
  tryPiece,
  wornLook,
} from "../src/starlight/studio-model.js";
import { dropPosition, strokeAfter } from "../src/starlight/motion.js";
import { fittingLines } from "../src/starlight/lines.js";

const sum = (list) => list.reduce((n, o) => n + o.price, 0);
const fresh = (category) => wardrobe[category].filter((o) => o.starlight);

test("40 new themes deliver 200 pieces per original category, plus 40 separate scarves", () => {
  assert.equal(stories.length, 40);
  assert.equal(new Set(stories.map((t) => t.key)).size, 40);
  assert.equal(
    new Set(stories.map((t) => t.icon.replace(/#[a-f0-9]{6}/gi, ""))).size,
    40,
  );
  const items = Object.values(wardrobeItems);
  assert.equal(items.length, 1450);
  assert.equal(sum(items.filter((o) => !o.starlight)), 2800);
  assert.equal(sum(items), 4952);
  for (const [cat, total, cost, prices] of [
    ["clothes", 2062, 880, [5, 4, 4, 4, 5]],
    ["jewelry", 1220, 520, [3, 2, 3, 2, 3]],
    ["shoes", 1598, 680, [4, 3, 3, 3, 4]],
    ["scarves", 72, 72, [1, 2, 2, 2, 2]],
  ]) {
    const added = fresh(cat);
    assert.equal(added.length, cat === "scarves" ? 40 : 200);
    assert.equal(sum(added), cost);
    assert.equal(sum(wardrobe[cat]), total);
    assert.equal(new Set(added.map((o) => o.name)).size, added.length);
    // Detect accidental recolours. Each variant has some distinct tailoring,
    // embroidery or fastening even after removing its id and colour palette.
    const shapes = added.map((o) =>
      itemIcon(o.id)
        .replaceAll(o.id, "")
        .replace(/#[a-f0-9]{3,8}/gi, ""),
    );
    assert.equal(new Set(shapes).size, added.length);
    const former = new Set(
      wardrobe[cat].filter((o) => !o.starlight).map((o) => o.name),
    );
    for (const o of added) {
      assert.equal(wardrobeItems[o.id], o);
      assert.equal(o.id, `${cat}-${o.theme.key}-${o.cut}`);
      assert.ok(!former.has(o.name), o.name);
      assert.equal(o.price, prices[cat === "scarves" ? o.theme.detail : o.cut]);
      assert.match(itemIcon(o.id), new RegExp('data-wear-item="' + o.id + '"'));
      assert.doesNotMatch(itemIcon(o.id), /undefined|NaN|Infinity/);
    }
    assert.deepEqual(
      studioPages(cat)
        .slice(0, cat === "scarves" ? 8 : 40)
        .flat(),
      added,
    );
    assert.equal(wardrobe[cat].length, studioPages(cat).flat().length);
  }
  for (const slot of ["head", "ear", "neck", "chest", "wrist"])
    assert.equal(fresh("jewelry").filter((o) => o.slot === slot).length, 40);
  for (const id of ["sky", "peach", "plum"])
    assert.equal(wardrobeItems[id].slot, "clothes");
});

test("all 450 looks match by theme, include each themed item once and work with a sold-out shop", () => {
  const looks = studioPages("sets").flat();
  assert.equal(looks.length, 450);
  assert.equal(looks.filter((o) => o.pieces[0].starlight).length, 200);
  assert.equal(new Set(looks.map((o) => o.id)).size, 450);
  const s = initial();
  s.pet.wardrobe = Object.keys(wardrobeItems);
  const before = structuredClone(s);
  const model = createStudio(s.pet);
  for (const cat of Object.keys(wardrobe)) {
    assert.equal(wardrobePages(s, cat, false).length, 0);
    assert.equal(studioPages(cat).flat().length, wardrobe[cat].length);
  }
  const used = [];
  for (const look of looks) {
    assert.deepEqual(
      look.pieces.map((o) => o.category),
      ["clothes", "jewelry", "shoes"],
    );
    assert.ok(look.pieces.every((o) => o.theme.key === look.theme.key));
    model.choose(look);
    assert.deepEqual(
      Object.values(model.look),
      look.pieces.map((o) => o.id),
    );
    used.push(...Object.values(model.look));
    assert.ok(model.groups[model.page].includes(look));
    assert.equal(wardrobeItems[look.id], undefined);
    assert.equal(keepOutfit(s, look.id), false);
  }
  assert.equal(new Set(used).size, 1350);
  assert.deepEqual(s, before);
});

test("a two-way trip across tabs preserves the theme, including scarves and original racks", () => {
  const model = createStudio(initial().pet);
  for (let i = 0; i < 90; i++) {
    model.browse("sets");
    model.turn(i);
    const key = model.groups[model.page][0].theme.key;
    for (const cat of ["jewelry", "clothes", "shoes"]) {
      model.browse(cat);
      assert.equal(model.page, i);
      assert.equal(model.groups[i].find((o) => o.theme).theme.key, key);
    }
    model.browse("scarves");
    assert.equal(model.page, i < 40 ? Math.floor(i / 5) : 0);
    if (i < 40) {
      const scarf = model.groups[model.page].find((o) => o.theme.key === key);
      model.choose(scarf);
    }
    model.browse("sets");
    assert.equal(model.page, i);
  }
  model.browse("scarves");
  model.turn(7);
  model.choose(model.groups[7][4]);
  model.browse("shoes");
  assert.equal(model.page, 39);
  const withOld = createStudio({}, wardrobeItems.berry);
  withOld.browse("clothes");
  assert.ok(withOld.groups[withOld.page].includes(wardrobeItems.berry));
});

test("mixed old and new pieces fill eight slots without writing, and remove and undo are reversible", () => {
  const s = initial();
  s.pet.wardrobe = ["sky", "jewelry-pearl", "future", "sky"];
  s.pet.outfit = "sky";
  s.pet.accessories = {
    neck: "jewelry-pearl",
    future: "future",
    head: "__proto__",
  };
  const snapshot = structuredClone(s);
  const model = createStudio(s.pet, wardrobeItems.berry);
  assert.equal(model.look.clothes, "berry");
  model.undo();
  assert.deepEqual(model.look, { clothes: "sky", neck: "jewelry-pearl" });
  for (const id of [
    "scarves-lotus-0",
    "shoes-mary",
    "jewelry-chime-deer-0",
    "jewelry-bear-1",
    "jewelry-sleigh-3",
    "jewelry-stocking-4",
  ])
    model.choose(wardrobeItems[id]);
  const full = structuredClone(model.look);
  assert.deepEqual(Object.keys(full).sort(), [...slots].sort());
  assert.deepEqual(studioLook(wornLook(full)), full);
  for (const slot of slots) {
    model.focusSlot(slot);
    assert.equal(model.focus.id, full[slot]);
    model.remove(slot);
    assert.equal(model.look[slot], undefined);
    model.undo();
    assert.deepEqual(model.look, full);
    assert.equal(model.focus.id, full[slot]);
  }
  const set = studioPages("sets")[0][3];
  model.choose(set);
  assert.deepEqual(Object.keys(model.look).sort(), [
    "chest",
    "clothes",
    "scarf",
    "shoes",
  ]);
  assert.equal(model.look.scarf, "scarves-lotus-0");
  model.choose(set);
  model.undo();
  assert.deepEqual(model.look, full);
  assert.deepEqual(s, snapshot);
  assert.ok(validBackup(JSON.parse(JSON.stringify(s))));
  assert.deepEqual(tryPiece({}, wardrobeItems.berry), { clothes: "berry" });
});

test("undo is bounded and never removes a saved purchase", () => {
  const s = initial();
  assert.ok(keepOutfit(s, "scarves-chime-deer-0"));
  assert.equal(s.balance, 2);
  assert.equal(keepOutfit(s, "scarves-snow-pal-0"), false);
  const model = createStudio(s.pet);
  for (const scarf of fresh("scarves")) model.choose(scarf);
  let n = 0;
  while (model.canUndo) {
    model.undo();
    n++;
  }
  assert.equal(n, 24);
  assert.equal(s.pet.accessories.scarf, "scarves-chime-deer-0");
  const ledger = structuredClone(s.ledger);
  removeWear(s, "scarf");
  assert.ok(keepOutfit(s, "scarves-chime-deer-0"));
  assert.deepEqual(s.ledger, ledger);
  for (const id of ["scarves-snow-pal-0", "jewelry-bear-2", "sky"]) {
    s.balance += wardrobeItems[id].price;
    assert.ok(keepOutfit(s, id));
  }
  assert.equal(s.pet.accessories.scarf, "scarves-snow-pal-0");
  assert.equal(s.pet.accessories.neck, "jewelry-bear-2");
  assert.equal(s.pet.outfit, "sky");
  assert.equal(s.balance, 2);
  removeWear(s, "scarf");
  assert.deepEqual(s.pet.accessories, { neck: "jewelry-bear-2" });
  assert.equal(s.pet.outfit, "sky");
  assert.ok(validBackup(JSON.parse(JSON.stringify(s))));
});

test("finger and lifted sample both count, with no offscreen drop or lag on reversing wind", () => {
  const mirror = { left: 46, top: 130, right: 340, bottom: 490 };
  const pos = (x, y) => dropPosition(x, y, mirror, 1024, 650);
  assert.equal(pos(200, 130).hit, true);
  assert.equal(pos(200, 540).hit, true);
  assert.equal(pos(354, 360).hit, true);
  assert.equal(pos(355, 360).hit, false);
  assert.equal(pos(200, 557).hit, false);
  assert.equal(pos(-1, 330).hit, false);
  assert.deepEqual(pos(990, 10), { cx: 964, cy: 54, hit: false });
  assert.equal(strokeAfter(87, 20), 96);
  assert.equal(strokeAfter(96, -6), -6);
  assert.equal(strokeAfter(-54, -99), -96);
  assert.equal(strokeAfter(-48, 0), -48);
});

test("every fitting instruction has its own local Mandarin clip", () => {
  const manifest = JSON.parse(
    readFileSync("assets/audio/manifest.json", "utf8"),
  );
  const lines = JSON.parse(readFileSync("assets/audio/lines.json", "utf8"));
  const clips = Object.values(fittingLines).map((line) => {
    assert.ok(lines.includes(line));
    assert.match(manifest[line], /^[a-f0-9]{16}\.mp3$/);
    assert.ok(statSync("assets/audio/" + manifest[line]).size > 1500);
    return manifest[line];
  });
  assert.equal(new Set(clips).size, 8);
});
