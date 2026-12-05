import { at, landscape } from "./bonus-art.js";

const many = (n, render) =>
  Array.from({ length: n }, (_, i) => render(i)).join("");
const rect = (x, y, w, h, fill, stroke = "#95755f", radius = 18) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const circle = (x, y, r, fill, stroke = "#95755f", width = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (path, color, width = 5) =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hit = (role, art, i = null) =>
  `<g data-workshop="${role}"${i === null ? "" : ` data-index="${i}"`}>${art}</g>`;
const star = (fill, stroke) =>
  `<path d="M0-25L8-9 26-6 13 5 16 23 0 14-16 23-13 5-26-6-8-9Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
const cookie = (ink = false) =>
  circle(0, 0, 21, ink ? "#dfc7aa" : "#edbd79", ink ? "#d4b898" : "#9a684b") +
  (ink
    ? ""
    : circle(-7, -6, 3, "#9d6a4c", "none") +
      circle(7, -1, 3, "#9d6a4c", "none") +
      circle(-3, 9, 3, "#9d6a4c", "none") +
      line("M-11-11q4-4 9-4", "#ffe6a8", 3));
const eye = (x, y) =>
  at(
    x,
    y,
    '<path d="M-16 0Q0-16 16 0Q0 16-16 0Z" fill="#fff4df" stroke="#655b76" stroke-width="3"/>' +
      circle(0, 0, 5, "#655b76", "none"),
  );
const snackX = (i) => 246 + i * 67;
const bell = (active) =>
  `<g class="${active ? "studio-bell-ready" : ""}"><path d="M-21 11q9-7 9-20a12 12 0 0 1 24 0q0 13 9 20Z" fill="${active ? "#f4c46d" : "#d2bd99"}" stroke="#917253" stroke-width="4"/>` +
  circle(0, 14, 5, "#986f53", "none") +
  circle(0, -23, 4, "#fff0b7", "#a67a4b") +
  "</g>";
const guessStock = { x: 205, y: 453 };
const clothHandle = (d) => ({ x: 777, y: d.open ? 166 : 277 });

function snackScene(q, d, held) {
  const edge = snackX(q.visible) - 32;
  const handle = clothHandle(d);
  const lift =
    held?.role === "cloth" && held.moved
      ? Math.max(-24, Math.min(24, (held.point.y - held.start.y) / 4))
      : 0;
  const guessX = (i) => Math.max(345, snackX(q.visible)) + (i % 5) * 55;
  const shown = d.open ? q.initial : q.visible;
  return (
    rect(164, 67, 684, 280, "#ebc6a0", "#bc9675", 42) +
    (d.free
      ? ""
      : `<g class="quantity-reference">${rect(211, 82, 602, 63, "#fff0d8", "#daaf89")}
      ${many(q.initial, (i) =>
        at(
          snackX(i),
          113,
          i < q.visible ? circle(0, 0, 21, "#fff2cc", "#d5ad83") : cookie(true),
          0.76,
        ),
      )}</g>`) +
    rect(204, 203, 611, 109, "#fff0cb", "#b9876c", 49) +
    many(shown, (i) =>
      hit(
        "item",
        at(
          snackX(i),
          255,
          (i >= q.visible ? circle(0, 0, 27, "#ffe4a1", "#edc77b") : "") +
            cookie(),
        ),
        i,
      ),
    ) +
    (d.open
      ? rect(edge, 155 + lift, 815 - edge, 35, "#82b1c0", "#527e89", 14)
      : rect(edge, 198 + lift, 815 - edge, 107, "#83b3c3", "#527e89", 21) +
        line(
          `M${edge + 14} ${220 + lift}H798M${edge + 14} ${285 + lift}H787`,
          "#bce0dd",
          4,
        )) +
    hit(
      "cloth",
      at(
        handle.x,
        handle.y + lift,
        rect(-46, -38, 92, 76, "transparent", "none") +
          `<path d="M-33-24H30L24 13Q2 22-17 27Z" fill="${d.free ? "#f2d499" : "#dec6a2"}" stroke="#947955" stroke-width="3"/>` +
          line(d.open ? "M-8 0l8 9 8-9" : "M-8 8l8-9 8 9", "#786a59", 3),
      ),
    ) +
    (d.peek ? eye(810, handle.y + lift - 31) : "") +
    rect(119, 400, 174, 100, "#c49a72", "#9d775c", 27) +
    line("M132 425H278M135 477H274", "#deb58a", 4) +
    hit(
      "snack-stock",
      at(
        guessStock.x,
        guessStock.y,
        rect(-58, -45, 116, 90, "transparent", "none") +
          rect(-35, -14, 70, 37, "#e2ae73", "#9a684b", 11) +
          line("M-31-4H31M-31 6H31M-30 15H30", "#9a684b", 3) +
          at(0, -13, cookie(), 0.82) +
          line("M-43 19Q0 33 43 19", "#98694f", 6),
      ),
    ) +
    rect(306, 380, 535, 133, d.free ? "#efe5d9" : "#fff2df", "#b8a58f", 35) +
    (!d.guess && !d.open
      ? `<circle cx="${guessX(0)}" cy="416" r="24" fill="none" stroke="#af8d72" stroke-width="3" stroke-dasharray="5 5"/>`
      : "") +
    (d.open
      ? many(q.initial - q.visible, (i) =>
          line(`M${snackX(q.visible + i)} 319L${guessX(i)} 377`, "#e6b85e", 3),
        )
      : "") +
    many(d.guess, (i) =>
      hit(
        "guess-cookie",
        at(guessX(i), 416 + 59 * Math.floor(i / 5), cookie()),
        i,
      ),
    ) +
    (d.free
      ? ""
      : hit(
          "snack-bell",
          at(
            907,
            448,
            rect(-35, -36, 70, 72, d.guess ? "#fff0ca" : "#e7dbca", "#b18b64") +
              bell(d.guess > 0),
          ),
        ))
  );
}

const cradles = [
  { x: 391, y: 216 },
  { x: 190, y: 148 },
];
const landing = [
  { x: 595, y: 273 },
  { x: 811, y: 273 },
];
const beadHome = { x: 444, y: 376 };
const tubeX = [604, 811];
const badge = (i) =>
  i ? star("#8cb9d3", "#527d98") : circle(0, 0, 18, "#f0c975", "#9b7547");
const bead =
  circle(0, 0, 16, "#ba9dcd", "#786594") + circle(-5, -5, 4, "#f1e3fa", "none");
const ball =
  circle(0, 0, 30, "#af94c8", "#6b5882", 4) +
  line("M-21-4q23-25 40-5M-16 16q19-17 34-12", "#e4cdea", 4);

function rollScene(q, d, held) {
  const grouped = [0, 1].map(
    (side) => d.records.filter((n) => n === side).length,
  );
  const done = !d.free && d.records.length >= q.plan.length;
  const p = d.pending === null ? cradles[d.start] : landing[d.pending];
  return (
    rect(125, 79, 734, 245, "#ebdec2", "#c7ae8c", 33) +
    line("M138 169Q223 181 391 247Q466 301 554 302H868", "#a97b60", 21) +
    line("M138 161Q223 173 391 239Q466 293 554 294H868", "#dfae82", 12) +
    cradles
      .map(({ x, y }, i) =>
        hit(
          "cradle",
          at(
            x,
            y,
            rect(-46, -36, 92, 76, "transparent", "none") +
              (i === d.start && !done && d.pending === null
                ? circle(0, 14, 38, "#fff0b4", "#d4a650", 2)
                : "") +
              line(
                "M-33 15q12 17 33 17t33-17",
                i === d.start && d.pending === null ? "#cd9446" : "#9f837a",
                11,
              ),
          ),
          i,
        ),
      )
      .join("") +
    (held?.role === "trial-ball" && held.moved && d.pending === null
      ? line(`M${p.x + 32} ${p.y + 18}l51 18m-18-17 18 17-24 2`, "#a689bc", 5)
      : "") +
    landing
      .map(({ x, y }, i) =>
        hit(
          "prediction",
          at(
            x,
            y,
            rect(
              -81,
              -63,
              162,
              85,
              i ? "#d5e8ee" : "#f5e0ab",
              d.pending === i
                ? "#cc9852"
                : d.prediction === i && d.pending === null
                  ? "#775485"
                  : "#b29670",
              25,
            ) +
              at(-52, -37, badge(i), 0.7) +
              (!d.free && !done && d.prediction === null && d.pending === null
                ? `<rect class="studio-predict-choice" x="-82" y="-64" width="164" height="87" rx="25" fill="none" stroke="#b58b57" stroke-width="4" pointer-events="none"/>`
                : "") +
              (d.prediction === i
                ? `<g opacity="${d.pending === null || d.pending === i ? 1 : 0.28}">${line("M49-22v-47l30 12-30 12", "#875e9d", 6)}</g>`
                : "") +
              (d.pending === i
                ? line("M-11-50l6-8m10 8 6-8", "#fff9e6", 5)
                : ""),
          ),
          i,
        ),
      )
      .join("") +
    (!done ? hit("trial-ball", at(p.x, p.y, circle(0, 0, 43, "transparent", "none") + ball)) : "") +
    rect(505, 339, 408, 163, "#f2e9d6", "#c1a889", 22) +
    (d.pending !== null && !held
      ? `<path d="M478 388 Q${(478 + tubeX[d.pending]) / 2} 314 ${tubeX[d.pending] - 35} 369" fill="none" stroke="#9b794c" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" pointer-events="none"/>`
      : "") +
    tubeX
      .map((x, i) =>
        hit(
          done ? "comparison" : "record-tube",
          at(
            x,
            420,
            rect(-72, -69, 144, 140, "transparent", "none") +
              rect(
                -36,
                -76,
                72,
                127,
                i ? "#e6f2f6" : "#faf0ce",
                d.comparison === i
                  ? "#8b659f"
                  : d.pending === i
                    ? "#95633c"
                    : "#b6a387",
                19,
              ) +
              (d.pending === i ? line("M-37-53Q0-68 37-53", "#d59a40", 6) : "") +
              line("M-25-52v81M25-52v81", "#fff9ec", 4) +
              at(0, 64, badge(i), 0.7) +
              many(grouped[i], (j) =>
                at(0, 35 - j * (grouped[i] > 5 ? 19 : 23), bead, 0.7),
              ),
          ),
          i,
        ),
      )
      .join("") +
    (done
      ? hit(
          "comparison",
          at(
            707,
            410,
            rect(
              -28,
              -29,
              56,
              58,
              "#fffae9",
              d.comparison === 2 ? "#8b659f" : "#b6a387",
              10,
            ) +
              rect(-20, -12, 17, 32, "#f9edcb", "#9b8772", 5) +
              rect(3, -12, 17, 32, "#e6f2f6", "#9b8772", 5) +
              many(2, (column) =>
                many(2, (i) =>
                  at(column ? 11.5 : -11.5, 12 - i * 11, bead, 0.28),
                ),
              ) +
              line("M-21-18H21", "#74667e", 3),
          ),
          2,
        )
      : "") +
    (d.pending !== null
      ? hit(
          "trial-bead",
          at(
            beadHome.x,
            beadHome.y,
            circle(0, 0, 38, "transparent", "none") +
              circle(0, 0, 33, "#fff1ca", "#9a6e44", 4) + at(0, 0, bead, 1.3),
          ),
        )
      : "")
  );
}

function bulb(kind, lit = false) {
  return (
    (lit ? circle(0, 1, 39, "#fff5b7", "none") : "") +
    rect(-7, -34, 14, 12, "#816967", "#69585b", 4) +
    (kind
      ? circle(0, 0, 21, lit ? "#c8acec" : "#b091ca", "#715681")
      : star(lit ? "#ffe281" : "#edbe66", "#8e704b")) +
    (lit ? line("M-9-5l4-6", "#fff9dc", 4) : "")
  );
}

export function socketPoint(q, d, i) {
  const count = d.free ? d.sockets.length : q.fixed.length + d.sockets.length;
  const x = 175 + (i * 640) / (count - 1);
  return { x, y: 190 + 63 * (1 - ((x - 495) / 320) ** 2) };
}
const sourceBulbs = [
  { x: 304, y: 431 },
  { x: 447, y: 431 },
];
const pull = { x: 882, y: 395 };
const lightLift = 22;
const raisedLight = ({ x, y }) => ({ x, y: y - lightLift });

// Use the displayed bulb as the drop reference, including its lift above
// the finger. Keep fixed bulbs in the distance check so they can't redirect
// a drop into the first editable socket.
function lightTarget(q, d, point) {
  const offset = d.free ? 0 : q.fixed.length;
  const total = offset + d.sockets.length;
  const radiusX = Math.min(58, 320 / (total - 1));
  const { x, y } = raisedLight(point);
  let nearest = -1;
  let distance = Infinity;
  for (let i = 0; i < total; i++) {
    const socket = socketPoint(q, d, i);
    const score = ((x - socket.x) / radiusX) ** 2 +
      ((y - socket.y) / 68) ** 2;
    if (score < distance) {
      nearest = i;
      distance = score;
    }
  }
  return distance <= 1 && nearest >= offset ? nearest - offset : -1;
}

function lightScene(q, d, held) {
  const fixed = d.free ? [] : q.fixed;
  const all = fixed.concat(d.sockets);
  const stop = d.stopAt === null ? Infinity : fixed.length + d.stopAt;
  const pullReady = d.free
    ? d.sockets.some((kind) => kind !== null)
    : d.sockets.every((kind) => kind !== null);
  const candidate = held?.moved &&
    (held.role === "light-stock" ||
      (held.role === "light-socket" && d.sockets[held.index] !== null))
    ? lightTarget(q, d, held.point) : -1;
  const tug =
    held?.role === "light-pull"
      ? Math.max(0, Math.min(44, held.point.y - held.start.y))
      : 0;
  return (
    rect(128, 113, 788, 239, "#ebe0cb", "#c9aa87", 32) +
    line("M152 157Q495 292 828 165Q883 147 882 300", "#78685c", 8) +
    all
      .map((kind, i) => {
        const { x, y } = socketPoint(q, d, i);
        const problem = i === stop;
        const art =
          kind === null
            ? '<path d="M-16-16H16V16H-16Z" fill="none" stroke="#937f78" stroke-width="3" stroke-dasharray="6 4"/>' +
              line("M-7-25h14", "#78685c", 8)
            : `<g class="${d.lit && i < stop ? "studio-light-on" : problem ? "studio-light-retry" : ""}" style="--light-delay:${i * 85}ms">${bulb(kind, d.lit && i < stop)}</g>`;
        const content = at(
          x,
          y,
          i < fixed.length
            ? art
            : rect(-43, -45, 86, 90, "transparent", "none") + art,
        );
        const cue = problem
          ? `<circle cx="${x}" cy="${y}" r="39" fill="none" stroke="#c77856" stroke-width="4" stroke-dasharray="7 6" pointer-events="none"/>`
          : "";
        const landing = candidate >= 0 && i === candidate + fixed.length
          ? `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="39" fill="#ffe7a3" fill-opacity=".48" stroke="#a8672c" stroke-width="5"/><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#fff3b4" stroke-width="4"/></g>`
          : "";
        return i < fixed.length
          ? content
          : hit("light-socket", content + cue + landing, i - fixed.length);
      })
      .join("") +
    rect(224, 382, 302, 107, "#e5d0b1", "#b69779", 28) +
    sourceBulbs
      .map(({ x, y }, i) =>
        hit(
          "light-stock",
          at(x, y, rect(-58, -49, 116, 98, "transparent", "none") + bulb(i)),
          i,
        ),
      )
      .join("") +
    line(`M882 299v${78 + tug}`, "#927b64", 7) +
    hit(
      "light-pull",
      at(
        pull.x,
        pull.y + tug,
        rect(-46, -45, 92, 90, "transparent", "none") +
          circle(0, 0, 25, pullReady ? "#ffda7a" : "#d8cebe", pullReady ? "#9e6235" : "#a89b89", 5) +
          circle(0, 0, 10, "#f4e7d3", pullReady ? "#9e6235" : "#a89b89", 3) +
          (pullReady && !d.lit ? line("M0 32v16m-8-8 8 8 8-8", "#8b592f", 4) : ""),
      ),
    )
  );
}

export function studioScene(q, d, { held, mark }) {
  const art =
    q.type === "cloth"
      ? snackScene(q, d, held)
      : q.type === "roll-trials"
        ? rollScene(q, d, held)
        : lightScene(q, d, held);
  let ghost = "";
  if (held?.moved) {
    if (["snack-stock", "guess-cookie"].includes(held.role)) ghost = cookie();
    if (held.role === "trial-bead") ghost = bead;
    if (held.role === "light-stock") ghost = bulb(held.index);
    if (held.role === "light-socket" && d.sockets[held.index] !== null)
      ghost = bulb(d.sockets[held.index]);
  }
  return (
    landscape(false) +
    `<g class="answer-container">${art}</g>` +
    (ghost
      ? `<g class="bonus-ghost">${at(held.point.x, held.point.y - lightLift, ghost)}</g>`
      : "") +
    (mark ? circle(mark.x, mark.y, 30, "none", "#fff1a0", 5) : "")
  );
}

export function studioGuide(q, d) {
  if (q.type === "cloth") {
    const h = clothHandle(d);
    return d.free
      ? [h.x, h.y, 0, d.open ? 95 : -95]
      : d.guess
        ? [907, 448, 0, 0, "tap"]
        : [205, 453, 188, -27];
  }
  if (q.type === "roll-trials") {
    if (!d.free && d.records.length >= q.plan.length) return null;
    if (d.pending !== null)
      return [beadHome.x, beadHome.y, tubeX[d.pending] - beadHome.x, 44];
    if (d.prediction === null && !d.free) return null;
    const p = cradles[d.start];
    return [p.x, p.y, 95, 51, "swipe"];
  }
  const next = d.sockets.indexOf(null);
  if (!d.free && d.stopAt !== null) {
    const p = socketPoint(q, d, q.fixed.length + d.stopAt);
    return [p.x, p.y, 375 - p.x, 431 - p.y];
  }
  if (next < 0 || (d.free && d.sockets.some((n) => n !== null) && !d.lit))
    return [pull.x, pull.y, 0, 60];
  const p = socketPoint(q, d, next + (d.free ? 0 : q.fixed.length));
  return d.free
    ? [304, 431, p.x - 304, p.y + lightLift - 431]
    : [375, 431, p.x - 375, p.y + lightLift - 431];
}

const action = (name, effect, motion) => ({ name, effect, motion });
const within = (p, x, y, w, h) =>
  p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;

export function releaseStudio(q, d, h, p) {
  const { role, index, moved } = h;
  if (q.type === "cloth") {
    const clothY = p.y - h.start.y;
    if (role === "cloth" && (!moved || (Math.abs(clothY) >= 12 &&
        Math.abs(clothY) >= Math.abs(p.x - h.start.x) * 0.55))) {
      const open = moved ? p.y < h.start.y : !d.open;
      if (open === d.open) return null;
      d.open = open;
      if (open && !d.free) d.peek = true;
      return action(open ? "cloth_lift" : "cloth_cover", "slide");
    }
    if (role === "snack-bell" && !moved) return { submit: true };
    if (
      role === "snack-stock" &&
      d.guess < 8 &&
      (!moved || within(p, 298, 355, 559, 172))
    ) {
      d.guess++;
      return action("snack_place", "place");
    }
    if (role === "guess-cookie" && moved && within(p, 107, 386, 199, 133)) {
      d.guess--;
      return action("snack_return", "return");
    }
    return null;
  }
  if (q.type === "roll-trials") {
    const done = !d.free && d.records.length >= q.plan.length;
    if (done) {
      if (role !== "comparison" || moved || index === d.comparison) return null;
      d.comparison = index;
      return action("trial_compare", "tap");
    }
    if (d.pending !== null) {
      if (
        role !== "trial-bead" ||
        !moved ||
        !within({ x: p.x, y: p.y - lightLift }, tubeX[d.pending] - 94, 324, 188, 179)
      )
        return null;
      if (d.free && d.records.length >= 6) d.records.shift();
      d.records.push(d.pending);
      d.pending = d.prediction = null;
      if (!d.free) d.start = q.plan[d.records.length] ?? d.start;
      return action("trial_record", "place");
    }
    if (role === "prediction" && !moved) {
      d.prediction = index;
      return action("trial_predict", "tap");
    }
    if (d.free && role === "cradle" && !moved && d.start !== index) {
      d.start = index;
      d.prediction = null;
      return action("trial_change_start", "place");
    }
    if (role === "trial-ball" && moved) {
      const home = cradles[d.start];
      const other = cradles[1 - d.start];
      if (d.free && Math.hypot(other.x - p.x, other.y - p.y) < 54) {
        d.start = 1 - d.start;
        d.prediction = null;
        return action("trial_change_start", "place");
      }
      if (p.x - home.x < 45) return null;
      if (!d.free && d.prediction === null)
        return { cue: "trial-prediction", effect: "return" };
      d.pending = d.start;
      return action("trial_roll", "roll", {
        role: "trial-ball",
        from: home,
        to: landing[d.pending],
        start: performance.now(),
        duration: 590,
      });
    }
    return null;
  }
  const pullY = p.y - h.start.y;
  const pulled = pullY >= 12 && pullY >= Math.abs(p.x - h.start.x) * 0.55;
  if (role === "light-pull" && (pulled || (d.free && !moved))) {
    if (!d.free) return { submit: true };
    if (!d.sockets.some((n) => n !== null)) return null;
    d.lit = !d.lit;
    d.tested = true;
    return action("lights_switch", "sparkle");
  }
  if (role !== "light-stock" && role !== "light-socket") return null;
  const bulbKind = role === "light-stock" ? index : d.sockets[index];
  if (!moved || bulbKind === null) return null;
  const to = lightTarget(q, d, p);
  if (role === "light-socket" && within(raisedLight(p), 204, 366, 342, 139)) {
    d.sockets[index] = null;
  } else if (to >= 0 && (role !== "light-socket" || to !== index)) {
    if (role === "light-socket") d.sockets[index] = d.sockets[to];
    d.sockets[to] = bulbKind;
  } else return null;
  d.lit = false;
  d.stopAt = null;
  return action("lights_move", "place");
}

export function studioAnimation(q, d, motion) {
  if (motion.role !== "trial-ball") return [];
  const x = motion.from.x - motion.to.x;
  const y = motion.from.y - motion.to.y;
  return [
    { transform: `translate(${x}px,${y}px)` },
    { transform: `translate(${485 - motion.to.x}px,17px)`, offset: 0.57 },
    { transform: "translate(0,0)" },
  ];
}

export function studioCover(level) {
  const symbol =
    level === 21
      ? rect(12, 46, 135, 55, "#dfb891") +
        at(45, 74, cookie(), 0.76) +
        rect(66, 45, 75, 47, "#83b3c3")
      : level === 22
        ? line("M15 41L105 91h36", "#b68b64", 11) +
          at(42, 42, ball, 0.62) +
          at(129, 84, bead, 0.72)
        : line("M14 41q70 71 134 0", "#927b64", 5) +
          at(48, 66, bulb(0, true), 0.68) +
          at(106, 67, bulb(1, true), 0.68);
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${symbol}</svg>`;
}
