import { storyLight } from "./story-light.js";
import { trackStories } from "./track-model.js";
import { windowStories } from "./window-model.js";
import { dockStories } from "./dock-model.js";
import { mountTrack } from "./track.js";
import { mountWindow } from "./window.js";
import { mountDock } from "./dock.js";
import { mountCourtyard } from "./courtyard.js";
import { courtyardStories } from "./courtyard-model.js";
import { mountFamilyGames } from './family-games.js';
import { familyStories } from './family-games-model.js';
import { mountGardenChallenge } from "./garden-challenge.js";
import { failGarden } from "./garden-challenge-model.js";
import { displayLevel } from "./level-order.js";
import { partyEntryArt,partyAlbumArt } from "./party-studio-art.js";
import { savedParty, openParty } from "./party-studio-model.js";
import { storyMathStories } from "./story-math-model.js";
import { companionEntries, companionView, dressRabbit, mountCompanion } from "./pet-companion.js";
import { mountStoryMath } from "./story-math.js";
import { homeCover } from "./home-art.js";
import { actionArt } from "./interaction-art.js";
import { mountWeekend } from "./weekend.js";
import { mountBonus } from "./bonus.js";
import { bonusStories } from "./bonus-model.js";
import {
  initial,
  uid,
  rollDay,
  feed,
  finish,
  classify,
  csvCell,
  validBackup,
  dayKey,
  startParty,
  serveParty,
} from "./model.js";
import { ECONOMY, quoteReward } from "./economy.js";
import { openStore, write } from "./store.js";
import { levels, questions, choices } from "./content.js";
import { character, storyProp } from "./art.js";
import * as sound from "./audio.js";
import { mountAdventure } from "./adventure.js";
import {
  adventureQuestions,
  newAdventure,
  adventureTitles,
} from "./adventure-model.js";
import { mountPartyPlay } from "./party-play.js";
import { mountPet } from "./pet-life.js";
import { bindTap } from "./direct-drag.js";
let petLife;
let companionMode = "walk";
let destroyCompanion = () => {};
let savingCompanionPurchase = false;
let storageFailed = false;
let destroyParty = () => {};
let destroyAdventure = () => {};
const app = document.querySelector("#app");
app.insertAdjacentHTML("beforebegin", storyLight());
// Keep system text and image gestures outside the play surface.
for (const type of ["selectstart", "dragstart", "contextmenu"]) {
  document.addEventListener(type, (event) => {
    if (event.target instanceof Element &&
        event.target.closest("[data-play-surface], .rotate-device") &&
        !event.target.closest("input, textarea, select, [contenteditable]")) {
      event.preventDefault();
    }
  });
}
let state,
  view = "home",
  busy = false,
  storyIndex = 0,
  storyTimer,
  storyGeneration = 0,
  toastTimer,
  tickStart = 0,
  elapsed = 0,
  attempts = 0,
  hint = 0,
  selected = 0,
  solved = false,
  wrong = null,
  busShown = false,
  activeQuestion = "",
  parentFilter = "all",
  homePage = 0,
  sessionId = uid(),
  lockRelease;
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const run = () => state.runs[state.active];
const level = () => levels.find((l) => l.id === run()?.level);
const question = () => run()?.questions[run().step];
function toast(t) {
  const e = document.querySelector("#toast");
  e.textContent = t;
  e.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.remove("show"), 3000);
}
async function persist() {
  if (storageFailed) return false;
  try {
    await write(state);
    return true;
  } catch (e) {
    if (storageFailed) return false;
    storageFailed = true;
    window.dispatchEvent(new Event("aoao-storage-failed"));
    for (const child of app.children) child.inert = true;
    busy = true;
    app.insertAdjacentHTML(
      "beforeend",
      '<div class="saving-error">存档暂时无法写入。请保留此页面，并导出备份。<button id="emergency">导出备份</button></div>',
    );
    bindTap(document.querySelector("#emergency"), () =>
      download("aoao-backup.json", JSON.stringify(state, null, 2)));
    return false;
  }
}
async function persistCompanionPurchase() {
  savingCompanionPurchase = true;
  busy = true;
  try {
    return await persist();
  } finally {
    savingCompanionPurchase = false;
    busy = storageFailed;
  }
}
function event(type, data = {}) {
  state.events.push({
    id: uid(),
    type,
    at: new Date().toISOString(),
    sessionId,
    runId: run()?.id ?? null,
    level: run()?.level ?? null,
    displayLevel: run()?.level ? displayLevel(run().level) : null,
    questionIndex: run()?.step ?? null,
    ...data,
  });
}
function runningTime() {
  return elapsed + (tickStart ? performance.now() - tickStart : 0);
}
function stopTimer() {
  if (tickStart) {
    elapsed += performance.now() - tickStart;
    tickStart = 0;
  }
}
function saveQuestionDraft() {
  if (view === "game" && run() && !solved) {
    run().draft = {
      step: run().step,
      attempts,
      hint,
      selected,
      elapsed: runningTime(),
    };
  }
}
function transition(v) {
  destroyCompanion();
  destroyCompanion = () => {};
  destroyAdventure();
  destroyAdventure = () => {};
  petLife?.destroy();
  clearTimeout(storyTimer);
  storyGeneration++;
  sound.stop();
  stopTimer();
  view = v;
  render();
}
function render() {
  if (storageFailed) return;
  destroyCompanion();
  destroyCompanion = () => {};
  destroyParty();
  destroyParty = () => {};
  if (view === "adventure") return;
  app.toggleAttribute("data-play-surface", view !== "parent");
  petLife?.destroy();
  app.innerHTML =
    view === "home"
      ? home()
      : view === "story"
        ? story()
        : view === "game"
          ? game()
          : view === "finish"
            ? finishView()
            : view === "party"
              ? partyView()
              : view === "companion" ? companionView(companionMode,state) : parent();
  bind();
  if (view === "party") {
    if (!state.party.version) bindPartyExtras();
    else destroyParty = mountPartyPlay(app.querySelector(".party-play-host"), { state, save: persist, log: event, canPlay: () => !busy });
  }
  if (view === "companion")
    destroyCompanion = mountCompanion(app, companionMode, state, {save:persist,savePurchase:persistCompanionPurchase,log:event,home:goHome});
  if (view === "home") {
    dressRabbit(app.querySelector(".rabbit-button svg"), state.pet);
    petLife = mountPet(app.querySelector(".pet-stage"), {
      onFeed: () => act("feed"),
      canFeed: () => !busy,
      isFull: () => state.pet.fed >= ECONOMY.dailyFood || state.balance < 1,
      log: (type, data) => {
        event(type, data);
        persist();
      },
    });
  }
}
function home() {
  rollDay(state);
  const p = state.pet;
  return `<section class="home animate-in"><div class="stars"></div><header class="topbar"><div class="brand">☾ 月团团 <small>和布鲁伊一起 · 数学小冒险</small></div><div class="top-actions"><span class="pill balance" aria-label="胡萝卜库存 ${state.balance}">🥕 ${state.balance}</span><button class="pill" data-act="mute" aria-label="${state.muted ? "开启" : "关闭"}声音">${state.muted ? "🔇" : "🔊"}</button><button class="pill" data-act="parent-gate">家长</button></div></header><div class="home-grid"><section class="pet-zone"><p class="overline">我的月亮小伙伴</p><h1>${p.fed >= ECONOMY.dailyFood ? "吃饱饱，去冒险！" : "月团团在等你呀"}</h1><p class="intro">${p.boarding ? "正在托管，安心休息吧" : p.weak ? "团团有点没精神，喂它就会慢慢恢复" : p.fed >= ECONOMY.dailyFood ? "谢谢你的胡萝卜！摸摸我的耳朵吧" : "今天也一起收集胡萝卜吧"}</p><div class="pet-stage"><div class="earth"></div><span class="tiny-star one">✦</span><span class="tiny-star two">✧</span><div class="moon"><i class="crater a"></i><i class="crater b"></i></div><button class="rabbit-button ${p.weak ? "weak" : ""}" aria-label="摸摸月团团的耳朵、脸或肚子">${character("rabbit")}</button><span class="pet-name">月团团 · 月亮居民</span></div><div class="pet-controls"><div class="feed-label">今天的小肚子 <span class="food-dots">${Array.from({ length: ECONOMY.dailyFood }, (_, i) => `<span class="food-dot ${i < p.fed ? "full" : ""}">🥕</span>`).join("")}</span><span>${Math.min(p.fed, ECONOMY.dailyFood)}/${ECONOMY.dailyFood}</span></div><button class="primary" data-act="feed">${p.fed >= ECONOMY.dailyFood ? "♡ 已经吃饱啦" : "🥕 喂一根胡萝卜"}</button><div class="home-party-links"><button class="birthday-link" data-act="birthday" aria-label="月团团生日会，装饰蛋糕和吹蜡烛">${partyEntryArt("birthday")}<span>生日会</span></button><button class="party-link" data-act="party-menu">${partyEntryArt("dinner")}<span>兔子聚会</span></button></div>${companionEntries()}</div></section><section class="adventure"><div class="section-label"><h2>今天，去哪儿玩？</h2>${adventurePager()}</div>${levels.filter((l) => adventurePage(l.id) === homePage).map((l) => `<button class="level-card ${l.color}" data-level="${l.id}"><div><span class="level-no">小冒险 ${String(displayLevel(l.id)).padStart(2,"0")}</span><span class="level-title">${l.title}${state.completed[l.id] ? '<span class="done">✓</span>' : ""}</span><span class="level-subtitle">${state.active && run()?.level === l.id && !run().settled ? "继续上次的小冒险" : l.subtitle}</span></div><span class="reward-chip">🥕 ${quoteReward(state, l.id, dayKey()).amount} 根 · ${state.completed[l.id] ? "复习" : "首通"}</span><div class="level-art">${homeCover(l.id)}</div></button>`).join("")}</section></div><p class="home-foot">不着急，慢慢想。每一次尝试，都在长大。</p></section>`;
}
function top() {
  return `<header class="game-top"><button class="back" data-act="home" aria-label="保存并返回月亮">⌂</button><div class="game-name">${level().title}<small>布鲁伊家的周末 · 第 ${level().id} 个故事</small></div><div class="game-tools"><button class="icon-btn" data-act="repeat" aria-label="再听一遍">🔊</button><span class="pill" style="color:#997340">🥕 ${state.balance}</span></div></header>`;
}
function story() {
  const l = level(),
    line = l.story[storyIndex];
  return `<section class="screen">${top()}<div class="story-world l${l.id}"><div class="cloud"></div><div class="cloud two"></div><div class="sun"></div><div class="story-prop prop-${l.id}">${storyProp(l.id)}</div><div class="cast">${["bluey", "bingo", "dad"].map((c) => character(c, c === line[0] ? "speaking" : "")).join("")}</div><div class="speech animate-in"><b>${{ bluey: "布鲁伊", bingo: "宾果", dad: "爸爸" }[line[0]]}</b>${line[1]}</div><div class="story-bottom"><span class="story-counter">${storyIndex + 1} / ${l.story.length}</span><button class="secondary" data-act="skip">跳过故事</button><button class="primary" data-act="story-next">${storyIndex === 2 ? "一起玩吧" : "继续听"}</button></div></div></section>`;
}
const cookies = (n, extra = "") =>
  Array.from(
    { length: n },
    (_, i) =>
      `<span class="cookie ${extra}" aria-label="第${i + 1}块饼干"></span>`,
  ).join("");
function game() {
  const r = run(),
    q = question();
  return `<section class="screen animate-in">${top()}<div class="progress">${r.questions.map((_, i) => `<span class="step ${i < r.step ? "complete" : i === r.step ? "current" : ""}"></span>`).join("")}</div><div class="question-heading"><h1>${esc(q.prompt)}</h1></div><div class="workspace"><div class="guide">${character(level().character)}</div>${scene(q)}${hint ? `<div class="hint-banner">${hintText(q)}</div>` : ""}</div><div class="answers">${answerButtons(q)}</div><div class="feedback" aria-live="polite">${solved ? "✓ 你帮上大忙啦！" : wrong !== null ? "再试一次，我们可以摆一摆。" : hint ? "可以慢慢想，也可以再听一次。" : " "}</div><div class="game-bottom">${solved ? `<button class="primary purple" data-act="next">${r.step === r.questions.length - 1 ? "看看故事结尾" : "继续冒险"}</button>` : `<button class="hint-btn" data-act="hint">💡 ${hint >= 1 ? "一起演示" : "给我一点提示"}</button><span class="small-help">第 ${r.step + 1} / ${r.questions.length} 个小任务</span>`}</div></section>`;
}
function scene(q) {
  if (q.type === "compare")
    return `<div class="compare-box"><div class="counter-row"><span class="row-label">上排</span>${cookies(q.a)}</div><div class="counter-row ${hint ? "" : "spread"}"><span class="row-label">下排</span>${cookies(q.b)}</div></div>`;
  if (q.type === "fill")
    return `<span class="target-label">野餐需要 ${q.total} 块</span><div class="plate">${cookies(q.a)}${cookies(selected, "new")}</div><div class="tray"><button class="cookie-add" data-act="add" aria-label="放入一块饼干" ${solved ? "disabled" : ""}>${cookies(1)}</button><span class="small-help">点一下，放一块</span><button class="secondary" data-act="remove" ${selected === 0 || solved ? "disabled" : ""}>拿回一块</button></div>`;
  if (q.type === "bus") {
    const show = busShown || hint >= 2 || solved;
    return `<div class="bus-scene"><div class="bus ${busShown ? "driving" : ""}"><div class="bus-count">${show ? "看看现在的乘客" : "出发时的乘客"}</div><div class="windows">${Array.from({ length: show ? q.answer : q.a }, (_, i) => `<span class="passenger">${["🐻", "🐱", "🐸", "🐼", "🐨", "🦊", "🐵", "🐷", "🐥", "🐰"][i]}</span>`).join("")}</div><i class="wheel"></i><i class="wheel right"></i></div><div class="bus-sign">${q.delta > 0 ? "上车" : "下车"}<br><b>${Math.abs(q.delta)} 位</b><br><button class="hint-btn" data-act="bus-play" style="padding:10px;font-size:13px">看变化</button></div></div>`;
  }
  return `<span class="target-label">一共有 ${q.total} 块饼干</span><div class="hidden-area"><div class="plate">${cookies(q.a)}</div>${hint >= 2 || solved ? `<div class="plate" style="width:220px;background:#fff1d4">${cookies(q.answer)}</div>` : '<div class="hat" aria-label="盖住饼干的帽子">?</div>'}</div>`;
}
function answerButtons(q) {
  if (q.type === "fill")
    return `<button class="answer word ${solved ? "correct" : ""}" data-answer="${selected}" ${solved ? "disabled" : ""}>放好啦 · ${selected} 块</button>`;
  const options =
    q.type === "compare"
      ? [
          ["top", "上排更多"],
          ["same", "一样多"],
          ["bottom", "下排更多"],
        ]
      : q.options.map((n) => [n, n]);
  return options
    .map(
      ([v, t]) =>
        `<button class="answer ${typeof v === "string" ? "word" : ""} ${solved && v === q.answer ? "correct" : ""} ${wrong === v ? "wrong" : ""}" data-answer="${v}" ${solved ? "disabled" : ""}>${t}</button>`,
    )
    .join("");
}
function hintText(q) {
  if (hint >= 2)
    return q.type === "hidden"
      ? `把两部分一起数数：${q.a} 和 ${q.answer} 合起来是 ${q.total}`
      : q.type === "fill"
        ? `盘里有 ${q.a}，再添 ${q.answer} 块就够啦`
        : q.type === "compare"
          ? "把上下两排一一配对，再看看有没有多出来的。"
          : `现在可以数一数，一共有 ${q.answer} 位乘客。`;
  return {
    compare: "把两排饼干一一配对，看看有没有多出来的。",
    fill: "从盘里已有的饼干开始，添到需要的数量。",
    bus: q.delta > 0 ? "上车后，乘客变多了。" : "下车后，乘客变少了。",
    hidden: "看得见的和藏起来的，合起来就是全部。",
  }[q.type];
}
function finishView() {
  return `<section class="screen">${top()}<div class="confetti"></div><div class="finish"><div>${character(level().character)}</div><h1>今天的小冒险，完成！</h1><p>${level().ending}</p><div class="prize">🥕 获得 ${run().reward} 根胡萝卜</div><p class="small-help">已经放进你的胡萝卜篮，可以回月亮喂团团啦。</p><button class="primary" data-act="home">回家喂月团团</button></div></section>`;
}
async function startLevel(id) {
  if (busy) return;
  busy = true;
  destroyAdventure();
  petLife?.destroy();
  const existing = Object.values(state.runs).find(
    (r) => r.level === id && !r.settled && r.adventure?.version === 2,
  );
  const r = existing || {
    id: uid(),
    level: id,
    step: 0,
    questions: adventureQuestions(
      id,
      Object.values(state.runs)
        .filter((x) => x.level === id)
        .at(-1)?.questions || [],
    ),
    startedAt: new Date().toISOString(),
    settled: false,
    adventure: newAdventure(id),
  };
  state.runs[r.id] = r;
  state.active = r.id;
  if (!(await persist())) return;
  busy = false;
  view = "adventure";
  app.setAttribute("data-play-surface", "");
  sound.stop();
  const mount = trackStories[id] ? mountTrack : windowStories[id] ? mountWindow : dockStories[id] ? mountDock : courtyardStories[id] ? mountCourtyard : familyStories[id] ? mountFamilyGames : id===63 ? mountGardenChallenge : storyMathStories[id] ? mountStoryMath : bonusStories[id] ? mountBonus : id >= 4 ? mountWeekend : mountAdventure;
  destroyAdventure = mount(app, {
    run: r,
    save: persist,
    log: event,
    home: () => {
      transition("home");
      if (id >= 21 && r.settled && r.reward > 0)
        app.querySelector(".balance")?.classList.add("studio-earned");
    },
    restart: () => startLevel(id),
    fail: async () => {if(failGarden(r))event("run_failed",{reason:"garden_stolen_all",reward:0});return await persist();},
    complete: async () => {
      if (storageFailed || r.settled) return false;
      finish(state, r);
      event("run_finished", { reward: r.reward });
      return await persist();
    },
  });
}
async function playStory() {
  const gen = ++storyGeneration;
  await sound.say(level().story[storyIndex][1]);
  if (gen !== storyGeneration || view !== "story" || document.hidden) return;
  storyTimer = setTimeout(() => nextStory(), 1800);
}
async function nextStory() {
  clearTimeout(storyTimer);
  storyGeneration++;
  sound.stop();
  if (storyIndex < 2) {
    storyIndex++;
    render();
    playStory();
  } else await beginGame();
}
async function beginGame() {
  if (busy) return;
  busy = true;
  run().storySeen = true;
  if (!(await persist())) return;
  busy = false;
  enterQuestion();
}
function enterQuestion() {
  const r = run(),
    d = r.draft?.step === r.step ? r.draft : null;
  attempts = d?.attempts || 0;
  hint = d?.hint || 0;
  selected = d?.selected || 0;
  elapsed = d?.elapsed || 0;
  solved = !!d?.solved;
  wrong = null;
  busShown = false;
  activeQuestion = `${r.id}:${r.step}`;
  transition("game");
  tickStart = document.hidden || solved ? 0 : performance.now();
  event("question_presented", {
    question: structuredClone(question()),
    resumed: !!d,
  });
  persist();
  sound.say(question().prompt);
}
async function answer(value) {
  if (busy || solved) return;
  busy = true;
  const q = question();
  const v = q.type === "compare" ? value : Number(value);
  attempts++;
  const correct = v === q.answer;
  event("attempt", {
    question: structuredClone(q),
    answer: v,
    correct,
    attemptNumber: attempts,
    hintLevel: hint,
    activeMs: Math.round(runningTime()),
    selectedCount: selected,
    outcome: correct ? classify(attempts, hint) : "尚未答对",
  });
  wrong = correct ? null : v;
  if (correct) {
    solved = true;
    stopTimer();
    run().draft = {
      step: run().step,
      attempts,
      hint,
      selected,
      elapsed,
      solved: true,
    };
  } else saveQuestionDraft();
  if (!(await persist())) return;
  busy = false;
  render();
  sound.tone(correct);
  sound.say(correct ? "答对啦！" : "再想一想，我们可以摆一摆。");
}
async function next() {
  if (busy || !solved) return;
  busy = true;
  run().step++;
  delete run().draft;
  if (run().step >= run().questions.length) {
    finish(state, run(), level().reward);
    event("level_completed", { reward: run().reward });
    if (!(await persist())) return;
    busy = false;
    transition("finish");
    sound.say(level().ending);
  } else {
    if (!(await persist())) return;
    busy = false;
    enterQuestion();
  }
}
async function giveHint() {
  if (busy || solved) return;
  hint = Math.min(2, hint + 1);
  event("hint", { hintLevel: hint, question: structuredClone(question()) });
  saveQuestionDraft();
  await persist();
  render();
  sound.say(
    hint >= 2
      ? "我们一起来数一数。"
      : {
          compare: "看看每一块饼干，试着一一配对。",
          fill: "点一下小饼干，就能放进盘子。",
          bus: "看看乘客是上车，还是下车。",
          hidden: "看得见的和藏起来的，合起来就是全部。",
        }[question().type],
  );
}
async function goHome() {
  if (busy) return;
  saveQuestionDraft();
  if (!(await persist())) return;
  transition("home");
}
function modal(html) {
  const e = document.createElement("div");
  e.className = "overlay";
  e.toggleAttribute("data-play-surface", view !== "parent");
  e.innerHTML = `<div class="modal">${html}</div>`;
  document.body.append(e);
  return e;
}
function gate() {
  const e = modal(
    '<h2>家长的小门</h2><p>请大人输入 <b>家长</b> 两个字，查看学习记录。</p><input id="gate-input" aria-label="输入家长" style="font-size:22px;padding:12px;width:100%;margin-bottom:20px"><div class="actions"><button class="primary" id="gate-enter">进入</button><button class="secondary" id="gate-cancel">回去玩</button></div>',
  );
  e.querySelector("#gate-enter").onclick = () => {
    if (e.querySelector("input").value.trim() === "家长") {
      e.remove();
      transition("parent");
    } else toast("请大人输入“家长”");
  };
  e.querySelector("#gate-cancel").onclick = () => e.remove();
}
function parent() {
  const at = state.events.filter((e) => e.type === "attempt");
  const first = at.filter((e) => e.attemptNumber === 1 && e.hintLevel === 0);
  const filter =
    parentFilter === "all"
      ? at
      : at.filter((e) => e.level === Number(parentFilter));
  const skills = [...new Set(at.map((e) => e.question.tag))];
  return `<section class="parent"><header class="topbar"><div><p class="overline" style="color:#9c89ac">家长观察室</p><h1>每一次尝试，都值得看见</h1></div><button class="secondary" data-act="home">回到月亮</button></header><div class="stats"><div class="stat"><b>${Object.values(state.completed).reduce((a, b) => a + b, 0)}</b><span>完成的冒险</span></div><div class="stat"><b>${at.length}</b><span>答题尝试次数</span></div><div class="stat"><b>${first.length ? Math.round((first.filter((e) => e.correct).length / first.length) * 100) + "%" : "—"}</b><span>无提示首次正确 · ${first.length} 次</span></div><div class="stat"><b>${at.filter((e) => e.correct && e.hintLevel > 0).length}</b><span>提示后完成</span></div></div><p class="parent-note">数据只保存在当前浏览器。首次正确率仅统计未使用提示的第一次提交；重玩单独保留，不能等同于独立新题掌握率。单次答错不代表理解偏差。第4～8关提供操作示范；分饼干在错答后会提示检查是否一样多，后续答对记录为提示后完成。不同玩法的样本不可直接比较。</p><div class="parent-actions"><button data-act="export-json">导出完整记录 JSON</button><button data-act="export-csv">导出答题 CSV</button><button data-act="analysis">下载大模型分析说明</button><button data-act="backup">导出完整备份</button><button data-act="import">恢复备份</button><button data-act="boarding">${state.pet.boarding ? "结束外出托管" : "开启外出托管"}</button></div><p class="parent-note">${state.pet.boarding ? "托管中：不会因跨日缺粮而虚弱。" : "每天按北京时间计算，最多喂 2 根；长期未登录不累计欠饭。"} · 胡萝卜 ${state.balance} 根 · 今天已喂 ${Math.min(state.pet.fed, ECONOMY.dailyFood)}/${ECONOMY.dailyFood}</p><details open><summary>知识点观察</summary><div class="table-wrap"><table><thead><tr><th>知识点</th><th>无提示首次正确 / 样本</th><th>提示后完成</th></tr></thead><tbody>${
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
          `<tr><td>${new Date(e.at).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}<br>${esc(e.question.prompt)}</td><td>${esc(e.answer)}<br><small>正确：${esc(e.question.answer)}</small></td><td><span class="tag">${esc(e.outcome)}</span></td><td>第 ${e.attemptNumber} 次<br>提示 ${e.hintLevel} 级</td><td>${(e.activeMs / 1000).toFixed(1)} 秒</td><td><select data-note="${e.id}" aria-label="家长标记"><option value="">未标记</option>${["我提示了", "误触", "口头答对了", "注意力分散"].map((n) => `<option ${e.parentNote === n ? "selected" : ""}>${n}</option>`).join("")}</select></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="6">暂无记录，去完成一个小任务吧。</td></tr>'
  }</tbody></table></div></details><details><summary>胡萝卜收支记录</summary><div class="table-wrap"><table>${state.ledger
    .slice(-100)
    .reverse()
    .map(
      (e) =>
        `<tr><td>${esc(e.reason)}</td><td>${e.amount > 0 ? "+" : ""}${e.amount}</td><td>${new Date(e.at).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}</td></tr>`,
    )
    .join(
      "",
    )}</table></div></details><details><summary>数据与分析约定</summary><p class="parent-note">JSON 包含题目原貌、选项、每次尝试、提示、关键操作和家长标记。时长从进入题目开始累计，排除页面隐藏时间，但仍可能包含走神、听题及家长交谈。分析时请保留证据和不确定性，不根据少量样本给孩子贴标签。导出文件由家长自行决定是否提交给大模型。</p></details><input id="import-file" type="file" accept="application/json,.json" hidden></section>`;
}
function download(name, content, type = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function exportCsv() {
  const fields = [
    "at",
    "level",
    "displayLevel",
    "runId",
    "questionId",
    "prompt",
    "tag",
    "answer",
    "correctAnswer",
    "correct",
    "attemptNumber",
    "hintLevel",
    "activeMs",
    "outcome",
    "parentNote",
  ];
  const rows = state.events
    .filter((e) => e.type === "attempt")
    .map((e) => ({
      ...e,
      displayLevel: displayLevel(e.level),
      questionId: e.question.id,
      prompt: e.question.prompt,
      tag: e.question.tag,
      correctAnswer: e.question.answer,
    }));
  download(
    `aoao-attempts-${dayKey()}.csv`,
    "\uFEFF" +
      [
        fields.map(csvCell).join(","),
        ...rows.map((r) => fields.map((k) => csvCell(r[k])).join(",")),
      ].join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
const analysisPrompt = `你是一位幼儿数学学习观察者。分析随附的 aoao-math JSON，孩子4岁，能数到100、理解1000和10000、会简单加减。\n只依据事件中的题目、答案、提示、重复练习和家长标记提出假设，不作心理或医学诊断。\n1. 按知识点统计无提示首次答对、独立重试答对、提示后答对、演示后完成，列出样本数。重复相同题目不可视为全新独立证据。\n2. 每项可能的理解偏差引用具体 event id / runId / question.id 和答案序列，至少提出一种其他解释（误触、题意、注意力）。\n3. activeMs 是本题累计前台时长，不是每次尝试的纯思考时间。不能据此断言能力不足。\n4. 提出2到3道用于验证每项假设的新题，保留同一数学关系，改变物品或题目表述。\n5. 推荐下一关故事、教学目标、数值范围、提示路径、答案与干扰项的数学依据。题目应可用实物操作完成，不依赖识字。\n6. 输出：观察事实、可能解释、不确定性、验证题、下一关建议。样本不足明确说明。`;
const adventurePages = [1, 9, 16, 21, 24, 30, 33, 38, 43, 48, 53, 58, 63, 68, 73, 78, 83];
for (let first = 88; first <= levels.length; first += 5) adventurePages.push(first);
const lastAdventurePage = adventurePages.length - 1;
const adventurePage = (level) => adventurePages.findLastIndex((first) => displayLevel(level) >= first);

function adventurePager() {
  const arrow = (left) => `<svg viewBox="0 0 52 38" aria-hidden="true"><path d="${left ? "M31 9L17 19L31 29" : "M19 9L33 19L19 29"}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<div class="adventure-pager">
    ${homePage > 0 && homePage < lastAdventurePage ? `<button class="adventure-back" data-adventure-back aria-label="上一页冒险">${arrow(true)}</button>` : ""}
    <button class="adventure-page" data-adventure-page aria-label="${homePage === lastAdventurePage ? "上一页冒险" : "下一页冒险"}">${arrow(homePage===lastAdventurePage)}
      <span class="adventure-page-dots" aria-hidden="true">${adventurePages.map((_,page)=>`<i class="${homePage===page?"current":""}"></i>`).join("")}</span>
    </button>
  </div>`;
}

function bindAdventureLinks() {
  const go = (page) => {
    homePage = page;
    // Keep the rabbit mounted while paging the adventure cards.
    const template = document.createElement("template");
    template.innerHTML = home();
    app.querySelector(".adventure").replaceWith(template.content.querySelector(".adventure"));
    bindAdventureLinks();
  };
  const next = app.querySelector("[data-adventure-page]");
  if (next) bindTap(next, () => go(homePage === lastAdventurePage ? lastAdventurePage - 1 : homePage + 1));
  const back = app.querySelector("[data-adventure-back]");
  if (back) bindTap(back, () => go(homePage - 1));
  app.querySelectorAll("[data-level]").forEach((button) => {
    bindTap(button, () => {
      sound.unlock();
      startLevel(Number(button.dataset.level));
    });
  });
}
function bind() {
  bindAdventureLinks();

  app
    .querySelectorAll("[data-answer]")
    .forEach((b) => (b.onclick = () => answer(b.dataset.answer)));
  app
    .querySelectorAll("[data-act]")
    .forEach((b) => bindTap(b, () => act(b.dataset.act)));
  app
    .querySelectorAll("[data-serve]")
    .forEach((b) => (b.onclick = () => serve(Number(b.dataset.serve))));
  app.querySelector("#filter")?.addEventListener("change", (e) => {
    parentFilter = e.target.value;
    render();
  });
  app.querySelectorAll("[data-note]").forEach(
    (b) =>
      (b.onchange = async () => {
        state.events.find((e) => e.id === b.dataset.note).parentNote = b.value;
        await persist();
      }),
  );
  app.querySelector("#import-file")?.addEventListener("change", importBackup);
}
async function act(a) {
  sound.unlock();
  if (busy) return;
  if (a === "home") return goHome();
  if (["pet-walk", "pet-clothes", "pet-music", "pet-bubbles", "pet-toys"].includes(a)) {
    companionMode = a.slice(4);
    return transition("companion");
  }
  if (a === "parent-gate") return gate();
  if (a === "pet") {
    const b = app.querySelector(".rabbit-button");
    b.classList.add("happy");
    sound.tone();
    setTimeout(() => b?.classList.remove("happy"), 1500);
    return toast("月团团蹭了蹭你的手 ♡");
  }
  if (a === "feed") {
    if (petLife?.isEating?.()) return;
    busy = true;
    if (feed(state)) {
      event("pet_fed", { fed: state.pet.fed, balance: state.balance });
      if (!(await persist())) return;
      app.querySelector(".balance").textContent = `🥕 ${state.balance}`;
      app
        .querySelectorAll(".food-dot")
        .forEach((dot, i) => dot.classList.toggle("full", i < state.pet.fed));
      app.querySelector(".feed-label>span:last-child").textContent =
        `${state.pet.fed}/${ECONOMY.dailyFood}`;
      app
        .querySelector(".rabbit-button")
        .classList.toggle("weak", state.pet.weak);
      const pet = petLife;
      app.querySelector('[data-act="feed"]').textContent =
        state.pet.fed >= ECONOMY.dailyFood ? "♡ 已经吃饱啦" : "🥕 喂一根胡萝卜";
      pet?.eat(() => {
        if (view !== "home" || petLife !== pet) return;
        sound.say(state.pet.fed >= ECONOMY.dailyFood
          ? "今天吃饱啦，谢谢你照顾我！"
          : "谢谢你！胡萝卜真好吃！");
      });
      busy = false;
    } else {
      busy = false;
      petLife?.reactFull();
      sound.say(
        state.pet.fed >= ECONOMY.dailyFood
          ? "今天吃饱啦，剩下的存起来吧！"
          : "篮子空啦。先一起玩一会儿吧！",
      );
    }
    return;
  }

  if (a === "mute") {
    state.muted = !state.muted;
    sound.mute(state.muted);
    await persist();
    render();
    return;
  }
  if (a === "story-next") return nextStory();
  if (a === "skip") return beginGame();
  if (a === "next") return next();
  if (a === "hint") return giveHint();
  if (a === "repeat") {
    if (view === "story") return playStory();
    if (view === "game") {
      event("audio_replayed");
      persist();
      return sound.say(question().prompt);
    }
    return;
  }
  if (a === "add" || a === "remove") {
    if (solved) return;
    selected = Math.max(0, Math.min(12, selected + (a === "add" ? 1 : -1)));
    event("object_moved", { operation: a, selected });
    saveQuestionDraft();
    await persist();
    render();
    sound.tone();
    return;
  }
  if (a === "bus-play") {
    hint = Math.max(hint, 2);
    busShown = true;
    event("demonstration", {
      hintLevel: hint,
      question: structuredClone(question()),
    });
    saveQuestionDraft();
    await persist();
    render();
    sound.say(String(question().answer));
    return;
  }
  if (a === "party-menu") return partyMenu();
  if (a === "birthday") return partyMenu("birthday");
  if (a === "backup")
    return download(
      `aoao-backup-${dayKey()}.json`,
      JSON.stringify(state, null, 2),
    );
  if (a === "export-json")
    return download(
      `aoao-learning-${dayKey()}.json`,
      JSON.stringify(
        {
          schemaVersion: 1,
          exportedAt: new Date().toISOString(),
          profileId: state.profileId,
          levelCatalog: levels.map(l=>({id:l.id,displayLevel:displayLevel(l.id),title:l.title})),
          runs: state.runs,
          events: state.events,
        },
        null,
        2,
      ),
    );
  if (a === "export-csv") return exportCsv();
  if (a === "analysis")
    return download(
      "大模型分析说明.txt",
      analysisPrompt,
      "text/plain;charset=utf-8",
    );
  if (a === "boarding") {
    state.pet.boarding = !state.pet.boarding;
    if (state.pet.boarding) state.pet.weak = false;
    await persist();
    render();
    return;
  }
  if (a === "import") app.querySelector("#import-file").click();
}
async function importBackup(e) {
  const f = e.target.files[0];
  if (!f) return;
  let data;
  try {
    if (f.size > 20 * 1024 * 1024) throw Error("文件太大");
    data = JSON.parse(await f.text());
    if (!validBackup(data)) throw Error("不是有效的月团团备份");
    for (const r of Object.values(data.runs)) {
      if (
        !levels.some((l) => l.id === r.level) ||
        !Array.isArray(r.questions) ||
        !Number.isInteger(r.step) ||
        r.step < 0 ||
        r.step > r.questions.length
      )
        throw Error("关卡数据无效");
    }
  } catch (err) {
    toast("无法导入：" + err.message);
    return;
  }
  const m = modal(
    '<h2>恢复这个备份？</h2><p>当前存档会先下载一份备份，然后被导入的数据替换。</p><div class="actions"><button class="primary" id="yes">备份并恢复</button><button class="secondary" id="no">取消</button></div>',
  );
  m.querySelector("#no").onclick = () => m.remove();
  m.querySelector("#yes").onclick = async () => {
    download(
      `aoao-before-import-${Date.now()}.json`,
      JSON.stringify(state, null, 2),
    );
    state = data;
    if (await persist()) {
      sound.mute(state.muted);
      m.remove();
      render();
      toast("备份已恢复");
    }
  };
}
document.addEventListener("visibilitychange", () => {
  if (!state || storageFailed) return;
  if (document.hidden) {
    stopTimer();
    saveQuestionDraft();
    event("page_hidden");
    if (!savingCompanionPurchase) persist();
    clearTimeout(storyTimer);
    storyGeneration++;
    sound.stop();
  } else {
    rollDay(state);
    if (view === "game" && !solved) tickStart = performance.now();
    event("page_visible");
    if (!savingCompanionPurchase) persist();
    if (view === "home") render();
  }
});
window.addEventListener("pagehide", () => {
  if (state && !storageFailed && !savingCompanionPurchase) {
    saveQuestionDraft();
    persist();
  }
});
document.addEventListener("audio-blocked", () =>
  toast("点右上角的小喇叭，再听一次"),
);
async function boot() {
  try {
    if (navigator.locks) {
      const ready = new Promise((resolve) => {
        navigator.locks.request(
          "aoao-math-single-tab",
          { ifAvailable: true },
          async (lock) => {
            if (!lock) {
              resolve(false);
              return;
            }
            resolve(true);
            await new Promise((r) => (lockRelease = r));
          },
        );
      });
      if (!(await ready)) {
        app.innerHTML =
          '<div class="loading">月团团已经在另一个标签页玩啦。<br>请关掉那个页面，再刷新这里。</div>';
        return;
      }
    }
    state = await openStore();
    if ((trackStories[run()?.level] || windowStories[run()?.level] || dockStories[run()?.level] || courtyardStories[run()?.level] || familyStories[run()?.level] || run()?.level===63 || bonusStories[run()?.level] || storyMathStories[run()?.level]) && !run().settled) homePage = adventurePage(run().level);
    rollDay(state);
    sound.mute(state.muted);
    if (!(await persist())) return;
    render();
    const w = modal(
      `<div class="welcome">${character("rabbit")}<h2>月团团的数学小冒险</h2><p>和布鲁伊一起动动脑，<br>带胡萝卜回月亮，照顾小兔子。</p><p class="welcome-hint">轻点任意位置，开始玩</p></div>`,
    );
    w.id = "welcome-start";
    w.classList.add("welcome-entry");
    w.setAttribute("role", "button");
    w.setAttribute("aria-label", "轻点任意位置，进入游戏并打开声音");
    w.tabIndex = 0;
    let entered = false;
    const enter = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (entered) return;
      entered = true;
      if (e.type === "pointerup") {
        const swallowClick = (click) => {
          click.preventDefault();
          click.stopImmediatePropagation();
        };
        document.addEventListener("click", swallowClick, {
          capture: true,
          once: true,
        });
        document.addEventListener(
          "pointerdown",
          () => document.removeEventListener("click", swallowClick, true),
          { capture: true, once: true },
        );
      }
      sound.unlock();
      w.remove();
      sound.say("欢迎来到月团团的小家！点点兔子，或者去找布鲁伊玩吧！");
    };
    // Direct touch entry must not depend on a delayed compatibility click.
    // Consume the down event so removing the overlay on release cannot tap through.
    let welcomePointer = null;
    w.addEventListener("pointerdown", (e) => {
      if (welcomePointer || !e.isPrimary) return;
      e.preventDefault();
      welcomePointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
      w.setPointerCapture(e.pointerId);
    });
    w.addEventListener("pointerup", (e) => {
      const p = welcomePointer;
      if (!p || p.id !== e.pointerId) return;
      welcomePointer = null;
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 16) enter(e);
    });
    w.addEventListener("pointercancel", () => {
      welcomePointer = null;
    });
    w.addEventListener("click", enter);
    w.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") enter(e);
    });
    w.focus({ preventScroll: true });
  } catch (e) {
    app.innerHTML = `<div class="loading">暂时无法打开存档。<br>请使用普通浏览窗口，并允许网站储存数据。<br><small>${esc(e.message)}</small></div>`;
  }
}
async function enterSelectedParty(kind,fresh=false,dialog=null,partyId=null){
  if(busy)return;
  const fields=['party','partyShelves','partyAlbums'];
  const before=Object.fromEntries(fields.map(k=>[k,structuredClone(state[k])])),balance=state.balance,ledgerSize=state.ledger.length,eventSize=state.events.length;
  const result=openParty(state,kind,fresh,partyId);
  if(!result){toast('先留好今天的口粮，再邀请朋友吧。');return;}
  dialog?.querySelectorAll('button').forEach(b=>b.disabled=true);
  event(result.paid?'activity_purchased':'party_resumed',{activity:kind,partyId:state.party.id});
  if(!(await persistCompanionPurchase())){
    for(const k of fields){if(before[k]===undefined)delete state[k];else state[k]=before[k];}
    state.balance=balance;state.ledger.splice(ledgerSize);state.events.splice(eventSize);dialog?.remove();return;
  }
  dialog?.remove();transition('party');
}
function partyAlbumEntries(){
 const entries=new Map((state.memories||[]).map(m=>[m.id,{...m}]));
 for(const p of [state.party,...Object.values(state.partyShelves||{}),...Object.values(state.partyAlbums||{})])if(p&&ECONOMY.activities[p.kind]){
  const before=entries.get(p.id);entries.set(p.id,{...before,id:p.id,kind:p.kind,at:before?.at||state.ledger.find(e=>e.id===p.id)?.at||state.createdAt});
 }
 return [...entries.values()].sort((a,b)=>new Date(b.at)-new Date(a.at));
}
async function partyMenu(preferred) {
  const selected=preferred?savedParty(state,preferred):state.party;
  if(selected&&preferred){return enterSelectedParty(selected.kind);}
  rollDay(state);
  const reserve=Math.max(0,ECONOMY.dailyFood-state.pet.fed);
  const albums=partyAlbumEntries();
  const m=modal(`<button class="party-modal-close" data-party-close aria-label="关闭生日邀请，回家">×</button><h2>${preferred?'月团团的生日蛋糕':'兔子朋友来做客'}</h2><p>饭碗留 ${reserve} 根，零花篮还有 ${Math.max(0,state.balance-reserve)} 根。已经邀请过的聚会可以免费接着玩。</p><div class="party-options">${Object.entries(ECONOMY.activities).filter(([kind])=>!preferred||kind===preferred).sort(([a],[b])=>preferred?(a===preferred?-1:b===preferred?1:0):0).map(([kind,a])=>{const saved=savedParty(state,kind),can=saved||state.balance>=a.cost+reserve;return `<div class="party-choice"><button class="activity-card" data-party-select="${kind}" data-buy="${kind}" ${can?'':'disabled'}>${partyEntryArt(kind)}<b>${a.name}</b><span>${saved?'✓ 接着玩 · 免费':a.description}</span><strong>${saved?'↪':`邀请 ${a.cost} 🥕`}</strong></button>${!can?'<span class="party-lock" aria-label="胡萝卜还没攒够">🔒</span>':''}${saved?.finished&&(!saved.play||saved.play.phase==='done')?`<button class="secondary new-party" data-new-party="${kind}" ${state.balance>=a.cost+reserve?'':'disabled'}>另开一场 ${a.cost} 🥕</button>`:''}</div>`;}).join('')}</div><p>已保留 ${state.memories?.length||0} 张聚会合影。</p><div class="memory-gallery">${albums.map(memory=>`<button class="memory-photo" data-party-memory="${esc(memory.id)}" aria-label="免费回到${ECONOMY.activities[memory.kind]?.name||'聚会作品'}"><div class="memory-rabbits">${partyAlbumArt(savedParty(state,memory.kind,memory.id))}</div><b>${ECONOMY.activities[memory.kind]?.name||"兔子聚会"}</b><small>${new Date(memory.at).toLocaleDateString("zh-CN",{timeZone:"Asia/Shanghai"})}</small></button>`).join("")}</div><div class="actions">${state.party?.finished?'<button class="secondary" data-party-resume>↪ 上次聚会 · 免费</button>':''}<button class="secondary" id="party-close">回家</button></div>`);
  m.querySelector('.modal').classList.add('party-menu-modal');m.querySelector('.modal').classList.toggle('birthday-invite',preferred==='birthday');
  m.querySelectorAll('#party-close,[data-party-close]').forEach(b=>bindTap(b,()=>{if(!busy)m.remove();}));
  m.querySelectorAll('[data-party-select]').forEach(b=>bindTap(b,()=>{if(!b.disabled)enterSelectedParty(b.dataset.partySelect,false,m);}));
  m.querySelectorAll('[data-new-party]').forEach(b=>bindTap(b,()=>{if(!b.disabled)enterSelectedParty(b.dataset.newParty,true,m);}));
  m.querySelectorAll('[data-party-memory]').forEach(b=>bindTap(b,()=>{const memory=albums.find(v=>v.id===b.dataset.partyMemory);if(memory)enterSelectedParty(memory.kind,false,m,memory.id);}));
  const replay=m.querySelector('[data-party-resume]');if(replay)bindTap(replay,()=>enterSelectedParty(state.party.kind,false,m));
}
function partyView() {
  if (!state.party.version) return legacyPartyView();
  const p = state.party, a = ECONOMY.activities[p.kind];
  return `<section class="party-screen party-play-screen"><header class="topbar"><button class="secondary" data-act="home">回月亮小家</button><div class="brand">${a.name}</div><span class="pill balance">🥕 ${state.balance}</span></header><div class="party-play-host"></div></section>`;
}
function bindPartyExtras() {
  app.querySelectorAll("[data-party-theme]").forEach(
    (b) =>
      (b.onclick = async () => {
        state.party.theme = Number(b.dataset.partyTheme);
        if (await persist()) {
          app.querySelector(".party-screen").className =
            `party-screen party-theme-${state.party.theme}`;
        }
      }),
  );
  app
    .querySelector("[data-party-photo]")
    ?.addEventListener("click", async () => {
      app.querySelectorAll(".living-rabbit").forEach((e) => {
        e.classList.remove("contented");
        void e.getBoundingClientRect();
        e.classList.add("contented");
      });
      sound.effect("sparkle");
      const memory = state.memories?.find((m) => m.id === state.party.id);
      if (memory) memory.theme = state.party.theme || 0;
      await persist();
    });
}
function legacyPartyView() {
  const p = state.party,
    a = ECONOMY.activities[p.kind];
  return `<section class="party-screen party-theme-${p.theme || 0}"><header class="topbar"><button class="secondary" data-act="home">回月亮小家</button><div class="brand">${a.name}</div><span class="pill balance">🥕 ${state.balance}</span></header><h1>${p.finished ? "大家吃饱啦，咔嚓合影！" : `每位兔子分 ${a.portion} 根，一起分享吧！`}</h1><p>${p.finished ? "这张回忆会一直留在月亮相册里。" : "聚会食材已经准备好，点一下盘子，放一根。"}</p><div class="party-custom"><span>选一块喜欢的桌布</span>${[0, 1].map((i) => `<button data-party-theme="${i}" aria-label="选择${i ? "星空" : "蜜桃"}桌布" style="background:${i ? "#a4b5cd" : "#e7b8a2"}">✦</button>`).join("")}</div><div class="party-stage ${p.finished ? "celebrating" : ""}">${["月团团", "桃桃", "豆豆"].map((name, i) => `<div class="guest guest-${i}">${p.kind === "birthday" ? '<div class="party-hat">✦</div>' : ""}${character("rabbit")}<b>${name}</b><button class="party-plate" data-serve="${i}" aria-label="给${name}分胡萝卜" ${p.served[i] >= a.portion ? "disabled" : ""}>${p.served[i] >= a.portion ? "♡" : "＋"}<small>${p.served[i]} / ${a.portion}</small></button></div>`).join("")}</div>${p.finished ? '<button class="primary" data-party-photo>拍张会动的合影 ✦</button><button class="secondary" data-act="home">回家啦</button>' : '<p class="party-note">随时回家也没关系，下次继续分，不会重复花胡萝卜。</p>'}<div class="party-table"></div></section>`;
}
async function serve(index) {
  if (busy) return;
  busy = true;
  if (serveParty(state, index)) {
    event("party_served", {
      partyId: state.party.id,
      guest: index,
      served: state.party.served[index],
    });
    if (!(await persist())) return;
    render();
    const rabbit = app.querySelector(`.guest-${index} .living-rabbit`);
    rabbit?.classList.add("feeding");
    sound.effect("pop");
    setTimeout(() => {
      rabbit?.classList.remove("feeding");
      rabbit?.classList.add("contented");
      busy = false;
    }, 3200);
    if (state.party.finished) sound.say("谢谢你请我们吃饭！一起拍张照片吧！");
  } else busy = false;
}
boot();
