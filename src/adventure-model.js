import { isNewCheckpoint, isCheckpoint } from "./course.js";
import { checkpointVariants } from "./checkpoint-model.js";
import { extendedVariants } from "./trip-model.js";
import {nestStories,nestVariants} from "./nest-model.js";
import {variants as lanternVariants} from "./lantern-model.js";
import {trackStories,trackVariants} from "./track-model.js";
import {windowStories,windowVariants} from "./window-model.js";
import {dockStories,dockVariants} from "./dock-model.js";
import { courtyardStories, courtyardVariants } from "./courtyard-model.js";
import { familyStories, familyVariants, newFamilyState } from './family-games-model.js';
import { gardenVariants, newGardenState } from "./garden-challenge-model.js";
import { storyMathStories, storyMathVariants } from "./story-math-model.js";
import { bonusStories, bonusVariants } from "./bonus-model.js";
import {weekendVariants} from './weekend-model.js';
export const adventureTitles = [
  "",
  "公园里的小鱼",
  "宾果的巴士旅行",
  "花园里的生日会",
];
const numberWord = n => ['零','一','二','三','四','五','六','七','八','九','十','十一','十二'][n];
export function adventureQuestionVariants(level) {
  if(isNewCheckpoint(level))return checkpointVariants(level);
  if(lanternVariants[level])return extendedVariants(level,lanternVariants[level]);
  if(nestStories[level])return extendedVariants(level,nestVariants(level));
  if(trackStories[level])return extendedVariants(level,trackVariants(level));
  if(windowStories[level])return extendedVariants(level,windowVariants(level));
  if(dockStories[level])return extendedVariants(level,dockVariants(level));
  if(courtyardStories[level])return extendedVariants(level,courtyardVariants(level));
  if(familyStories[level])return familyVariants(level);
  if(level===63)return gardenVariants();
  if(storyMathStories[level]) return storyMathVariants(level);
  if(bonusStories[level])return bonusVariants(level);
  if(level>=4)return weekendVariants(level);
  const table = level === 1 ? [[3,6,2],[4,7,3],[5,8,4],[4,8,5],[5,9,3],[6,10,4],[2,6,5],[3,7,4]]
    : level === 2 ? [[4,2,2,7],[3,2,1,6],[2,3,2,6],[5,1,3,7],[3,3,2,8],[4,3,1,8],[2,2,1,5],[5,2,3,6]]
    : [[6,2],[6,3],[6,4],[9,3],[9,4],[9,5],[9,6],[9,7]];
  return table.map((v,variant)=>{
    let specs;
    if(level===1){const [initial,target,share]=v;specs=[
      ['fill','备齐鱼食',`下一盒要${numberWord(target)}份，这里有${numberWord(initial)}份。补到${numberWord(target)}份吧！`,'补足与部分整体',target,initial],
      ['split','两边都照顾',`${numberWord(share*2)}份鱼食，分到两个碗里一样多。`,'等量分配',share,share*2,2]];
    } else if(level===2){const [initial,on,off,target]=v,total=initial+on,left=total-off;specs=[
      ['number','第一站上车',`车上原来有${numberWord(initial)}位，又上来${numberWord(on)}位。现在有几位？`,'加法变化',total,initial],
      ['number','森林站下车',`${numberWord(total)}位乘客里，${numberWord(off)}位到站啦。还剩几位？`,'减法变化',left,total],
      ['fill','回程准备',`车上有${numberWord(left)}位，凑够${numberWord(target)}位再出发！`,'补足',target,left]];
    } else {const [total,visible]=v;specs=[
      ['hidden','蛋糕师的小魔术',`一共${numberWord(total)}块点心，外面有${numberWord(visible)}块。盖子下面有几块？`,'部分与整体',total-visible,visible],
      ['split','给朋友分点心',`${numberWord(total)}块点心，三个盘子要一样多。`,'等量分配',total/3,total,3]];}
    return specs.map(([type,title,prompt,tag,answer,initial,bowls],i)=>({id:`A${level}-Q${i+1}`,version:4,variant,type,title,prompt,tag,answer,initial,bowls:bowls||0}));
  });
}
export function adventureQuestions(level, previous = [], random = Math.random) {
  const all = adventureQuestionVariants(level);
  const differentVariant = all.filter((qs) => qs[0].variant !== previous[0]?.variant);
  const variants = differentVariant.length ? differentVariant : all;
  // Prefer a visibly different mathematical question over a new variant number.
  const prompts = (qs) => JSON.stringify(qs.map((q) => q.prompt));
  const ignored = ["id","version","variant","layoutKey","course"];
  // Moving a choice or drawing a different source card with the same picture
  // is not a new problem. Compare the original six even after several misses.
  const gate = isNewCheckpoint(level);
  if(gate)ignored.push("options","sourceLevel");
  const content = (qs) => JSON.stringify(gate ? qs.slice(0,6):qs, (key, value) =>
    ignored.includes(key) ? undefined : value);
  const changedPrompts = variants.filter((qs) => prompts(qs) !== prompts(previous));
  const changedContent = variants.filter((qs) => content(qs) !== content(previous));
  const candidates = gate && changedContent.length ? changedContent
    : changedPrompts.length ? changedPrompts
    : changedContent.length ? changedContent
    : variants.filter((qs) => qs[0].variant !== previous[0]?.variant);
  // A new gap or a wider row can still require exactly the same move.
  // Avoid starting a replay with the same quantity when a change is available.
  const changedQuantity = lanternVariants[level] && previous[0]
    ? candidates.filter(([q]) => JSON.stringify(q.answer) !== JSON.stringify(previous[0].answer))
    : [];
  const available = changedQuantity.length ? changedQuantity : candidates.length ? candidates : variants;
  return available[Math.min(available.length - 1, Math.floor(random() * available.length))];
}

export function newAdventure(level) {
  return {
    version: 2,
    ...(familyStories[level]?{family:newFamilyState()}:{}),
    ...(isCheckpoint(level)?{garden:newGardenState()}:{}),
    flowVersion: 3,
    ...(level>=4 && level<=32 && ![9,22].includes(level)?{sideTrip:1}:{}),
    beat: 0,
    node: 0,
    choice: 0,
    decor: [],
    tasks: {},
    rides: 0,
    exploration: 0,
  };
}
export function taskDraft(q) {
  return {
    value: q.type === "fill" ? q.initial : null,
    bowls: Array(q.bowls).fill(0),
    attempts: 0,
    hint: 0,
    solved: false,
    activeMs: 0,
    operations: 0,
  };
}
export function isCorrect(q, d) {
  return q.type === "split"
    ? d.bowls.length === q.bowls && d.bowls.every((n) => n === q.answer)
    : d.value === q.answer;
}
export function taskAnswer(q, d) {
  return q.type === "split" ? [...d.bowls] : d.value;
}
export function operate(q, d, action, index = 0) {
  if (d.solved) return false;
  if (q.type === "split") {
    const total = d.bowls.reduce((a, b) => a + b, 0);
    if (
      action === "add" &&
      total < q.initial &&
      index >= 0 &&
      index < d.bowls.length
    )
      d.bowls[index]++;
    else if (action === "remove" && d.bowls[index] > 0) d.bowls[index]--;
    else return false;
  } else {
    const next = d.value + (action === "add" ? 1 : -1);
    if (next < 0 || next > 12) return false;
    d.value = next;
  }
  d.operations++;
  return true;
}
export const parkNodes = [
  [100, 550],
  [160, 440],
  [350, 410],
  [465, 295],
  [700, 295],
  [820, 180],
  [310, 220],
  [155, 170],
  [570, 470],
  [805, 470],
];
export const parkEdges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [2, 6],
  [6, 7],
  [3, 8],
  [8, 9],
];
export function neighbors(n) {
  return parkEdges.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : []));
}
