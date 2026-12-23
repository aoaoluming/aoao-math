import { dressRabbit } from "./pet-companion.js";
import {
  fruitArt,
  creamBagArt,
  spongeArt,
  creamFlower,
  giftToyArt,
  giftBoxArt,
  giftSpots,
} from "./party-studio-art.js";
import {
  creamColors,
  cakePoint,
  addCream,
  moveGift,
} from "./party-studio-model.js";
import { rabbit } from "./art.js";
import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import {
  partyPlay,
  completeParty,
  replayParty,
  rememberParty,
} from "./party-model.js";

const ladle =
  '<path d="M-7 4L31-45" stroke="#9a7858" stroke-width="12" stroke-linecap="round"/><ellipse cy="10" rx="29" ry="20" fill="#f1c884" stroke="#987459" stroke-width="4"/><ellipse cy="6" rx="21" ry="10" fill="#eaa660"/>';
const hand =
  '<g fill="#fff5e8" stroke="#9b7b8e" stroke-width="3"><path d="M-11 15V-17Q-11-29-3-24L1-3V-10Q12-18 18-6Q31-10 32 3L30 25Q8 44-11 15Z"/></g>';
const picture = (kind) =>
  `<svg viewBox="0 0 100 70" aria-hidden="true">${
    {
      gift: '<path d="M15 28H85V63H15Z" fill="#b9a5d0" stroke="#917e9c" stroke-width="4"/><path d="M50 20V63M15 40H85M50 20Q21 2 27 16Q28 28 50 20Q72 0 77 16Q75 28 50 20" fill="none" stroke="#edcf95" stroke-width="7"/>',
      camera:
        '<rect x="12" y="20" width="76" height="43" rx="12" fill="#a4b8d1" stroke="#786581" stroke-width="4"/><path d="M30 20L37 10H62L70 20" fill="#a4b8d1" stroke="#786581" stroke-width="4"/><circle cx="50" cy="42" r="15" fill="#f6ead4" stroke="#786581" stroke-width="4"/>',
      candles:
        '<ellipse cx="50" cy="53" rx="36" ry="14" fill="#fff0d8" stroke="#aa7f6a" stroke-width="4"/><path d="M35 48V29M65 48V29" stroke="#8faec2" stroke-width="9"/><path d="M35 26Q18 14 35 2Q52 14 35 26M65 26Q48 14 65 2Q82 14 65 26" fill="#eeb95a"/>',
      soup: '<ellipse cx="50" cy="45" rx="38" ry="21" fill="#dca574" stroke="#987459" stroke-width="4"/><ellipse cx="50" cy="36" rx="38" ry="15" fill="#f2d38d" stroke="#987459" stroke-width="4"/><path d="M40 32L65 7" stroke="#987459" stroke-width="7"/><ellipse cx="35" cy="36" rx="11" ry="6" fill="#81a575"/>',
      fruit: `<rect x="5" y="5" width="90" height="60" rx="22" fill="#e7cfb0" stroke="#ad8a71" stroke-width="4"/><g transform="translate(32 32)">${fruitArt(0)}</g><g transform="translate(70 35)">${fruitArt(1)}</g>`,
      cloth:
        '<path d="M10 15H90L82 58H18Z" fill="#e7b8a2" stroke="#aa8491" stroke-width="4"/><path d="M25 15L20 58M48 15V58M70 15L77 58M12 32H87M16 48H84" stroke="#fff0da" stroke-width="5"/>',
    }[kind]
  }</svg>`;
export const PARTY_LINES = {
  gift: "礼盒开啦！把小礼物拖给兔子，也能拿回来换一换。",
  stir: "在汤锅里慢慢画圈圈，和兔子一起搅香香的汤吧！",
  serve: "汤搅好啦！把盛满的汤勺拖到兔子的大碗里。",
  decorate:
    "拿奶油袋画奶油，也可以直接点蛋糕挤一朵。水果能拖回来，海绵能擦掉奶油。想吹蜡烛，就拉铃铛。",
  candles: "手指划过小火苗，帮月团团吹蜡烛吧！没吹灭的，还可以再划。",
  dinnerDone: "谢谢你！一起拍张照片吧！还可以再玩一次哦！",
  done: "谢谢你！拉开礼物的丝带，送给兔子，还可以拍照和再吹蜡烛！",
};

export function mountPartyPlay(
  host,
  { state, save, log, canPlay = () => true },
) {
  const p = state.party,
    d = partyPlay(p),
    birthday = p.kind === "birthday";
  let held = null,
    dead = false,
    guideTimer,
    idleTimer;
  const board = () => host.querySelector(".rabbit-party-board");
  const point = (e) => {
    const r = board().getBoundingClientRect(),
      scale = Math.min(r.width / 1000, r.height / 540);
    return {
      x: (e.clientX - r.left - (r.width - 1000 * scale) / 2) / scale,
      y: (e.clientY - r.top - (r.height - 540 * scale) / 2) / scale,
    };
  };
  const phaseLine = () => {
    if (d.phase !== "done") return PARTY_LINES[d.phase];
    if (!birthday) return PARTY_LINES.dinnerDone;
    return d.giftOpen ? PARTY_LINES.gift : PARTY_LINES.done;
  };
  const tap = (el, action) =>
    bindTap(el, () => {
      if (!dead && canPlay()) action();
    });
  function commit(action, data = {}) {
    rememberParty(state);
    log("party_play", { partyId: p.id, activity: p.kind, action, ...data });
    return save();
  }
  function react(i = 0, mode = "contented") {
    const el = host.querySelector(`[data-rabbit="${i}"] .living-rabbit`);
    if (!el) return;
    el.classList.remove("contented", "sniffing", "toy-paw");
    void el.getBoundingClientRect();
    el.classList.add(mode);
  }
  const guestX = (i) => (birthday ? [500, 280, 720][i] : [610, 752, 894][i]);
  function guests() {
    return ["月团团", "桃桃", "豆豆"]
      .map((name, i) => {
        let art = rabbit().split('<g class="held-carrot"')[0] + "</g></svg>";
        if (i) {
          art = art
            .replace(/<path d="M126 103[^>]+\/>/, "")
            .replaceAll("#fff5df", i === 1 ? "#f5dfc7" : "#e3e6d3")
            .replaceAll("#fff2d8", i === 1 ? "#f3d9bd" : "#e0e2c9");
        }
        const toy =
          birthday && d.phase === "done"
            ? d.gifts.findIndex((v) => v === i)
            : -1;
        return `<g data-rabbit="${i}" transform="translate(${guestX(i) - 65} 28)"><svg class="living-rabbit ${d.phase === "done" ? "contented" : ""}" width="130" height="145" viewBox="0 0 260 290">${art.replace(/^<svg[^>]*>|<\/svg>$/g, "")}${i ? `<path d="M107 200L119 212L107 224V200M153 200L141 212L153 224Z" fill="${i === 1 ? "#d29cb7" : "#9cafca"}"/>` : ""}</svg>${toy >= 0 ? `<g data-gift="${toy}" transform="translate(19 120) scale(.65)"><rect x="-53" y="-53" width="106" height="106" fill="transparent"/>${giftToyArt(toy)}</g>` : ""}<text x="65" y="157" text-anchor="middle">${name}</text></g>`;
      })
      .join("");
  }
  function scene() {
    if (!birthday)
      return `<g class="soup-pot" data-play="pot"><ellipse cx="325" cy="352" rx="135" ry="90" fill="#b98266" stroke="#795e59" stroke-width="7"/><ellipse cx="325" cy="318" rx="135" ry="76" fill="${d.phase === "stir" ? "#f1ce86" : "#ecb85d"}" stroke="#795e59" stroke-width="7"/><g class="soup-vegetables" >${[0, 1, 2, 3, 4, 5].map((n) => `<ellipse cx="${325 + Math.cos(n + d.stirred * 0.007) * 80}" cy="${318 + Math.sin(n + d.stirred * 0.007) * 39}" rx="17" ry="10" fill="${n % 2 ? "#83aa71" : "#e69756"}"/>`).join("")}</g><path class="stir-meter" d="M210 408H440" pathLength="100" stroke="#fff2cb" stroke-width="12" stroke-linecap="round"/><path d="M210 408H${210 + 230 * Math.min(1, d.stirred / 700)}" stroke="#8ba68b" stroke-width="12" stroke-linecap="round"/>${d.phase !== "stir" ? '<path d="M280 235q-18-25 0-40M325 230q-18-25 0-40M370 235q-18-25 0-40" fill="none" stroke="#fff1d7" stroke-width="6"/>' : ""}</g>
      <g data-play="ladle" class="party-ladle ${d.phase === "serve" ? "ready" : ""}" transform="translate(${d.phase === "stir" ? "335 303" : "445 290"})"><rect x="-48" y="-65" width="105" height="110" fill="transparent"/>${d.phase === "stir" ? ladle.replace('fill="#eaa660"', 'fill="#d6b88a"') : ladle + '<ellipse cy="4" rx="10" ry="5" fill="#83aa71"/><circle cx="12" cy="10" r="5" fill="#e69756"/>'}</g>
      ${[0, 1, 2].map((i) => `<g data-bowl="${i}" transform="translate(${610 + i * 142} 332)"><circle r="60" fill="${d.bowls[i] ? "#ecc17c" : "#faf0db"}" stroke="${d.phase === "serve" && !d.bowls[i] ? "#fff0ae" : "#a0b9bb"}" stroke-width="7"/><ellipse cy="22" rx="44" ry="19" fill="${d.bowls[i] ? "#e5a252" : "#e4d8bf"}"/><text y="94" text-anchor="middle">${["月团团", "桃桃", "豆豆"][i]}</text>${d.bowls[i] ? '<ellipse cx="-18" cy="-5" rx="14" ry="8" fill="#83aa71"/><circle cx="15" cy="5" r="10" fill="#e69756"/><path d="M-20-40q-12-17 0-27M15-40q-12-17 0-27" fill="none" stroke="#fff7e2" stroke-width="4"/>' : ""}</g>`).join("")}`;
    const tools =
      d.phase === "decorate"
        ? `<g data-play="tray"><rect x="35" y="260" width="176" height="180" rx="35" fill="#e7cfb0" stroke="#ad8a71" stroke-width="5"/>${[0, 1, 2, 3].map((i) => `<g data-fruit-source="${i}" transform="translate(${i < 2 ? 82 : 164} ${i % 2 ? 397 : 303})"><circle r="36" fill="#fff4df"/>${fruitArt(i)}</g>`).join("")}</g><g data-play="cream-bag" transform="translate(80 195)"><rect x="-40" y="-48" width="80" height="104" rx="12" fill="#fff1d633"/>${creamBagArt(creamColors[d.creamColor])}</g><g data-play="sponge" transform="translate(180 208)"><rect x="-40" y="-40" width="80" height="80" fill="transparent"/>${spongeArt}</g>${creamColors.map((c, i) => `<g data-cream-color="${i}" transform="translate(${[55, 139, 223][i]} 492)"><circle r="34" fill="${i === 0 ? "#cad7e3" : "#fff2db"}" stroke="${d.creamColor === i ? "#9d719e" : "#c5aa9f"}" stroke-width="${d.creamColor === i ? 6 : 3}"/><g transform="scale(1.5)">${creamFlower(c)}</g></g>`).join("")}`
        : "";
    return `${tools}<g data-play="cake"><ellipse cx="510" cy="440" rx="222" ry="38" fill="#f6e7cf" stroke="#b7a2aa" stroke-width="5"/><path d="M310 330V409Q510 484 710 409V330" fill="#deab7f" stroke="#aa7f6a" stroke-width="5"/><path d="M313 381Q510 450 707 381" fill="none" stroke="#fff1d4" stroke-width="15"/><path d="M313 380Q510 449 707 380" fill="none" stroke="#e38d91" stroke-width="5"/><path d="M312 333V362Q328 381 347 363Q381 417 406 377Q444 410 468 383Q501 426 534 384Q577 413 608 377Q645 409 662 367Q690 389 708 359V330" fill="#fff1db" stroke="#c49075" stroke-width="3"/><ellipse cx="510" cy="330" rx="200" ry="70" fill="#fff1db" stroke="#aa7f6a" stroke-width="5"/><path d="M313 342Q340 367 361 345Q388 380 410 351Q442 382 466 354Q500 383 528 355Q560 382 590 350Q620 378 648 345Q680 365 707 339" fill="none" stroke="#fff8ed" stroke-width="13"/></g>
    <defs><clipPath id="party-cake-icing"><ellipse cx="510" cy="330" rx="192" ry="63"/></clipPath></defs><g class="party-icing" clip-path="url(#party-cake-icing)" pointer-events="none">${d.icing.map((f, i) => `<g data-icing="${i}" transform="translate(${f.x} ${f.y})">${creamFlower(creamColors[f.color])}</g>`).join("")}</g>
    <g class="party-fruit">${d.fruit.map((f, i) => `<g data-fruit="${i}" transform="translate(${f.x} ${f.y})"><circle r="35" fill="transparent"/>${fruitArt(f.kind)}</g>`).join("")}</g>
    ${d.phase !== "decorate" ? [0, 1, 2].map((i) => `<g data-candle="${i}" transform="translate(${420 + i * 90} 260)"><path d="M0 35V-8" stroke="#8faec2" stroke-width="12"/><path d="M-4 8L4 1M-4 25L4 18" stroke="#fff2df" stroke-width="4"/>${!d.out.includes(i) ? '<path class="candle-flame" d="M0-10Q-23-29 0-55Q23-29 0-10" fill="#f9c55e" stroke="#df9964" stroke-width="3"/>' : '<path d="M0-16q-14-12 0-26" fill="none" stroke="#b8a5b8" stroke-width="4"/>'}</g>`).join("") : ""}
    ${d.phase === "decorate" ? `<g data-play="bell" transform="translate(840 305)"><rect x="-55" y="-80" width="110" height="220" fill="transparent"/><path d="M0-293V30" stroke="#b8a5c8" stroke-width="8"/>${d.fruit.length ? '<circle cy="25" r="65" fill="#fff3be" opacity=".6"/>' : ""}<path d="M-33 10Q-32-30 0-30Q32-30 33 10L42 23H-42Z" fill="#efc979" stroke="#a38462" stroke-width="5"/><circle cy="51" r="20" fill="none" stroke="#a38462" stroke-width="8"/><path d="M0 88V123M-15 107L0 123L15 107" fill="none" stroke="#fff6de" stroke-width="7" stroke-dasharray="7 4"/></g>` : ""}${d.phase === "done" ? giftBoxArt(d) : ""}`;
  }
  function draw(say = false) {
    if (dead) return;
    host.innerHTML = `<div class="party-play-tools"><button class="secondary" data-party-guide aria-label="重听并看手势示范">☝ 🔊</button><span>${phaseLine()}</span><button class="secondary" data-party-theme aria-label="换桌布">${picture("cloth")}</button></div>
      <svg class="rabbit-party-board ${d.phase}" viewBox="0 0 1000 540" aria-label="${birthday ? "水果蛋糕和蜡烛" : "兔子汤锅和分餐大碗"}"><rect width="1000" height="540" rx="35" fill="${p.theme ? "#cad7e4" : "#efd2bb"}"/><path d="M0 195Q500 115 1000 195V540H0Z" fill="${p.theme ? "#acbcd3" : "#e5bba1"}"/>${guests()}${scene()}${
        !birthday && d.phase === "serve"
          ? `<path d="M465 288Q${
              525 +
              Math.max(
                0,
                d.bowls.findIndex((b) => !b),
              ) *
                70
            } 235 ${
              585 +
              Math.max(
                0,
                d.bowls.findIndex((b) => !b),
              ) *
                142
            } 305l-18-5m18 5l-4-19" fill="none" stroke="#fff5df" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 8" pointer-events="none"/>`
          : ""
      }<g class="party-cream-preview" clip-path="url(#party-cake-icing)" pointer-events="none"></g><g class="party-ghost" pointer-events="none"></g><g class="party-gesture" pointer-events="none"></g></svg>
      <div class="party-play-footer">${d.phase === "done" ? `<button class="primary" data-party-photo aria-label="拍照">${picture("camera")}</button><button class="primary" data-party-replay aria-label="${birthday ? "免费再吹一次蜡烛" : "免费再煮一锅汤"}">${picture(birthday ? "candles" : "soup")}</button>` : "<span>随时回家，下次接着玩</span>"}${birthday && d.phase === "done" && d.giftOpen ? `<button class="secondary" data-party-gift aria-label="收回礼物重新包装，再拉丝带">${picture("gift")}</button>` : ""}${birthday && d.phase !== "decorate" ? `<button class="secondary" data-party-decorate aria-label="回到水果盘重新装饰">${picture("fruit")}</button>` : ""}</div>`;
    if (birthday) {
      const main = host.querySelector('[data-rabbit="0"] svg');
      dressRabbit(main, {
        ...state.pet,
        accessories: { ...state.pet.accessories, head: undefined },
      });
      main
        .querySelector(".bunny-head")
        .insertAdjacentHTML(
          "beforeend",
          '<g pointer-events="none"><path d="M99 100L128 47L157 100Z" fill="#e5b4cf" stroke="#9f82a6" stroke-width="3"/><circle cx="128" cy="46" r="9" fill="#f1d384"/><path d="M111 83L146 89M119 67L137 72" stroke="#fff2d9" stroke-width="5"/></g>',
        );
    }
    const wrap = host.querySelector("[data-party-gift]");
    if (wrap)
      tap(wrap, () => {
        d.giftOpen = false;
        d.gifts = [null, null, null];
        commit("gift_wrap");
        draw();
      });
    tap(host.querySelector("[data-party-guide]"), () => {
      sound.say(phaseLine());
      guide();
    });
    tap(host.querySelector("[data-party-theme]"), () => {
      p.theme = p.theme ? 0 : 1;
      commit("tablecloth");
      draw();
    });
    const replay = host.querySelector("[data-party-replay]");
    if (replay)
      tap(replay, () => {
        replayParty(p);
        commit("free_replay");
        draw(true);
      });
    const back = host.querySelector("[data-party-decorate]");
    if (back)
      tap(back, () => {
        replayParty(p, true);
        commit("redecorate");
        draw(true);
      });
    const photo = host.querySelector("[data-party-photo]");
    if (photo)
      tap(photo, () => {
        for (let i = 0; i < 3; i++) react(i);
        sound.effect("sparkle");
        host.classList.remove("party-flash");
        void host.offsetWidth;
        host.classList.add("party-flash");
        const m = state.memories?.find((m) => m.id === p.id);
        if (m) {
          m.theme = p.theme || 0;
          m.fruit = structuredClone(d.fruit);
          m.icing = structuredClone(d.icing);
          m.gifts = structuredClone(d.gifts);
          m.giftOpen = d.giftOpen;
        }
        commit("photo");
      });
    if (say) sound.say(phaseLine());
    guide();
  }
  function guide() {
    clearTimeout(guideTimer);
    clearTimeout(idleTimer);
    const g = host.querySelector(".party-gesture");
    if (!g) return;
    const positions = {
      stir: [325, 300, "circle"],
      serve: [445, 290, "ladle"],
      decorate: d.fruit.length
        ? [840, 355, "bell"]
        : d.icing.length
          ? [82, 303, "fruit"]
          : [80, 195, "cream"],
      candles: [385, 226, "swipe"],
      done:
        birthday && !d.giftOpen
          ? [250, 315, "ribbon"]
          : birthday && d.gifts.includes(null)
            ? [
                giftSpots[d.gifts.indexOf(null)].x,
                giftSpots[d.gifts.indexOf(null)].y,
                "give",
              ]
            : [500, 485, "point"],
    };
    const [x, y, mode] = positions[d.phase];
    g.innerHTML =
      d.phase === "done" &&
      (!birthday || (d.giftOpen && !d.gifts.includes(null)))
        ? ""
        : `<g class="party-hand ${mode}" style="--gift-dx:${454 - x}px;--gift-dy:${148 - y}px" transform="translate(${x} ${y})">${hand}</g>`;
    guideTimer = setTimeout(() => {
      if (g.isConnected) g.innerHTML = "";
    }, 4800);
    idleTimer = setTimeout(() => {
      if (!held && !dead && !document.hidden) guide();
    }, 11000);
  }
  function hideGuide() {
    clearTimeout(guideTimer);
    host.querySelector(".party-gesture").innerHTML = "";
    clearTimeout(idleTimer);
  }
  function down(e) {
    if (
      held ||
      !canPlay() ||
      !e.isPrimary ||
      e.button !== 0 ||
      !e.target.closest(".rabbit-party-board")
    )
      return;
    const q = point(e),
      source = e.target.closest("[data-fruit-source]"),
      placed = e.target.closest("[data-fruit]"),
      color = e.target.closest("[data-cream-color]"),
      gift = e.target.closest("[data-gift]");
    let mode;
    if (d.phase === "stir" && Math.hypot((q.x - 325) / 1.5, q.y - 318) < 96)
      mode = "stir";
    if (d.phase === "serve" && e.target.closest('[data-play="ladle"]'))
      mode = "ladle";
    if (d.phase === "decorate" && (source || placed)) mode = "fruit";
    if (d.phase === "decorate" && e.target.closest('[data-play="bell"]'))
      mode = "bell";
    if (d.phase === "candles") mode = "swipe";
    if (
      birthday &&
      d.phase === "decorate" &&
      e.target.closest('[data-play="cream-bag"]')
    )
      mode = "cream";
    if (
      birthday &&
      d.phase === "decorate" &&
      e.target.closest('[data-play="sponge"]')
    )
      mode = "erase";
    if (birthday && d.phase === "decorate" && !placed && cakePoint(q))
      mode = "cream";
    if (birthday && d.phase === "decorate" && color) mode = "color";
    if (birthday && d.phase === "done" && gift) mode = "gift";
    if (
      birthday &&
      d.phase === "done" &&
      !d.giftOpen &&
      e.target.closest('[data-play="gift-ribbon"]')
    )
      mode = "ribbon";
    if (!mode) return;
    e.preventDefault();
    sound.unlock();
    hideGuide();
    board().setPointerCapture(e.pointerId);
    held = {
      id: e.pointerId,
      mode,
      start: q,
      last: q,
      distance: 0,
      amount: 0,
      out: new Set(),
      index: placed ? +placed.dataset.fruit : -1,
      cream: [],
      erased: new Set(),
      color: color ? Number(color.dataset.creamColor) : d.creamColor,
      gift: gift ? Number(gift.dataset.gift) : -1,
      kind: source
        ? +source.dataset.fruitSource
        : placed
          ? d.fruit[+placed.dataset.fruit].kind
          : null,
    };
    if (placed) placed.classList.add("party-held-fruit");
    if (mode === "cream" || mode === "gift") sound.effect("pickup");
    if (mode === "cream")
      host.querySelector('[data-play="cream-bag"]').style.opacity = ".18";
    if (mode === "ribbon")
      host.querySelector(".party-gift-arrow").style.opacity = "0";
    if (mode === "erase")
      host.querySelector('[data-play="sponge"]').style.opacity = ".18";
    move(e);
  }
  function dropPoint(q) {
    return {
      x: Math.max(50, Math.min(950, q.x)),
      y: Math.max(40, Math.min(495, q.y - 24)),
    };
  }
  function bowlAt(q) {
    return [0, 1, 2]
      .map((i) => ({ i, dist: Math.hypot(q.x - (610 + i * 142), q.y - 332) }))
      .sort((a, b) => a.dist - b.dist)
      .find((a) => a.dist <= 76 && !d.bowls[a.i])?.i;
  }
  const giftAt = (v) =>
    [0, 1, 2].find((i) => Math.hypot(v.x - (guestX(i) - 46), v.y - 148) < 88);
  function move(e) {
    if (held?.id !== e.pointerId) return;
    const q = point(e),
      h = held,
      step = Math.hypot(q.x - h.last.x, q.y - h.last.y);
    h.distance += step;
    const ghost = host.querySelector(".party-ghost"),
      v = dropPoint(q);
    if (h.mode === "fruit" || h.mode === "ladle") {
      ghost.innerHTML = `<g transform="translate(${v.x} ${v.y})">${h.mode === "fruit" ? fruitArt(h.kind) : ladle}</g>`;
      host
        .querySelectorAll("[data-bowl]")
        .forEach((el) =>
          el.classList.toggle("bowl-inviting", +el.dataset.bowl === bowlAt(v)),
        );
    }
    if (h.mode === "cream") {
      if (
        cakePoint(q) &&
        (!h.cream.length ||
          Math.hypot(q.x - h.cream.at(-1).x, q.y - h.cream.at(-1).y) > 9)
      ) {
        h.cream.push(q);
        if (h.cream.length > 240) h.cream.shift();
        sound.effect("press");
      }
      host.querySelector(".party-cream-preview").innerHTML = h.cream
        .map(
          (v) =>
            `<g transform="translate(${v.x} ${v.y})">${creamFlower(creamColors[h.color])}</g>`,
        )
        .join("");
      ghost.innerHTML = `<g transform="translate(${q.x} ${q.y - 48})">${creamBagArt(creamColors[h.color])}</g>`;
    }
    if (h.mode === "erase") {
      d.icing.forEach((v, i) => {
        if (Math.hypot(v.x - q.x, v.y - q.y) < 29) h.erased.add(i);
      });
      host
        .querySelectorAll("[data-icing]")
        .forEach(
          (el) =>
            (el.style.opacity = h.erased.has(+el.dataset.icing) ? ".12" : "1"),
        );
      ghost.innerHTML = `<g transform="translate(${q.x} ${q.y})">${spongeArt}</g>`;
      if (step > 2) sound.effect("rub");
    }
    if (h.mode === "gift") {
      host
        .querySelectorAll("[data-rabbit]")
        .forEach((el) =>
          el.classList.toggle(
            "gift-inviting",
            Number(el.dataset.rabbit) === giftAt(v),
          ),
        );
      ghost.innerHTML = `<g transform="translate(${v.x} ${v.y - 12})">${giftToyArt(h.gift)}</g>`;
      host
        .querySelectorAll(`[data-gift="${h.gift}"]`)
        .forEach((el) => (el.style.opacity = ".2"));
    }
    if (h.mode === "ribbon") {
      const x = 250 + Math.max(-90, Math.min(20, q.x - h.start.x));
      host.querySelector(".party-ribbon-ring").style.opacity = ".15";
      ghost.innerHTML = `<path d="M245 315L${x} 315" stroke="#edcf95" stroke-width="11" stroke-linecap="round"/><circle cx="${x}" cy="315" r="22" fill="#fff0bf" stroke="#d2ac66" stroke-width="9"/>`;
    }
    if (h.mode === "stir" && Math.hypot((q.x - 325) / 1.5, q.y - 318) < 100) {
      h.amount += Math.min(step, 45);
      host.querySelectorAll(".soup-vegetables ellipse").forEach((el, i) => {
        const angle = i + (d.stirred + h.amount) * 0.007;
        el.setAttribute("cx", 325 + Math.cos(angle) * 80);
        el.setAttribute("cy", 318 + Math.sin(angle) * 39);
      });
      host
        .querySelector(".stir-meter + path")
        .setAttribute(
          "d",
          `M210 408H${210 + 230 * Math.min(1, (d.stirred + h.amount) / 700)}`,
        );
      host
        .querySelector(".party-ladle")
        .setAttribute(
          "transform",
          `translate(${Math.max(235, Math.min(420, q.x))} ${Math.max(265, Math.min(355, q.y))})`,
        );
      react(1, "sniffing");
    }
    if (h.mode === "bell")
      ghost.innerHTML = `<path d="M840 325v${Math.max(0, Math.min(60, q.y - h.start.y))}" stroke="#fff2ce" stroke-width="9"/>`;
    if (h.mode === "swipe" && h.distance > 12) {
      for (let i = 0; i < 3; i++) {
        const x = 420 + i * 90,
          y = 226,
          dx = q.x - h.last.x,
          dy = q.y - h.last.y;
        const t = Math.max(
          0,
          Math.min(
            1,
            ((x - h.last.x) * dx + (y - h.last.y) * dy) /
              (dx * dx + dy * dy || 1),
          ),
        );
        if (Math.hypot(x - (h.last.x + t * dx), y - (h.last.y + t * dy)) < 52)
          h.out.add(i);
      }
      for (const i of h.out)
        host.querySelector(`[data-candle="${i}"]`).classList.add("preview-out");
      ghost.innerHTML = `<path d="M${h.last.x} ${h.last.y}L${q.x} ${q.y}" stroke="#f7f4e5" stroke-width="13" stroke-linecap="round"/>`;
    }
    h.last = q;
  }
  function end(e) {
    if (held?.id !== e.pointerId) return;
    const success = e.type === "pointerup";
    if (success) move(e);
    const h = held,
      q = h.last,
      v = dropPoint(q);
    held = null;
    const svg = board();
    if (svg.hasPointerCapture(h.id)) svg.releasePointerCapture(h.id);
    if (!success) {
      draw();
      return;
    }
    const previousPhase = d.phase;
    let action = "retry";
    let reactedGuest = 0;
    if (h.mode === "stir" && h.amount > 0) {
      d.stirred = Math.min(700, d.stirred + h.amount);
      if (d.stirred >= 700) {
        d.phase = "serve";
        sound.effect("sparkle");
      }
      action = "stir";
    }
    if (h.mode === "ladle") {
      const i = bowlAt(v);
      if (i !== undefined) {
        d.bowls[i] = true;
        reactedGuest = i;
        react(i);
        action = "pour";
        sound.effect("place");
        if (d.bowls.every(Boolean)) completeParty(state);
      }
    }
    if (h.mode === "fruit") {
      if (q.x < 205 && h.index >= 0 && h.distance > 12) {
        d.fruit.splice(h.index, 1);
        action = "fruit_return";
      } else if (
        Math.pow((v.x - 510) / 184, 2) + Math.pow((v.y - 330) / 57, 2) <= 1 &&
        (h.distance > 12 || h.index < 0)
      ) {
        const f = { kind: h.kind, x: v.x, y: v.y };
        if (h.index >= 0) d.fruit[h.index] = f;
        else if (d.fruit.length < 18) d.fruit.push(f);
        action = "fruit_place";
        sound.effect("place");
      }
    }
    if (h.mode === "cream" && h.cream.length) {
      addCream(d, h.cream, h.color);
      action = "cream";
      sound.effect("place");
    }
    if (h.mode === "erase" && h.erased.size) {
      d.icing = d.icing.filter((_, i) => !h.erased.has(i));
      action = "erase";
    }
    if (h.mode === "color" && h.distance < 18) {
      d.creamColor = h.color;
      action = "cream_color";
      sound.effect("tap");
    }
    if (h.mode === "ribbon" && Math.abs(q.x - h.start.x) >= 28) {
      d.giftOpen = true;
      action = "gift_open";
      sound.effect("sparkle");
    }
    if (h.mode === "gift" && h.distance > 12) {
      const i = giftAt(v);
      if (i !== undefined) {
        moveGift(d, h.gift, i);
        reactedGuest = i;
        action = "gift_give";
        sound.effect("bunny-content");
      } else if (v.x < 285 && v.y > 260 && v.y < 470) {
        moveGift(d, h.gift, null);
        action = "gift_return";
        sound.effect("return");
      }
    }
    if (h.mode === "bell" && q.y - h.start.y >= 18) {
      d.phase = "candles";
      d.out = [];
      action = "light_candles";
    }
    if (h.mode === "swipe" && h.out.size) {
      d.out = [...new Set([...d.out, ...h.out])];
      action = "blow";
      sound.effect("pop");
      if (d.out.length === 3) completeParty(state);
    }
    commit(action, { phase: d.phase });
    draw(d.phase !== previousPhase);
    if (action === "fruit_place") react(0);
    if (action === "blow") react(1);
    if (action === "pour" || action === "gift_give")
      react(reactedGuest, "contented");
    if (action === "gift_open") sound.say(PARTY_LINES.gift);
    if (action === "retry") sound.effect("return");
  }
  const visibility = () => {
    if (document.hidden && held)
      end({ pointerId: held.id, type: "pointercancel" });
  };
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: end,
    pointercancel: end,
    lostpointercapture: end,
  };
  for (const [name, fn] of Object.entries(events))
    host.addEventListener(name, fn);
  document.addEventListener("visibilitychange", visibility);
  draw(true);
  save();
  return () => {
    dead = true;
    held = null;
    clearTimeout(guideTimer);
    clearTimeout(idleTimer);
    for (const [name, fn] of Object.entries(events))
      host.removeEventListener(name, fn);
    document.removeEventListener("visibilitychange", visibility);
  };
}
