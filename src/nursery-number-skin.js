export const numberSkin = `
.nursery header [data-grow=numbers]{border-radius:20px;padding:1px 14px 1px 6px;background:linear-gradient(#fff9cb,#ffcf7f);border-color:#ffefa8;color:#743e31}
.nursery header [data-grow=numbers] svg{height:105%;width:var(--tool)}
.nursery .number-page{grid-template-columns:repeat(30,minmax(0,1fr));column-gap:0}
.nursery .number-page button{grid-column:span 6;margin:0 4px;background:radial-gradient(ellipse at 50% 30%,#fffef7 25%,#ffedc8 90%);border-color:#f1bc77;box-shadow:0 3px #cb885b66,inset 0 0 0 3px #ffffed}
.nursery .number-page button:nth-child(11){grid-column:4/span 8}
.nursery .number-page button:nth-child(n+12){grid-column:span 8}
.nursery .number-page button:nth-child(n+11):not([data-grown=true]){background:radial-gradient(ellipse at 50% 25%,#f7ffff,#d6f5ed);border-color:#76cbb3}
.number-page button svg{width:100%;height:100%}
.number-page button span{display:none}
.nursery .number-look{width:min(93vw,138dvh,1110px)}
.nursery .number-body{height:min(61dvh,620px);gap:3%;margin:2dvh 0;flex-direction:row}
.nursery-modal:not(.confirm-left) .number-body.picking{flex-direction:row-reverse}
.number-bloom{width:41%;height:100%;display:grid;grid-template-rows:minmax(0,1fr) auto auto;gap:1.5dvh;justify-items:center;align-items:center;min-width:0}
.nursery .number-bloom [data-grow=touch]{min-height:0;width:100%;border-radius:30%;background:radial-gradient(ellipse,#fffce6 24%,#c9efbbaa 55%,transparent 70%)}
.number-care,.number-care span,.pond-head,.pond-head output{display:flex;align-items:center;justify-content:center}
.number-care{gap:10px;width:100%;font-size:clamp(15px,2.6dvh,26px);font-weight:bold}
.number-care span{width:42%;height:clamp(27px,5.4dvh,56px);background:#bef0f2;gap:5px;border-radius:34px}
.number-care span+span{background:#ffe09d;color:#894524}
.number-care svg{height:95%;max-width:39%}
.number-bloom .specimen-side{width:100%;flex-direction:row;gap:8px;justify-content:center}
.number-bloom .specimen-side button{height:clamp(46px,8.6dvh,76px);gap:3px;font-size:clamp(14px,2.8dvh,26px);max-width:80%}
.nursery .number-bloom [data-grow=choose]{background:linear-gradient(#ccfbaa,#78deb1);border-color:#53af86}
.number-bloom [data-grow=choose] svg{height:105%;max-width:45%;width:42%}
.nursery.can-plant [data-grow=water]{filter:saturate(.52);opacity:.78}
.nursery.can-plant [data-kind=dry] .thirst-mark{opacity:.24}
.fly-panel{position:relative;display:flex;flex-direction:column;width:55%;height:100%;background:linear-gradient(#354a85,#224470 58%,#0d777b);border:3px solid #5777a2;box-shadow:0 3px 0 #17445c,inset 0 0 0 2px #d0f0ff49;border-radius:27px;min-height:0;isolation:isolate;overflow:hidden}
.fly-panel .fly-def{position:absolute;height:0;width:0}
.pond-head{padding:6px 9px;gap:12px;justify-content:space-between;background:#17274c66}
.pond-head output{margin:0 0 0 8px;color:#fff5dc;gap:.4em;font-size:clamp(15px,2.7dvh,27px);font-weight:bold}
.pond-head output b{color:#ffed7e;font-size:1.36em;min-width:1ch}
.nursery .pond-head button{background:#45659a;border:2px solid #9bcbed;border-radius:18px;height:var(--tool);min-width:var(--tool)}
.pond-head button svg{height:90%;width:calc(.9*var(--tool))}
.nursery .pond-head [data-grow=compare]{background:#fff5cb;border-color:#faca76;padding:1px 5px}
.pond-head [data-grow=compare] svg:first-child{height:110%;width:calc(var(--tool)*1.3)}
.pond-head [data-grow=compare] svg+svg{width:calc(var(--tool)*.5)}
.nursery .pond-head [data-pair=number99]{flex-direction:row-reverse}
.pond-head [data-pair=number99] svg+svg{transform:scaleX(-1)}
.nursery [data-grow=pond]{width:100%;flex:1;min-height:0;flex-direction:column;padding:2% 4%;overflow:hidden}
.pond-row{display:flex;width:100%;flex:1;justify-content:center;min-height:0;gap:0}
.pond-row [data-flies]{display:flex;align-items:center;justify-content:center;flex:1;position:relative;min-width:0;--wing:#86bedb;--head:#abe0ec;--tail:#7792bf;--awake:0;--sleep:1}
.fly-small [data-flies]{max-width:40%}
.glow-bug{width:86%;height:92%;max-width:144px;overflow:visible}
.fly-rows .glow-bug,.missing-fly{width:9.3%;height:98%;flex:none}
.fly-rows .glow-bug:nth-child(6){margin-left:4%}
.fly-rows [data-flies]:before{content:"";position:absolute;inset:2% 0 2%;border-radius:26px;background:linear-gradient(90deg,#bcefff14 48.5%,transparent 48.5% 51.5%,#bcefff14 51.5%);z-index:-1}
.fly-rows .pond-row:nth-child(6){margin-top:1.4%}
.fly-rows .pond-row:nth-child(10) [data-flies]:before{box-shadow:0 0 0 1.5px #8bd8cc}
.missing-fly{display:grid;place-items:center}
.missing-fly:after{content:"";display:block;height:96%;max-width:100%;aspect-ratio:1;border:2px dashed #fff7de;background:#142d55;border-radius:50%;box-sizing:border-box}
.fly-rows[data-total="100"] .pond-row:last-child .glow-bug:last-child{border-radius:50%;box-shadow:inset 0 0 0 2px #fffdeb,0 0 0 1.5px #ffa53f;background:#184377}
.pond-row [data-lit=true]{--wing:#fffbca;--head:#ffc668;--tail:#fff652;--awake:1;--sleep:0}
[data-lit=true] .glow-bug{filter:drop-shadow(0 0 4px #ffe675ab)}
.fly-small [data-lit=true] .glow-bug{filter:drop-shadow(0 0 10px #fee3529c)}
.nursery [data-grow=pond][data-total="0"]{background:radial-gradient(ellipse at 54% -40%,#a0dbe76b,transparent 60%),repeating-radial-gradient(ellipse 50% 22% at 35% 38%,transparent 0 29%,#94ffff22 30% 31%,transparent 32% 53%)}
.pond-ripple,.pond-fish{position:absolute;top:var(--pond-y,59%);left:var(--pond-x,36%);transform:translate(-50%,-50%);width:24%;height:30%}
.pond-fish{opacity:0}
.splash .pond-fish{opacity:.68}
.pond-ripple{height:16%;border:3px solid #a7f3ea;border-radius:50%;opacity:.33}
.splash .pond-ripple{opacity:1}
@media(prefers-reduced-motion:no-preference){
 .nursery header [data-grow=numbers] svg{animation:bud-hello 1.3s .6s ease}
 [data-lit=true]:not(.kept-light) .glow-bug{animation:firefly-wake .32s var(--lag) both ease-out}
 .pond-fish{transition:top .17s ease-out,left .17s ease-out}
 .splash .pond-ripple{animation:pond-swish .72s ease-out infinite}
 .fish-visit .pond-fish{animation:fish-dive 1.15s both ease-out}
 .fish-visit .pond-ripple{animation:pond-swish 1.1s ease-out}
}
@keyframes fish-dive{from{opacity:.68}to{opacity:0;transform:translate(-35%,-38%) scale(.75)}}
@keyframes bud-hello{20%,64%{transform:rotate(-10deg)}43%,80%{transform:rotate(8deg)}}
@keyframes firefly-wake{0%{transform:scale(.83);filter:none}55%{transform:scale(1.09) translateY(-3%)}}
@keyframes pond-swish{from{transform:translate(-50%,-50%) scale(.3);opacity:.95}to{transform:translate(-50%,-50%) scale(1.9);opacity:0}}
@media(max-height:565px),(max-width:850px){
 .nursery .number-look{width:min(94vw,175dvh);border-radius:23px}
 .nursery .number-body{height:59dvh;gap:2%;margin:1dvh auto}
 .number-bloom{gap:1dvh}
 .nursery .number-bloom .specimen-side button{padding:2px 3px;font-size:14px;height:44px;border-radius:13px}
 .number-bloom .specimen-side{gap:5px}
 .number-care{font-size:14px}
 .fly-panel{border-radius:19px}
 .pond-head{padding:1px 4px;gap:6px}
 .nursery [data-grow=pond]{padding:1% 3%}
 .nursery .number-page button{margin:0 2px}
 .number-page button svg{height:100%;width:100%}
 .missing-fly:after{border-width:1px}
}
@media(max-width:760px){
 .nursery header [data-grow=numbers]{padding:1px 5px}
 .nursery header [data-grow=numbers] span{display:none}
 .nursery header [data-grow=numbers]{margin-left:auto}
 .nursery header [data-grow=album]{margin-left:0}
}
`;
