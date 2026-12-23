import { stories, milk } from "./marks.js";

const clothes = [
  ["铃摆裙", "飞行夹克", "工装裤", "流苏披风", "花苞裙"],
  ["星翼裙", "骑士服", "星环裤", "魔法斗篷", "星纱裙"],
  ["奶霜裙", "烘焙衫", "小围裙", "饼干披肩", "蛋糕裙"],
  ["花仙裙", "花边衫", "花园裤", "叶子斗篷", "花瓣纱裙"],
  ["云肩裙", "盘扣袄", "灯笼裤", "如意披风", "飞袖裙"],
  ["松果裙", "露营衫", "园丁裤", "叶脉披肩", "花边短裙"],
  ["人鱼裙", "水手衫", "潜水服", "贝壳披肩", "浪花裙"],
  ["舞台裙", "燕尾服", "街舞裤", "闪光披风", "琴键裙"],
];
const shoes = [
  ["翻口靴", "踏风鞋", "厚底鞋", "便鞋", "舞鞋"],
  ["星翼靴", "骑士靴", "太空鞋", "精灵鞋", "水晶鞋"],
  ["奶霜靴", "松饼鞋", "曲奇鞋", "奶糖拖鞋", "丝带鞋"],
  ["花叶靴", "花边鞋", "花园雨靴", "叶片鞋", "花瓣鞋"],
  ["如意靴", "盘扣鞋", "灯笼鞋", "翘头鞋", "绣花鞋"],
  ["翻毛靴", "登山鞋", "绑带靴", "软木鞋", "布鞋"],
  ["海浪靴", "小白鞋", "潜水鞋", "贝壳鞋", "水花舞鞋"],
  ["舞台靴", "礼服鞋", "板鞋", "闪光鞋", "琴键鞋"],
];
const hats = [
  "绒帽",
  "星冠帽",
  "奶油帽",
  "花边帽",
  "如意帽",
  "探险帽",
  "船长帽",
  "礼帽",
];
const jewelry = ["帽", "耳坠", "吊坠", "胸花", "手环"];
const slots = ["head", "ear", "neck", "chest", "wrist"];

// Stable ids encode the subject and position in its set. A scarf belongs to
// the whole theme, and never replaces one of the five jewellery pieces.
export function starlightCollection(category) {
  return stories.flatMap((theme) => {
    const { family, colors, name, key, index, detail } = theme;
    const scarf = category === "scarves";
    const labels = {
      clothes: clothes[family],
      jewelry,
      shoes: shoes[family],
      scarves: ["围巾"],
    }[category];
    return labels.map((label, cut) => {
      const ornament = category === "jewelry";
      const slot = scarf ? "scarf" : ornament ? slots[cut] : category;
      const price = scarf
        ? detail === 0
          ? 1
          : 2
        : ornament
          ? cut % 2
            ? 2
            : 3
          : (category === "clothes" ? 4 : 3) + Number(cut === 0 || cut === 4);
      return {
        category,
        slot,
        price,
        theme,
        cut,
        starlight: true,
        featured: true,
        chapter: scarf ? family : index,
        id: `${category}-${key}-${cut}`,
        name: name + (slot === "head" ? hats[family] : label),
        color: scarf ? colors[1] : colors[cut],
        trim: scarf
          ? colors[2]
          : [colors[2], colors[3], colors[0], colors[1], milk][cut],
      };
    });
  });
}
