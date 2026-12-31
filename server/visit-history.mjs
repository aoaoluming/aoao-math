// One picture per visitor until the owner opens it. Keep totals, never
// a list of taps, dates or plant IDs. The newest flower is shown first.
export const visitLimit = 8;

function total(parts) {
  const sum = {
    through: parts[0].through,
    water: 0,
    pots: 0,
    picked: 0,
    flowers: {},
  };
  for (const part of parts) {
    sum.water += part.water;
    sum.pots += part.pots;
    sum.picked += part.picked;
    if (part.water) sum.wetSeed ??= part.wetSeed;
    for (const [seed, n] of Object.entries(part.flowers))
      sum.flowers[seed] = (sum.flowers[seed] || 0) + n;
  }
  return sum;
}

export function visitHistory(db, fail) {
  db.exec(`CREATE TABLE IF NOT EXISTS interactions(
    seq INTEGER PRIMARY KEY, actor TEXT NOT NULL REFERENCES users(id),
    target TEXT NOT NULL REFERENCES users(id), shown INTEGER NOT NULL,
    data TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS visits_recent ON interactions(target,seq);`);
  const current = db.prepare(
    "SELECT seq,data FROM interactions WHERE target=? AND actor=? AND shown=?",
  );
  const write = db.prepare(`INSERT INTO interactions VALUES(?,?,?,?,?)
    ON CONFLICT(seq) DO UPDATE SET shown=excluded.shown,data=excluded.data`);
  const remove = db.prepare("DELETE FROM interactions WHERE seq=?");
  const trim = db.prepare(`DELETE FROM interactions WHERE target=? AND seq IN
    (SELECT seq FROM interactions WHERE target=? ORDER BY seq DESC LIMIT -1 OFFSET ?)`);
  const history = db.prepare(`SELECT i.*,u.name FROM interactions i
    JOIN users u ON u.id=i.actor WHERE i.target=? AND u.enabled=1 ORDER BY i.seq DESC`);

  function record({ seq, actor, target, kind, data, shown = 0 }) {
    if (kind !== "garden.water" && kind !== "garden.pick") return;
    const row = current.get(target, actor, shown);
    const parts = row ? JSON.parse(row.data) : [];
    const next =
      kind === "garden.water"
        ? {
            through: seq,
            water: 1,
            pots: data.plants.length,
            wetSeed: data.plants[0].seed,
            picked: 0,
            flowers: {},
          }
        : {
            through: seq,
            water: 0,
            pots: 0,
            picked: 1,
            flowers: { [data.seed]: 1 },
          };
    if (parts.length && !parts[0].offered) parts[0] = total([next, parts[0]]);
    else parts.unshift(next);
    // Only a list already returned to a device needs a boundary for a
    // delayed 'seen'. Repeated polling without a new action adds nothing.
    if (parts.length > visitLimit)
      parts.push({ ...total(parts.splice(-2)), offered: true });
    if (row) remove.run(row.seq);
    write.run(seq, actor, target, shown, JSON.stringify(parts));
    if (!row) trim.run(target, target, visitLimit);
  }

  function reports(uid) {
    const fresh = [],
      old = [];
    for (const row of history.all(uid)) {
      const { actor, name, shown, seq } = row;
      const parts = JSON.parse(row.data);
      if (!shown && !parts[0].offered) {
        parts[0].offered = true;
        write.run(seq, actor, uid, 0, JSON.stringify(parts));
      }
      (shown ? old : fresh).push({
        id: actor,
        name,
        unread: !shown,
        ...total(parts),
      });
    }
    // The automatic presentation contains only new pictures. The replay
    // button can also page through earlier, already opened batches.
    return fresh.length ? { reports: fresh, history: old } : { reports: old };
  }

  function seen(player, { target: actor, through }) {
    const uid = player.id;
    if (
      !Number.isSafeInteger(through) ||
      through < 1 ||
      typeof actor !== "string"
    )
      fail(400, "无效的来访记录。");
    if (current.get(uid, actor, through)) return;
    const row = current.get(uid, actor, 0);
    const parts = row ? JSON.parse(row.data) : [];
    const i = parts.findIndex((p) => p.through === through);
    if (i < 0) fail(400, "无效的来访记录。");
    const opened = total(parts.splice(i));
    write.run(through, actor, uid, through, JSON.stringify([opened]));
    if (parts.length) {
      write.run(row.seq, actor, uid, 0, JSON.stringify(parts));
      trim.run(uid, uid, visitLimit);
    }
  }

  function notice(uid) {
    const row = history.all(uid).find((r) => !r.shown);
    if (!row) return null;
    const { water, picked } = total(JSON.parse(row.data));
    return {
      seq: row.seq,
      name: row.name,
      water: Number(!!water),
      picked: Number(!!picked),
    };
  }
  return { record, reports, seen, notice };
}
