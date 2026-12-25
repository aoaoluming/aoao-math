import { course } from "./course.js";
import {
  distribution,
  deliveryKind,
  distributionLines,
  moveDelivery,
  tapDelivery,
} from "./delivery-model.js";

// Keep each child's first draw. Choose a different configuration for the
// return trip, preferring one where the old answer no longer works.
export function extendedVariants(level, choices) {
  const pairs = choices.map(([first], i) => {
    const rest = [...choices.slice(i + 1), ...choices.slice(0, i)].map(
      ([q]) => q,
    );
    const changed = rest.filter(
      (q) => JSON.stringify(q.answer) !== JSON.stringify(first.answer),
    );
    const eligible = changed.length ? changed : rest;
    // The first four decks still cover four different starts. The rest
    // sample every legal adjustment in both directions, including jumps.
    if (level >= 109 && (level + i) % 2) eligible.reverse();
    return { first, i, eligible };
  });
  const rounds =
    level >= 109 ? Math.max(...pairs.map((p) => p.eligible.length)) : 1;
  return Array.from({ length: rounds }, (_, index) =>
    pairs.flatMap(({ first, i, eligible }) => {
      const alt = eligible[index];
      if (!alt) return [];
      const second = { ...alt, id: "A" + level + "-Q2", stage: 2 };
      if (
        level >= 109 &&
        JSON.stringify(first.answer) !== JSON.stringify(alt.answer)
      )
        second.needsAdjustment = true;
      if (first.giftStart) {
        const total = second.a;
        // Real transfers rather than a second round from an empty tray.
        const left =
          total / 2 +
          ((i + level) % 2 ? 1 : -1) * (total >= 6 && i >= 2 ? 2 : 1);
        second.giftStart = Array.from({ length: total }, (_, j) =>
          Number(j >= left),
        );
        second.prompt = "两边分得不一样，挪一挪，让它们一样多。";
      } else if (level >= 109)
        second.prompt = "换一张图，调一调。" + alt.prompt;
      return [[first, second, makeParcel(level, first.variant, alt)]];
    }),
  ).flat();
}

const cargoKinds = { courtyard: 0, dock: 6, window: 5, track: 8, nest: 7 };
function makeParcel(level, variant, second) {
  const { skill, chapter } = course.get(level);
  const v = (variant + level) % 4;
  const kind =
    level >= 109
      ? second.kind
      : cargoKinds[
          level < 81
            ? "courtyard"
            : level < 88
              ? "dock"
              : level < 95
                ? "window"
                : level < 102
                  ? "track"
                  : "nest"
        ];
  const base = {
    id: "A" + level + "-Q3",
    level,
    kind,
    skill,
    chapter,
    version: 1,
    variant,
    stage: 3,
    parcel: true,
  };
  if (
    ["pattern", "order", "pair", "turn", "mirror", "pipe", "sort"].includes(
      skill,
    )
  ) {
    const mirror = skill === "mirror";
    const cycle = second.pattern
      ? second.pattern
          .slice(0, second.pattern.length / 2)
          .map((n) => (n + level) % 3)
      : mirror
        ? [v % 3, (v + 1) % 3, (v + 2) % 3]
        : [
            [0, 1],
            [1, 2, 1],
            [2, 0, 1],
            [2, 2, 0],
          ][v];
    // Occasionally stop partway into the next group. Extending a string
    // then requires a new start, even though the motif itself is familiar.
    const offset = second.pattern && variant % 2 ? 1 : 0;
    const tokens = Array.from(
      { length: cycle.length * 2 + offset },
      (_, i) => cycle[i % cycle.length],
    );
    const sequence = mirror
      ? cycle
      : skill === "order" || skill === "pair"
        ? cycle
        : tokens;
    const answer = mirror
      ? [...cycle].reverse()
      : cycle.slice(offset).concat(cycle.slice(0, offset));
    const repeat = sequence.length > cycle.length;
    return {
      ...base,
      type: "chain",
      ...(offset ? { period: cycle.length, version: 2 } : {}),
      sequence,
      answer,
      mirror,
      repeat,
      prompt: mirror
        ? "照镜子，把上面的花灯从右往左排在下面。"
        : repeat
          ? "看一看，接下来挂哪几盏灯？"
          : "照着上面的顺序，在下面挂一串一样的灯。",
      gesture: "从底下拿一盏灯，拖到空圈里。想换就拖回来。",
      hint: mirror
        ? "从上面最右边开始，往回看。"
        : repeat
          ? "先看这一组，再看看后面。"
          : "从最左边一盏开始看。",
      action: "把两头的拉环都往上提，挂起你做的花灯！",
      tag: mirror ? "镜像倒序" : repeat ? "接续规律" : "图案配对",
      legend: ["星灯", "菱形灯", "圆灯"],
    };
  }
  if (
    ["measure", "longer", "units", "cover", "spacing", "fit"].includes(skill)
  ) {
    const length = 4 + v,
      pieces = [2, 3, 3, 4][v];
    return {
      ...base,
      type: "bridge",
      length,
      pieces,
      blocks: [1, 2, 1, 3, 2, 1],
      answer: [length, pieces],
      tag: "长度与件数",
      prompt: "用跟星星一样多的木板，刚好把桥接满。",
      gesture: "木板拖到桥上去，拖下来可以重搭。",
      hint: "先数星星，再看看长板和短板各占几格。",
      action: "推着小车过桥，接到礼物再开回来！",
    };
  }
  const value = second.giftStart
    ? second.answer[0]
    : level >= 109
      ? second.answer
      : 2 + v;
  const even = 2 + (value % 2),
    small = 1 + (v % 2);
  let a = Math.max(2, Math.min(5, value)),
    b = small,
    total = Math.min(6, a + 1 + (v % 3)),
    left = a;
  let task = "match",
    prompt = "一颗星一份礼物。上面有几颗星，就给小兔几份。",
    hint = "给小兔的礼物，和星星一颗一颗配对。",
    tag = "一一对应";
  switch (skill) {
    case "add":
      task = "add";
      b = Math.min(small, left - 1);
      a = left - b;
      prompt = "两边的星星加起来有几颗？给小兔这么多份。";
      hint = "把两边的星星连起来数。";
      tag = "实物加法";
      break;
    case "sub":
      task = "sub";
      a = 4 + (v % 3);
      b = 1 + ((v * 2 + 1) % 3);
      total = a;
      left = a - b;
      prompt = "划掉的星星走了。给小兔留下来的这么多份。";
      hint = "只数没划掉的星星。";
      tag = "实物减法";
      break;
    case "fill":
    case "hidden":
    case "diff":
      task = skill;
      a = 4 + (v % 3);
      b = 1 + ((v + 1) % 3);
      total = a;
      left = a - b;
      prompt = {
        fill: "还差几颗才填满？把缺的这些给小兔。",
        hidden: "上面是全部。藏起来的有几颗？把这么多份给小兔。",
        diff: "上排多几颗？给小兔这么多份。",
      }[skill];
      tag = { fill: "填满空格", hidden: "找隐藏部分", diff: "相差几个" }[skill];
      hint = skill === "fill" ? "看看空圈有几个。" : "先把上下排配成对。";
      break;
    case "share":
    case "balance":
    case "halves":
      task = "share";
      total = second.giftStart
        ? [4, 6, 4, 6][
            (variant + second.kind * 2 + (second.kind > 1 ? 1 : 0)) % 4
          ]
        : even * 2;
      left = total / 2;
      prompt = "给小兔和小鸭分礼物，全部分完，两边一样多。";
      hint = "小兔一份，小鸭一份，交替试一试。";
      tag = "平均分";
      break;
    case "more":
    case "less":
      task = skill;
      total = small * 2 + 1;
      left = small + Number(skill === "more");
      prompt =
        skill === "more"
          ? "给小兔和小鸭分完礼物。小兔比小鸭多一份。"
          : "给小兔和小鸭分完礼物。小兔比小鸭少一份。";
      hint = "先一份一份配成对，再看多出来的一份给谁。";
      tag = skill === "more" ? "多一个" : "少一个";
      break;
    case "double":
      task = "double";
      a = small;
      left = 2 * a;
      total = left + 1;
      prompt = "每颗星给小兔两份。";
      hint = "每指一颗星，给小兔放两件。";
      tag = "一变二";
      break;
  }
  if (!["share", "more", "less"].includes(task)) prompt += "剩下的给小鸭。";
  const type = deliveryKind(level);
  return {
    ...base,
    type,
    task,
    a,
    b,
    total,
    answer: [left, total - left],
    tag,
    ...distributionLines(type, prompt, hint),
  };
}

export function parcelDraft(q) {
  return {
    phase: "math",
    questionId: q.id,
    variant: q.variant,
    hint: 0,
    attempts: 0,
    operations: 0,
    startOperations: 0,
    activeMs: 0,
    actions: 0,
    places: Array(q.type === "chain" ? q.answer.length : (q.total ?? 0)).fill(
      -1,
    ),
    bridge: [],
    sails: [0, 0],
    travel: 0,
    returning: false,
  };
}
export function parcelAnswer(q, d) {
  if (distribution(q))
    return [0, 1].map((i) => d.places.filter((p) => p === i).length);
  if (q.type === "bridge") return [lengthOf(q, d), d.bridge.length];
  return d.places;
}
export function parcelProgress(q, d) {
  if (d.phase === "math") {
    const key = JSON.stringify(parcelAnswer(q, d));
    if (key === d.lastSubmission) return false;
    d.lastSubmission = key;
    d.attempts++;
    if (key === JSON.stringify(q.answer)) d.phase = "action";
    return true;
  }
  if (d.phase === "action" && d.actions) {
    d.phase = "done";
    return true;
  }
  return false;
}
export const lengthOf = (q, d) => d.bridge.reduce((n, i) => n + q.blocks[i], 0);
export function lightPoint(q, i) {
  if (!q.repeat) return [500 + (i - (q.answer.length - 1) / 2) * 148, 243, 71];
  const count = q.sequence.length + q.answer.length;
  const step = Math.min(137, 832 / (count - 1));
  return [
    500 + (i + q.sequence.length - (count - 1) / 2) * step,
    167,
    step / 2,
  ];
}
export const boatX = (side) => 264 + 472 * side;
export function cargoPoint(q, d, i) {
  const slot = d.places[i];
  if (slot === -1) return [500 + (i - (q.total - 1) / 2) * 121, 202];
  const here = d.places.slice(0, i).filter((p) => p === slot).length;
  const n = d.places.filter((p) => p === slot).length;
  return [
    boatX(slot) +
      ((here % 3) - (Math.min(3, n - 3 * Math.floor(here / 3)) - 1) / 2) * 98,
    (n > 3 ? 306 : 341) + Math.floor(here / 3) * 73,
  ];
}
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
// The child's contact point can be 76 units away from the centre of a
// lantern. The tightest string has only 104 units between socket centres.
// Consider both positions and prefer the more centred contact, with a
// small tie-break towards the finger. Preview and release use this result.
function nearestSocket(q, finger, object) {
  let slot = -1,
    best = Infinity;
  for (let j = 0; j < q.answer.length; j++) {
    const [cx, cy, half] = lightPoint(q, j);
    for (const point of [finger, object]) {
      const distance = Math.abs(point.x - cx);
      if (distance > half || Math.abs(point.y - cy) > 77) continue;
      const score = distance + (point === finger ? 0 : 2);
      if (score < best) {
        best = score;
        slot = j;
      }
    }
  }
  return slot;
}
function cargoDestination(x, y, padding = 0) {
  const side = x < 500 ? 0 : 1;
  if (y >= 262 && y <= 454 && Math.abs(x - boatX(side)) <= 210 + padding)
    return side;
  if (y >= 140 && y < 248 && x >= 56 - padding && x <= 944 + padding) return -1;
}
export function openLamp(d) {
  const selected = d.selectedSocket;
  return Number.isInteger(selected) && d.places[selected] === -1
    ? selected
    : d.places.indexOf(-1);
}
export function parcelMove(q, old, g, p) {
  const d = {
    ...old,
    places: [...old.places],
    bridge: [...old.bridge],
    sails: [...old.sails],
  };
  const i = g.index,
    dx = p.x - g.start.x,
    dy = p.y - g.start.y;
  const x = clamp(g.ox + dx, 52, 948),
    y = clamp(g.oy + dy, 46, 434);
  const grip = { ...g, x, y };
  if (g.role === "newLight" && !g.moved && d.phase === "math") {
    const j = openLamp(d);
    if (j >= 0) d.places[j] = i;
  }
  if (distribution(q) && q.type !== "boats") {
    moveDelivery(q, old, d, g, p, grip);
    return { d, g: grip };
  }
  if (g.moved)
    switch (g.role) {
      case "cargo": {
        d.places[i] =
          cargoDestination(p.x, p.y) ??
          cargoDestination(x, y, 12) ??
          old.places[i];
        break;
      }
      case "newLight":
      case "light": {
        const index = nearestSocket(q, p, grip);
        grip.slot = index;
        const used = g.role === "light";
        grip.light = used ? old.places[i] : i;
        if (index >= 0) {
          const value = used ? old.places[i] : i;
          if (used) d.places[i] = old.places[index];
          d.places[index] = value;
        } else if (used && y >= 322) d.places[i] = -1;
        break;
      }
      case "board": {
        const inBridge = d.bridge.includes(i);
        if (inBridge && y > 328) d.bridge = d.bridge.filter((j) => j !== i);
        if (
          !inBridge &&
          Math.abs(y - 221) <= 93 &&
          Math.abs(x - 500) <= q.length * 44 + q.blocks[i] * 41 &&
          lengthOf(q, d) + q.blocks[i] <= q.length
        )
          d.bridge.push(i);
        break;
      }
      case "sail": {
        d.sails[i] = clamp(old.sails[i] - dy, 0, 240);
        if (d.sails[i] >= 195) d.sails[i] = 240;
        d.actions = Number(d.sails.every((v) => v === 240));
        break;
      }
      case "car": {
        d.travel = clamp(old.travel + dx, 0, 786);
        if (d.travel > 716) {
          d.travel = 786;
          d.returning = true;
        }
        if (d.returning && d.travel < 70) d.travel = 0;
        d.actions = Number(d.returning && !d.travel);
        break;
      }
    }
  return { d, g: grip };
}
export function parcelRelease(q, d, next, g) {
  if (!g.moved && !tapDelivery(g) && g.role !== "newLight") return false;
  if (
    d.phase === "math"
      ? JSON.stringify([d.places, d.bridge]) ===
        JSON.stringify([next.places, next.bridge])
      : d.travel === next.travel && d.sails.every((v, i) => v === next.sails[i])
  )
    return false;
  next.operations++;
  return true;
}
