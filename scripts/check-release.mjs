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
