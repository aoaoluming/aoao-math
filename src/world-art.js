import { dog } from "./art.js";
export const palettes = ["#74b9db", "#e7a365", "#628cac", "#d78a59"];
export function family() {
  return `<div class="family">${["dad", "chilli", "bluey", "bingo"].map((n) => `<div class="walker ${n}">${dog(n)}</div>`).join("")}</div>`;
}
export function tree(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="26" rx="42" ry="13" fill="#4b805c" opacity=".15"/><path d="M-7 18L-5-45H6L10 20" fill="#a98460"/><path d="M1-30L-21-50M1-20L22-41" stroke="#a98460" stroke-width="7"/><path d="M-47-47Q-60-77-32-83Q-30-114-4-105Q23-118 37-88Q65-84 53-56Q64-30 32-26Q13-11-9-29Q-45-14-47-47" fill="#71a66d"/><path d="M-37-73Q-25-91-11-82M-5-91Q17-105 31-85" fill="none" stroke="#abce82" stroke-width="7" stroke-linecap="round"/></g>`;
}
export function parkArt(theme = 1) {
  const night = theme === 3;
  return `<svg class="world-bg" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="620" fill="${night ? "#a7b9b0" : "#b3d49b"}"/><path d="M0 110Q260 30 510 132T1000 81V0H0" fill="#9ac28a"/><path d="M0 460Q240 390 400 480T1000 470V620H0" fill="#a3cb8d"/><path d="M100 570L160 440L350 410L465 295L700 295L820 180M350 410L310 220L155 170M465 295L570 470L805 470" fill="none" stroke="#8faf7c" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M100 570L160 440L350 410L465 295L700 295L820 180M350 410L310 220L155 170M465 295L570 470L805 470" fill="none" stroke="#efe2b9" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/><path d="M160 440L350 410L465 295L700 295" fill="none" stroke="#f9edca" stroke-width="6" stroke-dasharray="2 24" stroke-linecap="round"/>
 ${
   theme === 2
     ? `<g transform="translate(740 70)"><path d="M-20 10L90-35L200 10Z" fill="#ce9967"/><path d="M0 10V120M180 10V120" stroke="#a98460" stroke-width="12"/><rect x="20" y="55" width="140" height="20" rx="5" fill="#e7bc7d"/><text x="90" y="36" font-size="22" fill="#63796a" text-anchor="middle">BUS</text></g>`
     : theme === 3
       ? `<g transform="translate(740 70)"><path d="M-25 10L90-40L205 10Z" fill="#e0a092"/><path d="M0 10V120M180 10V120" stroke="#f8e2b8" stroke-width="14"/><path d="M0 100H180V130H0Z" fill="#e7bc7d"/><path d="M40 65Q90 30 140 65V100H40Z" fill="#fff1d4"/><text x="90" y="80" font-size="30" text-anchor="middle" fill="#cb9568">★</text></g>`
       : `<ellipse cx="820" cy="130" rx="155" ry="86" fill="#83b8a3"/><ellipse cx="820" cy="123" rx="142" ry="76" fill="#71bdce"/><path d="M735 123Q800 96 886 115M800 154L867 154" stroke="#a8e1dd" stroke-width="5" fill="none" stroke-linecap="round"/>
 <g fill="#f3bf71"><ellipse cx="784" cy="119" rx="13" ry="6"/><ellipse cx="863" cy="144" rx="13" ry="6"/></g>`
 }
 <g transform="translate(545 250) rotate(-7)"><rect width="100" height="90" rx="5" fill="#b88258"/><path d="M10 0V90M30 0V90M50 0V90M70 0V90M90 0V90" stroke="#e3b67a" stroke-width="14"/><path d="M0 10H100M0 80H100" stroke="#9d704b" stroke-width="7"/></g>
 ${tree(65, 340, 1.4)}${tree(405, 165, 1.1)}${tree(890, 366, 1.2)}${tree(695, 570, 1.3)}${tree(40, 90)}
 <g transform="translate(135 165)"><ellipse cy="20" rx="46" ry="16" fill="#a3bdac"/><ellipse cy="10" rx="40" ry="14" fill="#6dbac8"/><path d="M0 8V-38M0-30Q-28-52-30-6M0-30Q28-52 30-6" fill="none" stroke="#c3eeea" stroke-width="5"/></g>
 <g transform="translate(800 460)"><path d="M-45-10H40V8H-45Z" fill="#bd835d"/><path d="M-38 8V26M33 8V26" stroke="#82725f" stroke-width="7"/><path d="M-44-35H39V-18H-44Z" fill="#d8a071"/></g>
 ${Array.from({ length: 27 }, (_, i) => {
   const x = (i * 173 + 72) % 970,
     y = (i * 91 + 67) % 610;
   return `<g transform="translate(${x} ${y})"><path d="M0 6L-3-3M0 6L5-2" stroke="#8db177" stroke-width="3"/>${i % 3 === 0 ? '<circle cy="-5" r="5" fill="#f7e9a7"/>' : ""}</g>`;
 }).join("")}
 <g transform="translate(90 545)"><path d="M-45 40V-35H45V40" fill="none" stroke="#dba777" stroke-width="12"/><path d="M-55-30L0-55L55-30Z" fill="#ebc88e"/><text y="-24" text-anchor="middle" fill="#8b694f" font-size="15">公 园</text></g></svg>`;
}
export function picnicArt() {
  return `<svg class="world-bg" viewBox="0 0 1000 620" preserveAspectRatio="none"><rect width="1000" height="620" fill="#c6e1dc"/><g fill="#fffdf3" opacity=".76"><path d="M432 72Q438 46 470 53C477 8 550 12 558 53Q597 48 606 72Z"/><path d="M772 56Q779 34 799 41C818 8 853 14 861 38Q895 31 909 56Z"/></g><path d="M0 159Q140 72 315 154T665 135Q852 56 1000 147V206H0" fill="#98c6ab"/><path d="M0 160Q250 80 500 160T1000 120V620H0" fill="#b4d399"/>${tree(100, 340, 2)}${tree(900, 350, 2)}<path d="M215 340L733 320Q750 319 760 334L889 543Q900 560 876 561L171 580Q145 582 152 561L204 350Q207 341 215 340Z" fill="#f0bc91"/><path d="M300 340L275 575M430 335L425 570M560 330L575 565M690 325L725 560M180 420L810 405M165 500L860 490" stroke="#ffe6c5" stroke-width="22" opacity=".62"/><path d="M310 100Q565 213 850 85" fill="none" stroke="#8d9a77" stroke-width="3"/>${Array.from({ length: 7 }, (_, i) => {
    const t = (i + .5) / 7;
    const x = 310 + 510*t + 30*t*t;
    const y = 100 + 226*t - 241*t*t;
    return `<path transform="translate(${x} ${y}) rotate(${Math.atan2(226-482*t,510+60*t)*180/Math.PI})" d="M-14 0H14L0 36Z" fill="${["#db8a7f", "#f3d17f", "#77b9b2"][i % 3]}"/>`;
  }).join("")}<g transform="translate(805 300)"><path d="M-25 0L0-60L25 0Z" fill="#d7ac72"/><rect x="-35" width="70" height="55" rx="6" fill="#d7ac72"/></g></svg>`;
}
export function busArt(count = 4) {
  return `<div class="toy-bus"><div class="bus-roof"></div><div class="bus-label">BINGO BUS <span>★</span></div><div class="bus-windows">${Array.from({ length: 8 }, (_, i) => `<div class="bus-window" data-seat="${i}">${i < count ? passenger(i) : ""}</div>`).join("")}</div><div class="bus-stripe"></div><div class="bus-wheel one"></div><div class="bus-wheel two"></div><div class="bus-light"></div></div>`;
}
export function passenger(i) {
  return `<span class="passenger p${i % 4}" style="--fur:${["#e6ad71", "#c1a6c8", "#aabfa5", "#f0d09a"][i % 4]}"><i class="p-ear l"></i><i class="p-ear r"></i><i class="p-face"><b></b><b></b><em></em></i></span>`;
}
export const food = (kind = "pellet") =>
  `<span class="food-piece ${kind}"></span>`;
