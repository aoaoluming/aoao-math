// Mirror and catalog art shares the rabbit's 260 × 290 coordinate space.
import { collection, themedArt } from "./wardrobe-themes.js";
import { starlightCollection } from "./starlight/catalog.js";
import { foldedScarf, starlightArt, sleeve } from "./starlight/tailoring.js";
const ink = "#806b86";
const path = (d, fill, extra = "") =>
  `<path d="${d}" fill="${fill}" ${extra}/>`;
const circle = (x, y, r, fill) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const star = (x, y, r = 10, fill = "#f4d478") =>
  `<path d="M0 -${r}L${r * 0.3} -${r * 0.3} ${r} 0 ${r * 0.3} ${r * 0.3} 0 ${r} -${r * 0.3} ${r * 0.3} -${r} 0 -${r * 0.3} -${r * 0.3}Z" transform="translate(${x} ${y})" fill="${fill}"/>`;
const bow = (x, y, c = "#d98aa5", s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path("M0 0Q-28-25-28-5Q-30 18 0 5Q30 22 29-4Q28-25 0 0", c)}${circle(0, 2, 7, "#fff0c8")}</g>`;
const flower = (x, y, c = "#fff4df", s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-10" rx="7" ry="11" fill="${c}" transform="rotate(${a})"/>`).join("")}${circle(0, 0, 6, "#e7b65f")}</g>`;
const heart = (x, y, c = "#e99bb0", s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path("M0 12C-34-7-15-28 0-13C15-28 34-7 0 12", c)}</g>`;
const leaf = (x, y) =>
  `<g transform="translate(${x} ${y})">${path("M-15 8Q-23-17 17-14Q16 15-15 8", "#9ebc8d")}${path("M-14 8L11-10", "none", 'stroke="#618a70"')}</g>`;
const strawberry = (x, y, s = 0.7) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path("M-16-6Q0-18 16-6Q19 7 0 23Q-19 7-16-6", "#dc8799")}${path("M-12-7L-5-14L0-8L7-15L12-7L4-3L-3-3Z", "#89aa83")}${[-8, 3, -2].map((x, i) => circle(x, 2 + i * 5, 1.7, "#fff0c2")).join("")}</g>`;
const rows = {
  clothes: [
    ["sky", "蓝围巾", 2, "#8dbbc7", "scarf"],
    ["peach", "桃色披肩", 3, "#e5a29a", "cape"],
    ["plum", "紫领巾", 3, "#aa97cb", "kerchief"],
    ["berry", "草莓花边裙", 4, "#e99bb0", "dress"],
    ["sunflower", "向日葵背带裙", 4, "#edc66d", "pinafore"],
    ["night", "星空睡衣", 4, "#8999c7", "pajamas"],
    ["sailor", "海军水手服", 4, "#a9cbd7", "sailor"],
    ["rain", "柠檬雨衣", 4, "#f1d76c", "raincoat"],
    ["ballet", "芭蕾纱裙", 5, "#dfb5d6", "tutu"],
    ["mint", "薄荷背带裤", 4, "#9ec5ae", "overalls"],
    ["rainbow", "彩虹斗篷", 5, "#d4b0dc", "rainbow"],
    ["sakura", "樱花和风裙", 5, "#e6b1ba", "kimono"],
    ["bee", "蜜蜂条纹衫", 4, "#ebc86f", "bee"],
    ["snow", "雪绒外套", 5, "#b5cbd8", "coat"],
    ["pumpkin", "南瓜蓬蓬裙", 4, "#e6ac76", "pumpkin"],
    ["mermaid", "贝壳鱼尾裙", 5, "#9fc9c4", "mermaid"],
    ["picnic", "野餐格纹裙", 4, "#d99394", "plaid"],
    ["cloud", "云朵毛衣", 4, "#b2d4de", "sweater"],
    ["apron", "红心围裙", 4, "#f4e2c1", "apron"],
    ["moon", "月亮礼服", 5, "#aea0ce", "gown"],
  ],
  jewelry: [
    ["ribbon", "樱桃蝴蝶结", 2, "#da8fa7", "head"],
    ["daisy", "雏菊发箍", 3, "#f0d48b", "head"],
    ["crown", "星星皇冠", 3, "#ebc775", "head"],
    ["butterfly", "蝴蝶耳夹", 2, "#b9a3d5", "ear"],
    ["pearl", "珍珠项链", 3, "#f9eddb", "neck"],
    ["pendant", "月亮项链", 3, "#e7c978", "neck"],
    ["brooch", "草莓胸针", 2, "#e194a2", "chest"],
    ["bracelet", "爱心手镯", 2, "#e3a0bd", "wrist"],
    ["shell", "贝壳发夹", 2, "#efbbad", "head"],
    ["arch", "彩虹发箍", 3, "#9cc5c9", "head"],
    ["sun", "太阳胸针", 2, "#e6bf67", "chest"],
    ["earbow", "丝带耳结", 2, "#c0a6d9", "ear"],
    ["flake", "雪花发夹", 2, "#c0dbe3", "head"],
    ["lily", "铃兰项链", 3, "#a4c6a2", "neck"],
    ["cat", "猫咪耳箍", 3, "#bc9bb4", "head"],
    ["gem", "蓝宝石胸针", 3, "#83b6cf", "chest"],
    ["cherry", "樱桃耳夹", 2, "#d5889b", "ear"],
    ["wreath", "春日花环", 3, "#a6bc93", "head"],
    ["wristwing", "蝴蝶手环", 2, "#b19cce", "wrist"],
    ["laurel", "月桂发冠", 3, "#abc497", "head"],
  ],
  shoes: [
    ["slipper", "粉芭蕾鞋", 3, "#e9b4c7", "ballet"],
    ["boots", "黄雨靴", 3, "#e9c467", "boot"],
    ["sneaker", "蓝运动鞋", 3, "#94b8d0", "sport"],
    ["bunny", "兔耳拖鞋", 3, "#f0d7da", "bunny"],
    ["mary", "红玛丽珍", 3, "#c9808d", "mary"],
    ["wing", "紫蝶凉鞋", 3, "#b4a0ce", "sandal"],
    ["furry", "雪绒靴", 4, "#c9dbe1", "fur"],
    ["starboot", "星星短靴", 4, "#a89aca", "starboot"],
    ["fruitshoe", "草莓布鞋", 3, "#de9da6", "berry"],
    ["cloudshoe", "云朵棉鞋", 3, "#bad7dd", "cloud"],
    ["runners", "彩虹运动鞋", 4, "#c0b1d6", "rainbow"],
    ["partyshoe", "珍珠礼鞋", 4, "#f1dbb4", "pearl"],
    ["leaves", "叶子凉鞋", 3, "#a6be95", "leaf"],
    ["pumpkinshoe", "南瓜鞋", 3, "#e1ae7d", "pumpkin"],
    ["ocean", "贝壳鞋", 4, "#a7cfc8", "shell"],
    ["loafers", "格纹便鞋", 3, "#c79b9b", "plaid"],
    ["beeshoe", "蜜蜂鞋", 3, "#e8c46f", "bee"],
    ["cowboy", "牛仔靴", 4, "#bd957d", "cowboy"],
    ["laces", "樱花绑带鞋", 4, "#d9afc4", "laces"],
    ["moonshoe", "月亮舞鞋", 4, "#a8aad0", "moon"],
  ],
};
export const wardrobe = Object.fromEntries(
  Object.entries(rows).map(([category, items]) => [
    category,
    items
      .map(([id, name, price, color, shape], chapter) => ({
        chapter,
        id: category === "clothes" ? id : `${category}-${id}`,
        name,
        price,
        color,
        shape,
        category,
        slot: category === "jewelry" ? shape : category,
      }))
      .concat(collection(category), starlightCollection(category)),
  ]),
);
wardrobe.scarves = starlightCollection("scarves");
export const wardrobeItems = Object.fromEntries(
  Object.values(wardrobe)
    .flat()
    .map((o) => [o.id, o]),
);
const dressShape =
  "M82 195Q130 207 178 195L170 219Q178 234 192 248Q130 275 68 248Q82 234 90 219Z";
function clothes(o) {
  const c = o.color;
  let base = "",
    detail = "";
  switch (o.shape) {
    case "scarf":
      return (
        path("M145 206Q164 211 170 231L155 240Q151 225 135 215Z", c) +
        path(
          "M154 230L166 223M156 235L168 228",
          "none",
          'stroke="#fff3ce" stroke-width="3"',
        ) +
        path("M86 191Q129 204 174 191L170 207Q130 222 90 207Z", c) +
        path(
          "M92 202Q129 215 168 202",
          "none",
          'stroke="#fff2d6" stroke-width="3"',
        ) +
        star(148, 205, 9, "#f9d67c")
      );
    case "cape":
      return (
        path("M80 194Q130 205 180 194L191 233Q130 261 69 233Z", c) +
        path(
          "M76 229Q130 252 184 229",
          "none",
          'stroke="#fff3dc" stroke-width="5"',
        ) +
        bow(130, 208, "#ffdec6", 0.45)
      );
    case "kerchief":
      return path("M83 193Q130 204 177 193L154 216L130 235L104 216Z", c);
    case "overalls":
      base = path(
        "M98 190L111 195L110 210H150V195L164 190L172 263H137L130 235L123 263H88Z",
        c,
      );
      detail =
        path("M112 214H149V235H112Z", "#e9e3b4") +
        circle(110, 205, 4, "#eac775") +
        circle(150, 205, 4, "#eac775");
      break;
    case "pajamas":
      base = path(
        "M92 191L73 212L88 225L99 216L91 261H122L130 242L138 261H169L161 216L173 224L186 210L164 191Z",
        c,
      );
      detail = [112, 145].map((x, i) => star(x, 218 + i * 21, 8)).join("");
      break;
    case "raincoat":
      base = path(
        "M96 190L76 210L87 229L99 220L89 259H171L161 220L175 229L184 209L163 190Z",
        c,
      );
      detail =
        path(
          "M130 202V257M98 237H118V250H98M143 237H163V250H143",
          "none",
          `stroke="${ink}"`,
        ) + [212, 228, 244].map((y) => circle(130, y, 3, "#bc9954")).join("");
      break;
    case "sailor":
      base = path(
        "M95 191L77 208L88 223L99 216L94 256H169L162 216L176 222L185 208L163 191Z",
        c,
      );
      detail =
        path("M96 192L130 231L165 192L157 214L130 239L105 213Z", "#fff5e4") +
        bow(130, 220, "#688aa8", 0.46);
      break;
    case "tutu":
      base =
        path("M85 195Q116 196 130 207Q144 196 175 195L161 226H99Z", c) +
        path(
          "M99 225Q77 233 68 249Q130 275 192 249Q183 233 161 225Z",
          "#ead1e4",
        );
      detail =
        path(
          "M108 229L98 253M122 232L119 259M138 232L141 259M153 229L163 253",
          "none",
          'stroke="#c79cc8"',
        ) + bow(130, 226, "#d19abf", 0.4);
      break;
    case "rainbow":
      base = path("M98 190L130 203L162 190L191 255Q130 277 69 255Z", c);
      detail = ["#dba0b1", "#e7c88c", "#a9c7a9", "#9bbccc"]
        .map((v, i) =>
          path(
            `M${88 - i * 5} ${221 + i * 9}Q130 ${239 + i * 9} ${172 + i * 5} ${221 + i * 9}`,
            "none",
            `stroke="${v}" stroke-width="8"`,
          ),
        )
        .join("");
      break;
    case "kimono":
      base = path(
        "M99 191L77 209L87 241L101 229L87 259H174L160 229L175 241L185 208L162 191Z",
        c,
      );
      detail =
        path(
          "M105 194L148 231M156 194L117 231",
          "none",
          'stroke="#fff0d8" stroke-width="8"',
        ) +
        path("M99 229H162V242H99Z", "#b183ab") +
        flower(111, 253, "#fff1dc", 0.45);
      break;
    case "coat":
      base = path(
        "M95 190L76 211L88 230L101 218L91 259H170L159 218L173 231L185 210L165 190Z",
        c,
      );
      detail =
        path(
          "M95 193Q130 215 165 193M94 254H168",
          "none",
          'stroke="#fff7e7" stroke-width="12"',
        ) + [220, 238].map((y) => circle(131, y, 4, "#9e91ad")).join("");
      break;
    case "bee":
      base = path(
        "M96 192L79 210L93 225L101 218L96 251Q130 263 166 251L159 218L173 225L183 210L163 192Z",
        c,
      );
      detail =
        [216, 234]
          .map((y) =>
            path(`M100 ${y}H163`, "none", 'stroke="#85768b" stroke-width="10"'),
          )
          .join("") + bow(130, 201, "#f4e9ce", 0.4);
      break;
    case "sweater":
      base = path(
        "M96 191L74 212L88 233L102 222L94 251Q130 261 168 251L159 221L175 233L186 210L164 191Z",
        c,
      );
      detail =
        path(
          "M112 229Q104 213 119 215Q127 201 139 216Q156 211 153 231Z",
          "#fff4df",
        ) + path("M96 249H165", "none", 'stroke="#8fb6c5" stroke-width="5"');
      break;
    case "mermaid":
      base = path(
        "M103 194Q130 207 157 194L154 231Q153 246 142 251L169 264L129 270L93 264L119 250Q105 245 107 229Z",
        c,
      );
      detail =
        path(
          "M106 214Q116 192 130 214Q145 192 155 214L149 225H111Z",
          "#ddafd1",
        ) +
        [232, 242]
          .map((y) =>
            path(
              `M112 ${y}q6 8 12 0q6 8 12 0q6 8 12 0`,
              "none",
              'stroke="#75a79d"',
            ),
          )
          .join("");
      break;
    default:
      base = path(dressShape, c);
  }
  if (o.id === "berry")
    detail =
      path(
        "M68 247Q130 270 192 247Q185 261 171 256Q160 267 148 261Q130 272 112 261Q100 267 89 256Q75 261 68 247Z",
        "#fff6e4",
      ) +
      path(
        "M93 194Q130 206 167 194Q156 217 130 201Q104 217 93 194Z",
        "#fff6e4",
      ) +
      path(
        "M89 218Q130 229 171 218",
        "none",
        'stroke="#fff5cd" stroke-width="5"',
      ) +
      path(
        "M106 227L99 246M154 227L161 246",
        "none",
        'stroke="#b56782" stroke-width="2"',
      ) +
      strawberry(130, 236, 0.76) +
      [94, 166].map((x) => flower(x, 237, "#fff8dd", 0.28)).join("");
  if (o.id === "sunflower")
    detail =
      path(
        "M102 193L112 218M158 193L149 218",
        "none",
        'stroke="#fff2cc" stroke-width="9"',
      ) + flower(130, 235, "#f6e4a0", 0.9);
  if (o.id === "pumpkin")
    detail =
      path("M99 201Q73 229 82 253Q130 275 179 253Q187 229 161 201Z", c) +
      path(
        "M108 211Q94 237 105 258M130 211V264M152 211Q168 237 155 258",
        "none",
        'stroke="#c98c62"',
      ) +
      leaf(130, 205);
  if (o.id === "picnic")
    detail =
      [103, 125, 147, 169]
        .map((x) =>
          path(`M${x} 214V254`, "none", 'stroke="#f5deca" stroke-width="5"'),
        )
        .join("") +
      [221, 240, 255]
        .map((y) =>
          path(`M90 ${y}H174`, "none", 'stroke="#f5deca" stroke-width="5"'),
        )
        .join("") +
      bow(130, 206, "#b87984", 0.5);
  if (o.id === "picnic")
    detail = `<defs><clipPath id="wardrobe-plaid-skirt"><path d="${dressShape}"/></clipPath></defs><g clip-path="url(#wardrobe-plaid-skirt)">${detail}</g>`;
  if (o.id === "apron")
    detail =
      path("M105 201H155L153 227L166 253Q130 266 94 253L107 227Z", "#fff7e5") +
      heart(130, 232, "#d59caa", 0.65) +
      bow(93, 229, "#d59caa", 0.4);
  if (o.id === "moon")
    detail =
      path(
        "M89 214Q106 226 130 222Q154 226 171 214Q175 230 195 249Q159 267 130 225Q101 267 65 249Q85 230 89 214Z",
        "#d3c3e7",
      ) +
      path(
        "M77 245Q103 253 130 223Q157 253 183 245",
        "none",
        'stroke="#fff1ba" stroke-width="3"',
      ) +
      path(
        "M124 225A13 13 0 1 0 140 241A13 13 0 0 1 124 225Z",
        "url(#moon-gold) #ffd674",
      ) +
      [96, 164, 116, 144]
        .map((x, i) => star(x, i < 2 ? 235 : 253, 4, "#fff2c8"))
        .join("");
  return base + detail;
}
function jewelry(o) {
  switch (o.id.slice(8)) {
    case "ribbon":
      return bow(178, 100, o.color, 0.83);
    case "daisy":
      return (
        path(
          "M63 115Q130 67 198 115",
          "none",
          'stroke="#a7b993" stroke-width="8"',
        ) +
        [82, 130, 178]
          .map((x) => flower(x, x === 130 ? 88 : 101, "#fff4db", 0.65))
          .join("")
      );
    case "crown":
      return (
        path(
          "M91 99L86 72Q110 96 130 60Q150 96 175 72L169 99Q130 92 91 99Z",
          o.color,
        ) +
        path(
          "M93 94Q130 87 167 94",
          "none",
          'stroke="#fff1be" stroke-width="3"',
        ) +
        path("M130 70L139 82L130 94L121 82Z", "#ba83ce") +
        path("M130 71L130 83L122 82Z", "#f9d8fc", 'stroke="none"') +
        [86, 130, 175]
          .map((x, i) => circle(x, i === 1 ? 60 : 72, 4, "#fff1cc"))
          .join("") +
        [106, 154].map((x) => star(x, 87, 5, "#fff3c7")).join("")
      );
    case "butterfly":
      return [
        [77, 76],
        [174, 67],
      ]
        .map(
          ([x, y]) =>
            `<g transform="translate(${x} ${y})">${path("M0 0Q-18-25-20-7Q-24 12-4 9Q-18 24-3 22L0 9Q18 27 21 12Q22 4 7 7Q24-13 10-17Z", o.color)}${path("M0-5V15", "none", 'stroke="#8a739a" stroke-width="4"')}</g>`,
        )
        .join("");
    case "pearl":
      return Array.from({ length: 9 }, (_, i) =>
        circle(
          96 + i * 8,
          197 + Math.sin((i / 8) * Math.PI) * 12,
          i === 4 ? 6 : 4.5,
          "url(#moon-fur) #fff7e4",
        ),
      ).join("");
    case "pendant":
      return (
        path(
          "M96 195Q130 230 164 195",
          "none",
          'stroke="#d4b166" stroke-width="3"',
        ) + path("M133 209A12 12 0 1 0 145 223A12 12 0 0 1 133 209", o.color)
      );
    case "brooch":
      return strawberry(154, 217, 0.62);
    case "bracelet":
      return (
        `<ellipse cx="78" cy="222" rx="13" ry="7" fill="none" stroke="${o.color}" stroke-width="7"/>` +
        heart(77, 222, "#fff2d3", 0.35)
      );
    case "shell":
      return (
        path(
          "M174 116L157 93Q154 79 166 85Q174 68 181 83Q198 73 196 89Q211 91 201 102Z",
          o.color,
        ) +
        path(
          "M178 109L170 88M181 108L182 84M184 109L196 94",
          "none",
          'stroke="#c28c97"',
        )
      );
    case "arch":
      return ["#dca4b4", "#e9d18c", "#a9c7ad"]
        .map((c, i) =>
          path(
            `M${65 + i * 5} 115Q130 ${47 + i * 14} ${195 - i * 5} 115`,
            "none",
            `stroke="${c}" stroke-width="6"`,
          ),
        )
        .join("");
    case "sun":
      return star(151, 219, 18, o.color) + circle(151, 219, 9, "#fff0be");
    case "earbow":
      return bow(80, 78, o.color, 0.52) + bow(166, 65, o.color, 0.52);
    case "flake":
      return (
        [0, 60, 120]
          .map((a) =>
            path(
              "M-17 0H17M-11-6L-7 0L-11 6M11-6L7 0L11 6",
              "none",
              `stroke="#b2cfde" transform="translate(182 105) rotate(${a})"`,
            ),
          )
          .join("") + circle(182, 105, 5, "#fff7ec")
      );
    case "lily":
      return (
        path("M95 196Q130 226 165 196", "none", 'stroke="#9bb494"') +
        [116, 130, 144]
          .map((x, i) =>
            path(
              `M${x - 5} ${205 + (i % 2) * 5}q-6 11 0 15q6-4 12 0q6-6-1-15Z`,
              "#fff8e4",
            ),
          )
          .join("")
      );
    case "cat":
      return path(
        "M65 113L62 77L92 94Q130 80 166 95L198 78L194 116",
        "none",
        `stroke="${o.color}" stroke-width="9"`,
      );
    case "gem":
      return (
        path("M150 201L167 214L159 236H140L133 214Z", o.color) +
        path("M150 201L143 216L150 235L157 216Z", "#c8e3e7")
      );
    case "cherry":
      return [
        [76, 73],
        [175, 64],
      ]
        .map(
          ([x, y]) =>
            path(
              `M${x} ${y}q-9 8-6 18m6-18q10 4 9 17`,
              "none",
              'stroke="#87a47d"',
            ) +
            circle(x - 6, y + 19, 7, o.color) +
            circle(x + 8, y + 18, 7, "#e7a4ae"),
        )
        .join("");
    case "wreath":
      return (
        path(
          "M62 112Q130 69 198 112",
          "none",
          'stroke="#8aa77b" stroke-width="7"',
        ) +
        [72, 101, 130, 159, 188]
          .map((x, i) =>
            flower(
              x,
              90 + Math.abs(i - 2) * 7,
              i % 2 ? "#e5b0c8" : "#fff0c9",
              0.5,
            ),
          )
          .join("")
      );
    case "wristwing":
      return (
        `<ellipse cx="178" cy="222" rx="13" ry="7" fill="none" stroke="#c3adcf" stroke-width="6"/>` +
        bow(180, 220, o.color, 0.4)
      );
    case "laurel":
      return (
        path(
          "M70 114Q130 76 190 114",
          "none",
          'stroke="#8da674" stroke-width="4"',
        ) +
        [78, 99, 120, 141, 162, 183]
          .map(
            (x, i) =>
              `<g transform="translate(${x} ${104 - Math.sin((i / 5) * Math.PI) * 15}) scale(.6)">${leaf(0, 0)}</g>`,
          )
          .join("")
      );
  }
  return "";
}
function shoes(o) {
  return [85, 171]
    .map((x, i) => {
      const shape = o.shape,
        c = o.color,
        dir = i === 0 ? -1 : 1;
      let upper = path("M-23-9Q-29 4-19 12H22Q31 5 22-9Q0-17-23-9Z", c),
        d = "";
      if (["boot", "fur", "starboot", "cowboy"].includes(shape)) {
        const height = { boot: 37, fur: 30, starboot: 26, cowboy: 40 }[shape];
        upper =
          path(`M-18-${height}H16L17-7Q35-3 29 12H-21Q-29 5-23-8Z`, c) +
          path(
            `M-19-${height - 2}H17`,
            "none",
            `stroke="#fff0d5" stroke-width="${shape === "fur" ? 10 : 4}"`,
          );
      }
      if (shape === "ballet") {
        upper = path(
          "M-22-6Q-19-14-7-9Q3 4 13-9Q25-10 26 3Q27 10 14 11H-14Q-28 10-22-6Z",
          c,
        );
        d =
          path(
            "M-11-10L9-29M11-10L-9-29",
            "none",
            'stroke="#d498b7" stroke-width="4"',
          ) + bow(0, -22, "#d899b4", 0.27);
      }
      if (shape === "mary") {
        upper = path(
          "M-24-8Q-22-17-10-13L-5-4L12-4L17-14Q28-13 28 4Q27 13 15 13H-17Q-29 12-24-8Z",
          c,
        );
        d =
          path("M-12-6L18-9", "none", 'stroke="#f5e5ce" stroke-width="7"') +
          path("M12-14H20V-5H12Z", "#e6c479");
      }
      if (shape === "pearl") {
        upper = path(
          "M-24-5Q-19-15-8-10L1-4L18-11L31 0Q23 14 3 13H-18Q-26 10-24-5Z",
          c,
        );
      }
      if (shape === "cloud") {
        upper = path(
          "M-26 2Q-32-9-20-11Q-18-25-4-15Q8-27 18-14Q34-15 31-1Q35 12 20 13Q8 24-2 14Q-18 22-24 12Q-32 11-26 2Z",
          c,
        );
      }
      if (shape === "bee") {
        upper = path(
          "M-24-7Q-21-20-6-14L6-7Q24-17 29-3Q35 9 20 15H-16Q-30 12-24-7Z",
          c,
        );
      }
      if (shape === "pearl")
        d =
          path(
            "M-16-5Q0-20 16-5",
            "none",
            'stroke="#fff1da" stroke-width="6"',
          ) + [-8, 0, 8].map((x) => circle(x, -8, 4, "#fff7e9")).join("");
      if (shape === "laces") {
        upper = path(
          "M-22-5Q-11-13 0-4Q10-14 23-5L26 7Q22 13 0 12Q-25 13-22-5Z",
          c,
        );
        d =
          path(
            "M-10-9L9-35M10-9L-9-35",
            "none",
            'stroke="#b987aa" stroke-width="4"',
          ) + flower(0, -5, "#f2d9e3", 0.35);
      }
      if (shape === "sport") {
        upper = path("M-22-13L-5-17L8-8L27-4L29 9Q9 16-25 10Z", c);
        d =
          path(
            "M-8-11L-3-3M0-9L4-2M-24 8H27",
            "none",
            'stroke="#fff3df" stroke-width="4"',
          ) + path("M10-3L20 1L12 6", "#7796b0");
      }
      if (shape === "rainbow") {
        upper = path("M-22-21L-2-23L5-7L27-2L29 12H-25Z", c);
        d =
          ["#df9bb5", "#edd18c", "#a5c7b1"]
            .map((v, i) =>
              path(
                `M${-10 + i * 10} -10L${-2 + i * 10} 5`,
                "none",
                `stroke="${v}" stroke-width="5"`,
              ),
            )
            .join("") +
          path(
            "M-24 10q6 6 12 0t12 0t12 0t12 0",
            "none",
            'stroke="#fff3dd" stroke-width="5"',
          );
      }
      if (shape === "plaid") {
        upper = path("M-23-12H-10L-5-4H10L15-13L26-7L27 9H-24Z", c);
        d =
          [-16, -5, 6, 17]
            .map((v) =>
              path(`M${v}-8V9`, "none", 'stroke="#fae4cb" stroke-width="2"'),
            )
            .join("") +
          [-3, 5]
            .map((v) =>
              path(`M-22 ${v}H24`, "none", 'stroke="#fae4cb" stroke-width="3"'),
            )
            .join("") +
          path("M-9-6H12", "none", 'stroke="#9a7481" stroke-width="5"');
      }
      if (shape === "bunny") {
        upper = path(
          "M-24-6Q-30-1-24 6Q-26 15-15 12Q-8 18 0 12Q13 18 19 12Q31 14 27 3Q31-10 18-9Q0-19-15-10Q-24-16-24-6Z",
          c,
        );
        d =
          `<ellipse cx="-9" cy="-19" rx="5" ry="13" fill="#fcebdc"/><ellipse cx="5" cy="-19" rx="5" ry="13" fill="#fcebdc"/>` +
          circle(-8, -2, 2, ink) +
          circle(6, -2, 2, ink);
      }
      if (shape === "sandal") {
        upper = path("M-26 3Q0-10 27 1L27 11H-25Z", "#f4ddbd");
        d =
          path(
            "M-20-6L15 8M19-6L-16 8",
            "none",
            `stroke="${c}" stroke-width="7"`,
          ) + bow(0, -3, "#947daf", 0.3);
      }
      if (shape === "fur" || shape === "cloud")
        d = [-16, -7, 2, 11, 20]
          .map((v) => circle(v, shape === "fur" ? -28 : -10, 6, "#fff8e9"))
          .join("");
      if (shape === "starboot") d = star(0, -14, 9);
      if (shape === "berry") {
        upper = path("M-23-12Q-5-18 6-10L25-4L28 10H-25Z", c);
        d =
          strawberry(0, -4, 0.48) +
          path("M-22 9H26", "none", 'stroke="#f8e9d6" stroke-width="5"');
      }
      if (shape === "leaf") {
        upper = path("M-26 1Q0-9 26 1L24 12H-25Z", "#d6c5a2");
        d =
          path(
            "M-19-6L16 8M17-6L-16 8",
            "none",
            `stroke="${c}" stroke-width="6"`,
          ) + `<g transform="scale(.48)">${leaf(0, -5)}</g>`;
      }
      if (shape === "pumpkin") {
        upper = path(
          "M-22-11Q-35 9-18 15Q0 22 21 13Q34 0 18-13Q0-20-22-11Z",
          c,
        );
        d = path(
          "M-11-11Q-20 0-9 14M3-14V16M13-11Q23 1 13 14",
          "none",
          'stroke="#bd895d"',
        );
      }
      if (shape === "shell") {
        upper = path(
          "M-23 5Q-32-14-16-9Q-14-26 0-14Q14-27 19-11Q36-13 26 6L18 13H-16Z",
          c,
        );
        d = path(
          "M-16-6L-4 8M0-10V8M17-6L5 8",
          "none",
          'stroke="#f6e8d9" stroke-width="3"',
        );
      }
      if (shape === "bee")
        d =
          path(
            "M-13-9L-7 11M1-12L8 11",
            "none",
            'stroke="#86758b" stroke-width="7"',
          ) + `<ellipse cx="2" cy="-15" rx="10" ry="5" fill="#f4ecd3"/>`;
      if (shape === "cowboy")
        d =
          path(
            "M-17-37L0-23L15-37M-18-13L0-23L17-11",
            "none",
            'stroke="#eed3ab" stroke-width="4"',
          ) + star(0, -19, 6, "#e9c27c");
      if (shape === "moon") {
        upper = path(
          "M-24-4Q-19-18-4-10Q3-6 10-10L18-16L28 3Q27 13 7 13H-16Z",
          c,
        );
        d =
          path("M1-12A10 10 0 1 0 12 0A10 10 0 0 1 1-12", "#f1d691") +
          star(-14, 1, 4, "#fff2c8");
      }
      if (shape === "plaid")
        d = `<defs><clipPath id="wardrobe-loafer-${i}"><path d="M-23-12H-10L-5-4H10L15-13L26-7L27 9H-24Z"/></clipPath></defs><g clip-path="url(#wardrobe-loafer-${i})">${d}</g>`;
      if (shape === "bee")
        d = `<defs><clipPath id="wardrobe-bee-${i}"><path d="M-24-7Q-21-20-6-14L6-7Q24-17 29-3Q35 9 20 15H-16Q-30 12-24-7Z"/></clipPath></defs><g clip-path="url(#wardrobe-bee-${i})">${d}</g>`;
      const sole =
        shape === "bee"
          ? "M-22 12Q0 20 25 12"
          : shape === "pumpkin"
            ? "M-22 12Q0 25 24 11"
            : shape === "cloud"
              ? "M-22 11Q-13 18-4 12Q7 20 20 12"
              : "M-23 11H25";
      return `<g transform="translate(${x} 262) scale(${dir} 1)">${upper}${path(sole, "none", 'stroke="#826478" stroke-width="4"')}${d}</g>`;
    })
    .join("");
}
export function sleeveArt(id, side) {
  const o = wardrobeItems[id];
  if (o?.starlight) return o.category === "clothes" ? sleeve(o, side) : "";
  if (
    !o ||
    (!(o.theme && o.category === "clothes" && ![2, 7].includes(o.cut)) &&
      ![
        "dress",
        "gown",
        "tutu",
        "pajamas",
        "sailor",
        "raincoat",
        "kimono",
        "bee",
        "coat",
        "sweater",
      ].includes(o.shape))
  )
    return "";
  if (
    o.theme
      ? ![1, 6, 8].includes(o.cut)
      : ["dress", "gown", "tutu"].includes(o.shape)
  ) {
    return `<g data-pet-sleeve pointer-events="none" transform="${side === "left" ? "" : "translate(256 0) scale(-1 1)"}" stroke="${ink}" stroke-width="1.8">${path("M87 194C71 189 57 204 68 215Q80 219 92 210Z", o.color)}${path("M68 212Q80 216 90 207", "none", 'stroke="#fff3da" stroke-width="3"')}</g>`;
  }
  const d =
    side === "left"
      ? "M73 197Q61 202 69 219Q81 228 92 216L88 200Z"
      : "M179 197Q193 203 186 219Q174 228 164 216L167 200Z";
  const cuff =
    side === "left" ? "M69 219Q80 227 92 216" : "M186 219Q176 227 164 216";
  return `<g data-pet-sleeve pointer-events="none" stroke="${ink}" stroke-width="2">${path(d, o.color)}${path(cuff, "none", `stroke="${o.shape === "coat" ? "#fff7e7" : o.shape === "bee" ? "#85768b" : "#fff0d8"}" stroke-width="${o.shape === "coat" ? 7 : 4}"`)}</g>`;
}
export function itemArt(id) {
  const o = Object.hasOwn(wardrobeItems, id) ? wardrobeItems[id] : null;
  return o
    ? `<g data-wear-item="${id}" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${o.starlight ? starlightArt(o) : o.theme ? themedArt(o) : o.category === "clothes" ? clothes(o) : o.category === "jewelry" ? jewelry(o) : shoes(o)}</g>`
    : "";
}
export function itemIcon(id) {
  const o = Object.hasOwn(wardrobeItems, id) ? wardrobeItems[id] : null;
  if (o?.slot === "scarf") return foldedScarf(o);
  const box =
    o?.theme && o.slot === "head"
      ? "56 20 148 96"
      : o?.theme && o.slot === "ear"
        ? "49 14 58 54"
        : o?.theme && o.slot === "wrist"
          ? "54 201 51 43"
          : o?.theme && o.slot === "chest"
            ? "127 192 48 48"
            : o?.category === "clothes"
              ? "35 175 190 100"
              : o?.category === "shoes"
                ? "49 217 158 68"
                : o?.slot === "head"
                  ? "48 50 165 85"
                  : o?.slot === "ear"
                    ? "34 50 194 145"
                    : o?.slot === "wrist"
                      ? "53 195 150 48"
                      : "85 186 95 63";
  const sleeves =
    o?.category === "clothes"
      ? sleeveArt(id, "left") + sleeveArt(id, "right")
      : "";
  return `<svg viewBox="${box}" aria-hidden="true">${itemArt(id)}${sleeves}</svg>`;
}
