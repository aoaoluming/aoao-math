import { mountPlayBoard } from "../../src/play-board.js";
import { gestureHand } from "../../src/interaction-art.js";
import { dog } from "../../src/art.js";
const key = "aoao-nest-pilot-102",
  root = document.querySelector("#app");
const q = {
  id: "A102-Q1",
  level: 102,
  tag: "记录两类来客",
  gesture: "移动鸟架，一次停一个位置。点木叶翻面，再点能翻回来。",
  prompt: "两种小鸟各来了几只？每只鸟翻一片同色的叶子。",
  visitors: [0, 1, 0, 0, 1],
  answer: [3, 2],
};
const story = {
  title: "陪宾果记来客",
  free: "捏住鸟架，慢慢拉。看看谁来了。",
  action: "把小桌子推上来，让鸟儿来吃饭。",
  hint: "从最左边再看一次。每来一只，翻一片。",
};
const run = JSON.parse(sessionStorage.getItem(key)) || {
  adventure: {},
  questions: [q],
  events: [],
  level: 102,
};
const save = async () => {
  sessionStorage.setItem(key, JSON.stringify(run));
  return true;
};
const colors = ["#43bdb0", "#ed8756"];
const group = (role, i, x, y, s, w = 96, h = 94) =>
  `<g data-yard="${role}" data-index="${i}" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y})">${s}</g><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10" fill="transparent"/></g>`;
const bird = (x, y, i) =>
  `<g transform="translate(${x} ${y})" stroke="#614a46" stroke-width="4"><path d="M-48 -10Q-20 43 16 23Q48 4 29 -31Q-2 -53 -16 -6Z" fill="${colors[i]}"/><circle cx="17" cy="-18" r="4"/><path d="M34 -15L51 -6L34 3Z" fill="#ffd347"/><path d="${i ? "M-27 -2L-7 15L6 -2Z" : "M-27 -2Q-10 25 6 -2Z"}" fill="#fff6d9"/></g>`;
const leaf = (i, lit) =>
  `<path d="M-37 25Q-54 -26 37 -24Q49 29 -37 25Z" fill="${lit ? colors[i] : "#fff9da"}" stroke="${colors[i]}" stroke-width="6"/><path d="M-34 24L19 -14" fill="none" stroke="${lit ? "white" : colors[i]}" stroke-width="5"/>`;
const answer = (q, d) =>
  [0, 1].map((k) => d.flipped.slice(5 * k, 5 * k + 5).filter(Boolean).length);
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function art(q, d, g) {
  const last = ["action", "done"].includes(d.phase);
  const x = 237 + d.stop * 124;
  const y = 379 - d.lift;
  return (
    `<rect width="1000" height="480" rx="41" fill="#def2d5"/><svg x="16" y="210" width="153" height="196" viewBox="0 0 180 230">${dog("bingo")}</svg>` +
    (last
      ? group(
          "table",
          0,
          532,
          y,
          '<rect x="-304" y="-14" width="608" height="28" fill="#be865b" stroke="#684b43" stroke-width="4" rx="14"/>',
          620,
          96,
        ) +
        answer(q, d)
          .map((n, k) =>
            many(
              n,
              (i) =>
                `<ellipse cx="${277 + k * 330 + i * 100}" cy="${y - 26}" rx="37" ry="15" fill="${colors[k]}"/>` +
                (d.lift > 142 ? bird(277 + k * 330 + i * 100, y - 69, k) : ""),
            ),
          )
          .join("")
      : '<path d="M195 173H915" stroke="#9d7351" stroke-width="14" stroke-linecap="round"/>' +
        many(
          6,
          (i) =>
            `<circle cx="${237 + i * 124}" cy="173" r="12" fill="#ffe6a1" stroke="#614a46" stroke-width="4"/>`,
        ) +
        (Number.isInteger(d.stop) && d.stop
          ? bird(x, 91, q.visitors[d.stop - 1])
          : "") +
        group(
          "perch",
          0,
          x,
          148,
          '<path d="M0 26V-25H-48H48" fill="none" stroke="#795239" stroke-width="14" stroke-linecap="round"/><circle r="29" cy="19" fill="#ffd06a" stroke="#614a46" stroke-width="4"/>',
          119,
          112,
        ) +
        (d.phase === "math"
          ? many(
              2,
              (k) =>
                bird(241, 282 + k * 108, k) +
                many(5, (j) =>
                  group(
                    "leaf",
                    k * 5 + j,
                    362 + j * 121,
                    281 + k * 108,
                    leaf(k, d.flipped[k * 5 + j]),
                  ),
                ),
            )
          : ""))
  );
}
function previewMove(q, old, g, p) {
  const d = structuredClone(old);
  if (g.moved && g.role === "perch")
    d.stop = Math.min(5, Math.max(0, d.stop + (p.x - g.start.x) / 124));
  if (g.moved && g.role === "table")
    d.lift = Math.min(190, Math.max(0, d.lift + g.start.y - p.y));
  return { d, g };
}
function release(q, old, d, g) {
  if (g.role === "perch") d.stop = Math.round(d.stop);
  if (!g.moved && g.role === "leaf") d.flipped[g.index] = !d.flipped[g.index];
  if (JSON.stringify(old) === JSON.stringify(d)) return false;
  d.actions = Number(d.lift > 142);
  d.operations++;
  return true;
}
function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    d.phase = "math";
    d.stop = 0;
  } else if (d.phase === "math") {
    const k = JSON.stringify(answer(q, d));
    if (k === d.lastSubmission) return false;
    d.lastSubmission = k;
    d.attempts++;
    if (k === JSON.stringify(q.answer)) d.phase = "action";
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
function guide(q, d, board, step) {
  let ref = board.querySelector("[data-yard]");
  if (d.phase === "math" && d.stop && step % 3)
    ref = board.querySelector(
      '[data-yard="leaf"][data-index="' + (step % 3 === 1 ? 0 : 5) + '"]',
    );
  const a = ref.dataset;
  return gestureHand(
    +a.x,
    +a.y,
    a.yard === "perch" ? (d.stop === 5 ? -47 : 47) : 0,
    a.yard === "table" ? -45 : 0,
  );
}
mountPlayBoard(
  root,
  {
    run,
    save,
    complete: save,
    log: (type, e) => run.events.push({ type, ...e }),
    home: () => (root.textContent = "本标签页已保留记录。"),
    restart: () => {
      sessionStorage.removeItem(key);
      location.reload();
    },
  },
  {
    key: "nest",
    stories: { 102: story },
    art,
    guide,
    answer,
    progress,
    previewMove,
    release,
    capture: ({ stop, flipped }) => ({ stop, flipped }),
    restore: (q, d) =>
      d || {
        phase: "free",
        stop: 0,
        lift: 0,
        flipped: Array(10).fill(false),
        operations: 0,
        actions: 0,
        attempts: 0,
        hint: 0,
        activeMs: 0,
      },
  },
);
