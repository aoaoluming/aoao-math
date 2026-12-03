import * as sound from "./audio.js";

const wool =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#bdaed0" stroke="#78698e" stroke-width="4"/><path d="M11 36Q30 20 54 25M17 46Q31 33 51 34M20 16Q33 12 44 22" fill="none" stroke="#f4e7ec" stroke-width="4" stroke-linecap="round"/></svg>';
const wind =
  '<svg viewBox="0 0 76 101" aria-hidden="true"><path d="M38 46v49" fill="none" stroke="#99869b" stroke-width="6" stroke-linecap="round"/><g class="moon-wind-leaves"><path d="M38 41Q16 26 27 9Q50 12 42 37Z" fill="#e8af68"/><path d="M38 41Q53 19 70 30Q67 53 42 45Z" fill="#f4cd78"/><path d="M38 41Q60 56 49 73Q26 70 34 45Z" fill="#e3a782"/><path d="M38 41Q23 63 6 52Q9 29 34 37Z" fill="#edd3a0"/><circle cx="38" cy="41" r="7" fill="#fff1c9" stroke="#967657" stroke-width="3"/></g></svg>';
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export function mountMoonToys(stage, { act, log, canPlay }) {
  const makeButton = (name, label, art) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = name;
    el.ariaLabel = label;
    el.innerHTML = art;
    stage.append(el);
    return el;
  };
  const wheel = makeButton("moon-toy", "拨转月面风车", wind);
  const ball = makeButton("moon-ball", "滚球给月团团", wool);
  const leaves = wheel.querySelector(".moon-wind-leaves");
  const eye = stage.querySelector(".bunny-foot.left");
  const name = stage.querySelector(".pet-name");

  let held = null,
    angle = 0,
    ballX = null,
    wheelFrame = 0,
    ballFrame = 0;
  let lastPointerRelease = -Infinity;
  let rolling = false,
    volley = 0,
    ballAngle = 0,
    destroyed = false;

  function bounds() {
    const area = stage.getBoundingClientRect(),
      r = ball.offsetWidth / 2;
    const obstructions = [eye, name]
      .filter(Boolean)
      .map((el) => el.getBoundingClientRect().left);
    const stop = obstructions.length
      ? Math.min(...obstructions) - area.left - r - 9
      : area.width * 0.29;
    const start = r + Math.max(29, area.width * 0.094);
    return { area, start, meet: Math.max(start + 8, stop), left: r + 11 };
  }

  function drawBall(x) {
    if (ballX !== null) ballAngle += (x - ballX) * 2.4;
    ballX = x;
    ball.style.left = `${x}px`;
    ball.firstElementChild.style.transform = `rotate(${ballAngle % 360}deg)`;
  }
  const resize = new ResizeObserver(() => {
    if (held || rolling || destroyed) return;
    const place = bounds();
    drawBall(clamp(ballX ?? place.start, place.left, place.meet));
  });
  resize.observe(stage);
  drawBall(bounds().start);

  function drawWheel() {
    leaves.style.transform = `rotate(${angle % 360}deg)`;
  }

  function cancelBall() {
    cancelAnimationFrame(ballFrame);
    ballFrame = 0;
    rolling = false;
    ball.classList.remove("rolling");
  }

  function glide(x, ms, done) {
    const start = performance.now(),
      from = ballX;
    rolling = true;
    ball.classList.add("rolling");
    const tick = (time) => {
      const ratio = clamp((time - start) / ms, 0, 1);
      drawBall(from + (x - from) * (1 - (1 - ratio) ** 2));
      if (ratio < 1) ballFrame = requestAnimationFrame(tick);
      else {
        cancelBall();
        if (!destroyed) done?.();
      }
    };
    ballFrame = requestAnimationFrame(tick);
  }

  function spin(power) {
    if (!canPlay() || destroyed) return;
    cancelAnimationFrame(wheelFrame);
    const from = angle,
      t = performance.now(),
      ms = 600 + Math.min(550, Math.abs(power) * 2.1);
    act("toy-gaze", ms + 320);
    sound.effect("sparkle");
    log("pet_interact", { part: "windmill", action: "spin" });
    function tick(now) {
      const u = clamp((now - t) / ms, 0, 1);
      angle = from + power * (1 - (1 - u) ** 3);
      drawWheel();
      wheelFrame = u < 1 ? requestAnimationFrame(tick) : 0;
    }
    wheelFrame = requestAnimationFrame(tick);
  }

  function roll() {
    if (!canPlay() || destroyed) return;
    cancelBall();
    const place = bounds();
    act("toy-watch", 740);
    sound.effect("roll");
    log("pet_interact", { part: "wool-ball", action: "roll" });
    glide(place.meet, 430, () => {
      if (!canPlay()) return;
      act("toy-paw", 940);
      sound.effect(volley % 2 ? "bunny-belly" : "bunny-face");
      const jitter = [0, 9, -2][volley++ % 3];
      glide(place.meet, 125, () => {
        glide(
          Math.min(place.start + jitter, place.meet - 10),
          480 + (volley % 3) * 100,
        );
      });
    });
  }

  function pointerAngle(e) {
    const box = leaves.getBoundingClientRect();
    return (
      (Math.atan2(
        e.clientY - box.top - box.height / 2,
        e.clientX - box.left - box.width / 2,
      ) *
        180) /
      Math.PI
    );
  }

  function down(e) {
    if (held || e.button !== 0 || !canPlay()) return;
    const toy = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();
    sound.unlock();
    if (toy === ball) cancelBall();
    else {
      cancelAnimationFrame(wheelFrame);
      wheelFrame = 0;
    }
    held = {
      toy,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      angular: pointerAngle(e),
      angle,
      ballX,
      moved: false,
      delta: 0,
      at: performance.now(),
    };
    toy.setPointerCapture(e.pointerId);
  }

  function move(e) {
    if (held?.id !== e.pointerId) return;
    const h = held,
      dx = e.clientX - h.lastX,
      dy = e.clientY - h.lastY;
    h.moved ||= Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8;
    if (!h.moved) return;
    if (h.toy === wheel) {
      const angular = pointerAngle(e);
      const delta = clamp(((angular - h.angular + 540) % 360) - 180, -60, 60);
      angle += Math.abs(delta) > 1 ? delta : dx * 1.6 + dy;
      h.delta = delta || dx * 1.6 + dy;
      h.angular = angular;
      drawWheel();
    } else {
      const range = bounds();
      drawBall(clamp(h.ballX + e.clientX - h.x, range.left, range.meet));
    }
    h.lastX = e.clientX;
    h.lastY = e.clientY;
    h.at = performance.now();
  }

  function release(e) {
    if (held?.id !== e.pointerId) return;
    lastPointerRelease = performance.now();
    const h = held;
    held = null;
    if (h.toy === wheel) {
      const velocity = performance.now() - h.at < 130 ? h.delta : 0;
      spin(
        h.moved
          ? Math.sign(velocity || angle - h.angle || 1) *
              (36 + Math.min(240, Math.abs(velocity) * 6))
          : 112,
      );
    } else if (!h.moved || e.clientX - h.x > 5) {
      roll();
    } else if (h.moved) {
      sound.effect("place");
    }
  }

  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    if (h.toy === wheel) {
      angle = h.angle;
      drawWheel();
    } else drawBall(h.ballX);
  }

  for (const [el, action] of [
    [wheel, () => spin(112)],
    [ball, roll],
  ]) {
    el.onpointerdown = down;
    el.onpointermove = move;
    el.onpointerup = release;
    el.onpointercancel = cancel;
    el.onlostpointercapture = cancel;
    el.onclick = (e) => {
      if (e.detail === 0 && performance.now() - lastPointerRelease > 500) {
        sound.unlock();
        action();
      }
    };
  }

  function stop() {
    cancelBall();
    cancelAnimationFrame(wheelFrame);
    wheelFrame = 0;
    if (held) {
      const { toy, id } = held;
      cancel({ pointerId: id });
      if (toy.hasPointerCapture(id)) toy.releasePointerCapture(id);
    }
  }
  const hide = () => {
    if (document.hidden) stop();
  };
  document.addEventListener("visibilitychange", hide);
  return {
    busy: () => !!held || rolling || !!wheelFrame,
    pointerActive: () => !!held,
    stop,
    destroy() {
      destroyed = true;
      stop();
      resize.disconnect();
      document.removeEventListener("visibilitychange", hide);
      wheel.remove();
      ball.remove();
    },
  };
}
