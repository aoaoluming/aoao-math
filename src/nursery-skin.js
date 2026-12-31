import { numberSkin } from "./nursery-number-skin.js";
import { houseSkin } from "./nursery-house-skin.js";
import { visitSkin } from "./nursery-visit-skin.js";
import { surpriseSkin } from "./flower-surprise.js";
import { reportSkin } from "./visit-report.js";
// Kept with the lazy room, so the menu does not download the greenhouse.
export const nurserySkin = `
.nursery{position:relative;isolation:isolate;height:100vh;height:100dvh;width:100%;color:#265d54;overflow:hidden;background:#34796d;--ink:#21574d;--gold:#ffdd81;--tool:clamp(50px,8dvh,73px);--edge:max(12px,env(safe-area-inset-left),env(safe-area-inset-right));--aqua:#257f78}
.nursery,.nursery *{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;box-sizing:border-box}
.nursery button{border:0;font-family:inherit;font-weight:800;font-size:inherit;display:flex;align-items:center;justify-content:center;position:relative;padding:0;margin:0;min-width:0;cursor:pointer;color:var(--ink);background:transparent;box-shadow:none;transition:none;line-height:1.12;transform:none}
.nursery button svg,.nursery button>*{pointer-events:none}
.nursery button:disabled{opacity:.48;cursor:default}
.nursery button[hidden]{display:none}
.nursery button:focus-visible{outline:4px solid #88ffff;outline-offset:-4px}
.nursery button:active:not(:disabled,[data-slot],[data-seed],[data-grow=touch]){transform:translateY(2px)}
.nursery-base{display:grid;position:relative;grid-template-rows:auto minmax(0,1fr) auto auto;height:100%;width:100%;min-height:0}
.nursery-scene{height:100%;width:100%;position:absolute;inset:0;pointer-events:none}
.nursery header,.nursery footer,.grow-head,.grow-choices,.nursery-wallet,.seed-tray,.seed-packets,.specimen-body,.grow-price,.buy-budgets,.flora-pages{display:flex;align-items:center}
.nursery header{
 padding:8px max(var(--edge),2.4vw) 10px;gap:clamp(9px,1.4vw,23px);min-width:0;
 background:linear-gradient(175deg,#206d60,#318474 46%,#14594f);border-bottom:3px solid #f3b86a;
 box-shadow:0 4px 0 #78453188,0 7px 20px #24362244;z-index:1
}
.nursery h1,.nursery h2,.nursery p{margin:0;line-height:1.12}
.nursery h1{font-size:clamp(21px,2.7vw,43px);color:#fff6cf;white-space:nowrap;letter-spacing:1px;text-shadow:0 3px #224b45}
.nursery-capacity{font-size:clamp(15px,1.7vw,24px);margin-right:auto;color:#e3ffcd;font-weight:800;white-space:nowrap}
.nursery header button,.grow-head button,.grow-choices button,.nursery .specimen-side button,.nursery .flora-pages>button,.nursery .seed-tray>button{
 height:var(--tool);min-width:var(--tool);border:2px solid #ffd595;border-radius:34%;
 background:linear-gradient(#fffbea,#ffe9bb);box-shadow:0 4px 0 #62402f80,inset 0 -3px #e8a76350;
 font-size:clamp(16px,1.76vw,26px);white-space:nowrap;gap:3px
}
.nursery header button svg,.grow-head button svg{height:87%;width:calc(var(--tool)*.87)}
.nursery [data-grow=album]{border-radius:20px;padding:1px 14px 1px 6px}
.nursery-wallet{background:#163f3a85;border:2px solid #ffeda750;border-radius:50px;min-width:116px;height:var(--tool);color:#fff3a6;font-size:clamp(20px,2.3vw,34px);padding:2px 18px 2px 8px;gap:6px;justify-content:center}
.nursery-wallet svg{height:100%;width:var(--tool)}
.garden-aisle{min-width:0;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:0 auto;width:100%;max-width:1570px;padding:clamp(14px,3.5dvh,45px) max(var(--edge),3vw) clamp(16px,3dvh,32px);gap:5vw}
.flower-rack{position:relative;isolation:isolate;display:grid;grid-template-rows:repeat(4,minmax(0,1fr));min-height:0;min-width:0}
.flower-rack:before,.flower-rack:after{content:"";position:absolute;z-index:-1;top:22%;bottom:0;width:3.4%;border:2px solid #774932;border-radius:8px;background:linear-gradient(90deg,#a26743,#e3965b 30%,#a86643);left:2.6%}
.flower-rack:after{left:auto;right:2.6%}
.planter-row{position:relative;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;padding:0 .55%}
.planter-row:before,.planter-row:after{content:"";position:absolute;pointer-events:none}
.planter-row:before{inset:34% 0 3%;border-radius:12px;background:repeating-linear-gradient(0deg,#fff2ce7a 0 1px,#934f2133 2px 3px,transparent 4px 19px),linear-gradient(#c28350,#ffda91 25%,#ffdd9e 74%,#deb173 98%);box-shadow:inset 0 3px 0 #ffebbb,0 0 0 3px #825238,0 8px 0 2px #b96c37,0 10px 0 2px #77432e,0 12px 8px 3px #25453155}
.planter-row:after{inset:97% 0 -6%;border-radius:6px;background:radial-gradient(circle at 4% 60%,#7f5433 0 2px,transparent 3px),radial-gradient(circle at 96% 60%,#7f5433 0 2px,transparent 3px),linear-gradient(#ffcf7c,#c47945);border-top:2px solid #8d5633}
.nursery [data-slot]{height:100%;min-height:0;border-radius:12px;position:relative;isolation:isolate;z-index:1}
.nursery [data-slot]:before{content:"";pointer-events:none;position:absolute;inset:45% 6% 7%;border-radius:10px;transform:perspective(120px) rotateX(14deg);border:2px solid #a86a38;box-shadow:0 3px 0 #c18a45,0 4px 1px #8f553a; background:repeating-linear-gradient(0deg,#f7d08a 0%,#ffdf99 20%,#ffe5a6 21%,#d69654 23%,#b97639 25%)}
.nursery [data-slot][data-kind=stand]:before{opacity:.76}
.nursery [data-slot]:after{content:"";position:absolute;inset:2px;border-radius:12%;pointer-events:none}
.nursery [data-slot]>.pot-picture{position:absolute;left:0;bottom:1%;width:100%;height:97%;z-index:1;overflow:visible}
.nursery [data-kind=empty]>.pot-picture{height:109%;bottom:1%}
.nursery [data-slot][data-kind=stand]>.pot-picture{opacity:.74}
.nursery .new-pot{display:flex;align-items:center;justify-content:center;flex-direction:column;height:86%;position:absolute;bottom:5%;left:13%;right:13%;gap:1px}
.new-pot>svg{height:58%;filter:drop-shadow(0 2px #8b6039aa)}
.new-pot small{height:36%;color:#7b4825;display:flex;align-items:center;font-size:clamp(14px,2.3dvh,21px);padding:0px 7px;background:#fff4c0;border-radius:12px}
.new-pot small svg{height:90%;width:1.25em;flex:0 0 1.25em}
.nursery.can-plant [data-kind=empty]:before{background:linear-gradient(#fdffac,#96e87c);box-shadow:0 0 0 3px #fbffbf,0 0 0 6px #36966a;border-color:#b2eb78}
.nursery.can-plant [data-kind=empty] .pot-picture{filter:drop-shadow(0 0 4px #ffffed)}
.nursery.can-plant .new-pot{opacity:.32}
.nursery [data-slot].hover-pot:after,.nursery [data-slot].selected-pot:after{inset:0px;z-index:3;border:4px solid #fff8ad;box-shadow:inset 0 0 0 3px #36a078,0 0 8px #2a9e64;background:#daffa324}
.nursery [data-slot].hover-pot .pot-picture{transform:translateY(-4%) scale(1.04)}
.nursery [data-slot].invalid-pot:after{z-index:3;border:3px dashed #ffffcf}
.nursery .grow-drag-source{opacity:.45}
.nursery footer{position:relative;background:linear-gradient(#377e6c,#196257);padding:4px max(2.6vw,var(--edge)) 1px;gap:1.3vw;justify-content:space-around;height:clamp(88px,16.3dvh,150px);
 box-shadow:0 -3px #87522f,0 -7px #ffd681,0 -9px #b47343}
.nursery footer [data-grow=water],.nursery footer [data-grow=undo]{background:linear-gradient(#d1fff5,#6cddcf);height:91%;padding:3px;flex-shrink:0;flex-direction:column;width:clamp(110px,14vw,210px);border:3px solid #e2ffef;border-radius:24px;box-shadow:0 4px #184633,inset 0 -5px #39a69e6b;font-size:clamp(14px,2.4dvh,24px);white-space:nowrap}
.nursery footer [data-grow=water] svg{height:71%;width:80%}
.nursery footer [data-grow=water] i{position:absolute;top:-4px;right:-2px;width:clamp(26px,4.2dvh,38px);aspect-ratio:1;display:grid;place-items:center;font-weight:900;font-style:normal;color:white;border:2px solid #fffdf1;background:#0f7cac;border-radius:50%}
.nursery footer [data-grow=water][data-count="0"]{background:#d6eee6}
.nursery footer [data-grow=undo]{background:linear-gradient(#fff8dd,#ffdf93);border-color:#fff1cd;color:#824f32;box-shadow:0 4px #173e35,inset 0 -4px #e98c4444;width:clamp(68px,8vw,126px);height:80%}
.nursery footer [data-grow=undo] svg{height:59%;width:86%}
.nursery-bunny{height:115%;align-self:flex-end;width:11%;flex-shrink:0;display:flex;align-items:end;justify-content:center}
.nursery-bunny .rabbit-art{height:100%;width:100%;max-width:none;overflow:visible}
.nursery-bunny.delighted .bunny-smile-eyes{opacity:1}
.nursery-bunny.delighted .bunny-eyes{opacity:0}
.nursery .nursery-line{display:grid;place-items:center;color:#fff7d7;background:#196257;min-height:clamp(31px,5.2dvh,53px);padding:4px 8px max(5px,env(safe-area-inset-bottom));font-size:clamp(15px,2.7dvh,28px);font-weight:bold;text-align:center}
.seed-tray{height:100%;flex:1;min-width:0;max-width:900px;gap:clamp(4px,1.2vw,16px);justify-content:center}
.seed-packets{flex:1;min-width:0;height:100%;display:flex;justify-content:space-evenly;gap:4px}
.nursery .seed-tray>button,.nursery .flora-pages>button{min-width:46px;width:clamp(46px,4vw,64px);height:clamp(46px,6.4dvh,64px);flex-shrink:0}
.nursery .seed-tray>button svg,.nursery .flora-pages>button svg{width:63%;height:65%}
.nursery :is([data-grow=prev],[data-grow=album-prev]) svg{transform:scaleX(-1)}
.nursery [data-seed]{height:100%;width:20%;max-width:137px;flex-direction:column;color:#fffbe1;font-size:clamp(13px,2.25dvh,22px);white-space:nowrap;border-radius:16px;line-height:1.08}
.nursery [data-seed] svg{height:76%;width:98%;filter:drop-shadow(0 2px 0 #163a3580)}
.nursery .seed-packets [data-seed]{flex:0 1 calc((100% - 20px)/6)}
.nursery [data-seed][aria-pressed=true]{background:#ffe497;box-shadow:0 0 0 3px #fff6c7;color:#815437}
.nursery [data-seed][aria-pressed=true] svg{transform:translateY(-7%) rotate(-5deg)}
.nursery [data-seed][data-new=true]:not([aria-pressed=true]){background:#ffde8361;box-shadow:inset 0 0 0 2px #ffe3a5}
.nursery [data-seed][data-new=true]:before{content:"✦";font-size:clamp(18px,3.6dvh,29px);color:#fff576;text-shadow:0 2px #ab6331;position:absolute;top:0;left:3px;z-index:1}
.nursery [data-seed] b{position:absolute;top:0;right:1px;background:#fffde5;border-radius:40px;border:2px solid #b87242;color:#734431;padding:3px 6px}
.nursery [data-grow=hunt]{gap:6px;color:#fff8d1;font-size:clamp(16px,2.2vw,27px);height:90%;padding:0 12px}
.nursery [data-grow=hunt] svg{height:77%;width:auto}

.nursery-modal{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:#11302aba;backdrop-filter:blur(4px);padding:8px}
.nursery-modal section{width:min(89vw,94dvh,900px);border:5px solid #f8c576;border-radius:36px;background:radial-gradient(ellipse at top,#fffef1,#fff1c9);box-shadow:0 10px 0 #815535,0 18px 54px #2343367a,inset 0 0 0 4px #fffef1;padding:clamp(10px,2dvh,22px);text-align:center;position:relative}
.nursery-modal h2{font-size:clamp(21px,4dvh,40px);color:#255e51}
.nursery .grow-head{justify-content:space-between;gap:6px}
.nursery .grow-head [data-grow=close],.nursery .grow-choices [data-grow=no]{background:#ffd7b5;color:#904337;font-size:calc(var(--tool)*.7)}
.nursery .grow-instruction{font-size:clamp(15px,2.75dvh,23px);font-weight:bold;margin:2dvh 0 1dvh;color:#79503e}
.grow-price{justify-content:center;height:clamp(90px,25dvh,280px);gap:20px;font-size:clamp(20px,4.2dvh,43px);margin:2.5dvh auto}
.grow-price>svg{height:120%;width:32%;transform:translateY(-21%)}
.grow-price>div{max-width:45%;display:grid;grid-template-columns:repeat(3,auto);gap:4px;justify-content:center}
.grow-price>div svg{height:min(10.5dvh,9vw,103px)}
.grow-price>div:has(:nth-child(4):last-child){grid-template-columns:repeat(2,auto)}
.grow-choices,.buy-budgets{justify-content:center;gap:6%;margin:1.2dvh auto}
.confirm-left .grow-choices,.confirm-left .specimen-body{flex-direction:row-reverse}
.seed-tray.return-seed{background:#f4ffb647;outline:3px dashed #fffbca;border-radius:18px}
.buy-budgets span{display:flex;align-items:center;justify-content:center;font-size:clamp(14px,2.6dvh,24px);color:#714131;min-height:44px;background:#ffe4b4;border-radius:31px;padding:3px 14px;font-weight:bold}
.buy-budgets span svg{height:clamp(26px,5dvh,50px)}
.nursery .grow-choices button{min-width:26%;height:clamp(48px,10dvh,89px);border-radius:23px}
.nursery .grow-choices [data-grow=buy],.nursery .specimen-side [data-grow=harvest]{background:linear-gradient(#c4f391,#6ed6ac);border-color:#5bbb88;font-size:clamp(19px,3.3dvh,34px);padding:5px 15px}
.grow-choices svg,.specimen-side button svg{height:87%;max-width:45%}
.nursery-modal .grow-book{width:min(92vw,125dvh,1010px)}
.flora-pages{gap:1.5vw;justify-content:center;margin-top:1.5dvh}
.flora-page{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));height:min(57dvh,620px);gap:1.2dvh;flex:1}
.nursery .flora-page button{border-radius:19px;flex-direction:column;min-height:0;background:#f8e6c2;border:2px solid #eabf87;font-size:clamp(14px,2.15dvh,22px);line-height:1.1;padding:2px}
.nursery .flora-page button[data-grown=true]{background:#e7f7ce;border-color:#66b78a}
.nursery .wish-page button[data-grown=false]{background:linear-gradient(#fffdf0,#ffe9c6);border-color:#efbf76}
.nursery .wish-page button[data-specimen=moon],.nursery [data-grow=touch][data-species=moon]{background:radial-gradient(ellipse at 55% 32%,#6867aa,#283962);color:#fffae2}
.nursery .wish-page button[data-specimen=rainbow],.nursery [data-grow=touch][data-species=rainbow]{background:linear-gradient(#aee5ff,#f0fff9 75%,#d1f2c0)}
.nursery .wish-page button[data-specimen=bubbles],.nursery [data-grow=touch][data-species=bubbles]{background:linear-gradient(#c5effa,#e7fff9)}
.nursery .wish-page button[data-grown=true]{border-color:#469e75}
.nursery .wish-fold,.nursery .wish-bud .wish-canopy,.nursery .wish-drip,.nursery .wish-mist,.nursery .wish-traveler,.nursery .wish-candy,.nursery [data-folded=true] .wish-canopy{opacity:0}
.nursery .wish-light{opacity:.13}
.nursery .wish-wake{opacity:.6}
.nursery .wish-page button[data-grown=true] i{background:#0b7258;border:2px solid #fff8d9;line-height:1.08}
.nursery .wish-bud .wish-fold,.nursery [data-folded=true] .wish-fold{opacity:1}
.nursery [data-grow=touch][data-species=lantern]{background:radial-gradient(ellipse,#ffe6a5,#f5b482 50%,#fff0c900 73%)}
.nursery [data-species=icecream] .wish-scoop path{transition:fill .22s}
.nursery .flora-page i{position:absolute;right:3px;top:3px;color:#fff;background:#288e62;font-size:19px;font-style:normal;width:24px;border-radius:30px}
.flora-page svg{height:78%;width:90%}
.flora-page .botanical-portrait{height:82%}
.nursery .flora-page.botanical-page button:not([data-grown=true]){background:radial-gradient(ellipse at 50% 36%,#fffef1,#ffebc9);border-color:#edbd76}
.nursery .flora-page.botanical-page button span{margin-top:-3%}
.flora-page.double-row{grid-template-rows:repeat(2,minmax(0,1fr))}
.flower-tabs{display:grid;grid-template-columns:repeat(12,minmax(44px,1fr));margin:1.7dvh auto 0;gap:clamp(3px,.62vw,10px);width:96%}
.nursery .flower-tabs button{height:clamp(46px,8.5dvh,82px);border-radius:38% 38% 25% 25%;background:linear-gradient(#fffef0,#ffebba);border:2px solid #e7b471;box-shadow:0 3px #ad6a3c66}
.nursery .flower-tabs button:nth-child(n+7){background:linear-gradient(#f9ffef,#cef2cb);border-color:#80c69a}
.nursery .flower-tabs button[aria-pressed=true]{background:#fffbd9;border-color:#236558;box-shadow:inset 0 0 0 2px #4dba88,0 4px #236558;transform:translateY(-5%)}
.flower-tabs svg{height:85%;width:92%}
.nursery .grow-look.with-seed .specimen-body{height:min(50dvh,500px)}
.nursery .with-seed .specimen-side{gap:1.5dvh}
.nursery .specimen-side [data-grow=choose]{background:linear-gradient(#ccfbaa,#78deb1);border-color:#53af86}
.nursery .with-seed .specimen-side [data-grow=choose] svg{width:36%;height:112%}
.nursery-modal .grow-look{width:min(88vw,103dvh,900px)}
.nursery .specimen-body{height:min(41dvh,400px);gap:5%;margin:3dvh 0;justify-content:center}
.grow-look h2{display:flex;align-items:center;gap:10px}
.grow-look h2 svg{height:var(--tool);width:var(--tool)}
.nursery [data-grow=touch]{width:43%;height:100%;border-radius:50%;background:radial-gradient(ellipse,#fffade 12%,#d3eebc 57%,#d3eebc00 71%)}
.nursery [data-grow=touch][data-bed=pond]{background:radial-gradient(ellipse,#fffadf,#b5f4e9 56%,#b5f4e900 71%)}
.nursery [data-grow=touch]>.pot-picture{height:99%;width:100%;overflow:visible}
.specimen-side{width:43%;display:flex;flex-direction:column;align-items:center;gap:2.4dvh;font-size:clamp(17px,2.9dvh,29px);font-weight:800}
.specimen-stats{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2.5dvh 1.5vw;width:100%;white-space:nowrap}
.specimen-stats span{display:flex;align-items:center;justify-content:center;background:#ffe2a0;border-radius:19px;height:min(9dvh,85px)}
.specimen-stats span:first-child{background:#cef2eb}
.specimen-stats svg{width:20%;max-height:88%}
.nursery .specimen-side button{width:100%;border-radius:19px;padding:4px;gap:8px;height:clamp(49px,10dvh,84px);font-size:clamp(15px,3dvh,31px)}
.nursery .grow-demo,.greenhouse-effects{width:100%;height:100%;position:absolute;inset:0;z-index:11;overflow:hidden;pointer-events:none}
.nursery .grow-demo *,.greenhouse-effects *{pointer-events:none}
.nursery .growth-ghost{position:absolute;top:0;left:0;pointer-events:none;z-index:7;filter:drop-shadow(0 6px 5px #4b1e1766);will-change:transform}
.nursery .growth-ghost svg{width:100%;height:100%}
.nursery .growth-ghost svg:not(:first-child){display:none}
.nursery .grow-spark{position:absolute;left:0;top:0;filter:drop-shadow(0 1px #61312466)}
.grow-spark svg{height:100%;width:100%}
@media(prefers-reduced-motion:no-preference){
 .nursery-bunny.delighted .bunny-arm.right{animation:dew-wave .55s ease 2}
 .nursery [data-grow=touch].play .plant-foliage{animation:garden-sway .9s ease-in-out;transform-origin:0px 8px}
 .nursery .play .pond-rings,.nursery .just-grown .pond-rings,.nursery .just-planted .pond-rings{animation:pond-waves 1.2s ease-out 2;transform-origin:0px 4px}
 .nursery .play .visitor-wing{animation:garden-wing .16s ease-in-out 14;transform-origin:center}
 .nursery .garden-visitor{animation:garden-visit 2.3s ease-in-out both;position:absolute;top:10%;left:31%;height:29%;width:29%;pointer-events:none;filter:drop-shadow(0 2px 1px #64312d66)}
 .nursery .play .puff-filament{animation:blow-fluff 1.48s ease-out var(--lag);transform-origin:0 0}
 .nursery [data-slot].just-grown .plant-foliage{transform-origin:0px 5px;animation:dew-pop .7s ease-out}
 .nursery [data-slot].just-planted>.pot-picture{animation:dew-pop .42s ease-out;transform-origin:50% 95%}
 .nursery [data-slot].bounce{animation:pot-bounce .4s ease-out}
 .nursery .nursery-wallet.received{animation:dew-pop .5s ease-in-out}
 .nursery .grow-choices [data-grow=buy]{animation:none}
}
@keyframes garden-sway{22%{transform:rotate(8deg)}54%{transform:rotate(-9deg) scale(1.05)}80%{transform:rotate(4deg)}}
@keyframes garden-wing{50%{transform:scaleY(.39)}}
@keyframes garden-visit{0%{opacity:0;transform:translate(122%,-40%) rotate(-28deg) scale(.46)}22%{opacity:1;transform:translate(84%,19%) rotate(-16deg)}50%{transform:translate(21%,-14%) rotate(8deg)}68%{opacity:1;transform:translate(6%,9%) rotate(-8deg)}100%{opacity:0;transform:translate(-107%,-65%) rotate(-25deg) scale(.6)}}
@keyframes pond-waves{0%{opacity:.1;transform:scale(.5)}30%{opacity:1}100%{opacity:0;transform:scale(1.48)}}
@keyframes blow-fluff{35%{opacity:1;transform:translate(0,-4px)}65%{opacity:0;transform:translate(5px,-20px)}75%{opacity:0;transform:scale(.55)}100%{opacity:1}}
@keyframes pot-bounce{25%{transform:translateX(-4px)}65%{transform:translateX(4px)}}
@media(max-height:565px),(max-width:850px){
 .nursery{--tool:44px}
 .nursery header{padding:4px var(--edge) 6px;gap:9px}
 .nursery h1{font-size:21px}
 .nursery .garden-aisle{padding:12px max(var(--edge),3vw) 17px;gap:4.3vw}
 .nursery footer{height:clamp(64px,17dvh,99px);gap:1vw}
 .nursery footer [data-grow=water],.nursery footer [data-grow=undo]{border-radius:15px;width:88px;font-size:13px;padding:1px;border-width:2px}
 .nursery footer [data-grow=undo]{width:57px}
 .nursery footer [data-grow=water] i{font-size:13px;width:21px}
 .nursery footer [data-grow=water] svg{height:67%}
 .nursery .nursery-line{min-height:24px;font-size:14px;padding:2px 5px 4px}
 .nursery [data-seed] svg{height:72%}
 .nursery .planter-row:before{border-radius:6px;box-shadow:inset 0 2px 0 #ffebbb,0 0 0 2px #825238,0 4px 0 #b96c37,0 6px 0 #77432e}
 .nursery [data-slot]:before{border-radius:7px;border-width:1px}
 .nursery .planter-row [data-slot]>.pot-picture{height:98%}
 .nursery .planter-row [data-kind=empty]>.pot-picture{height:115%}
 .nursery [data-slot]:after{inset:2px}
 .nursery .new-pot small{font-size:12px}
 .nursery-modal section,.nursery-modal .grow-look{width:min(90vw,120dvh);border-radius:24px}
 .nursery .grow-book{width:min(95vw,max(610px,166dvh))}
 .flora-page{height:49dvh;gap:4px}
 .nursery .flora-page button{font-size:12px;border-radius:9px;flex-direction:row}
 .flora-page svg{width:49%;height:90%}
 .flora-page .botanical-portrait{width:50%;height:96%}
 .nursery .flora-page.botanical-page button span{margin-top:0}
 .nursery .flora-page i{font-size:12px;width:14px}
 .nursery .grow-instruction{margin:1dvh 0 .5dvh;font-size:14px}
 .flower-tabs{margin-top:7px;gap:3px;width:100%}
 .nursery .flower-tabs button{height:44px}
 .nursery .with-seed .specimen-side button{height:clamp(44px,10dvh,56px)}
 .nursery .with-seed .specimen-stats{gap:1dvh}
 .nursery .grow-look.with-seed .specimen-body{height:54dvh}
 .nursery .grow-price{height:23dvh}
 .nursery .grow-shop .grow-instruction{margin-top:9px}
 .nursery .grow-shop{width:min(93vw,135dvh)}
 .grow-choices,.buy-budgets{margin:3px 0}
 .nursery .specimen-side [data-grow=harvest]{padding:4px 7px}
}
@media(max-width:710px){
 .nursery h1{font-size:17px}
 .nursery-wallet{min-width:70px;padding:2px 6px}
 .nursery [data-grow=album] span,.nursery-bunny,.nursery-capacity{display:none}
 .nursery [data-grow=album]{margin-left:auto;padding:2px}
 .nursery .seed-tray>button{min-width:44px}
 .nursery footer [data-grow=water]{width:68px}
}
@media(max-width:630px){
 .flower-tabs{grid-template-columns:repeat(6,minmax(44px,1fr))}
 .flower-tabs button:nth-child(-n+6){display:none}
}
@media(prefers-reduced-motion:reduce){.nursery .bonus-gesture{opacity:1;animation:none}}
${numberSkin}
${houseSkin}
${visitSkin}
${surpriseSkin}
${reportSkin}
`;
