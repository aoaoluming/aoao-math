// A gift has one owner: tray (-1), left rabbit (0), or right rabbit (1).
// Drawing, grabbing, preview and release all use the same centres and regions.
export const sharingStory = {
  free: "拖一份礼物给小兔，再换一边试试。",
  subtitle: "给两只小兔分礼物",
  hint: "一边一份，轮流分一分。",
  gesture: "把礼物拖进盘子里。想换就拖回来。",
  action: "拖着月团团，带上礼物去找月亮！",
  prompt: "把礼物分给两只小兔，每只一样多。",
};
export function shareQuestion(level, kind, variant) {
  const v = (kind + variant) % 4;
  const a = [4, 6, 8, 6][v];
  // Each game poses a different starting situation. None is already solved.
  const giftStart = Array(a).fill(-1);
  if (kind === 1) giftStart.splice(0, 2, 0, 1);
  if (kind === 2) giftStart[0] = variant % 2;
  if (kind === 3) giftStart.splice(0, 2, variant % 2, variant % 2);
  return {
    id: "A" + level + "-Q1",
    version: 4,
    level,
    kind,
    rule: 7,
    variant,
    v,
    a,
    b: 0,
    giftStart,
    answer: [a / 2, a / 2],
    prompt: sharingStory.prompt,
    gesture: sharingStory.gesture,
    tag: "平均分",
  };
}
export const counts = (slots) =>
  [0, 1].map((side) => slots.filter((n) => n === side).length);
export function giftPoint(slots, i) {
  const side = slots[i];
  const rank = slots.slice(0, i).filter((v) => v === side).length;
  const n = slots.filter((v) => v === side).length;
  if (side === -1) return [500 + (rank - (n - 1) / 2) * 106, 73];
  const cols = Math.min(4, n - 4 * Math.floor(rank / 4));
  return [
    257 + side * 486 + ((rank % 4) - (cols - 1) / 2) * 99,
    n > 4 ? 289 + Math.floor(rank / 4) * 98 : 340,
  ];
}
export function giftDestination(x, y, slack = 0) {
  if (y >= 9 - slack && y <= 137 + slack && x >= 44 - slack && x <= 956 + slack)
    return -1;
  if (y < 183 - slack || y > 464 + slack || Math.abs(x - 500) < 11) return;
  if (x >= 27 - slack && x <= 973 + slack) return x < 500 ? 0 : 1;
}
export function moveGift(old, gesture, p, transfer = false) {
  const d = { ...old },
    g = { ...gesture, dest: undefined };
  const i = g.role === "dish" ? old.split.indexOf(-1) : g.index;
  if (i < 0 || i >= old.split.length) return { d, g };
  if (g.role === "dish" && !g.moved) g.dest = g.index;
  else if (g.role === "gift" && g.moved) {
    const x = g.ox + p.x - g.start.x,
      y = g.oy + p.y - g.start.y;
    const overDish = (x, y, pad = 0) => {
      if (
        transfer &&
        y >= 52 - pad &&
        y < 183 &&
        Math.abs(x - (x < 500 ? 257 : 743)) <= 112 + pad
      )
        return Number(x >= 500);
      const to = giftDestination(x, y, pad);
      return transfer && to === -1 ? undefined : to;
    };
    g.dest = overDish(p.x, p.y) ?? overDish(x, y, 15);
    g.x = Math.max(42, Math.min(958, x));
    g.y = Math.max(69, Math.min(434, y));
  }
  if (g.dest != null && g.dest !== old.split[i]) {
    d.split = old.split.slice();
    d.split[i] = g.dest;
  }
  return { d, g };
}
