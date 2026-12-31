import { createHash } from "node:crypto";
import { dayKey, initial } from "../src/model.js";
import {
  housePots,
  nursery,
  ripe,
  thirsty,
  rackSize,
  maxHouses,
} from "../src/seed-catalog.js";

const rooms = (g) => [g.pots, ...(g.extraRooms || [])];
const stale = "花架变了，重新看看吧。";
const commands = ["garden.water", "garden.pick", "garden.give"];
// A visitor sees only the plant's appearance and an opaque handle, never
// fields from a backup, the precise date, bag, wallet, answers or outfit.
function tag(value) {
  return createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex")
    .slice(0, 24);
}
function picture(p, day) {
  return (
    p && {
      id: tag([p.id, p.seed]),
      seed: p.seed,
      water: p.water,
      last: p.last >= day ? day : "",
    }
  );
}
function gardenView(g, day) {
  const [pots, ...extraRooms] = rooms(g).map((r) =>
    r.map((p) => picture(p, day)),
  );
  return { day, pots, extraRooms };
}

export function gardenVisits(db, { read, fail }) {
  const gardenOf = (id) => nursery(read(id).state || initial());
  function flags(id, day) {
    const pots = rooms(gardenOf(id)).flat();
    return { dry: pots.some((p) => thirsty(p, day)), ripe: pots.some(ripe) };
  }
  function command(player, friend, d, now) {
    const day = dayKey(now),
      at = now.toISOString();
    const giving = d.action === "garden.give";
    const state = read(giving ? player.id : friend.id).state || initial();
    const g = nursery(state);
    if (giving && d.plants !== undefined) {
      const ids = d.plants;
      if (
        !Array.isArray(ids) ||
        !ids.length ||
        ids.length > rackSize * maxHouses ||
        !ids.every((id) => typeof id === "string") ||
        new Set(ids).size !== ids.length
      )
        fail(400, "请重新选花。");
      const available = new Map(
        rooms(g)
          .flat()
          .filter(ripe)
          .map((p) => [p.id, p.seed]),
      );
      return ids.map((id) => {
        if (!available.has(id)) fail(409, stale);
        return { id, seed: available.get(id), at, day };
      });
    }
    const pots = housePots(g, d.house);
    if (!pots) fail(400, "没有这间花房。");
    const all = d.action === "garden.water" && d.index === "all";
    if (
      !all &&
      !(Number.isInteger(d.index) && d.index >= 0 && d.index < pots.length)
    )
      fail(400, "请选择花盆。");
    const p = pots[d.index];
    if (!all && (!p || (giving ? p.id : picture(p, day).id) !== d.plant))
      fail(409, stale);
    if (d.action === "garden.water") {
      const plants = pots.flatMap((p, i) =>
        (all || i === d.index) && thirsty(p, day)
          ? [{ id: p.id, seed: p.seed }]
          : [],
      );
      if (!plants.length || day < g.day || day < state.pet.day)
        fail(409, stale);
      return { day, plants };
    }
    if (!ripe(p)) fail(409, stale);
    return { id: p.id, seed: p.seed, at, day };
  }

  function changeFor(row, uid) {
    const { seq, kind, name, data } = row;
    const { at, day, seed, id } = data;
    if (row.actor === uid) {
      if (kind === "garden.water") return null;
      if (kind === "garden.pick")
        return { seq, kind: "garden.harvest", seed, at, day };
      if (kind === "garden.give")
        return { seq, kind: "garden.sent", seed, id, at, day };
      throw Error("Unknown outgoing garden interaction");
    }
    if (kind === "garden.water") return { seq, kind, plants: data.plants, day };
    if (kind === "garden.pick")
      return { seq, kind: "garden.picked", seed, id, at, day };
    if (kind === "garden.give") return { seq, kind: "garden.gift", seed, name };
    throw Error("Unknown garden interaction");
  }
  return {
    commands,
    command,
    changeFor,
    flags,
    view: (id, day) => ({ garden: gardenView(gardenOf(id), day) }),
  };
}
