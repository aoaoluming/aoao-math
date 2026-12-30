// Keep the toolbar and the room-buying illustration in the lazy room.
export const houseSkin = `
.nursery .house-tray:empty,.nursery.has-houses h1,.nursery footer [data-grow=water] i:empty{display:none}
.nursery:not(.has-houses) .house-back,.nursery.has-houses [data-grow=home] svg:first-child{display:none}
.nursery .house-tray{display:flex;align-items:center;gap:clamp(6px,1vw,16px);flex:none;margin-left:clamp(13px,2vw,28px);position:relative}
.nursery .house-tray:not(:empty):before{content:"";position:absolute;left:clamp(-23px,-1.6vw,-10px);height:77%;width:2px;background:#ffffff80;box-shadow:-1px 0 #27363160}
.nursery.has-houses header{gap:clamp(7px,1.1vw,17px);padding-inline:max(var(--edge),1.6vw)}
.nursery.has-houses .nursery-capacity{font-size:clamp(14px,1.65vw,22px)}
.nursery .house-tray button{width:calc(var(--tool)*1.22);border-radius:26%;border:2px solid #90c9ac;background:#17594f;box-shadow:inset 0 -4px #174b49}
.nursery .house-tray button[aria-pressed=true]{background:#fffac5;border-color:#ffe071;box-shadow:0 3px #88522a,0 0 0 2px #fff5c3,inset 0 -4px #efbd63}
.nursery .house-tray button[aria-pressed=true]:after{content:"";position:absolute;bottom:-10px;left:calc(50% - 8px);border-top:9px solid #ffe071;border-inline:8px solid transparent}
.nursery .house-tray button .house-roof{width:100%;height:98%;overflow:visible}
.nursery .house-tray [aria-pressed=false] .house-roof{height:86%}
.nursery .house-tray i{position:absolute;right:-1px;top:-1px;border-radius:50%;width:calc(var(--tool)*.4);height:calc(var(--tool)*.4);background:#eafcfd;box-shadow:0 1px 1px #244d5a85;display:grid;place-items:center}
.nursery .house-tray [aria-pressed=false]:not([data-dry="0"]){border-color:#9af3ff;box-shadow:inset 0 0 0 2px #168abb,0 0 7px #86e5ff80}
.nursery .house-tray i svg{height:104%;width:104%}
.nursery .house-tray [data-grow=add-house]{width:auto;padding:0 9px 0 4px;border-radius:18px;background:linear-gradient(#fff2a7,#ffb754);border-color:#ffedbb;color:#783e1e;box-shadow:0 4px #7b4e2b,inset 0 -3px #e47e39;font-size:clamp(20px,3.4dvh,32px);gap:3px}
.nursery .house-tray [data-grow=add-house] span{position:relative;display:flex;width:var(--tool);height:93%;margin-right:4px}
.nursery .house-tray [data-grow=add-house] span svg+svg{height:56%;width:56%;position:absolute;bottom:-3%;right:-6%}
.nursery .house-tray [data-grow=add-house]>svg{height:76%;width:calc(var(--tool)*.54)}
.roof-1,.nursery[data-current-house="1"]{--roof:#67d4a4}
.roof-2,.nursery[data-current-house="2"]{--roof:#ff977e}
.roof-3,.nursery[data-current-house="3"]{--roof:#7ccffd}
.roof-4,.nursery[data-current-house="4"]{--roof:#c699ef}
.nursery[data-current-house="2"]{--glass:#f7ae90;--horizon:#ffe5c4;--wall:#9b5042}
.nursery[data-current-house="3"]{--glass:#81cafa;--horizon:#e1f7fc;--wall:#2d688e}
.nursery[data-current-house="4"]{--glass:#b39dda;--horizon:#ffd9e3;--wall:#68558a}
.nursery #houseSky stop:first-child{stop-color:var(--glass,#8fdacf)}
.nursery #houseSky stop:nth-child(2){stop-color:var(--horizon,#fbe9a4)}
.nursery.has-houses header{background:linear-gradient(175deg,#0002,#fff1 45%,#0002),var(--wall,#23756a)}
.nursery.has-houses footer [data-grow=water]{border-color:#fffee5;background:linear-gradient(#fff,#ffffff12),var(--roof);color:#244344}
.nursery.has-houses footer [data-grow=water]:not([data-count="0"]) i{display:flex;align-items:center;justify-content:center;width:auto;aspect-ratio:auto;padding:0 6px 0 2px;border-radius:24px}
.nursery.has-houses footer [data-grow=water] i svg{height:100%;width:1.15em}
.nursery footer [data-grow=water] .can-house{position:absolute;height:39%;width:28%;left:0;top:0}
.nursery footer [data-grow=water] .can-house svg{height:100%;width:100%}
.nursery.has-houses footer [data-grow=water][data-count="0"]{background:linear-gradient(#f6fff5,#ffffffa0),var(--roof)}
.nursery .room-shop{width:min(91vw,108dvh,840px)}
.room-offer,.room-money,.room-cost,.room-reserve,.room-budget strong{display:flex;align-items:center;justify-content:center}
.room-offer{margin:2dvh auto 3dvh;gap:3%;font-size:clamp(16px,2.8dvh,27px);font-weight:bold}
.room-gift{width:44%;padding:0 8px 1.3dvh;border-radius:24px;background:linear-gradient(#b9efec,#fff3b6 73%,#d4eaab);border:2px solid #89b896}
.room-gift>.house-roof{height:clamp(46px,12dvh,126px);width:48%}
.empty-row{display:grid;grid-template-columns:repeat(4,1fr);gap:.9dvh 3px;position:relative;margin:0 auto 2dvh;isolation:isolate}
.empty-row:before,.empty-row:after{content:"";position:absolute;inset:37% 0 52%;background:#faca82;box-shadow:0 2px #965338;border-radius:6px;border:1px solid #a26344;z-index:-1}
.empty-row:after{inset:91% 0 -1%}
.empty-row svg{width:100%;height:min(7dvh,66px)}
.room-budget{width:49%;font-size:clamp(15px,2.5dvh,25px)}
.room-cost{gap:1vw;background:#ffe6af;border-radius:22px;border:2px solid #efc379;font-size:1.15em;color:#83432c}
.room-cost strong{font-size:clamp(30px,6.6dvh,62px);gap:4px}
.room-money{gap:4%;margin:2.1dvh 0 .8dvh}
.room-money span:last-child{color:#80461e}
.room-money b{font-size:1.65em}
.room-money strong{font-size:1.46em;color:#75422b;margin-top:.55dvh}
.room-budget svg{height:1.2em;width:1em}
.room-spend{height:clamp(11px,2.1dvh,24px);border-radius:16px;overflow:hidden;border:2px solid #ab602a;background:#ed9457}
.room-spend i{display:block;height:100%;background:#68ca84;margin-left:auto}
.room-money strong svg{width:1.25em;margin-right:3px}
.room-budget .missing-carrots{display:flex;align-items:center;justify-content:center;margin:1.2dvh auto 0;padding:.25em .6em;background:#ffe0bc;border-radius:26px;color:#90401d;width:fit-content}
.room-budget .missing-carrots svg{width:1em;height:1.55em}
.missing-carrots svg path{fill:none;stroke:#ac6237;stroke-width:3.6;stroke-dasharray:5 6}
.missing-carrots svg path:nth-child(n+3){display:none}
.room-reserve{font-size:.9em;gap:3px;color:#6f412b;margin:1.3dvh auto 0;background:#fbe3b4;border-radius:28px;width:fit-content;padding:3px 12px}
.room-reserve svg:first-child{height:2.35em;width:2em}
.room-reserve svg:not(:first-child){height:1.65em;width:1.12em}
.room-shop .grow-choices{gap:6%;margin:1dvh auto}
.nursery .room-shop .grow-choices button{width:38%;height:clamp(50px,9dvh,80px);font-size:clamp(18px,3.2dvh,29px);border-radius:18px}
.nursery .room-shop [data-grow=buy-house]{background:linear-gradient(#e2f4de,#bde8cf);border-color:#78b395;gap:.3em}
.nursery .room-shop [data-grow=buy-house]:disabled{background:#edeeeb;border-color:#bac3bc;color:#57645e;box-shadow:none;filter:grayscale(1);opacity:.72}
.nursery .room-shop [data-grow=buy-house] svg{height:78%;width:24%}
.nursery .room-shop .grow-instruction{font-size:clamp(14px,2.56dvh,21px)}
@media(max-width:1120px){
 .nursery.has-houses header :is([data-grow=numbers],[data-grow=album]) span{display:none}
 .nursery.has-houses header :is([data-grow=numbers],[data-grow=album]){padding:0 4px;margin-left:0}
 .nursery.has-houses .nursery-wallet{min-width:82px;padding:2px 10px 2px 4px;gap:1px}
}
@media(max-width:710px){
 .nursery.has-houses header{gap:5px}
 .nursery.has-houses .house-tray{gap:5px;margin-right:auto}
 .nursery.has-houses .house-tray button[data-house]{width:var(--tool)}
 .nursery.has-houses .nursery-wallet{min-width:0;font-size:17px;padding:2px 5px}
 .nursery.has-houses .nursery-wallet svg{width:29px}
}
@media(max-height:565px),(max-width:850px){
 .nursery .room-shop{width:min(93vw,148dvh);padding:8px 12px}
 .room-offer{margin:1.2dvh 0 1.4dvh;gap:2%;font-size:14px}
 .room-gift{border-radius:15px}
 .room-gift>.house-roof{height:12dvh}
 .room-budget{font-size:14px}
 .room-money{margin-top:1.2dvh}
 .room-reserve{margin-top:1dvh;padding:1px 10px}
 .room-budget .missing-carrots{margin-top:.6dvh;padding:1px 8px}
 .room-reserve svg:first-child{height:2em}
 .nursery .room-shop .grow-instruction{margin:1.4dvh 0 .3dvh}
 .nursery .room-shop .grow-choices button{height:45px}
}
@media(prefers-reduced-motion:no-preference){
 .nursery .enter-house .flower-rack{animation:room-open .24s ease-out}
 .nursery .house-tray .needs-water i{animation:room-beckon .65s ease-in-out 2}
}
@keyframes room-open{from{transform:translateX(var(--door-step));opacity:.6}}
@keyframes room-beckon{50%{transform:translateY(30%) scale(1.2)}}
`;
