import fs from "node:fs";
import { levels } from "../src/content.js";
import { build } from "esbuild";
const manifest = JSON.parse(
  fs.readFileSync("assets/audio/manifest.json", "utf8"),
);
const audio = Object.fromEntries(
  Object.entries(manifest).map(([text, file]) => [
    text,
    "data:audio/mpeg;base64," +
      fs.readFileSync("assets/audio/" + file).toString("base64"),
  ]),
);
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
    "<style>" + fs.readFileSync("style.css", "utf8") + "</style>",
  )
  .replace(
    /<script\s+type="module"\s+src="\.\/src\/app.js"\s*>\s*<\/script>/,
    `<script>window.__AOAO_AUDIO__=${JSON.stringify(audio)};\n${result.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>`,
  );
fs.writeFileSync("release/index.html", html);
fs.writeFileSync(
  "release/Dockerfile",
  "FROM nginx:alpine\nCOPY index.html /usr/share/nginx/html/index.html\n",
);
fs.writeFileSync(
  "release/compose.yaml",
  'services:\n  aoao-math:\n    build: .\n    ports:\n      - "0.0.0.0:8088:80"\n    restart: unless-stopped\n',
);
fs.copyFileSync("docs/economy.md", "release/ECONOMY.md");
fs.writeFileSync(
  "release/README.md",
  `# 月团团 · 数学小冒险\n\n可直接部署的家庭自用 iPad 横屏数学游戏。\n\n- index.html：完整游戏，包含程序、平涂矢量角色和本地普通话音频，无外部资源依赖。\n- source.zip：可编辑的模块化源码、测试、音频制作脚本与部署配置。\n- ECONOMY.md：胡萝卜产出与消耗的数值方案。\n\n## 部署\n\n运行 \`docker compose up -d --build\`，访问 NAS 的8088端口，也可将 index.html 放到现有静态网页服务。建议固定 HTTPS 入口。\n\n## 玩法\n\n${levels.length}个情境数学关卡，含实物拼装、手控驾驶与触摸料理；月团团每天吃2根。复玩沿用每关次数限制与跨关每天8根总预算；朋友晚饭6根、生日会12根。衣服、首饰、鞋各220款，首饰含40顶帽子。图册可跳转主题，默认只看没买的，点“我”换穿收藏。免费试穿、单件购买、永久收藏；花式泡泡棒2根。购买预留当天口粮，具体数值见ECONOMY.md。\n\n家长入口输入“家长”，可查看答题记录，导出JSON、CSV和完整备份。数据只在当前浏览器，换浏览器、地址或清空网站数据不会自动同步，请定期备份。\n\n这是持续迭代中的互动原型；iPad实机音频与触摸仍需现场验收。\n`,
);
console.log(
  `Standalone HTML: ${Math.round(Buffer.byteLength(html) / 1024)} KiB`,
);
