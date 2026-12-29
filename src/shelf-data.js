// Authoring uses the original question banks. The web build evaluates this
// module once and ships only the fields that can appear in the menu or report.
import { levels } from "./content.js";
import { playroomStories } from "./playroom-model.js";
import { homeWorkshopStories } from "./workshop-model.js";
import { studioStories } from "./math-studio-model.js";
import { discoveryStories } from "./discovery-model.js";

import { lanternStories } from "./lantern-model.js";
import { nestStories } from "./nest-model.js";
import { trackStories } from "./track-model.js";
import { windowStories } from "./window-model.js";
import { dockStories } from "./dock-model.js";
import { courtyardStories } from "./courtyard-model.js";
import { familyStories } from "./family-games-model.js";
import { storyMathStories } from "./story-math-model.js";
import { bonusStories } from "./bonus-model.js";
import { isCheckpoint, paradeKind } from "./course.js";

function levelKind(id) {
  if (isCheckpoint(id)) return "checkpoint";
  if (lanternStories[id]) return "lantern";
  if (nestStories[id]) return "nest";
  if (trackStories[id]) return "track";
  if (windowStories[id]) return "window";
  if (dockStories[id]) return "dock";
  if (courtyardStories[id]) return "courtyard";
  if (familyStories[id]) return "family";
  if (storyMathStories[id]) return "story";
  if (bonusStories[id]) return "bonus";
  return id >= 4 ? "weekend" : "adventure";
}

function family(id) {
  if (id <= 4) return "first";
  if (id === 63) return "garden";
  if (paradeKind(id)) return "parade";
  if (discoveryStories[id]) return "discovery";
  if (studioStories[id]) return "studio";
  if (playroomStories[id]) return "playroom";
  if (homeWorkshopStories[id]) return "workshop";
  return levelKind(id);
}

export const shelfData = levels.map(
  ({
    id,
    title,
    subtitle,
    topics,
    chapter,
    color,
    character,
    ending,
    story,
    reward,
    skill,
    icon,
  }) => ({
    id,
    title,
    subtitle,
    topics,
    chapter,
    color,
    character,
    ending,
    story,
    reward,
    skill,
    icon,
    activity: levelKind(id),
    picture: family(id),
  }),
);
