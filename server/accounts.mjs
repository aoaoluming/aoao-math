import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  randomUUID,
  createHash,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { validBackup } from "../src/model.js";
import { openFriends } from "./friends.mjs";

const derive = promisify(scrypt);
const digest = (s) => createHash("sha256").update(s).digest("hex");
const now = () => Date.now();
export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
export function accountName(raw) {
  if (typeof raw !== "string") return "";
  const name = raw.normalize("NFKC").trim();
  return /^[\p{Script=Han}A-Za-z0-9_-]{1,24}$/u.test(name) ? name : "";
}
function passOK(p) {
  if (typeof p !== "string" || p.trim().length < 8 || p.length > 128)
    fail(400, "密码请使用 8～128 个字符。");
}
async function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const key = await derive(password, salt, 32, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  });
  return salt + ":" + key.toString("hex");
}
async function verify(password, encoded) {
  const [salt] = encoded.split(":");
  const checked = await hashPassword(password, salt);
  return timingSafeEqual(Buffer.from(checked), Buffer.from(encoded));
}
const fakeHash = "0".repeat(32) + ":" + "0".repeat(64);
export const userTTL = 30 * 86400;
export const parentTTL = 15 * 60;

export function openAccounts(path, setupDigest = "") {
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA synchronous=FULL;
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS parent (id INTEGER PRIMARY KEY CHECK(id=1), password TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, password TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      hash TEXT PRIMARY KEY, uid TEXT REFERENCES users(id), expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS session_uid ON sessions(uid);
    CREATE TABLE IF NOT EXISTS saves (
      uid TEXT NOT NULL REFERENCES users(id), rev INTEGER NOT NULL, op TEXT NOT NULL,
      body TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(uid,rev)
    );
  `);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const parent = () => one("SELECT password FROM parent WHERE id=1");
  function invalidate(token) {
    if (token) run("DELETE FROM sessions WHERE hash=?", digest(token));
  }
  function session(token, admin = false) {
    if (!token || token.length > 100) return null;
    const hash = digest(token);
    if (admin)
      return one(
        "SELECT 1 AS ok FROM sessions WHERE hash=? AND expires>? AND uid IS NULL",
        hash,
        now(),
      );
    return (
      one(
        `SELECT u.id,u.name FROM sessions s JOIN users u ON u.id=s.uid
                WHERE s.hash=? AND s.expires>? AND u.enabled=1`,
        hash,
        now(),
      ) ?? null
    );
  }
  function issue(uid, old) {
    invalidate(old);
    run("DELETE FROM sessions WHERE expires<=?", now());
    const token = randomBytes(32).toString("base64url");
    run(
      "INSERT INTO sessions VALUES(?,?,?)",
      digest(token),
      uid,
      now() + 1000 * (uid ? userTTL : parentTTL),
    );
    return token;
  }
  async function login({ name, password }, old) {
    const row = one("SELECT * FROM users WHERE name=?", accountName(name));
    const valid = await verify(
      typeof password === "string" && password.length <= 128 ? password : "",
      row?.password ?? fakeHash,
    );
    if (
      !valid ||
      !row?.enabled ||
      !one(
        "SELECT 1 FROM users WHERE id=? AND enabled=1 AND password=?",
        row.id,
        row.password,
      )
    )
      fail(401, "账号或密码不正确，或账号已停用。");
    return issue(row.id, old);
  }
  async function openParent({ password, setup }, old, localSetup) {
    const row = parent();
    if (!row) {
      if (
        setupDigest
          ? digest(String(setup ?? "").trim()) !== setupDigest
          : !localSetup
      )
        fail(403, "首次设置需要正确的家庭设置码。");
      passOK(password);
      const hash = await hashPassword(password);
      if (!run("INSERT OR IGNORE INTO parent VALUES(1,?)", hash).changes)
        fail(409, "已设置家长密码，请重新进入。");
    } else if (
      typeof password !== "string" ||
      password.length > 128 ||
      !(await verify(password, row.password))
    ) {
      fail(401, "家长密码不正确。");
    }
    return issue(null, old);
  }
  async function manage(data, token) {
    const { action, password, id } = data;
    if (!session(token, true)) fail(401, "请重新输入家长密码。");
    if (action === "create") {
      const name = accountName(data.name);
      if (!name) fail(400, "账号限 1～24 个汉字、字母、数字、下划线或短横线。");
      passOK(password);
      const hash = await hashPassword(password);
      if (!session(token, true)) fail(401, "请重新进入家长页面。");
      if (
        !run(
          "INSERT OR IGNORE INTO users(id,name,password,created) VALUES(?,?,?,?)",
          randomUUID(),
          name,
          hash,
          now(),
        ).changes
      )
        fail(409, "这个账号已经注册过了。");
    } else {
      if (typeof id !== "string" || !one("SELECT id FROM users WHERE id=?", id))
        fail(404, "找不到这个账号。");
      if (action === "reset") {
        passOK(password);
        const hash = await hashPassword(password);
        if (!session(token, true)) fail(401, "请重新进入家长页面。");
        run("UPDATE users SET password=? WHERE id=?", hash, id);
      } else if (action === "disable" || action === "enable") {
        run(
          "UPDATE users SET enabled=? WHERE id=?",
          action === "enable" ? 1 : 0,
          id,
        );
      } else fail(400, "不支持的操作。");
      run("DELETE FROM sessions WHERE uid=?", id);
    }
  }
  function list() {
    return db
      .prepare(
        `SELECT id,name,enabled,created,
      (SELECT MAX(updated) FROM saves WHERE uid=u.id) AS updated
      FROM users u ORDER BY created DESC`,
      )
      .all();
  }
  function latest(uid, withBody) {
    return one(
      "SELECT rev,op,updated" +
        (withBody ? ",body" : "") +
        " FROM saves WHERE uid=? ORDER BY rev DESC LIMIT 1",
      uid,
    );
  }
  const friends = transaction(() => openFriends(db, { read, fail }));
  function read(uid, meta = false) {
    const row = latest(uid, !meta);
    const { body, ...info } = row || { rev: 0, updated: null };
    const state = !meta && friends.merge(uid, body && JSON.parse(body));
    return { id: uid, ...info, ...(state ? { state } : {}) };
  }
  function transaction(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const outcome = fn();
      db.exec("COMMIT");
      return outcome;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  // A revision check, the snapshot and history pruning commit together.
  function save(uid, { id, rev, op, state }) {
    if (id !== uid) fail(409, "账号已切换，请刷新。");
    if (
      !Number.isSafeInteger(rev) ||
      rev < 0 ||
      typeof op !== "string" ||
      !/^[-.a-zA-Z0-9]{8,80}$/.test(op) ||
      !validBackup(state) ||
      Array.isArray(state.runs) ||
      typeof state.runs !== "object" ||
      !state.events.every((e) => e && typeof e.type === "string") ||
      !state.ledger.every((e) => e && Number.isFinite(e.amount)) ||
      !Object.values(state.runs).every(
        (r) => r && Number.isInteger(r.level) && Array.isArray(r.questions),
      )
    )
      fail(400, "进度格式不正确，本机进度已保留。");
    return transaction(() => {
      const prev = latest(uid, false);
      if (prev?.op === op) return { id: uid, ...prev };
      if ((prev?.rev ?? 0) !== rev) fail(409, "其他设备有新进度。");
      // A local game or offline draft may predate a visit. Fold in only
      // missing receipts so saving an unrelated level cannot undo a gift.
      const body = JSON.stringify(friends.merge(uid, state, true));
      const updated = now();
      run(
        "INSERT INTO saves VALUES (?,?,?,?,?)",
        uid,
        rev + 1,
        op,
        body,
        updated,
      );
      run("DELETE FROM saves WHERE uid=? AND rev<=?", uid, rev + 1 - 8);
      return { id: uid, rev: rev + 1, op, updated };
    });
  }
  return {
    session,
    login,
    invalidate,
    setup: () => !parent(),
    needsCode: !!setupDigest,
    openParent,
    manage,
    list,
    read,
    save,
    visit: (player, data) => transaction(() => friends.visit(player, data)),
    close: () => db.close(),
  };
}
