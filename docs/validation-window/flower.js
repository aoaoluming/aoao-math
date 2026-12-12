import {mountPlayBoard} from '../../src/play-board.js';
import {dog,rabbit} from '../../src/art.js';
import {gestureHand} from '../../src/interaction-art.js';
const key='aoao-window-pilot-88',clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const q={id:'A88-Q1',level:88,tag:'平移拼合',prompt:'把两半朵花推到一起，拼成一朵完整的花。',gesture:'推一推上面和下面的木把手。',answer:0};
const story={title:'宾果开花窗',free:'抓住木把手，来回推一推。',hint:'两片花心的直边，能靠在一起吗？',action:'把窗帘向上拉，让小兔探出头！'};
const root=document.querySelector('#app');
const run=JSON.parse(sessionStorage.getItem(key))||{adventure:{},questions:[q],level:88,events:[]};
const save=async()=>{sessionStorage.setItem(key,JSON.stringify(run));return true;};
const x=v=>318+v*93;
const bar=(role,i,cx,cy)=>`<g data-yard="${role}" data-index="${i}" data-x="${cx}" data-y="${cy}">
<rect x="${cx-51}" y="${cy-30}" width="102" height="60" rx="27" fill="#ffca65" stroke="#775442" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="10" fill="#9b6546"/><rect x="${cx-60}" y="${cy-44}" width="120" height="88" fill="transparent"/></g>`;
function art(q,d){
 const active=['action','done'].includes(d.phase),cx=x(d.panels[0]),y=328-d.lift;
 return `<rect width="1000" height="480" fill="#f5deaf" rx="25"/><rect x="173" y="79" width="724" height="321" rx="15" fill="#c5edee" stroke="#855840" stroke-width="15"/>
 <svg x="12" y="224" width="147" height="191" viewBox="0 0 180 230">${dog("bingo")}</svg>`+
 d.panels.map((v,i)=>`<g transform="translate(${x(v)} 240) scale(${i?-1:1} 1)">
 <path d="M0 -101C-41 -158 -106 -99 -70 -54C-200 -77 -183 88 -70 52C-112 117 -27 146 0 99Z" fill="${i?'#ef957b':'#e88283'}" opacity=".86" stroke="#9e5748" stroke-width="5"/>
 <path d="M0 -47A47 47 0 0 0 0 47Z" fill="#ffcf63" stroke="#a96839" stroke-width="4"/></g>`).join('')+
 (active?`<svg x="${cx-62}" y="${213-d.lift*.38}" width="124" height="159" viewBox="0 0 180 230">${rabbit()}</svg><rect x="184" y="90" width="702" height="${y-74}" fill="#9382b8" rx="15"/><path d="M185 ${y}h699" stroke="#775592" stroke-width="18"/>${bar('curtain',0,cx,y)}`:
 d.panels.map((v,i)=>{const cy=i?431:48;return `<path d="M246 ${cy}H779" stroke="#915d42" stroke-width="19" stroke-linecap="round"/><path d="M${x(v)} ${cy}v${i?-80:80}" stroke="#915d42" stroke-width="9"/>${bar('rail',i,x(v),cy)}`}).join(''));
}
const answer=(q,d)=>Math.abs(d.panels[1]-d.panels[0]);
mountPlayBoard(root,{run,save,complete:save,log:(type,e)=>run.events.push({type,...e}),home:()=>{root.textContent='小样已保存在本标签页。'},restart:()=>{sessionStorage.removeItem(key);location.reload();}},{
 key:'window',stories:{88:story},restore:(q,old)=>old||{phase:'free',panels:[1,3],operations:0,actions:0,attempts:0,hint:0,lift:0,activeMs:0},capture:d=>({panels:d.panels}),answer,art,
 guide(q,d,board,step){const el=board.querySelectorAll('[data-yard]')[step%board.querySelectorAll('[data-yard]').length];return gestureHand(+el.dataset.x,+el.dataset.y,d.phase==='action'?0:28,d.phase==='action'?-44:0);},
 previewMove(q,original,g,p){
 const d=structuredClone(original);
 if(g.moved&&g.role==='rail')d.panels[g.index]=clamp(d.panels[g.index]+(p.x-g.start.x)/93,0,4);
 if(g.moved&&g.role==='curtain')d.lift=clamp(d.lift+g.start.y-p.y,0,205);
 return {d,g};
 },
 release(q,orig,d,g){
 if(!g.moved)return false;
 if(g.role==='rail')d.panels[g.index]=Math.round(d.panels[g.index]);
 if(JSON.stringify(d)===JSON.stringify(orig))return false;
 if(d.lift>146)d.actions++;
 d.operations++;return true;
 },
 progress(q,d){
 if(d.phase==='free'&&d.operations){d.phase='math';d.panels=[0,4];}
 else if(d.phase==='math'){
 const k=JSON.stringify(d.panels);if(k===d.lastSubmission)return false;
 d.lastSubmission=k;d.attempts++;if(answer(q,d)===0)d.phase='action';
 }else if(d.phase==='action'&&d.actions)d.phase='done';
 else return false;return true;
 },submissionKey:d=>JSON.stringify(d.panels)
});
