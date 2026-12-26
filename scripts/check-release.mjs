import fs from "node:fs";
import vm from "node:vm";
const html = fs.readFileSync("release/index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (m) => m[1],
);
if (
  scripts.shift() !== "window.__AOAO_AUDIO__={};" ||
  html.includes('src="./src/app.js"') ||
  !scripts.at(-1)?.trim()
)
  throw Error("Release is not bundled");
new vm.Script(scripts.pop());
const manifest = JSON.parse(
  fs.readFileSync("assets/audio/manifest.json", "utf8"),
);
const missing = new Set(Object.keys(manifest));
for (const part of scripts) {
  new vm.Script(part);
  const data = part.match(
    /^Object\.assign\(window\.__AOAO_AUDIO__,(.*)\);$/,
  )?.[1];
  if (!data) throw Error("Invalid audio block");
  const clips = Object.entries(JSON.parse(data));
  if (clips.length > 8) throw Error("Oversized inline audio block");
  for (const [text, src] of clips) {
    if (!missing.delete(text))
      throw Error("Unexpected or duplicate audio: " + text);
    const bytes = fs.readFileSync("assets/audio/" + manifest[text]);
    if (
      bytes.length < 500 ||
      src !== "data:audio/mpeg;base64," + bytes.toString("base64")
    )
      throw Error("Invalid embedded audio: " + manifest[text]);
  }
}
if (missing.size) throw Error("Missing embedded audio: " + [...missing][0]);
console.log(
  "Standalone script syntax valid; bundled audio files:",
  Object.keys(manifest).length,
);

const web = "release/web";
const entry = fs.readFileSync(web + "/index.html", "utf8");
const chunks = [
  ...entry.matchAll(
    /(?:src|href)="\.(\/src\/packs\/[a-f0-9]{16}\/[\w-]+\.js)"/g,
  ),
];
if (
  chunks.length !== 2 ||
  entry.includes("data:audio") ||
  entry.includes("__AOAO_AUDIO__")
)
  throw Error("HTTP entry must load only the menu and its library");
for (const [, path] of chunks) fs.accessSync(web + path);
for (const path of [
  "style.css",
  "assets/audio/manifest.json",
  ...new Set(Object.values(manifest).map((f) => "assets/audio/" + f)),
]) {
  if (!fs.readFileSync(path).equals(fs.readFileSync(web + "/" + path)))
    throw Error("Static release mismatch " + path);
}
console.log("On-demand web entry and voice files verified");
