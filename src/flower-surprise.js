import { avatar } from "./friend-avatar.js";
import { actionArt } from "./interaction-art.js";
import { friendWords as w } from "./friend-lines.js";
import { ribbon, giftArt } from "./friend-art.js";
import { flowers } from "./seed-catalog.js";
import { dialog } from "./nursery-view.js";
import { flowerIcon, plantArt, nextIcon, emptyPotArt } from "./nursery-art.js";

const base = `<svg viewBox="0 0 200 97" class="present-bottom" aria-hidden="true">
  <ellipse cx="100" cy="86" rx="96" ry="10" fill="#763d382d"/>
  <path d="M12 8H188L180 74Q179 88 160 88H40Q21 88 20 74Z" fill="#ffa638" stroke="#98492d" stroke-width="4"/>
  <path d="M20 19H181L174 69Q173 78 162 78H38Q27 78 26 69Z" fill="#ffe59a"/>
  <path d="M80 12H120V88H80Z" fill="#f95a71" stroke="#bd394d" stroke-width="3"/>
  <path d="M100 73C47 38 91 20 100 42C109 20 153 38 100 73Z" fill="#fff8d5" stroke="#c33254" stroke-width="3"/>
  <path d="M36 36v15M29 43h14M161 59v-15M153 52h16" fill="none" stroke="#fffdf5" stroke-width="5" stroke-linecap="round"/>
</svg>`;
const lid = `<span class="present-lid"><svg viewBox="0 0 200 45" aria-hidden="true">
  <rect x="3" y="3" width="194" height="39" rx="10" fill="#ffca58" stroke="#98492d" stroke-width="5"/>
  <path d="M78 4H122V41H78Z" fill="#fc5571" stroke="#be3453" stroke-width="3"/>
  <path d="M15 13H67M133 13H182" stroke="#fff1a4" stroke-width="7" stroke-linecap="round"/>
</svg>${ribbon}</span>`;
const spark = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1Q19 14 30 16Q19 20 16 31Q13 19 1 16Q14 13 16 1Z" fill="#ffdb53" stroke="#df883e" stroke-width="2"/></svg>`;
const heart = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29C-14 8 10-4 16 9C23-4 45 8 16 29" fill="#ff818c" stroke="#cf465c" stroke-width="2"/></svg>`;
const burst = Array.from({ length: 12 }, (_, i) => {
  const angle = (Math.PI * (i + 0.5)) / 12;
  return `<i style="--x:${Math.round(Math.cos(angle) * 43)}%;--y:${Math.round(31 - Math.sin(angle) * 66)}%;--delay:${(i % 3) * 70}ms">${i % 3 === 1 ? heart : spark}</i>`;
}).join("");
export function surpriseView(gifts, i, full, senders = []) {
  const { seed, from } = gifts[i];
  const n = gifts.length;
  const flower = flowers[seed];
  const dots =
    n > 6
      ? `${i + 1} / ${n}`
      : gifts.map((_, j) => `<i class="${i === j ? "lit" : ""}"></i>`).join("");
  const arrow = (back) =>
    n > 1
      ? `<button class="visit-arrow" data-visit="${back ? "prev" : "next"}" aria-label="${back ? "上一朵" : "下一朵"}" ${(back ? i === 0 : i === n - 1) ? "disabled" : ""}>${nextIcon}</button>`
      : "";
  const line = full ? w.full : w.takeOut;
  const content = `<div class="reveal-frame">
      ${arrow(true)}
      <button data-visit="replay" aria-label="再打开一次，${from}送来的${flower.name}">
        <span class="reveal-light"></span>
        <span class="present-sparks">${burst}</span>
        <span class="present-bloom">${plantArt({ seed, water: flower.days, last: "" }, { detail: true })}</span>
        ${base}${lid}
      </button>
      ${arrow(false)}
      <button class="sender-card" data-visit="sender" aria-label="${from}送的，听一听">${avatar(from)}${actionArt("listen")}</button>
      ${n > 1 ? `<span class="gift-dots" aria-label="第${i + 1}朵，共${n}朵">${dots}</span>` : ""}
    </div>
    <div class="reveal-actions">
    ${n > 1 || senders.length > 1 ? `<button data-visit="to-bunch" aria-label="${n > 1 ? "回到花束" : "换一位送花的朋友"}">${nextIcon}${n > 1 ? giftArt : senders.slice(0, 2).map(avatar).join("")}</button>` : ""}
    <button data-visit="take-out" aria-label="${full ? "留在礼盒" : "放进花盆"}">
      ${flowerIcon(seed)}${nextIcon}${full ? giftArt : emptyPotArt}
      ${full ? "留在礼盒" : "放进花盆"}</button></div>`;
  return {
    line,
    html: dialog(from + " 送给你", content, line, "visit-panel surprise-panel"),
  };
}
export const surpriseSkin = `
.nursery .surprise-panel{width:min(89vw,109dvh,910px)}
.surprise-panel h2{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:75%}
.surprise-panel .grow-head button{flex:none}
.reveal-frame{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;overflow:hidden;
  height:47dvh;max-height:460px;margin:1.35dvh auto;border-radius:28px;border:3px solid #f1bf78;
  background:radial-gradient(ellipse 49% 39% at 9% 112%,#9bd998 92%,transparent 93%),
  radial-gradient(ellipse 54% 38% at 95% 113%,#abdf92 94%,transparent 95%),
  radial-gradient(ellipse at 48% 42%,#fff8bc 8%,#ffdb93 44%,#ffb285 82%,#f29378)}
.nursery .reveal-frame .visit-arrow{position:absolute;z-index:3;top:36%;left:1.5%;background:#fffce1}
.nursery .reveal-frame [data-visit=next]{left:auto;right:1.5%}
.nursery [data-visit=replay]{position:relative;width:62%;height:100%;overflow:visible}
.nursery .reveal-light{position:absolute;width:117%;aspect-ratio:1;top:49%;left:50%;transform:translate(-50%,-50%);border-radius:50%;
  background:repeating-conic-gradient(from 11deg,#fffbe459 0deg 9deg,transparent 10deg 25deg);
  mask-image:radial-gradient(closest-side,#000,transparent);-webkit-mask-image:radial-gradient(closest-side,#000,transparent)}
.nursery .present-bloom{position:absolute;top:2%;left:20%;width:60%;height:80%;transform-origin:50% 100%;filter:drop-shadow(0 0 9px #fffbdc)}
.present-bloom>svg{width:100%;height:100%;overflow:visible}
.present-bottom{position:absolute;width:44%;height:31%;bottom:4%;left:28%;filter:drop-shadow(0 5px 3px #96543747)}
.present-lid{position:absolute;width:44%;left:28%;bottom:30%;transform:translate(74%,58%) rotate(27deg)}
.present-lid svg{width:100%;display:block}
.present-lid .gift-bow{width:62%;position:absolute;left:19%;bottom:44%}
.nursery .present-sparks{position:absolute;inset:6% 0 15%;pointer-events:none}
.present-sparks i{position:absolute;width:7%;height:10%;left:calc(46% + var(--x));top:calc(46% + var(--y))}
.present-sparks svg{width:100%;height:100%}
.nursery .sender-card{position:absolute;left:8%;bottom:5%;width:22%;min-height:44px;height:50%;flex-direction:column;color:#713838;transform:rotate(-6deg);font-size:clamp(15px,3.1dvh,29px);filter:drop-shadow(0 3px #8a432a47)}
.sender-card svg{height:75%;width:100%;z-index:1}
.sender-card>.friend-avatar{height:89%}
.sender-card>.action-picture{position:absolute;z-index:2;left:3%;bottom:0;width:34%;height:35%;background:#fff8d3;border-radius:50%;border:2px solid #b37742}
.gift-dots{position:absolute;right:2.3%;top:4%;display:flex;align-items:center;gap:5px;padding:7px 9px;background:#fff9de;border-radius:22px;font-size:18px;font-weight:bold;color:#783d34}
.gift-dots i{display:block;width:clamp(10px,2dvh,19px);aspect-ratio:1;background:#e7c59b;border-radius:50%;border:2px solid #ad7a58}
.gift-dots i.lit{background:#f65568;border-color:#ba3852}
.nursery [data-visit=take-out]{margin:2dvh auto 0;gap:.6vw;min-height:48px;height:clamp(48px,10.8dvh,94px);color:#224e45;min-width:50%;border:3px solid #58b18a;
 background:linear-gradient(#ddffb0,#81dcae);font-size:clamp(18px,3dvh,31px);border-radius:28px;padding:.4dvh 1.8vw;box-shadow:0 4px #3d8a66}
.nursery [data-visit=take-out] svg{width:clamp(43px,8dvh,84px);height:90%;overflow:visible}
.nursery [data-visit=take-out] svg:nth-child(2){width:clamp(22px,4dvh,39px);height:58%}
.nursery [data-visit=put-back]{background:linear-gradient(#fff3dc,#ffc3a7);padding:1px;width:calc(var(--tool)*1.5);height:calc(var(--tool)*1.15)}
.nursery [data-visit=put-back] svg{height:100%;width:95%}
.nursery [data-visit=put-back]{margin-left:4vw}
.nursery [data-visit=put-back] svg:first-child{height:69%;width:34%}
.nursery [data-visit=put-back] svg:nth-child(2){width:61%}
@media(prefers-reduced-motion:no-preference){
  .present-lid{animation:untie .96s cubic-bezier(.24,.87,.42,1) both}
  .present-bloom{animation:peek-flower 1.02s ease-out both}
  .present-sparks i{animation:heart-burst .72s calc(.36s + var(--delay)) both}
  .reveal-light{animation:gift-light 1.2s ease-out}
  .sender-card{animation:show-sender .85s ease-out both}
  .nursery [data-visit=take-out]{animation:reveal-next 1.14s ease-out both}
}
@keyframes untie{
 0%,25%{transform:translateY(0) rotate(0)}
 8%{transform:translateY(-4%) rotate(4deg)}
 16%{transform:translateY(-4%) rotate(-4deg)}
 54%{transform:translate(48%,-198%) rotate(14deg)}
 81%{transform:translate(75%,67%) rotate(34deg)}
 100%{transform:translate(74%,58%) rotate(27deg)}
}
@keyframes peek-flower{0%,30%{opacity:0;transform:translateY(14%) scale(.13)}
 44%{opacity:1} 69%{transform:translateY(-1%) rotate(-5deg) scale(1.045)}
 84%{transform:rotate(3deg) scale(.94)}100%{transform:rotate(0) scale(1)}}
@keyframes heart-burst{0%{transform:scale(.01);left:48%;top:69%;opacity:0}
 65%{opacity:1;transform:scale(1.35) rotate(12deg)}100%{transform:scale(1)}}
@keyframes gift-light{from{transform:translate(-50%,-50%) rotate(-18deg);opacity:0}}
@keyframes show-sender{from{transform:translateY(30%) rotate(-12deg) scale(.64)}}
@keyframes reveal-next{0%,72%{transform:translateY(10%);opacity:.25}100%{transform:none;opacity:1}}
@media(max-height:500px){
 .nursery .surprise-panel{width:min(88vw,139dvh);padding:6px 12px}
 .reveal-frame{height:43dvh;border-radius:15px;margin:1dvh auto}
 .nursery [data-visit=take-out]{margin-top:1dvh;height:45px;min-height:45px}
 .nursery .surprise-panel .grow-instruction{margin-top:2dvh}
 .gift-dots{gap:3px;padding:4px 6px;font-size:14px}
}
`;
