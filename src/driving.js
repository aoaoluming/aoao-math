import { busArt } from "./world-art.js";
import * as sound from "./audio.js";

// Logical coordinates stay fixed across landscape tablet sizes.
export function mountDriving(
  host,
  { state, save, record, arrived, passengers = 6, distanceToStop = 4200, routeOffset = 0 },
) {
  const W = 1000,
    H = 600,
    finish = distanceToStop;
  state.roadTrip ??= { distance: 0, y: 330, bumps: 0 };
  const trip = state.roadTrip;
  host.innerHTML = `<canvas class="road-canvas" aria-label="公路、水洼和路障"></canvas>
    <div class="steer-bus">${busArt(passengers)}</div>
    <div class="road-progress" aria-label="到站进度"><span>🏡</span><div><i></i></div><span>🌳</span></div>
    <div class="road-controls"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="27"/><circle cx="36" cy="36" r="8"/><path d="M10 29L29 34M43 34L62 29M36 44V63"/></svg><div class="steer-demo"><span>☝</span><b>↕</b></div><div class="road-touch-track"><span class="lane-dot lane-one"></span><span class="lane-dot lane-two"></span><span class="lane-dot lane-three"></span><i><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M25 7L30 2L35 7M25 53L30 58L35 53" fill="none" stroke="#426e70" stroke-width="4"/><rect x="8" y="16" width="44" height="28" rx="7" fill="#f0c680" stroke="#426e70" stroke-width="3"/><path d="M15 22H44V32H15Z" fill="#bddfe0"/><circle cx="18" cy="45" r="5" fill="#426e70"/><circle cx="42" cy="45" r="5" fill="#426e70"/></svg></i></div></div>
    <button class="road-horn" aria-label="按喇叭"><svg viewBox="0 0 80 70" aria-hidden="true"><circle cx="22" cy="42" r="14"/><path d="M35 37H46L61 18V54L46 43H35Z"/><path d="M67 25Q77 35 67 45"/></svg></button>
    <div class="road-splash" aria-hidden="true"></div>`;
  host.classList.add("driving-play");
  const canvas = host.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const bus = host.querySelector(".steer-bus"),
    progress = host.querySelector(".road-progress i");
  let raf,
    last = 0,
    distanceSaved = trip.distance,
    pointer = null,
    lastInput = 0;
  let targetY = trip.y,
    running = false,
    done = trip.distance >= finish,
    cooldown = 0,
    stopped = false;
  const hit = new Set();
  const resize = new ResizeObserver(() => {
    const box = host.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = box.width * dpr;
    canvas.height = box.height * dpr;
  });
  resize.observe(host);
  const clamp = (y) => Math.max(222, Math.min(432, y));
  function input(e) {
    if (pointer !== null || done || e.target.closest("button")) return;
    pointer = {
      id: e.pointerId,
      y: e.clientY,
      busY: targetY,
      control: !!e.target.closest(".road-controls"),
    };
    host.setPointerCapture(e.pointerId);
    lastInput = performance.now();
    running = true;
    host.classList.add("has-steered");
    record("exploration", { action: "steer_start" });
  }
  function move(e) {
    if (pointer?.id !== e.pointerId) return;
    targetY = clamp(
      pointer.busY + ((e.clientY - pointer.y) / host.clientHeight) * H * 1.35,
    );
    if (pointer.control) {
      const box = host
        .querySelector(".road-touch-track")
        .getBoundingClientRect();
      targetY = clamp(222 + ((e.clientY - box.top) / box.height) * 210);
    }
    lastInput = performance.now();
  }
  function release(e) {
    if (pointer?.id !== e.pointerId) return;
    pointer = null;
    lastInput = performance.now();
    save();
  }
  host.addEventListener("pointerdown", input);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", release);
  host.addEventListener("pointercancel", release);
  host.addEventListener("lostpointercapture", release);
  host.querySelector(".road-horn").onclick = () => {
    sound.effect("horn");
    bus.animate(
      [
        { transform: "rotate(0)" },
        { transform: "rotate(-3deg)" },
        { transform: "rotate(0)" },
      ],
      { duration: 350 },
    );
  };
  function shape(color, draw) {
    ctx.fillStyle = color;
    ctx.beginPath();
    draw();
    ctx.fill();
  }
  function ellipse(x, y, rx, ry, c) {
    shape(c, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
  }
  function rect(x, y, w, h, c, r = 0) {
    shape(c, () => ctx.roundRect(x, y, w, h, r));
  }
  function tree(x, y, s = 1) {
    rect(x - 5 * s, y, 10 * s, 47 * s, "#997754", 4);
    ellipse(x, y - 12 * s, 36 * s, 38 * s, "#6b9e81");
    ellipse(x - 22 * s, y, 25 * s, 27 * s, "#85b28a");
    ellipse(x + 22 * s, y + 1 * s, 29 * s, 31 * s, "#91bb88");
  }
  function paint(t) {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    rect(0, 0, W, H, "#c2e2e3");
    ellipse(850, 55, 34, 34, "#fff3bf");
    for (let i = 0; i < 5; i++) {
      const x =
        ((((i * 255 - trip.distance * 0.11) % 1250) + 1250) % 1250) - 120;
      ellipse(x, 51 + (i % 2) * 25, 68, 15, "#eff6ea");
      ellipse(x + 15, 40 + (i % 2) * 25, 33, 22, "#eff6ea");
    }
    shape("#a7c9a5", () => {
      ctx.moveTo(0, 180);
      for (let x = 0; x <= 1000; x += 20)
        ctx.lineTo(x, 130 + Math.sin((x + trip.distance * 0.1) / 190) * 28);
      ctx.lineTo(1000, 200);
      ctx.lineTo(0, 200);
    });
    rect(0, 165, W, 370, "#afd09b");
    for (let i = 0; i < 7; i++) {
      const x =
        ((((i * 240 - trip.distance * 0.35) % 1680) + 1680) % 1680) - 180;
      tree(x, 135, 0.8);
    }
    // Soft raised verges, three generously spaced lanes.
    rect(0, 190, W, 295, "#e8ddbd");
    rect(0, 202, W, 270, "#7f9296");
    ctx.strokeStyle = "#e9ead8";
    ctx.lineWidth = 5;
    ctx.setLineDash([42, 39]);
    ctx.lineDashOffset = trip.distance * 1.4;
    for (const y of [280, 380]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    rect(0, 200, W, 5, "#f4edcf");
    rect(0, 471, W, 5, "#f4edcf");
    for (let i = 0; i < 16; i++) {
      const travel = -250 + i * 240,
        x = 1000 - (trip.distance - travel);
      if (x < -80 || x > 1100) continue;
      const lane = [0, 2, 1, 0, 1, 2, 0, 2][(i + routeOffset) % 8],
        y = 230 + lane * 100,
        puddle = i % 3 !== 1;
      if (puddle) {
        ellipse(x, y + 12, 50, 17, "#5f8795");
        ellipse(x, y + 9, 43, 13, "#a8d8db");
        ellipse(x - 10, y + 5, 17, 3, "#d8f1eb");
      } else {
        rect(x - 30, y + 18, 60, 12, "#bc745a", 6);
        shape("#edab71", () => {
          ctx.moveTo(x, y - 37);
          ctx.lineTo(x - 22, y + 21);
          ctx.lineTo(x + 22, y + 21);
        });
        shape("#fff0cf", () => {
          ctx.moveTo(x - 8, y - 15);
          ctx.lineTo(x + 8, y - 15);
          ctx.lineTo(x + 13, y - 2);
          ctx.lineTo(x - 13, y - 2);
        });
      }
      if (
        x > 135 &&
        x < 325 &&
        Math.abs(trip.y - y) < 42 &&
        !hit.has(i) &&
        !done
      ) {
        hit.add(i);
        trip.bumps++;
        cooldown = 0.7;
        sound.effect(puddle ? "water" : "pop");
        host.querySelector(".road-splash").animate(
          [
            { opacity: 0, transform: "scale(.4)" },
            { opacity: 0.8, transform: "scale(1.2)" },
            { opacity: 0, transform: "scale(1.5)" },
          ],
          { duration: 650 },
        );
        record("exploration", {
          action: "road_bump",
          obstacle: puddle ? "puddle" : "cone",
        });
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 165 - trip.distance * 0.8) % 1485) + 1485) % 1485) - 90;
      ellipse(x, 505, 12, 4, "#8bb181");
    }
    // Destination comes into view near the end, without an abrupt screen cut.
    if (trip.distance > finish - 600) {
      const x = 1000 - (trip.distance - (finish - 600));
      rect(x, 90, 9, 108, "#9d8067", 3);
      rect(x - 50, 60, 110, 65, "#f7eccd", 14);
      ctx.fillStyle = "#527e72";
      ctx.font = "bold 38px sans-serif";
      ctx.fillText("P", x - 9, 105);
      tree(x + 120, 130, 1.1);
    }
    bus.style.left = "12%";
    bus.style.top = ((trip.y - 63) / H) * 100 + "%";
    bus.style.setProperty("--road-tilt", (targetY - trip.y) * 0.07 + "deg");
    bus.classList.toggle("rolling", running && !done);
    host.classList.toggle("waiting-input", !running && !done);
    progress.style.width = (trip.distance / finish) * 100 + "%";
    host.querySelector(".road-touch-track i").style.top =
      ((trip.y - 222) / 210) * 72 + 14 + "%";
  }
  function tick(t) {
    if (stopped) return;
    const dt = Math.min((t - (last || t)) / 1000, 0.04);
    last = t;
    if (!document.hidden) {
      if (pointer === null && t - lastInput > 5000) running = false;
      trip.y += (targetY - trip.y) * Math.min(1, dt * 15);
      if (running && !done) {
        cooldown = Math.max(0, cooldown - dt);
        trip.distance = Math.min(
          finish,
          trip.distance + dt * (cooldown ? 48 : 110),
        );
        if (trip.distance - distanceSaved > 220) {
          distanceSaved = trip.distance;
          save();
        }
        if (trip.distance >= finish) {
          done = true;
          running = false;
          save();
          arrived();
        }
      }
    } else {
      running = false;
      pointer = null;
    }
    paint(t);
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  if (done) arrived();
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    resize.disconnect();
    host.classList.remove("driving-play");
    host.removeEventListener("pointerdown", input);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerup", release);
    host.removeEventListener("pointercancel", release);
    host.removeEventListener("lostpointercapture", release);
  };
}
