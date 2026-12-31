import { initial } from "../src/model.js";
import { applyChanges, lastChange } from "../src/friend-changes.js";

// The child's progress and the pictures they can replay have different
// lifetimes. Keep only changes not yet included in a save FROM the device.
// A server-side merge alone does not mean an offline device received them.
export function friendProgress(db, fail) {
  db.exec(`CREATE TABLE IF NOT EXISTS friend_progress(
    uid TEXT PRIMARY KEY REFERENCES users(id), confirmed INTEGER NOT NULL,
    pending TEXT NOT NULL
  )`);
  const get = db.prepare("SELECT * FROM friend_progress WHERE uid=?");
  const put = db.prepare(`INSERT INTO friend_progress VALUES(?,?,?)
    ON CONFLICT(uid) DO UPDATE SET confirmed=excluded.confirmed,pending=excluded.pending`);

  function load(uid) {
    const row = get.get(uid);
    return {
      confirmed: row?.confirmed ?? 0,
      pending: row ? JSON.parse(row.pending) : [],
    };
  }

  function append(uid, items) {
    const { confirmed, pending } = load(uid);
    for (const e of items) {
      if (e.seq <= confirmed) continue;
      const last = pending.at(-1);
      // A plant can drink just once a day. A delayed client that already
      // knows part of this day's water safely skips its own wet plants.
      if (
        e.kind === "garden.water" &&
        last?.kind === e.kind &&
        // Only a contiguous range can validate a partial device cursor.
        e.seq === last.seq + 1 &&
        last.day === e.day
      ) {
        last.first ??= last.seq;
        last.seq = e.seq;
        last.plants.push(...e.plants);
      } else pending.push(e);
    }
    put.run(uid, confirmed, JSON.stringify(pending));
  }

  function changes(uid, after) {
    return load(uid).pending.filter((e) => e.seq > after);
  }

  function merge(uid, state, saving = false) {
    const after = lastChange(state, uid);
    const { confirmed, pending } = load(uid);
    if (after < confirmed)
      fail(409, "这份进度早于已同步的花房，请先核对两份进度。");
    if (
      after !== confirmed &&
      !pending.some(
        (e) => e.seq === after || (e.first <= after && after < e.seq),
      )
    )
      fail(400, "来访记录无效，请保留进度备份。");
    const missing = pending.filter((e) => e.seq > after);
    if (saving && after > confirmed)
      put.run(uid, after, JSON.stringify(missing));
    if (!missing.length) return state;
    const s = state || initial();
    applyChanges(s, uid, missing);
    return s;
  }
  return { append, changes, merge };
}
