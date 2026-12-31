import { avatar } from "./friend-avatar.js";
import { giftArt, toBasket, smallCan } from "./friend-art.js";
import { nurseryEntry } from "./seed-entry.js";
import { applyChanges, lastChange } from "./friend-changes.js";
import { friendWords as w, giftArrival, giftGroups } from "./friend-lines.js";
import { bindTap } from "./direct-drag.js";
import * as sound from "./audio.js";

// Only mounted at home. Mail can wait until after a question, a performance
// or a pet game. Add the card in place so an incoming gift won't reset play.
export function homeGifts(bar, state, { sync, open, save, canUpdate }) {
  let active = true,
    checking = false;
  function show(notice) {
    const gifts = state.pet.nursery?.gifts;
    const present = !!gifts?.length;
    if (!present && !notice)
      return bar.querySelector(".home-present")?.remove();
    const names = present
      ? giftGroups(gifts).map((group) => group[0].from)
      : [notice.name];
    const from = names.length === 1 ? names[0] : names.length + "位朋友";
    const card =
      bar.querySelector(".home-present") || document.createElement("button");
    const tag = present ? "gift-" + gifts.length : "visit-" + notice.seq;
    if (card.dataset.notice === tag) return;
    card.dataset.notice = tag;
    card.className = "home-present";
    card.setAttribute(
      "aria-label",
      present
        ? `${from}送来的花，点击打开，共${gifts.length}朵`
        : `${from}来过我家，看看好友`,
    );
    const icon = present
      ? giftArt
      : (notice.water ? smallCan : "") + (notice.picked ? toBasket : "");
    card.innerHTML = `${names.slice(0, 2).map(avatar).join("")}<span><b>${from}</b>${present ? "送你花啦" : "来过我家"}</span>${icon}${present ? `<i>${gifts.length}</i>` : ""}`;
    if (!card.isConnected) {
      bar.querySelector(".top-actions").before(card);
      bindTap(card, () => open(card.dataset.notice.startsWith("gift-")), {
        requireInside: true,
      });
    }
  }
  async function check() {
    if (!active || checking || document.hidden || !canUpdate()) return;
    checking = true;
    try {
      const result = await sync.friends({
        action: "inbox",
        after: lastChange(state, sync.user.id),
      });
      if (!active || !canUpdate() || document.hidden) return;
      if (!result.changes.length) return show(result.notice);
      const count = state.pet.nursery?.gifts?.length || 0;
      if (
        !applyChanges(state, result.id, result.changes) ||
        !(await save(true)) ||
        !active
      )
        return;
      const wallet = bar.querySelector(".balance");
      wallet.textContent = "🥕 " + state.balance;
      wallet.setAttribute("aria-label", "胡萝卜库存 " + state.balance);
      const door = bar.closest(".home").querySelector(".nursery-link");
      if (door) {
        const html = document.createElement("template");
        html.innerHTML = nurseryEntry(state.pet.nursery, state.pet.day);
        const fresh = html.content.firstElementChild;
        door.innerHTML = fresh.innerHTML;
        door.setAttribute("aria-label", fresh.getAttribute("aria-label"));
      }
      show(result.notice);
      const gifts = state.pet.nursery?.gifts;
      if (
        !count &&
        gifts?.length &&
        !document.querySelector("dialog,.overlay")
      ) {
        sound.say(w.arrived, {
          localText:
            giftGroups(gifts).length === 1 ? giftArrival(gifts[0].from) : "",
        });
      }
    } catch {
      /* Leave local play available when the account service is away. */
    } finally {
      checking = false;
    }
  }
  show();
  if (!sync.user) return () => {};
  check();
  const timer = setInterval(check, 8000);
  return () => {
    active = false;
    clearInterval(timer);
  };
}
