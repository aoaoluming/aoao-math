import fs from "node:fs";
import { allAudioLines } from "../src/content.js";
fs.mkdirSync("assets/audio", { recursive: true });
fs.writeFileSync(
  "assets/audio/lines.json",
  JSON.stringify(
    [
      ...new Set([
        ...allAudioLines(),
        ...(fs.existsSync("assets/audio/lines.json")
          ? JSON.parse(fs.readFileSync("assets/audio/lines.json", "utf8"))
          : []),
      ]),
    ],
    null,
    2,
  ),
);
