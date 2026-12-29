import { isNewCheckpoint, paradeKind } from "./course.js";
import {
  clearParadeTarget,
  nextParadeWave,
  newParade,
} from "./parade-model.js";
import { words, specs } from "./garden-bank.js";
import { checkpointQuestion } from "./checkpoint-model.js";
export const GARDEN_ID = 63;
export const GARDEN_TITLE = "算术守菜园";
export const gardenLines = {
  intro:
    "保护菜园的四根胡萝卜！点数字答题，答对得到一颗炸弹。打中大灰狼六次，就能赢啦！",
  loaded: "答对啦，拿到一颗胡萝卜炸弹！拉动大圆环，松手投出去吧！",
  wrong: "大灰狼偷走了一根守园胡萝卜！再试下一题吧。",
  miss: "差一点点！守园胡萝卜没有少。再答一题，拿一颗新炸弹吧！",
  hit: "轰！打中啦！再答一题，拿下一颗炸弹吧！",
  win: "打中六次，菜园守住啦！赢来的胡萝卜，可以带回家给月团团！",
  lost: "菜园的四根胡萝卜被偷光啦。这次没有奖励，点大箭头再来一局吧！",
};
export function gardenQuestion(index, variant = 0) {
  const spec = specs[(index * 5 + variant * 7) % specs.length],
    { op, a, b } = spec,
    answer = op === "add" ? a + b : a - b;
  const options = [Math.max(0, answer - 1), answer, answer + 1];
  const shift = (index + variant) % 3;
  options.push(...options.splice(0, shift));
  return {
    id: `G63-${variant}-${index}`,
    version: 1,
    variant,
    type: op,
    op,
    a,
    b,
    answer,
    options,
    tag: op === "add" ? "十以内看图加法" : "十以内看图减法",
    prompt:
      op === "add"
        ? `${words[a]}根胡萝卜，加${words[b]}根，一共有几根？`
        : `${words[a]}根胡萝卜，拿走${words[b]}根，还剩几根？`,
  };
}
export const gardenVariants = () =>
  Array.from({ length: 8 }, (_, v) =>
    Array.from({ length: 24 }, (_, i) => gardenQuestion(i, v)),
  );
export const newGardenState = (level) => ({
  version: 1,
  ...(paradeKind(level) ? { parade: newParade(paradeKind(level)) } : {}),
  phase: "question",
  index: 0,
  lives: 4,
  hits: 0,
  aim: 30,
  shots: 0,
  activeMs: 0,
});
export function gardenState(run) {
  return (run.adventure.garden ??= newGardenState());
}
export function currentGardenQuestion(run) {
  const s = gardenState(run);
  while (s.index >= run.questions.length)
    run.questions.push(
      isNewCheckpoint(run.level)
        ? checkpointQuestion(
            run.level,
            run.questions.length,
            run.questions[0].variant,
          )
        : gardenQuestion(run.questions.length, run.questions[0].variant),
    );
  return run.questions[s.index];
}
// Count only the carrots touched by this child. Tapping a second time
// repeats that number, even when the child started with the right group.
export function countGardenCarrot(run, index) {
  const s = gardenState(run);
  if (s.phase !== "question" || !isNewCheckpoint(run.level)) return null;
  const q = currentGardenQuestion(run);
  if (!["add", "subtract"].includes(q.op)) return null;
  const available = q.op === "add" ? q.a + q.b : q.a - q.b;
  if (!Number.isInteger(index) || index < 0 || index >= available) return null;
  s.counted ??= [];
  const prior = s.counted.indexOf(index);
  if (prior >= 0) return { ordinal: prior + 1, fresh: false };
  return { ordinal: s.counted.push(index), fresh: true };
}
export function answerGarden(run, value) {
  const s = gardenState(run),
    q = currentGardenQuestion(run);
  if (
    s.phase !== "question" ||
    !q.options.includes(value) ||
    s.lives <= 0 ||
    s.hits >= 6
  )
    return null;
  const correct = value === q.answer;
  s.selected = value;
  if (correct) s.phase = "loaded";
  else {
    s.lives--;
    s.phase = "steal";
  }
  return {
    correct,
    question: structuredClone(q),
    answer: value,
    lives: s.lives,
    hits: s.hits,
    activeMs: s.activeMs,
  };
}
export function resolveGardenThrow(run, hit, slot, contact) {
  const s = gardenState(run);
  if (s.phase !== "loaded") return false;
  if (hit && s.parade && !clearParadeTarget(s.parade, slot)) return false;
  if (hit && s.parade?.kind === "fort" && contact && contact.slot === slot) {
    const { x, y, type } = contact;
    s.parade.contact = { x, y, type, range: true };
    if (contact.stop)
      s.parade.contact.stop = { x: contact.stop.x, y: contact.stop.y };
  }
  s.shots++;
  if (hit) s.hits++;
  s.phase = hit ? "hit" : "miss";
  return true;
}
export function nextGardenQuestion(run) {
  const s = gardenState(run);
  if (!["hit", "miss", "steal"].includes(s.phase)) return false;
  if (s.lives === 0) {
    s.phase = "lost";
    return true;
  }
  if (s.hits === 6) {
    s.phase = "won";
    return true;
  }
  if (s.parade) nextParadeWave(s.parade);
  s.index++;
  delete s.mission;
  delete s.counted;
  run.step = s.index;
  s.activeMs = 0;
  delete s.selected;
  s.phase = "question";
  currentGardenQuestion(run);
  return true;
}
export function failGarden(run) {
  const s = gardenState(run);
  if (s.phase !== "lost" || s.lives !== 0 || run.settled) return false;
  run.failed = true;
  run.settled = true;
  run.reward = 0;
  run.rewardKind = "failed";
  run.finishedAt = new Date().toISOString();
  return true;
}
export const gardenAudioLines = () => [
  ...Object.values(gardenLines),
  ...new Set(
    gardenVariants()
      .flat()
      .map((q) => q.prompt),
  ),
];
