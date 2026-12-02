// A small, deterministic-in-structure living pond: targets are actual food particles.
export function mountPond(canvas, { onFeed = () => {}, kind = () => 0 } = {}) {
  const ctx = canvas.getContext("2d");
  let frame,
    paused = false,
    last = 0,
    clock = 0,
    foods = [],
    ripples = [],
    disposed = false;
  const rand = (a, b) => a + Math.random() * (b - a);
  const fish = Array.from({ length: 9 }, (_, i) => ({
    x: rand(150, 850),
    y: rand(100, 470),
    angle: rand(0, 6.28),
    speed: rand(18, 28),
    size: i === 0 ? 30 : rand(17, 24),
    color: ["#edb773", "#e88d69", "#f4dfb2", "#f2f0d7"][i % 4],
    phase: rand(0, 6),
    target: null,
  }));
  function feedAt(x, y) {
    if (foods.length > 65) return;
    for (let i = 0; i < 5; i++)
      foods.push({
        x: Math.max(95, Math.min(905, x + rand(-24, 24))),
        y: Math.max(65, Math.min(505, y + rand(-20, 20))),
        kind: kind(),
        life: 24,
      });
    ripples.push({ x, y, age: 0 });
    onFeed({ x: Math.round(x), y: Math.round(y), kind: kind() });
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 1000,
      y = ((e.clientY - r.top) / r.height) * 570;
    if (((x - 500) / 420) ** 2 + ((y - 285) / 230) ** 2 < 1) feedAt(x, y);
  }
  canvas.addEventListener("pointerdown", point);
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "button");
  canvas.setAttribute("aria-label", "鱼池：点水面投喂，按回车在中央投喂");
  const key = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      feedAt(500, 285);
    }
  };
  canvas.addEventListener("keydown", key);
  const visibility = () => {
    paused = document.hidden;
    last = 0;
  };
  document.addEventListener("visibilitychange", visibility);
  function draw(t) {
    if (disposed) return;
    frame = requestAnimationFrame(draw);
    if (paused) return;
    const dt = Math.min((t - (last || t)) / 1000, 0.04);
    last = t;
    clock += dt;
    const ratio = Math.min(devicePixelRatio || 1, 2),
      w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 570, 0, 0);
    ctx.clearRect(0, 0, 1000, 570);
    ctx.fillStyle = "#b7d29b";
    ctx.fillRect(0, 0, 1000, 570);
    ctx.fillStyle = "#8bab88";
    ellipse(500, 294, 452, 251);
    ctx.fillStyle = "#e6d5ab";
    ellipse(500, 282, 448, 246);
    ctx.fillStyle = "#75b9bd";
    ellipse(500, 284, 428, 229);
    ctx.fillStyle = "#8bc8c8";
    ellipse(500, 275, 410, 216);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(500, 280, 417, 223, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = "#a7d8d0";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.ellipse(
        180 + i * 104,
        150 + (i % 3) * 110,
        60 + Math.sin(clock + i) * 9,
        13,
        0,
        0,
        Math.PI,
      );
      ctx.stroke();
    }
    for (const f of fish) {
      let target = null,
        best = Infinity;
      for (const p of foods) {
        let d = (p.x - f.x) ** 2 + (p.y - f.y) ** 2;
        if (d < best) {
          best = d;
          target = p;
        }
      }
      let desired;
      if (target) {
        desired = Math.atan2(target.y - f.y, target.x - f.x);
        if (best < 22 ** 2) {
          foods.splice(foods.indexOf(target), 1);
          ripples.push({ x: f.x, y: f.y, age: 0, small: true });
          target = null;
        }
      }
      if (!target) {
        desired = f.angle + Math.sin(clock * 0.7 + f.phase) * 0.03;
        if (((f.x - 500) / 370) ** 2 + ((f.y - 280) / 180) ** 2 > 1)
          desired = Math.atan2(280 - f.y, 500 - f.x);
      }
      let turn = Math.atan2(
        Math.sin(desired - f.angle),
        Math.cos(desired - f.angle),
      );
      f.angle += Math.max(-dt * 2.3, Math.min(dt * 2.3, turn));
      const speed = target ? 65 : f.speed;
      f.x += Math.cos(f.angle) * speed * dt;
      f.y += Math.sin(f.angle) * speed * dt;
      for (const other of fish)
        if (other !== f) {
          const dx = f.x - other.x,
            dy = f.y - other.y,
            d = Math.hypot(dx, dy);
          if (d > 0 && d < 27) {
            f.x += (dx / d) * dt * 13;
            f.y += (dy / d) * dt * 13;
          }
        }
      drawFish(f, clock);
    }
    for (const p of foods) {
      p.life -= dt;
      ctx.fillStyle = p.kind ? "#d6db86" : "#d1915c";
      ctx.beginPath();
      ctx.ellipse(
        p.x,
        p.y,
        p.kind ? 7 : 4,
        p.kind ? 3 : 4,
        Math.sin(p.x),
        0,
        6.28,
      );
      ctx.fill();
    }
    foods = foods.filter((p) => p.life > 0);
    for (const r of ripples) {
      r.age += dt;
      ctx.globalAlpha = Math.max(0, 1 - r.age / 1.5) * 0.65;
      ctx.strokeStyle = "#e2f4e6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(
        r.x,
        r.y,
        5 + r.age * (r.small ? 12 : 38),
        3 + r.age * 20,
        0,
        0,
        6.28,
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ripples = ripples.filter((r) => r.age < 1.5);
    ctx.restore();
    for (const [x, y, s] of [
      [130, 160, 1],
      [840, 440, 0.8],
      [770, 110, 0.7],
    ]) {
      ctx.fillStyle = "#5f9979";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, 33 * s, 0.3, 6.05);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#80b08a";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 23 * s, y - 16 * s);
      ctx.stroke();
      ctx.fillStyle = "#eab0ac";
      ellipse(x - 8, y - 10, 9 * s, 7 * s);
    }
    canvas.dataset.foodCount = foods.length;
    canvas.dataset.fishCount = fish.length;
  }
  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 6.28);
    ctx.fill();
  }
  function drawFish(f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    const s = f.size;
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = "#397d87";
    ellipse(6, 10, s * 1.5, s * 0.65);
    ctx.globalAlpha = 1;
    ctx.fillStyle = f.color;
    ctx.save();
    ctx.translate(-s * 0.8, 0);
    ctx.rotate(Math.sin(t * 9 + f.phase) * 0.3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-s * 0.9, -s * 0.65);
    ctx.quadraticCurveTo(-s * 0.45, 0, -s * 0.9, s * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = f.color;
    ellipse(0, 0, s * 1.2, s * 0.53);
    ctx.fillStyle = "#fff2d7";
    ellipse(s * 0.35, -s * 0.05, s * 0.47, s * 0.35);
    ctx.fillStyle = "#cf795d";
    ellipse(-s * 0.4, s * 0.02, s * 0.36, s * 0.4);
    ctx.fillStyle = "#355763";
    ellipse(s * 0.8, -s * 0.21, 2.6, 2.6);
    ctx.fillStyle = "#fdf1dc";
    ellipse(s * 0.83, -s * 0.24, 0.8, 0.8);
    ctx.restore();
  }
  frame = requestAnimationFrame(draw);
  return {
    destroy() {
      disposed = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", point);
      canvas.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", visibility);
    },
    feedAt,
  };
}
