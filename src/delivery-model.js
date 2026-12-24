import { course } from "./course.js";

// Rotate the four ways of splitting the same set. Select only for a NEW
// problem. A restored third act reads its saved type even if the plan changes.
const modes = ["boats", "train", "dew", "post"];
export const distribution = (q) => q.parcel && modes.includes(q.type);
export function deliveryKind(level) {
  const { chapter, number } = course.get(level);
  return modes[(chapter + 2 + ((number - 1) % 5)) % modes.length];
}

const lines = {
  boats: [
    "礼物",
    "份",
    "拖到小兔或小鸭的船上，拖回来还能换。",
    "把两只船都往上推，送朋友们去月亮岛！",
  ],
  train: [
    "车厢",
    "节",
    "左右拉黄色圆环，给两边分车厢。拉车厢也行。",
    "拉着两个车头往外开，去找两边的小旗。",
  ],
  dew: [
    "露珠",
    "滴",
    "点花心送一滴，也能直接拖露珠。往上拖，送回云里。",
    "用手指抹开两边的雾，让花朵开起来！",
  ],
  post: [
    "信",
    "封",
    "把信往左或往右划，放进信箱。拖回上面还能换。",
    "沿着大轮子转一转，送信气球就能飞到星星那儿。",
  ],
};
export function distributionLines(type, prompt, hint) {
  const [thing, unit, gesture, action] = lines[type];
  const adapt = (s) => s.replaceAll("礼物", thing).replaceAll("份", unit);
  return { prompt: adapt(prompt), hint: adapt(hint), gesture, action };
}
const clamp = (v, l, r) => Math.min(r, Math.max(l, v));
export const trainPitch = (q) => Math.min(142, 664 / q.total);
export const railX = (q, n) => 500 + (n - q.total / 2) * trainPitch(q);
export const sideCount = (d, side) =>
  d.places.filter((place) => place === side).length;
export const receiverX = (side) => 261 + 478 * side;
export const engineStart = (d, side) =>
  500 + (side ? 1 : -1) * (48 + sideCount(d, side) * 58);
export const engineDistance = (d, side) =>
  422 - Math.abs(engineStart(d, side) - 500);
export const dropletX = (q, i) => 500 + (i - (q.total - 1) / 2) * 87;
export const letterX = (q, i) => 500 + (i - (q.total - 1) / 2) * 112;
export const fog = [
  [173, 221],
  [268, 144],
  [362, 233],
  [255, 307],
  [645, 218],
  [740, 144],
  [836, 230],
  [740, 304],
];
export const wheel = { x: 230, y: 256, radius: 139, finish: 505 };
function crosses(a, b, [x, y]) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const fraction = clamp(
    ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1),
    0,
    1,
  );
  return Math.hypot(a.x + fraction * dx - x, a.y + fraction * dy - y) <= 82;
}

function postDestination(d, g, p, ghost) {
  const original = d.places[g.index];
  const dx = p.x - g.start.x,
    dy = p.y - g.start.y;
  // Direct placement wins over flick direction, even from an edge grip.
  for (const pt of [p, ghost]) {
    const side = Number(pt.x >= 500);
    if (pt.y >= 262 && pt.y <= 470 && Math.abs(pt.x - receiverX(side)) <= 213)
      return side;
  }
  if (original !== -1) return p.y < 236 || ghost.y < 236 ? -1 : original;
  if (Math.abs(dx) >= 57 && Math.abs(dx) > 0.72 * Math.abs(dy))
    return Number(dx > 0);
  return -1;
}

// A gesture may carry transient progress across pointer moves. Never put
// that progress in the saved draft before release, including a fast sweep.
export function moveDelivery(q, old, d, g, p, grip) {
  const i = g.index;
  const dx = p.x - g.start.x,
    dy = p.y - g.start.y;
  if (d.phase === "math") {
    switch (g.role) {
      case "divider":
      case "wagon": {
        if (!g.moved || Math.abs(dx) < 9) return;
        const pos = g.role === "wagon" ? p.x : g.ox + dx;
        const left = clamp(
          Math.round((pos - railX(q, 0)) / trainPitch(q)),
          0,
          q.total,
        );
        d.places = d.places.map((_, j) => Number(j >= left));
        break;
      }
      case "pump":
      case "backDrop": {
        // A small wobble is a tap. Sliding off and back cannot dispense more.
        if (Math.abs(dx) > 43 || Math.abs(dy) > 43) g.leftButton = true;
        if (g.leftButton) return;
        const index =
          g.role === "pump" ? d.places.indexOf(-1) : d.places.lastIndexOf(i);
        if (index >= 0) d.places[index] = g.role === "pump" ? i : -1;
        break;
      }
      case "droplet":
        if (!g.moved) break;
        if (old.places[i] !== -1 && (p.y < 215 || dy < -69)) {
          d.places[i] = -1;
          break;
        }
        for (const pt of [p, grip]) {
          const side = Number(pt.x >= 500);
          if (
            pt.y >= 238 &&
            pt.y <= 468 &&
            Math.abs(pt.x - receiverX(side)) <= 219
          ) {
            d.places[i] = side;
            break;
          }
        }
        break;
      case "letter":
        if (g.moved) d.places[i] = postDestination(old, g, p, grip);
        break;
    }
    return;
  }
  if (d.phase !== "action" || d.actions || !g.moved) return;
  if (g.role === "engine") {
    const limit = engineDistance(d, i);
    if (old.sails[i] === limit) return;
    const moved = clamp(old.sails[i] + (i ? dx : -dx), 0, limit);
    d.sails[i] = moved > limit - 34 ? limit : moved;
    d.actions = Number(d.sails.every((n, j) => n === engineDistance(d, j)));
  } else if (g.role === "mist") {
    let mask = g.cleared ?? old.travel;
    const previous = g.last ?? g.start;
    fog.forEach((spot, j) => {
      if (crosses(previous, p, spot)) mask |= 1 << j;
    });
    g.last = p;
    d.travel = g.cleared = mask;
    d.actions = Number(mask === (1 << fog.length) - 1);
  } else if (g.role === "wheel") {
    const angle = (pt) => Math.atan2(pt.y - wheel.y, pt.x - wheel.x);
    const previous = g.last ?? g.start;
    const distance = (pt) => Math.hypot(pt.x - wheel.x, pt.y - wheel.y);
    const change = angle(p) - angle(previous);
    const turn =
      (Math.abs(Math.atan2(Math.sin(change), Math.cos(change))) * 180) /
      Math.PI;
    if (
      Math.min(distance(previous), distance(p)) > 42 &&
      turn < 110 &&
      turn > 1
    )
      g.progress = Math.min(wheel.finish, (g.progress ?? old.travel) + turn);
    g.last = p;
    d.travel = g.progress ?? old.travel;
    d.actions = Number(d.travel >= wheel.finish);
  }
}
export const tapDelivery = (g) => g.role === "pump" || g.role === "backDrop";
