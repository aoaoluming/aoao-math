import { group as at, oval, dot, line, spark } from "./moon-art.js";

// Pressed flowers are a keepsake, not spendable currency. The surrounding
// pot and game scene share each silhouette with the child's home.
const flowers = [
  ["铃兰白", "fff8db", "f7bf55", 6, 12, 18],
  ["蜜桃粉", "ff9e92", "db4966", 5, 15, 18],
  ["向日葵", "ffdf51", "db8132", 12, 7, 21],
  ["矢车菊", "7bcdf2", "527cd3", 8, 8, 17],
  ["紫罗兰", "ccadff", "925fd0", 5, 15, 17],
  ["红山茶", "ff7d7e", "b34063", 8, 14, 18],
  ["薄荷花", "9ef6cb", "37a390", 6, 10, 21],
  ["橙花", "ffb449", "ff714c", 9, 10, 19],
  ["粉雏菊", "ffd5e5", "eb6b98", 13, 7, 18],
  ["月光花", "fff7b5", "a292ee", 7, 12, 23],
];
const edge = "#593f55";
export function specimen(i) {
  const [, a, b, n, w, h] = flowers[i];
  const all = Array.from({ length: n }, (_, j) =>
    at(
      0,
      0,
      oval(0, -21, w, h, "#" + a, edge, 2.6) +
        oval(0, -16, w * 0.62, h * 0.63, "#" + b) +
        oval(1, -(h + 14), w * 0.34, 3, "#fffcdebe"),
      "rotate(" + (360 * j) / n + ")",
    ),
  ).join("");
  return (
    all +
    dot(0, 0, 15, i === 2 ? "#914748" : "#ffcd59", edge) +
    dot(-5, -5, 5, "#fff3b4") +
    dot(5, 5, 2.5, "#974939")
  );
}
const blossom = (i) =>
  line("M0 44Q-7 22 0-4", "none", "#46754d", 6) +
  line(
    "M-1 41Q-35 44-32 18Q-10 19-1 41 M1 34Q8 7 39 7Q37 34 1 34",
    "#8bc96f",
    "#386153",
    3,
  ) +
  at(0, -18, specimen(i), "scale(.89)");
const vase =
  line(
    "M-45 35H45L34 78Q30 87 22 87H-22Q-33 87-36 78Z",
    "#e98059",
    "#764850",
    4,
  ) +
  line("M-49 36Q-49 29-39 29H39Q49 29 49 36V43H-49Z", "#ffbc76", "#764850", 4) +
  line("M-24 54L-12 65L0 54L12 65L24 54", "none", "#ffe7bc", 5);
export function homeFlower(g) {
  const i = g?.pick;
  if (!Number.isInteger(i) || !flowers[i] || !(g.flowers & (1 << i))) return "";
  return `<svg class="home-flower" viewBox="-60 -70 120 168" aria-hidden="true">${blossom(i) + vase}</svg>`;
}
export function hangingBook(g) {
  const i = g.mode === "wish" ? g.wish.goal : Math.max(0, g.pick);
  const owned = !!(g.flowers & (1 << i));
  const flower = owned
    ? specimen(i)
    : '<g opacity=".33">' + specimen(i) + "</g>";
  return at(
    1042,
    145,
    line("M-36-161L-48-47M36-161L48-47", "none", "#79634d", 5) +
      line(
        "M-50-77H49Q64-77 64-63V61Q64 75 46 75H-50Q-64 74-64 60V-65Z",
        "#8c6156",
        "#664050",
        5,
      ) +
      line("M-49 49H56V69H-49Q-64 60-49 49Z", "#ffeacc", "#805059", 4) +
      line("M11 61H34V91L22 81L11 91Z", "#ff7c79", "#805056", 3) +
      line(
        "M-51-76H50Q61-76 61-65V52H-51Q-63 52-63 65V-62Q-63-76-51-76Z",
        "#e18963",
        "#764955",
        4,
      ) +
      line("M-39-73V48M-31-67H47V40H-31", "#ffbc73", "#ffd898", 3) +
      oval(8, -15, 40, 42, "#fff1ce", "#ac654c", 3) +
      at(
        8,
        -14,
        `<g data-cover="${i}" data-grown="${owned}">${flower}</g>`,
        "scale(.86)",
      ) +
      line("M-66-46H-49M-66-2H-49M-66 32H-49", "none", "#ffd698", 7),
  );
}
export function harvest(i) {
  return at(
    600,
    410,
    `<g class="dew-harvest" data-harvest="${i}">` +
      dot(0, 0, 55, "#ffedbe", "#fbaf4e") +
      specimen(i) +
      spark(-50, -29) +
      spark(45, 33) +
      "</g>",
  );
}
export function bloomBook(g) {
  return `<div class="dew-book"><section role="dialog" aria-label="我种的花" aria-modal="true">
 <h2>我种的花</h2><button data-flower="close" aria-label="收起花册">×</button>
 <div>${flowers
   .map(([name], i) => {
     const owned = !!(g.flowers & (1 << i));
     return `<button data-flower="${i}" aria-label="${owned ? "选" + name + "带回家" : "还没种出" + name}" aria-pressed="${g.pick === i}" ${owned ? "" : "disabled"}>
   <svg viewBox="-54 -68 108 120" aria-hidden="true">${blossom(i)}${owned && g.mode === "wish" && g.wish.goal === i ? spark(37, -45) : ""}</svg></button>`;
   })
   .join("")}</div>
 <p>${g.flowers ? "选一朵，带回月团团的小屋" : "照着花愿浇水，就能把花种进花册"}</p></section></div>`;
}
