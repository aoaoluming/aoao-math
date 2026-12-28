import { seedPrize } from "./seed-entry.js";
import {
  weekendTitles,
  weekendIntros,
  weekendBridges,
  weekendEndings,
  weekendDraft,
  weekendAnswer,
  weekendCorrect,
} from "./weekend-model.js";
import { dog } from "./art.js";
import { actionArt, carrotArt, gestureHand } from "./interaction-art.js";
import { bindTap } from "./direct-drag.js";
import * as sound from "./audio.js";
const apple = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-14Q-23-27-24-4Q-22 22 0 19Q22 22 24-4Q23-27 0-14" fill="#e67c65" stroke="#805b48" stroke-width="3"/><path d="M0-12L3-26" stroke="#805b48" stroke-width="4"/><ellipse cx="12" cy="-23" rx="10" ry="5" fill="#79a773"/></g>`;
const bear = (x, y, s = 1, mud = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-21" cy="-25" r="13" fill="#bb875d"/><circle cx="21" cy="-25" r="13" fill="#bb875d"/><ellipse cy="23" rx="29" ry="32" fill="#d6ad7a"/><circle r="31" fill="#e7bd89" stroke="#946d50" stroke-width="3"/><circle cx="-10" cy="-4" r="3" fill="#514a45"/><circle cx="10" cy="-4" r="3" fill="#514a45"/><ellipse cy="10" rx="12" ry="9" fill="#fff0d4"/><circle cy="7" r="4" fill="#514a45"/>${mud ? `<path d="M-25-10Q-4-30 24-7L18 34Q-9 51-24 17Z" fill="#92725d" opacity="${mud}"/>` : ""}</g>`;
const portrait = (name, x, y, size = 48) =>
  `<g><circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2 + 4}" fill="#d9e5d5"/>${dog(name).replace("<svg ", `<svg x="${x}" y="${y}" width="${size}" height="${size}" style="overflow:hidden;clip-path:circle(50%);width:${size}px;height:${size}px" `).replace('viewBox="0 0 180 230"', 'viewBox="25 30 130 115"')}</g>`;
const block = (x, y) =>
  `<g transform="translate(${x} ${y})"><rect x="-23" y="-19" width="46" height="38" rx="5" fill="#dfad6b" stroke="#926946" stroke-width="3"/><path d="M-12-10L12 10M12-10L-12 10" stroke="#f7d597" stroke-width="3"/></g>`;
const cookie = (x, y) =>
  `<g transform="translate(${x} ${y})"><circle r="24" fill="#dfaa65" stroke="#9b704c" stroke-width="3"/><g fill="#96704f"><circle cx="-9" cy="-7" r="3"/><circle cx="10" cy="-4" r="3"/><circle cy="10" r="3"/></g></g>`;

export function weekendCover(level) {
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${level === 4 ? `<path d="M25 65L35 115H125L135 65Z" fill="#bd8c58"/>${apple(58, 62)}${apple(101, 60)}` : level === 5 ? `<ellipse cx="80" cy="100" rx="72" ry="25" fill="#8fc4ce"/>${bear(80, 55, 0.85, 0.5)}` : level === 6 ? `<path d="M10 55H95V30H125L150 65V95H10Z" fill="#7daeb8"/><rect x="10" y="35" width="83" height="50" rx="6" fill="#e4b36f"/><circle cx="40" cy="100" r="19" fill="#596f76"/><circle cx="125" cy="100" r="19" fill="#596f76"/>` : level === 7 ? `<ellipse cx="80" cy="85" rx="76" ry="39" fill="#fff4df"/>${cookie(49, 75)}${cookie(104, 75)}` : `<path d="M20 15H140M80 15V48" stroke="#a48666" stroke-width="6"/>${bear(80, 72, 0.65)}`}</svg>`;
}
export function mountWeekend(root, { run: r, save, log, home, complete, interlude }) {
  const a = r.adventure;
  a.weekend ??= { version: 1, stage: 0, drafts: {} };
  const w = a.weekend;
  let dead = false,
    locked = false,
    held = null,
    raf,
    last = 0,
    fall = { x: 350, y: 50 },
    clock = performance.now(),
    pulse = 0,
    motion = null,
    counted = null,
    undoGuideTimer,
      gestureGuideTimer,
    undoShown = false;
  const math = () => w.stage === 1 || w.stage === 3;
  const q = () => r.questions[w.stage < 2 ? 0 : 1];
  const d = () => (w.drafts[w.stage] ??= weekendDraft(q(), !math()));
  const record = (type, data) =>
    log(type, { adventureVersion: 3, beat: w.stage, ...data });
  function flush() {
    if (w.stage < 4 && math() && !d().solved && clock)
      d().activeMs += Math.max(0, performance.now() - clock);
    clock = document.hidden ? 0 : performance.now();
  }
  async function persist() {
    return await save();
  }
  function speak(t) {
    root.querySelector(".weekend-line").textContent = t;
    sound.say(t);
  }
  function operation(action, effectKind = null) {
    d().operations++;
    record("exploration", {
      action,
      questionId: math() ? q().id : null,
      answer: weekendAnswer(q(), d()),
    });
    persist();
    sound.effect(
      effectKind ||
        (action === "catch_apple"
          ? "place"
          : action === "wash"
            ? "water"
            : action === "rope"
              ? "rope"
              : action === "press"
                ? "press"
                : action === "truck"
                  ? "unload"
                  : "place"),
    );
    pulse = performance.now();
    root.querySelector(".weekend-stage")?.classList.add("playing");
  }
  async function next() {
    if (locked) return;
    locked = true;
    flush();
    w.stage++;
    r.step = Math.min(1, Math.floor(w.stage / 2));
    if (w.stage===2 && interlude) return interlude();
    if (await persist()) {
      locked = false;
      show();
    }
  }
  function reference() {
    const t = q();
    if (!math())
      return w.stage === 2
        ? `<g class="story-souvenir"><rect x="240" y="22" width="580" height="95" rx="25" fill="#fff0d5"/>${portrait("dad", 250, 30)}${portrait("bingo", 730, 35)}${Array.from({ length: r.questions[0].type === "rope" ? r.questions[0].b : r.questions[0].type === "press" ? r.questions[0].initial : r.questions[0].answer }, (_, i) => (t.type === "catch" ? apple(315 + i * 45, 70, 0.65) : t.type === "truck" ? block(315 + i * 45, 70) : t.type === "press" ? cookie(315 + i * 45, 70) : bear(315 + i * 45, 65, 0.45))).join("")}</g>`
        : "";
    const icon = t.type === "catch" ? apple : t.type === "truck" ? block : bear;
    if (t.type === "press")
      return `<g class="quantity-reference" transform="translate(295 66)"><ellipse rx="270" ry="42" fill="#f1d6a9"/>${Array.from({ length: Math.max(0, t.initial - d().plates.reduce((a, b) => a + b, 0)) }, (_, i) => `<ellipse cx="${-220 + i * 51}" rx="19" ry="18" fill="#e9bd80" stroke="#b58656" stroke-width="2"/>`).join("")}</g>`;
    if (t.type === "rope")
      return `<g class="quantity-reference" transform="translate(650 65)"><rect x="-80" y="-48" width="300" height="105" rx="24" fill="#fff6df" stroke="#c9b38f" stroke-width="3"/><path d="M-60 32L-55 49H-22L-16 32Z" fill="#c5b0ca"/>${Array.from({ length: t.b }, (_, i) => bear(i * 55, 0, 0.48)).join("")}<path d="M-40-20V25M-52 10L-40 25L-28 10" fill="none" stroke="#7b8c7f" stroke-width="4"/></g>`;
    return `<g class="quantity-reference"><rect x="210" y="22" width="650" height="95" rx="25" fill="#fff6df" stroke="#c9b38f" stroke-width="3"/><path d="M230 115L208 135L265 115" fill="#fff6df"/>${t.type === "wash" && w.stage === 3 ? '<path d="M240 40A25 25 0 1 0 251 82A26 26 0 0 1 240 40" fill="#c4b1d5"/>' : ""}${(t.type === "catch" && w.stage === 1) || (t.type === "wash" && w.stage === 1) ? portrait("dad", 215, 30, 40) + portrait("bingo", 480, 35, 36) : ""}${Array.from({ length: t.type === "truck" || (t.type === "catch" && w.stage === 3) ? t.answer : t.type === "wash" && w.stage === 3 ? t.b : t.a }, (_, i) => icon(272 + i * 49, 69, 0.6, t.type === "wash" && w.stage === 3 ? 1 : 0)).join("")}${(t.type === "catch" && w.stage === 1) || (t.type === "wash" && w.stage === 1) ? `<path d="M475 38V97" stroke="#cebc9b" stroke-dasharray="5 6"/>${Array.from({ length: t.b }, (_, i) => icon(560 + i * 65, 69, 0.6)).join("")}` : ""}</g>`;
  }
  function scene() {
    const t = q(),
      v = d();
    let html = "";
    if (t.type === "truck") v.truckX = Math.max(350, v.truckX);
    if (t.type === "catch")
      html = `<path d="M105 300V125M70 155Q110 58 190 135" fill="none" stroke="#9a7857" stroke-width="28"/><ellipse cx="145" cy="130" rx="112" ry="75" fill="#89af79"/><g data-falling-x="${fall.x}" data-falling-y="${fall.y}" transform="translate(${fall.x} ${fall.y})"><path d="M-12-52V-35M0-63V-44M12-52V-35" stroke="#9a7857" stroke-width="3" opacity=".6"/>${apple(0, 0)}</g><g class="answer-container" data-hit="basket" transform="translate(${v.basketX} 380)"><path d="M-132 0L-111 100H111L132 0Z" fill="#cc9a62" stroke="#906e4e" stroke-width="5"/><path d="M-128-6H128" stroke="${held ? "#f6dda1" : "#916f4e"}" stroke-width="${held ? 16 : 9}"/><rect x="-120" y="-1" width="240" height="94" rx="18" fill="#f6dba5"/>${Array.from({ length: v.count }, (_, i) => `<g data-hit="remove" data-i="${i}">${apple(-95 + (i % 5) * 47, 18 + Math.floor(i / 5) * 46, 0.8)}</g>`).join("")}</g>`;
    if (t.type === "wash")
      html = `<rect class="answer-container" x="200" y="145" width="610" height="345" rx="65" fill="#9ed3d6" stroke="#76a7ac" stroke-width="9"/><g data-hit="mud"><path d="M838 415L850 458Q900 480 950 458L962 415Z" fill="#b59b7b" stroke="#8f765e" stroke-width="5"/><ellipse cx="900" cy="420" rx="64" ry="32" fill="#b59b7b" stroke="#8f765e" stroke-width="5"/><g fill="#92725d"><circle cx="856" cy="380" r="7"/><circle cx="945" cy="382" r="10"/><circle cx="930" cy="368" r="5"/></g><path d="M855 423Q860 375 898 398Q930 369 947 425Z" fill="#92725d"/></g>${v.items.map((n, i) => `<g data-hit="wash" data-i="${i}">${bear(285 + (i % 4) * 145, 225 + Math.floor(i / 4) * 150, 1, 1 - Math.min(1, n))}
        ${n >= 1 && held?.hit === "mud" && held.moved ? `<ellipse class="mud-target" cx="${285 + (i % 4) * 145}" cy="${235 + Math.floor(i / 4) * 150}" rx="42" ry="61"/>` : ""}</g>`).join("")}`;
    if (t.type === "truck")
      html = `<g data-hit="supply"><rect x="25" y="160" width="175" height="175" rx="15" fill="#f2d6a4"/>${Array.from({ length: Math.max(0, (v.stockTotal ??= Math.max(10, v.count + v.load)) - v.count - v.load) }, (_, i) => block(55 + (i % 3) * 56, 180 + Math.floor(i / 3) * 43)).join("")}</g><g data-hit="truck" transform="translate(${v.truckX} 355)"><path d="M-110 40H120V-20H65L42-61H-20V40" fill="#85b8be" stroke="#546f70" stroke-width="5"/><g data-hit="tip" transform="${motion?.kind === "truck" && performance.now() - motion.time < 650 ? "rotate(20 -10 35)" : ""}"><rect x="-130" y="-30" width="125" height="70" rx="8" fill="#e8b567" stroke="#947451" stroke-width="5"/>${v.truckX >= 550 ? '<path d="M-105-10Q-80-50-35-10M-51-13L-35-10L-40-27" fill="none" stroke="#946d50" stroke-width="5"/>' : ""}</g>${Array.from({ length: v.load }, (_, i) => block(-105 + (i % 3) * 38, -10 - Math.floor(i / 3) * 38)).join("")}<rect data-hit="tip" x="-130" y="-58" width="125" height="98" fill="transparent"/><circle cx="-80" cy="55" r="28" fill="#56676c"/><circle cx="75" cy="55" r="28" fill="#56676c"/></g><g class="answer-container" data-hit="garden"><rect x="720" y="265" width="250" height="220" rx="25" fill="#bc9c79" stroke="#7a9b75" stroke-width="6"/><path d="M755 300V260M835 300V253M915 300V260" stroke="#799b66" stroke-width="8"/><g fill="#edbd93"><circle cx="755" cy="253" r="16"/><circle cx="835" cy="246" r="16"/><circle cx="915" cy="253" r="16"/></g>${math() ? Array.from({ length: t.answer }, (_, i) => `<rect x="${732 + (i % 4) * 58}" y="${311 + Math.floor(i / 4) * 51}" width="46" height="38" rx="5" fill="none" stroke="#f4dfb7" stroke-width="3" stroke-dasharray="5 5"/>`).join("") : ""}${Array.from({ length: v.count }, (_, i) => `<g data-hit="remove" data-i="${i}">${block(755 + (i % 4) * 58, 330 + Math.floor(i / 4) * 51)}</g>`).join("")}</g>`;
    if (t.type === "press")
      html = v.plates
        .map(
          (n, i) =>
            `<g transform="translate(${v.plates.length === 2 ? 350 + i * 290 : 290 + i * 240} 320)">${portrait(["dad", "bingo", "bluey"][i], -26, -192, 48)}<ellipse rx="108" ry="133" fill="#fcf0db" stroke="#a8bbb0" stroke-width="8"/><g data-hit="press" data-i="${i}"><rect x="-60" y="-116" width="120" height="92" rx="26" fill="transparent"/><g class="cookie-press ${held?.hit === "press" && held.index === i ? "pressed" : ""}"><ellipse cy="-55" rx="48" ry="24" fill="#a0bab9" stroke="#648583" stroke-width="5"/><rect x="-30" y="-100" width="60" height="48" rx="20" fill="#e9bb79" stroke="#8f7959" stroke-width="6"/><ellipse cy="-87" rx="28" ry="16" fill="#f2cf94" stroke="#8f7959" stroke-width="4"/><g transform="translate(0 -86) scale(.42)">${cookie(0, 0)}</g></g></g>${held?.hit === "press" && held.index === i ? `<g class="press-feedback" pointer-events="none" transform="translate(0 -72)"><circle r="62" fill="none" stroke="#f8edc7" stroke-width="8"/><circle r="62" pathLength="100" fill="none" stroke="#537f73" stroke-width="7" stroke-dasharray="${Math.min(1, (performance.now() - held.time) / 180) * 100} 100" transform="rotate(-90)"/></g><ellipse cy="-38" rx="44" ry="10" fill="#e9bd80"/>` : ""}${Array.from({ length: n }, (_, j) => `<g data-hit="unpress" data-i="${i}">${cookie(-42 + (j % 2) * 81, 12 + Math.floor(j / 2) * 58)}</g>`).join("")}</g>`,
        )
        .join("");
    if (t.type === "rope")
      html = `<path d="M180 135H910" stroke="#9c7b59" stroke-width="14"/><path class="answer-container" d="M200 395Q550 350 900 395L875 490H225Z" fill="#c5b0ca" stroke="#98869e" stroke-width="5"/><rect x="235" y="390" width="655" height="85" rx="28" fill="#eee3e7"/>${v.items
        .map((n, i) => {
          const x = 220 + i * 90;
          return n
            ? `<g data-hit="rehang" data-i="${i}">${bear(285 + i * 65, motion?.kind === "rope" && motion.indices.includes(i) ? 300 + 138 * Math.min(1, (performance.now() - motion.time) / 400) : 425, 0.6)}</g>`
            : `<g><path class="toy-rope" data-hit="rope" data-i="${i}" d="M${x} 138V270" stroke="#8b6a49" stroke-width="7" stroke-dasharray="8 3"/><path data-hit="rope" data-i="${i}" d="M${x} 144V261" stroke="transparent" stroke-width="45"/>${bear(x, 300, 0.72)}</g>`;
        })
        .join("")}`;
    if (t.type === "rope" && held?.swipe) {
      const { from, to } = held.swipe;
      html += `<path d="M${from.x} ${from.y}L${to.x} ${to.y}" fill="none" stroke="#785b3f" stroke-width="9" stroke-linecap="round" pointer-events="none"/><path d="M${from.x} ${from.y}L${to.x} ${to.y}" fill="none" stroke="#fff1b7" stroke-width="5" stroke-linecap="round" pointer-events="none"/>`;
    }
    if (
      held?.moved &&
      ["remove", "unpress", "rehang", "mud"].includes(held.hit)
    ) {
      const f =
        t.type === "catch"
          ? apple
          : t.type === "truck"
            ? block
            : t.type === "press"
              ? cookie
              : bear;
      html += `<g pointer-events="none" opacity=".85">${held.hit === "mud" ? `<ellipse cx="${held.prev.x}" cy="${held.prev.y - 35}" rx="30" ry="22" fill="#92725d"/>` : f(held.prev.x, held.prev.y - 35, 0.85)}</g>`;
    }
    if (counted && performance.now() - counted.time < 900)
      html += `<circle pointer-events="none" cx="${counted.x}" cy="${counted.y}" r="34" fill="none" stroke="#f1c66d" stroke-width="5"/>`;
    return html;
  }
  function paint() {
    if (dead || w.stage >= 4) return;
    root.querySelector(".weekend-objects").innerHTML = scene() + reference();
    root
      .querySelector("[data-weekend=advance]")
      ?.classList.toggle("has-action", d().operations > 0);
    if (q().type === "truck") {
      const cue = root.querySelector(".gesture-demo");
      cue.style.left = d().truckX >= 550 ? "52%" : d().load ? "32%" : "8%";
      cue.style.top = d().load ? "58%" : "35%";
      cue.hidden = d().truckX >= 550 && !d().load;
    }
  }
  function show() {
    clearTimeout(undoGuideTimer);
    clearTimeout(gestureGuideTimer);
    undoShown = false;
    held = null;
    last = 0;
    clock = performance.now();
    if (w.stage >= 4) {
      ending();
      return;
    }
    const t = q();
    d();
    persist();
    root.innerHTML = `<section class="weekend-shell"><header><button data-weekend="home" aria-label="回家">${actionArt("home")}</button><h1>${weekendTitles[r.level - 4]}</h1><div class="weekend-progress">${[0, 1, 2, 3].map((i) => `<i class="${i <= w.stage ? "lit" : ""}"></i>`).join("")}</div><button data-weekend="repeat" aria-label="重听原题">${actionArt("listen")}</button></header><div class="weekend-stage"><svg class="weekend-board" viewBox="0 0 1000 540"><rect width="1000" height="540" fill="${t.type === "press" ? "#ead7b9" : t.type === "wash" ? "#d4e7e5" : "#e4ecd2"}"/>${["wash", "press"].includes(t.type) ? '<path d="M0 150H1000M0 300H1000M0 450H1000M200 0V540M400 0V540M600 0V540M800 0V540" stroke="#ffffff44" stroke-width="4"/>' : '<path d="M0 145Q260 90 500 150T1000 125V0H0" fill="#bbd8d8"/><path d="M0 500Q400 450 1000 500V540H0" fill="#c6d8ac"/>'}${t.type === "press" ? '<rect x="140" y="150" width="795" height="370" rx="35" fill="#bd9670"/><rect x="150" y="155" width="775" height="345" rx="30" fill="#f3dfbb"/>' : t.type === "wash" ? '<path d="M150 190V130Q150 115 180 115H205" fill="none" stroke="#7babae" stroke-width="18"/>' : t.type === "rope" ? '<path d="M180 520V135M910 520V135M180 480H910" stroke="#c09c7b" stroke-width="15" fill="none"/>' : ""}${t.type === "catch" ? '<g><path d="M12 480L185 465L220 535H0Z" fill="#e4b39b"/><path d="M25 485L45 531M75 480L95 533M125 475L145 535M12 500H205M4 520H214" stroke="#fff0cf" stroke-width="7"/></g>' : ""}<g class="weekend-objects"></g><g class="undo-gesture"></g></svg><div class="weekend-dad">${dog("dad")}</div><div class="weekend-child">${dog("bingo")}</div><div class="gesture-demo ${t.type}" aria-hidden="true"><svg viewBox="0 0 100 100">${t.type === "press"
      ? '<circle cx="48" cy="49" r="45" fill="none" stroke="#fff5d9" stroke-width="8"/><circle class="press-demo-ring" cx="48" cy="49" r="45" pathLength="100" transform="rotate(-90 48 49)" fill="none" stroke="#426f68" stroke-width="8" stroke-linecap="round"/>'
      : ""}<path d="M38 80L20 54Q15 42 25 42L37 52V16Q37 4 47 15V40Q63 29 76 44L79 67Q72 87 55 89Z" fill="#fff3d9" stroke="#8f816b" stroke-width="4"/></svg></div></div><footer><p class="weekend-line"></p><button data-weekend="advance" aria-label="${math() ? "提交摆好的答案" : "继续故事"}">${math() ? actionArt("confirm") : actionArt("go")}</button></footer></section>`;
    bindTap(root.querySelector("[data-weekend=home]"), async () => {
      flush();
      if (await persist()) home();
    });
    const repeatQuestion = () => {
      replayGesture();
      sound.say(
        math()
          ? t.prompt
          : w.stage === 2
            ? weekendBridges[r.level - 4]
            : weekendIntros[r.level - 4],
      );
    };
    bindTap(root.querySelector("[data-weekend=repeat]"), repeatQuestion);
    const speaker = root.querySelector(".weekend-dad");
    speaker.setAttribute("role", "button");
    speaker.tabIndex = 0;
    speaker.setAttribute("aria-label", "点爸爸再听一遍");
    speaker.onclick = repeatQuestion;
    speaker.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        repeatQuestion();
      }
    };
    bindTap(root.querySelector("[data-weekend=advance]"), async () => {
      if (locked || held) return;
      if (!math() || d().solved) {
        await next();
        return;
      }
      locked = true;
      flush();
      const v = d();
      v.attempts++;
      const correct = weekendCorrect(t, v);
      record("attempt", {
        question: t,
        answer: weekendAnswer(t, v),
        correct,
        attemptNumber: v.attempts,
        hintLevel: v.support || 0,
        hintAvailable: t.type === "press",
        feedbackGiven: !!v.feedbackGiven,
        guidance: "操作示范，不含答案提示",
        activeMs: Math.round(v.activeMs),
        draftSnapshot: structuredClone(v),
        strategy: "场景实物操作",
        outcome: correct
          ? v.support
            ? "提示后答对"
            : v.attempts === 1
              ? "首次独立答对"
              : "独立重试后答对"
          : "尚未答对",
      });
      v.solved = correct;
      if (!correct) {
        v.feedbackGiven = true;
        if (t.type === "press") v.support = 1;
      }
      if (await persist()) {
        locked = false;
        speak(
          correct
            ? "准备好啦！点小脚印，继续出发吧。"
            : t.type === "press"
              ? v.plates.reduce((a, b) => a + b, 0) < t.initial
                ? "盆里还有面团。每盘要一样多，做好以后点绿色对勾。"
                : "盘子里的饼干不一样多。可以拿回一块，换到另一个盘子。"
              : "还可以调整。再听一遍，摆好以后点绿色对勾。",
        );
        if (correct) {
          paint();
          sound.effect("sparkle");
          root.querySelector("[data-weekend=advance]").innerHTML =
            actionArt("go");
          root.querySelector(".weekend-stage").classList.add("scene-ready");
        } else {
          clock = performance.now();
          const stage = root.querySelector(".weekend-stage");
          stage.classList.remove("compare-again");
          void stage.offsetWidth;
          stage.classList.add("compare-again");
          if (t.type === "wash" && weekendAnswer(t, v) > t.answer)
            root.querySelector('[data-hit="mud"]')?.animate([{opacity: 1}, {opacity: .48}, {opacity: 1}], {duration: 680, iterations: 2});
        }
      }
    });
    if (d().solved) {
      root.querySelector("[data-weekend=advance]").innerHTML = actionArt("go");
    }
    const board = root.querySelector(".weekend-board");
    board.addEventListener("pointerdown", down);
    board.addEventListener("pointermove", move);
    board.addEventListener("pointerup", up);
    board.addEventListener("pointercancel", cancel);
    board.addEventListener("lostpointercapture", cancel);
    fall = d().fall ??= { x: 300 + ((q().variant * 83) % 500), y: 145 };
    paint();
    speak(
      math()
        ? t.prompt
        : w.stage === 2
          ? weekendBridges[r.level - 4]
          : weekendIntros[r.level - 4],
    );
  }
  function pos(e) {
    const b = root.querySelector(".weekend-board").getBoundingClientRect();
    const scale = Math.min(b.width / 1000, b.height / 540);
    return {
      x: (e.clientX - b.left - (b.width - 1000 * scale) / 2) / scale,
      y: (e.clientY - b.top - (b.height - 540 * scale) / 2) / scale,
    };
  }
  function hit(e) {
    return document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-hit]");
  }
  function down(e) {
    if (held || locked || d().solved || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    clearTimeout(undoGuideTimer);
    clearTimeout(gestureGuideTimer);
    root.querySelector(".undo-gesture").innerHTML = "";
    root.querySelector(".gesture-demo")?.classList.add("used");
    const p = pos(e),
      h = hit(e);
    held = {
      id: e.pointerId,
      start: p,
      prev: p,
      hit: h?.dataset.hit,
      index: Number(h?.dataset.i),
      time: performance.now(),
      snapshot: structuredClone(d()),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (h && !["wash", "rope", "press"].includes(held.hit))
      sound.effect("pickup");
    if (q().type === "catch" && held.hit !== "remove") {
      d().basketX = Math.max(150, Math.min(850, p.x));
      paint();
    } else paint();
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    e.preventDefault();
    const p = pos(e),
      v = d(),
      t = q();
    held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 12;
    if (t.type === "catch" && held.hit !== "remove")
      v.basketX = Math.max(150, Math.min(850, p.x));
    if (t.type === "wash" && held.moved && held.hit !== "mud") {
      const h = hit(e);
      if (h?.dataset.hit === "wash") {
        const i = Number(h.dataset.i);
        if (Math.hypot(p.x - held.prev.x, p.y - held.prev.y) > 3)
          sound.effect("rub");
        v.items[i] = Math.min(
          1,
          v.items[i] + Math.hypot(p.x - held.prev.x, p.y - held.prev.y) / 180,
        );
      }
    }
    if (t.type === "truck" && (held.hit === "truck" || held.hit === "tip"))
      v.truckX = Math.max(
        350,
        Math.min(640, held.snapshot.truckX + p.x - held.start.x),
      );
    if (t.type === "rope" && held.moved && held.hit !== "rehang" &&
        Math.abs(p.x - held.start.x) >= 16 &&
        Math.abs(p.x - held.prev.x) >= Math.max(1, Math.abs(p.y - held.prev.y) * 0.35)) {
      const from = held.prev;
      v.items.forEach((n, i) => {
        const x = 220 + i * 90;
        const across = (x - from.x) / (p.x - from.x || 1);
        const y = from.y + (p.y - from.y) * Math.max(0, Math.min(1, across));
        if (
          !n &&
          Math.min(p.x, from.x) <= x + 12 &&
          Math.max(p.x, from.x) >= x - 12 &&
          y >= 140 &&
          y <= 270
        )
          v.items[i] = 1;
      });
      const trail = held.swipe?.from ?? from;
      held.swipe = { from: Math.hypot(trail.x - p.x, trail.y - p.y) <= 170 ? trail : from, to: p };
    }
    if (
      held.moved &&
      Math.hypot(p.x - held.prev.x, p.y - held.prev.y) > 3 &&
      !["wash", "rope"].includes(t.type)
    )
      sound.effect(t.type === "truck" ? "roll" : "slide");
    held.prev = p;
    if (t.type === "catch" && held.hit !== "remove")
      root
        .querySelector("[data-hit=basket]")
        ?.setAttribute("transform", `translate(${v.basketX} 380)`);
    else paint();
  }
  function up(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    const v = d(),
      t = q(),
      p = pos(e);
    const end = hit(e);
    if (
      t.type === "catch" &&
      h.hit === "remove" &&
      h.moved &&
      (p.y < 330 || Math.abs(p.x - v.basketX) > 160)
    )
      v.count = Math.max(0, v.count - 1);
    if (
      t.type === "wash" &&
      h.hit === "mud" &&
      h.moved &&
      end?.dataset.hit === "wash"
    )
      v.items[Number(end.dataset.i)] = 0;
    if (t.type === "truck") {
      if (
        h.hit === "supply" &&
        !h.moved &&
        v.load < 6 &&
        v.count + v.load < (v.stockTotal ?? 10) &&
        v.truckX < 380
      )
        v.load++;
      if (
        v.truckX >= 550 &&
        ((h.hit === "truck" && p.y - h.start.y < -55) ||
          (h.hit === "tip" && (!h.moved || p.y - h.start.y < -55)))
      ) {
        const n = Math.min(v.load, 10 - v.count);
        v.count += n;
        v.load -= n;
        motion = { kind: "truck", time: performance.now() };
      }
      if (
        h.hit === "remove" &&
        h.moved &&
        p.x < 210 &&
        p.y > 140 &&
        p.y < 440 &&
        v.count > 0
      )
        v.count--;
    }
    if (
      t.type === "press" &&
      h.hit === "press" &&
      end?.dataset.hit === "press" &&
      Number(end.dataset.i) === h.index &&
      !h.moved &&
      performance.now() - h.time >= 180
    ) {
      const total = v.plates.reduce((a, b) => a + b, 0);
      if (total < (math() ? t.initial : 8) && v.plates[h.index] < 4)
        v.plates[h.index]++;
    }
    if (t.type === "press" && h.hit === "press" && !h.moved
      && performance.now() - h.time < 180) {
      const demo = root.querySelector(".gesture-demo");
      demo.style.left = `${(v.plates.length === 2 ? 350 + h.index * 290 : 290 + h.index * 240) / 10 - 2}%`;
      demo.classList.remove("used");
    }
    if (t.type === "wash" && !undoShown && !math()) {
      const clean = v.items.findIndex((n) => n >= 1);
      if (clean >= 0) {
        undoGuideTimer = setTimeout(() => {
          if (held || document.hidden) return;
          undoShown = true;
          root.querySelector(".undo-gesture").innerHTML = gestureHand(
            900, 415, 285 + (clean % 4) * 145 - 900, 225 + Math.floor(clean / 4) * 150 - 415,
          );
        }, 2400);
      }
    }
    if (t.type === "press" && h.hit === "unpress" && h.moved) {
      const target = v.plates.findIndex(
        (_, i) =>
          Math.abs(
            p.x - (v.plates.length === 2 ? 350 + i * 290 : 290 + i * 240),
          ) < 108 &&
          p.y > 200 &&
          p.y < 455,
      );
      if (v.plates[h.index] > 0 && p.y < 115 && p.x > 25 && p.x < 570)
        v.plates[h.index]--;
      else if (
        target >= 0 &&
        target !== h.index &&
        v.plates[h.index] > 0 &&
        v.plates[target] < 4
      ) {
        v.plates[h.index]--;
        v.plates[target]++;
      }
    }
    if (
      t.type === "rope" &&
      h.hit === "rehang" &&
      h.moved &&
      p.y >= 135 &&
      p.y < 320
    )
      v.items[h.index] = 0;
    if (t.type === "rope")
      motion = {
        kind: "rope",
        time: performance.now(),
        indices: v.items.flatMap((n, i) =>
          n && !h.snapshot.items[i] ? [i] : [],
        ),
      };
    if (!h.moved && ["remove", "unpress", "rehang", "wash"].includes(h.hit))
      counted = { ...p, time: performance.now() };
    const changed =
      JSON.stringify([v.items, v.count, v.load, v.plates, v.truckX]) !==
      JSON.stringify([
        h.snapshot.items,
        h.snapshot.count,
        h.snapshot.load,
        h.snapshot.plates,
        h.snapshot.truckX,
      ]);
    if (changed && (t.type !== "catch" || h.hit === "remove")) {
      const returning = ["remove", "unpress", "rehang"].includes(h.hit);
      operation(
        t.type,
        returning
          ? "return"
          : t.type === "truck"
            ? v.count > h.snapshot.count
              ? "unload"
              : v.load > h.snapshot.load
                ? "place"
                : "roll"
            : null,
      );
      if (t.type === "truck")
        root.querySelector(".gesture-demo")?.classList.remove("used");
    } else {
      if (h.moved && ["remove", "unpress", "rehang", "mud"].includes(h.hit))
        sound.effect("return");
      if (t.type === "catch") persist();
      if (t.type === "rope" && h.hit !== "rehang" && v.items.includes(0))
        gestureGuideTimer = setTimeout(replayGesture, 850);
    }
    paint();
  }
  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    if (q().type === "catch") d().basketX = held.snapshot.basketX;
    else w.drafts[w.stage] = held.snapshot;
    held = null;
    sound.effect("return");
    persist();
    paint();
    gestureGuideTimer = setTimeout(replayGesture, 1400);
  }
  function replayGesture() {
    if (dead || held || document.hidden || w.stage >= 4 || d().solved) return;
    const demo = root.querySelector(".gesture-demo");
    demo.classList.add("used");
    void demo.offsetWidth;
    demo.classList.remove("used");
  }
  function tick(now) {
    if (dead) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (
      w.stage < 4 &&
      q().type === "catch" &&
      !d().solved &&
      !document.hidden
    ) {
      fall.y += dt * 95;
      fall.x += (fall.vx || 0) * dt;
      if (
        held &&
        held.hit !== "remove" &&
        !fall.vx &&
        fall.y >= 365 &&
        fall.y < 395 &&
        Math.abs(fall.x - d().basketX) < 113 &&
        d().count < 10
      ) {
        d().count++;
        operation("catch_apple");
        fall.y = 145;
        fall.vx = 0;
        fall.x = 180 + Math.random() * 640;
        paint();
      }
      if (
        !held &&
        !fall.vx &&
        fall.y >= 365 &&
        fall.y < 395 &&
        Math.abs(fall.x - d().basketX) < 130
      )
        fall.vx = fall.x < d().basketX ? -260 : 260;
      if (fall.y > 510) {
        fall.y = 145;
        fall.vx = 0;
        fall.x = 180 + Math.random() * 640;
      }
      const fruit = root.querySelector("[data-falling-x]");
      fruit?.setAttribute("transform", `translate(${fall.x} ${fall.y})`);
      if (fruit) {
        fruit.dataset.fallingX = fall.x;
        fruit.dataset.fallingY = fall.y;
      }
    }
    if (counted && now - counted.time >= 900) {
      counted = null;
      paint();
    }
    if (motion && now - motion.time < 700 && w.stage < 4) paint();
    if (w.stage < 4 && held?.hit === "press" && now - held.time < 450) paint();
    if (now - pulse > 550)
      root.querySelector(".weekend-stage")?.classList.remove("playing");
    raf = requestAnimationFrame(tick);
  }
  async function ending() {
    if (!r.settled && !(await complete())) return;
    if (dead) return;
    root.innerHTML = `<section class="weekend-ending"><div>${dog("dad")}${dog("bingo")}</div><h1>${weekendEndings[r.level - 4]}</h1><div class="weekend-result-art">${weekendCover(r.level)}</div><p>胡萝卜已放进月团团的篮子：${r.reward} 根</p><div class="reward-carrots" aria-label="获得${r.reward}根胡萝卜">${Array.from({ length: r.reward || 0 }, carrotArt).join("")}${seedPrize(r)}</div><button data-weekend="home">${actionArt("home")}回家看看月团团</button></section>`;
    bindTap(root.querySelector("button"), home);
    sound.say(weekendEndings[r.level - 4]);
  }
  function hide() {
    flush();
    if (held) {
      if (q().type === "catch") d().basketX = held.snapshot.basketX;
      else w.drafts[w.stage] = held.snapshot;
      held = null;
    }
    persist();
  }
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", hide);
  show();
  raf = requestAnimationFrame(tick);
  return () => {
    flush();
    dead = true;
    clearTimeout(undoGuideTimer);
    clearTimeout(gestureGuideTimer);
    cancelAnimationFrame(raf);
    held = null;
    sound.stop();
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", hide);
  };
}
