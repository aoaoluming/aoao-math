import { chapters, isCheckpoint, paradeKind, paradeNames } from "./course.js";
import {
  displayLevel,
  firstChapter,
  latestAdventure,
  shelfList,
  themes,
} from "./level-order.js";
import { routesFor } from "./checkpoint-model.js";
import { homeCover, fillCovers } from "./home-art.js";
import {
  lanternStory,
  lanternStories,
  count,
  savedLanternQuestion,
} from "./lantern-model.js";
import { quoteReward } from "./economy.js";
import { dayKey } from "./model.js";
import { bindTap } from "./direct-drag.js";

const activity = {
  launch: "投弹",
  sweep: "扫叶",
  turn: "点灯",
  catch: "接果",
  trail: "踩星",
};
const paradeAction = {
  march: "清一行",
  fort: "拆狼堡",
  fleet: "炸海盗船",
  sky: "打气球",
};
const arrow = (left) =>
  `<svg viewBox="0 0 52 38" aria-hidden="true"><path d="${left ? "M31 9L17 19L31 29" : "M19 9L33 19L19 29"}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const mapIcon =
  '<svg viewBox="0 0 50 44" aria-hidden="true"><path d="M3 8L17 3L32 9L47 4V35L32 40L17 34L3 40Z" fill="#ffefca" stroke="#644861" stroke-width="3"/><path d="M17 4V33L32 40V9Z" fill="#85b9a0"/><path d="M9 24Q20 6 29 22T42 13" stroke="#845984" fill="none" stroke-width="3" stroke-dasharray="4 2"/><circle cx="41" cy="13" r="5" fill="#ea7482"/></svg>';
const size = 5;
const continueMark =
  '<span class="resume-arrow" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#137b72" stroke="#fff6d5" stroke-width="3"/><path d="M17 11L33 22L17 33Z" fill="#fff9da" stroke="#fff9da" stroke-width="2.5" stroke-linejoin="round"/></svg></span>';
function thumb(last) {
  const q = lanternStories[last.level]
    ? savedLanternQuestion(last.questions?.[0])
    : null;
  const draft = last.adventure.lantern;
  const cloud =
    q && !q.giftStart && draft?.phase === "free" && count(draft.mask || 0) >= 2
      ? '<svg class="resume-cloud" viewBox="0 0 56 34"><path d="M12 31C0 30 0 14 12 13C15 0 31 -2 36 9C48 5 58 27 43 31Z" fill="#ecf5ff" stroke="#777eb0" stroke-width="3"/></svg>'
      : "";
  return `<span class="latest-thumb" aria-hidden="true">${homeCover(last.level, q || last.adventure.garden)}${cloud}${continueMark}</span>`;
}
function card(l, state, wide, last) {
  const r = Object.values(state.runs).find(
    (r) => r.level === l.id && !r.settled && r.adventure?.version === 2,
  );
  const gate = isCheckpoint(l.id),
    number = displayLevel(l.id);
  const stored = lanternStories[l.id]
    ? savedLanternQuestion(r?.questions?.[0])
    : null;
  const garden = r?.adventure.garden;
  const theme = r
    ? !garden?.slingOnly && garden?.parade?.kind
    : paradeKind(l.id);
  const title = stored
    ? lanternStory(stored).title
    : theme
      ? paradeNames[theme]
      : l.title;
  const styles = [
    l.color,
    gate ? "guard-card" : "",
    wide ? "wide-card" : "",
    r && r === last ? "continue-card" : "",
  ].join(" ");
  const subtitle = r
    ? "继续上次的小冒险"
    : gate
      ? l.id === 63
        ? "加法 · 减法"
        : l.topics.join(" · ")
      : l.subtitle;
  const ribbon = gate
    ? l.id === 63
      ? "守菜园"
      : theme
        ? chapters[l.chapter - 1].title + "守护"
        : "三轮守护"
    : ({
        1: "补足与分享",
        2: "上车和下车",
        3: "藏起和分享",
        4: "加法与补足",
        5: "加法与减法",
        42: "分步算术",
      }[l.id] ?? l.topics[0]);
  const track =
    gate && wide && l.id !== 63
      ? theme
        ? `<span class="guard-route"><i>答题</i><b>›</b><i>拿弹</i><b>›</b><i>${paradeAction[theme]}</i></span>`
        : `<span class="guard-route">${routesFor(l.id)
            .map((k) => `<i>${activity[k]}</i>`)
            .join("<b>›</b>")}</span>`
      : "";
  return `<button class="level-card ${styles}" data-level="${l.id}" data-number="${number}">
    <div><span class="level-no">${ribbon} · 小冒险 ${number}</span>
    <span class="level-title">${title}${state.completed[l.id] ? '<span class="done">✓</span>' : ""}</span>
    <span class="level-subtitle">${subtitle}</span></div>
    <span class="reward-chip">🥕 ${quoteReward(state, l.id, dayKey()).amount} 根 · ${state.completed[l.id] ? "复习" : "首通"}</span>
    <div class="level-art">${homeCover(l.id, stored || garden)}${r && r === last ? continueMark : ""}</div>${track}</button>`;
}
function catalog(state) {
  const last = latestAdventure(state);
  const items = Object.entries(themes)
    .filter(([mode]) => mode !== "night")
    .map(
      ([key, [label, icon]]) =>
        `<button data-browse="${key}"><i aria-hidden="true">${icon}</i>${label}</button>`,
    )
    .join("");
  return `<div class="map-top"><h2>想玩什么？</h2><button class="adventure-back" data-map aria-label="收起地图">${arrow(true)}</button></div>
 <div class="course-menu">${items}<button data-browse="night" data-night><i aria-hidden="true">🌙</i>夜游</button>
 <button data-classic><i aria-hidden="true">🐺</i>算术守菜园</button>
 <button data-latest>${last ? `${thumb(last)}继续冒险` : '<i aria-hidden="true">↪</i>回到章节'}</button></div>
 <div class="course-jumps">${[1, 11, 21, 31, 41].map((n) => `<button data-chapter="${n}">${n}–${n + 9} 章</button>`).join("")}</div>`;
}

export function makeShelf(levels, getState, begin) {
  let page = 0,
    mode = "chapter",
    menu = false;
  function resume(reset = false) {
    const state = getState();
    menu = false;
    if (reset) mode = "chapter";
    if (mode === "chapter") {
      page = firstChapter(levels, state);
    } else {
      const list = shelfList(levels, state, mode);
      const current = state.runs[state.active];
      const i = list.findIndex((l) => l.id === current?.level);
      if (i >= 0 && !current?.settled) page = Math.floor(i / size);
      else page = Math.min(page, Math.ceil(list.length / size) - 1);
    }
  }
  function view() {
    if (menu)
      return `<section class="adventure atlas">${catalog(getState())}</section>`;
    const state = getState(),
      list = shelfList(levels, state, mode),
      max = Math.ceil(list.length / size);
    page = Math.max(0, Math.min(max - 1, page));
    const visible = list.slice(page * size, page * size + size),
      chapter = mode === "chapter";
    const name = chapter ? chapters[page].title : themes[mode][0];
    const last = latestAdventure(state);
    const away = last && !visible.some((l) => l.id === last.level);
    return `<section class="adventure course" data-catalog="${mode}">
   <div class="section-label">
    <div class="course-entries">
    <button class="course-map" data-map aria-label="按加法、减法、规律或守护战找关卡">${mapIcon}${away ? "" : "地图"}</button>
    ${away ? `<button class="direct-return" data-latest aria-label="继续上次第${displayLevel(last.level)}关">${thumb(last)}</button>` : ""}</div>
    <h2>${name}</h2>
    <div class="adventure-pager">
      <button class="adventure-back" data-adventure-back aria-label="上一页冒险" ${page === 0 ? "disabled" : ""}>${arrow(true)}</button>
      <button class="adventure-page" data-adventure-page aria-label="${page === max - 1 ? "回第一页" : "下一页冒险"}">
      <span class="adventure-page-dots" aria-hidden="true">${page + 1} / ${max}</span>${arrow(false)}</button>
    </div>
   </div>
   ${visible.map((l, i) => card(l, state, i === 4, last)).join("")}</section>`;
  }
  function bind(app) {
    const root = app.querySelector(".adventure");
    if (!root) return;
    fillCovers(root, (id) => {
      if (!lanternStories[id] && !paradeKind(id)) return null;
      const run = Object.values(getState().runs).find(
        (r) => r.level === id && !r.settled && r.adventure?.version === 2,
      );
      return paradeKind(id)
        ? run?.adventure.garden
        : savedLanternQuestion(run?.questions?.[0]);
    });
    const link = (sel, fn) =>
      root
        .querySelectorAll(sel)
        .forEach((el) => bindTap(el, () => fn(el), { requireInside: true }));
    const rerender = () => {
      const template = document.createElement("template");
      template.innerHTML = view();
      root.replaceWith(template.content.firstElementChild);
      bind(app);
    };
    const select = (m, p = 0) => {
      menu = false;
      mode = m;
      page = p;
      rerender();
    };
    link("[data-map]", () => {
      menu = !menu;
      rerender();
    });
    link("[data-browse]", (b) => select(b.dataset.browse));
    link("[data-chapter]", (b) => select("chapter", +b.dataset.chapter - 1));
    link("[data-classic]", () => {
      menu = false;
      mode = "chapter";
      page = 6;
      begin(63);
    });
    link("[data-latest]", () => {
      const last = latestAdventure(getState());
      resume(true);
      if (last && levels.some((l) => l.id === last.level))
        return begin(last.level);
      rerender();
    });
    link("[data-adventure-page]", () =>
      select(
        mode,
        (page + 1) %
          Math.ceil(shelfList(levels, getState(), mode).length / size),
      ),
    );
    link("[data-adventure-back]", () => select(mode, Math.max(0, page - 1)));
    link("[data-level]", (b) => begin(+b.dataset.level));
  }
  return { resume, view, bind };
}
