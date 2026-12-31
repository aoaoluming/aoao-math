import { uid } from "./model.js";
import { flowers, nursery, housePots, ripe, thirsty } from "./seed-catalog.js";
import { applyChanges, lastChange, placeGift } from "./friend-changes.js";
import { avatar, avatarColour } from "./friend-avatar.js";
import { friendWords as w, giftGroups } from "./friend-lines.js";
import { nameOf } from "./nursery-lines.js";
import {
  giftSentence,
  bouquetLine,
  recordedCount,
  reportVoice,
} from "./flower-names.js";
import { surpriseView } from "./flower-surprise.js";
import { visitReport, basketView } from "./visit-report.js";
import { toBasket, smallCan } from "./friend-art.js";
import {
  flowerIcon,
  carrotIcon,
  waterIcon,
  heartPetal,
} from "./nursery-art.js";
import {
  offerings,
  chosenSamples,
  sendersView,
  bunchView,
  person,
  friendList,
  parcelView,
  notice,
  receiveTray,
  giftTab,
  giveTray,
} from "./nursery-visit-view.js";
import * as sound from "./audio.js";

// Only the local room can arrange, plant, shop or undo. A visit swaps the
// view of the racks, never the active account or the local save object.
export function flowerVisits(state, { sync, login, save }, ui) {
  const {
    room,
    get,
    slot,
    tool,
    showPanel,
    closePanel,
    clearGuide,
    guide,
    tell,
    react,
    scatter,
    happy,
    current,
    redraw,
    change,
    closed,
    ready,
  } = ui;
  const me = sync?.user;
  const button = (key) => get(`[data-visit="${key}"]`);
  const gifts = () => state.pet.nursery?.gifts || [];
  let fromName = null;
  const bundle = () => gifts().filter((f) => f.from === fromName);
  const senders = () => giftGroups(gifts()).map((group) => group[0].from);
  const tray = get(".visit-tools");
  const title = get(".visit-title");
  let host = null,
    garden = null,
    homeHouse = 0,
    receiving = false,
    giftIndex = 0;
  let busy = false,
    polling = false,
    people = null,
    friendPage = 0,
    latest = null;
  function markDoor(item) {
    latest = item;
    const door = button("friends");
    door.querySelector("i")?.remove();
    if (item && !host)
      door.insertAdjacentHTML(
        "beforeend",
        `<i>${item.water ? smallCan : ""}${item.picked ? toBasket : ""}</i>`,
      );
    door.setAttribute(
      "aria-label",
      item && !host ? item.name + " 来过我家，看看好友" : "好友花房",
    );
  }
  function paint() {
    const visiting = !!host,
      { house, pots } = current();
    room.classList.toggle("visiting", visiting);
    room.classList.toggle("receiving", receiving);
    room.classList.toggle("with-friends", !!sync?.available);
    button("friends").hidden = !sync?.available;
    markDoor(latest);
    const gift = button("gifts");
    gift.hidden = visiting || receiving || !gifts().length;
    if (!gift.hidden) {
      const stamp = gifts().length + ":" + gifts()[0].id;
      if (gift.dataset.box !== stamp) {
        gift.dataset.box = stamp;
        gift.innerHTML = giftTab(gifts());
      }
      gift.setAttribute(
        "aria-label",
        `${giftGroups(gifts()).length === 1 ? gifts()[0].from : "朋友们"}送你花啦，礼盒里有${gifts().length}朵花`,
      );
    }
    for (const el of room.querySelectorAll("[data-slot]")) {
      el.toggleAttribute("data-fixed", visiting || receiving);
      if (visiting && !pots[+el.dataset.slot])
        el.setAttribute(
          "aria-label",
          pots[+el.dataset.slot] === false ? "空木座" : "空花盆",
        );
    }
    get(".house-tray").setAttribute(
      "aria-label",
      visiting ? host.name + "的花房" : "我的花房",
    );
    get(".nursery-wallet .friend-avatar")?.remove();
    if (visiting) {
      room.style.setProperty("--friend", avatarColour(host.name));
      title.innerHTML = person(host.name) + "的花房";
      get(".nursery-wallet").insertAdjacentHTML("afterbegin", avatar(me.name));
      tray.innerHTML = giveTray(
        me.name,
        host.name,
        offerings(nursery(state))[0],
      );
      const dry = pots.some((p) => thirsty(p, garden.day));
      tool("water").querySelector("span").textContent = dry
        ? "帮忙浇水"
        : "浇好啦";
      tool("water").setAttribute(
        "aria-label",
        `给${host.name}的第${house + 1}间花房浇水`,
      );
    } else {
      title.replaceChildren();
      room.style.removeProperty("--friend");
      if (receiving) {
        room.classList.add("can-plant");
        tray.innerHTML = receiveTray(bundle(), giftIndex);
      } else tray.replaceChildren();
    }
  }
  function hint() {
    const { pots } = current();
    if (receiving) {
      // The hand starts at the parcel and points to the closest empty
      // pot. All other empty pots, including in other rooms, stay playable.
      const b = button("received");
      const from = b.getBoundingClientRect();
      let best = Infinity,
        target;
      pots.forEach((p, i) => {
        if (p !== null) return;
        const r = slot(i).getBoundingClientRect();
        const dist = Math.hypot(
          r.x + r.width / 2 - from.x - from.width / 2,
          r.y + r.height / 2 - from.y - from.height / 2,
        );
        if (dist < best) {
          best = dist;
          target = slot(i);
        }
      });
      if (target) return [w.place + w.tapPot, b, target];
      const g = nursery(state);
      const next = [g.pots, ...(g.extraRooms || [])].findIndex((r) =>
        r.includes(null),
      );
      return next < 0
        ? [w.full, button("put-back")]
        : [w.another, get(`[data-house="${next + 1}"]`)];
    }
    if (host) {
      const i = pots.findIndex((p) => thirsty(p, garden.day));
      if (i >= 0) return [w.visit, slot(i)];
      const mature = pots.findIndex(ripe);
      if (mature >= 0) return [w.look, slot(mature)];
      const other = get('.house-tray [aria-pressed=false]:not([data-dry="0"])');
      if (other) return [w.water, other];
      return [w.offer, button("give")];
    }
    if (gifts().length) return [w.arrived, button("gifts")];
    if (latest) return [w.log, button("friends")];
  }

  async function receive(changes) {
    if (!changes.length || closed()) return false;
    if (!applyChanges(state, me.id, changes)) return false;
    return await save(true);
  }
  // The open nursery also notices gifts sent from the other side of the
  // table. Never replace an object while the child holds it or has it open.
  async function poll() {
    if (
      !me ||
      polling ||
      !ready() ||
      current().modal ||
      current().held ||
      receiving
    )
      return;
    polling = true;
    const previous = garden;
    try {
      const answer = await sync.friends({
        action: host ? "garden.view" : "inbox",
        target: host?.id,
        after: lastChange(state, me.id),
      });
      if (
        !ready() ||
        current().held ||
        current().modal ||
        receiving ||
        garden !== previous
      )
        return;
      if (answer.notice?.seq !== latest?.seq) markDoor(answer.notice);
      const updated =
        host && JSON.stringify(answer.garden) !== JSON.stringify(previous);
      if (!answer.changes.length && !updated) return;
      busy = true;
      try {
        const before = gifts().length;
        const changed = await receive(answer.changes);
        if ((changed || updated) && !closed()) {
          if (updated) garden = answer.garden;
          redraw(
            garden && !housePots(garden, current().house) ? 0 : current().house,
          );
          if (!host && !before && gifts().length) tell(w.arrived);
        }
      } finally {
        busy = false;
        guide(600);
      }
    } catch {
      /* Keep normal offline planting and the child's current hand. */
    } finally {
      polling = false;
    }
  }
  async function request(action, data = {}, write = false) {
    clearGuide();
    busy = true;
    room.setAttribute("aria-busy", "true");
    try {
      const result = await sync.friends({
        action,
        ...data,
        after: lastChange(state, me.id),
        ...(write ? { op: uid() } : {}),
      });
      if (closed()) return;
      const changed = await receive(result.changes);
      if (closed()) return;
      markDoor(result.notice);
      if (result.friend) {
        if (!host) homeHouse = current().house;
        const house = host?.id === result.friend.id ? current().house : 0;
        host = result.friend;
        garden = result.garden;
        redraw(housePots(garden, house) ? house : 0);
      } else if (changed) redraw();
      return result;
    } catch (e) {
      if (closed()) return;
      if (e.status === 409 && host && write) {
        // Drop the stale confirmation. Never retry it on the replacement pot.
        busy = false;
        if (await request("garden.view", { target: host.id }))
          tell(w.stale, true);
      } else if (e.status === 404 && host) {
        back();
        tell(w.stale, true);
      } else
        showPanel(
          notice(e.status === 401 ? w.guest : w.offline, e.status === 401),
          { type: "visit" },
        );
    } finally {
      busy = false;
      room.removeAttribute("aria-busy");
      if (!closed()) guide(650);
    }
  }
  function list() {
    showPanel(friendList(people, friendPage), {
      type: "visit",
      page: "friends",
    });
    current().modal.target = button("door");
  }
  function report(index) {
    const each = people.reports[index];
    if (!each) return list();
    const info = visitReport(people.reports, index);
    showPanel(info, {
      type: "visit",
      page: "report",
      index,
      localText: info.localText,
      recording: info.recording,
    });
    if (!each.unread || document.hidden) return;
    // The visit, not the flower, is marked as seen. A concurrent arrival
    // gets a larger seq and will still be on the door next time.
    each.unread = false;
    const before = latest;
    sync
      .friends({
        action: "seen",
        after: lastChange(state, me.id),
        target: each.id,
        through: each.through,
      })
      .then((answer) => {
        if (!closed() && latest === before) markDoor(answer.notice);
      })
      .catch(() => {
        each.unread = true;
      });
  }
  function basket(index, sheet) {
    const info = basketView(people.reports[index], sheet);
    showPanel(info, {
      type: "visit",
      page: "basket",
      index,
      sheet,
      localText: info.localText,
      recording: info.recording,
    });
  }
  async function friends() {
    if (!me) return showPanel(notice(w.guest, true), { type: "visit" });
    const result = await request("list");
    if (!result) return;
    people = result;
    friendPage = 0;
    if (!host && people.reports[0]?.unread) return report(0);
    list();
  }
  function back() {
    host = garden = null;
    receiving = false;
    redraw(homeHouse);
    tell(w.home, true);
  }
  function parcel(mode, items, page = 0, chosen = new Set()) {
    if (!items.length) return tell(w.none, true);
    const info = parcelView(mode, me.name, host.name, items, page);
    if (mode === "pick") info.line += w.onlyLook;
    else if (items.length > 1)
      info.line = chosen.size ? w.sendMany : w.wrap + w.sendMany;
    showPanel(info, {
      type: "visit",
      page: "parcel",
      items,
      mode,
      chosen,
      sheet: page,
    });
    const m = current().modal;
    m.target = button("flower");
    m.to = button("deliver");
    if (mode === "pick") guide(5600);
    if (chosen.size) markChosen(m);
  }
  function markChosen(m) {
    const count = m.chosen.size;
    for (const el of room.querySelectorAll("[data-item]"))
      el.setAttribute("aria-pressed", String(m.chosen.has(+el.dataset.item)));
    const dest = button("deliver");
    m.target = count ? dest : button("flower");
    dest.classList.toggle("parcel-selected", !!count);
    m.to = count ? null : dest;
    if (m.mode === "give") {
      const samples = get(".chosen-samples");
      samples.classList.toggle("many", count > 3);
      samples.innerHTML = chosenSamples(m.items, m.chosen, m.offset ?? 0);
      const pages = get(".parcel-origin");
      for (const step of ["prev", "next"]) {
        const arrow = pages.querySelector(`[data-visit="${step}"]`);
        arrow?.classList.toggle(
          "holds-flower",
          [...m.chosen].some((i) =>
            step === "prev" ? i < m.sheet * 4 : i >= (m.sheet + 1) * 4,
          ),
        );
      }
      dest.querySelector("b").textContent = count
        ? "送出 " + count + " 朵"
        : "送给朋友";
      dest.setAttribute("aria-label", `送给${host.name}${count}朵花`);
      m.line = count ? (m.items.length > 1 ? w.sendMany : w.send) : w.wrap;
    } else m.line = count ? w.basket : w.take;
    get(".grow-instruction").textContent = m.line;
  }
  function select(index, addOnly = false) {
    const m = current().modal;
    const remove = m.chosen.has(index) && !addOnly;
    if (remove) m.chosen.delete(index);
    else m.chosen.add(index);
    m.offset = Math.max(0, m.chosen.size - 5);
    markChosen(m);
    sound.effect(remove ? "return" : "pickup");
    tell(m.line);
  }
  async function deliver(dragged) {
    const { items, mode, chosen } = current().modal;
    if (
      dragged !== undefined &&
      chosen.size &&
      !(chosen.size === 1 && chosen.has(dragged))
    )
      return select(dragged, true);
    const selected = dragged === undefined ? [...chosen] : [dragged];
    if (!selected.length) return tell(null, true);
    const { p, house, index } = items[selected[0]];
    const order =
      selected.length > 1
        ? { plants: selected.map((i) => items[i].p.id) }
        : { house, index, plant: p.id };
    if (!(await request("garden." + mode, { target: host.id, ...order }, true)))
      return;
    happy();
    sound.effect("sparkle");
    if (mode === "give") {
      const dest = get(".visit-title");
      react(button("give"), "delivered");
      for (const [i, id] of selected.slice(0, 3).entries())
        scatter(flowerIcon(items[id].p.seed), button("give"), {
          count: 1,
          size: 68 - i * 10,
          to: dest,
        });
      tell(w.sent, true);
    } else {
      const wallet = get(".nursery-wallet");
      scatter(carrotIcon, slot(index), {
        count: flowers[p.seed].yieldCount,
        size: 48,
        to: wallet,
      });
      react(wallet, "received");
      tell(w.picked, true);
    }
  }
  async function water(index) {
    const { pots, house } = current();
    const wet = pots.flatMap((p, i) =>
      (index === "all" || i === index) && thirsty(p, garden.day) ? [i] : [],
    );
    if (!wet.length) return tell(w.rested);
    if (
      !(await request(
        "garden.water",
        { target: host.id, index, house, plant: pots[index]?.id },
        true,
      ))
    )
      return;
    sound.effect("water");
    for (const i of wet) {
      react(slot(i), "just-grown");
      scatter(waterIcon, slot(i), {
        rain: true,
        count: wet.length > 10 ? 2 : 4,
        size: 24,
      });
    }
    happy();
    tell(w.watered, true);
  }
  async function place(index) {
    const { pots, house } = current();
    if (index === null || pots[index] !== null) {
      if (index !== null) react(slot(index), "bounce");
      sound.effect("return");
      return tell(null, true);
    }
    const { id, seed } = bundle()[giftIndex];
    receiving = false;
    if (
      !(await change("place-gift", () => placeGift(state, id, house, index), {
        index,
        seed,
      }))
    )
      return;
    const remaining = bundle().length;
    if (remaining && emptyRoom() >= 0) {
      giftIndex = Math.min(giftIndex, remaining - 1);
      receiving = true;
      redraw();
    }
    react(slot(index), "just-planted");
    scatter(heartPetal, slot(index), { count: 4, size: 30 });
    happy();
    sound.effect("sparkle");
    tell(
      w.placed +
        (gifts().length === 1 ? w.oneLeft : gifts().length ? w.moreGifts : ""),
    );
    guide(5400);
  }
  function showGift(i) {
    receiving = true;
    giftIndex = i;
    redraw();
    tell(null, true);
  }
  function emptyRoom() {
    const g = nursery(state);
    if (current().pots.includes(null)) return current().house;
    return [g.pots, ...(g.extraRooms || [])].findIndex((r) => r.includes(null));
  }
  function inbox(sheet = 0) {
    const groups = giftGroups(gifts());
    if (!groups.length) return;
    if (groups.length === 1) return showGroup(0);
    showPanel(sendersView(groups, sheet), {
      type: "visit",
      page: "senders",
      sheet,
    });
    current().modal.target = button("group");
  }
  function showGroup(i) {
    const all = giftGroups(gifts())[i];
    if (!all) return;
    fromName = all[0].from;
    if (all.length === 1) return unwrap(0);
    bunch(0, true);
  }
  function bunch(sheet, announce = false) {
    const all = bundle();
    const info = bunchView(all, sheet, senders());
    const n = all.length;
    const line = n === 2 ? w.two : n === 3 ? w.three : w.many;
    const speech = {
      localText: bouquetLine(fromName, n),
      recording: bouquetLine(fromName, recordedCount(n)),
    };
    showPanel(
      info,
      { type: "visit", page: "bunch", sheet, ...(announce ? speech : {}) },
      announce ? line : info.line,
    );
    const m = current().modal;
    Object.assign(m, speech, { target: button("single"), line });
    guide(2000);
  }
  function unwrap(i = 0) {
    const all = bundle();
    if (!all[i]) return;
    giftIndex = i;
    const full = emptyRoom() < 0;
    const info = surpriseView(all, i, full, senders());
    const speech = w.surprise + nameOf[all[i].seed] + (full ? w.full : "");
    const localText =
      giftSentence(all[i].from, all[i].seed) + (full ? w.full : "");
    sound.effect("sparkle");
    showPanel(
      info,
      {
        type: "visit",
        page: "unbox",
        sender: all[i].from,
        seed: all[i].seed,
        localText,
      },
      speech,
    );
    const m = current().modal;
    m.target = button("take-out");
    m.line = speech;
    guide(2600);
  }
  function putBack() {
    const seed = bundle()[giftIndex].seed;
    receiving = false;
    redraw();
    scatter(flowerIcon(seed), get(".seed-tray"), {
      to: button("gifts"),
      count: 1,
      size: 59,
    });
    tell(w.putBack, true);
  }
  function drop(b, target) {
    if (b.dataset.carry === "place") return place(target);
    if (target === true) return deliver(+b.dataset.item);
    sound.effect("return");
    react(b, "bounce");
    guide(750);
  }
  async function tap(b) {
    const key = b.dataset.visit;
    const { modal, house, pots } = current();
    if (key === "login") {
      closePanel();
      sound.stopSpeech();
      return login();
    }
    if (key === "friends") return friends();
    if (key === "list") return list();
    if (key === "history") {
      // Older batches belong only in manual replay. Leave the new-arrival
      // page and its narration focused on visits the child hasn't opened.
      if (people.history?.length) {
        people.reports.push(...people.history);
        people.reports.sort((a, b) => b.through - a.through);
        delete people.history;
      }
      return report(0);
    }
    if (key === "visitor-name") return tell(null, true);
    if (key === "visitor") return report(+b.dataset.page);
    if (key === "report-back") return report(modal.index);
    if (key === "kinds") return basket(modal.index, 0);
    if (key === "identify") {
      const seed = b.dataset.kindName;
      const r = people.reports[modal.index];
      react(b, "bounce");
      return sound.say(
        nameOf[seed],
        reportVoice({
          ...r,
          water: 0,
          picked: r.flowers[seed],
          flowers: { [seed]: r.flowers[seed] },
        }),
      );
    }
    if (key === "pour-again" || key === "pick-again") {
      const pour = key === "pour-again";
      b.classList.add("replaying");
      // Finished CSS animations may no longer be in getAnimations().
      // Recreate just this illustration, leaving the other picture still.
      const scene = (pour ? b : b.closest(".report-harvest")).querySelector(
        ".visit-picture",
      );
      scene.parentElement.classList.add("replaying");
      scene.replaceWith(scene.cloneNode(true));
      sound.effect(pour ? "water" : "pickup");
      return guide();
    }
    if (key === "door") {
      const who = people.friends[+b.dataset.friend];
      if (await request("garden.view", { target: who.id })) tell(null, true);
      return;
    }
    if (key === "prev" || key === "next") {
      const step = key === "prev" ? -1 : 1;
      if (receiving) return showGift(giftIndex + step);
      if (modal.page === "senders") return inbox(modal.sheet + step);
      if (modal.page === "bunch") return bunch(modal.sheet + step);
      if (modal.page === "unbox") return unwrap(giftIndex + step);
      if (modal.page === "report") return report(modal.index + step);
      if (modal.page === "basket")
        return basket(modal.index, modal.sheet + step);
      if (modal.page === "friends") {
        friendPage += step;
        return list();
      }
      return parcel(modal.mode, modal.items, modal.sheet + step, modal.chosen);
    }
    if (key === "gifts" || key === "senders") return inbox();
    if (key === "group") return showGroup(+b.dataset.group);
    if (key === "single") return unwrap(+b.dataset.gift);
    if (key === "to-bunch")
      return bundle().length > 1 ? bunch(Math.floor(giftIndex / 6)) : inbox();
    if (key === "replay") return unwrap(giftIndex);
    if (key === "sender") {
      react(b, "bounce");
      return tell(w.ribbon + nameOf[bundle()[giftIndex].seed], true);
    }
    if (key === "take-out") {
      const next = emptyRoom();
      if (next < 0) return putBack();
      receiving = true;
      redraw(next);
      return tell(null, true);
    }
    if (key === "received") return tell(null, true);
    if (key === "put-back") return putBack();
    if (key === "give") return parcel("give", offerings(nursery(state)));
    if (key === "flower") return select(+b.dataset.item);
    if (key === "remove-gift") return select(+b.dataset.remove);
    if (key === "more-selected") {
      modal.offset = ((modal.offset ?? 0) + 5) % modal.chosen.size;
      return markChosen(modal);
    }
    if (key === "deliver") return deliver();
    if (b.dataset.grow === "home" && host) return back();
    if (b.dataset.grow === "water") return water("all");
    const index = Number(b.dataset.slot);
    if (receiving) return place(index);
    const p = pots[index];
    if (!p) {
      react(b, "bounce");
      return tell(null, true);
    }
    if (thirsty(p, garden.day)) return water(index);
    if (ripe(p)) return parcel("pick", [{ house, index, p }]);
    react(b, "bounce");
    tell(w.rested);
  }
  return {
    paint,
    hint,
    tap,
    drop,
    poll,
    inbox,
    friends,
    get garden() {
      return garden;
    },
    get busy() {
      return busy;
    },
    get receiving() {
      return receiving;
    },
  };
}
