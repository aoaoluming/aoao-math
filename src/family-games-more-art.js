import {
  pinSpots,
  beadPoint,
  planeMailbox,
  porch,
} from "./family-games-more.js";
export function familyMoreArt(q, d, h, time, { item, at, grip }) {
  let body = "";
  const p = h
    ? {
        x: Math.max(300, Math.min(955, h.point.x)),
        y: Math.max(65, Math.min(490, h.point.y - 50)),
      }
    : null;
  if (q.route === "bowl") {
    body +=
      '<rect x="310" y="95" width="650" height="400" rx="70" fill="#ded6b3" stroke="#adb58b" stroke-width="5"/><path d="M370 130V450M900 130V450" stroke="#b9c29b" stroke-width="6" stroke-dasharray="14 18"/>';
    body += pinSpots(d, q)
      .map(
        (v, i) =>
          `<g data-family-role="count" data-index="${i}" transform="translate(${v.x} ${v.y}) rotate(${d.pins[i] ? 78 : 0} 0 32)">${item("bowl", 0, 0, 0.95, i)}</g>`,
      )
      .join("");
    body += at(
      d.ball.x,
      d.ball.y,
      `<g data-family-role="bowl"><circle r="55" fill="#fff0bf55" stroke="#c4ac82" stroke-width="3"/><circle r="43" fill="#b597bf" stroke="#8b7796" stroke-width="5"/><circle cx="-11" cy="-12" r="6" fill="#7c6987"/><circle cx="5" cy="-20" r="6" fill="#7c6987"/><circle cx="11" cy="-3" r="6" fill="#7c6987"/><path d="M-29 18q23 24 51-1" fill="none" stroke="#d4bfda" stroke-width="5"/></g>`,
    );
    body += grip(
      "bowl-reset",
      930,
      450,
      '<path d="M14-15A22 22 0 1 0 21 5M15-28v18H-2" fill="none" stroke="#7e9a8d" stroke-width="5" stroke-linecap="round"/>',
    );
  }
  if (q.route === "plane") {
    const target = planeMailbox(q),
      tail = h ? h.point : { x: d.plane.x - 75, y: d.plane.y + 40 };
    body +=
      '<path d="M430 135q35-50 68 0q55-20 66 22H417Z" fill="#f2f0df"/><path d="M650 340q35-50 68 0q55-20 66 22H637Z" fill="#f2f0df"/>';
    body += `<path d="M${target.x} ${target.y + 50}V470" stroke="#ad9273" stroke-width="17"/><rect x="${target.x - 65}" y="${target.y - 48}" width="130" height="92" rx="28" fill="#dfb58a" stroke="#a88b70" stroke-width="5"/><rect x="${target.x - 40}" y="${target.y - 15}" width="80" height="15" rx="7" fill="#8b8174"/><path d="M${target.x + 40} ${target.y - 48}v-35h28v23h-28" fill="#d69cae" stroke="#9a818a" stroke-width="4"/>`;
    if (!d.delivered) {
      body += `<path d="M${tail.x} ${tail.y}Q${d.plane.x - 110} ${d.plane.y + 80} ${d.plane.x - 25} ${d.plane.y + 12}" fill="none" stroke="#e5cda3" stroke-width="12" stroke-linecap="round"/>`;
      body += at(
        d.plane.x,
        d.plane.y,
        '<path d="M-56-5L63-40 15 37-6 6Z" fill="#c4dce2" stroke="#79959a" stroke-width="4"/><path d="M-6 6L63-40" stroke="#79959a" stroke-width="3"/>',
      );
      body += Array.from({ length: d.goal }, (_, i) =>
        item("plane", d.plane.x - 35 + i * 13, d.plane.y + 37, 0.25, i),
      ).join("");
      body += grip(
        "plane",
        tail.x,
        tail.y,
        '<path d="M-20 6q18-25 40-8M-18-8q18-25 38-8" fill="none" stroke="#91adb4" stroke-width="5" stroke-linecap="round"/>',
      );
    } else {
      body += grip(
        "plane-reset",
        930,
        455,
        '<path d="M14-15A22 22 0 1 0 21 5M15-28v18H-2" fill="none" stroke="#7e9a8d" stroke-width="5"/>',
      );
      body += Array.from({ length: d.goal }, (_, i) =>
        item(
          "plane",
          target.x - 35 + (i % 3) * 34,
          target.y + 10 + Math.floor(i / 3) * 22,
          0.45,
          i,
        ),
      ).join("");
    }
  }
  if (q.route === "pan") {
    body +=
      '<rect x="520" y="256" width="270" height="160" rx="32" fill="#c4b5a1" stroke="#a08c75" stroke-width="5"/><ellipse cx="650" cy="335" rx="117" ry="48" fill="#7c8f93" stroke="#627b82" stroke-width="7"/><path d="M540 345L470 395" stroke="#9b8570" stroke-width="20" stroke-linecap="round"/>';
    body +=
      '<ellipse cx="430" cy="415" rx="114" ry="66" fill="#ddcfe2" stroke="#ac91af" stroke-width="5"/><ellipse cx="850" cy="415" rx="101" ry="63" fill="#d6dfc9" stroke="#9eae8c" stroke-width="5"/>';
    body += d.pancakes
      .map((n, side) =>
        Array.from(
          { length: n },
          (_, i) =>
            `<g data-family-role="pancake-existing" data-index="${side * 10 + i}">${item("pan", (side ? 817 : 392) + (i % 3) * 37, 398 + Math.floor(i / 3) * 31, 0.65, i)}</g>`,
        ).join(""),
      )
      .join("");
    const onTool = h && h.picked && h.mode === "serve",
      onExisting = h?.role === "pancake-existing" && h.moved;
    if (!onTool)
      body += at(
        650,
        319,
        `<g transform="scale(1 ${Math.abs(Math.cos((d.flip || 0) * Math.PI)) * 0.7 + 0.3})"><ellipse rx="78" ry="30" fill="${d.cooked ? "#e4b56c" : "#f0d8aa"}" stroke="#ad8c63" stroke-width="4"/>${d.cooked ? '<ellipse cy="-3" rx="63" ry="21" fill="#ecc77f"/><rect x="-13" y="-13" width="26" height="17" rx="5" fill="#fff1ae"/>' : '<circle cx="-20" cy="-5" r="6" fill="#e2c795"/><circle cx="20" cy="5" r="5" fill="#e2c795"/>'}</g>`,
      );
    const tip = { x: d.spatula.x, y: d.spatula.y - 100 };
    body += `<path d="M${d.spatula.x} ${d.spatula.y}L${tip.x} ${tip.y}" stroke="#a0896f" stroke-width="19" stroke-linecap="round"/><rect x="${tip.x - 32}" y="${tip.y - 20}" width="64" height="42" rx="12" fill="#e9d2ac" stroke="#aa9274" stroke-width="4"/>`;
    if (onTool) body += item("pan", tip.x, tip.y - 18, 1.7);
    if (onExisting)
      body += `<g pointer-events="none">${item("pan", p.x, p.y, 0.95)}</g>`;
    body += grip(
      "pan",
      d.spatula.x,
      d.spatula.y,
      '<path d="M-13 14L13-14" stroke="#b19a7d" stroke-width="10" stroke-linecap="round"/>',
    );
  }
  if (q.route === "light") {
    body +=
      '<rect x="300" y="85" width="505" height="385" rx="38" fill="#687e96"/><path d="M315 406q70-80 130 0q90-100 170-5q85-100 170 0v65H315Z" fill="#658e86"/><path d="M820 440h145v35H820Z" fill="#d9c29c"/>';
    const tail = { x: d.beam.x - 120, y: d.beam.y + 150 };
    body += `<path d="M${tail.x + 20} ${tail.y - 20}L${d.beam.x - 70} ${d.beam.y - 90}L${d.beam.x + 95} ${d.beam.y + 45}Z" fill="#fff1b0" opacity="${h ? 0.16 : 0.16}"/><ellipse cx="${d.beam.x}" cy="${d.beam.y}" rx="110" ry="91" fill="#fff1b0" opacity="${h ? 0.23 : 0.2}"/>`;
    body += d.animals
      .map((a, i) =>
        a.done
          ? item(
              "light",
              835 + (i % 3) * 42,
              439 + Math.floor(i / 3) * 39,
              0.48,
              i,
            )
          : a.awake || (h && Math.hypot(a.x - d.beam.x, a.y - d.beam.y) < 115)
            ? `<g data-family-animal="${i}" data-x="${a.x}" data-y="${a.y}">${item("light", a.x, a.y, 0.75, i)}</g>`
            : `<g data-family-animal="${i}" data-x="${a.x}" data-y="${a.y}"><ellipse cx="${a.x - 8}" cy="${a.y}" rx="6" ry="${Math.sin(time * 3 + i) > 0 ? 7 : 2}" fill="#d7ddc7"/><ellipse cx="${a.x + 10}" cy="${a.y}" rx="6" ry="${Math.sin(time * 3 + i) > 0 ? 7 : 2}" fill="#d7ddc7"/></g>`,
      )
      .join("");
    body += grip(
      "light",
      tail.x,
      tail.y,
      '<g transform="rotate(-51)"><rect x="-35" y="-18" width="79" height="36" rx="10" fill="#b1c8ca" stroke="#6d9298" stroke-width="4"/><path d="M42-24v48" stroke="#8c9fa0" stroke-width="10"/></g>',
    );
    body +=
      '<path d="M760 405l25-15m-6 25l25-15" stroke="#decd9d" stroke-width="4" stroke-linecap="round"/>';
  }
  if (q.route === "bead") {
    body +=
      '<rect x="285" y="390" width="650" height="115" rx="32" fill="#e7d7c2" stroke="#b7a083" stroke-width="5"/><path d="M350 260Q615 452 880 260" fill="none" stroke="#af91a9" stroke-width="8"/><ellipse cx="350" cy="260" rx="26" ry="34" fill="none" stroke="#c4a4ba" stroke-width="7"/>';
    body += [0, 1, 2]
      .map((color, i) =>
        at(
          410 + i * 180,
          450,
          `<g data-family-role="bead" data-index="${color}"><circle r="44" fill="#fff1ce" stroke="#b9a281" stroke-width="4"/>${item("bead", 0, 0, 1, color)}</g>`,
        ),
      )
      .join("");
    body += d.beads
      .map((b, i) => {
        const v = beadPoint(b.u);
        return `<g data-family-role="bead-existing" data-index="${i}"><circle cx="${v.x}" cy="${v.y}" r="30" fill="transparent"/>${item("bead", v.x, v.y, 1, b.color)}</g>`;
      })
      .join("");
    if (h?.moved)
      body += `<g pointer-events="none">${item("bead", p.x, p.y, 1.12, h.color || 0)}</g>`;
  }
  if (q.route === "tower") {
    body +=
      '<rect x="285" y="373" width="680" height="135" rx="35" fill="#d5d7be" stroke="#a9b496" stroke-width="5"/><path d="M605 465H800" stroke="#b39778" stroke-width="14" stroke-linecap="round"/>';
    body += [0, 1, 2]
      .map((v, i) =>
        at(
          330 + i * 90,
          455,
          `<g data-family-role="block" data-index="${v}"><rect x="-37" y="-31" width="74" height="62" rx="10" fill="transparent"/>${item("tower", 0, 0, 1, v)}</g>`,
        ),
      )
      .join("");
    const wobble = Math.sin(time * 17) * d.wobble * 5;
    body += at(
      700,
      460,
      `<g transform="rotate(${wobble})">${d.blocks.map((b, i) => `<g data-family-role="block-existing" data-index="${i}">${item("tower", b.x - 700, -24 - i * 46, 1, b.color)}</g>`).join("")}</g>`,
    );
    body += d.fallen
      .map(
        (b, i) =>
          `<g data-family-role="fallen" data-index="${i}">${item("tower", b.x, b.y, 1, b.color)}</g>`,
      )
      .join("");
    if (h?.moved) {
      body += `<ellipse cx="700" cy="${460 - d.blocks.length * 46}" rx="39" ry="10" fill="#9ba78a" opacity=".4"/><g pointer-events="none">${item("tower", p.x, p.y, 1.12, h.block?.color || 0)}</g>`;
    }
  }
  if (q.route === "music") {
    const colors = [
      "#dca7ac",
      "#e7c38d",
      "#bacb9a",
      "#9bc2c9",
      "#b4aed0",
      "#c5a5bd",
    ];
    body +=
      '<rect x="300" y="216" width="650" height="260" rx="34" fill="#c3ad8d" stroke="#a88e72" stroke-width="5"/>';
    body += colors
      .map(
        (color, i) =>
          `<g data-family-role="music" data-index="${i}"><rect x="${330 + i * 100}" y="${235 - i * 7 + (h && d.lastNote === i ? 8 : 0)}" width="85" height="${175 + i * 7}" rx="17" fill="${color}" stroke="#98887d" stroke-width="4"/><circle cx="${372 + i * 100}" cy="${258 - i * 7}" r="5" fill="#f8edda"/><circle cx="${372 + i * 100}" cy="391" r="5" fill="#f8edda"/></g>`,
      )
      .join("");
    body += d.newBatch
      ? Array.from(
          { length: d.goal },
          (_, i) =>
            `<g opacity="${i < d.count ? 1 : 0.3}">${item("music", 400 + i * 80, 144, 0.7, i % 4)}</g>`,
        ).join("")
      : d.notes
          .slice(-6)
          .map(
            (n, i) =>
              `<path d="M${400 + i * 80} 145v-26l16-5v24m-16 1a8 5 0 1 0 0 1m16-9a8 5 0 1 0 0 1" fill="none" stroke="#8f849d" stroke-width="4"/>`,
          )
          .join("");
  }
  if (d.operations === 0) {
    const cues = {
      bowl: "M600 379v-77m-14 18l14-18 14 18",
      plane: `M${d.plane.x - 75} ${d.plane.y - 13}v-65m-12 17l12-17 12 17M${d.plane.x - 75} ${d.plane.y + 92}v45m-12-17l12 17 12-17`,
      pan: "M650 430q-52-32-18-82m-18 5l18-5 5 18",
      light: "M375 350q48-23 55-85m-13 13l13-13 9 16",
      bead: "M410 395Q330 363 350 300m-12 12l12-12 10 15",
      tower: "M420 407Q590 338 700 420m-20-3l20 3-7-20",
    };
    if (cues[q.route])
      body += `<path d="${cues[q.route]}" fill="none" stroke="${q.route === "light" ? "#f6e8c3" : "#a596ab"}" stroke-width="5" stroke-dasharray="9 9" stroke-linecap="round" pointer-events="none"/>`;
    if (q.route === "tower")
      body +=
        '<rect x="664" y="407" width="72" height="58" rx="11" fill="#fff1cb" opacity=".48" stroke="#a99682" stroke-width="4" stroke-dasharray="8 7" pointer-events="none"/>';
  }
  return body;
}
