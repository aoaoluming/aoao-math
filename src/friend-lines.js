// Visual identity always uses the actual display name. Pronunciation is
// local and never changes a login, an avatar or the stored sender.
export function spokenName(name) {
  return /^yoyo$/i.test(name) ? "呦呦" : name;
}
export function giftGroups(gifts) {
  const groups = new Map();
  for (const gift of gifts) {
    if (!groups.has(gift.from)) groups.set(gift.from, []);
    groups.get(gift.from).push(gift);
  }
  return [...groups.values()];
}
export function giftArrival(name) {
  return spokenName(name) + "送你花啦！点礼盒看看吧。";
}
export function visitGreeting(name, water, picked) {
  return (
    spokenName(name) +
    (water && picked
      ? "帮你浇了水，还摘了花！"
      : water
        ? "帮你浇了水！"
        : "来摘花啦，看看篮子里有什么！")
  );
}

// Only neutral prompts go to an online voice. Family aliases are spoken
// by a local recording or an installed on-device voice.
export const friendWords = {
  friends: "点朋友的头像，去花房玩吧！",
  door: "点两只小兔，去朋友家玩吧！",
  visit: "到朋友家啦！点水滴，帮花浇水吧。",
  water: "点水壶，帮这一间的花浇水。",
  watered: "谢谢你，小花喝饱啦！",
  look: "点开朋友的花，看看吧！",
  take: "把朋友的花拖进自己的篮子，就摘走啦。",
  onlyLook: "想让花留在这里，就点叉叉。",
  basket: "点自己的篮子，摘走这朵花。",
  picked: "摘到啦！胡萝卜放进你的篮子了。",
  rested: "小花喝饱了，等它开花吧。",
  offer: "点礼盒，送一朵花给朋友吧！",
  wrap: "挑一朵自己养的花，拖进朋友的礼盒里。",
  send: "点朋友的礼盒，把这朵花送给他吧。",
  sent: "花送到啦！朋友拆开礼盒就能看见你。",
  sendMany: "可以多选几朵，再点礼盒一起送。",
  chooseGift: "点一朵花，打开看看吧！",
  many: "收到一束花啦！",
  seeBasket: "点一点，听听摘了什么花。",
  chooseBunch: "点一个朋友，看看送来的花吧！",
  none: "等自己家的花开了，再来送花吧。",
  arrived: "朋友送你花啦！点礼盒看看吧。",
  surprise: "哇！这是朋友送给你的花！",
  takeOut: "点一下花盆，把花捧出来吧！",
  two: "收到两朵花啦！",
  three: "收到三朵花啦！",
  putBack: "先放回礼盒里吧。",
  place: "这是朋友送的花，拖进喜欢的空花盆吧！",
  tapPot: "也可以直接点空花盆哦！",
  placed: "安家啦！小蝴蝶结旁边，是送花的朋友。",
  ribbon: "这朵花是朋友送你的。",
  full: "花盆都住满啦，花先放在礼盒里吧。",
  another: "换一间有空花盆的花房吧。",
  log: "看看哪位朋友来过吧！",
  reportWater: "朋友来给你的花浇水啦！",
  reportPick: "朋友来摘花啦，看看篮子里有什么！",
  reportBoth: "朋友来浇了水，还摘了花！",
  moreGifts: "礼盒里还有花呢！",
  oneLeft: "礼盒里还有一朵花哦！",
  guest: "先请大人帮忙登录，再去朋友家吧。",
  alone: "还没有朋友，请大人帮忙加一个账号吧。",
  offline: "暂时连不上，等一会儿再试吧。",
  stale: "花房有变化了，再看看吧。",
  home: "回到自己的花房啦！",
};
