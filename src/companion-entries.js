import { box, group as at, line } from "./moon-art.js";
import { workIcons } from "./brick-art.js";
import { beadArt, flowerArt } from "./flower-art.js";
const boxEntry = `<button data-act="pet-toys" aria-label="月亮玩具箱">${box}</button>`;
const card = (art) =>
  `<svg viewBox="-50 -50 100 100" aria-hidden="true">${art}</svg>`;
const gardenIcon = card(
  line(
    "M0 21Q-47 12-45-14Q-12-12 0 14Q8-29 43-21Q48 11 0 21",
    "#77c991",
    "#326e5d",
    4,
  ) +
    at(-4, -19, flowerArt(0), "scale(.84)") +
    line("M-31 12H31L22 42H-22Z", "#f5b270", "#8b5847", 4) +
    at(29, 10, beadArt(), "scale(.8)"),
);
const entryArt = { ...workIcons,
  garden: gardenIcon,
  clothes:'<svg viewBox="0 0 64 64"><g stroke="#8b4360" stroke-width="3" stroke-linejoin="round"><path d="M23 7Q32 21 41 7L54 13L59 26L48 31L43 25L44 31Q57 46 57 54Q31 66 7 54Q8 46 20 31L21 25L16 31L5 26L10 13Z" fill="#ff839b"/><path d="M20 27H44V33H20Z" fill="#ffc668"/><path d="M22 26Q18 16 32 24Q46 16 42 26Q48 34 32 28Q16 35 22 26Z" fill="#ffe5ae"/></g><path d="M14 49Q32 57 50 49" fill="none" stroke="#fff2d4" stroke-width="5"/></svg>',
  music:
    '<svg viewBox="0 0 48 48"><path d="M13 33V9L39 4V30H34V15L18 18V33Z" fill="#815ea3"/><g fill="#ab72b0"><ellipse cx="10" cy="35" rx="9" ry="7"/><ellipse cx="31" cy="31" rx="9" ry="7"/></g></svg>',
};
export const companionEntries = () =>
  `<div class="companion-links">${Object.entries({build:{title:"搭积木"}, clothes:{title:"月团团的衣柜"},draw:{title:"画画"},music:{title:"和月团团一起弹"},garden:{title:"露珠花房"}})
    .map(
      ([id, m]) =>
        `<button data-act="pet-${id}" aria-label="${m.title}"><span aria-hidden="true">${entryArt[id]}</span> ${{ build:"积木", clothes: "试衣", music: "合奏", draw:"画画",garden:"花房" }[id]}</button>`,
    )
    .join("")}${boxEntry}</div>`;
