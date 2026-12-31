import { dayKey } from "../src/model.js";
import { gardenVisits } from "./garden-visits.mjs";
import { visitHistory, visitLimit } from "./visit-history.mjs";
import { friendProgress } from "./friend-progress.mjs";

// The transport owns identity, ordering, retries and the transaction.
// A room decides what is visible, which moves are legal and the changes
// for each participant. New rooms can use the same list and account IDs.
export function openFriends(db, { read, fail }) {
  const legacy = db
    .prepare("SELECT 1 FROM pragma_table_info('interactions') WHERE name='op'")
    .get();
  if (legacy) db.exec("ALTER TABLE interactions RENAME TO legacy_visits");
  const garden = gardenVisits(db, { read, fail });
  const activities = new Map([["garden", garden]]);
  const history = visitHistory(db, fail);
  const progress = friendProgress(db, fail);

  // The last request key of each player also reserves the entire sequence
  // range of a bouquet. Never allocate from the pruned picture history.
  db.exec(`CREATE TABLE IF NOT EXISTS friend_ops(
    seq INTEGER PRIMARY KEY, actor TEXT NOT NULL REFERENCES users(id),
    target TEXT NOT NULL REFERENCES users(id), op TEXT NOT NULL, kind TEXT NOT NULL,
    UNIQUE(actor,op)
  );
  CREATE INDEX IF NOT EXISTS recent_ops ON friend_ops(actor,seq);`);
  const receipt = db.prepare(
    "SELECT target,kind FROM friend_ops WHERE actor=? AND op=?",
  );
  const end = db.prepare("SELECT COALESCE(MAX(seq),0) AS seq FROM friend_ops");
  const remember = db.prepare("INSERT INTO friend_ops VALUES(?,?,?,?,?)");
  const trim = db.prepare(`DELETE FROM friend_ops WHERE actor=? AND seq IN
    (SELECT seq FROM friend_ops WHERE actor=? ORDER BY seq DESC LIMIT -1 OFFSET ?)`);

  function record(rows) {
    const { actor, target, op, kind } = rows[0];
    const room = activities.get(kind.split(".")[0]);
    remember.run(rows.at(-1).seq, actor, target, op, kind);
    trim.run(actor, actor, visitLimit);
    progress.append(
      target,
      rows.map((row) => room.changeFor(row, target)),
    );
    const outgoing = rows
      .map((row) => room.changeFor(row, actor))
      .filter(Boolean);
    if (outgoing.length) progress.append(actor, outgoing);
    for (const row of rows) history.record(row);
  }

  if (legacy) {
    // Rebuild once, in the same transaction as the schema change. Preserve
    // original IDs, the owner's exact read boundaries and undelivered gifts.
    db.exec(`INSERT INTO friend_progress(uid,confirmed,pending)
      SELECT uid,json_extract(body,'$.friendCursor.seq'),'[]' FROM saves s
      WHERE rev=(SELECT MAX(rev) FROM saves WHERE uid=s.uid)
      AND json_extract(body,'$.friendCursor.account')=uid`);
    const old = db.prepare(`SELECT i.*,u.name FROM legacy_visits i
      JOIN users u ON u.id=i.actor ORDER BY i.seq`);
    let batch = [];
    for (const row of old.iterate()) {
      if (!row.op.includes(":") && batch.length) {
        record(batch);
        batch = [];
      }
      batch.push({ ...row, data: JSON.parse(row.data) });
    }
    if (batch.length) record(batch);
    db.exec("DROP TABLE legacy_visits");
  }

  const people = db.prepare(
    "SELECT id,name FROM users WHERE enabled=1 AND id!=? ORDER BY created,id",
  );
  const person = db.prepare(
    "SELECT id,name FROM users WHERE enabled=1 AND id=? AND id!=?",
  );

  function visit(player, d) {
    if (d.id !== player.id) fail(409, "账号已切换，请刷新。");
    if (!Number.isSafeInteger(d.after) || d.after < 0)
      fail(400, "来访记录无效。");
    const now = new Date(),
      day = dayKey(now);
    const result = { id: player.id };
    if (d.action === "list") {
      result.friends = people
        .all(player.id)
        .map((friend) => ({ ...friend, ...garden.flags(friend.id, day) }));
      Object.assign(result, history.reports(player.id));
    } else if (d.action === "seen") {
      history.seen(player, d);
    } else if (d.action !== "inbox") {
      const type = typeof d.action === "string" && d.action.split(".")[0];
      const room = activities.get(type);
      const looking = d.action === type + ".view";
      if (!room || (!looking && !room.commands.includes(d.action)))
        fail(400, "不支持的互动。");
      const friend =
        typeof d.target === "string" && person.get(d.target, player.id);
      if (!friend) fail(404, "找不到这位朋友。");
      if (!looking) {
        if (typeof d.op !== "string" || !/^[-.a-zA-Z0-9]{8,80}$/.test(d.op))
          fail(400, "请重新试一次。");
        const seen = receipt.get(player.id, d.op);
        if (seen && (seen.kind !== d.action || seen.target !== friend.id))
          fail(409, "互动已变化，请重新试一次。");
        if (!seen) {
          if (d.rev !== read(player.id, true).rev)
            fail(409, "其他设备有新进度。");
          const data = room.command(player, friend, d, now);
          // All members are validated before either account changes.
          const batch = Array.isArray(data) ? data : [data];
          const start = end.get().seq;
          record(
            batch.map((part, i) => ({
              seq: start + i + 1,
              actor: player.id,
              name: player.name,
              target: friend.id,
              op: d.op,
              kind: d.action,
              data: part,
            })),
          );
        }
      }
      result.friend = friend;
      Object.assign(result, room.view(friend.id, day));
    }
    result.changes = progress.changes(player.id, d.after);
    result.notice = history.notice(player.id);
    return result;
  }
  return { merge: progress.merge, visit };
}
