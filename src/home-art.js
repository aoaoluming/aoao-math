import {isNewCheckpoint} from "./course.js";
import {checkpointCover} from "./checkpoint-art.js";
import {nestStories} from "./nest-model.js";
import {nestCover} from "./nest-art.js";
import {lanternCover} from "./lantern-art.js";
import {lanternStories} from "./lantern-model.js";
import {trackCover} from "./track-art.js";
import {windowCover} from "./window-art.js";
import {dockCover} from "./dock-art.js";
import {trackStories} from "./track-model.js";
import {windowStories} from "./window-model.js";
import {dockStories} from "./dock-model.js";
import { courtyardCover } from "./courtyard-art.js";
import { courtyardStories } from "./courtyard-model.js";
import { familyCover } from './family-games-art.js';
import { familyStories } from './family-games-model.js';
import { gardenCover } from "./garden-challenge-art.js";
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
export function homeCover(level,saved) {
  if(isNewCheckpoint(level))return checkpointCover(level);
  if(lanternStories[level])return lanternCover(level,saved);
  if(nestStories[level])return nestCover(level);
  if(trackStories[level])return trackCover(level);
  if(windowStories[level])return windowCover(level);
  if(dockStories[level])return dockCover(level);
  if(courtyardStories[level])return courtyardCover(level);
  if(familyStories[level])return familyCover(level);
  if(level===63)return gardenCover();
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
        : '<path d="M33 55L44 113M80 48L83 110M125 59L116 114" fill="none" stroke="#9a8a9d" stroke-width="3"/><ellipse cx="29" cy="41" rx="22" ry="30" fill="#dfacbb" stroke="#ac8b9f" stroke-width="3"/><ellipse cx="81" cy="30" rx="21" ry="27" fill="#d6bc84" stroke="#ad9681" stroke-width="3"/><ellipse cx="129" cy="42" rx="22" ry="30" fill="#a5c9c4" stroke="#87a9ad" stroke-width="3"/><path d="M44 93H118L113 116H50Z" fill="#dfb18b" stroke="#a6867f" stroke-width="3"/><path d="M44 94Q51 73 63 85Q79 63 91 83Q106 74 118 94Z" fill="#fff1dc" stroke="#b69a8e" stroke-width="3"/><circle cx="81" cy="78" r="7" fill="#d791a7"/>';
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${art}</svg>`;
}
