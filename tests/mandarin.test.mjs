import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("recordings match the approved sample and clip inventory", async () => {
  await import("../scripts/check-mandarin.mjs");
});

test("one Xiaoxiao narrator, with no device voice substitution", () => {
  const generator = readFileSync("scripts/mandarin_audio.py", "utf8");
  for (const setting of [
    "VOICE = 'zh-CN-XiaoxiaoNeural'",
    "RATE = '-12%'",
    "PITCH = '+0Hz'",
    "VOLUME = '+0%'",
  ])
    assert.ok(generator.includes(setting), setting);
  assert.match(
    generator,
    /Communicate\(line, VOICE, rate=RATE, pitch=PITCH, volume=VOLUME,/,
  );
  for (const file of readdirSync("scripts").filter(
    (f) => f.endsWith(".py") && f !== "mandarin_audio.py",
  ))
    assert.doesNotMatch(
      readFileSync("scripts/" + file, "utf8"),
      /edge_tts|pyttsx3|SAPI\.SpVoice/,
      file,
    );
  assert.doesNotMatch(
    readFileSync("src/audio.js", "utf8"),
    /speechSynthesis|SpeechSynthesisUtterance/,
  );
});
