import { initial, uid, validBackup } from "./model.js";
import { readKey, write, writeKeys } from "./store.js";

export async function request(path, data, method = data ? "POST" : "GET") {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    path === "/api/session" ? 5500 : path === "/api/friends" ? 8000 : 25000,
  );
  try {
    const response = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      signal: controller.signal,
      ...(data
        ? {
            headers: {
              "Content-Type": "application/json",
              "X-Aoao-Request": "game",
            },
            body: JSON.stringify(data),
          }
        : {}),
    });
    const value = response.headers
      .get("content-type")
      ?.includes("application/json")
      ? await response.json()
      : null;
    if (!response.ok || !value)
      throw Object.assign(
        new Error(value?.error || "暂时连不上游戏服务，请稍后重试。"),
        { status: response.status },
      );
    return value;
  } catch (e) {
    if (e.status) throw e;
    throw Error("暂时连不上游戏服务，请检查网络后重试。");
  } finally {
    clearTimeout(timer);
  }
}
export function hasPlay(s) {
  return (
    !!s &&
    (Object.keys(s.runs).length > 0 ||
      Object.keys(s.completed).length > 0 ||
      s.ledger.length > 1 ||
      s.balance !== 3 ||
      s.pet.fed > 0 ||
      s.pet.boarding ||
      s.events.some((e) => !["page_hidden", "page_visible"].includes(e.type)) ||
      Object.keys(s.pet).some(
        (k) => !["day", "fed", "weak", "boarding"].includes(k),
      ) ||
      Object.keys(s).some(
        (k) =>
          ![
            "schemaVersion",
            "profileId",
            "createdAt",
            "balance",
            "pet",
            "runs",
            "active",
            "completed",
            "events",
            "ledger",
            "muted",
          ].includes(k),
      ))
  );
}
export function summary(s) {
  return (
    Object.keys(s.completed).length +
    " 关完成 · " +
    s.balance +
    " 根胡萝卜" +
    (s.active && !s.runs[s.active]?.settled ? " · 有冒险进行中" : "")
  );
}
export function reconcile(local, remote) {
  if (!local) return "remote";
  if (local.id !== remote.id) throw Error("账号已切换，请刷新。");
  if (!local.dirty) return local.rev > remote.rev ? "conflict" : "remote";
  if (remote.op === local.op) return "remote"; // Accepted before a disconnect.
  if (local.conflicted) return "conflict";
  if (
    remote.rev === local.rev ||
    (local.inflight && local.inflight === remote.op)
  )
    return "local";
  return "conflict";
}
const key = (id) => "player:" + id;
const copyKey = (id) => "previous:" + id;
const guestKey = (id) => "original-guest:" + id;

export function createSync({ choose, notify, call = request }) {
  let user = null,
    record = null,
    info = {},
    message = "",
    issue = "",
    timer,
    sending,
    changing = false;
  let retryDelay = 2500,
    lastCheck = 0;
  function status(text, why = "") {
    message = text;
    issue = why;
    notify?.(text, why);
  }
  function later(ms = 700) {
    if (
      timer ||
      changing ||
      issue === "conflict" ||
      issue === "expired" ||
      issue === "invalid"
    )
      return;
    timer = setTimeout(() => {
      timer = null;
      flush();
    }, ms);
  }
  function problem(e) {
    if (e.status === 401) status("请重新登录", "expired");
    else if (e.status === 409) status("请核对两份进度", "conflict");
    else if ([400, 413].includes(e.status))
      status("同步失败，请导出备份", "invalid");
    else {
      status("已存本机，等待联网", "offline");
      if (record?.dirty) {
        later(retryDelay);
        retryDelay = Math.min(retryDelay * 2, 60000);
      }
    }
  }
  async function send() {
    const rec = record;
    try {
      while (rec === record && rec.dirty && !changing) {
        status("正在同步");
        const { id, rev, op, state } = rec;
        // Remember the outgoing operation in the same durable record as the latest draft.
        rec.inflight = op;
        await writeKeys([[key(id), rec]]);
        const saved = await call("/api/save", { id, rev, op, state }, "PUT");
        if (saved.id !== id || saved.op !== op) throw Error("保存未确认。");
        rec.rev = saved.rev;
        rec.updated = saved.updated;
        rec.dirty = rec.op !== op;
        delete rec.inflight;
        await writeKeys([[key(id), rec]]);
        retryDelay = 2500;
      }
      if (rec === record) status("已同步");
      return true;
    } catch (e) {
      // A visit may conflict with an already-spent offline harvest without
      // changing the normal save revision. Keep both versions recoverable.
      if (e.status === 409 && rec === record) {
        rec.conflicted = true;
        await writeKeys([[key(rec.id), rec]]).catch(() => {});
      }
      problem(e);
      return false;
    }
  }
  function flush() {
    if (sending) return sending;
    if (!record?.dirty || changing) return Promise.resolve(!record?.dirty);
    if (issue === "conflict" || issue === "expired")
      return Promise.resolve(false);
    clearTimeout(timer);
    timer = null;
    sending = send().finally(() => {
      sending = null;
    });
    return sending;
  }
  async function save(state, passive = false) {
    if (changing) return;
    if (!user) return write(state);
    const rec = record;
    rec.state = structuredClone(state);
    if (!passive) {
      rec.op = uid();
      rec.dirty = true;
      if (!issue) status("待同步");
    }
    await writeKeys([[key(rec.id), rec]]);
    if (rec.dirty) later();
  }
  async function select(player, guest, login) {
    const id = player.id;
    const local = await readKey(key(id));
    let remote;
    try {
      remote = await call("/api/save");
      if (remote.id !== id)
        throw Error("登录未生效，请允许网站 Cookie 后再试。");
      if (remote.state && !validBackup(remote.state))
        throw Error("账号进度格式不兼容，请保留本机备份。");
    } catch (e) {
      if (login || !local || e.status === 401 || e.status === 403) throw e;
      user = player;
      record = local;
      status("已存本机，等待联网", "offline");
      return record.state;
    }
    const changes = [];
    const decision = reconcile(local, remote);
    let next = { ...remote, state: remote.state || initial(), dirty: false };
    if (decision === "local") next = { ...local, rev: remote.rev };
    if (decision === "conflict") {
      const useLocal = await choose(
        local.state,
        remote.state,
        "本机待同步",
        player.name,
      );
      changes.push([copyKey(id), useLocal ? remote.state : local.state]);
      if (useLocal)
        next = {
          id,
          rev: remote.rev,
          state: local.state,
          dirty: true,
          op: uid(),
        };
    }
    // Only an explicit login can attach a guest save. A visit to the page never does.
    const bind = login && hasPlay(guest);
    if (bind && decision === "remote" && !local?.dirty) {
      const useGuest =
        !remote.rev ||
        (await choose(guest, remote.state, "游客进度", player.name));
      if (useGuest) {
        if (remote.state) changes.push([copyKey(id), remote.state]);
        next = {
          id,
          rev: remote.rev,
          state: structuredClone(guest),
          dirty: true,
          op: uid(),
        };
        // Move, never discard: both the untouched original and the pending player
        // snapshot are committed atomically with a fresh slot for the next guest.
        if (!(await readKey(guestKey(id)))) changes.push([guestKey(id), guest]);
        else changes.push(["guest-archive:" + id + ":" + uid(), guest]);
        changes.push(["main", initial()]);
      } else {
        changes.push([copyKey(id), guest]);
      }
    }
    changes.push([key(id), next]);
    await writeKeys(changes);
    user = player;
    record = next;
    status(next.dirty ? "待同步" : next.rev ? "已同步" : "还没有进度");
    return next.state;
  }
  async function boot(guest) {
    if (location.protocol === "file:") return guest;
    try {
      info = await call("/api/session");
    } catch (e) {
      if (e.status !== 404 && e.status !== 200) {
        info = { retry: true };
        status("暂时离线", "offline");
      }
      return guest;
    }
    if (!info.user) return guest;
    try {
      const state = await select(info.user, guest, false);
      if (record.dirty) later(0);
      return state;
    } catch {
      status("进度未读取，请重新登录", "offline");
      return guest;
    }
  }
  async function login(name, password, guest) {
    changing = true;
    try {
      const { user: player } = await call("/api/login", { name, password });
      if (user && player.id !== user.id)
        throw Error("请使用原账号登录以同步这份进度。");
      const state = await select(player, user ? null : guest, true);
      changing = false;
      if (record.dirty) await flush();
      return state;
    } finally {
      changing = false;
    }
  }
  async function logout() {
    if (record?.dirty && !(await flush()))
      throw Error("本机还有未同步进度，请先同步或重新登录。");
    changing = true;
    try {
      await call("/api/logout", {});
    } catch (e) {
      changing = false;
      throw e;
    }
  }
  async function friends(data) {
    const rec = record;
    if (!user || !rec || changing) throw Error("请先登录。");
    if (
      data.op &&
      (!(await flush()) ||
        rec.dirty ||
        issue === "new" ||
        changing ||
        record !== rec)
    )
      throw Error("请先同步自己的进度。");
    try {
      const result = await call("/api/friends", {
        ...data,
        id: rec.id,
        rev: rec.rev,
      });
      if (record !== rec || result.id !== rec.id || changing)
        throw Error("账号已切换，请刷新。");
      return result;
    } catch (e) {
      if (e.status === 401) problem(e);
      throw e;
    }
  }
  async function check(force = false) {
    if (
      !user ||
      changing ||
      sending ||
      record.dirty ||
      (!force && Date.now() - lastCheck < 12000)
    )
      return false;
    lastCheck = Date.now();
    const rec = record;
    try {
      const meta = await call("/api/revision");
      if (changing || record !== rec || rec.dirty) return false;
      if (meta.id !== rec.id) {
        status("请重新登录", "expired");
        return false;
      }
      if (meta.rev !== rec.rev) {
        status("有新进度", "new");
        return true;
      }
      status(rec.rev ? "已同步" : "还没有进度");
    } catch (e) {
      problem(e);
    }
    return false;
  }
  return {
    save,
    boot,
    login,
    logout,
    flush,
    check,
    friends,
    get user() {
      return user;
    },
    get lan() {
      return !!info.lan;
    },
    get available() {
      return !!(info.lan !== undefined || info.retry);
    },
    get message() {
      return message;
    },
    get issue() {
      return issue;
    },
    get dirty() {
      return !!record?.dirty;
    },
    previous: () => (user ? readKey(copyKey(user.id)) : null),
    original: () => (user ? readKey(guestKey(user.id)) : null),
  };
}
