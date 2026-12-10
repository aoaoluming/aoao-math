import { dog } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import { fromAngle, outingDraft, turnCenter } from "./outing-courses.js";

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const at = (p, s) => `<g transform="translate(${p.x} ${p.y})">${s}</g>`;
const rect = (x, y, w, h, fill, stroke = "none") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const dot = (x, y, r, fill, stroke = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const line = (d, stroke, width = 6, dash = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
const hit = (role, art, index = "") =>
  `<g data-story="${role}" data-index="${index}">${art}</g>`;
const leaf =
  '<path d="M-24 15Q-24-26 26-26Q28 16-24 15" fill="#dbad74" stroke="#a97f52" stroke-width="3"/>' +
  line("M-21 15L14-15", "#a97f52", 3);
const fruit =
  dot(0, 0, 23, "#e39380", "#a67064") + line("M0-20q4-15 16-15", "#78a078", 6);
const lamp =
  rect(-16, -10, 32, 31, "#edc878", "#aa8b61") +
  line("M-8-10q-1-16 8-16t8 16", "#aa8b61", 4);
const star =
  '<path d="M0-25l8 15 17 4-13 11 3 18L0 14l-15 9 3-18-13-11 17-4Z" fill="#efc774" stroke="#a78656" stroke-width="3"/>';
export const outingItem = { 片树叶: leaf, 盏灯: lamp };
const icons = { sweep: leaf, catch: fruit, turn: lamp, trail: star };
function nearSegment(a, b, p, r) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = clamp(
    ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1),
    0,
    1,
  );
  return distance({ x: a.x + x * t, y: a.y + y * t }, p) <= r;
}
function sweep(q, d, h, p) {
  const targets = q.course.patches;
  targets.forEach((k, i) => {
    const stayed = h.contacts[i];
    if (!stayed && nearSegment(h.last, p, k, 64))
      d.outing.marks[i] = Math.min(q.course.strokes, d.outing.marks[i] + 1);
    h.contacts[i] = distance(p, k) <= 64;
  });
  d.outing.cursor = p;
  d.hit ||= d.outing.marks.every((n) => n === q.course.strokes);
}
function trail(q, d, h, p) {
  if (!h.tracing) return;
  const nodes = q.course.nodes;
  for (
    let i = d.outing.progress + 1;
    i < nodes.length && nearSegment(h.last, p, nodes[i], 61);
    i++
  )
    d.outing.progress = i;
  d.outing.cursor = p;
  d.hit ||= d.outing.progress === nodes.length - 1;
}
const angleTo = (p) =>
  (Math.atan2(p.y - turnCenter.y, p.x - turnCenter.x) * 180) / Math.PI;
function turn(q, d, p) {
  const old = d.outing.angle,
    next = angleTo(p);
  const delta = ((next - old + 540) % 360) - 180;
  q.course.stops.forEach((goal, i) => {
    const gap = ((goal - old + 540) % 360) - 180;
    if (
      Math.abs(((goal - next + 540) % 360) - 180) <= 22 ||
      (Math.sign(gap) === Math.sign(delta) && Math.abs(gap) <= Math.abs(delta))
    )
      d.outing.marks[i] = 1;
  });
  d.outing.angle = next;
  d.hit ||= d.outing.marks.every(Boolean);
}
export function beginOuting(q, d, h) {
  h.caughtBefore = d.outing.caught;
  h.trailBefore = d.outing.progress;
  if (q.route === "trail") {
    const next = q.course.nodes[d.outing.progress + 1];
    if (next && distance(h.start, next) <= 61) {
      d.outing.progress++;
      d.hit ||= d.outing.progress === q.course.nodes.length - 1;
    }
  }
  h.contacts = [];
  h.tracing =
    q.route === "trail" &&
    distance(h.start, q.course.nodes[d.outing.progress]) <= 91;
  if (q.route === "catch") {
    d.outing.x = clamp(h.start.x, 151, 849);
    h.drop = 0;
    h.y = 80;
    h.time = 0;
  }
}
export function moveOuting(q, d, h, p) {
  if (!h.moved || h.role === "outing-count") return;
  if (q.route === "sweep") sweep(q, d, h, p);
  if (q.route === "trail") trail(q, d, h, p);
  if (
    q.route === "turn" &&
    h.role === "outing-wheel" &&
    distance(p, turnCenter) > 48
  )
    turn(q, d, p);
  if (q.route === "catch" && h.role === "outing-basket")
    d.outing.x = clamp(p.x, 151, 849);
}
export function finishOuting(q, d, h) {
  if (q.route === "turn" && h.role === "outing-target" && !h.moved) {
    d.outing.angle = q.course.stops[h.index];
    d.outing.marks[h.index] = 1;
    d.hit ||= d.outing.marks.every(Boolean);
    return true;
  }
  return (q.route === "trail" && d.outing.progress !== h.trailBefore) || h.moved || (q.route === "catch" && d.outing.caught !== h.caughtBefore);
}
export function fruitPosition(q, h) {
  const c = q.course,
    i = h?.drop ?? 0;
  return {
    x: c.lanes[i % c.lanes.length] + Math.sin((h?.time ?? 0) * 2.6) * c.sway,
    y: h?.y ?? 80,
  };
}
export function tickOuting(q, d, h, dt) {
  if (q.route !== "catch" || h?.role !== "outing-basket") return false;
  h.time += dt;
  const old = h.y;
  h.y += dt * q.course.speed;
  if (
    old < 354 &&
    h.y >= 354 &&
    Math.abs(fruitPosition(q, h).x - d.outing.x) < 83
  ) {
    d.outing.caught++;
    d.hit ||= d.outing.caught >= q.course.count;
    h.y = 80;
    h.drop++;
    h.newCatch = true;
  } else if (h.y > 450) {
    h.y = 80;
    h.drop++;
  }
  return true;
}
const path = (ps) =>
  ps.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
export function outingScene(q, d, held, free) {
  const c = q.course,
    p = d.outing;
  const backdrop = q.route === "trail" ? "#bed3dc" : "#cfdeae";
  let art = rect(55, 57, 890, 425, backdrop, "#9fb49a");
  if (q.route === "sweep") {
    art += line(path(c.patches), "#f2dfaf", 105);
    art += c.patches
      .map((k, i) => {
        const n = p.marks[i],
          clear = n >= c.strokes;
        return at(
          k,
          rect(-35, -36, 70, 72, "#ead3a8", "#b7a27d") +
            (clear
              ? star
              : `<g transform="rotate(${n * 35})">${leaf}${at({ x: 20, y: 14 }, leaf)}</g>`),
        );
      })
      .join("");
    const pos = held?.role === "outing-sweep" ? held.point : p.cursor;
    art += at(
      { x: pos.x, y: clamp(pos.y - 26, 84, 436) },
      line("M0 11l34-50", "#9b755d", 10) +
        rect(-26, 0, 62, 31, "#e7bf77", "#aa8652") + line("M-18 12v19m10-19v19m10-19v19m10-19v19m10-19v19", "#aa8652", 3),
    );
    art = hit("outing-sweep", rect(65, 65, 870, 373, "transparent") + `<g pointer-events="none">${art}</g>`);
  } else if (q.route === "catch") {
    art +=
      line("M152 394H849", "#789d88", 20) +
      line("M161 394H838", "#e9e3bf", 5, "7 18");
    const f = fruitPosition(q, held);
    art += `<g data-outing-fruit="${f.x}">${at(f, fruit)}</g>`;
    art += hit(
      "outing-basket",
      rect(112, 331, 778, 103, "transparent") +
        at(
          { x: p.x, y: 367 },
          '<path d="M-76-16H76L59 40H-59Z" fill="#cfad78" stroke="#906e53" stroke-width="5"/>' +
            line("M-69 4H69m-131 17h124", "#efcc99", 5) +
            Array.from({ length: Math.min(p.caught, 6) }, (_, i) =>
              at(
                { x: -53 + i * 21, y: -17 },
                `<g transform="scale(.46)">${fruit}</g>`,
              ),
            ).join(""),
        ),
    );
  } else if (q.route === "turn") {
    art +=
      dot(turnCenter.x, turnCenter.y, 147, "#ab9bc0", "#806e94") +
      dot(turnCenter.x, turnCenter.y, 25, "#e3c294", "#8e7b78");
    const end = fromAngle(p.angle, 121);
    art +=
      `<path d="${path([turnCenter, fromAngle(p.angle - 9, 245), fromAngle(p.angle + 9, 245)])}Z" fill="#fff0ae" opacity=".65" pointer-events="none"/>` + line(path([turnCenter, end]), "#fff0ae", 16) +
      hit(
        "outing-wheel",
        at(
          end,
          dot(0, 0, 42, "transparent") +
            dot(0, 0, 29, "#ecc984", "#987c52") +
            line("M-12-6h24m-24 12h24", "#9c7c58", 4),
        ),
      );
    art += c.stops
      .map((a, i) => {
        const k = fromAngle(a, 219);
        return hit(
          "outing-target",
          at(
            k,
            dot(0, 0, 39, p.marks[i] ? "#ffe8a0" : "#e2e7ce", "#9d9a75") + lamp,
          ),
          i,
        );
      })
      .join("");
  } else {
    const nodes = c.nodes;
    art += line(path(nodes), "#8ea6b2", 92) + line(path(nodes), "#e8d7a8", 65);
    art += line(path(nodes.slice(0, p.progress + 1)), "#efc377", 25);
    if (nodes[p.progress + 1]) {
      art += line(path([nodes[p.progress], nodes[p.progress + 1]]), "#fff7d2", 7, "7 13");
    }
    art += nodes
      .map((k, i) =>
        at(
          k,
          dot(0, 0, 32, i <= p.progress ? "#ffe4a1" : "#f5eed8", "#9a8b7e") +
            (i === p.progress + 1
              ? `<g class="trail-next">${dot(0, 0, 43, "#ffdf80", "#a97432")}<g transform="scale(1.25)">${star}</g></g>`
              : i <= p.progress ? `<g transform="scale(.7)" opacity=".65">${star}</g>` : dot(0, 0, 9, "#bca984")),
        ),
      )
      .join("");
    const here = nodes[p.progress];
    art += dog("bluey").replace(
      "<svg ",
      `<svg x="${here.x - 31}" y="${here.y - 91}" width="62" height="75" `,
    );
    art = hit("outing-trail", rect(65, 65, 870, 373, "transparent") + `<g pointer-events="none">${art}</g>`);
  }
  if (!free) {
    const n = q.type === "missing" ? q.right : q.answer;
    art +=
      rect(185, 451, 630, 61, "#fff1cc", "#bca079") +
      Array.from({ length: n }, (_, i) => hit("outing-count",
        at(
          { x: 500 + (i - (n - 1) / 2) * Math.min(91,580/n), y: 482 },
          `<rect x="-26" y="-25" width="52" height="50" fill="transparent"/><g transform="scale(.72)">${icons[q.route]}</g>`,
        ),i),
      ).join("");
  }
  return art;
}
export function outingGuide(q, d) {
  const p = d.outing,
    c = q.course;
  if (q.route === "sweep") {
    const index = p.marks.findIndex((n) => n < c.strokes);
    const a = c.patches[index >= 0 ? index : 0];
    return gestureHand(a.x - 36, a.y, 76, -9);
  }
  if (q.route === "catch") return gestureHand(p.x, 397, 75, 0);
  if (q.route === "turn") {
    const h = fromAngle(p.angle, 121);
    return gestureHand(h.x, h.y, 60, -42);
  }
  const next = c.nodes[p.progress + 1];
  return next ? gestureHand(next.x + 35, next.y + 35, 0, 0, "tap") : "";
}
export function outingCover(q) {
  return outingScene(q, { outing: outingDraft(q) }, null, true);
}
