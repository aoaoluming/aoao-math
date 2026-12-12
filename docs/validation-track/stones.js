import { mountPlayBoard } from "../../src/play-board.js";
import { gestureHand } from "../../src/interaction-art.js";
import { dog } from "../../src/art.js";
const root = document.querySelector("#app");
const key = "aoao-track-pilot-95";
const q = {
  level: 95,
  id: "A95-Q1",
  tag: "等面积覆盖",
  prompt: "用方石铺满泥路。多的石头留在岸上。",
  gesture: "拿起一块石头，放在泥上，也能拖回去。",
  answer: 5,
};
const run = JSON.parse(sessionStorage.getItem(key)) || {
  adventure: {},
  questions: [q],
  events: [],
  level: 95,
};
const save = async () => {
  sessionStorage.setItem(key, JSON.stringify(run));
  return true;
};
const story = {
  title: "压出野餐小广场",
  free: "把石头压进泥里，再拿起来看一看。",
  action: "牵着宾果，沿着方石去野餐。",
  hint: "看看泥路还有哪里露在外面。",
};
const path = [
  [164, 124],
  [282, 124],
  [400, 124],
  [518, 124],
  [518, 242],
  [636, 242],
  [754, 242],
];
const shore = (i) => [202 + i * 124, 407];
const pos = (j, i) => (j < 0 ? shore(i) : path[j]);
const tile = (x, y, c, edge) =>
  `<rect x="${x - 55}" y="${y - 55}" width="110" height="110" rx="13" stroke="${edge}" stroke-width="5" fill="${c}"/>`;
const grip = (role, i, x, y, body) =>
  `<g data-yard="${role}" data-index="${i}" data-x="${x}" data-y="${y}">${body}${tile(x, y, "transparent", "transparent")}</g>`;
const actor = (x, y) =>
  `<svg x="${x - 50}" y="${y - 78}" width="100" height="128" viewBox="0 0 180 230">${dog("bingo")}</svg>`;
const stone = (x, y, i) =>
  tile(x, y, i % 2 ? "#b3dace" : "#b3d4e1", "#486d69") +
  `<path d="M${x - 35} ${y - 9}v-23h41" stroke="white" fill="none" stroke-width="7" stroke-linecap="round"/>`;
function art(q, d, g) {
  const walking = ["action", "done"].includes(d.phase);
  let floating = "";
  const [x, y] = path[d.step];
  return (
    '<rect width="1000" height="480" rx="30" fill="#b2df96"/><path d="M223 65H577V183H695V301H459V183H223Z" fill="#bd865e" stroke="#9c674e" stroke-width="5"/><path d="M813 208q46 -90 92 0" fill="none" stroke="#865039" stroke-width="12"/><rect x="803" y="201" width="115" height="79" rx="14" fill="#fbc765" stroke="#966039" stroke-width="5"/><path d="M0 339H1000V480H0Z" fill="#f9deb3"/>' +
    d.imprints.map((j) => tile(...path[j], "#a96f4e", "#935938")).join("") +
    d.places
      .map((j, i) => {
        const [a, b] = pos(j, i);
        if (walking) return stone(a, b, i);
        if (g?.moved && g.index === i) {
          floating =
            (g.slot > 0 ? tile(...path[g.slot], "#c6a379", "#faedba") : "") +
            stone(g.x, g.y, i);
          return "";
        }
        return grip("stone", i, a, b, stone(a, b, i));
      })
      .join("") +
    floating +
    (walking ? grip("walk", 0, x, y, actor(x, y)) : actor(x, y))
  );
}
function previewMove(q, old, grip, p) {
  const d = structuredClone(old),
    g = {
      ...grip,
      x: p.x + grip.ox - grip.start.x,
      y: p.y + grip.oy - grip.start.y,
    };
  if (g.role === "stone") g.y -= 29;
  if (g.moved) {
    const j = path.findIndex(
      ([x, y]) => Math.max(Math.abs(g.x - x), Math.abs(g.y - y)) < 59,
    );
    if (g.role === "walk") {
      if (j >= 0 && Math.abs(j - d.step) === 1) d.step = j;
    } else if (j > 0 && j < 6 && !d.places.includes(j)) g.slot = j;
    else if (g.y > 339 && g.y < 477) g.slot = -1;
  }
  return { d, g };
}
function release(q, old, d, g) {
  if (!g.moved) return false;
  if (g.role === "stone") {
    if (g.slot == null || d.places[g.index] === g.slot) return false;
    d.places[g.index] = g.slot;
    if (g.slot > 0 && !d.imprints.includes(g.slot)) d.imprints.push(g.slot);
  } else {
    if (d.step === old.step) return false;
    d.actions = Number(d.step === 6);
  }
  d.operations++;
  return true;
}
const answer = (q, d) => d.places.filter((j) => j > 0).length;
const submissionKey = (d) => JSON.stringify(d.places);
function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    d.phase = "math";
    d.places.fill(-1);
    d.imprints = [];
  } else if (d.phase === "math") {
    if (submissionKey(d) === d.lastSubmission) return false;
    d.lastSubmission = submissionKey(d);
    d.attempts++;
    if (answer(q, d) === q.answer) d.phase = "action";
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
function guide(q, d, board) {
  const el = board.querySelector("[data-yard]").dataset;
  const [a, b] = path[d.step],
    [c, e] = path[d.step + 1] || path[5];
  return gestureHand(
    +el.x,
    +el.y,
    d.phase === "action" ? (c - a) / 3 : 0,
    d.phase === "action" ? (e - b) / 3 : -40,
  );
}
mountPlayBoard(
  root,
  {
    run,
    save,
    complete: save,
    log: (type, e) => run.events.push({ type, ...e }),
    home: () => (root.textContent = "已暂停，刷新本标签页可继续。"),
    restart: () => {
      sessionStorage.removeItem(key);
      location.reload();
    },
  },
  {
    key: "track",
    stories: { 95: story },
    art,
    guide,
    answer,
    progress,
    previewMove,
    release,
    submissionKey,
    capture: ({ places, imprints }) => ({ places, imprints }),
    restore: (q, d) =>
      d || {
        phase: "free",
        places: Array(6).fill(-1),
        imprints: [],
        step: 0,
        operations: 0,
        actions: 0,
        attempts: 0,
        hint: 0,
        activeMs: 0,
      },
  },
);
