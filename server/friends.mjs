import { dayKey, initial } from "../src/model.js";
import { applyChanges, lastChange } from "../src/friend-changes.js";
import { gardenVisits } from "./garden-visits.mjs";

// The transport owns identity, ordering, retries and the transaction.
// A room decides what is visible, which moves are legal and the changes
// for each participant. New rooms can use the same list and account IDs.
export function openFriends(db, { read, fail }) {
  // One event is the receipt for BOTH parties. No copy of another player's
  // profile, online presence, buddy graph or second save-writer is needed.
  db.exec(`CREATE TABLE IF NOT EXISTS interactions(
    seq INTEGER PRIMARY KEY, actor TEXT NOT NULL REFERENCES users(id),
    target TEXT NOT NULL REFERENCES users(id), op TEXT NOT NULL, kind TEXT NOT NULL,
    data TEXT NOT NULL, shown INTEGER NOT NULL DEFAULT 0, UNIQUE(actor,op)
  );
  CREATE INDEX IF NOT EXISTS visits_to ON interactions(target,seq);
  CREATE INDEX IF NOT EXISTS visits_by ON interactions(actor,seq);`);
  const pending = db.prepare(`SELECT i.seq,i.kind,i.data,i.actor,u.name
    FROM interactions i JOIN users u ON u.id=i.actor
    WHERE (i.target=? OR (i.actor=? AND i.kind!='garden.water')) AND i.seq>? ORDER BY i.seq`);

  const garden = gardenVisits(db, { read, fail });
  const activities = new Map([["garden", garden]]);
  function changes(uid, after) {
    return pending.all(uid, uid, after).map((row) => {
      const activity = activities.get(row.kind.split(".")[0]);
      return activity.changeFor(row, uid);
    });
  }
  const validCursor = db.prepare(
    "SELECT 1 FROM interactions WHERE seq=? AND (target=? OR actor=?)",
  );
  function merge(uid, state) {
    const after = lastChange(state, uid);
    if (after && !validCursor.get(after, uid, uid))
      fail(400, "来访记录无效，请保留进度备份。");
    const items = changes(uid, after);
    if (!items.length) return state;
    const s = state || initial();
    applyChanges(s, uid, items);
    return s;
  }

  const people = db.prepare(
    "SELECT id,name FROM users WHERE enabled=1 AND id!=? ORDER BY created,id",
  );
  const person = db.prepare(
    "SELECT id,name FROM users WHERE enabled=1 AND id=? AND id!=?",
  );

  const receipt = db.prepare(
    "SELECT target,kind FROM interactions WHERE actor=? AND op=?",
  );
  const insert = db.prepare(
    "INSERT INTO interactions(actor,target,op,kind,data) VALUES(?,?,?,?,?)",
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
      result.reports = garden.reports(player.id);
    } else if (d.action === "seen") {
      garden.seen(player, d);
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
          // All members of a bunch are validated before the first write.
          // The root receipt belongs to the same transaction as its parts.
          // A colon is reserved for the server and cannot occur in d.op.
          const batch = Array.isArray(data) ? data : [data];
          batch.forEach((part, i) =>
            insert.run(
              player.id,
              friend.id,
              i ? d.op + ":" + i : d.op,
              d.action,
              JSON.stringify(part),
            ),
          );
        }
      }
      result.friend = friend;
      Object.assign(result, room.view(friend.id, day));
    }
    result.changes = changes(player.id, d.after);
    result.notice = garden.notice(player.id);
    return result;
  }
  return { merge, visit };
}
