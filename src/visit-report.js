import { avatar } from "./friend-avatar.js";
import { friendsArt, toBasket } from "./friend-art.js";
import { friendWords as w, spokenName } from "./friend-lines.js";
import { reportVoice, pickSentence } from "./flower-names.js";
import { actionArt } from "./interaction-art.js";
import { flowers } from "./seed-catalog.js";
import {
  wateringCan,
  waterIcon,
  plantArt,
  flowerIcon,
  nextIcon,
} from "./nursery-art.js";
import { dialog } from "./nursery-view.js";

const play = `<svg viewBox="0 0 44 44" class="again-symbol" aria-hidden="true">
  <circle r="19" cx="22" cy="22" fill="#fff9d8" stroke="#996340" stroke-width="3"/>
  <path d="M17 12L33 22L17 32Z" fill="#a86539" stroke="#a86539" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
function turn(back, enabled) {
  return `<button class="visit-arrow" data-visit="${back ? "prev" : "next"}" aria-label="${back ? "上一页" : "下一页"}" ${enabled ? "" : "disabled"}>${nextIcon}</button>`;
}
export function rewindCard(r) {
  return `<button data-visit="history" class="last-visit" aria-label="看看来过我家的朋友">
      ${avatar(r.name)}${r.water ? wateringCan : ""}${r.picked ? toBasket : ""}
      <span>来过我家</span>${play}</button>`;
}
function waterScene(r) {
  const pot = plantArt(
    { seed: r.wetSeed, water: 1, last: "" },
    { detail: true },
  );
  return `<button data-visit="pour-again" class="report-action pour" aria-label="${r.name}浇水${r.water}次，共${r.pots}盆次，再看一次">
     <span class="visit-picture">
       <span class="visit-can">${wateringCan}</span>
       <span class="visit-drops">${waterIcon.repeat(3)}</span>
       <span class="visit-sprout">${pot}</span>
     </span>
     <strong>浇水 <em>${r.water}</em> 次</strong>
     ${r.pots !== r.water ? `<small>共浇了 ${r.pots} 盆</small>` : ""}
     ${play}
   </button>`;
}
function pickScene(r) {
  const samples = Object.keys(r.flowers);
  if (r.picked <= 10)
    for (const [id, n] of Object.entries(r.flowers))
      for (let j = 1; j < n; j++) samples.push(id);
  const small = r.picked <= 3;
  const more = r.picked > 10;
  const show = more ? samples.slice(0, 3) : samples;
  const icons = show.map(flowerIcon).join("");
  return `<div class="report-harvest">
    <button data-visit="${small ? "pick-again" : "kinds"}" class="report-action pluck" aria-label="${r.name}摘走${r.picked}朵，${small ? "再看一次" : "看看摘了哪些花"}">
      <span class="visit-picture"><span class="visit-basket">${toBasket}</span>
        <span class="visit-blooms ${!more && !small ? "two-lines" : ""}" style="--columns:${Math.ceil(show.length / 2)}">${icons}</span>
        ${more ? `<b class="more-blooms">+${r.picked - show.length}</b>` : ""}
      </span>
      <strong>摘走 <em>${r.picked}</em> 朵 ${small ? "" : nextIcon}</strong>${small ? play : ""}
    </button>
    ${small ? "" : `<button class="replay-basket" data-visit="pick-again" aria-label="再看一次摘花">${play}</button>`}
  </div>`;
}
function visitor(r) {
  return `<button data-visit="visitor-name" aria-label="听一听${r.name}的来访">${avatar(r.name)}</button>`;
}
export function visitReport(reports, index) {
  const r = reports[index],
    both = r.water && r.picked;
  const line = both ? w.reportBoth : r.water ? w.reportWater : w.reportPick;
  const n = reports.length;
  const numbered = n > 4 || new Set(reports.map((entry) => entry.id)).size < n;
  const tabs =
    n > 1 && !numbered
      ? reports
          .map(
            (friend, i) =>
              `<button data-visit="visitor" data-page="${i}" aria-label="看看${friend.name}的来访" aria-pressed="${i === index}">${avatar(friend.name)}</button>`,
          )
          .join("")
      : "";
  const body = `<div class="report-spread">
    ${n > 1 ? turn(true, index > 0) : ""}
    ${r.water ? waterScene(r) : ""}
    ${r.picked ? pickScene(r) : ""}
    ${n > 1 ? turn(false, index < n - 1) : ""}
    </div>
    <div class="report-controls">${tabs}<button data-visit="list">${friendsArt}去朋友家 ${nextIcon}</button></div>`;
  return {
    html: dialog(
      r.name + " 来过我家" + (numbered ? `　${index + 1} / ${n}` : ""),
      body,
      r.picked === 1
        ? pickSentence(r.name, Object.keys(r.flowers)[0]).replace(
            spokenName(r.name),
            r.name,
          ) + (r.water ? "还帮你浇了水！" : "")
        : line,
      "visit-panel visit-report" + (both ? " has-both" : ""),
      visitor(r),
    ),
    line,
    ...reportVoice(r),
  };
}

// Keep the replay short even for a whole garden. The child can still
// inspect every variety, in any order, without replaying every action.
export function basketView(r, page) {
  const kinds = Object.entries(r.flowers);
  const cards = kinds
    .slice(6 * page, 6 * page + 6)
    .map(
      ([seed, n]) =>
        `<button data-visit="identify" data-kind-name="${seed}" aria-label="听一听，${flowers[seed].name}">${flowerIcon(seed)}<b>${flowers[seed].name} × ${n}</b>${actionArt("listen")}</button>`,
    )
    .join("");
  const body = `<div class="report-spread">${kinds.length > 6 ? turn(true, page > 0) : ""}
    <div class="basket-items">${cards}</div>${kinds.length > 6 ? turn(false, (page + 1) * 6 < kinds.length) : ""}
    </div><div class="report-controls basket-controls">
    <button data-visit="report-back" class="visit-arrow" aria-label="回到来访画面">${nextIcon}</button>
    <button data-visit="list">${friendsArt}去朋友家 ${nextIcon}</button></div>`;
  const line = r.name + "摘了" + r.picked + "朵花。";
  return {
    html: dialog(
      r.name + " 摘走了 " + r.picked + " 朵",
      body,
      line,
      "visit-panel visit-report",
      visitor(r),
    ),
    line: w.seeBasket,
  };
}
export const reportSkin = `
.nursery [data-visit=friends] i{
 display:flex;position:absolute;height:56%;right:-8%;top:-13%;border:2px solid #fffde6;
 background:#ffdf8e;padding:0 3px;border-radius:50px;box-shadow:0 1px 3px #70362466}
.nursery [data-visit=friends] i svg{width:auto;height:100%}
.nursery [data-visit=friends]:has(i){padding-right:17px}
.nursery [data-visit=friends]:has(i) span{transform:translateY(17%)}
.nursery .report-controls{display:flex;justify-content:center;align-items:center;gap:1vw}
.nursery .report-controls [data-visit=list]{margin:0 0 0 1vw}
.nursery .basket-controls [data-visit=report-back]{margin-right:6vw}
.nursery .report-controls [data-visit=report-back] svg{transform:scaleX(-1)}
.nursery .report-controls [data-visit=visitor]{height:var(--tool);width:var(--tool);border-radius:50%;opacity:.8}
.nursery .report-controls [data-visit=visitor] svg{height:96%;width:96%}
.nursery .report-controls [data-visit=visitor][aria-pressed=true]{background:#ffe268;box-shadow:0 0 0 3px #a26638;opacity:1}
.nursery .last-visit,.nursery [data-visit=list]{display:flex;align-items:center;justify-content:center;gap:.9vw;
 min-height:46px;height:clamp(46px,9.5dvh,85px);padding:2px 1.6vw 2px .6vw;border-radius:35px;font-size:clamp(16px,2.9dvh,27px);font-weight:800;white-space:nowrap;
 color:#764531;border:2px solid #c78045;background:linear-gradient(#fff9df,#ffda89);box-shadow:0 4px #ad694788,inset 0 3px #fff8de;margin:2dvh auto}
.nursery .last-visit svg,.nursery [data-visit=list] svg{height:95%;width:clamp(39px,8.3dvh,85px)}
.nursery .last-visit .again-symbol,.nursery [data-visit=list] svg:last-child{height:61%;width:clamp(25px,4dvh,43px)}
.nursery .visit-report{width:min(94vw,120dvh,1015px)}
.visit-report .grow-head h2{display:flex;align-items:center;justify-content:center;gap:10px;overflow:hidden;min-width:0;overflow-wrap:anywhere;font-size:clamp(17px,3.6dvh,35px)}
.visit-report .grow-head h2 svg{flex:none;width:calc(var(--tool)*1.2);height:calc(var(--tool)*1.2)}
.report-spread{display:flex;align-items:center;justify-content:center;gap:1.6vw;margin:1.8dvh auto 2.8dvh;height:clamp(134px,42dvh,420px)}
.nursery .report-action,.report-harvest,.basket-items{height:100%;width:42%;max-width:390px;flex:0 1 auto;position:relative;min-width:0}
.nursery .report-action{display:flex;flex-direction:column;border-radius:28px;align-items:center;justify-content:center;background:linear-gradient(#c7f3fa,#eefde6);color:#165a67;border:3px solid #55b3bd;box-shadow:0 5px 0 #38878977}
.nursery .report-harvest .report-action{width:100%;background:linear-gradient(#fff4c8,#ffc6a0);border-color:#e19365;color:#883e2a;box-shadow:0 5px #b3634777}
.report-action .again-symbol{position:absolute;top:4%;right:4%;width:14%;height:16%}
.report-action strong{display:flex;align-items:center;gap:1vw;font-size:clamp(19px,3.8dvh,39px);height:23%;white-space:nowrap;line-height:1}
.report-action em{font-style:normal;font-size:1.42em}
.report-action small{font-size:clamp(13px,2.4dvh,23px)}
.visit-picture{position:relative;display:block;width:92%;height:65%;max-width:32dvh}
.visit-picture span{position:absolute;display:block}
.visit-picture span>svg{height:100%;width:100%;overflow:visible}
.visit-picture .visit-can{width:49%;height:56%;left:0;top:0;transform:rotate(21deg);transform-origin:50% 60%}
.visit-picture .visit-sprout{right:0;bottom:0;width:51%;height:75%;transform-origin:50% 90%}
.visit-picture .visit-drops{width:23%;height:23%;top:39%;left:43%;transform:rotate(-20deg);display:flex;align-items:center}
.visit-picture .visit-drops svg{height:100%;width:35%}
.visit-picture .visit-drops svg:nth-child(2){margin-top:46%}
.visit-picture .visit-basket{width:61%;left:19%;bottom:1%;height:78%}
.visit-picture .visit-blooms{display:flex;justify-content:center;align-items:center;width:94%;height:50%;left:3%;bottom:34%}
.visit-picture .visit-blooms svg{width:38%;height:83%;margin:0 -4%;filter:drop-shadow(0 2px 2px #703d3266)}
.visit-picture .visit-blooms svg:nth-child(2){margin-top:-10%}
.nursery .report-action strong svg{width:.8em;height:90%}
.nursery .replay-basket{position:absolute;right:1%;top:1%;width:var(--tool);height:var(--tool)}
.nursery .replay-basket .again-symbol{width:92%;height:92%}
.visit-picture .visit-blooms.two-lines{display:grid;grid-template-columns:repeat(var(--columns),1fr);grid-auto-rows:50%;width:80%;height:62%;bottom:31%;left:10%;align-items:center}
.visit-picture .visit-blooms.two-lines svg{width:100%;height:94%;margin:0}
.visit-picture .more-blooms{position:absolute;background:#fff3bc;padding:3px 8px;border-radius:25px;right:0;bottom:3%;font-size:clamp(15px,3dvh,28px)}
.nursery .grow-head [data-visit=visitor-name]{background:none;border:none;box-shadow:none;width:calc(var(--tool)*1.14);height:calc(var(--tool)*1.14)}
.nursery .visit-report .grow-head h2{font-size:clamp(17px,3.4dvh,33px);text-wrap:balance}
.basket-items{width:78%;max-width:720px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:1.3dvh}
.nursery .basket-items>button{display:flex;flex-direction:column;justify-content:center;align-items:center;border-radius:19px;border:2px solid #e8af73;background:#ffebb5;gap:5px;min-height:0;font-size:clamp(13px,2.6dvh,23px)}
.basket-items svg{min-height:0;width:70%;height:66%;overflow:visible}
@media(max-height:500px),(max-width:850px){
 .nursery .visit-report{width:min(94vw,155dvh)}
 .nursery .visit-report .grow-head h2 svg{width:44px;height:44px}
 .report-spread{gap:1vw;margin:1.4dvh auto 2dvh}
 .nursery .report-action,.nursery .basket-items>button{border-radius:16px}
 .nursery .visit-report [data-visit=list]{margin:1.7dvh auto 1dvh}
 .nursery .last-visit{margin:1.5dvh auto}
}
@media(prefers-reduced-motion:no-preference){
 .report-action .visit-can{animation:one-pour 1.03s ease-in-out}
 .report-action .visit-sprout{animation:one-drink .65s .39s ease-out}
 .report-action .visit-drops{animation:one-shower .68s .23s both}
 .report-action .visit-blooms{animation:one-pick .86s ease-in-out both}
 .has-both .report-action:not(.replaying) .visit-blooms{animation-delay:.67s}
}
@keyframes one-pour{from{transform:translate(-5%,-3%) rotate(-10deg)}43%,64%{transform:rotate(47deg)}}
@keyframes one-drink{35%{transform:scale(.95,.85)}65%{transform:scale(1.09,1.08)}}
@keyframes one-shower{from{transform:translate(-28%,-57%) rotate(-21deg) scale(.16);opacity:0}40%{opacity:1}90%{transform:translate(17%,42%) rotate(-22deg)}}
@keyframes one-pick{0%{opacity:0;transform:translate(-32%,-30%) scale(.72)}35%{opacity:1;transform:translate(0,-20%)}76%{transform:translateY(11%) scale(.95)}}
`;
