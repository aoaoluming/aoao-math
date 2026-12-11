import { familyVariants, familyActionDraft } from "./family-games-model.js";
import { familyMoreArt } from "./family-games-more-art.js";
import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import { fishSpots, crankCenter, TAU } from "./family-games-actions.js";
export const familyAt = (x, y, b) =>
  `<g transform="translate(${x} ${y})">${b}</g>`;
const edge = "#8d8378";
export function familyItem(route, x = 0, y = 0, scale = 1, variant = 0) {
  const color = ["#96bdc9", "#e3afb9", "#c1acd0", "#a8c19b"][variant % 4];
  let body = "";
  if (route === "fish")
    body = `<path d="M-30 0L-53-22V22Z" fill="${color}" stroke="${edge}" stroke-width="3"/><ellipse rx="37" ry="24" fill="${color}" stroke="${edge}" stroke-width="3"/>${variant % 2 ? '<path d="M-20-12l5 25m8-30l5 31" fill="none" stroke="#f5e9c9" stroke-width="4"/>' : '<circle cx="-17" cy="-8" r="4" fill="#f5e9c9"/><circle cx="-6" cy="11" r="4" fill="#f5e9c9"/>'}<circle cx="20" cy="-6" r="4" fill="#526371"/><path d="M4 12q10 6 20-2" fill="none" stroke="#526371" stroke-width="3"/>`;
  else if (route === "bowl")
    body =
      '<path d="M-20 35Q-36 15-16-9L-12-30Q0-43 12-30L16-9Q36 15 20 35Z" fill="#fff4d8" stroke="#a68f76" stroke-width="4"/><path d="M-15-8h30m-28 8h26" stroke="#cf959b" stroke-width="5"/>';
  else if (route === "plane")
    body =
      '<rect x="-29" y="-22" width="58" height="44" rx="7" fill="#fff0cb" stroke="#a98f72" stroke-width="4"/><path d="M-28-18L0 3L28-18" fill="none" stroke="#a98f72" stroke-width="3"/>';
  else if (route === "pan")
    body =
      '<ellipse rx="32" ry="22" fill="#e8bc75" stroke="#af895d" stroke-width="4"/><ellipse cy="-5" rx="25" ry="13" fill="#f1ce8c"/><rect x="-9" y="-13" width="18" height="12" rx="4" fill="#fff1b6"/>';
  else if (route === "bead") {
    const outline =
      variant % 3 === 1
        ? '<path d="M0-28Q13-39 19-24Q38-25 30-8Q43 8 25 15Q24 34 7 26Q-8 43-19 23Q-39 23-29 5Q-44-8-24-18Q-23-38-6-27Z"/>'
        : variant % 3 === 2
          ? '<path d="M0 28Q-42 4-24-20Q-10-35 0-15Q13-35 27-18Q42 6 0 28Z"/>'
          : '<circle r="28"/>';
    body = `<g fill="${color}" stroke="${edge}" stroke-width="4">${outline}</g><circle r="6" fill="#fff4dc" stroke="#a18e81" stroke-width="2"/>`;
  } else if (route === "ramp")
    body = `<circle r="25" fill="${color}" stroke="${edge}" stroke-width="4"/><path d="M-12-11Q-5-20 5-16" fill="none" stroke="#fff5dd" stroke-width="6" stroke-linecap="round"/>`;
  else if (route === "light" && variant % 4 === 2)
    body = rabbit().replace(
      "<svg ",
      '<svg x="-32" y="-42" width="64" height="82" ',
    );
  else if (route === "light")
    body = `<path d="M-25-7L-25-38L-8-22H10L26-38L26-5" fill="${color}" stroke="${edge}" stroke-width="3"/><ellipse cy="12" rx="28" ry="30" fill="${color}" stroke="${edge}" stroke-width="3"/><circle cx="-10" cy="-6" r="8" fill="#fff2d9"/><circle cx="11" cy="-6" r="8" fill="#fff2d9"/><circle cx="-10" cy="-5" r="3" fill="#526371"/><circle cx="11" cy="-5" r="3" fill="#526371"/><path d="M-6 8q6 7 12 0" fill="none" stroke="#526371" stroke-width="3"/><ellipse cx="-17" cy="39" rx="13" ry="8" fill="${color}"/><ellipse cx="17" cy="39" rx="13" ry="8" fill="${color}"/>`;
  else if (route === "crank")
    body =
      '<circle r="28" fill="#e9ba78" stroke="#af8c60" stroke-width="4"/><path d="M0-26Q8-45 26-36Q26-19 0-26" fill="#9eb88b" stroke="#7a9b78" stroke-width="3"/>';
  else if (route === "tower")
    body = `<rect x="-31" y="-24" width="62" height="48" rx="8" fill="${color}" stroke="${edge}" stroke-width="4"/><path d="M-20 0H20M-15 11H12" stroke="#fff0cf" stroke-width="3"/>`;
  else
    body = `<rect x="-21" y="-28" width="42" height="56" rx="10" fill="${color}" stroke="${edge}" stroke-width="3"/><path d="M-6-5v20q-17 10-17-1q2-8 14-6M-5-5l18-7v-12l-18 7" fill="#fff2d9"/>`;
  return familyAt(x, y, `<g transform="scale(${scale})">${body}</g>`);
}
export function familyBackground(route, math = false, d = null) {
  const kitchen = ["crank", "pan"].includes(route),
    room = ["ramp", "bead", "tower", "music"].includes(route),
    night = route === "light";
  let body = `<rect width="1000" height="540" rx="25" fill="${night ? "#8b9db2" : kitchen ? "#f2deca" : room ? "#e5ded1" : "#dce6d5"}"/>`;
  if (kitchen)
    body +=
      '<path d="M0 350H1000V540H0Z" fill="#dfc9ad"/><path d="M275 90H980M275 170H980M275 250H980M350 70V320M500 70V320M650 70V320M800 70V320M950 70V320" stroke="#e2cbb9" stroke-width="3"/><rect x="275" y="410" width="705" height="110" rx="14" fill="#cbb28f"/><path d="M280 410H980" stroke="#a58d72" stroke-width="8"/>';
  else if (room)
    body +=
      '<path d="M0 350H1000V540H0Z" fill="#e4cfae"/><path d="M0 410H1000M0 480H1000M180 350V540M430 350V540M680 350V540M930 350V540" stroke="#d3b997" stroke-width="3"/>';
  else
    body +=
      '<path d="M0 330Q350 270 1000 340V540H0Z" fill="#b9cea0"/><path d="M20 460H980" stroke="#a9b78e" stroke-width="5"/>';
  let x = 110,
    y = 235,
    w = 145;
  if (!math) {
    if (route === "plane") {
      x = 650;
      y = 185;
      w = 140;
    }
    if (route === "light") {
      x = 825;
      y = 220;
      w = 135;
    }
    if (route === "pan") {
      x = 255;
      y = 235;
      w = 145;
    }
    if (route === "fish") {
      x = 833;
      y = 165;
      w = 130;
    }
    if (route === "crank") {
      x = 300;
      y = 235;
      w = 145;
    }
    if (route === "ramp") {
      x = 200;
      y = 165;
      w = 145;
    }
  }
  if (math && route === "pan") {
    x = 180;
    y = 245;
    w = 110;
  }
  let dad = dog("dad");
  if (d && (d.count > 0 || d.juice > 0 || d.done || d.newBatch))
    dad = dad
      .replace(
        "M132 113 Q155 125 156 151 Q147 162 137 145",
        "M132 113 Q140 89 156 78 Q173 82 161 99 L143 127",
      )
      .replace("M72 120 Q91 135 111 119", "M67 118 Q91 147 116 118");
  if (night)
    body +=
      '<path d="M811 243L890 181 973 243V440H811Z" fill="#d8c9a8" stroke="#b8ab92" stroke-width="5"/><rect x="844" y="267" width="98" height="166" rx="30" fill="#ffe2a2"/>';
  return (
    body +
    dog("bluey").replace(
      "<svg ",
      route === "pan"
        ? math
          ? '<svg x="885" y="260" width="75" height="96" '
          : '<svg x="840" y="270" width="90" height="115" '
        : '<svg x="15" y="310" width="90" height="115" ',
    ) +
    dad.replace(
      "<svg ",
      `<svg x="${x}" y="${y}" width="${w}" height="${(w * 230) / 180}" `,
    )
  );
}
const grip = (role, x, y, body = "") =>
  familyAt(
    x,
    y,
    `<g data-family-role="${role}"><circle r="44" fill="#fff1be" stroke="#b39a77" stroke-width="5"/>${body}</g>`,
  );
export function familyActionArt(q, d, h, time = 0) {
  let body = familyBackground(q.route, false, d);
  if (q.route === "fish") {
    body +=
      '<ellipse cx="575" cy="375" rx="270" ry="114" fill="#9cc8d2" stroke="#8aafb2" stroke-width="5"/><path d="M820 310H958L941 447H839Z" fill="#d1b080" stroke="#a18a6d" stroke-width="5"/><path d="M830 337Q806 246 885 243Q967 246 948 339" fill="none" stroke="#a18a6d" stroke-width="6"/><ellipse cx="889" cy="310" rx="69" ry="20" fill="#729da7" stroke="#a18a6d" stroke-width="5"/>';
    body +=
      '<path d="M850 309q35-14 70 1" fill="none" stroke="#dce8dc" stroke-width="5"/><path d="M350 417q35-27 60-5l-28 8z" fill="#9ab88c" stroke="#7f9d7c" stroke-width="3"/>';
    body += fishSpots(q, time, d.goal)
      .map((p, i) =>
        d.taken.includes(i) || d.caught === i
          ? ""
          : `<g data-family-fish="${i}" data-x="${p.x}" data-y="${p.y}">${familyItem("fish", p.x, p.y, 0.65, i + (d.palette ?? q.variant))}${d.newBatch ? `<path d="M${p.x - 18} ${p.y - 15}l5-12 6 10 6-10 6 12" fill="#f4d48b" stroke="#c5a66f" stroke-width="2"/>` : ""}</g>`,
      )
      .join("");
    body += `<path d="M${d.hook.x} ${d.hook.y}v105q-12 24-24 4" fill="none" stroke="#8e8d82" stroke-width="5"/>${grip("fish", d.hook.x, d.hook.y, '<ellipse rx="16" ry="29" fill="#fff4df" stroke="#a78e77" stroke-width="3"/><path d="M-16 0Q0 8 16 0V14Q0 37-16 14Z" fill="#dca2a2"/><path d="M0-29v-10" stroke="#a78e77" stroke-width="4"/>')}`;
    if (d.caught >= 0)
      body += familyItem(
        "fish",
        d.hook.x,
        d.hook.y + 120,
        0.85,
        d.caught + (d.palette ?? q.variant),
      );
    if (d.count + (d.previousCatch || 0) > 0)
      body +=
        '<path d="M855 312l-16-20 3 30 16-5m42-4l20-23-4 30-17-3" fill="#b0c9cf" stroke="#7f9da4" stroke-width="3"/>';
    if (!d.operations && !h)
      body += `<path d="M${d.hook.x + 65} ${d.hook.y + 10}v64m-10-12l10 12 10-12" fill="none" stroke="#b89eb2" stroke-width="5" stroke-dasharray="7 6" stroke-linecap="round"/>`;
    body += Array.from(
      { length: Math.min(d.count + (d.previousCatch || 0), 6) },
      (_, i) =>
        familyItem(
          "fish",
          860 + (i % 2) * 43,
          351 + Math.floor(i / 2) * 31,
          0.35,
          i + (d.palette ?? q.variant),
        ),
    ).join("");
  }
  if (q.route === "ramp") {
    const y = (x) => 285 + d.ramp * (x - 620);
    body +=
      '<path d="M620 294l-60 130h120Z" fill="#bdac8a" stroke="#988872" stroke-width="5"/><rect x="825" y="432" width="140" height="90" rx="20" fill="#e1c596" stroke="#a18c70" stroke-width="5"/><ellipse cx="895" cy="435" rx="70" ry="20" fill="#a48d73" stroke="#a18c70" stroke-width="5"/>';
    body += `<path d="M340 ${y(340)}L900 ${y(900)}" stroke="#aa8e6b" stroke-width="25" stroke-linecap="round"/><path d="M340 ${y(340) - 10}L900 ${y(900) - 10}" stroke="#e7c79a" stroke-width="7"/>`;
    body += d.balls
      .map((b, i) =>
        familyItem(
          "ramp",
          b.done ? 865 + (i % 3) * 30 : b.x,
          b.done ? 453 + Math.floor(i / 3) * 30 : y(b.x) - 25,
          0.6,
          i + (d.palette ?? q.variant),
        ),
      )
      .join("");
    body += grip(
      "ramp",
      900,
      y(900),
      '<path d="M0-20V20m-10-10L0 20 10 10M-10-10L0-20 10-10" fill="none" stroke="#9b8775" stroke-width="5"/>',
    );
  }
  if (q.route === "crank") {
    const p = {
        x: crankCenter.x + Math.cos(d.angle) * 90,
        y: crankCenter.y + Math.sin(d.angle) * 90,
      },
      fill = Math.min(1, d.juice / (d.goal * TAU));
    body +=
      '<rect x="500" y="130" width="265" height="290" rx="38" fill="#d6b98f" stroke="#a28a70" stroke-width="6"/><path d="M545 112h175v56H545Z" fill="#f3debb" stroke="#a28a70" stroke-width="5"/><path d="M800 280h145l-12 180H813Z" fill="#e7efdc" stroke="#99a9a4" stroke-width="5"/>';
    body +=
      '<path d="M762 294h60v30" fill="none" stroke="#a58c73" stroke-width="18" stroke-linecap="round"/><ellipse cx="872" cy="282" rx="73" ry="16" fill="#eef2df" stroke="#99a9a4" stroke-width="4"/><path d="M914 274l22-46 22 7" fill="none" stroke="#cda1b7" stroke-width="7"/>';
    if (h && h.changed)
      body +=
        '<path d="M822 321v54" stroke="#edc16e" stroke-width="10" stroke-linecap="round"/>';
    body += `<path d="M815 ${450 - fill * 150}H931L930 450H816Z" fill="#efc16f"/><circle cx="650" cy="245" r="79" fill="#bed2cf" stroke="#7d999b" stroke-width="6"/><path d="M650 245L${p.x} ${p.y}" stroke="#a28a70" stroke-width="18" stroke-linecap="round"/>${grip("crank", p.x, p.y, '<circle r="20" fill="#cbaac9" stroke="#927f99" stroke-width="4"/>')}`;
    body += Array.from(
      { length: d.goal },
      (_, i) =>
        `<g opacity="${Math.max(0.1, 1 - fill)}">${familyItem("crank", 560 + (i % 4) * 44, 108 + Math.floor(i / 4) * 33 + fill * 48, 0.55 * (1 - fill * 0.6), i)}</g>`,
    ).join("");
    if (!h)
      body +=
        '<path d="M570 190A98 98 0 0 1 727 176m-7-18l7 18-20-1M730 315A98 98 0 0 1 573 319m8 17l-8-17 20 1" fill="none" stroke="#ae97ac" stroke-width="5" stroke-linecap="round"/>';
  }
  body += familyMoreArt(q, d, h, time, {
    item: familyItem,
    at: familyAt,
    grip,
  });
  return body;
}
export function familyMathArt(q, d, h) {
  let body = familyBackground(q.route, true, d);
  const item = (i, x, y, variant = 0, gone = false) =>
    `<g data-family-count="${gone ? -1 : i}"><rect x="${x - 30}" y="${y - 32}" width="60" height="64" fill="transparent"/>${gone ? `<g opacity=".28">${familyItem(q.route, x, y, 0.9, variant)}</g><path d="M${x - 27} ${y + 32}L${x + 27} ${y - 32}" stroke="#c28c7d" stroke-width="5"/>` : familyItem(q.route, x, y, 0.9, variant)}</g>`;
  const row = (n, x, y, start = 0, variant = 0, gone = 0) =>
    Array.from({ length: n }, (_, i) =>
      item(
        start + i,
        x + ((i % 5) - (Math.min(5, n - Math.floor(i / 5) * 5) - 1) / 2) * 78,
        y + Math.floor(i / 5) * 80,
        variant,
        i >= n - gone,
      ),
    ).join("");
  body +=
    '<rect x="290" y="55" width="590" height="222" rx="25" fill="#fff0d2" stroke="#b9a17e" stroke-width="5"/>';
  if (q.type === "add")
    body +=
      row(q.a, 425, 138) +
      row(q.b, 750, 138, q.a, 1) +
      '<path d="M566 145h43m-21-21v42" stroke="#af8da6" stroke-width="8"/>';
  else if (q.type === "subtract") body += row(q.a, 585, 134, 0, 0, q.b);
  else if (q.type === "difference")
    body +=
      Array.from({ length: q.a }, (_, i) => item(i, 370 + i * 70, 120, 0)).join(
        "",
      ) +
      Array.from({ length: q.b }, (_, i) => item(i, 370 + i * 70, 220, 2)).join(
        "",
      );
  else if (q.type === "missing") {
    body += `<path d="M325 120H840L825 261H340Z" fill="#e8d8b8" stroke="#b29b7c" stroke-width="5"/><text x="824" y="96" font-size="35" text-anchor="middle" fill="#7c8791">${q.b}</text>`;
    body += Array.from({ length: q.b }, (_, i) => {
      const x = 365 + i * 68;
      return i < q.a
        ? item(i, x, 167)
        : i - q.a >= d.values.length
          ? `<g data-family-count="${i}" opacity=".35">${familyItem(q.route, x, 167, 0.9)}</g>`
          : "";
    }).join("");
  } else if (q.type === "partition")
    body += Array.from({ length: q.a }, (_, i) =>
      item(i < q.b ? i : i - q.b, 365 + i * 62, 160, i < q.b ? 1 : 0),
    ).join("");
  if (q.type === "equal") {
    body +=
      '<ellipse cx="440" cy="389" rx="118" ry="79" fill="#e0d4e4" stroke="#aa92ad" stroke-width="5"/><ellipse cx="735" cy="389" rx="118" ry="79" fill="#d6e2ce" stroke="#94ac90" stroke-width="5"/>';
    body += d.split
      .map((where, i) => {
        const peers = d.split
            .map((v, j) => (v === where ? j : -1))
            .filter((v) => v >= 0),
          pos = peers.indexOf(i),
          p =
            where < 0
              ? { x: 390 + i * 65, y: 235 }
              : {
                  x: (where === 0 ? 390 : 685) + (pos % 3) * 45,
                  y: 370 + Math.floor(pos / 3) * 45,
                };
        return h?.role === "snack" && h.index === i && h.moved
          ? ""
          : `<g data-family-snack="${i}"><rect x="${p.x - 29}" y="${p.y - 32}" width="58" height="64" fill="transparent"/>${familyItem(q.route, p.x, p.y, 0.9)}</g>`;
      })
      .join("");
  } else {
    body +=
      (q.type === "missing"
        ? '<g data-family-stock><circle cx="342" cy="400" r="51" fill="#fff1c8" stroke="#b39a7c" stroke-width="5"/>'
        : `<path d="M445 340Q645 245 845 340" fill="none" stroke="#b49f81" stroke-width="7"/><rect x="430" y="322" width="430" height="175" rx="28" fill="${q.route === "fish" ? "#c2d9df" : q.route === "crank" ? "#e9d4a8" : "#e0cfb5"}" stroke="#b49f81" stroke-width="5"/><g data-family-stock><circle cx="342" cy="400" r="51" fill="#fff1c8" stroke="#b39a7c" stroke-width="5"/>`) +
      familyItem(q.route, 342, 400, 0.85) +
      "</g>";
    if (q.type === "missing")
      body += d.values
        .map((v, i) => {
          const index = q.a + i,
            x = 365 + (index % 7) * 68,
            y = 167 + Math.floor(index / 7) * 76;
          return h?.role === "value" && h.index === i && h.moved
            ? ""
            : `<g data-family-value="${i}"><rect x="${x - 29}" y="${y - 32}" width="58" height="64" fill="transparent"/>${familyItem(q.route, x, y, 0.9)}</g>`;
        })
        .join("");
    else
      body += d.values
        .map((v, i) =>
          h?.role === "value" && h.index === i && h.moved
            ? ""
            : `<g data-family-value="${i}"><rect x="${480 + (i % 5) * 82 - 29}" y="${365 + Math.floor(i / 5) * 77 - 32}" width="58" height="64" fill="transparent"/>${familyItem(q.route, 480 + (i % 5) * 82, 365 + Math.floor(i / 5) * 77, 0.9)}</g>`,
        )
        .join("");
  }
  if (q.type !== "equal")
    body +=
      q.type === "missing"
        ? '<path d="M382 355Q430 305 470 272m-19 2l19-2-5 19" fill="none" stroke="#b299a7" stroke-width="5" stroke-dasharray="8 8"/>'
        : '<path d="M400 400h24m-8-8l8 8-8 8" fill="none" stroke="#b299a7" stroke-width="4"/>';
  body +=
    '<g data-family-confirm><circle cx="930" cy="416" r="43" fill="#fff0b6" stroke="#a78e70" stroke-width="6"/><path d="M910 425Q917 416 917 402Q917 388 930 388Q943 388 943 402Q943 416 950 425Z" fill="#edcb7b" stroke="#9d886b" stroke-width="5"/><circle cx="930" cy="433" r="7" fill="#9d886b"/><path d="M930 378v9" stroke="#9d886b" stroke-width="6" stroke-linecap="round"/></g>';
  if (h?.moved && ["stock", "value", "snack"].includes(h.role))
    body += `<g pointer-events="none">${familyItem(q.route, h.point.x, Math.max(40, Math.min(500, h.point.y - 50)), 0.85)}</g>`;
  return body;
}
export function familyGuide(q, d, phase) {
  if (phase === "math")
    return gestureHand(
      q.type === "equal" ? 390 : 342,
      q.type === "equal" ? 235 : 400,
      150,
      q.type === "missing" ? -200 : -20,
    );
  const cues = {
    bowl: [600, 445, 0, -160],
    plane: [d.plane.x - 75, d.plane.y + 40, 0, -100],
    pan: [d.spatula.x, d.spatula.y, 120, -40],
    light: [d.beam.x - 120, d.beam.y + 150, 80, -90],
    bead: [410, 450, -50, -120],
    tower: [330, 455, 360, -100],
    music: [372, 320, 400, 0],
    fish: [d.hook.x, d.hook.y, 120, 30],
    ramp: [900, 285, 0, 58],
    crank: [740, 245, 0, 75],
  };
  return cues[q.route] ? gestureHand(...cues[q.route]) : "";
}

export function familyCover(level) {
  const q = familyVariants(level)[0][0];
  return `<svg viewBox="0 0 1000 540" aria-hidden="true">${familyActionArt(q, familyActionDraft(q, true), null, 0)}</svg>`;
}
