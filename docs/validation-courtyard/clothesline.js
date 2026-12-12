import { dog } from "../../src/art.js";
import { gestureHand } from "../../src/interaction-art.js";
import { bindTap } from "../../src/direct-drag.js";
import * as sound from "../../src/audio.js";

const palette = ["#e89879", "#6ca4b5", "#a7ad71"];
const countWord = ["零", "一", "两", "三"];
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function clotheslineQuestion(count = 2, clipped = []) {
  return {
    count,
    clipped: [...clipped],
    prompt: `这里有${countWord[count]}条手帕。每条手帕的两个上角，各夹一个木夹吧。`,
  };
}

export function clotheslineDraft(question) {
  return {
    phase: "free", spread: 30, placements: [...question.clipped],
    pulls: 0, shakes: 0, attempts: [], hints: 0,
  };
}

function centerAt(index, count, spread) {
  return 490 + (index - (count - 1) / 2) * (167 + spread * 0.55);
}

function corners(question, spread) {
  return Array.from({length: question.count * 2}, (_, i) => ({
    x: centerAt(Math.floor(i / 2), question.count, spread) + (i % 2 ? 56 : -56),
    y: 136,
  }));
}

function peg(x, y, id, lifted = false) {
  return `<g data-peg="${id}" transform="translate(${x} ${y})">
    <rect x="-32" y="-36" width="64" height="74" fill="transparent"/>
    <g transform="rotate(${lifted ? -12 : -6})" stroke="#795439" stroke-width="3" stroke-linejoin="round">
    <path d="M-12 -27 Q-7 -32 -3 -25 L5 24 1 31 -5 23Z" fill="#e7bc7c"/>
    <path d="M12 -27 Q7 -32 3 -25 L-5 24 -1 31 5 23Z" fill="#cf985f"/>
    <circle r="6" fill="#efe1bd" stroke="#706b61"/></g></g>`;
}

function trayPosition(id) {
  return { x: 240 + id * 72, y: 362 };
}

export function mountClothesline(root, question, draft, { home, complete, onChange = () => {} }) {
  const board = root.querySelector("#yard"), scene = root.querySelector("#scene");
  const hand = root.querySelector("#guide"), next = root.querySelector("#next");
  const words = root.querySelector("#line");
  const ids = Array.from({length: question.count * 2 + 1}, (_, id) => id);
  let grip = null, timer, disposed = false, toneMark = null;

  function instruction() {
    if (draft.phase === "free") return "推一推右边的撑杆，和宾果一起把手帕拉开。";
    if (draft.phase === "math") return question.prompt;
    return "抓着绳环，上下摇一摇！宾果要钻到手帕下面啦。";
  }

  function say(line = instruction()) {
    words.textContent = line;
    sound.say(line);
  }

  function spread() {
    return grip?.kind === "post" ? grip.spread : draft.spread;
  }

  function position(id) {
    const slot = draft.placements[id];
    return Number.isInteger(slot) ? corners(question, spread())[slot] : trayPosition(id);
  }

  function guide() {
    hand.innerHTML = "";
    clearTimeout(timer);
    if (disposed || document.hidden || grip) return;
    timer = setTimeout(() => {
      if (disposed || grip || document.hidden) return;
      if (draft.phase === "math") {
        const loose = ids.find(id => !Number.isInteger(draft.placements[id]));
        const p = trayPosition(loose ?? 0);
        hand.innerHTML = gestureHand(p.x + 20, p.y + 12, 0, -40);
      } else {
        const x = 808 + spread();
        hand.innerHTML = gestureHand(x + 18, 226, draft.phase === "free" ? 35 : 0, draft.phase === "free" ? 0 : 40);
      }
    }, 650);
  }

  function render() {
    const phase = draft.phase, width = spread(), pole = 808 + width;
    const wave = phase === "wind" && grip?.kind === "rope" ? grip.wave : 0;
    const pins = phase === "math" || phase === "wind";
    const cloths = Array.from({length: question.count}, (_, i) => {
      const x = centerAt(i, question.count, width);
      return `<g data-cloth="${i}" transform="translate(${x} 136) skewX(${phase === "free" ? (width-30)/9 : wave/4})">
        <path d="M-60 0 Q0 5 60 0 L56 101 Q27 111 -1 104 T-58 103Z" fill="${palette[i]}" stroke="#635c51" stroke-width="3"/>
        <path d="M-54 82 Q-18 90 14 85 T54 83" stroke="#fff3cb" stroke-width="7" fill="none"/></g>`;
    }).join("");
    const ring = phase !== "math" ? `<g data-tool="${phase === "free" ? "post" : "rope"}">
      <rect x="${pole-38}" y="106" width="76" height="227" rx="23" fill="transparent"/>
      <path d="M${pole} 128V${201+wave}" stroke="#8a6040" stroke-width="9"/>
      <ellipse cx="${pole}" cy="${222+wave}" rx="24" ry="28" stroke="#754e32" stroke-width="9" fill="#f4d192"/>
      <ellipse cx="${pole}" cy="${222+wave}" rx="12" ry="15" fill="#f4efd9"/></g>` : "";
    scene.innerHTML = `<rect width="1000" height="480" rx="30" fill="#deede6"/>
      <path d="M0 303Q115 259 240 301T503 289T790 286T1000 281V480H0Z" fill="#bfd3ac"/>
      <path d="M0 429Q270 370 490 421T1000 394V480H0Z" fill="#a9c89c"/>
      <g fill="#ae8157" stroke="#805e43" stroke-width="4"><rect x="157" y="91" width="18" height="238" rx="7"/><rect x="${pole-8}" y="94" width="17" height="234" rx="7"/></g>
      <path d="M166 120 Q490 ${152+wave} ${pole} 120" fill="none" stroke="#78634c" stroke-width="6"/>
      <g transform="translate(${phase === "wind" ? 330+wave*2 : 34} ${phase === "wind" ? 174 : 224})"><svg width="121" height="154">${dog("bingo")}</svg></g>
      ${cloths}${ring}
      ${phase === "math" ? '<path d="M183 327 Q498 304 749 328 L735 407 Q447 424 197 405Z" fill="#c19a6a" stroke="#8d6948" stroke-width="4"/>' : ""}
      ${pins ? ids.map(id => {
        if (grip?.kind === "peg" && grip.peg === id && grip.moved) return "";
        if (phase === "wind" && !Number.isInteger(draft.placements[id])) return "";
        const p = position(id);
        return peg(p.x, p.y, id);
      }).join("") : ""}
      ${grip?.kind === "peg" && grip.moved ? peg(grip.preview.x, grip.preview.y, grip.peg, true) : ""}
      ${toneMark ? `<circle cx="${toneMark.x}" cy="${toneMark.y}" r="28" stroke="#fff1c7" stroke-width="4" fill="none"/>` : ""}`;
    next.hidden = phase === "free" ? !draft.pulls : phase === "wind" ? !draft.shakes : false;
    next.dataset.phase = phase;
  }

  function point(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(board.getScreenCTM().inverse());
  }

  function down(e) {
    if (disposed || grip || !e.isPrimary || e.button !== 0) return;
    const el = e.target.closest("[data-peg], [data-tool]");
    if (!el) return;
    const kind = el.dataset.tool || "peg";
    if (kind === "peg" && draft.phase !== "math") return;
    e.preventDefault();
    const p = point(e), id = Number(el.dataset.peg);
    grip = { kind, id:e.pointerId, peg:id, start:p, origin:kind === "peg" ? position(id) : p,
      spread:draft.spread, wave:0, moved:false };
    toneMark = null;
    clearTimeout(timer);
    hand.innerHTML = "";
    board.setPointerCapture(e.pointerId);
    sound.unlock();
  }

  function motion(e) {
    if (!grip || grip.id !== e.pointerId) return;
    const p = point(e), dx = p.x-grip.start.x, dy = p.y-grip.start.y;
    grip.moved ||= Math.hypot(dx,dy) >= 10;
    if (grip.kind === "post") grip.spread = clamp(draft.spread + dx, -30, 112);
    if (grip.kind === "rope") grip.wave = clamp(dy, -40, 55);
    if (grip.kind === "peg") {
      // The held peg sits above the finger. The same center selects and releases a corner.
      const pos = {x:clamp(grip.origin.x+dx,30,970), y:clamp(grip.origin.y+dy-34,35,447)};
      let best = 43;
      grip.slot = null;
      for (const [idx, corner] of corners(question,spread()).entries()) {
        if (draft.placements.some((slot,id) => id !== grip.peg && slot === idx)) continue;
        const dist = Math.hypot(pos.x-corner.x,pos.y-corner.y);
        if (dist < best) {best = dist; grip.slot = idx;}
      }
      grip.preview = grip.slot === null ? pos : corners(question,spread())[grip.slot];
    }
    render();
  }

  function clearGrip() {
    const id = grip?.id;
    grip = null;
    if (id !== undefined && board.hasPointerCapture(id)) board.releasePointerCapture(id);
  }

  function cancel(e) {
    if (!grip || (e?.pointerId !== undefined && grip.id !== e.pointerId)) return;
    clearGrip();
    render();
    guide();
  }

  function up(e) {
    if (!grip || grip.id !== e.pointerId) return;
    motion(e);
    const g = grip;
    if (g.kind === "peg" && g.moved) {
      if (g.slot !== null) draft.placements[g.peg] = g.slot;
      else if (g.preview.y >= 319 && g.preview.y <= 410 && g.preview.x >= 183 && g.preview.x <= 749) draft.placements[g.peg] = null;
    } else if (g.kind === "peg") {
      toneMark = position(g.peg);
    } else if (g.moved && g.kind === "post" && Math.abs(g.spread-draft.spread)>3) {
      draft.spread = g.spread;
      draft.pulls++;
    } else if (g.kind === "rope" && Math.abs(g.wave)>8) {
      draft.shakes++;
    }
    clearGrip(); render(); guide(); onChange(draft);
  }

  function advance() {
    if (disposed || grip || next.hidden) return;
    if (draft.phase === "free") draft.phase = "math";
    else if (draft.phase === "math") {
      const covered = new Set(draft.placements.filter(Number.isInteger));
      const correct = covered.size === question.count * 2;
      draft.attempts.push({correct, placed:[...draft.placements], hint:draft.hints});
      if (!correct) {
        say("再看看手帕。夹子可以拿下来，换个地方。");
        onChange(draft); guide(); return;
      }
      draft.phase = "wind";
    } else {complete(); return;}
    toneMark = null; onChange(draft); render(); guide(); say();
  }

  const listen = root.querySelector("#listen");
  bindTap(next, advance);
  bindTap(listen, () => {if (!grip) {say();guide();}});
  bindTap(root.querySelector("#home"), home);
  const events = {pointerdown:down,pointermove:motion,pointerup:up,pointercancel:cancel,lostpointercapture:cancel};
  for (const [kind,fn] of Object.entries(events)) board.addEventListener(kind,fn);
  const hide = () => {if(document.hidden){cancel();clearTimeout(timer);sound.stop();} else guide();};
  const prevent = e => e.preventDefault();
  for (const kind of ["selectstart","contextmenu","dragstart"]) root.addEventListener(kind,prevent);
  document.addEventListener("visibilitychange",hide);
  render();guide();say();
  return () => {
    disposed = true; clearTimeout(timer); clearGrip(); sound.stop();
    for(const [kind,fn] of Object.entries(events)) board.removeEventListener(kind,fn);
    for(const kind of ["selectstart","contextmenu","dragstart"]) root.removeEventListener(kind,prevent);
    document.removeEventListener("visibilitychange",hide);
  };
}
