import { request, hasPlay, summary } from "./cloud.js";

function dialog(html) {
  const d = document.createElement("dialog");
  d.className = "account-dialog";
  d.setAttribute("aria-labelledby", "account-heading");
  d.innerHTML = html;
  document.body.append(d);
  d.addEventListener("close", () => d.remove());
  d.querySelector("[data-cancel]")?.addEventListener("click", () => d.close());
  d.showModal();
  return d;
}
const note = `<div class="login-error" role="alert"></div>`;
function busy(d, flag) {
  d.querySelectorAll("button,input").forEach((b) => {
    b.disabled = flag;
  });
  d.oncancel = flag ? (e) => e.preventDefault() : null;
}
function submit(d, handler) {
  d.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const input = Object.fromEntries(new FormData(e.currentTarget));
    const error = d.querySelector(".login-error");
    error.textContent = "";
    busy(d, true);
    try {
      await handler(input);
      d.close();
    } catch (err) {
      error.textContent = err.message;
    } finally {
      busy(d, false);
    }
  };
}
const cancel = `<button class="soft-btn" type="button" data-cancel>返回</button>`;
const password = (create) =>
  `<label>${create ? "设置密码" : "密码"}<input name="password" type="password" required maxlength="128" minlength="8" autocomplete="${create ? "new-password" : "current-password"}" placeholder="${create ? "至少 8 个字符，使用专用密码" : "输入密码"}"></label>`;

export function choose(local, remote, description, name) {
  return new Promise((resolve) => {
    const d = dialog(`<h2 id="account-heading">这次从哪里继续？</h2>
      <p>“<b data-name></b>”的两份进度有差别。只会使用其中一份，另一份会在本机留作备份。</p>
      <div class="save-options">
        <button data-cloud><strong>使用账号进度</strong><span>${remote ? summary(remote) : "账号还没有进度"}</span></button>
        <button data-local><strong>使用${description}</strong><span>${summary(local)}</span></button>
      </div><p data-warning class="login-error" role="alert"></p>`);
    d.querySelector("[data-name]").textContent = name;
    d.oncancel = (e) => e.preventDefault();
    d.querySelector("[data-cloud]").onclick = () => {
      d.close();
      resolve(false);
    };
    const localBtn = d.querySelector("[data-local]");
    localBtn.onclick = () => {
      if (!localBtn.dataset.confirm && remote) {
        localBtn.dataset.confirm = "1";
        localBtn.querySelector("strong").textContent = "确认用这份替换账号进度";
        d.querySelector("[data-warning]").textContent =
          "再次点击确认。其他设备之后也会使用这份进度。";
        return;
      }
      d.close();
      resolve(true);
    };
  });
}
export function loginDialog(sync, state, activate) {
  const relogin = !!sync.user;
  const intro = relogin
    ? "重新登录后可以继续同步本机的进度。"
    : hasPlay(state)
      ? "本机有游客进度。首次登录空账号会自动带过去，两边都有进度时会让你选择。"
      : "输入家长创建的账号，换设备也能接着玩。";
  const d = dialog(`<form><div class="login-kicker">☾　月团团的小家</div>
    <h2 id="account-heading">${relogin ? "重新登录" : "登录账号"}</h2><p>${intro}</p>
    <label>账号<input name="name" required maxlength="24" autocomplete="username" spellcheck="false" autocapitalize="none" placeholder="输入游戏账号" ${relogin ? "readonly" : ""}></label>
    ${password(false)}${note}<div class="account-actions">${cancel}<button class="sun-btn" type="submit">登录</button></div></form>`);
  if (relogin) d.querySelector("[name=name]").value = sync.user.name;
  submit(d, async ({ name, password }) =>
    activate(await sync.login(name, password, state)),
  );
}
export function accountDialog(sync, state, activate, download) {
  if (!sync.user) return loginDialog(sync, state, activate);
  const d =
    dialog(`<h2 id="account-heading"></h2><p>${summary(state)}<br><span data-sync-message></span></p>
    <div class="profile-options"><button class="sun-btn" data-sync></button>
    <button class="soft-btn" data-export>备份当前进度</button>
    <button class="soft-btn" data-original hidden>下载首次绑定的游客备份</button>
    <button class="soft-btn" data-other hidden>下载上次选择前的备份</button>
    <button class="soft-btn" data-exit>退出登录</button></div>
    ${note}<div class="account-actions">${cancel}</div>`);
  d.querySelector("h2").textContent = sync.user.name;
  d.querySelector("[data-sync-message]").textContent = sync.message;
  const btn = d.querySelector("[data-sync]");
  const action = () =>
    (btn.textContent =
      sync.issue === "expired"
        ? "重新登录"
        : sync.issue === "conflict"
          ? "选择要保留的进度"
          : sync.issue === "new"
            ? "载入账号新进度"
            : "立即同步");
  action();
  d.querySelector("[data-export]").onclick = () =>
    download("aoao-" + Date.now() + ".json", JSON.stringify(state));
  sync.original().then((old) => {
    if (!old) return;
    const b = d.querySelector("[data-original]");
    b.hidden = false;
    b.onclick = () =>
      download("aoao-guest-" + Date.now() + ".json", JSON.stringify(old));
  });
  sync.previous().then((old) => {
    if (!old) return;
    const b = d.querySelector("[data-other]");
    b.hidden = false;
    b.onclick = () =>
      download("aoao-before-" + Date.now() + ".json", JSON.stringify(old));
  });
  btn.onclick = async () => {
    if (sync.issue === "expired") {
      d.close();
      loginDialog(sync, state, activate);
      return;
    }
    if (["conflict", "new"].includes(sync.issue)) {
      location.reload();
      return;
    }
    busy(d, true);
    if ((await sync.flush()) && (await sync.check(true))) location.reload();
    busy(d, false);
    action();
  };
  d.querySelector("[data-exit]").onclick = async () => {
    busy(d, true);
    try {
      await sync.logout();
      location.reload();
    } catch (e) {
      d.querySelector(".login-error").textContent = e.message;
      busy(d, false);
      action();
    }
  };
}
export async function parentGate(onOpen) {
  const { lan, setup, needsCode } = await request("/api/session");
  if (!lan) throw Error("家长页面仅限家庭内网。");
  const d = dialog(`<form><div class="login-kicker">家庭内网</div>
    <h2 id="account-heading">${setup ? "设置家长密码" : "家长的小门"}</h2>
    <p>${setup ? "首次使用请设置家长专用密码。之后就能为孩子注册账号。" : "输入家长密码，管理游戏账号和查看学习记录。"}</p>
    ${setup && needsCode ? '<label>首次设置码<input name="setup" autocomplete="off" required spellcheck="false" placeholder="家庭设置文件中的一次性代码"></label>' : ""}
    ${password(setup)}
    ${setup ? '<label>再输一次<input type="password" name="again" required autocomplete="new-password"></label>' : ""}
    ${note}<div class="account-actions">${cancel}<button class="sun-btn" type="submit">${setup ? "设置并进入" : "进入"}</button></div></form>`);
  submit(d, async ({ password, setup: code, again }) => {
    if (setup && password !== again) throw Error("两次输入的密码不一致。");
    const { ttl } = await request("/manage/open", { password, setup: code });
    const url = new URL("/parent/room.js", location.href);
    const room = await import(url.href);
    onOpen(room, ttl);
  });
}
