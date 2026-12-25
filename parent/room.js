// Keep the original automatic count and raw attempts for export. Parent
// annotations affect a separate observation only, including its denominator.
export function adjustedFirst(events) {
  const samples = events.filter(e => e.type === "attempt" && e.question &&
    e.attemptNumber === 1 && e.hintLevel === 0 &&
    e.parentNote !== "我提示了" && e.parentNote !== "误触");
  return samples.length
    ? samples.filter(e => e.correct).length + " / " + samples.length + " 次"
    : "暂无记录";
}
export function parent({
  state,
  parentFilter,
  levels,
  displayLevel,
  esc,
  ECONOMY,
  account,
}) {
  const at = state.events.filter((e) => e.type === "attempt" && e.question);
  const first = at.filter((e) => e.attemptNumber === 1 && e.hintLevel === 0);
  const filter =
    parentFilter === "all"
      ? at
      : at.filter((e) => e.level === Number(parentFilter));
  const skills = [...new Set(at.map((e) => e.question.tag))];
  const describe = (q,value) => {
    if (Array.isArray(value) && q.type==="chain" && Array.isArray(q.legend))
      return value.map(i=>q.legend[i]??"空位").join("、");
    if (Array.isArray(value) && q.giftStart) return "左边小兔 "+value[0]+"，右边小兔 "+value[1];
    if (Array.isArray(value) && q.parcel && q.task)
      return "小兔 "+value[0]+"，小鸭 "+value[1];
    if (Array.isArray(value) && q.type==="bridge" && q.parcel)
      return value[0]+" 格，"+value[1]+" 块";
    return value;
  };
  return `<section class="parent"><header class="topbar"><div><p class="overline" style="color:#9c89ac">家长观察室</p><h1>每一次尝试，都值得看见</h1></div><button class="secondary" data-act="home">回到月亮</button></header><section class="account-manager" aria-label="注册管理"></section><h2 class="records-title">学习记录 · ${esc(account || "本机游客")}</h2><div class="stats"><div class="stat"><b>${Object.values(state.completed).reduce((a, b) => a + (Number(b) || 0), 0)}</b><span>完成的冒险</span></div><div class="stat"><b>${at.length}</b><span>答题尝试次数</span></div><div class="stat"><b>${first.length ? Math.round((first.filter((e) => e.correct).length / first.length) * 100) + "%" : "—"}</b><span>无提示首次正确 · ${first.length} 次</span></div><div class="stat"><b>${at.filter((e) => e.correct && e.hintLevel > 0).length}</b><span>提示后完成</span></div></div><p class="parent-note">无提示首次答对（另排除“我提示了”和“误触”）　<strong data-adjusted-first>${adjustedFirst(at)}</strong></p><p class="parent-note">这里显示当前登录账号或当前游客的记录。首次正确率仅统计未使用提示的第一次提交；重玩单独保留，不能等同于独立新题掌握率。单次答错不代表理解偏差。分饼干时，错答会提示检查是否一样多，后续答对记录为提示后完成。守护战里，接漏或投偏不记答题错误。表里可看到第几轮和对应的练习关。不同玩法的样本不可直接比较。</p><div class="parent-actions"><button data-act="export-json">导出完整记录 JSON</button><button data-act="export-csv">导出答题 CSV</button><button data-act="analysis">下载大模型分析说明</button><button data-act="backup">导出完整备份</button><button data-act="import">恢复备份</button><button data-act="boarding">${state.pet.boarding ? "结束外出托管" : "开启外出托管"}</button></div><p class="parent-note">${state.pet.boarding ? "托管中：不会因跨日缺粮而虚弱。" : "每天按北京时间计算，最多喂 2 根；长期未登录不累计欠饭。"} · 胡萝卜 ${state.balance} 根 · 今天已喂 ${Math.min(state.pet.fed, ECONOMY.dailyFood)}/${ECONOMY.dailyFood}</p><details open><summary>知识点观察</summary><div class="table-wrap"><table><thead><tr><th>知识点</th><th>无提示首次正确 / 样本</th><th>提示后完成</th></tr></thead><tbody>${
    skills
      .map((t) => {
        const a = first.filter((e) => e.question.tag === t),
          h = at.filter(
            (e) => e.question.tag === t && e.correct && e.hintLevel > 0,
          );
        return `<tr><td>${esc(t)}</td><td>${a.filter((e) => e.correct).length} / ${a.length}</td><td>${h.length}</td></tr>`;
      })
      .join("") || '<tr><td colspan="3">玩过关卡后，这里会出现记录。</td></tr>'
  }</tbody></table></div></details><details open><summary>逐次答题记录</summary><div style="margin-top:15px"><select id="filter" aria-label="筛选关卡"><option value="all">全部关卡</option>${levels.map((l) => `<option value="${l.id}" ${parentFilter == l.id ? "selected" : ""}>第${displayLevel(l.id)}关 · ${l.title}</option>`).join("")}</select></div><div class="table-wrap"><table><thead><tr><th>时间 / 题目</th><th>答案</th><th>结果</th><th>尝试 / 提示</th><th>有效时长</th><th>家长标记</th></tr></thead><tbody>${
    filter
      .slice(-100)
      .reverse()
      .map(
        (e) =>
          `<tr><td>${new Date(e.at).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}<br><small>第${esc(displayLevel(e.level))}关 · ${esc(e.question.tag)}${e.sourceLevel?" · 第"+esc(e.round)+"轮 · 来自第"+esc(displayLevel(e.sourceLevel))+"关":""}</small><br>${esc(e.question.prompt)}</td><td>${esc(describe(e.question,e.answer))}<br><small>正确：${esc(describe(e.question,e.question.answer))}</small></td><td><span class="tag">${esc(e.outcome)}</span></td><td>第 ${esc(e.attemptNumber)} 次<br>提示 ${esc(e.hintLevel)} 级</td><td>${(e.activeMs / 1000).toFixed(1)} 秒</td><td><select data-note="${esc(e.id)}" aria-label="家长标记"><option value="">未标记</option>${["我提示了", "误触", "口头答对了", "注意力分散"].map((n) => `<option ${e.parentNote === n ? "selected" : ""}>${n}</option>`).join("")}</select></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="6">暂无记录，去完成一个小任务吧。</td></tr>'
  }</tbody></table></div></details><details><summary>胡萝卜收支记录</summary><div class="table-wrap"><table>${state.ledger
    .slice(-100)
    .reverse()
    .map(
      (e) =>
        `<tr><td>${esc(e.reason)}</td><td>${e.amount > 0 ? "+" : ""}${esc(e.amount)}</td><td>${new Date(e.at).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}</td></tr>`,
    )
    .join(
      "",
    )}</table></div></details><details><summary>数据与分析约定</summary><p class="parent-note">JSON 包含题目原貌、选项、每次尝试、提示、关键操作和家长标记。时长从进入题目开始累计，排除页面隐藏时间，但仍可能包含走神、听题及家长交谈。分析时请保留证据和不确定性，不根据少量样本给孩子贴标签。导出文件由家长自行决定是否提交给大模型。</p></details><input id="import-file" type="file" accept="application/json,.json" hidden></section>`;
}

export async function mountManager(host, { request, esc, expired }) {
  host.innerHTML = `<div class="manager-heading"><h2>注册管理</h2><span>仅家庭内网 · 15 分钟后自动锁定</span></div>
    <p>给每个孩子一个单独的账号。停用或重设密码会让这个账号在所有设备上退出，已有进度会保留。</p>
    <form class="register-form">
      <label>游戏账号<input name="name" type="text" maxlength="24" required placeholder="例如 月月" autocomplete="off" spellcheck="false"></label>
      <label>登录密码<input name="password" type="password" minlength="8" maxlength="128" required placeholder="至少 8 个字符" autocomplete="new-password"></label>
      <button class="sun-btn" type="submit">注册账号</button>
    </form>
    <div class="manage-notice" role="status"></div>
    <div class="players-list"></div>`;
  const notice = host.querySelector(".manage-notice");
  const list = host.querySelector(".players-list");
  const form = host.querySelector(".register-form");
  function show(users) {
    list.innerHTML =
      users
        .map(
          (u) => `<div class="player-row" data-id="${esc(u.id)}">
      <div class="player-summary"><b>${esc(u.name)}</b><small>${u.enabled ? "可登录" : "已停用"} · ${u.updated ? "上次同步于 " + new Date(u.updated).toLocaleString("zh-CN") : "尚未同步进度"}</small></div>
      <button class="soft-btn" data-reset>重设密码</button>
      <button class="soft-btn" data-toggle="${u.enabled ? "disable" : "enable"}">${u.enabled ? "停用" : "启用"}</button>
      <form class="reset-form" hidden><label>新密码<input type="password" name="password" placeholder="至少 8 个字符" minlength="8" maxlength="128" autocomplete="new-password" required></label><button class="sun-btn" type="submit">确认重设</button></form>
      </div>`,
        )
        .join("") ||
      '<p class="empty-players">还没有游戏账号，在上面注册第一个吧。</p>';
  }
  let saving = false;
  async function change(data, msg = "") {
    if (saving) return;
    saving = true;
    notice.textContent = "请稍候…";
    notice.classList.remove("bad");
    host.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      const { users } = await request("/manage/users", data);
      if (!host.isConnected) return;
      show(users);
      if (data?.action === "create") form.reset();
      notice.textContent = msg;
    } catch (e) {
      if (!host.isConnected) return;
      notice.textContent = e.message;
      notice.classList.add("bad");
      if (e.status === 401) expired();
    } finally {
      saving = false;
      host.querySelectorAll("button").forEach((b) => (b.disabled = false));
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    change(
      { action: "create", ...Object.fromEntries(new FormData(form)) },
      "注册成功，可以回到首页登录了。",
    );
  };
  list.onclick = (e) => {
    const row = e.target.closest("[data-id]");
    if (!row || saving) return;
    if (e.target.matches("[data-reset]")) {
      const reset = row.querySelector(".reset-form");
      reset.hidden = !reset.hidden;
      e.target.textContent = reset.hidden ? "重设密码" : "取消";
      if (!reset.hidden) reset.querySelector("input").focus();
      else reset.reset();
    }
    const action = e.target.dataset.toggle;
    if (!action) return;
    if (
      action === "disable" &&
      !confirm(
        "确定停用 " +
          row.querySelector("b").textContent +
          "？所有设备都会退出，进度仍保留。",
      )
    )
      return;
    change(
      { action, id: row.dataset.id },
      action === "disable" ? "账号已停用。" : "账号已启用。",
    );
  };
  list.onsubmit = (e) => {
    e.preventDefault();
    const id = e.target.closest("[data-id]").dataset.id;
    change(
      { action: "reset", id, password: new FormData(e.target).get("password") },
      "密码已重设，请用新密码登录。",
    );
  };
  await change();
}
