import fs from "node:fs";
import { allAudioLines } from "../src/content.js";
fs.mkdirSync("assets/audio", { recursive: true });
fs.writeFileSync(
  "assets/audio/lines.json",
  JSON.stringify(allAudioLines(), null, 2),
);
