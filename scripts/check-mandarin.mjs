import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const manifest = read("assets/audio/manifest.json");
const lines = read("assets/audio/lines.json");
const hashes = read("scripts/mandarin-clips.json");
const digest = (data) => createHash("sha256").update(data).digest("hex");
const sample = "妈妈送你一朵月亮花！";
if (
  hashes[manifest[sample]] !==
  "1d2fe3410a2461db48ba5918f37612fd8956bee4b1e75c4a95a0a225badb8edc"
)
  throw Error("The approved Xiaoxiao reference changed");
if (
  new Set(lines).size !== lines.length ||
  Object.keys(manifest).length !== lines.length ||
  Object.keys(hashes).length !== lines.length
)
  throw Error("Mandarin catalogues disagree");
for (const text of lines) {
  const file = manifest[text];
  if (
    file !== digest(text).slice(0, 16) + ".mp3" ||
    hashes[file] !== digest(readFileSync("assets/audio/" + file))
  )
    throw Error("Check Mandarin clip with scripts/mandarin_audio.py: " + text);
}
