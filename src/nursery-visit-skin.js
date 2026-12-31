export const visitSkin = `
/* The two rabbits are always the door to the other greenhouses. */
.nursery [data-visit=friends],.nursery [data-visit=gifts]{
  background:linear-gradient(#fff9de,#ffc194);border-color:#ffe8b4;color:#853a32;
  border-radius:19px;padding:1px 10px 1px 6px;flex:none
}
.nursery [data-visit=friends] svg{width:calc(var(--tool)*1.04);height:98%}
.nursery [data-visit=gifts]{position:relative;padding:0;width:calc(var(--tool)*1.52);background:linear-gradient(#fffbed,#ffbbb0)}
.nursery [data-visit=gifts]>.flower-box{width:78%;height:110%;margin-right:18%}
.nursery [data-visit=gifts]>.friend-avatar{position:absolute;right:-5%;bottom:-6%;width:45%;height:72%}
.nursery header [data-visit=gifts]{margin-left:clamp(4px,.65vw,10px)}
.nursery [data-visit=gifts] b{position:absolute;right:-4%;top:-9%;padding:1px 5px;background:#bd354a;border:1.5px solid white;border-radius:19px;color:white;font-size:15px}
.nursery .visit-title:empty,.nursery .visit-tools:empty,.nursery.visiting :is(h1,.nursery-capacity,[data-grow=album],[data-grow=numbers]),
.nursery:is(.visiting,.receiving) :is(.seed-tray,[data-grow=undo]),.nursery.receiving :is([data-grow=water],[data-grow=album],[data-grow=numbers],[data-grow=add-house],[data-visit=friends]){display:none}
.nursery.visiting header{background:linear-gradient(110deg,#794254,#9e5153);border-bottom-color:var(--friend)}
.nursery.visiting header:after{content:"";position:absolute;inset:0;z-index:-1;background:var(--friend);opacity:.21;pointer-events:none}
.nursery.visiting header{position:relative}
.nursery.visiting [data-visit=friends]{order:-3}
.nursery.visiting .visit-title{order:-2;display:flex;align-items:center;gap:5px;font-size:clamp(17px,2.5vw,31px);font-weight:850;color:#fff8df;white-space:nowrap;min-width:0}
.nursery .visit-who{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:0}
.visit-who b,.friend-door b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:9em;min-width:0}
.visit-title .visit-who b{max-width:19vw}
.nursery .visit-title svg{height:calc(var(--tool)*1.08);width:calc(var(--tool)*1.08);flex:none}
.nursery.visiting .house-tray{order:-1}
.nursery.visiting .nursery-wallet{margin-left:auto;color:#ffefb1;background:#543b3bb3}
.nursery.visiting .nursery-wallet .friend-avatar{width:calc(var(--tool)*.83);height:auto;margin-right:-4px}
.nursery.visiting [data-grow=home]{order:2}
.nursery.visiting [data-grow=home] svg:first-child{display:block}
.nursery.visiting [data-grow=home] .house-back{display:none}
.nursery.visiting footer,.nursery.visiting .nursery-line{background:#864555}
.nursery.visiting footer{background:linear-gradient(180deg,#a55856,#864555)}
.nursery .visit-tools{display:flex;flex:1;height:100%;align-items:center;justify-content:center;gap:3vw}
.nursery .visit-tools [data-visit=give]{height:84%;gap:1.2vw;border-radius:36px;background:linear-gradient(#fff9db,#ffd697);color:#7c4136;
  border:3px solid #fff0c0;box-shadow:0 4px 0 #69373a,inset 0 -5px #dc84544f;padding:0 2.6vw;font-size:clamp(17px,3.7dvh,32px)}
.nursery .visit-tools [data-visit=give] svg{height:84%;width:min(9.5dvh,8.5vw)}
.nursery .visit-tools [data-visit=give] svg:not(.friend-avatar,.flower-box){width:min(6dvh,6vw);height:70%}
.nursery .visit-tools .delivered .flower-box{filter:drop-shadow(0 0 7px #fff)}
.nursery .visit-panel{width:min(92vw,116dvh,930px);padding:clamp(10px,2.3dvh,24px);box-shadow:0 9px #935a37,0 17px 50px #223c3b80,inset 0 0 0 5px #fffbec}
.nursery .visit-panel h2{font-size:clamp(22px,4.6dvh,40px)}
.visit-panel .grow-instruction{margin-bottom:.4dvh}
.nursery .visit-pages,.nursery .friend-line,.friend-note,.parcel-pair,.received-flower{
  display:flex;align-items:center;justify-content:center;min-width:0
}
.nursery .visit-pages{gap:1.1vw}
.nursery .friend-line{gap:1.3vw;flex:1}
.nursery .visit-arrow,.nursery [data-visit=put-back]{width:var(--tool);height:var(--tool);flex:none;border-radius:32%;
  border:2px solid #fac779;background:linear-gradient(#fff8d5,#ffdea1);box-shadow:0 4px #865c3a77}
.nursery .visit-arrow svg{width:65%;height:65%}
.nursery .visit-arrow[data-visit=prev] svg{transform:scaleX(-1)}
.nursery .visit-arrow:disabled{opacity:.35}
.nursery .friend-list .visit-pages{margin:3.5dvh 0 2.4dvh}
.nursery .friend-door{display:flex;flex-direction:column;position:relative;isolation:isolate;overflow:hidden;
  flex:0 1 min(18vw,23dvh);height:clamp(124px,34dvh,304px);border:3px solid #b57844;border-radius:90px 90px 21px 21px;
  box-shadow:0 6px 0 #95563377,inset 0 0 0 4px #fff7d5;background:linear-gradient(#fffdf0,#fff0ce);
  padding:1.4dvh 5px .65dvh;justify-content:space-evenly;gap:3px;color:#563936;font-size:clamp(16px,3dvh,26px)}
.nursery .friend-door:before{content:"";position:absolute;inset:5px;background:var(--friend);opacity:.17;border-radius:inherit;z-index:-1}
.nursery .friend-door>.friend-avatar{width:85%;height:56%;filter:drop-shadow(0 3px #63371536)}
.nursery .friend-door b{max-width:100%}
.nursery .friend-door>.friend-avatar:nth-last-child(2){height:67%;width:94%}
.nursery .door-sign{display:flex;align-items:center;justify-content:center;background:#fffbe4;border-radius:30px;width:78%;height:24%;gap:4px}
.nursery .door-sign svg{height:88%;width:39%;overflow:visible}
.friend-note{flex-direction:column;gap:1.6dvh;margin:3dvh auto}
.friend-note svg{height:23dvh;width:36vw}
.nursery .friend-note button{background:#b6efd2;border-radius:19px;border:3px solid #84c6a5;font-size:clamp(18px,3dvh,28px);height:var(--tool);width:44%}
/* A real flower moves from the left hand to the box or basket on the right. */
.nursery .parcel-panel{width:min(93vw,126dvh,985px)}
.parcel-pair{gap:1vw;margin:1.7dvh auto 2dvh}
.parcel-origin,.parcel-end{display:grid;grid-template-rows:auto minmax(0,1fr);gap:1.2dvh;height:54dvh;max-height:535px;min-width:0}
.parcel-origin{width:53%}
.parcel-end{width:32%}
.parcel-pair .visit-who,.received-flower .visit-who{font-size:clamp(18px,3.2dvh,29px)}
.parcel-pair .visit-who svg{width:clamp(45px,9.5dvh,87px);height:clamp(45px,9.5dvh,87px);flex:none}
.parcel-pair .visit-pages{gap:1vw;height:100%}
.parcel-pair .visit-arrow{width:clamp(44px,4.5vw,60px);height:clamp(46px,9dvh,75px)}
.bouquets{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);min-width:0;height:100%;gap:1.3dvh}
.nursery [data-carry]{background:linear-gradient(#fbffdf,#cce8bd);border:3px solid #94b879;border-radius:21px;position:relative;min-height:0;min-width:0}
.nursery .carry-art,.nursery .carry-art>svg{display:block;width:100%;height:100%;overflow:visible;min-height:0}
.nursery .bouquets button{padding:5% 0 3%}
.nursery .bouquets .house-roof{position:absolute;top:0;left:0;width:min(32%,6dvh);height:auto}
.nursery .bouquets button:only-child{grid-column:1/-1;margin:auto;width:80%;height:100%;border-radius:30px}
.nursery .bouquets [aria-pressed=true]{border-color:#308659;background:linear-gradient(#ffffc2,#a2eeb8);box-shadow:0 0 0 4px #eebe51}
.nursery .gift-way{width:6%;margin-top:9dvh}
.nursery .gift-way svg{width:85%;height:auto}
.nursery [data-parcel]{flex-direction:column;border-radius:30px;background:linear-gradient(#ffecce,#ffcaba);border:4px dashed #cb765e;gap:1dvh;font-size:clamp(16px,3.1dvh,28px);color:#8c3937;min-height:0;justify-content:center}
.nursery .pick-pair [data-parcel]{background:linear-gradient(#fff7ce,#ffca75);border-color:#c47b2e;color:#773514}
.nursery [data-parcel]>svg{height:64%;width:82%}
.nursery [data-parcel] b{display:flex;align-items:center;gap:2px;white-space:nowrap;height:16%}
.nursery [data-parcel] b svg{height:84%;width:1em}
.nursery [data-parcel]:is(.parcel-ready,.parcel-selected){border-style:solid;border-color:#408e65;box-shadow:0 0 0 5px #90d78c,0 0 18px 8px #fdf9ce}
.nursery .pot-sender{position:absolute;right:2%;bottom:0;z-index:2;height:39%;aspect-ratio:1}
.nursery .pot-sender>.friend-avatar{height:100%;width:100%;filter:drop-shadow(0 2px 1px #75402b77)}
.nursery .pot-sender .gift-bow{width:79%;position:absolute;left:-20%;top:-35%;transform:rotate(-21deg)}
.nursery .flower-from{display:inline-flex;align-items:center;gap:4px;border-radius:40px;padding:0 9px 0 1px;background:#ffdebf;color:#864537;font-size:.73em}
.nursery .flower-from .visit-who b{max-width:17vw}
.nursery .grow-look [data-grow=touch] .detail-sender{position:absolute;right:-1%;bottom:3%;height:29%;width:34%;display:block;filter:drop-shadow(0 2px #86593f66)}
.nursery .grow-look [data-grow=touch] .detail-sender>.gift-bow{position:absolute;top:-36%;left:-10%;width:83%;height:75%;transform:rotate(-19deg)}
.nursery .grow-look [data-grow=touch] .detail-sender>.friend-avatar{width:100%;height:100%}
.nursery .grow-look [data-grow=touch] .detail-sender>.action-picture{position:absolute;bottom:0;left:1%;width:39%;height:43%;border-radius:50%;border:1px solid #bc8853;background:#fffde0}
.nursery.receiving .new-pot{display:none}
.nursery .grow-head h2 .flower-from svg{height:var(--tool);width:var(--tool);flex:none}
.nursery .grow-head h2 .flower-from>.gift-bow{width:calc(var(--tool)*.68);height:calc(var(--tool)*.62)}
.nursery.receiving footer,.nursery.receiving .nursery-line{background:#9c4554}
.nursery.receiving .visit-pages{height:100%;gap:2vw}
.nursery .received-flower{gap:2.2vw;color:#fff7cf;height:100%}
.nursery .received-flower .friend-avatar{height:min(11dvh,110px);width:min(11dvh,110px)}
.nursery .received-flower .visit-who b{max-width:20vw}
.parcel-destination{display:flex;flex-direction:column;min-height:0;gap:1.6dvh}
.parcel-destination>[data-parcel]{flex:1;min-height:0;width:100%}
.nursery .chosen-samples{display:flex;gap:5px;align-items:center;justify-content:center;height:clamp(44px,9.2dvh,81px);flex:none}
.nursery .chosen-samples:empty{display:none}
.nursery .chosen-samples button{min-width:44px;height:100%;width:30%;padding:2px;background:#fffbea;border:2px solid #da9f55;border-radius:15px}
.chosen-samples svg{width:94%;height:90%;overflow:visible}
.chosen-samples b{position:absolute;right:-4px;bottom:-4px;border-radius:50%;background:#b54137;color:white;font-size:18px;line-height:18px;width:19px;height:19px}
.nursery .chosen-samples.many{display:grid;grid-template-columns:repeat(3,minmax(44px,1fr));grid-template-rows:repeat(2,minmax(44px,1fr));gap:5px;height:clamp(93px,17dvh,150px)}
.nursery .chosen-samples.many button{width:100%;border-radius:15px}
.nursery [data-visit=more-selected]{font-size:clamp(16px,2.9dvh,25px);color:#86543a}
.nursery .holds-flower:before{content:"";position:absolute;right:-3px;top:-6px;width:15px;height:15px;border-radius:50%;background:#2e986c;border:2px solid #fff7c2}
.nursery .left-in-box{position:absolute;right:-7px;top:-4px;line-height:1.12;background:#ae3350;color:#fff;border:2px solid #fff4cb;border-radius:44px;padding:1px 6px;font-size:clamp(17px,3dvh,24px)}
.nursery .bouquets [aria-pressed=true]:after{content:"✓";position:absolute;bottom:2%;right:3%;color:white;background:#288b62;border-radius:50%;font-size:clamp(16px,3dvh,31px);width:1.35em;line-height:1.35}
.nursery .give-pair .parcel-selected b{font-size:clamp(15px,3.2dvh,27px)}
.nursery .give-pair [data-parcel].parcel-selected>svg{height:59%}
.nursery .reveal-actions{display:flex;align-items:center;justify-content:center;gap:3.2vw;margin:2dvh auto 0}
.nursery .reveal-actions [data-visit=take-out]{margin:0}
.nursery [data-visit=to-bunch],.nursery .bunch-tools button{height:var(--tool);width:calc(1.65 * var(--tool));gap:2px;background:#fff8db;border:2px solid #d99c4e;border-radius:18px;box-shadow:0 3px #b66b47}
.nursery [data-visit=to-bunch] svg:first-child{width:30%;height:65%;transform:scaleX(-1)}
.nursery [data-visit=to-bunch] svg:last-child{height:88%;width:59%}
.nursery .bunch-tools{display:flex;justify-content:center;align-items:center;gap:3vw}
.nursery .bunch-tools button,.nursery [data-visit=to-bunch]:has(.friend-avatar){width:calc(var(--tool)*2.6);height:calc(var(--tool)*1.1)}
.nursery .bunch-tools button svg,.nursery [data-visit=to-bunch] .friend-avatar{width:38%;height:98%}
.nursery .bunch-tools button svg:first-child,.nursery [data-visit=to-bunch]:has(.friend-avatar) svg:first-child{transform:scaleX(-1);width:20%;height:64%}
.nursery .bunch-items.one-row{display:flex;justify-content:center;align-items:center}
.nursery .bunch-items.one-row button{height:82%;width:32%}
.nursery .bunch-items.one-row button:only-child{width:60%}
.nursery .bunch-items button{border-color:#e6885a;background:linear-gradient(#fffef4,#ffdfb8);box-shadow:0 4px #af623675}
.nursery .basket-items .action-picture{position:absolute;right:3px;top:3px;width:21%;height:30%;max-width:43px}
@media(prefers-reduced-motion:no-preference){
 .nursery .bouquet-gift .bunch-items>button>svg{animation:bunch-appear .72s ease-out both}
 .nursery .chosen-samples button:last-child svg{animation:bunch-appear .26s ease-out both}
}
@keyframes bunch-appear{0%{opacity:0;transform:translateY(70%) scale(.42)}73%{transform:translateY(-5%) scale(1.06)}}
@media(max-height:500px){
 .nursery .reveal-actions{margin-top:1dvh}
 .nursery .chosen-samples.many+[data-parcel]{flex-direction:row;gap:2px}
 .nursery .chosen-samples.many+[data-parcel]>svg{height:96%;width:37%}
 .nursery .chosen-samples.many button{border-radius:11px}
 .nursery .chosen-samples b{right:-3px;bottom:-3px;font-size:14px;width:15px;line-height:15px}
 .nursery .bunch-items.one-row button{width:32%}
 .nursery .parcel-destination{gap:6px}
 .nursery .chosen-samples{gap:2px}
 .nursery .chosen-samples button{border-radius:10px}
}
.nursery .gift-page{height:95%}
.nursery .received-flower button{height:98%;width:clamp(88px,18dvh,178px);background:#fff1c4;border-color:#ffd883}
.received-flower .gift-bow{position:absolute;right:-8%;bottom:1%;width:38%}
.nursery [data-visit=put-back]{background:#ffdfbe;color:#95402b;font-size:calc(var(--tool)*.74)}
.nursery[aria-busy=true] .grow-demo{visibility:hidden}
.nursery[aria-busy=true]:after{content:"";position:absolute;top:0;left:0;z-index:12;background:#ffe785;height:6px;width:100%;pointer-events:none;transform-origin:left;animation:friend-wait 5s ease-out}
@keyframes friend-wait{from{transform:scaleX(.02)}to{transform:scaleX(.96)}}
@media(prefers-reduced-motion:no-preference){
 .nursery [data-visit=gifts]>.flower-box,.nursery .delivered .flower-box{animation:gift-hello .74s ease-in-out 2}
 .nursery .parcel-ready>svg{animation:gift-hello .65s ease-in-out}
}
@keyframes gift-hello{30%{transform:translateY(-10%) rotate(-9deg)}64%{transform:translateY(-3%) rotate(9deg)}}
@media(max-width:1550px){
 .nursery.with-friends.has-houses header{gap:clamp(6px,.85vw,12px)}
 .nursery.with-friends.has-houses header :is([data-grow=album],[data-grow=numbers]) span{display:none}
 .nursery.with-friends.has-houses header :is([data-grow=album],[data-grow=numbers]){padding:0 4px}
 .nursery.with-friends.has-houses .house-tray button[data-house]{width:calc(var(--tool)*1.08)}
 .nursery.with-friends.has-houses .house-tray{gap:.6vw}
 .nursery.with-friends.has-houses .nursery-wallet{min-width:0;padding:1px 9px;gap:2px}
 .nursery.with-friends.has-houses .nursery-wallet svg{width:calc(var(--tool)*.85)}
}
@media(max-width:1200px){
 .nursery.with-friends header{gap:clamp(6px,.85vw,12px)}
 .nursery.with-friends.has-houses .nursery-capacity{font-size:0}
 .nursery.with-friends header :is([data-grow=album],[data-grow=numbers]) span{display:none}
 .nursery.with-friends header :is([data-grow=album],[data-grow=numbers]){padding:0 4px}
}
@media(max-width:1370px){
 .nursery.with-friends.has-houses .nursery-capacity{font-size:0}
 .nursery.with-friends.has-houses [data-visit=friends] span{display:none}
 .nursery.with-friends.has-houses [data-visit=friends]{padding:0 3px}
 .nursery.with-friends.has-houses .house-tray button[data-house]{width:var(--tool)}
 .nursery.visiting .visit-title .visit-who b{max-width:12vw}
}
@media(max-width:850px),(max-height:565px){
 .nursery.with-friends .nursery-capacity{font-size:0}
 .nursery.with-friends header{gap:6px;padding-inline:9px}
 .nursery.with-friends header h1{font-size:18px}
 .nursery.with-friends header .nursery-wallet{min-width:0;font-size:18px;padding:2px 6px;gap:2px}
 .nursery.with-friends .nursery-wallet svg{width:32px}
 .nursery.with-friends header .house-tray{gap:5px;margin-left:11px}
 .nursery.with-friends.has-houses .house-tray [data-grow=add-house]{font-size:16px;gap:0;padding:0 5px}
 .nursery .visit-panel{width:min(92vw,157dvh);border-radius:26px;padding:9px}
 .nursery .parcel-panel{width:min(94vw,169dvh)}
 .nursery .parcel-panel .visit-pages{gap:5px}
 .nursery .parcel-panel .visit-who svg{width:40px;height:40px}
 .nursery .parcel-panel .visit-who{font-size:16px}
 .nursery .bouquets{gap:6px}
 .nursery .bouquets button,.nursery [data-parcel]{border-radius:15px;border-width:2px}
 .nursery .parcel-pair{margin:1dvh auto 1.1dvh}
 .nursery .friend-door{font-size:14px}
 .nursery .friend-list .visit-pages{margin:2dvh auto}
 .nursery .visit-panel h2{font-size:20px}
 .nursery [data-visit=give]{border-radius:24px}
}
`;
