// Shared cartoon wolf: the rendered body and the moving collision target use one pose.
export const isWolfLaunch = (level, q) => q?.route === "launch" && level !== 35;
export function wolfPose(time = 0, dodge = 0) {
  const phase = (time * Math.PI) / 2.4;
  const travel = Math.sin(phase);
  return {
    x: 780 + 34 * travel + 16 * dodge,
    y: 365,
    step: 10 * Math.sin(phase * 5),
    lean: 13 * dodge,
    watching: dodge > 0.08,
    rx: 76,
    ry: 85,
  };
}
export const WOLF_PIVOT_Y = -20;
export const WOLF_CRATE = { x: 505, y: 330, w: 82, h: 130 };
export function wolfCollisionPose(p, age = -1) {
  const r = wolfReaction(age, p.x, p.lean);
  return {
    x: p.x + r.recoil + r.shake,
    y: p.y + WOLF_PIVOT_Y - r.lift + (r.sit ? 16 : 0),
    angle: r.spin + p.lean + (age > 1.65 ? r.shake : 0),
    sx: r.sx,
    sy: r.sy,
    sit: r.sit,
    airborne: r.lift > 4,
    rx: 100,
    ry: 160,
  };
}
export function movingWolfHit(a, b, oldTarget, target) {
  if (target.angle !== undefined) {
    const steps = Math.max(
      2,
      Math.ceil(
        (Math.hypot(b.x - a.x, b.y - a.y) +
          Math.hypot(target.x - oldTarget.x, target.y - oldTarget.y)) /
          8 +
          Math.abs(target.angle - oldTarget.angle) / 5,
      ),
    );
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        lerp = (x, y) => x + (y - x) * t,
        angle = (-lerp(oldTarget.angle, target.angle) * Math.PI) / 180,
        x = lerp(a.x, b.x) - lerp(oldTarget.x, target.x),
        y = lerp(a.y, b.y) - lerp(oldTarget.y, target.y) - 25,
        lx =
          (x * Math.cos(angle) - y * Math.sin(angle)) /
          lerp(oldTarget.sx, target.sx),
        ly =
          (x * Math.sin(angle) + y * Math.cos(angle) + 25) /
          lerp(oldTarget.sy, target.sy);
      // Whole head, ears, paws and body, plus the visible tail; small finger/flight tolerance.
      const seated = t < 0.5 ? oldTarget.sit : target.sit,
        foot = seated ? 74 : 28,
        fy = seated ? 106 : 124,
        ellipse = (cx, cy, rx, ry) =>
          ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1;
      if (
        ellipse(0, -46, 67, 68) ||
        ellipse(0, 47, 62, 76) ||
        (ly >= -151 &&
          ly <= -94 &&
          lx >= -31 - (ly + 144) * 0.32 &&
          lx <= 35 + (ly + 144) * 0.3) ||
        (Math.abs(lx) <= 65 && ly >= -106 && ly <= -90) ||
        (Math.abs(lx) >= 30 && Math.abs(lx) <= 58 && ly >= -132 && ly <= -79) ||
        Math.hypot(lx - foot, ly - fy) <= 26 ||
        Math.hypot(lx + foot, ly - fy) <= 26 ||
        Math.hypot(lx - 58, ly - 73) <= 29 ||
        Math.hypot(lx + 58, ly - 73) <= 29 ||
        Math.hypot(lx - 100, ly - 60) <= 39 ||
        ((oldTarget.airborne || target.airborne) &&
          Math.hypot(Math.abs(lx) - 94, ly - 20) <= 30)
      )
        return true;
    }
    return false;
  }
  const u = {
      x: (a.x - oldTarget.x) / target.rx,
      y: (a.y - oldTarget.y) / target.ry,
    },
    v = { x: (b.x - target.x) / target.rx, y: (b.y - target.y) / target.ry },
    dx = v.x - u.x,
    dy = v.y - u.y,
    t = Math.max(
      0,
      Math.min(1, -(u.x * dx + u.y * dy) / (dx * dx + dy * dy || 1)),
    );
  return Math.hypot(u.x + t * dx, u.y + t * dy) <= 1;
}
export function segmentBox(a, b, box) {
  let lo = 0,
    hi = 1;
  for (const axis of ["x", "y"]) {
    const delta = b[axis] - a[axis],
      min = box[axis],
      max = min + box[axis === "x" ? "w" : "h"];
    if (!delta) {
      if (a[axis] < min || a[axis] > max) return false;
      continue;
    }
    const t1 = (min - a[axis]) / delta,
      t2 = (max - a[axis]) / delta;
    lo = Math.max(lo, Math.min(t1, t2));
    hi = Math.min(hi, Math.max(t1, t2));
    if (lo > hi) return false;
  }
  return true;
}

export function wolfReaction(age = -1, x = 795, lean = 0) {
  if (age < 0 || age >= 2.1)
    return {
      recoil: 0,
      lift: 0,
      spin: 0,
      sx: 1,
      sy: 1,
      soot: false,
      sit: false,
      hat: 0,
      shake: 0,
    };
  const fly = Math.max(0, Math.min(1, (age - 0.1) / 0.65)),
    arc = Math.sin(Math.PI * fly),
    squash = age < 0.16 ? Math.sin((age / 0.16) * Math.PI) * 0.18 : 0,
    sit = age >= 0.75 && age < 1.75;
  const spin =
      110 * arc + (age < 0.16 ? 14 * Math.sin((age / 0.16) * Math.PI) : 0),
    radians = ((spin + lean) * Math.PI) / 180,
    extent =
      125 * Math.abs(Math.cos(radians)) +
      165 * Math.abs(Math.sin(radians)) +
      12 * arc,
    recoil = Math.min(28 * arc, 990 - x - extent);
  return {
    recoil,
    lift: 82 * arc + (age < 0.16 ? 16 * Math.sin((age / 0.16) * Math.PI) : 0),
    spin,
    sx: 1 - squash,
    sy: 1 + squash,
    soot: age >= 0.12 && age < 1.94,
    sit,
    hat: 80 * Math.sin(Math.PI * Math.min(1, age / 0.78)),
    shake:
      age >= 1.65 ? (Math.sin((age - 1.65) * 60) * 8 * (2.1 - age)) / 0.45 : 0,
  };
}
const wrap = (x, y, b) => `<g transform="translate(${x} ${y})">${b}</g>`;
export function wolfArt(pose, age = -1, won = false) {
  const r = wolfReaction(age, pose.x, pose.lean),
    fur = r.soot ? "#555962" : "#8997a7",
    edge = r.soot ? "#292f39" : "#455667",
    muzzle = r.soot ? "#9d9a92" : "#ede2cc",
    belly = r.soot ? "#696b70" : "#bac2c9",
    airborne = r.lift > 4,
    step = age < 0 && !won ? pose.step : 0,
    sit = r.sit,
    surprise = age >= 0 && age < 1.65,
    blink = sit && age > 1.23 && age < 1.36,
    arm = sit
      ? 0
      : surprise
        ? -58
        : age > 1.65
          ? Math.sin(age * 45) * 12
          : pose.watching
            ? -24
            : 0,
    paw = (x, y, rx = 23) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="13" fill="${fur}" stroke="${edge}" stroke-width="4"/><path d="M${x - 8} ${y - 2}v8m9-9v9" stroke="${r.soot ? "#aaa69d" : edge}" stroke-width="2.5" stroke-linecap="round"/>`,
    leg = (x, k) =>
      `<g data-wolf-leg="${k}" transform="rotate(${airborne ? (k ? 22 : -22) : 0} ${x} 70) translate(0 ${sit ? -5 : Math.min(0, step * (k ? 1 : -1))})"><path d="M${x - 13} 66Q${sit ? x * 2.64 : x - 18} 91 ${sit ? x * 2.64 - 14 : x - 14} ${sit ? 105 : 119}H${sit ? x * 2.64 + 14 : x + 14}Q${sit ? x * 2.64 + 20 : x + 14} 90 ${x + 13} 68" fill="${fur}" stroke="${edge}" stroke-width="4"/>${paw(sit ? x * 2.64 : x, sit ? 111 : 124)}</g>`,
    hand = (side) =>
      `<g transform="rotate(${side * arm} ${side * 40} 17)"><path d="M${side * 42} 14Q${side * 68} ${sit ? 73 : 33} ${side * (sit ? 32 : 58)} ${sit ? 82 : 70}" fill="none" stroke="${edge}" stroke-width="23" stroke-linecap="round"/><path d="M${side * 42} 14Q${side * 68} ${sit ? 73 : 33} ${side * (sit ? 32 : 58)} ${sit ? 82 : 70}" fill="none" stroke="${fur}" stroke-width="15" stroke-linecap="round"/>${paw(side * (sit ? 32 : 58), sit ? 85 : 73, sit ? 17 : 23)}</g>`;
  const shadow = `<ellipse data-wolf-shadow cx="${pose.x}" cy="${pose.y + 110}" rx="${airborne ? 46 : 65}" ry="${airborne ? 9 : 13}" fill="#758969" opacity="${airborne ? 0.2 : 0.33}"/>`;
  const body = `<g data-wolf-body transform="translate(${r.recoil + r.shake} ${-r.lift + (sit ? 16 : 0)}) rotate(${r.spin + pose.lean + (age > 1.65 ? r.shake : 0)} 0 25) scale(${r.sx} ${r.sy})"><path d="M39 65Q99 93 102 27L116 40L109 16L121 23Q123 95 70 106L37 89" fill="${fur}" stroke="${edge}" stroke-width="4"/><path d="M101 27L116 40L109 16L121 23L117 59L100 53Z" fill="${muzzle}"/>${leg(-28, 0)}${leg(28, 1)}<path d="M-40 0Q-59 31-46 86Q0 112 46 86Q58 27 39 0Z" fill="${fur}" stroke="${edge}" stroke-width="4"/><ellipse cy="52" rx="30" ry="40" fill="${belly}"/>${pose.reaching ? "" : hand(-1)}${hand(1)}<path d="M-49-38L-54-126L-17-91L15-91L49-126L53-40" fill="${fur}" stroke="${edge}" stroke-width="4"/><path d="M-44-110L-40-78L-24-88M40-110L22-89L40-78" fill="#bf9da7"/><path d="M-51-66Q-67-47-52-27L-65-17L-49-17L-56-3L-39-7Q0 28 40-7L56-3L49-17L65-17L52-27Q67-48 50-65Q0-91-51-66Z" fill="${fur}" stroke="${edge}" stroke-width="4"/><path d="M-36-30Q-27-48-8-28L0-19L8-28Q28-48 37-30L50-10Q22 20 0 9Q-24 20-50-10Z" fill="${muzzle}"/>
  ${[-1, 1].map((k) => (blink ? `<path d="M${k * 22 - 10}-48h20" stroke="#fff5df" stroke-width="5" stroke-linecap="round"/>` : `<ellipse cx="${k * 22}" cy="-49" rx="${surprise ? 14 : 12}" ry="${surprise ? 20 : 17}" fill="#fffaf0"/><ellipse cx="${k * 22 + (pose.watching ? -7 : -1)}" cy="-47" rx="${surprise ? 4 : 5.5}" ry="${surprise ? 7 : 10}" fill="#344252"/>`)).join("")}
  <path d="M-35 ${surprise ? -77 : -71}l22 ${surprise ? -5 : 5}M13 ${surprise ? -82 : -66}l22 ${surprise ? 5 : -5}" stroke="${r.soot ? "#d7d9dd" : edge}" stroke-width="5" stroke-linecap="round"/><path d="M-14-23Q0-31 14-23Q11-9 0-9Q-11-9-14-23" fill="#344252"/>
  ${sit ? '<ellipse cx="-12" cy="5" rx="7" ry="8" fill="#554e59"/>' : pose.watching ? '<ellipse cy="3" rx="9" ry="10" fill="#554e59"/>' : surprise ? '<ellipse cy="5" rx="13" ry="15" fill="#554e59"/><ellipse cy="12" rx="8" ry="5" fill="#d6a0a5"/>' : '<path d="M-21 2Q0 20 22 2" fill="none" stroke="#554e59" stroke-width="4" stroke-linecap="round"/>'}
  </g>`;
  // Hat flight is separate from the somersault so it remains legible and in frame.
  const hat = `<g data-wolf-hat transform="translate(${r.recoil * 0.6} ${-r.hat - r.lift * 0.25 + (sit ? 16 : 0)}) rotate(${age >= 0 ? Math.sin((Math.min(age, 1.1) * Math.PI) / 1.1) * 65 : pose.lean} 0 -100)"><path d="M-39-99L-25-144H29L42-99Z" fill="${r.soot ? "#71636c" : "#b48cae"}" stroke="#775e7d" stroke-width="4"/><path d="M-32-115H35" stroke="#f1c68b" stroke-width="8"/><path d="M-58-98H60" stroke="#775e7d" stroke-width="10" stroke-linecap="round"/></g>`;
  const smoke = sit
    ? `<g data-wolf-soot><circle cx="${-24 - (age - 0.75) * 76}" cy="${17 - (age - 0.75) * 22}" r="${5 + (age - 0.75) * 7}" fill="none" stroke="#999d9b" stroke-width="4" opacity=".7"/><circle cx="${-45 - (age - 0.75) * 85}" cy="${25 - (age - 0.75) * 35}" r="7" fill="none" stroke="#a9adaa" stroke-width="4"/></g>`
    : "";
  const dust =
    age > 1.65
      ? Array.from({ length: 7 }, (_, i) => {
          const a = i * 2.4,
            dist = 47 + (age - 1.65) * 100;
          return `<ellipse cx="${Math.cos(a) * dist}" cy="${42 + Math.sin(a) * dist * 0.6 - (age - 1.65) * 30}" rx="${7 + (i % 3) * 3}" ry="${5 + (i % 2) * 3}" fill="#92948e" opacity="${Math.max(0, (2.1 - age) * 1.5)}"/>`;
        }).join("")
      : "";
  return (
    shadow +
    `<g data-wolf data-wolf-age="${age.toFixed(3)}" data-wolf-lean="${pose.lean.toFixed(3)}" data-wolf-state="${r.soot ? "soot" : age >= 0 ? "react" : pose.watching ? "dodge" : "walk"}" transform="translate(${pose.x} ${pose.y + WOLF_PIVOT_Y})">${body}${hat}${smoke}${dust}</g>`
  );
}
export function wolfBlast(impact) {
  if (!impact || (impact.blastAge ?? impact.age) > 0.42) return "";
  const t = (impact.blastAge ?? impact.age) / 0.42,
    size = 14 + 52 * Math.sin(t * Math.PI * 0.8),
    alpha = 1 - t;
  return wrap(
    impact.point.x,
    impact.point.y,
    `<g data-wolf-blast opacity="${alpha}" transform="translate(${t * 30} 0)">${Array.from(
      { length: 7 },
      (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return `<circle cx="${Math.cos(a) * size * 0.6}" cy="${Math.sin(a) * size * 0.52}" r="${size * 0.47}" fill="${i % 2 ? "#ffd16e" : "#f4a363"}"/>`;
      },
    ).join("")}<circle r="${size * 0.49}" fill="#fff4c4"/>${Array.from(
      { length: 10 },
      (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return `<path d="M${Math.cos(a) * (size + 15)} ${Math.sin(a) * (size + 15)}l${Math.cos(a) * 13} ${Math.sin(a) * 13}" stroke="${["#e99558", "#e6c65e", "#97b77d"][i % 3]}" stroke-width="7" stroke-linecap="round"/>`;
      },
    ).join("")}</g>`,
  );
}
