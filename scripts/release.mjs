import "./check-mandarin.mjs";
import fs from "node:fs";
import { levels } from "../src/content.js";
import { wardrobeItems } from "../src/wardrobe-art.js";
import { build } from "esbuild";
import { writeBrowserBuild } from "./browser-build.mjs";
const manifest = JSON.parse(
  fs.readFileSync("assets/audio/manifest.json", "utf8"),
);
// Splitting the embedded clips keeps WebKit from parsing one 50+ MiB script.
// The app still sees the same complete, synchronous, offline audio dictionary.
const clips = Object.entries(manifest);
const parts = ["<script>window.__AOAO_AUDIO__={};</script>"];
for (let i = 0; i < clips.length; i += 8) {
  const part = Object.fromEntries(
    clips
      .slice(i, i + 8)
      .map(([text, file]) => [
        text,
        "data:audio/mpeg;base64," +
          fs.readFileSync("assets/audio/" + file).toString("base64"),
      ]),
  );
  const data = JSON.stringify(part).replaceAll("<", "\\u003c");
  parts.push(`<script>Object.assign(window.__AOAO_AUDIO__,${data});</script>`);
}
const result = await build({
  entryPoints: ["src/app.js"],
  bundle: true,
  write: false,
  format: "iife",
  target: ["safari15", "chrome100"],
});
fs.mkdirSync("release", { recursive: true });
let html = fs
  .readFileSync("index.html", "utf8")
  .replace(
    /<link\s+rel="stylesheet"\s+href="\.\/style.css"\s*\/?\s*>/,
    () => "<style>" + fs.readFileSync("style.css", "utf8") + "</style>",
  )
  .replace(
    /<script\s+type="module"\s+src="\.\/src\/app.js"\s*>\s*<\/script>/,
    () =>
      parts.join("\n") +
      `\n<script>${result.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>`,
  );
fs.writeFileSync("release/index.html", html);

// Keep the portable HTML intact. HTTP users of the static image get the
// on-demand site, never a multi-megabyte inline audio dictionary.
await writeBrowserBuild("release/web");
fs.copyFileSync("style.css", "release/web/style.css");
fs.copyFileSync("nginx.conf", "release/site.conf");
fs.mkdirSync("release/web/assets/audio", { recursive: true });
for (const name of ["manifest.json", ...new Set(Object.values(manifest))]) {
  fs.copyFileSync("assets/audio/" + name, "release/web/assets/audio/" + name);
}
fs.writeFileSync(
  "release/.dockerignore",
  "**\n!Dockerfile\n!site.conf\n!web/\n!web/**\n",
);
fs.writeFileSync(
  "release/Dockerfile",
  "FROM nginx:alpine\nCOPY site.conf /etc/nginx/conf.d/default.conf\nCOPY web/ /usr/share/nginx/html/\n",
);
fs.writeFileSync(
  "release/compose.yaml",
  'services:\n  aoao-math:\n    build: .\n    ports:\n      - "0.0.0.0:8088:80"\n    restart: unless-stopped\n',
);
fs.copyFileSync("docs/economy.md", "release/ECONOMY.md");
fs.writeFileSync(
  "release/README.md",
  `# 月团团 · 数学小冒险\n\n可直接部署的家庭自用 iPad 横屏数学游戏。\n\n- 通过网络玩请使用 web/ 目录。它按当前页面和游戏加载程序，朗读时再下载语音。静态镜像默认使用这个目录。\n- 离线携带请单独保留 index.html。它包含完整程序、平涂矢量角色和本地普通话音频，250 关的正式题干和大花房里的花名都能在本地播放。缺少录音时保留画面提示。\n- ECONOMY.md：胡萝卜产出与消耗的数值方案。\n\n## 部署\n\n运行 \`docker compose up -d --build\`，访问 NAS 的8088端口，也可将 web/ 内的全部文件放到现有静态网页服务，目录结构保持不变。index.html 是离线单文件，直接托管这份文件会完整下载所有语音。建议固定 HTTPS 入口。\n\n## 玩法\n\n${levels.length}个情境数学关卡，含实物拼装、手控驾驶与触摸料理。每章四关练习加一场守护战。地图中可以按加法、减法、找规律等主题进入，也可以选未领奖优先。原版算术守菜园仍在第35关。第40、45、50、55关起依次轮换僵尸狼、炸弹鸟拆狼堡、海盗船和气球狼。答题时全场停住。答对可以直接点目标，也能拖动发射。老进度接着玩，进入新局才换场景。点关卡角上的绿色箭头可以续玩，翻到其他页也能点地图旁的小图。散步和 52 件玩具都可以免费玩。首页点「兔子聚会」右边的「大花房」，把种子袋拖进空花盆，点左下角水壶一次就能浇完。花盆可以拖动换位置，开花后点开看，点小篮子才采收。每间起步 8 个盆，点木座上的加号逐个添到 32 个。最后一间买齐 32 个盆后，可按顶部小屋加号花 128 根胡萝卜添一间，空盆也算。最多再买三间，共四间。点彩色屋顶换房间，左下水壶只浇当前房间。通关有机会拿到花种。花图鉴共 137 种，首页是彩虹花、月亮花、水果和六种新奇花。下方小花书签能跳到任意一页，新添的六页有 64 种常见花。点大花听名字，有种子和空盆时再点种子袋，自己选盆。点开图片就能摇月亮、碰泡泡、转风车、开合小伞、点亮灯笼、摇纸船和给冰淇淋加糖。点上方的「数字花」可以直接玩 1～9、0、20、99、100。点花或摸萤火虫，划一划可以点亮或熄灭。点月亮让萤火虫都睡觉。99 与 100 可以来回比较。种子袋能选中对应的种子，再自己选空盆。每份进度都有 12 包心愿花果、13 包数字花和 64 包新花种子，各送一次。四间共 128 个盆，分批种也能把 137 种都收进图鉴。原来的「花房」在玩具箱左边，可以免费分露珠，点白云落一滴水，按住让它连续下雨。压低叶尖改变方向，点蝴蝶让叶子轮流翻面。按花愿把六滴水分给三盆花，多放了可以往上推回去。花册里选一朵花摆在月团团身旁。自由玩和花愿分别保存，不记作答或胡萝卜。积木小镇里点小车可试开高、矮两辆车，空地会提供独立的示范桥。玩具每页至多 12 件，点箭头或左右划动翻页。动手玩过的放在末页，点小爪印直达，超过一屏可以继续翻组。月团团每天吃2根。复玩沿用每关次数限制与跨关每天8根总预算。朋友晚饭6根、生日会12根。衣服、首饰、鞋和围巾共${Object.keys(wardrobeItems).length}款。点星星衣架进搭配间，可以免费试整套、逐件混搭、撤回，左右划动让衣摆和围巾飘起来。回衣柜后，图册可跳转主题，默认只看没买的，点“我”换穿收藏。单件确认购买后永久收藏。花式泡泡棒2根。购买预留当天口粮，具体数值见ECONOMY.md。\n\n单文件和静态目录都是游客版，进度只在当前浏览器。登录、好友花房、账号同步、注册管理和家长观察室需要仓库根目录的完整 NAS 版。登录后点“大花房”上方的两只小兔去朋友家。点水壶浇本间，拖开好的花到篮子里摘走，点礼盒可从自己家挑花送出。首页点来访小画或礼盒，能看谁来浇过水、摘了什么，或把收到的花放进喜欢的空盆。不同网址不共享浏览器数据。\n\n浏览器若提示不支持内嵌语音，可将 npm run build 生成的 dist 目录放在固定的静态服务地址，使用独立 MP3。真 iPad 的声音与触摸仍需现场验收。\n`,
);
console.log(
  `Standalone HTML: ${Math.round(Buffer.byteLength(html) / 1024)} KiB`,
);
