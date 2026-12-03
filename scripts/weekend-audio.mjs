import fs from "node:fs";
import {
  weekendVariants,
  weekendIntros,
  weekendBridges,
  weekendEndings,
} from "../src/weekend-model.js";
import { bonusStories, bonusVariants, tooBigLine } from "../src/bonus-model.js";
import { studioLines } from "../src/math-studio-model.js";
import { discoveryLines } from "../src/discovery-model.js";
const path = "assets/audio/lines.json";
const lines = JSON.parse(fs.readFileSync(path, "utf8"));
lines.push(
  tooBigLine,
  ...Object.values(studioLines),
  ...Object.values(discoveryLines),
  ...Object.entries(bonusStories).flatMap(([level, story]) => [
    story.intro, story.bridge, story.ending,
    ...bonusVariants(Number(level)).flat().map((q) => q.prompt),
  ]),
  ...weekendIntros,
  ...weekendBridges,
  ...weekendEndings,
  "盆里还有面团。每盘要一样多，做好以后点绿色对勾。",
  "盘子里的饼干不一样多。可以拿回一块，换到另一个盘子。",
  ...[4, 5, 6, 7, 8].flatMap((l) =>
    weekendVariants(l)
      .flat()
      .map((q) => q.prompt),
  ),
  "准备好啦！点小脚印，继续出发吧。",
  "还可以调整。再听一遍，摆好以后点绿色对勾。",
  "一起准备好了！回家看看月团团吧。",
);
fs.writeFileSync(path, JSON.stringify([...new Set(lines)], null, 2));
