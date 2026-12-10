import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import {
  flightPoint,
  launchTarget,
  storyMathVariants,
} from "./story-math-model.js";
import {
  outingCover,
  outingGuide,
  outingItem,
  outingScene,
} from "./outing-play.js";
export const atStory = (x, y, body) =>
  `<g transform="translate(${x} ${y})">${body}</g>`;
const hit = (role, x, y, w, h, body, index = "") =>
  `<g data-story="${role}" ${index !== "" ? `data-index="${index}"` : ""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="transparent"/>${body}</g>`;
export function storyItem(kind, x, y, scale = 1, dim = false) {
  const body =
    outingItem[kind] ??
    (kind === "滴水"
      ? '<path d="M0-26Q-28 3-16 18Q0 32 16 18Q28 3 0-26" fill="#8abecd" stroke="#5f879d" stroke-width="3"/>'
      : kind === "颗星星"
        ? '<path d="M0-27L9-9L29-5L14 9L17 29L0 19L-17 29L-14 9L-29-5L-9-9Z" fill="#efc36c" stroke="#a98758" stroke-width="3"/>'
        : kind === "位乘客"
          ? '<ellipse cy="16" rx="18" ry="20" fill="#e8bd8e"/><path d="M-13-12L-11-34L0-22L12-34L15-10Z" fill="#b7bbc8"/><circle cy="-7" r="21" fill="#fcf1da" stroke="#99839a" stroke-width="3"/><circle cx="-7" cy="-8" r="3" fill="#635c73"/><circle cx="7" cy="-8" r="3" fill="#635c73"/>'
          : kind === "格气"
            ? '<rect x="-22" y="-25" width="44" height="50" rx="12" fill="#d4c5e0" stroke="#9785a5" stroke-width="3"/><path d="M-10 6Q0-16 13-2M-9 15Q3-4 14 8" fill="none" stroke="#fff4df" stroke-width="4"/>'
            : kind === "颗果子"
              ? '<circle r="24" fill="#df8b7e" stroke="#aa726b" stroke-width="3"/><path d="M0-21L3-34" stroke="#8b765a" stroke-width="4"/><ellipse cx="13" cy="-28" rx="12" ry="6" fill="#8fa674"/>'
              : kind === "份点心"
                ? '<circle r="24" fill="#dcb37a" stroke="#9d795c" stroke-width="3"/><path d="M-9-10L-4-5M8-4L12 1M-6 10L0 13" stroke="#987256" stroke-width="5" stroke-linecap="round"/>'
                : '<path d="M-16-15Q0-22 17-12Q12 12-8 30Q-17 7-16-15" fill="#e9aa64" stroke="#a77951" stroke-width="3"/><path d="M-1-16Q-17-37-7-35Q3-32 3-18Q11-39 20-31Q23-24 5-15" fill="#83aa77"/><path d="M-13-1L-1 4M0 13L8 16" stroke="#c58e54" stroke-width="3"/>');
  return `<g data-story="count" transform="translate(${x} ${y}) scale(${scale})" opacity="${dim ? 0.4 : 1}"><rect x="-30" y="-37" width="60" height="70" fill="transparent"/>${body}</g>`;
}
const tray = (x, y, w, h, color = "#ecd1af") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="25" fill="${color}" stroke="#b59b83" stroke-width="4"/>`;
const bead = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="26" fill="#ba9fc7" stroke="#8c729a" stroke-width="4"/><circle cx="${x - 7}" cy="${y - 8}" r="7" fill="#e9d9e9"/>`;
export const beadPoint = (i) => ({
  x: 365 + (i % 5) * 85,
  y: 358 + Math.floor(i / 5) * 76,
});
export const snackPoint = (d, i) => {
  const place = d.split[i],
    n = d.split.slice(0, i).filter((v) => v === place).length;
  return place < 0
    ? { x: 100 + (n % 2) * 60, y: 116 + Math.floor(n / 2) * 67 }
    : {
        x: place ? 647 : 347,
        y: 130 + Math.floor(n / 3) * 63,
        ...{ x: (place ? 582 : 282) + (n % 3) * 65 },
      };
};
export function mathScene(q, d, held, mark) {
  let out = "";
  const answerItem = (x, y) =>
    bead(x, y) +
    (q.course
      ? `<g pointer-events="none">${storyItem(q.material, x, y, 0.66)}</g>`
      : "");
  if (q.type === "equal") {
    out =
      tray(45, 63, 160, 260) +
      [0, 1]
        .map(
          (i) =>
            `<g data-split-zone="${i}">${tray(250 + i * 300, 77, 250, 216, "#e7d7c4")}<path d="M${270 + i * 300} 304H${480 + i * 300}M${375 + i * 300} 20V77" stroke="#9d8891" stroke-width="8"/></g>`,
        )
        .join("");
    out += d.split
      .map((_, i) => {
        if (held?.role === "snack" && held.index === i && held.moved) return "";
        const p = snackPoint(d, i);
        return atStory(
          p.x,
          p.y,
          hit("snack", -31, -31, 62, 62, storyItem("份点心", 0, 0, 1), i),
        );
      })
      .join("");
    out += `<path d="M214 170h28m-10-11l10 11-10 11M245 320H790" stroke="#b7a18b" stroke-width="7"/>`;
  } else {
    if (q.type === "add") {
      out = tray(40, 58, 395, 210) + tray(470, 58, 395, 210, "#e0d6e5");
      out += Array.from({ length: q.left }, (_, i) =>
        storyItem(q.material, 92 + (i % 5) * 72, 126 + Math.floor(i / 5) * 83),
      ).join("");
      out += Array.from({ length: q.right }, (_, i) =>
        storyItem(q.material, 530 + (i % 4) * 83, 126 + Math.floor(i / 4) * 83),
      ).join("");
      out +=
        '<path d="M447 138v43m-21-21h43" stroke="#a88a97" stroke-width="7"/>';
    } else if (q.type === "sub") {
      out = tray(42, 58, 500, 210) + tray(580, 58, 285, 210, "#e2dce0");
      for (let i = 0; i < q.left; i++) {
        const origin = {
          x: 95 + (i % 6) * 76,
          y: 125 + Math.floor(i / 6) * 84,
        };
        if (i < q.left - q.right)
          out += storyItem(q.material, origin.x, origin.y);
        else {
          const j = i - (q.left - q.right),
            x = 635 + (j % 3) * 83,
            y = 125 + Math.floor(j / 3) * 84;
          out += `<ellipse cx="${origin.x}" cy="${origin.y}" rx="23" ry="30" fill="none" stroke="#c7b49b" stroke-dasharray="5 5"/>${storyItem(q.material, x, y, 1, true)}<path d="M${x - 24} ${y - 31}l48 62" stroke="#a47989" stroke-width="4"/>`;
        }
      }
      out +=
        '<path d="M545 155h30m-14-13l14 13-14 13" fill="none" stroke="#a58c9c" stroke-width="5"/>';
    } else if (q.type === "difference") {
      out = tray(65, 58, 775, 210);
      out += Array.from({ length: q.left }, (_, i) =>
        storyItem(q.material, 115 + i * 75, 115, 0.85),
      ).join("");
      const offset = d.rowOffset ?? 95,
        first = 115 + offset,
        last = first + (q.right - 1) * 75,
        handle = last + 65;
      const stars = Array.from({ length: q.right }, (_, i) =>
        storyItem(q.material, first + i * 75, 211, 0.85),
      ).join("");
      out += hit(
        "align",
        first - 37,
        173,
        (q.right - 1) * 75 + 150,
        85,
        `<path d="M${first - 25} 249H${handle}" stroke="#bdabba" stroke-width="9" stroke-linecap="round"/>${stars}<circle cx="${handle}" cy="215" r="27" fill="#e3c4d1" stroke="#9c8097" stroke-width="4"/><path d="M${handle - 15} 215h30m-19-9l-10 9 10 9m8-18l10 9-10 9" fill="none" stroke="#a18499" stroke-width="4"/>`,
      );
    } else if (q.type === "missing") {
      out = tray(40, 58, 390, 210) + tray(470, 58, 395, 210, "#e0dce6");
      out += Array.from({ length: q.left }, (_, i) =>
        storyItem(q.material, 100 + (i % 4) * 83, 126 + Math.floor(i / 4) * 83),
      ).join("");
      out += Array.from(
        { length: q.right },
        (_, i) =>
          `<rect x="${500 + (i % 5) * 68}" y="${92 + Math.floor(i / 5) * 82}" width="49" height="58" rx="14" fill="none" stroke="#a49ba6" stroke-width="3"/>`,
      ).join("");
      out +=
        '<path d="M441 144l12 12-12 12" fill="none" stroke="#9b8498" stroke-width="6"/>';
    } else {
      const splitX = 70 + q.right * 78;
      out =
        tray(45, 58, 820, 210) +
        `<path d="M70 75v-10H${82 + q.left * 78}v10" stroke="#b9a4a4" stroke-width="3"/><text x="${(82 + q.left * 78 + 70) / 2}" y="52" text-anchor="middle" font-size="26">${q.left}</text><rect x="65" y="88" width="${q.right * 78}" height="145" rx="28" fill="#e8c6b455" stroke="#af8a82" stroke-width="4"/><rect x="${splitX + 12}" y="88" width="${(q.left - q.right) * 78}" height="145" rx="28" fill="#ded5e855" stroke="#a497ae" stroke-width="4" stroke-dasharray="7 6"/>`;
      out += `<path d="M${65 + q.right * 39 - 15} 88l15-16 15 16M${splitX + 12 + (q.left - q.right) * 39 - 15} 88l15-16 15 16" fill="none" stroke="#aa8f9b" stroke-width="4"/><text x="${splitX + 12 + (q.left - q.right) * 39}" y="85" text-anchor="middle" font-size="34">?</text>`;
      out += Array.from({ length: q.left }, (_, i) =>
        storyItem(q.material, 104 + i * 78 + (i >= q.right ? 12 : 0), 157, 0.9),
      ).join("");
    }
    out +=
      tray(55, 313, 170, 172, "#d9c5df") +
      hit(
        "stock",
        65,
        323,
        150,
        150,
        answerItem(140, 383) +
          '<path d="M100 444h80" stroke="#9f879f" stroke-width="5"/>',
      );
    out +=
      tray(270, 306, 535, 191, "#fff0da") +
      Array.from({ length: d.beads }, (_, i) => {
        if (held?.role === "bead" && held.index === i && held.moved) return "";
        const p = beadPoint(i);
        return atStory(
          p.x,
          p.y,
          hit("bead", -36, -36, 72, 72, answerItem(0, 0), i),
        );
      }).join("");
    out += `<path d="M228 390h32m-12-12l12 12-12 12" fill="none" stroke="#b19ba9" stroke-width="5"/><text x="836" y="416" class="story-number">${d.beads}</text>`;
  }
  out +=
    `<g opacity="${q.course ? (d.beads ? 1 : 0.48) : d.operations ? 1 : 0.7}">` +
    atStory(
      925,
      330,
      hit(
        "submit",
        -49,
        -42,
        98,
        170,
        q.course
          ? '<path d="M0 9V70" stroke="#789279" stroke-width="8"/><rect x="-35" y="60" width="70" height="54" rx="18" fill="#c5e2a9" stroke="#789279" stroke-width="5"/><path d="M-16 85h32m-26 46l10 13 10-13" fill="none" stroke="#587865" stroke-width="6" stroke-linecap="round"/>'
          : '<path d="M0-40V63" stroke="#aa8e74" stroke-width="8"/><circle cy="86" r="27" fill="#f8e2aa" stroke="#a88c6c" stroke-width="7"/><path d="M-12 131L0 146L12 131" fill="none" stroke="#a88c6c" stroke-width="5"/>',
      ),
    ) +
    "</g>";
  if (d.hint)
    out += `<rect x="40" y="55" width="${q.type === "equal" ? 770 : 825}" height="${q.type === "equal" ? 275 : 214}" rx="25" fill="none" stroke="#c89f58" stroke-width="6" stroke-dasharray="10 8" pointer-events="none"/>`;
  if (mark)
    out += `<circle cx="${mark.x}" cy="${mark.y}" r="35" fill="none" stroke="#fff5ac" stroke-width="6" pointer-events="none"/>`;
  if (held?.moved && ["stock", "bead", "snack"].includes(held.role))
    out += `<g pointer-events="none">${held.role === "snack" ? storyItem("份点心", held.point.x, held.point.y - 24) : answerItem(held.point.x, held.point.y - 24)}</g>`;
  return out;
}
export function storyBackground(route) {
  return `<rect width="1000" height="540" rx="25" fill="${route === "kite" || route === "pump" ? "#dce5ed" : "#d8e5d4"}"/><circle cx="860" cy="65" r="42" fill="#f4d793"/><path d="M0 155Q130 40 290 170Q470 10 640 170Q830 45 1000 160V540H0Z" fill="#c1d5c3"/><path d="M0 445Q470 390 1000 440V540H0Z" fill="#b7ca99"/>`;
}
const bluey = (x = 55, y = 285, w = 145) =>
  dog("bluey").replace(
    "<svg ",
    `<svg x="${x}" y="${y}" width="${w}" height="${(w * 230) / 180}" `,
  );
function wolf(x, y, hit = false) {
  return atStory(
    x,
    y,
    `<g class="${hit ? "story-wolf-hit" : ""}"><ellipse cy="50" rx="52" ry="66" fill="#969ba7" stroke="#697785" stroke-width="4"/><path d="M-47-22L-41-94L-13-63L16-64L44-96L52-15Z" fill="#a7abb5" stroke="#697785" stroke-width="4"/><ellipse cy="-7" rx="58" ry="42" fill="#a7abb5" stroke="#697785" stroke-width="4"/><ellipse cy="7" rx="36" ry="24" fill="#e2dccf"/><circle cx="-18" cy="-25" r="6" fill="#555b6b"/><circle cx="18" cy="-25" r="6" fill="#555b6b"/><ellipse cy="-1" rx="12" ry="8" fill="#555b6b"/><path d="M-20 24Q0 40 21 24" fill="none" stroke="#777081" stroke-width="4"/><g class="story-wolf-hat"><path d="M-36-65L-20-103H29L39-65Z" fill="#ba91b4"/><path d="M-57-64H57" stroke="#92708e" stroke-width="10" stroke-linecap="round"/></g></g>`,
  );
}
const ring = (role, x, y) =>
  atStory(
    x,
    y,
    hit(
      role,
      -48,
      -48,
      96,
      96,
      '<circle r="38" fill="#fff0bc" stroke="#a28b72" stroke-width="7"/><path d="M42-28v56m-10-44l10-12 10 12m-20 28l10 12 10-12" fill="none" stroke="#a28b72" stroke-width="4"/>',
    ),
  );
export function actionScene(
  level,
  episode,
  q,
  d,
  { held, flight, free = false } = {},
) {
  if (q.course) return outingScene(q, d, held, free);
  const r = q.route;
  let body = "";
  if (r === "launch") {
    const target = launchTarget(level, episode, q);
    const path = Array.from({ length: 35 }, (_, i) =>
      flightPoint(d.aim, i * 0.055),
    ).filter((p) => p.x < 980 && p.y < 475);
    body +=
      bluey() +
      `<path opacity="${d.hit && !free ? 0 : 1}" d="${path.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ")}" fill="none" stroke="#fff7d8" stroke-width="5" stroke-dasharray="9 9" pointer-events="none"/>`;
    if (level === 34)
      body +=
        '<rect x="505" y="330" width="82" height="130" rx="10" fill="#be9c7a" stroke="#96795f" stroke-width="5"/><path d="M520 345L571 445M571 345L520 445" stroke="#e0c29b" stroke-width="7"/>';
    body +=
      level === 35
        ? `<path d="M${target.x - 53} 20V${target.y}M${target.x + 53} 20V${target.y}" stroke="#9f8497" stroke-width="6"/><path d="M${target.x - 67} ${target.y - 13}H${target.x + 67}L${target.x + 51} ${target.y + 54}H${target.x - 51}Z" fill="#d3b37a" stroke="#a0886a" stroke-width="5"/>${rabbit().replace("<svg ", `<svg x="${target.x - 44}" y="${target.y - 110}" width="88" height="100" `)}`
        : wolf(target.x, target.y - 20, d.hit);
    const p = flight?.point || { x: 220, y: 390 };
    if (!flight && (!d.hit || free)) body += ring("aim", 220, 390);
    body += `<g pointer-events="none" opacity="${d.hit && !free ? 0 : 1}">${!free ? `<ellipse cx="${p.x}" cy="${p.y + 4}" rx="35" ry="39" fill="#e4c298" stroke="#ac8b6c" stroke-width="4"/>` : ""}${storyItem("根胡萝卜", p.x, p.y, free ? 0.65 : 1.2)}${!free ? `<circle cx="${p.x + 19}" cy="${p.y + 18}" r="15" fill="#f8e2aa"/><text x="${p.x + 19}" y="${p.y + 25}" text-anchor="middle" font-size="20" fill="#816247">${q.type === "missing" ? q.right : q.answer}</text>` : ""}</g>`;
  } else if (r === "spray") {
    body +=
      bluey(35, 285, 130) +
      '<path d="M0 485Q90 450 167 405" fill="none" stroke="#9eae8a" stroke-width="18"/>';
    const p = held?.point || { x: 650, y: 230 };
    body += `<rect x="55" y="70" width="220" height="155" rx="25" fill="#ecf1d999" stroke="#9cb6b9" stroke-width="5"/>${Array.from({ length: free ? 2 : q.answer }, (_, i) => storyItem("滴水", 90 + (i % 5) * 38, 115 + Math.floor(i / 5) * 59, 0.6)).join("")}<path d="M165 225V355" stroke="#9eae8a" stroke-width="11"/>`;

    body += hit(
      "nozzle",
      127,
      339,
      120,
      115,
      `<circle cx="190" cy="395" r="41" opacity="${d.hit && !free ? 0.35 : 1}" fill="#fff0bc" stroke="#b7a280" stroke-width="5"/><path d="M150 420L200 373L243 387" fill="none" stroke="#8b95aa" stroke-width="24" stroke-linecap="round"/><path d="M172 407l25 32" stroke="#aa829b" stroke-width="15"/>`,
    );
    if (!d.hit)
      body +=
        '<path d="M250 360Q330 280 435 238" fill="none" stroke="#fff4d0" stroke-width="5" stroke-dasharray="9 7" pointer-events="none"/>';
    body += [
      [510, 220],
      [670, 335],
      [830, 205],
    ]
      .map(([x, y], i) =>
        d.clear[i] >= 1
          ? storyItem("颗果子", x, y, 1.4)
          : `<g><ellipse cx="${x}" cy="${y}" rx="65" ry="49" fill="#b3a69e" opacity="${1 - d.clear[i] * 0.8}"/><circle cx="${x - 28}" cy="${y - 25}" r="32" fill="#b3a69e" opacity="${1 - d.clear[i] * 0.8}"/></g>`,
      )
      .join("");
    if (held?.role === "nozzle")
      body += `<path d="M238 387Q${p.x - 80} ${p.y - 60} ${p.x} ${p.y}" fill="none" stroke="#9bd9eb" stroke-width="23" stroke-linecap="round" opacity=".85" pointer-events="none"/>`;
  } else if (r === "ferry") {
    body +=
      '<path d="M0 235Q450 130 1000 245V540H0Z" fill="#91bdca"/><path d="M785 160H990V335H785" fill="#d8bc95" stroke="#ac957d" stroke-width="5"/>';
    body += [
      [430, 310],
      [590, 410],
    ]
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="49" ry="23" fill="#86a77a"/>`,
      )
      .join("");
    const p = d.boat;
    body += atStory(
      p.x,
      p.y,
      hit(
        "boat",
        -100,
        -105,
        200,
        170,
        `<path class="${d.bump ? "story-boat-bump" : ""}" d="M-97 0H97L69 51H-70Z" fill="#d5ac76" stroke="#9b7d61" stroke-width="5"/>${Array.from({ length: free ? 3 : q.answer }, (_, i) => storyItem("位乘客", -65 + (i % 4) * 43, -25 - Math.floor(i / 4) * 45, 0.6)).join("")}`,
      ),
    );
    body += Array.from({ length: q.right }, (_, i) =>
      storyItem(
        "位乘客",
        845 + (i % 3) * 51,
        175 + Math.floor(i / 3) * 60,
        0.75,
        true,
      ),
    ).join("");
  } else if (r === "jump") {
    body +=
      '<rect x="704" y="407" width="185" height="67" rx="32" fill="#ead6ac"/><ellipse cx="785" cy="401" rx="105" ry="30" fill="#f7e9c7"/>';
    body += hit(
      "cloud",
      115,
      350,
      220,
      140,
      '<ellipse cx="225" cy="440" rx="110" ry="35" fill="#fff3dd" stroke="#b3a5bb" stroke-width="5"/><circle cx="187" cy="415" r="40" fill="#fff3dd"/><circle cx="248" cy="409" r="45" fill="#fff3dd"/>',
    );
    body += `<path d="M225 390Q${(225 + d.jumpX) / 2} 30 ${d.jumpX} 395" fill="none" stroke="#fff6df" stroke-width="5" stroke-dasharray="9 8" pointer-events="none"/><circle cx="${d.jumpX}" cy="400" r="27" fill="none" stroke="#b093a4" stroke-width="5"/>`;
    const p = flight?.point || { x: 180, y: 290 };
    body += bluey(p.x - 55, p.y - 65, 110);
  } else if (r === "pump") {
    const y = held?.role === "pump" ? held.point.y : 235;
    body +=
      '<path d="M300 452Q470 495 625 324" fill="none" stroke="#a69ab1" stroke-width="14"/><rect x="206" y="320" width="105" height="140" rx="20" fill="#9eb3c2" stroke="#7c879f" stroke-width="5"/>';
    body += hit(
      "pump",
      165,
      y - 40,
      185,
      90,
      `<path d="M258 ${y}V340" stroke="#a3a3af" stroke-width="15"/><rect x="169" y="${y - 17}" width="178" height="35" rx="15" fill="#d1adc0" stroke="#9b7f96" stroke-width="4"/><ellipse cx="258" cy="${y}" rx="36" ry="26" fill="#fff0bc" stroke="#b5a180" stroke-width="4"/><path d="M370 ${y - 30}v60m-10-48l10-12 10 12m-20 36l10 12 10-12" fill="none" stroke="#ac8a9d" stroke-width="4"/>`,
    );
    const s = 0.6 + Math.min(6, d.pump) * 0.09;
    body +=
      atStory(
        680,
        245 - d.pump * 13,
        `<g transform="scale(${s})"><ellipse cy="-50" rx="102" ry="128" fill="#d9a5bd" stroke="#a17a9c" stroke-width="5"/><path d="M-66-133Q-10-183 45-143" fill="none" stroke="#f7d2df" stroke-width="10"/><path d="M-55 30L-40 106H40L55 30" fill="none" stroke="#a89182" stroke-width="7"/><path d="M-45 104H45L35 156H-35Z" fill="#d8b87f"/>${bluey(-39, 62, 78)}</g>`,
      ) +
      storyItem("颗星星", 780, 80, 1.2) +
      storyItem("颗星星", 875, 110, 1);
  } else if (r === "kite") {
    const y = d.kiteY,
      x = 680 + (350 - y) * 0.4;
    body +=
      bluey(40, 280, 125) +
      `<path d="M210 430Q390 ${y + 150} ${x} ${y}" fill="none" stroke="#9b819b" stroke-width="5"/><g transform="translate(${x} ${y})"><path d="M0-65L53 0L0 72L-53 0Z" fill="#d5abc0" stroke="#a17d9c" stroke-width="4"/><path d="M0-65V72M-53 0H53" stroke="#fff0da" stroke-width="4"/><path d="M0 72q-40 30 5 50t0 50" fill="none" stroke="#d1a770" stroke-width="7"/></g>` +
      ring("reel", 210, 430);
    body += [150, 300]
      .map(
        (yy, i) =>
          `<g opacity="${d.clear[i] >= 1 ? 0.45 : 1}" transform="translate(${680 + (350 - yy) * 0.4} ${yy})"><path d="M-24 5Q-24-29 0-29Q24-29 24 5L32 16H-32Z" fill="#edc477" stroke="#b1946d" stroke-width="4"/><circle cy="23" r="6" fill="#b1946d"/></g>`,
      )
      .join("");
  } else if (r === "cable") {
    const x = 300 + d.cable * 475;
    body +=
      '<path d="M270 128L900 175M280 122V470M900 165V465" stroke="#9b8296" stroke-width="8"/><path d="M790 425L860 345L930 425V490H790Z" fill="#e9cca2" stroke="#aa9477" stroke-width="5"/>';
    body += atStory(
      x,
      160 + d.cable * 35,
      `<path d="M0-30V42M142-20V42" stroke="#9b8296" stroke-width="5"/><rect x="-55" y="40" width="110" height="100" rx="18" fill="#d7bad0" stroke="#a188a5" stroke-width="4"/><rect x="88" y="40" width="110" height="100" rx="18" fill="#bad1c6" stroke="#8caa9f" stroke-width="4"/>${[0, 1].flatMap((k) => Array.from({ length: free ? 2 : q.answer }, (_, i) => storyItem("份点心", k * 143 - 25 + (i % 2) * 45, 72 + Math.floor(i / 2) * 44, 0.7))).join("")}`,
    );
    body += hit(
      "lever",
      123,
      294,
      155,
      180,
      '<rect x="140" y="416" width="120" height="42" rx="15" fill="#a4b3b5"/><path d="M200 425V330" stroke="#aa8c74" stroke-width="13"/><circle cx="200" cy="328" r="31" fill="#d2aac3" stroke="#9b7f96" stroke-width="4"/>',
    );
  }
  if (d.hit)
    body +=
      '<g class="story-success-spark" pointer-events="none">' +
      [0, 1, 2, 3, 4]
        .map((i) => storyItem("颗星星", 520 + i * 60, 80 + (i % 2) * 28, 0.55))
        .join("") +
      "</g>";
  if (!free && r === "jump")
    body += Array.from({ length: q.answer }, (_, i) =>
      storyItem("颗星星", 145 + i * 42, 485, 0.45),
    ).join("");
  if (!free && r === "pump")
    body += Array.from(
      { length: q.right },
      (_, i) =>
        `<rect x="${410 + (i % 4) * 43}" y="${320 + Math.floor(i / 4) * 47}" width="32" height="35" rx="7" fill="${i < q.left ? "#c8bfcc" : "#d3a8bf"}" stroke="#9c88a6" stroke-width="2"/>`,
    ).join("");
  if (!free && r === "kite") {
    const y = d.kiteY,
      x = 680 + (350 - y) * 0.4;
    body +=
      `<path d="M${x - 36} ${y + 112}h72l-10 63h-52Z" fill="#e7c59c" stroke="#ac8b76" stroke-width="3"/>` +
      Array.from({ length: q.answer }, (_, i) =>
        storyItem(
          "颗果子",
          x - 18 + (i % 3) * 18,
          y + 128 + Math.floor(i / 3) * 19,
          0.35,
        ),
      ).join("");
  }
  return body;
}
export function storyMathCover(level) {
  if (level >= 43) {
    const q = storyMathVariants(level)[0][0];
    return `<svg viewBox="50 48 900 450" aria-hidden="true">${outingCover(q)}</svg>`;
  }
  const route = {
    33: "launch",
    34: "launch",
    35: "launch",
    36: "spray",
    37: "ferry",
    38: "jump",
    39: "pump",
    40: "kite",
    41: "cable",
    42: "launch",
  }[level];
  const q = { route, answer: 6, right: 2 },
    d = {
      aim: 30,
      clear: [0, 0, 0],
      boat: { x: 235, y: 405 },
      jumpX: 760,
      pump: 2,
      kiteY: 200,
      cable: 0.4,
    };
  return `<svg viewBox="0 0 1000 540" aria-hidden="true">${storyBackground(route)}${actionScene(level, 0, q, d, { free: true })}</svg>`;
}
export function packingScene(q) {
  const total =
    q.type === "missing" ? q.right : q.type === "equal" ? q.left : q.answer;
  return `<g class="story-pack-flow" pointer-events="none"><rect x="280" y="35" width="520" height="115" rx="28" fill="#fff1d9" stroke="#bca287" stroke-width="4"/>${Array.from({ length: total }, (_, i) => storyItem(q.material, 310 + i * 37, 84, 0.47)).join("")}<path d="M695 79h45m-17-13l17 13-17 13" fill="none" stroke="#a28a9e" stroke-width="5"/>${q.route === "spray" ? '<rect x="745" y="62" width="44" height="48" rx="8" fill="#b7d8df" stroke="#8cabaf" stroke-width="3"/>' : '<path d="M748 69h36l-7 34h-22Z" fill="#d4b889" stroke="#a18b71" stroke-width="3"/>'}</g>`;
}
export function storyGuide(phase, q, d) {
  if (phase === "math" && q.type === "difference" && d.operations === 0)
    return gestureHand(
      115 + (d.rowOffset ?? 95) + (q.right - 1) * 75 + 65,
      215,
      -60,
      0,
    );
  if (phase === "math")
    return q.type === "equal"
      ? gestureHand(104, 116, 65, 10)
      : d.beads
        ? gestureHand(925, 416, 0, 36)
        : gestureHand(140, 383, 180, -5);
  if (d.hit && phase === "action") return "";
  if (q.course) return outingGuide(q, d);
  const cues = {
    launch: [220, 390, 0, -100],
    spray: [190, 395, 370, -160],
    ferry: [d.boat.x, d.boat.y, 140, -50],
    jump: [225, 410, 320, 0],
    pump: [258, 235, 0, 100],
    kite: [210, 430, 0, -100],
    cable: [200, 328, 0, 95],
  };
  return gestureHand(...cues[q.route]);
}
