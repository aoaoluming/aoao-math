"""Render only missing prompts with installed Mandarin SAPI and local MP3.
Windows prerequisites: pywin32, numpy, lameenc (also searched in .tools/moon-encoder).
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import wave
from xml.sax.saxutils import escape

import numpy as np
from win32com.client import Dispatch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / ".tools/moon-encoder"))
import lameenc

AUDIO = ROOT / "assets/audio"
CACHE = ROOT / "test-results/moon-fair/voice"
CACHE.mkdir(parents=True, exist_ok=True)


def prompts():
    source = """import {pages,lines} from './src/moon-fair/lines.js';
    console.log(JSON.stringify([...Object.values(pages),...Object.values(lines).flat()]))"""
    if "--wardrobe" in sys.argv:
        source = """import {fittingLines} from './src/starlight/lines.js';
        console.log(JSON.stringify(Object.values(fittingLines)))"""
    if "--parade" in sys.argv:
        source = """import {paradeLines, instructions, shortRules} from './src/parade-model.js';
        console.log(JSON.stringify([paradeLines, instructions, shortRules].flatMap(group=>Object.values(group))))"""
    if "--nursery" in sys.argv:
        source = """import {words,nameOf,flavors} from './src/nursery-lines.js';
        const actions = [words.gather, words.full];
        const sentences = actions.flatMap(line=>line.match(/[^。！？]+[。！？]?/gu));
        console.log(JSON.stringify([...Object.values(words),...Object.values(nameOf),...sentences,...flavors]))"""
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", source], encoding="utf8", cwd=ROOT))


def name(line):
    return hashlib.sha256(line.encode()).hexdigest()[:16] + ".mp3"


def build_clip(line, speaker):
    temp = CACHE / name(line)
    wav = temp.with_suffix(".wav")
    stream = Dispatch("SAPI.SpFileStream")
    stream.Format.Type = 22  # 22.05 kHz, mono, 16-bit PCM
    stream.Open(str(wav), 3)
    try:
        speaker.AudioOutputStream = stream
        speaker.Speak(f'<pitch absmiddle="1">{escape(line)}</pitch>', 8)
    finally:
        stream.Close()
    with wave.open(str(wav), "rb") as source:
        rate = source.getframerate()
        assert source.getnchannels() == 1 and source.getsampwidth() == 2
        samples = np.frombuffer(source.readframes(source.getnframes()), dtype="<i2").astype(float)
    nonzero = np.flatnonzero(abs(samples) > 90)
    if nonzero.size == 0:
        raise ValueError("Empty clip")
    samples = samples[max(0, nonzero[0] - rate // 18):nonzero[-1]+rate//7]
    rms = np.sqrt(np.mean(samples**2))
    samples *= min(28400 / abs(samples).max(), 3350 / rms)
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    encoded = encoder.encode(samples.astype("<i2").tobytes()) + encoder.flush()
    if len(encoded) < 1400:
        raise ValueError("Short clip")
    temp.write_bytes(encoded)


def main():
    all_lines = json.loads((AUDIO / "lines.json").read_text("utf8"))
    manifest = json.loads((AUDIO / "manifest.json").read_text("utf8"))
    wanted = list(dict.fromkeys(prompts()))
    missing = [line for line in wanted if line not in manifest]
    if not missing:
        print("All clips present")
        return
    speaker = Dispatch("SAPI.SpVoice")
    speaker.Voice = next(v for v in speaker.GetVoices() if "Huihui" in v.GetDescription())
    speaker.Rate = -1
    print(speaker.Voice.GetDescription(), flush=True)
    for i, line in enumerate(missing):
        build_clip(line, speaker)
        if i % 10 == 0:
            print(f"{i+1}/{len(missing)} {name(line)}", flush=True)
    # Only publish a complete batch.
    for line in missing:
        file = name(line)
        (AUDIO / file).write_bytes((CACHE / file).read_bytes())
        if line not in all_lines:
            all_lines.append(line)
        manifest[line] = file
    for key, values in (("lines", all_lines), ("manifest", manifest)):
        (AUDIO / f"{key}.json").write_text(
            json.dumps(values, indent=2, ensure_ascii=False), encoding="utf8", newline="\n")
    print(f"{len(wanted)} voice cues, {len(manifest)} total")


if __name__ == "__main__":
    main()
