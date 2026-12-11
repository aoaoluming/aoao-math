import { dog } from "./art.js";
import { storyItem, storyBackground } from "./story-math-art.js";
import { wolfArt, wolfBlast, wolfPose } from "./wolf-play.js";
import { flightPoint } from "./story-math-model.js";
const at = (x, y, b) => `<g transform="translate(${x} ${y})">${b}</g>`;
export function gardenBomb(x, y) {
  return at(
    x,
    y,
    `<g data-garden-bomb><path d="M0-23Q-9-43-15-35M0-23Q13-46 21-36" fill="none" stroke="#83a874" stroke-width="7" stroke-linecap="round"/><circle r="25" fill="#eeb17b" stroke="#a98056" stroke-width="4"/><path d="M-12-4l11 5m-7 10l9 4M16-18l8-12 13 4" fill="none" stroke="#ae8359" stroke-width="4"/><path d="M39-32l3-5m-1 13l6 2" stroke="#e7a44e" stroke-width="4" stroke-linecap="round"/></g>`,
  );
}
export function gardenHud(s) {
  const food = Array.from(
    { length: 4 },
    (_, i) =>
      `<g data-guard-slot="${i}">${i < s.lives ? storyItem("根胡萝卜", 78 + i * 60, 43, 0.72) : `<ellipse cx="${78 + i * 60}" cy="43" rx="16" ry="25" fill="none" stroke="#b5a68c" stroke-width="3" stroke-dasharray="4 5"/>`}</g>`,
  ).join("");
  const marks = Array.from({ length: 6 }, (_, i) =>
    at(
      610 + i * 59,
      42,
      `<g data-hit-slot="${i}" data-filled="${i < s.hits}"><circle r="24" fill="${i < s.hits ? "#f4d57b" : "#e5e4d8"}" stroke="#a99b83" stroke-width="3"/><path d="M-14 7L-16-13L-6-8H6L16-13L14 7Q0 20-14 7" fill="${i < s.hits ? "#555962" : "#b3b5b4"}"/><circle cx="-6" cy="1" r="3" fill="#fff7e2"/><circle cx="6" cy="1" r="3" fill="#fff7e2"/></g>`,
    ),
  ).join("");
  return `<g data-garden-hud><rect x="28" y="4" width="280" height="76" rx="20" fill="#fff0cf" stroke="#b99d77" stroke-width="4"/><path d="M35 68H300M40 58v18m55-18v18m55-18v18m55-18v18m55-18v18m35-18v18" stroke="#b99d77" stroke-width="5"/>${food}${marks}</g>`;
}
const bluey = () =>
  dog("bluey").replace(
    "<svg ",
    '<svg x="30" y="300" width="125" height="160" ',
  );
export function gardenWorld(
  s,
  {
    pose = wolfPose(0),
    impact = null,
    flight = null,
    held = false,
    stealAge = 0,
  } = {},
) {
  let body =
    storyBackground("launch").replace(
      'cx="860" cy="65" r="42"',
      'cx="450" cy="55" r="30"',
    ) + bluey();
  const visual = s.phase === "steal" ? theftPose(pose, stealAge) : pose;
  if (s.phase === "question") {
    body += at(
      900,
      370,
      `<g transform="scale(.65)">${wolfArt({ ...pose, x: 0, y: 0 }, -1)}</g>`,
    );
  } else body += wolfBlast(impact) + wolfArt(visual, impact?.age ?? -1);
  if (s.phase === "loaded") {
    const path = Array.from({ length: 35 }, (_, i) =>
      flightPoint(s.aim, i * 0.055),
    ).filter((p) => p.x < 980 && p.y < 475);
    body += `<path d="${path.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ")}" fill="none" stroke="#fff5cc" stroke-width="5" stroke-dasharray="9 9"/>`;
    if (!flight)
      body += `<g data-garden-aim><circle cx="220" cy="390" r="44" fill="#fff1bc" stroke="#a88f70" stroke-width="6"/><path d="M272 350v80m-10-65l10-15 10 15m-20 50l10 15 10-15" fill="none" stroke="#aa9073" stroke-width="5"/></g>`;
    const p = flight?.point || { x: 220, y: 390 };
    body += `<g pointer-events="none">${gardenBomb(p.x, p.y)}</g>`;
  }

  return body;
}
export function gardenMath(q, selected = null) {
  const item = (i, x, y, gone = false) =>
    `<g data-garden-count="${i}" role="img" aria-label="第${i + 1}根胡萝卜">${gone ? `<g opacity=".30">${storyItem("根胡萝卜", x, y, 0.78)}</g><ellipse cx="${x}" cy="${y}" rx="18" ry="31" fill="none" stroke="#b5aea4" stroke-width="3" stroke-dasharray="5 5"/><path d="M${x - 24} ${y + 31}L${x + 24} ${y - 31}" stroke="#c88a76" stroke-width="6"/>` : storyItem("根胡萝卜", x, y, 0.78)}</g>`;
  const group = (n, cx, start = 0, removed = 0) =>
    Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / 5),
        count = Math.min(5, n - row * 5);
      return item(
        start + i,
        cx + ((i % 5) - (count - 1) / 2) * (q.op === "add" ? 52 : 75),
        n > 5 ? 174 + row * 81 : 211,
        i >= n - removed,
      );
    }).join("");
  let body = "<g data-garden-math>";
  if (q.op === "add")
    body += `<rect x="165" y="112" width="295" height="193" rx="27" fill="#edd1aa" stroke="#b49b7e" stroke-width="5"/><rect x="540" y="112" width="295" height="193" rx="27" fill="#dfd6e7" stroke="#b49b7e" stroke-width="5"/>${group(q.a, 312.5)}${group(q.b, 687.5, q.a)}<path d="M477 211h46m-23-23v46" stroke="#ae869c" stroke-width="10"/>`;
  else
    body += `<rect x="155" y="112" width="690" height="193" rx="27" fill="#edd1aa" stroke="#b49b7e" stroke-width="5"/>${group(q.a, 500, 0, q.b)}`;
  body += `<text x="500" y="381" font-size="40" text-anchor="middle" fill="#657385">${q.a} ${q.op === "add" ? "+" : "−"} ${q.b} = ?</text>`;
  body += q.options
    .map(
      (n, i) =>
        `<g data-garden-answer="${n}" role="button" tabindex="0" aria-label="选择${n}"><rect x="${175 + i * 260}" y="411" width="130" height="96" rx="27" fill="${selected === n ? "#f0c4b4" : "#fff3d2"}" stroke="#ad987c" stroke-width="5"/><text x="${240 + i * 260}" y="477" text-anchor="middle" font-size="60" fill="#596b7e" pointer-events="none">${n}</text></g>`,
    )
    .join("");
  return body + "</g>";
}
export function gardenCover() {
  const s = { phase: "loaded", lives: 4, hits: 2, aim: 30 };
  return `<svg viewBox="0 0 1000 540">${gardenWorld(s)}${gardenHud(s)}<rect x="320" y="160" width="260" height="150" rx="25" fill="#fff0d3" stroke="#b69c7b" stroke-width="5"/><text x="450" y="256" font-size="78" text-anchor="middle" fill="#68788a">3 + 3</text></svg>`;
}

export const gardenReward = (n) =>
  `<svg viewBox="0 0 400 85" aria-label="奖励${n}根胡萝卜">${n ? Array.from({ length: n }, (_, i) => storyItem("根胡萝卜", 200 + (i - (n - 1) / 2) * 65, 43, 0.8)).join("") : '<ellipse cx="200" cy="43" rx="18" ry="29" fill="none" stroke="#b5ada1" stroke-width="4" stroke-dasharray="5 6"/>'}</svg>`;

function theftPose(pose, stealAge) {
  const t = Math.min(1, stealAge / 1.3),
    approach = Math.min(1, t / 0.4),
    retreat = Math.max(0, (t - 0.55) / 0.45);
  return {
    ...pose,
    reaching: t > 0.3 && t < 0.56,
    x:
      t < 0.4
        ? pose.x + (280 - pose.x) * approach
        : 280 + (pose.x - 280) * retreat,
    y:
      t < 0.4
        ? pose.y + (225 - pose.y) * approach
        : 225 + (pose.y - 225) * retreat,
  };
}
export function gardenTheft(s, { pose = wolfPose(0), stealAge = 0 } = {}) {
  if (s.phase !== "steal") return "";
  const t = Math.min(1, stealAge / 1.3),
    visual = theftPose(pose, stealAge);
  let body = "";

  const sourceX = 78 + s.lives * 60,
    bind = Math.max(0, Math.min(1, (t - 0.55) / 0.16)),
    handX = visual.x - 58,
    handY = visual.y + 53,
    x = sourceX + (handX - sourceX) * bind,
    y = 43 + (handY - 43) * bind;
  if (t > 0.3 && t < 0.56)
    body += `<g data-garden-grab><path d="M${visual.x - 42} ${visual.y}Q${visual.x - 110} ${visual.y - 120} ${sourceX} 44" fill="none" stroke="#455667" stroke-width="22" stroke-linecap="round"/><path d="M${visual.x - 42} ${visual.y}Q${visual.x - 110} ${visual.y - 120} ${sourceX} 44" fill="none" stroke="#8997a7" stroke-width="14" stroke-linecap="round"/><ellipse cx="${sourceX}" cy="45" rx="20" ry="13" fill="#8997a7" stroke="#455667" stroke-width="3"/></g>`;
  body += `<g data-garden-stolen>${storyItem("根胡萝卜", x, y, 0.95)}</g>`;
  return body;
}
export const gardenReplayArt = () =>
  `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M58 22A26 26 0 1 0 64 48M58 8v18H40" fill="none" stroke="#5d7d7a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
