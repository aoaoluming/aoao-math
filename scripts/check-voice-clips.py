"""Decode every local prompt offline. No device playback or game profile required."""
import argparse
import base64
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("out", type=Path, nargs="?", default=Path("test-results/voice"))
parser.add_argument("--staged",type=Path,help="Check the MP3s in a separate render directory before applying them")
args = parser.parse_args()
assets = Path(__file__).resolve().parents[1] / "assets" / "audio"
lines = json.loads((assets / "lines.json").read_text(encoding="utf8"))
manifest = json.loads((assets / "manifest.json").read_text(encoding="utf8"))
missing = set(lines) - manifest.keys()
assert not missing, missing
files = sorted(set(manifest.values()))
if args.staged:
    assets=args.staged
    files=sorted(p.name for p in assets.glob("*.mp3"))
    assert files, "No staged audio"
    lines=manifest=files
rows = []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    # An empty page, no network, no Audio element or connection to speakers.
    page = browser.new_page()
    page.evaluate("window.decoder = new OfflineAudioContext(1, 1, 48000); true")
    for offset in range(0, len(files), 16):
        batch = {name: base64.b64encode((assets / name).read_bytes()).decode("ascii")
                 for name in files[offset:offset + 16]}
        rows += page.evaluate("""async files => {
          const result = [];
          for (const [file, raw] of Object.entries(files)) {
            const bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
            const b = await decoder.decodeAudioData(bytes.buffer);
            let peak = 0, sum = 0, over = 0, streak = 0, longest = 0;
            for (let c = 0; c < b.numberOfChannels; c++) {
              streak = 0;
              const data = b.getChannelData(c);
              for (let i = 0; i < data.length; i++) {
                const y = Math.abs(data[i]);
                if (!Number.isFinite(y)) throw Error("Invalid sample in " + file);
                peak = Math.max(peak, y);
                sum += y * y;
                if (y >= 1) {
                  over++;
                  longest = Math.max(longest, ++streak);
                } else streak = 0;
              }
            }
            const rms = Math.sqrt(sum / (b.length * b.numberOfChannels));
            result.push({file, seconds: +b.duration.toFixed(3),
              peak: +peak.toFixed(5), rms: +rms.toFixed(5), over, longest});
          }
          return result;
        }""", batch)
    browser.close()
assert len(files) == len(rows)
assert all(row["rms"] > 0.001 and row["seconds"] > 0.1 for row in rows)
# MP3 decoding and resampling can overshoot 1.0. Report it separately from
# invalid samples or silence. A single peak cannot diagnose audible distortion.
summary = {
    "lines": len(lines),
    "manifest": len(manifest),
    "decoded": len(rows),
    "sampleRate": 48000,
    "peak": max(row["peak"] for row in rows),
    "filesReachingFullScale": sum(row["over"] > 0 for row in rows),
    "longestRunAtFullScale": max(row["longest"] for row in rows),
}
args.out.mkdir(parents=True, exist_ok=True)
(args.out / "clips.json").write_text(json.dumps(dict(summary=summary, rows=rows),
                                               indent=2), encoding="utf8")
print(summary)
