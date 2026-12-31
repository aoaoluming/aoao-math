import { avatar, avatarColour, badgeText } from "./friend-avatar.js";
import { friendsArt, giftArt, ribbon, toBasket } from "./friend-art.js";
import { friendWords as w, giftGroups } from "./friend-lines.js";
import { flowers, houseCount, housePots, ripe } from "./seed-catalog.js";
import {
  carrotIcon,
  plantArt,
  flowerIcon,
  nextIcon,
  waterIcon,
} from "./nursery-art.js";
import { rewindCard } from "./visit-report.js";
import { dialog, roof } from "./nursery-view.js";

const badge = (name) =>
  `<span class="visit-who" role="img" aria-label="${name}">${avatar(name)}${badgeText(name) === name ? "" : `<b>${name}</b>`}</span>`;
const art = (p) =>
  `<span class="carry-art">${plantArt(p, { detail: true })}</span>`;
export const person = badge;
export function offerings(g) {
  const blooms = [];
  for (let house = 0; house < houseCount(g); house++)
    housePots(g, house).forEach((p, index) => {
      if (ripe(p)) blooms.push({ p, house, index });
    });
  return blooms;
}
function arrow(step, enabled) {
  const prev = step === -1;
  return `<button class="visit-arrow" data-visit="${prev ? "prev" : "next"}" aria-label="${prev ? "上一页" : "下一页"}" ${enabled ? "" : "disabled"}>${nextIcon}</button>`;
}
function pages(view, body, page, n) {
  return `<div class="visit-pages">${n > 1 ? arrow(-1, page > 0) : ""}<div class="${view}">${body}</div>${n > 1 ? arrow(1, page < n - 1) : ""}</div>`;
}
function panel(title, inner, line, style = "", icon = "") {
  return {
    html: dialog(title, inner, line, "visit-panel " + style, icon),
    line,
  };
}
export function notice(line, login = false) {
  return panel(
    login ? "好友花房" : "去朋友家玩",
    `<div class="friend-note">${friendsArt}
    ${login ? '<button data-visit="login">登录账号</button>' : line === w.offline ? '<button data-visit="friends">再试一次</button>' : ""}</div>`,
    line,
  );
}
export function friendList({ friends, reports }, page) {
  if (!friends.length) return notice(w.alone);
  const cards = friends
    .slice(page * 4, page * 4 + 4)
    .map(
      (f, i) => `
    <button class="friend-door" data-visit="door" data-friend="${page * 4 + i}" style="--friend:${avatarColour(f.name)}"
      aria-label="去${f.name}的花房${f.dry ? "，可以浇水" : ""}${f.ripe ? "，可以摘花" : ""}">
      ${avatar(f.name)}${badgeText(f.name) === f.name ? "" : `<b>${f.name}</b>`}
      <span class="door-sign">${f.dry ? waterIcon : ""}${f.ripe ? flowerIcon("sunflower") : ""}${!f.dry && !f.ripe ? giftArt : ""}</span>
    </button>`,
    )
    .join("");
  return panel(
    "去谁家玩？",
    pages("friend-line", cards, page, Math.ceil(friends.length / 4)) +
      (reports.length ? rewindCard(reports[0]) : ""),
    w.friends,
    "friend-list",
  );
}

export function parcelView(mode, me, host, items, page) {
  const give = mode === "give",
    person = give ? host : me;
  const pieces = items
    .slice(page * 4, page * 4 + 4)
    .map(
      ({ p, house }, i) => `
    <button data-carry="${mode}" data-visit="flower" data-item="${page * 4 + i}" aria-pressed="false"
      aria-label="${give ? "第" + (house + 1) + "间的" : ""}${flowers[p.seed].name}">
      ${art(p)}${give && items.length > 1 ? roof(house + 1) : ""}
    </button>`,
    )
    .join("");
  const n = items[0].p.seed;
  const title = give ? "送花给朋友" : flowers[n].name;
  const yieldCount = flowers[n].yieldCount;
  return panel(
    title,
    `<div class="parcel-pair ${give ? "give-pair" : "pick-pair"}">
    <div class="parcel-origin">${badge(give ? me : host)}
      ${pages("bouquets", pieces, page, Math.ceil(items.length / 4))}
    </div>
    <span class="gift-way">${nextIcon}</span>
    <div class="parcel-end">${badge(person)}
      <div class="parcel-destination"><div class="chosen-samples"></div>
      <button data-parcel data-visit="deliver" aria-label="${give ? "送给" + host : "摘到我的篮子，获得" + yieldCount + "根胡萝卜"}">
        ${give ? giftArt : toBasket}<b>${give ? "送给朋友" : "摘走 " + carrotIcon.repeat(yieldCount)}</b>
      </button></div>
    </div></div>`,
    give ? w.wrap : w.take,
    "parcel-panel",
  );
}

export function giftTab(gifts) {
  return `${giftArt}${giftGroups(gifts).length === 1 ? avatar(gifts[0].from) : ""}<b>${gifts.length}</b>`;
}
export function chosenSamples(items, chosen, offset) {
  const ids = [...chosen],
    n = ids.length;
  const visible =
    n <= 6 ? ids : Array.from({ length: 5 }, (_, i) => ids[(offset + i) % n]);
  return (
    visible
      .map(
        (i) =>
          `<button data-visit="remove-gift" data-remove="${i}" aria-label="拿回${flowers[items[i].p.seed].name}">${flowerIcon(items[i].p.seed)}<b>−</b></button>`,
      )
      .join("") +
    (n > 6
      ? `<button data-visit="more-selected" aria-label="看看另外${n - 5}朵花">+${n - 5}</button>`
      : "")
  );
}
export function sendersView(groups, page) {
  const cards = groups
    .slice(page * 4, page * 4 + 4)
    .map((group, i) => {
      const from = group[0].from;
      return `<button data-visit="group" data-group="${page * 4 + i}" class="friend-door" style="--friend:${avatarColour(from)}" aria-label="${from}送了${group.length}朵">
      ${avatar(from)}${badgeText(from) === from ? "" : `<b>${from}</b>`}
      <span class="door-sign">${giftArt} × ${group.length}</span></button>`;
    })
    .join("");
  return panel(
    "谁送的花？",
    pages("friend-line", cards, page, Math.ceil(groups.length / 4)),
    w.chooseBunch,
    "friend-list",
  );
}
export function bunchView(group, page, senders) {
  const from = group[0].from;
  const cards = group
    .slice(6 * page, 6 * page + 6)
    .map(
      ({ seed }, i) =>
        `<button data-visit="single" data-gift="${6 * page + i}" aria-label="看看${from}送的${flowers[seed].name}">
    ${flowerIcon(seed)}<b>${flowers[seed].name}</b></button>`,
    )
    .join("");
  const controls =
    senders.length > 1
      ? `<div class="bunch-tools">
    <button data-visit="senders" aria-label="换一位送花的朋友">${nextIcon}${senders.slice(0, 2).map(avatar).join("")}</button>
    </div>`
      : "";
  return panel(
    from + " 送你 " + group.length + " 朵花",
    `<div class="report-spread">${group.length > 6 ? arrow(-1, page > 0) : ""}
       <div class="basket-items bunch-items ${group.length <= 3 ? "one-row" : ""}">${cards}</div>
       ${group.length > 6 ? arrow(1, (page + 1) * 6 < group.length) : ""}</div>` +
      controls,
    w.chooseGift,
    "visit-report bouquet-gift",
    `<button data-visit="visitor-name" aria-label="听听${from}送了几朵花">${avatar(from)}</button>`,
  );
}
export function receiveTray(gifts, i) {
  const p = gifts[i];
  const content = `<div class="received-flower">
    ${badge(p.from)}
    <button data-carry="place" data-visit="received" aria-label="把${p.from}送的${flowers[p.seed].name}放进空花盆，还剩${gifts.length}朵">
      ${art({ ...p, water: flowers[p.seed].days, last: "" })}${ribbon}
    </button></div>`;
  return (
    pages("gift-page", content, i, gifts.length) +
    `<button data-visit="put-back" aria-label="放回礼盒里，这束还剩${gifts.length}朵"><svg viewBox="0 0 34 52" aria-hidden="true"><path d="M17 4V46M4 31L17 46L30 31" stroke="#287169" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${giftArt}<b class="left-in-box">${gifts.length}</b></button>`
  );
}
export function giveTray(me, host, bloom) {
  return `<button data-visit="give" aria-label="给${host}送花">
    ${avatar(me)}${bloom ? flowerIcon(bloom.p.seed) : ""}${nextIcon}${giftArt}${avatar(host)}
    <b>送花</b></button>`;
}
