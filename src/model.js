export const VERSION=1;
export const uid=()=>globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
export function dayKey(now=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
export function initial(){return {schemaVersion:VERSION,profileId:uid(),createdAt:new Date().toISOString(),balance:3,pet:{day:dayKey(),fed:0,weak:false,boarding:false},runs:{},active:null,completed:{},events:[],ledger:[{id:'welcome',amount:3,reason:'领养礼物',at:new Date().toISOString()}],muted:false}}
export function rollDay(s,day=dayKey()){if(day>s.pet.day){s.pet.weak=s.pet.boarding?false:s.pet.fed<3;s.pet.fed=0;s.pet.day=day;}return s}
export function feed(s){rollDay(s);if(s.balance<1||s.pet.fed>=3)return false;s.balance--;s.pet.fed++;if(s.pet.fed===3)s.pet.weak=false;s.ledger.push({id:uid(),amount:-1,reason:'喂月团团',at:new Date().toISOString(),day:s.pet.day});return true}
export function finish(s,run,reward){if(run.settled)return 0;const first=!s.completed[run.level];const amount=reward+(first?1:0);s.balance+=amount;s.completed[run.level]=(s.completed[run.level]||0)+1;run.settled=true;run.reward=amount;run.finishedAt=new Date().toISOString();s.ledger.push({id:run.id,amount,reason:`第${run.level}关${first?'首次':''}完成`,at:run.finishedAt});return amount}
export function classify(attempts,hint){return hint>=2?'演示后完成':hint>0?'提示后答对':attempts>1?'独立重试后答对':'首次独立答对'}
export function validBackup(s){return s?.schemaVersion===VERSION&&typeof s.profileId==='string'&&Number.isInteger(s.balance)&&s.balance>=0&&s.pet&&Number.isInteger(s.pet.fed)&&s.pet.fed>=0&&s.pet.fed<=3&&typeof s.pet.day==='string'&&s.runs&&s.completed&&Array.isArray(s.events)&&Array.isArray(s.ledger)&&(!s.active||s.runs[s.active]);}
export function csvCell(x){let t=typeof x==='object'?JSON.stringify(x):String(x??'');if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}
