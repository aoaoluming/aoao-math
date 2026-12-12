"""Prepare new Mandarin clips without replacing existing audio."""
import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / ".tools"))
import edge_tts


async def main():
    folder = root / "assets/audio"
    lines = json.loads((folder / "lines.json").read_text("utf8"))
    manifest = json.loads((folder / "manifest.json").read_text("utf8"))
    command = "import {courtyardAudio} from './src/courtyard-model.js';console.log(JSON.stringify(courtyardAudio()))"
    new = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", command], cwd=root, encoding="utf8"))
    for line in new:
        if line in manifest:
            continue
        name = hashlib.sha256(line.encode()).hexdigest()[:16] + ".mp3"
        destination = folder / name
        if not destination.exists():
            temp = destination.with_suffix(".part")
            await edge_tts.Communicate(line, "zh-CN-XiaoxiaoNeural", rate="-12%").save(str(temp))
            if temp.stat().st_size < 1000:
                raise ValueError("Empty Mandarin clip")
            temp.replace(destination)
        if line not in lines:
            lines.append(line)
        manifest[line] = name
    for key, data in [("lines", lines), ("manifest", manifest)]:
        (folder / (key + ".json")).write_text(json.dumps(data, ensure_ascii=False, indent=2), "utf8")
    print(len(new), "Mandarin prompts ready", len(manifest), "total")


asyncio.run(main())
