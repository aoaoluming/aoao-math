import { at, branch, oval, path, pen, spray, stem } from "./botanical-brush.js";
import { foliage } from "./botanical-leaves.js";

// Each drawing specifies its leaf morphology, foliage colour, habit, bud
// colour and (where needed) bud shape. Water plants and the cactus have
// their own growing surfaces. The three packet collections share none of
// these state-free drawings with player data.
// prettier-ignore
const plants = {
  // The four original shelves
  gold: ["peony","lime","trifoliate","#ffd532","crown"],
  daisy: ["spoon","spring","rosette","#fff6ec"],
  pansy: ["ruffle","forest","paired","#9777f5"],
  mossrose: ["succulent","spring","fine","#fd5889"],
  cosmos: ["feather","grass","fineBranch","#ff9aaa"],
  plumbago: ["oblong","jade","opposite","#9cc7ff","spray"],
  cornflower: ["narrow","sage","upright","#7086ed","crown"],
  primrose: ["long","ruby","rosette","#fff179","cup"],
  dandelion: ["tooth","lime","rosette","#ffdc3a"],
  buttercup: ["parsley","spring","trifoliate","#ffcf35"],
  flax: ["needle","ocean","upright","#75b9ff"],
  forget: ["oblong","dusk","low","#749cf1","spray"],
  tulip: ["tulip","ocean",null,"#fe4953","cup"],
  sunflower: ["sunflower","grass","paired","#ffbd30","crown"],
  glory: ["ivy","jade","paired","#8175ec","cup"],
  violet: ["spoon","sage","upright","#8a68df","spike"],
  pink: ["reed","dusk",null,"#fa6787","crown"],
  bells: ["bells","grass",null,"#fffef2","hang"],
  poppy: ["lobed","sage","fineBranch","#fd5032","hang"],
  daffodil: ["strap","ocean",null,"#fff4c1","cup"],
  freesia: ["sword","spring",null,"#ffd15d","spray"],
  zinnia: ["oval","spring","opposite","#ff7657","crown"],
  balloon: ["toothed","grass","opposite","#83b7ff","balloon"],
  clover: ["clover","grass","trifoliate","#e05991","crown"],
  hyacinth: ["hyacinth","grass",null,"#a082ea","spike"],
  lily: ["long","forest","alternate","#fff4ed","cup"],
  lavender: ["needle","sage","fine","#9672db","spike"],
  rose: ["rose","forest","spray","#ed2953","cup"],
  calla: ["arrow","forest","shield","#fff5bf","cup"],
  hydrangea: ["serrate","grass","opposite","#a49af7","spray"],
  iris: ["sword","dusk",null,"#826dea","cup"],
  snapdragon: ["narrow","spring","opposite","#ff8c70","spike"],
  clematis: ["clematis","grass","paired","#bf85e8","cup"],
  fuchsia: ["toothed","ruby","low","#ed3774","hang"],
  lupine: ["palm","ocean","shield","#9982ec","spike"],
  peony: ["peony","forest","paired","#ff819d"],
  orchid: ["orchid","forest",null,"#ef95e6","hang"],
  camellia: ["gloss","forest","alternate","#e82f43"],
  hibiscus: ["serrate","jade","alternate","#ff4a42","cup"],
  bird: ["bird","dusk",null,"#ff8b2c","cup"],
  dahlia: ["dahlia","grass","paired","#ff8e50","crown"],
  cyclamen: ["variegated","forest","paired","#fe86ba","hang"],
  wisteria: ["pinnate","grass","paired","#b98ae9","hang"],
  hearts: ["lobule","dusk","hanging","#ff6797","hang"],
  protea: ["oblong","sage","upright","#ff8997","crown"],

  // Spring branches and fragrant courtyard
  cherry: ["toothed","grass","alternate","#ff8cad","spray"],
  magnolia: ["oblong","forest","paired","#ffebf2","cup"],
  winterjasmine: ["ternary","spring","hanging","#ffcf20","hang"],
  peach: ["long","spring","alternate","#ff6597"],
  pear: ["oval","forest","alternate","#fffff2","spray"],
  redbud: ["cordate","grass","low","#ef49a5","spray"],
  plum: ["toothed","wine","low","#e62c59"],
  lilac: ["cordate","grass","opposite","#b78ae6","spike"],
  crabapple: ["toothed","ruby","alternate","#e32f67","hang"],
  forsythia: ["toothed","spring","opposite","#ffc127","hang"],
  azalea: ["spoon","forest","opposite","#ff3162","spray"],
  apricot: ["serrate","spring","paired","#fff5e1"],
  osmanthus: ["gloss","grass","opposite","#ffb300","spray"],
  jasmine: ["oval","grass","paired","#fffef4"],
  gardenia: ["gloss","jade","opposite","#fff6cf","cup"],
  wintersweet: ["long","lime","paired","#ffd12b","hang"],
  kapok: ["palm","jade","trifoliate","#fe4a30","cup"],
  silktree: ["silk","spring","paired","#fd7eb4","spray"],
  frangipani: ["oblong","jade","upright","#fff3ba"],
  pomegranate: ["long","grass","opposite","#ff5331","crown"],
  crape: ["oval","jade","opposite","#fa74b1","spray"],
  sharon: ["maple","spring","paired","#ecb9ec"],
  michelia: ["gloss","grass","alternate","#ffef9f","cup"],
  murraya: ["pinnate","forest","paired","#fffdea","spray"],

  // Cut flowers and fields
  carnation: ["reed","sage",null,"#fc5076","crown"],
  gypsophila: ["narrow","sage","opposite","#fffef0","spray"],
  gerbera: ["lobed","spring","rosette","#ff702d"],
  lisianthus: ["oval","sage","opposite","#c9a5ff","cup"],
  anthurium: ["cordate","forest","paired","#eb263e","cup"],
  gladiolus: ["sword","jade",null,"#fa6977","spike"],
  paeonia: ["peonyherb","jade","trifoliate","#ff92a1"],
  gomphrena: ["oblong","spring","opposite","#db198d","spray"],
  echinacea: ["long","grass","rosette","#ee7e99","crown"],
  alstroemeria: ["long","jade","alternate","#ffe37d","spray"],
  delphinium: ["lobule","grass","paired","#357fea","spike"],
  chrysanthemum: ["lobed","grass","alternate","#ffcb28","crown"],
  rapeseed: ["lobed","ocean","low","#ffdf2a","spray"],
  balsam: ["toothed","grass","alternate","#ff69aa","hang"],
  cockscomb: ["long","wine","upright","#f32351","crown"],
  pea: ["pea","grass","paired","#d9a6fb","hang"],
  pumpkin: ["pumpkin","lime","paired","#ffbe39","cup"],
  sesame: ["toothed","forest","opposite","#f7c7e5","hang"],
  eggplant: ["lobed","wine","paired","#af78dd","hang"],
  cotton: ["maple","forest","paired","#fff2ba"],
  salvia: ["serrate","spring","opposite","#f43621","spike"],
  hollyhock: ["ruffle","spring","round","#fb5891","spike"],
  marigold: ["trumpet","lime","paired","#ff9d17","crown"],
  milkvetch: ["pinnate","spring","paired","#f777cb","spray"],

  // Balcony and climbing plants
  clivia: ["clivia","forest",null,"#ff812c","spray"],
  amaryllis: ["strap","forest",null,"#f73542","cup"],
  geranium: ["geranium","grass","round","#ef596d","spray"],
  kalanchoe: ["fleshy","ocean","opposite","#fb775d","spray"],
  schlumbergera: ["claw","jade","low","#f95582","hang"],
  chinarose: ["rose","grass","spray","#fc5375","cup"],
  nasturtium: ["coin","jade","round","#ff782b"],
  rainlily: ["reed","grass",null,"#fea4d1","cup"],
  bougainvillea: ["oval","lime","alternate","#e92797","spray"],
  honeysuckle: ["oval","grass","opposite","#fff197","spray"],
  campsis: ["trumpet","grass","paired","#ff5b28","hang"],
  multiflora: ["rose","spring","paired","#f790b1","spray"],
  flamevine: ["clematis","jade","low","#ff821b","hang"],
  cypressvine: ["comb","spring","paired","#ff4458","cup"],
  banksia: ["rose","lime","trifoliate","#ffe871","spray"],
  passionflower: ["ivy","forest","paired","#aa81dc","crown"],
};

const woody = new Set([
  "magnolia",
  "cherry",
  "peach",
  "pear",
  "redbud",
  "plum",
  "lilac",
  "crabapple",
  "forsythia",
  "azalea",
  "apricot",
  "osmanthus",
  "gardenia",
  "wintersweet",
  "kapok",
  "silktree",
  "frangipani",
  "pomegranate",
  "crape",
  "sharon",
  "michelia",
  "murraya",
  "camellia",
  "hibiscus",
  "peony",
  "rose",
  "chinarose",
  "multiflora",
  "banksia",
  "protea",
]);

// The arched inflorescences already include their own long stalk.
const anchors = {
  bells: [-28, 43],
  calla: [-10, 50],
  wisteria: [-41, 36],
  fuchsia: [-32, 47],
  freesia: [-18, 43],
  bird: [-14, 47],
  cyclamen: [-2, 48],
  hearts: [0, 52],
};

function bud(hue, form) {
  const long = form === "cup" || form === "spike",
    crown = form === "crown";
  return (
    path(
      long
        ? "M0 7Q-24-8 0-29Q21-7 0 7Z"
        : crown
          ? "M0 8Q-18 0-16-18L-9-14L-5-23L0-16L6-23L9-13L16-18Q17 3 0 8Z"
          : "M0 9C-23 6-18-22 0-21C18-22 23 6 0 9Z",
      hue,
      "#963c56",
      2.2,
    ) +
    path("M-11 2Q3-1 8-14Q1-4 2-15Q0-3-11 2", "#b2295e55") +
    pen("M-10-6Q-10-11-5-14", "#fff4e5", 2.6) +
    path(
      "M0 11Q-13 7-16-5L-5 1L0-8L5 1L16-6Q13 7 0 11Z",
      "#75bf52",
      "#2b7144",
      2.2,
    ) +
    pen("M-1 6V-1", "#d5ef79", 1.8)
  );
}

export function botanicalPlant(id, progress, head, detail) {
  const plan = plants[id];
  if (!plan) throw new Error("Missing foliage for " + id);
  const [, , , hue, budKind] = plan,
    top = -9 - 44 * progress;
  const stalk = woody.has(id) ? branch : stem;
  const leaves = foliage(plan, progress, detail);
  if (head) {
    const anchored = anchors[id];
    const scale = anchored ? 0.92 : 0.86;
    const height = anchored ? -47 : -51;
    const [x, y] = anchored || [0, 10];
    const neck =
      id === "hearts" || id === "schlumbergera"
        ? ""
        : id === "orchid"
          ? stem("M0 6C26-10 24-36 0-50", 4.6)
          : stalk(
              `M0 5Q${x * 0.57 - 1} -12 ${x * scale} ${height + y * scale}`,
              5.2,
            );
    const roots =
      id === "orchid"
        ? pen(
            "M0 4C-20 9-26 2-33 5Q-42 8-39 16M1 5Q14 13 22 7Q31 4 35 13",
            "#40705f",
            4.2,
          ) +
          pen(
            "M0 4C-20 9-26 2-33 5Q-42 8-39 16M1 5Q14 13 22 7Q31 4 35 13",
            "#d5e1b9",
            2.4,
          )
        : "";
    return neck + leaves + roots + at(0, height, head, scale);
  }
  if (progress < 0.5) {
    if (
      !plan[2] ||
      ["round", "rosette", "shield", "trifoliate"].includes(plan[2])
    )
      return leaves;
    const shoot =
      path(
        "M0 3Q-13-1-10-11Q-3-9 0-2Q4-15 10-14Q12-3 0 3Z",
        "#99d959",
        "#36774c",
        1.6,
      ) + pen("M1 0L6-9", "#eaff80", 1.3);
    return (
      stalk(`M0 4Q-3-10 0 ${top}`, 4) + at(0, top, shoot, 0.65, 12) + leaves
    );
  }
  const budArt = bud(hue, budKind),
    scale = progress < 0.65 ? 0.74 : 1;
  let cluster;
  if (budKind === "hang")
    cluster =
      stem("M-1 9Q-14-29 12-24Q22-22 21-13M-4-19Q-20-24-21-2") +
      at(19, -5, budArt, 0.81, 191) +
      at(-21, 1, budArt, 0.54, 166);
  else if (budKind === "spike")
    cluster =
      stem("M0 9V-22", 4) +
      spray(
        [
          [0, -22, 0.38],
          [-5, -16, 0.41, -24],
          [5, -11, 0.48, 21],
          [-6, -3, 0.53, -34],
          [5, 3, 0.54, 38],
        ],
        budArt,
      );
  else if (budKind === "spray")
    cluster =
      stem("M0 11V-13M0 6L-17-3M-2 8L17-4") +
      spray(
        [
          [-17, -3, 0.6, -32],
          [17, -5, 0.56, 30],
          [0, -10, 0.8],
        ],
        budArt,
      );
  else if (budKind === "balloon")
    cluster =
      path(
        "M0 10Q-27 7-17-16Q-15-24 2-29Q15-27 18-14Q24 7 0 10Z",
        hue,
        "#4054a6",
        2.5,
      ) +
      pen("M-15-19Q0-3 15-19M0-11L0 7M0-11L2-29", "#d4eaff", 2.3) +
      path("M-15 6L-7 6L0 0L6 7L15 4Q3 20-15 6", "#8acc54", "#356a47", 1.7);
  else cluster = budArt;
  return (
    stalk(`M0 5Q-4 ${top / 2} 0 ${top}`, 5) +
    leaves +
    at(0, top, cluster, scale)
  );
}
