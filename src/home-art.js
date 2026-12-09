import { storyMathStories } from "./story-math-model.js";
import { storyMathCover } from "./story-math-art.js";
import { playroomStories } from "./playroom-model.js";
import { playroomCover } from "./playroom-art.js";
import { homeWorkshopStories } from "./workshop-model.js";
import { workshopCover } from "./workshop-art.js";
import { coverBonus } from "./bonus-art.js";
import { bonusStories } from "./bonus-model.js";
import { weekendCover } from "./weekend.js";
import { studioStories } from "./math-studio-model.js";
import { studioCover } from "./math-studio.js";
import { discoveryStories } from "./discovery-model.js";
import { discoveryCover } from "./discovery-art.js";
export function homeCover(level) {
  if(storyMathStories[level])return storyMathCover(level);
  if (discoveryStories[level]) return discoveryCover(level);
  if (studioStories[level]) return studioCover(level);
  if (playroomStories[level]) return playroomCover(level);
  if (homeWorkshopStories[level]) return workshopCover(level);
  if (bonusStories[level]) return coverBonus(level);
  if (level >= 4) return weekendCover(level);
  const art =
    level === 1
      ? '<ellipse cx="80" cy="79" rx="73" ry="42" fill="#84bdc9"/><path d="M24 90Q75 65 139 88" fill="none" stroke="#c5e5df" stroke-width="5"/><g fill="#efbd6d" stroke="#ac8050" stroke-width="3"><ellipse cx="57" cy="70" rx="22" ry="12"/><path d="M76 70L92 56V83Z"/><ellipse cx="105" cy="94" rx="19" ry="10"/><path d="M88 94L74 83V105Z"/></g><circle cx="47" cy="67" r="3" fill="#5e665f"/><circle cx="113" cy="92" r="3" fill="#5e665f"/>'
      : level === 2
        ? '<rect x="10" y="34" width="140" height="70" rx="18" fill="#efbf73" stroke="#9c7b57" stroke-width="4"/><path d="M20 34Q25 15 47 15H118Q139 15 143 34" fill="#8ebac4" stroke="#5f8490" stroke-width="4"/>' +
          [24, 63, 102]
            .map(
              (x) =>
                `<rect x="${x}" y="45" width="30" height="27" rx="6" fill="#d3e6dc" stroke="#ab8d66" stroke-width="3"/>`,
            )
            .join("") +
          '<circle cx="40" cy="105" r="16" fill="#516772"/><circle cx="122" cy="105" r="16" fill="#516772"/>'
        : '<ellipse cx="80" cy="108" rx="73" ry="16" fill="#a2c1b4"/><path d="M24 62H136V99Q80 125 24 99Z" fill="#dfb17d" stroke="#af8662" stroke-width="4"/><ellipse cx="80" cy="61" rx="56" ry="26" fill="#fff3da" stroke="#bf9c79" stroke-width="3"/><path d="M36 60Q48 47 61 63Q74 78 88 61Q101 46 123 61" fill="none" stroke="#fff9e9" stroke-width="12"/>' +
          [48, 80, 111]
            .map(
              (x) =>
                `<path d="M${x - 9} 46Q${x} 31 ${x + 10} 46L${x} 59Z" fill="#db7d6b"/><path d="M${x - 5} 38L${x} 32L${x + 5} 38" stroke="#79a46c" stroke-width="4"/>`,
            )
            .join("");
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${art}</svg>`;
}
