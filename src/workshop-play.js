import {
  doughX,
  parking,
  places,
  pump,
  rail,
  toolStart,
} from "./workshop-art.js";

const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const slotFor = (side) => (side ? "right" : "left");
const room = (y) =>
  y <= rail.top + 25 ? "left" : y >= rail.bottom - 25 ? "right" : null;
const hasSpace = (draft, place) =>
  draft.items.filter((item) => item === place).length < 3;

function dropTarget(q, draft, id, point) {
  const from = draft.items[id];
  const to = places(q, draft).find(
    ({ name, x, y, w, h }) =>
      from !== name &&
      point.x >= x - 9 &&
      point.x <= x + w + 9 &&
      point.y >= y - 11 &&
      point.y <= y + h + 11,
  )?.name;
  if (!to) return null;
  if (q.type === "delivery") {
    if (to === "cart")
      return hasSpace(draft, "cart") &&
        (from === "stock" || parking(q, draft.truckX) === from)
        ? to
        : null;
    return from === "cart" && to === "stock" ? to : null;
  }
  if (q.type === "lift") {
    const floor = room(draft.liftY);
    if (to === "platform")
      return floor === from && hasSpace(draft, to) ? to : null;
    return from === "platform" && to === floor ? to : null;
  }
  if (["chute", "channel"].includes(q.type) && from === "stock") return null;
  return to;
}

export function beginWorkshop(q, event, point, target) {
  const role = target?.dataset.workshop;
  if (!role) return null;
  const held = {
    id: event.pointerId,
    role,
    index: Number(target.dataset.index),
    start: point,
    point,
    moved: false,
    temp: {},
  };
  if (q.type === "roller" && role === "roller") held.stamped = new Set();
  return held;
}

export function moveWorkshop(q, draft, held, p) {
  const previous = held.point;
  held.point = p;
  held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 11;
  if (!held.moved) return;
  switch (held.role) {
    case "item":
      held.target = dropTarget(q, draft, held.index, p);
      break;
    case "valve": {
      const anchor = toolStart(q, draft)[0];
      const offset = p.x - held.start.x;
      if (Math.abs(offset) > 14) held.temp.side = Number(p.x >= anchor);
      break;
    }
    case "truck":
      held.temp.truckX = clamp(draft.truckX + p.x - held.start.x, 330, 790);
      break;
    case "lift":
      held.temp.liftY = clamp(
        draft.liftY + p.y - held.start.y,
        rail.top,
        rail.bottom,
      );
      break;
    case "roller":
      if (Math.min(previous.y, p.y) > 309 || Math.max(previous.y, p.y) < 183)
        return;
      draft.items.forEach((place, i) => {
        const x = doughX(i);
        if (
          place === "raw" &&
          Math.min(previous.x, p.x) - 32 <= x &&
          x <= Math.max(previous.x, p.x) + 32
        )
          held.stamped.add(i);
      });
      break;
  }
}

const action = (name, effect, index, x, y, arc = 0) => ({
  name,
  effect,
  motion:
    index === undefined
      ? null
      : {
          index,
          name,
          x,
          y,
          arc,
          start: performance.now(),
          duration: 450,
        },
});

function ship(draft, id, to, name, effect, x, y, arc) {
  if (id < 0 || !to) return null;
  draft.items[id] = to;
  return action(name, effect, id, x, y, arc);
}

export function releaseWorkshop(q, draft, held, p) {
  if (held.moved) moveWorkshop(q, draft, held, p);
  const { role } = held;
  if (role === "item") {
    if (!held.moved || !held.target) return null;
    draft.items[held.index] = held.target;
    return action(
      q.type + "_transfer",
      held.target === "stock" ? "return" : "place",
    );
  }
  if (role === "valve") {
    const next = held.temp.side ?? (held.moved ? draft.side : 1 - draft.side);
    const changed = next !== draft.side;
    draft.side = next;
    if (q.type === "chute")
      return (
        ship(
          draft,
          draft.items.indexOf("stock"),
          slotFor(next),
          "chute_roll",
          "roll",
          397,
          146,
          8,
        ) || (changed ? action("chute_turn", "roll") : null)
      );
    return changed ? action("channel_turn", "slide") : null;
  }
  if (role === "pump" && !held.moved)
    return ship(
      draft,
      draft.items.indexOf("stock"),
      slotFor(draft.side),
      "channel_pour",
      "water",
      pump.x,
      pump.y + 17,
      5,
    );
  if (
    role === "truck" &&
    held.temp.truckX !== undefined &&
    Math.abs(held.temp.truckX - draft.truckX) > 2
  ) {
    draft.truckX = held.temp.truckX;
    return action("delivery_drive", "roll");
  }
  if (role === "tip" && (!held.moved || held.start.y - p.y > 33))
    return ship(
      draft,
      draft.items.indexOf("cart"),
      parking(q, draft.truckX),
      "delivery_unload",
      "unload",
      draft.truckX - 30,
      420,
      73,
    );
  if (role === "roller" && held.stamped.size) {
    for (const i of held.stamped) draft.items[i] = "ready";
    return action("roller_stamp", "press");
  }
  if (
    role === "lift" &&
    held.temp.liftY !== undefined &&
    Math.abs(held.temp.liftY - draft.liftY) > 2
  ) {
    const floor = room(held.temp.liftY);
    draft.liftY =
      floor === "left"
        ? rail.top
        : floor === "right"
          ? rail.bottom
          : held.temp.liftY;
    return action("lift_travel", "slide");
  }
  return null;
}
