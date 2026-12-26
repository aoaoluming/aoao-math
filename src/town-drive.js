import { valley, fitValley } from "./town-scenery.js";
import { bindTap } from "./direct-drag.js";
import { actionArt } from "./interaction-art.js";
import {
  driveIcon,
  bridgeIcon,
  roadway,
  driveGuide,
} from "./town-drive-art.js";
import {
  driveStart,
  driveMove,
  driveAt,
  followCar,
  sampleBridge,
  moveRoadBrick,
  laneWidth,
  threshold,
  opening,
} from "./town-drive-model.js";
import * as sound from "./audio.js";

const lines = {
  start: "左右移动小车，对准门洞，往上推。",
  open: "可以往前推，也可以往回拉。",
  blocked: "上面太矮了，换一辆小车试试。",
  pass: "往回拉，还能再开一遍。",
};
const key = (id, title, content) =>
  `<button data-drive-tool="${id}" aria-label="${title}">${content}</button>`;

// The workshop is detached, not destroyed. Its existing undo stack, camera
// and toolbar remain intact while the child tests a real or borrowed bridge.
export function mountDrive(
  workshop,
  { pieces, view, brick, save, commit, undo, canUndo, home, back, remembered },
) {
  const demo = !pieces().length;
  let sample = demo ? sampleBridge() : null;
  const sampleHistory = [];
  const world = () => sample ?? pieces();
  let car = driveStart(
    world(),
    demo ? { left: -6, bottom: 0 } : view,
    demo ? null : remembered,
  );
  if (demo) car = { ...car, lane: 3, left: 0 };
  const stage = document.createElement("section");
  stage.className = "atelier drive";
  stage.innerHTML = `<header>
    ${key("home", "回家", actionArt("home"))}
    <h1>${demo ? "小兔的试车桥" : "小镇试车"}</h1>
    ${key("short", "矮车", driveIcon())}${key("tall", "高车", driveIcon(true))}
    ${key("undo", "撤回搬砖", "↶")}${key("listen", "再听再看", actionArt("listen"))}
    ${key("build", "回到搭建", bridgeIcon + "<span>积木</span>")}
   </header>
   <main><svg viewBox="0 0 1080 570" aria-label="左右移车，往上推过门洞，往下拉回来" preserveAspectRatio="none">
    ${valley(true)}<g data-drive-world></g><g data-drive-guide pointer-events="none"></g>
   </svg></main><aside aria-live="polite"></aside>`;
  workshop.replaceWith(stage);
  const svg = stage.querySelector("svg[viewBox='0 0 1080 570']");
  const scene = svg.querySelector("[data-drive-world]"),
    hand = svg.querySelector("[data-drive-guide]");
  const label = stage.querySelector("aside");
  const unfit = fitValley(svg);
  const button = (id) => stage.querySelector('[data-drive-tool="' + id + '"]');
  let grip,
    timer,
    dead = false,
    frozen = false;
  const ready = () => !dead && !frozen && !document.hidden;
  function hasGate() {
    for (let x = car.left; x < car.left + 12; x++) {
      const { space, blocker } = opening(world(), x);
      if (blocker >= 0 && space > 0) return true;
    }
    return false;
  }
  const canSwitch = () =>
    car.tall && car.blocked >= 0 && world()[car.blocked]?.y > 0;
  const message = () =>
    canSwitch()
      ? lines.blocked
      : car.blocked >= 0
        ? "有点挤了，换个地方试试看。"
        : car.passed
          ? lines.pass
          : !hasGate()
            ? "点积木，回去接着搭。"
            : car.reached
              ? lines.open
              : opening(world(), car.lane).blocker < 0
                ? "拉小车到门洞前面，再往上推。"
                : !demo && car.travel === 0
                  ? "推着小车，穿过你搭的门洞吧！"
                  : lines.start;
  function paint(draft = car, preview = null) {
    scene.innerHTML = roadway(world(), draft, brick, grip, preview);
    svg.dataset.state =
      draft.blocked >= 0
        ? "blocked"
        : draft.passed
          ? "passed"
          : draft.reached
            ? "open"
            : "ready";
    svg.dataset.lane = String(draft.lane);
    svg.dataset.left = String(draft.left);
    svg.dataset.travel = String(draft.travel);
    svg.dataset.tall = String(draft.tall);
    svg.dataset.demo = String(demo);
    button("undo").disabled = demo ? !sampleHistory.length : !canUndo();
    button("short").setAttribute("aria-pressed", String(!draft.tall));
    button("tall").setAttribute("aria-pressed", String(draft.tall));
  }
  function pause() {
    clearTimeout(timer);
    hand.replaceChildren();
    stage
      .querySelectorAll(".drive-hint")
      .forEach((el) => el.classList.remove("drive-hint"));
  }
  function teach(delay = 5500) {
    pause();
    timer = setTimeout(() => {
      if (!ready() || grip) return;
      if (canSwitch()) button("short").classList.add("drive-hint");
      else if (!hasGate() && car.blocked < 0)
        button("build").classList.add("drive-hint");
      else hand.innerHTML = driveGuide(car, world());
    }, delay);
  }
  function describe(read = false) {
    label.textContent = message();
    if (read) sound.say(label.textContent, { preserveEffects: true });
    teach(read ? 220 : car.blocked >= 0 ? 1800 : 6000);
  }
  function persist() {
    if (!demo) {
      const { lane, left, travel, tall } = car;
      save({ lane, left, travel, tall, blocked: car.blocked >= 0 });
    }
  }
  function setCar(next, read = false) {
    const wasPassed = car.passed;
    car = followCar(world(), next);
    paint();
    if (car.blocked >= 0) sound.effect("carrot-thud");
    if (car.passed && !wasPassed) {
      sound.effect("bunny-ear");
      sound.say("开过去啦！再试一辆吧。", { preserveEffects: true });
    }
    persist();
    describe(read);
  }
  function afterEdit() {
    const next = driveAt(world(), car, car.lane, 0, true);
    sound.effect("place");
    setCar(next);
    if (!hasGate()) sound.say(message(), { preserveEffects: true });
  }
  function act(which) {
    if (!ready() || grip) return;
    sound.unlock();
    pause();
    sound.stopSpeech();
    if (which === "home") {
      home();
      return;
    }
    if (which === "build") {
      destroy();
      stage.replaceWith(workshop);
      back();
      return;
    }
    if (which === "listen") {
      describe(true);
      return;
    }
    if (which === "undo") {
      if (demo) sample = sampleHistory.pop() ?? sample;
      else undo();
      afterEdit();
      return;
    }
    const next = driveAt(
      world(),
      { ...car, tall: which === "tall" },
      car.lane,
      0,
      true,
    );
    sound.effect("pickup");
    setCar(next);
  }
  for (const b of stage.querySelectorAll("[data-drive-tool]"))
    bindTap(b, () => act(b.dataset.driveTool), { requireInside: true });
  const local = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
  function down(e) {
    if (!ready() || grip || !e.isPrimary || e.button !== 0) return;
    const pt = local(e),
      item = e.target.closest("[data-drive-brick]");
    const isCar = !!e.target.closest("[data-drive-car]");
    if (!item && !isCar && pt.y < threshold) return;
    e.preventDefault();
    pause();
    sound.unlock();
    sound.stopSpeech();
    grip = {
      id: e.pointerId,
      start: pt,
      index: item ? +item.dataset.driveBrick : -1,
      car: isCar,
      moved: false,
      x: e.clientX,
      y: e.clientY,
    };
    svg.setPointerCapture(e.pointerId);
    if (item || isCar) sound.effect("pickup");
  }
  function preview(e, release = false) {
    if (!grip || grip.id !== e.pointerId || !ready()) return;
    if (!svg.hasPointerCapture(e.pointerId)) {
      cancel(e);
      return;
    }
    const p = local(e),
      dx = p.x - grip.start.x,
      dy = p.y - grip.start.y;
    grip.moved ||=
      Math.hypot(e.clientX - grip.x, e.clientY - grip.y) >
      (grip.index >= 0 ? 14 : 7);
    if (grip.index >= 0) {
      const next = grip.moved
        ? moveRoadBrick(world(), grip.index, dx, p)
        : null;
      if (!release) {
        const piece = world()[grip.index];
        grip.moving = grip.moved
          ? {
              kind: piece.kind,
              x: (piece.x - car.left) * laneWidth + dx,
              y: threshold - (piece.y + 1) * laneWidth + dy,
            }
          : null;
        paint(grip.moved ? { ...car, blocked: -1, passed: false } : car, next);
      }
      return { next };
    }
    let draft = car;
    if (grip.car) {
      if (grip.moved) {
        draft = driveMove(world(), car, dx, dy, release, grip.last);
        grip.last = draft;
      }
    } else {
      // An empty-road touch first parks at the touched column. Use
      // the same collision and steering logic for the rest of its drag.
      const initial = driveAt(
        world(),
        car,
        car.left + Math.floor(grip.start.x / laneWidth),
        0,
      );
      draft = driveMove(world(), initial, dx, dy, release, grip.last);
      grip.last = draft;
    }
    if (!release) paint(draft);
    return { draft };
  }
  function clear() {
    const id = grip?.id;
    grip = null;
    if (id != null && svg.hasPointerCapture(id)) svg.releasePointerCapture(id);
  }
  function up(e) {
    const result = preview(e, true);
    if (!result) return;
    clear();
    if (result.next) {
      if (demo) {
        sampleHistory.push(sample);
        if (sampleHistory.length > 40) sampleHistory.shift();
        sample = result.next;
      } else commit(result.next);
      afterEdit();
    } else if (result.draft && result.draft !== car) {
      const newContact =
        result.draft.blocked >= 0 && car.blocked !== result.draft.blocked;
      setCar(result.draft);
      if (newContact) sound.say(message(), { preserveEffects: true });
    } else {
      paint();
      describe(true);
    }
  }
  function cancel(e) {
    if (e?.pointerId != null && e.pointerId !== grip?.id) return;
    clear();
    pause();
    if (ready()) {
      paint();
      teach(900);
    }
  }
  function hide() {
    cancel();
    if (document.hidden) sound.stop();
  }
  function freeze() {
    frozen = true;
    cancel();
    sound.stop();
  }
  function destroy() {
    dead = true;
    unfit();
    clear();
    pause();
    sound.stop();
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", hide);
    window.removeEventListener("aoao-storage-failed", freeze);
  }
  svg.onpointerdown = down;
  svg.onpointermove = (e) => preview(e);
  svg.onpointerup = up;
  svg.onlostpointercapture = svg.onpointercancel = cancel;
  window.addEventListener("aoao-storage-failed", freeze);
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", hide);
  paint();
  persist();
  describe(true);
  return destroy;
}
