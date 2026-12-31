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
    const { seq, kind, name } = row,
      data = JSON.parse(row.data);
    const { at, day, seed, id } = data;
    if (row.actor === uid) {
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
  // The owner opens one picture per visitor. Its boundary is a receipt,
  // never a date: an unread weekend still makes one watering animation.
  const visits = `FROM interactions i JOIN users u ON u.id=i.actor
    WHERE i.target=? AND u.enabled=1 AND i.kind IN ('garden.water','garden.pick')`;
  const unread = db.prepare(`SELECT MAX(i.seq) AS seq,u.name,
    MAX(i.kind='garden.water') AS water, MAX(i.kind='garden.pick') AS picked
    ${visits} AND i.shown=0 GROUP BY i.actor ORDER BY seq DESC LIMIT 1`);
  const history =
    db.prepare(`SELECT i.actor,i.seq,i.shown,i.kind,u.name,i.data ${visits}
    AND (i.shown=0 OR i.shown IN (SELECT MAX(shown) FROM interactions WHERE target=? GROUP BY actor))
    ORDER BY i.seq DESC`);
  const mark =
    db.prepare(`UPDATE interactions SET shown=? WHERE target=? AND actor=?
    AND kind IN ('garden.water','garden.pick') AND seq<=? AND shown=0`);
  function reports(uid) {
    const groups = new Map();
    for (const row of history.iterate(uid, uid)) {
      const { actor, seq, shown, name, kind } = row;
      if (!groups.has(actor))
        groups.set(actor, {
          id: actor,
          through: seq,
          name,
          unread: !shown,
          water: 0,
          pots: 0,
          picked: 0,
          flowers: {},
        });
      const group = groups.get(actor);
      if (group.unread !== !shown) continue;
      const { plants, seed } = JSON.parse(row.data);
      if (kind === "garden.water") {
        group.wetSeed ??= plants[0].seed;
        group.water++;
        group.pots += plants.length;
      } else {
        group.picked++;
        group.flowers[seed] = (group.flowers[seed] || 0) + 1;
      }
    }
    return [...groups.values()].sort(
      (a, b) => Number(b.unread) - Number(a.unread),
    );
  }

  function seen(player, d) {
    // Advance only through the picture the owner actually saw. A new
    // visit between opening the picture and this ack remains unread.
    if (
      !Number.isSafeInteger(d.through) ||
      typeof d.target !== "string" ||
      !db
        .prepare(
          `SELECT 1 FROM interactions WHERE seq=? AND target=? AND actor=?
          AND kind IN ('garden.water','garden.pick')`,
        )
        .get(d.through, player.id, d.target)
    )
      fail(400, "无效的来访记录。");
    mark.run(d.through, player.id, d.target, d.through);
  }
  return {
    commands,
    command,
    changeFor,
    flags,
    reports,
    seen,
    notice: (uid) => unread.get(uid) || null,
    view: (id, day) => ({ garden: gardenView(gardenOf(id), day) }),
  };
}
