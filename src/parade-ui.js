import { mountSling } from "./fort-play.js";
import { rangeCamera } from "./fort-camera.js";
import { valleySky, valleyFloor } from "./fort-valley.js";
import { blastSpot, forkStand, relaxedBand } from "./fort-art.js";
import { gestureHand } from "./interaction-art.js";
import { gardenHud } from "./garden-challenge-art.js";
import { checkpointMath } from "./checkpoint-art.js";
import {
  at,
  box,
  circle,
  oval,
  path,
  glint,
  roundBomb,
  wolfHead,
  rabbit,
  wolfSuit,
  hat,
} from "./parade-cast.js";
import { landscape } from "./parade-land.js";
import { castController, castMarkup } from "./parade-targets.js";
import {
  ids,
  origin,
  groupSize,
  unit,
  formation,
  seedFor,
  targetAt,
  byLauncher,
  airTime,
  pathPoint,
  impactDuration,
  followThrough,
} from "./parade-model.js";

const ink = "#534156";
export function paradeEnding(s, won) {
  const kind = s.parade.kind;
  return (
    landscape(kind, true) +
    gardenHud(s) +
    pennants(s.parade) +
    (kind === "march" ? "" : at(163, 273, rabbit("#f48659"), 1.96, -12)) +
    at(
      830,
      316,
      wolfSuit(kind, 0, won) +
        (won ? at(48, 67, hat(kind), 0.65, 25) : hat(kind)),
      1.87,
      won ? 8 : 0,
    ) +
    (won
      ? ids(10)
          .map((i) =>
            glint(80 + ((i * 211) % 886), 121 + ((i * 127) % 320), 1.2),
          )
          .join("")
      : "")
  );
}
function pennants(p) {
  const count = 6 / groupSize(p);
  return at(
    441,
    41,
    ids(count)
      .map((i) =>
        at(
          (i - (count - 1) / 2) * 54,
          0,
          path(
            "M-20-25H20V23L0 15L-20 23Z",
            i === p.wave ? "#fff2bc" : i < p.wave ? "#85ccaf" : "#cfddd6",
            "#93775b",
            3,
          ) +
            (i < p.wave || (i === p.wave && p.cleared.length === groupSize(p))
              ? path("M-11-6L-3 4L11-10", "none", "#30655f", 6)
              : `<text x="0" y="6" text-anchor="middle" font-size="28" font-weight="800" fill="${i === p.wave ? "#905238" : "#74827f"}">${i + 1}</text>`),
        ),
      )
      .join(""),
  );
}
function launcher(kind) {
  const base = oval(0, 41, 54, 12, "#46446733");
  if (kind === "fort") return "";
  if (kind === "sky")
    return (
      base +
      box(-49, -3, 98, 30, 13, "#f78666", ink, 4) +
      box(-33, -42, 66, 54, 11, "#6b84ae", ink, 4) +
      box(-41, -48, 82, 14, 5, "#ffe7ab", ink, 4) +
      [-32, 32]
        .map((x) => circle(x, 24, 16, ink) + circle(x, 24, 7, "#ffc975"))
        .join("")
    );
  return (
    base +
    circle(0, 0, 49, "#714950", ink, 4) +
    circle(0, 0, 41, "#ffda83", "#ffe7ba", 5)
  );
}
function focus(kind, slot) {
  const { x, y } = slot;
  if (kind === "march")
    return (
      box(293, y - 63, 690, 125, 27, "#ffde6959", "#fff6b0", 7) +
      path(`M312 ${y}H958l-23-17M958 ${y}l-23 17`, "none", "#fffbca", 6)
    );
  if (kind === "fleet")
    return at(
      x,
      y,
      oval(0, 30, 117, 61, "#ffe77e45", "#fff4b1", 7) +
        oval(0, 31, 127, 72, "none", "#fff6e4", 3),
      slot.scale,
    );
  return box(x - 82, y - 151, 164, 227, 75, "#fff9d042", "#fff5a2", 7);
}
function courseDots(kind, slot) {
  const end = pathPoint(kind, slot, 1),
    start = pathPoint(kind, slot, 0);
  const count = Math.min(
    14,
    Math.max(1, Math.round(Math.hypot(end.x - start.x, end.y - start.y) / 22)),
  );
  return ids(count)
    .map((i) => {
      const point = pathPoint(kind, slot, (i + 1) / (count + 2));
      if (kind === "sky" && point.y < slot.y + 86) return "";
      if (kind === "march" && point.x > slot.x - 60) return "";
      return circle(point.x, point.y, 5, "#fffbcc", "#775e61", 1.7);
    })
    .join("");
}
function stolen(n, t) {
  const k = unit(t / 0.74),
    sx = 78 + 60 * n,
    x = sx + (507 - sx) * k,
    y = 43 + 203 * k;
  const trail =
    t < 0.72 ? circle(sx, 43, 21 + 8 * k, "none", "#fff5b1", 5) : "";
  return `<g data-garden-stolen>${trail}${at(563, 272, wolfHead(), 1.6, -9)}
  ${path(`M536 264Q${x - 13} ${y + 95} ${x} ${y}`, "none", ink, 32)}
  ${path(`M536 264Q${x - 13} ${y + 95} ${x} ${y}`, "none", "#8290a7", 23)}
  ${at(x, y, path("M-12-14Q0-20 13-13L1 22Q-3 26-12-14Z", "#fe983f", "#98502e", 3) + path("M0-13Q-25-42-1-25Q13-44 11-28Z", "#7cab54", "#416548", 3) + oval(-9, 6, 11, 8, "#8e9bad", ink, 2), 1 + 1.15 * k, -12 - 25 * k)}</g>`;
}
function paintWave(s, t) {
  const pos = Math.min(992, s.x + Math.max(0, t) * 945);
  if (t > 0.62) return "";
  return `<g data-row-blast="${s.i}" opacity="${1 - unit((t - 0.38) / 0.24)}">
  ${box(292, s.y - 46, pos - 292, 92, 39, "#ffbe4340")}
  ${path(`M293 ${s.y + 5}H${pos}`, "none", "#ffad42", 25)}
  ${path(`M294 ${s.y + 3}H${pos}`, "none", "#fff3b2", 11)}
  ${ids(6)
    .map((i) => glint(pos - 17 * i, s.y + Math.sin(i * 5) * 35, 1.1))
    .join("")}
 </g>`;
}

export function mountParade(board, run, say) {
  const s = run.adventure.garden,
    p = s.parade,
    kind = p.kind,
    seed = seedFor(run);
  const opening = s.phase === "question" && p.intro;
  const frozen = s.phase === "question" && !opening;
  const field = board.querySelector(".garden-world");
  const guide = board.querySelector(".garden-guide");
  let time = 0,
    held = null,
    shot = null,
    aim = null,
    idle = 0,
    shown = false;
  let slots = formation(p, seed, s.phase === "hit");
  if (s.phase === "hit" && Number.isFinite(p.hitTime)) {
    const last = p.cleared.at(-1);
    slots[last] = formation({ ...p, time: p.hitTime }, seed, true)[last];
  }
  const source = origin[kind];
  board.dataset.parade = kind;
  board.dataset.gardenPhase = opening ? "intro" : s.phase;
  board.dataset.wave = p.wave;
  const fort = kind === "fort";
  const background = fort
    ? `<g clip-path="url(#fort-window)">${valleySky(p.wave)}<g data-fort-map>${valleyFloor(slots[1])}`
    : landscape(kind);
  field.innerHTML =
    background +
    `<g data-focus></g>
   <g data-cast>${castMarkup(kind, slots)}</g>
   <g data-launcher>${launcher(kind)}</g><g data-action></g>${fort ? "</g></g>" : ""}
   ${frozen || s.phase === "steal" ? box(0, 0, 1000, 540, 20, "#25355465") : ""}
   <g data-quiz></g><g${fort && !frozen && s.phase !== "steal" ? ' transform="translate(99 5) scale(.8)"' : ""}>${pennants(p)}<g data-progress>${gardenHud(s)}</g></g><g data-theft></g>
   ${s.phase === "loaded" ? '<rect data-aim-surface width="1000" height="540" fill="transparent" pointer-events="all" style="touch-action:none"/>' : ""}`;
  // Keep one stable hit surface over the animated art. On WebKit the new
  // highlight would otherwise replace the element under the finger and
  // a tap on a lane can end in pointercancel instead of pointerup.
  const layer = (name) => field.querySelector(`[data-${name}]`);
  const draw = castController(layer("cast"), kind),
    tool = layer("launcher"),
    effects = layer("action");
  const focusLayer = layer("focus"),
    quiz = layer("quiz"),
    theft = layer("theft");
  const camera = fort ? rangeCamera(field, slots[1]) : null;
  // A saved hit from the old version contains a point in the small field.
  // Replay it on the same storey, in the new valley's coordinate space.
  const contact = () => {
    if (!fort || p.contact?.range) return p.contact;
    const storey = slots[p.cleared.at(-1)];
    return storey && { x: storey.x, y: storey.y, type: "wolf" };
  };
  let closeView;
  if (camera && s.phase === "hit" && contact()) {
    camera.follow(contact().stop || contact());
    closeView = camera.current();
  }
  const sling =
    kind === "fort" && s.phase === "loaded"
      ? mountSling(board, slots, guide, tool, effects, camera, say)
      : null;
  const movable = () => s.phase === "loaded" && !shot;
  function math(q, mark) {
    if (!frozen) return;
    board.toggleAttribute(
      "data-count-carrots",
      ["add", "subtract"].includes(q.op),
    );
    quiz.innerHTML =
      checkpointMath(q, s.counted) +
      (mark ? circle(mark.x, mark.y, 32, "none", "#ffd76b", 5) : "");
  }
  function hideGuide() {
    if (shown) guide.replaceChildren();
    shown = false;
    idle = 0;
  }
  function teach() {
    if (sling) return sling.teach();
    hideGuide();
    if (!movable() || held) return;
    const choices = slots.filter((a) => !a.gone);
    const to = choices[0];
    if (!to) return;
    const dx = kind === "march" ? 278 : to.x - source.x;
    const dy = kind === "sky" ? (to.i === 1 ? -105 : 0) : to.y - source.y;
    let marks = "";
    if (kind === "march") {
      marks =
        choices
          .map((s) =>
            at(
              319,
              s.y,
              path("M-16 0H16M3-13L17 0L3 13", "none", "#8d512f", 12) +
                path("M-16 0H16M3-13L17 0L3 13", "none", "#fff1a1", 7),
            ),
          )
          .join("") +
        path(
          "M45 228L62 209L79 228M45 392L62 411L79 392",
          "none",
          "#fff5ba",
          7,
        );
    } else if (kind === "sky") {
      marks =
        path(
          "M423 474H347L369 459M347 474L369 489M577 474H653L631 459M653 474L631 489",
          "none",
          "#fff9ad",
          7,
        ) +
        `<g stroke-dasharray="5 10">${path(`M${to.x} 445V${to.y + 69}`, "none", "#fff7b7", 5)}</g>`;
    } else marks = courseDots(kind, to);
    guide.innerHTML = marks + gestureHand(source.x, source.y, dx, dy);
    shown = true;
  }
  function drawAim() {
    if (kind === "fort") {
      if (s.phase !== "loaded") tool.innerHTML = forkStand() + relaxedBand();
      return;
    }
    const target = aim;
    const hot = !!target;
    const x =
      kind === "sky"
        ? (target?.x ??
          (held?.drag ? Math.max(125, Math.min(875, held.point.x)) : source.x))
        : source.x;
    const y = kind === "march" && hot ? target.y : source.y;
    tool.setAttribute("transform", `translate(${x} ${y})`);
    tool.setAttribute(
      "visibility",
      s.phase === "loaded" ? "visible" : "hidden",
    );
    if (s.phase !== "loaded") return;
    focusLayer.innerHTML = target ? focus(kind, target) : "";
    board.dataset.aim = String(target?.i ?? "");
    const carry = held?.drag && held.moved && kind !== "sky";
    const docked = kind === "march" && carry && target;
    const preview = carry
      ? at(
          docked ? 317 : Math.max(50, Math.min(948, held.point.x)),
          docked ? y : Math.max(125, held.point.y - 48),
          roundBomb(kind),
          docked ? 0.62 : 0.72,
        )
      : "";
    effects.innerHTML = `<g data-parade-ammo>${hot ? courseDots(kind, target) : ""}${
      carry
        ? ""
        : at(
            x,
            y - (kind === "sky" ? 23 : 0),
            roundBomb(kind),
            kind === "sky" ? 0.74 : 1,
          )
    }${preview}</g>`;
  }
  function render() {
    const hit = s.phase === "hit" ? p.cleared.at(-1) : -1;
    draw(slots, hit, time, contact());
    if (s.phase === "steal") theft.innerHTML = stolen(s.lives, time);
    if (hit !== -1) {
      if (kind === "march") focusLayer.innerHTML = paintWave(slots[hit], time);
      if (camera) {
        effects.innerHTML = blastSpot(contact(), time);
        if (closeView && time > 1.06)
          camera.rewind(closeView, (time - 1.06) / 0.68);
      }
      return;
    }
    if (shot) {
      const k = unit(time / airTime[kind]);
      const { x, y } = pathPoint(kind, shot, k);
      effects.innerHTML = at(x, y, roundBomb(kind), 0.9, 200 * k);
    }
  }
  function down(pt) {
    if (sling) return sling.down(pt);
    if (!movable()) return;
    hideGuide();
    const drag = byLauncher(kind, pt);
    aim = drag ? null : targetAt(kind, slots, pt);
    held = { drag, start: pt, initial: aim, point: pt, moved: false };
    drawAim();
  }
  function move(pt) {
    if (sling) return sling.move(pt);
    if (!held) return;
    held.point = pt;
    held.moved ||= Math.hypot(pt.x - held.start.x, pt.y - held.start.y) > 10;
    const next = targetAt(kind, slots, pt, held.drag);
    aim = held.drag
      ? held.moved
        ? next
        : null
      : next === held.initial
        ? next
        : null;
    drawAim();
  }
  function cancel() {
    if (sling) return sling.cancel();
    if (!held) return;
    held = null;
    aim = null;
    drawAim();
    hideGuide();
    idle = -0.45;
  }
  function up(pt) {
    if (sling) return sling.up(pt);
    if (!held) return false;
    move(pt);
    if (!aim) {
      cancel();
      teach();
      return false;
    }
    shot = aim;
    held = aim = null;
    time = 0;
    hideGuide();
    board.dataset.aim = "";
    board.dataset.gardenPhase = "flight";
    focusLayer.replaceChildren();
    render();
    return true;
  }
  function struck() {
    time = 0;
    if (camera) closeView = camera.current();
    shot = null;
    board.dataset.gardenPhase = "hit";
    layer("progress").innerHTML = gardenHud(s);
    effects.replaceChildren();
    drawAim();
    render();
  }
  function frame(dt) {
    if (frozen) return;
    if (sling && s.phase === "loaded") return sling.frame(dt);
    time += dt;
    if (opening || (movable() && !held)) {
      p.time = Math.min(60, p.time + dt);
      slots = formation(p, seed);
    }
    // Keep the other lanes moving behind the blast. The quiz itself never
    // consumes world time, including prompt repeats and interruptions.
    if (s.phase === "hit" && kind !== "fort") {
      const hit = p.cleared.at(-1);
      const struck = slots[hit];
      followThrough(p, time);
      slots = formation(p, seed);
      slots[hit] = struck;
    }
    if (!held) render();
    if (opening && time >= 1.28) return "ready";
    if (shot && time >= airTime[kind]) return shot.i;
    if (
      (s.phase === "hit" && time >= impactDuration(kind)) ||
      (s.phase === "steal" && time >= 1.51)
    )
      return "next";
    if (movable() && !held) {
      idle += dt;
      if (shown && idle > 2.3) {
        hideGuide();
        idle = -3;
      }
      if (!shown && idle > 0.36) teach();
    }
  }
  drawAim();
  render();
  return {
    opening,
    math,
    frame,
    struck,
    down,
    move,
    cancel,
    up,
    teach,
    engaged: () => (sling ? sling.engaged() : !!held || !!shot),
    contact: () => sling?.contact(),
  };
}
