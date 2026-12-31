import { dayKey } from "./model.js";
import {
  flowers,
  fruitSeeds,
  wishSeeds,
  rackSize,
  houseCount,
  housePots,
  maxHouses,
  ripe,
  thirsty,
  dropPolicy,
} from "./seed-catalog.js";
import {
  nursery,
  quotePot,
  quoteHouse,
  buyHouse,
  sow,
  waterPlants,
  takeBackSeed,
  arrange,
  buyPot,
  harvest,
} from "./nursery-model.js";
import {
  nurseryView,
  placeView,
  bagKeys,
  bagView,
  albumPage,
  specimenView,
  potOffer,
  houseTabs,
  houseOffer,
  roof,
  numberPage,
  albumCount,
  seedPages,
} from "./nursery-view.js";
import { gardenTouches } from "./nursery-touch.js";
import {
  habitat,
  carrotIcon,
  waterIcon,
  flowerIcon,
  parachute,
  heartPetal,
  visitor,
} from "./nursery-art.js";
import { words, nameOf } from "./nursery-lines.js";
import { playWish } from "./nursery-wish-play.js";
import { playPond } from "./nursery-fireflies.js";
import { gestureHand, actionArt } from "./interaction-art.js";
import { purchaseGate } from "./companion-purchase.js";
import * as sound from "./audio.js";
import { flowerVisits } from "./nursery-visits.js";
import { friendWords, giftArrival, giftGroups } from "./friend-lines.js";
import { giftSentence } from "./flower-names.js";
import { person } from "./nursery-visit-view.js";
import { ribbon } from "./friend-art.js";
import { avatar } from "./friend-avatar.js";

export const nurseryRoom = (dress) => ({
  view: nurseryView,
  mount: (root, state, options) => mount(root, state, options, dress),
});

function mount(root, state, options, dress) {
  const room = root.querySelector(".nursery");
  const get = (s) => room.querySelector(s);
  const tool = (part) => get(`[data-grow="${part}"]`);
  const slot = (i) => get(`[data-slot="${i}"]`);
  const base = get(".nursery-base"),
    line = get(".nursery-line"),
    hand = get(".grow-demo");
  const wallet = get(".nursery-wallet"),
    effects = get(".greenhouse-effects"),
    bunny = get(".nursery-bunny");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  dress(bunny.querySelector("svg"), state.pet);
  let g = nursery(state),
    today = dayKey(),
    selected = null,
    page = 0,
    sheet = 0;
  // Browsing a sibling room must not create a cloud write or a purchase.
  const houseKey = "aoao:flower-room:" + state.profileId;
  let house = 0;
  try {
    const saved = Number(sessionStorage.getItem(houseKey));
    if (housePots(g, saved)) house = saved;
  } catch {
    /* Private browsing can disable session storage. */
  }
  let pots = housePots(g, house);
  let modal = null,
    lastPanelTap = null,
    dead = false,
    frozen = false,
    leaving = false;
  let idle,
    responseTimer,
    clock,
    smile,
    lastVoice = "",
    saidAt = 0;
  const closed = () => dead || frozen || leaving;
  const gate = purchaseGate(room, state, options, closed, {
    fields: ["nursery", "day", "weak", "fed"],
    customFeedback: true,
  });
  const ready = () =>
    !closed() &&
    !gate.buying &&
    !gate.failed &&
    !visits.busy &&
    !document.hidden;
  const histories = Array.from({ length: maxHouses }, () => []);
  let undo = histories[house];
  const waterLine = () => (houseCount(g) > 1 ? words.waterHouse : words.water);
  const otherDry = () =>
    get('.house-tray [aria-pressed=false]:not([data-dry="0"])');
  const slotMemo = [];
  const pending = () => pots.findIndex((p) => thirsty(p, today));
  const touch = gardenTouches(room, {
    ready,
    awake: clearGuide,
    rest: guide,
    tap,
    drop,
    stroke: (x, y) => modal?.pond?.stroke(x, y),
  });
  const visits = flowerVisits(state, options, {
    room,
    get,
    tool,
    slot,
    ready,
    closed,
    guide,
    tell,
    react,
    scatter,
    happy,
    clearGuide,
    change,
    showPanel,
    closePanel,
    current: () => ({ house, pots, modal, held: touch.held || !!selected }),
    redraw(next = house) {
      closePanel();
      selected = null;
      house = next;
      slotMemo.length = 0;
      paint();
      line.textContent = hints()[0];
    },
  });

  function paint() {
    const visiting = !!visits.garden;
    g = visits.garden || nursery(state);
    pots = housePots(g, house);
    undo = histories[house];
    today = visiting ? g.day : dayKey();
    const q = quotePot(state, today, house);
    const tabs = get(".house-tray");
    tabs.innerHTML = houseTabs(g, house, today, visiting);
    room.classList.toggle("has-houses", !!tabs.childElementCount);
    room.dataset.currentHouse = String(house + 1);
    const first = pots.indexOf(false);
    let dry = 0;
    pots.forEach((p, i) => {
      const el = slot(i);
      if (thirsty(p, today)) dry++;
      const signature =
        p === false
          ? "stand:" + q.price + ":" + (i === first)
          : p
            ? [p.id, p.water, thirsty(p, today)].join(":")
            : "empty";
      if (slotMemo[i] !== signature) {
        slotMemo[i] = signature;
        const v = placeView(p, i, today, !visiting && i === first, q.price);
        el.innerHTML = v.art;
        el.dataset.kind = v.kind;
        el.dataset.bed = habitat(p?.seed);
        el.dataset.plant = p?.seed || "";
        el.setAttribute("aria-label", v.name);
      }
    });
    get(".nursery-capacity").textContent = `${q.count} / ${rackSize} 盆`;
    wallet.querySelector("b").textContent = state.balance;
    wallet.setAttribute("aria-label", "胡萝卜库存 " + state.balance);
    tool("water").dataset.count = String(dry);
    const emptyHouse = !pots.some(Boolean);
    tool("water").querySelector(".can-house").innerHTML =
      houseCount(g) > 1 ? roof(house + 1) : "";
    tool("water").querySelector("i").innerHTML = dry
      ? (houseCount(g) > 1 ? waterIcon : "") + dry
      : emptyHouse
        ? ""
        : "✓";
    tool("water").querySelector("span").textContent = emptyHouse
      ? "先种花"
      : dry
        ? houseCount(g) > 1
          ? "浇这间"
          : "一起浇水"
        : houseCount(g) > 1
          ? "这间浇好啦"
          : "浇好啦";
    tool("water").setAttribute(
      "aria-label",
      `第${house + 1}间花房，${emptyHouse ? "先种花" : dry ? `一键浇水，${dry}盆需要水` : "今天浇好啦"}`,
    );
    if (!visiting) {
      updateUndo();
      paintBag();
    } else room.classList.remove("can-plant");
    visits.paint();
  }
  function paintBag() {
    if (selected && !g.seeds[selected]) selected = null;
    const bag = bagView(g, page, selected, today);
    page = bag.page;
    const pages = bag.pages;
    room.classList.toggle("can-plant", !!selected);
    get(".seed-packets").innerHTML = bag.html;
    tool("prev").hidden = tool("next").hidden = pages <= 1;
    tool("prev").disabled = page === 0;
    tool("next").disabled = page >= pages - 1;
  }
  function hints() {
    if (modal) return [modal.line, modal.target, modal.to];
    if (!selected) {
      const hint = visits.hint();
      if (hint) return hint;
    }
    const empty = pots.indexOf(null);
    const fresh = pots.findIndex((p) => p && p.water === 0);
    const open = pots.findIndex(ripe);
    if (selected && empty !== -1) return [words.pick, slot(empty)];
    if (fresh !== -1 || (houseCount(g) > 1 && pending() !== -1))
      return [waterLine(), tool("water")];
    if (empty !== -1 && get("[data-seed]"))
      return [words.plant, get("[data-seed]"), slot(empty)];
    if (pending() !== -1) return [waterLine(), tool("water")];
    if (otherDry()) return [words.otherThirsty, otherDry()];
    if (open !== -1)
      return [
        fruitSeeds.includes(pots[open].seed) ? words.fruitReady : words.ripe,
        slot(open),
      ];
    if (!bagKeys(g).length && empty !== -1) {
      const max = g.day === today && g.drops >= dropPolicy.daily;
      return [max ? words.tomorrow : words.explore, max ? null : tool("hunt")];
    }
    if (empty === -1 && pots.some(Boolean)) {
      const from = pots.findIndex(Boolean),
        to = pots.indexOf(false);
      if (to !== -1) return [words.arrange, slot(from), slot(to)];
    }
    return [words.sleep];
  }
  function speak(text, force = false) {
    const now = performance.now();
    if (
      !document.hidden &&
      !closed() &&
      (force || lastVoice !== text || now - saidAt > 6500)
    ) {
      lastVoice = text;
      saidAt = now;
      let localText = modal?.localText || "";
      if (
        modal?.sender &&
        (text.startsWith(friendWords.ribbon) ||
          text.startsWith(nameOf[modal.seed] + friendWords.ribbon))
      ) {
        localText = giftSentence(modal.sender, modal.seed);
      } else if (
        !modal &&
        text === friendWords.arrived &&
        g.gifts?.length &&
        giftGroups(g.gifts).length === 1
      ) {
        localText = giftArrival(g.gifts[0].from);
      }
      sound.say(text, {
        preserveEffects: true,
        localText,
        recording: modal?.recording,
      });
    }
  }
  function clearGuide() {
    clearTimeout(idle);
    hand.replaceChildren();
  }
  function guide(delay = 4700, firstHint = null) {
    clearGuide();
    if (!ready() || touch.held) return;
    idle = setTimeout(() => {
      if (!ready() || touch.held) return;
      const [sentence, from, to] = firstHint || hints();
      if (!modal) line.textContent = sentence;
      if (!from || !from.isConnected || from.disabled) return;
      if (modal?.pond && from.dataset.grow === "pond") {
        const b = from.getBoundingClientRect();
        const vertical = Number(from.dataset.total) >= 20;
        const boxes = [
          ...from.querySelectorAll(
            vertical ? ".pond-row" : ".pond-row:first-child [data-flies]",
          ),
        ].map((el) => el.getBoundingClientRect());
        const first = boxes[0],
          last = boxes.at(-1);
        const x = first
          ? first.left + first.width * (vertical ? 0.35 : 0.5)
          : b.left + b.width * 0.25;
        const y = first
          ? first.top + first.height * 0.5
          : b.top + b.height * 0.5;
        hand.innerHTML = gestureHand(
          x,
          y,
          first ? last.left - first.left : b.width * 0.5,
          first ? last.top - first.top : 0,
          boxes.length === 1 ? "tap" : "swipe",
        );
        idle = setTimeout(() => guide(3600), 2700);
        return;
      }
      const middle = (el) => {
        const r = el.getBoundingClientRect();
        return [r.left + r.width * 0.5, r.top + r.height * 0.5 + 5];
      };
      const [x, y] = middle(from),
        [ex, ey] = to ? middle(to) : [x, y];
      // Give the moving hand an unambiguous destination even when several
      // unowned shelves lie between the packet and the first available pot.
      const route = to
        ? `<path d="M${x} ${y} L${ex} ${ey}" fill="none" stroke="#24695688" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/>
           <path d="M${x} ${y} L${ex} ${ey}" fill="none" stroke="#fffebe" stroke-width="4" stroke-dasharray="1 14" stroke-linecap="round"/>
           <circle cx="${ex}" cy="${ey}" r="19" stroke="#fff9c4" stroke-width="4" fill="#32cf8d5e"/>`
        : "";
      hand.innerHTML =
        route + gestureHand(x, y, ex - x, ey - y, to ? "drag" : "tap");
      const nextPond = modal?.pond && from === tool("touch");
      if (nextPond) modal.target = tool("pond");
      idle = setTimeout(() => guide(nextPond ? 200 : 3600), 2700);
    }, delay);
  }
  function tell(text = null, force = false) {
    const sentence = text || hints()[0];
    if (!modal) line.textContent = sentence;
    speak(sentence, force);
    guide(!text || force ? 380 : 4100);
  }
  function react(element, tag) {
    if (!element) return;
    element.classList.remove(tag);
    void element.offsetWidth;
    element.classList.add(tag);
  }
  function happy() {
    clearTimeout(smile);
    react(bunny, "delighted");
    smile = setTimeout(() => bunny.classList.remove("delighted"), 1150);
  }
  function scatter(
    art,
    element,
    { count = 4, to = null, rain = false, size = 30, drift = false } = {},
  ) {
    if (reduced.matches || !element?.animate) return;
    const a = element.getBoundingClientRect(),
      b = to?.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "grow-spark";
      dot.style.width = dot.style.height = size + "px";
      dot.innerHTML = art;
      effects.append(dot);
      const pos = (x, y, angle, s = 1) =>
        `translate(${x - size / 2}px,${y - size / 2}px) rotate(${angle}deg) scale(${s})`;
      const edge = (i - (count - 1) / 2) * 0.19;
      const x = a.left + a.width * (0.5 + edge),
        y = a.top + a.height * (drift ? 0.34 : 0.53);
      const targetX = b ? b.left + 30 : x + edge * a.width,
        targetY = b ? b.top + b.height * 0.5 : y - (rain ? 0 : a.height * 0.6);
      const anim = dot.animate(
        [
          {
            opacity: 0.1,
            transform: pos(x, y - (rain ? a.height * 0.6 : 0), -28, 0.6),
          },
          {
            opacity: 1,
            transform: pos(
              x + (drift ? 25 : 0),
              y - (rain ? a.height * 0.3 : 32),
              0,
              1.1,
            ),
            offset: 0.32,
          },
          {
            opacity: b ? 0.82 : 0,
            transform: pos(targetX + (drift ? 50 : 0), targetY, 32, 0.8),
          },
        ],
        {
          duration: drift ? 1730 : rain ? 490 : 820,
          delay: i * 65,
          fill: "both",
          easing: "ease-out",
        },
      );
      anim.oncancel = anim.onfinish = () => dot.remove();
    }
  }

  async function change(action, fn, data = {}) {
    if (!ready()) return false;
    const ok = await gate.transaction(fn, {
      part: "nursery",
      house: house + 1,
      action,
      runId: null,
      level: null,
      displayLevel: null,
      questionIndex: null,
      ...data,
    });
    if (closed() || !ok) return false;
    closePanel();
    selected = null;
    paint();
    return true;
  }
  function closePanel() {
    clearTimeout(responseTimer);
    effects.replaceChildren();
    get(".nursery-modal")?.remove();
    base.inert = false;
    modal = null;
    clearGuide();
  }
  function showPanel(info, data, voice) {
    closePanel();
    base.inert = true;
    room.insertAdjacentHTML("beforeend", info.html);
    modal = { ...data, line: info.line };
    // A second tap on the same stand must not unexpectedly buy a pot or
    // pick a flower. Keep the explicit confirmation on the opposite side.
    if (data.index != null && data.index % 8 >= 4)
      get(".nursery-modal").classList.add("confirm-left");
    if (data.type === "flower")
      modal.target =
        info.line === words.chooseFlower ? tool("choose") : tool("touch");
    if (data.type === "book" && info.line === words.bookmarks)
      modal.target = get(`[data-bookmark="${numberPage + 1}"]`);
    // No automated hand over a payment or a harvest.
    if (room.matches(":focus-within"))
      get(".nursery-modal [data-grow=close]").focus({ preventScroll: true });
    tell(voice || info.line, true);
  }
  function openFlower(seed, index = null, litRows = []) {
    const plant = index === null ? null : pots[index];
    const info = specimenView(seed, plant, today, { seeds: g.seeds, pots });
    if (plant?.from) info.line = friendWords.ribbon;
    const full = litRows.length > 0 && litRows.every(Boolean);
    if (full) info.line = words.another;
    showPanel(
      info,
      {
        type: "flower",
        seed,
        index,
        id: plant?.id,
        sender: plant?.from,
        message: info.message,
      },
      nameOf[seed] + info.line,
    );
    if (plant?.from) {
      get(".grow-head h2").insertAdjacentHTML(
        "afterbegin",
        `<span class="flower-from">${ribbon}${person(plant.from)} 送的</span>`,
      );
      tool("touch").insertAdjacentHTML(
        "beforeend",
        `<span class="detail-sender">${ribbon}${avatar(plant.from)}${actionArt("listen")}</span>`,
      );
      get(".grow-instruction").textContent = info.line;
    }
    const pond = tool("pond");
    if (pond) {
      modal.target =
        flowers[seed].number >= 20 || flowers[seed].number === 0
          ? pond
          : tool("touch");
      modal.pond = playPond(
        pond,
        {
          effect: sound.effect,
          quiet() {
            clearTimeout(responseTimer);
            sound.stopSpeech();
          },
          report(voice, full) {
            modal.line = full ? words.another : info.message;
            modal.target = full ? tool("lull") : pond;
            get(".grow-instruction").textContent = modal.line;
            respond(pond, voice);
          },
        },
        litRows,
      );
      if (full) {
        modal.target = tool("lull");
        get(".grow-instruction").textContent = info.line;
      }
      // Leave the two pond corners in view during a comparison.
      if (litRows.length) guide();
    }
  }
  function respond(button, voice) {
    clearTimeout(responseTimer);
    responseTimer = setTimeout(() => {
      if (ready() && button.isConnected) speak(voice, true);
    }, 310);
  }
  function album() {
    showPanel(albumPage(g, sheet), { type: "book" });
  }
  function dismiss() {
    const back = modal?.type === "flower" && modal.index === null;
    closePanel();
    sound.stopSpeech();
    if (back) return album();
    line.textContent = hints()[0];
    guide();
  }
  function openShop(index) {
    const q = quotePot(state, dayKey(), house);
    if (pots[index] !== false || q.price === null) return;
    showPanel(potOffer(q), { type: "shop", index, price: q.price });
  }
  async function confirmPot() {
    const { index, price } = modal;
    if (
      await change(
        "buy-pot",
        () => buyPot(state, index, price, new Date(), house),
        {
          index,
          price,
        },
      )
    ) {
      blank();
      react(slot(index), "just-planted");
      sound.effect("sparkle");
      tell(words.bought);
    } else if (ready()) openShop(index);
  }
  function openExpansion() {
    const q = quoteHouse(state);
    if (!q) return;
    showPanel(houseOffer(q), {
      type: "expansion",
      number: q.number,
      price: q.price,
    });
  }
  function visitHouse(next, opened = false) {
    if (!ready() || !housePots(g, next)) return;
    const previous = house;
    house = next;
    try {
      if (!visits.garden) sessionStorage.setItem(houseKey, String(house));
    } catch {
      /* Optional tab preference. */
    }
    selected = null;
    clearGuide();
    effects.replaceChildren();
    for (const el of room.querySelectorAll("[data-slot]"))
      el.classList.remove("just-grown", "just-planted", "bounce");
    slotMemo.length = 0;
    paint();
    const aisle = get(".garden-aisle");
    aisle.style.setProperty("--door-step", next > previous ? "2%" : "-2%");
    if (next !== previous) react(aisle, "enter-house");
    sound.effect(opened ? "sparkle" : "tap");
    if (opened) {
      happy();
      for (const el of room.querySelectorAll('[data-kind="empty"]'))
        react(el, "just-planted");
      line.textContent = words.newHouse;
      speak(words.newHouse + words.switchHouse, true);
      guide(2400, [words.switchHouse, get(`[data-house="${previous + 1}"]`)]);
    } else {
      const [hint] = hints();
      line.textContent = hint;
      speak(words["house" + (next + 1)] + hint, true);
      guide(600);
    }
  }
  async function confirmHouse() {
    const { number, price } = modal;
    if (
      await change("buy-house", () => buyHouse(state, number, price), {
        house: number,
        price,
      })
    ) {
      visitHouse(number - 1, true);
    } else if (ready()) openExpansion();
  }
  async function pick() {
    const { id, index, seed } = modal;
    if (
      !(await change(
        "harvest",
        () => harvest(state, index, id, new Date(), house),
        {
          seed,
          index,
        },
      ))
    )
      return;
    blank();
    sound.effect("sparkle");
    scatter(carrotIcon, slot(index), {
      count: flowers[seed].yieldCount,
      to: wallet,
      size: 47,
    });
    react(wallet, "received");
    happy();
    tell(words.gathered);
  }
  function admire(point) {
    const b = tool("touch"),
      k = modal.seed;
    const sender = b.querySelector(".detail-sender");
    if (sender && point) {
      const r = sender.getBoundingClientRect();
      const dx = point.x - r.left - r.width / 2,
        dy = point.y - r.top - r.height / 2;
      if (
        Math.abs(dx) <= Math.max(22, r.width / 2) &&
        Math.abs(dy) <= Math.max(22, r.height / 2)
      ) {
        react(sender, "bounce");
        return tell(friendWords.ribbon + nameOf[k], true);
      }
    }
    if (modal.pond) {
      react(b, "play");
      modal.pond.step();
      return guide();
    }
    if (
      wishSeeds.includes(k) &&
      (modal.index === null || ripe(pots[modal.index]))
    ) {
      const result = playWish(b, k, point, reduced.matches);
      if (result) {
        sound.effect(result.effect);
        modal.line = result.flavor || modal.message;
        get(".grow-instruction").textContent = modal.line;
        if (result.flavor) respond(b, result.flavor);
      }
      guide();
      return;
    }
    react(b, "play");
    const wet = habitat(k) === "pond";
    const message = modal.message;
    sound.effect(
      wet
        ? "water"
        : message === words.blow
          ? "silk"
          : message === words.chime
            ? "sparkle"
            : "bunny-content",
    );
    effects.replaceChildren();
    if (message === words.visitor && !reduced.matches) {
      b.querySelector(".garden-visitor")?.remove();
      b.insertAdjacentHTML("beforeend", visitor);
    } else if (message === words.blow)
      scatter(parachute, b, { count: 4, drift: true, size: 38 });
    else if (message === words.hearts)
      scatter(heartPetal, b, { count: 4, size: 39 });
    else if (!wet) scatter(flowerIcon(k), b, { count: 4, size: 31 });
    modal.line = message;
    modal.target = b;
    get(".grow-instruction").textContent = message;
    speak(nameOf[k]);
    guide();
  }

  function updateUndo() {
    tool("undo").disabled =
      !undo.length && !pots.some((p) => p && p.water === 0);
  }
  function remember(step) {
    undo.push(step);
    if (undo.length > 32) undo.shift();
    updateUndo();
  }
  function blank() {
    undo.length = 0;
    updateUndo();
  }
  function giveBack(on = null) {
    sound.effect("return");
    if (on !== null) react(slot(on), "bounce");
    paintBag();
    if (on === null) guide();
    else tell(pots[on] === false ? words.stand : words.wrong);
  }
  async function plant(index, seed) {
    if (pots[index] !== null) return giveBack(index);
    if (
      !(await change("plant", () => sow(state, index, seed, house), {
        seed,
        index,
      }))
    )
      return;
    remember({ type: "plant", index, id: pots[index].id });
    react(slot(index), "just-planted");
    sound.effect("place");
    const message =
      seed === "lotus"
        ? words.pond
        : habitat(seed) === "vine"
          ? words.trellis
          : seed === "cactus"
            ? words.sand
            : waterLine();
    tell(message);
  }
  async function unplant(index, isUndo = false) {
    const seed = pots[index]?.seed;
    if (
      !seed ||
      !(await change("return-seed", () => takeBackSeed(state, index, house), {
        seed,
        index,
      }))
    )
      return giveBack();
    if (isUndo) {
      undo.pop();
      updateUndo();
    } else blank();
    page = seedPages(g).findIndex((items) => items.includes(seed));
    paintBag();
    sound.effect("return");
    tell(words.returned);
  }
  async function relocate(from, to, isUndo = false) {
    if (
      from === to ||
      !(await change("move-pot", () => arrange(state, from, to, house), {
        from,
        to,
      }))
    )
      return giveBack();
    if (isUndo) {
      undo.pop();
      updateUndo();
    } else remember({ type: "move", from, to });
    react(slot(to), "just-planted");
    sound.effect("place");
    line.textContent = words.arrange;
    guide();
  }
  function takeBack() {
    const op = undo.at(-1);
    if (op?.type === "move") return relocate(op.to, op.from, true);
    if (op?.type === "plant" && op.id === pots[op.index]?.id)
      return unplant(op.index, true);
    return unplant(pots.findIndex((p) => p && p.water === 0));
  }
  function pointToDryHouse(next, announcement = "") {
    line.textContent = words.otherThirsty;
    react(next, "needs-water");
    speak(announcement + words.otherThirsty);
    guide(1150, [words.otherThirsty, next]);
  }
  async function water(target = "all") {
    const day = dayKey();
    const ids = pots.flatMap((p, i) =>
      (target === "all" || target === i) && thirsty(p, day) ? [i] : [],
    );
    if (!ids.length) {
      selected = null;
      paintBag();
      const next = otherDry();
      if (next) return pointToDryHouse(next);
      return tell(pots.some(Boolean) ? words.sleep : hints()[0]);
    }
    if (
      !(await change("water", () => waterPlants(state, target, day, house), {
        slots: ids,
      }))
    )
      return;
    blank();
    sound.effect("water");
    for (const i of ids) {
      const elm = slot(i);
      react(elm, "just-grown");
      scatter(waterIcon, elm, {
        count: ids.length > 10 ? 2 : 4,
        rain: true,
        size: Math.max(14, Math.min(30, elm.clientHeight * 0.26)),
      });
    }
    const bloomed = ids.filter((i) => ripe(pots[i]));
    if (bloomed.length) happy();
    const message = bloomed.length
      ? bloomed.every((i) => fruitSeeds.includes(pots[i].seed))
        ? words.fruit
        : words.bloom
      : ids.some((i) => pots[i].water === 1)
        ? words.grow
        : words.sleep;
    const next = otherDry();
    if (pending() === -1 && next)
      pointToDryHouse(next, bloomed.length ? message : "");
    else tell(message);
  }
  function handleSlot(index) {
    const p = pots[index];
    if (selected) return plant(index, selected);
    if (p === false) return openShop(index);
    if (!p) {
      react(slot(index), "bounce");
      return tell(get("[data-seed]") ? words.plant : hints()[0]);
    }
    if (thirsty(p, today)) return water(index);
    openFlower(p.seed, index);
  }
  function drop(button, index, back) {
    if (button.hasAttribute("data-carry") && ready())
      return visits.drop(button, index);
    if (modal || !ready()) return;
    const from = Number(button.dataset.slot);
    if (back && pots[from]?.water === 0) return unplant(from);
    if (index === null) return giveBack();
    if (button.dataset.seed) return plant(index, button.dataset.seed);
    return relocate(from, index);
  }
  function tap(button, point) {
    if (!ready() || button.disabled) return;
    checkDate();
    if (!button.isConnected) return;
    const key = button.dataset.grow;
    // A second tap on the vanishing confirmation would otherwise land on
    // a new stand (or a plant in the old room after cancelling).
    if (point && lastPanelTap) {
      const { x, y, time, radius = 48 } = lastPanelTap;
      lastPanelTap = null;
      if (
        !modal &&
        performance.now() - time < 520 &&
        Math.hypot(point.x - x, point.y - y) < radius
      ) {
        lastPanelTap = { ...point, time: performance.now(), radius };
        return guide();
      }
    }
    if (
      point &&
      ((modal?.type === "expansion" &&
        ["no", "close", "buy-house"].includes(key)) ||
        (modal?.type === "visit" &&
          (key === "close" ||
            ["deliver", "take-out"].includes(button.dataset.visit))) ||
        button.dataset.visit === "put-back")
    )
      lastPanelTap = { ...point, time: performance.now() };
    if (key === "listen") {
      clearTimeout(responseTimer);
      if (modal?.type === "flower") tell(nameOf[modal.seed] + modal.line, true);
      else tell(null, true);
      return;
    }
    if (modal) {
      if (!button.closest(".nursery-modal")) return;
      if (["close", "no", "book-back"].includes(key)) return dismiss();
      if (modal.type === "visit") return visits.tap(button);
      if (key === "buy" && modal.type === "shop") return confirmPot();
      if (key === "buy-house" && modal.type === "expansion")
        return confirmHouse();
      if (key === "touch" && modal.type === "flower") return admire(point);
      if (modal.pond) {
        if (key === "pond") return admire(point);
        if (key === "lull") {
          modal.pond.reset();
          return guide();
        }
        if (key === "compare" && modal.index === null)
          return openFlower(button.dataset.pair, null, modal.pond.litRows());
      }
      if (key === "choose" && modal.type === "flower" && modal.index === null) {
        const seed = modal.seed;
        if (!g.seeds[seed] || !pots.includes(null)) return;
        const tray = seedPages(g).findIndex((items) => items.includes(seed));
        if (tray < 0) return;
        // Repeated taps on the packet must not plant through the modal.
        // A deliberate tap on the nearby pot centre should still work.
        if (point)
          lastPanelTap = { ...point, time: performance.now(), radius: 18 };
        closePanel();
        page = tray;
        return chooseSeed(seed);
      }
      if (key === "harvest" && modal.type === "flower" && modal.index !== null)
        return pick();
      if (modal.type === "book") {
        if (button.dataset.specimen) return openFlower(button.dataset.specimen);
        if (key === "bookmark") {
          const next = Number(button.dataset.bookmark);
          if (
            Number.isInteger(next) &&
            next >= 0 &&
            next < albumCount &&
            next !== sheet
          ) {
            sheet = next;
            return album();
          }
          return;
        }
        if (key === "album-prev" || key === "album-next") {
          sheet = Math.max(
            0,
            Math.min(albumCount - 1, sheet + (key === "album-prev" ? -1 : 1)),
          );
          return album();
        }
      }
      return;
    }
    if (button.dataset.house)
      return visitHouse(Number(button.dataset.house) - 1);
    if (
      button.dataset.visit ||
      visits.garden ||
      (visits.receiving && key !== "home")
    )
      return visits.tap(button);
    if (key === "home" || key === "hunt") {
      leaving = true;
      stop();
      return options.home();
    }
    if (key === "add-house") return openExpansion();
    if (key === "numbers" || key === "album") {
      if (key === "numbers") sheet = numberPage;
      else if (sheet === numberPage) sheet = 0;
      return album();
    }
    if (key === "undo") return takeBack();
    if (key === "water") return water();
    if (key === "prev" || key === "next") {
      selected = null;
      page += key === "prev" ? -1 : 1;
      paintBag();
      sound.effect("tap");
      line.textContent = hints()[0];
      return guide();
    }
    if (button.dataset.seed)
      return chooseSeed(button.dataset.seed, selected === button.dataset.seed);
    if (button.hasAttribute("data-slot"))
      return handleSlot(Number(button.dataset.slot));
  }
  function chooseSeed(seed, clear = false) {
    sound.effect("pickup");
    const empty = pots.includes(null);
    selected = clear || !empty ? null : seed;
    paintBag();
    const sentence = selected ? words.pick : empty ? words.plant : words.full;
    line.textContent = flowers[seed].name + "　" + sentence;
    speak(nameOf[seed] + sentence);
    guide(390);
  }
  function checkDate() {
    if (!ready() || visits.garden || today === dayKey()) return;
    touch.cancel();
    paint();
    if (modal?.type === "shop") openShop(modal.index);
    else if (modal?.type === "expansion") openExpansion();
    else if (modal?.type === "flower" && modal.index !== null) dismiss();
    if (!modal) line.textContent = hints()[0];
  }
  function stop() {
    touch.cancel();
    clearTimeout(responseTimer);
    clearGuide();
    clearTimeout(smile);
    clearInterval(clock);
    effects.replaceChildren();
    sound.stop();
  }
  function wake() {
    if (document.hidden) return stop();
    if (closed()) return;
    checkDate();
    clearInterval(clock);
    clock = setInterval(() => {
      checkDate();
      visits.poll();
    }, 8000);
    visits.poll();
    guide();
  }
  function freeze() {
    frozen = true;
    stop();
  }
  document.addEventListener("visibilitychange", wake, true);
  window.addEventListener("pagehide", stop, true);
  window.addEventListener("pageshow", wake, true);
  window.addEventListener("aoao-storage-failed", freeze);
  window.addEventListener("resize", resize);
  function resize() {
    touch.cancel();
    guide();
  }
  paint();
  wake();
  if (options.arrival === "open-gift" && g.gifts?.length) visits.inbox();
  else if (options.arrival === "open-visit") visits.friends();
  else tell(null, true);
  return () => {
    dead = true;
    stop();
    touch.destroy();
    document.removeEventListener("visibilitychange", wake, true);
    window.removeEventListener("pagehide", stop, true);
    window.removeEventListener("pageshow", wake, true);
    window.removeEventListener("aoao-storage-failed", freeze);
    window.removeEventListener("resize", resize);
  };
}
