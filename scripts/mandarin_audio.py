"""Restore Mandarin assets and add new lines in the original read-aloud voice.

Render to a local staging folder first. Publish verified clips with --apply.
The ordinary launch and builds never use the speech service.
"""
import argparse
import asyncio
from collections import Counter
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets/audio'
STAGE = ROOT / 'test-results/xiaoxiao'
sys.path.insert(0, str(ROOT / '.tools'))
VOICE = 'zh-CN-XiaoxiaoNeural'
RATE = '-12%'
# The original clips (including the existing character dialogue) are
# 24 kHz, 48 kbps mono. The two later production batches used different
# encoders. Restrict the repair to those exact encodings in this catalogue.
BATCHES = {bytes.fromhex('fff380c4'): 'huihui', bytes.fromhex('fffb64c4'): 'sound'}
ORIGINAL = bytes.fromhex('fff364c4')


def filename(text):
    return hashlib.sha256(text.encode('utf8')).hexdigest()[:16] + '.mp3'


def header(path):
    with path.open('rb') as f:
        return f.read(4)


def complete(path):
    if not path.is_file() or path.stat().st_size < 1600:
        return False
    data = path.read_bytes()
    # Every 24 kHz Layer III frame is 576 samples (144 bytes at 48 kbps).
    return (len(data) % 144 == 0 and all(data[i:i+4] == ORIGINAL
                                         for i in range(0, len(data), 144)))


def read_manifest():
    return json.loads((ASSETS / 'manifest.json').read_text('utf8'))


def off_voice(manifest):
    missing = []
    for line, name in manifest.items():
        if filename(line) != name:
            raise ValueError('Unexpected file mapping ' + name)
        signature = header(ASSETS / name)
        if signature in BATCHES:
            missing.append(line)
        elif signature != ORIGINAL:
            raise ValueError('Unrecognized source. Inspect before replacing ' + name)
    return missing


async def prepare(lines, workers=3):
    import edge_tts
    STAGE.mkdir(parents=True, exist_ok=True)
    todo = iter(lines)
    count = 0
    failures = []
    async def work():
        nonlocal count
        for line in todo:
            dst = STAGE / filename(line)
            temp = dst.with_suffix('.part')
            if not complete(dst):
                for attempt in range(4):
                    try:
                        speaker = edge_tts.Communicate(line, VOICE, rate=RATE,
                                                       connect_timeout=15, receive_timeout=25)
                        await asyncio.wait_for(speaker.save(str(temp)), timeout=52)
                        if not complete(temp):
                            raise ValueError('incomplete audio')
                        temp.replace(dst)
                        break
                    except Exception as exc:
                        print('Retry', dst.name, type(exc).__name__, flush=True)
                        if attempt == 3:
                            failures.append(dst.name)
                            break
                        await asyncio.sleep(3 * 2**attempt)
                await asyncio.sleep(.25)
            if complete(dst):
                count += 1
                if count % 20 == 0 or count == len(lines):
                    print(f'{count}/{len(lines)} staged',flush=True)
    await asyncio.gather(*(work() for _ in range(workers)))
    if failures:
        raise RuntimeError('Missing clips: ' + ', '.join(failures))


def apply(lines, manifest):
    from shutil import copyfile
    catalog = json.loads((ASSETS/'lines.json').read_text('utf8'))
    for line in lines:
        name = filename(line)
        if not complete(STAGE/name):
            raise ValueError('Validate this clip before applying ' + name)
        if name in manifest.values() and line not in manifest:
            raise ValueError('Duplicate path ' + name)
    for line in lines:
        name = filename(line)
        temp = STAGE / (name+'.publish')
        copyfile(STAGE / name, temp)
        temp.replace(ASSETS / name)
        if line not in catalog:
            catalog.append(line)
        manifest[line] = name
    for name,data in [('lines',catalog),('manifest',manifest)]:
        (ASSETS/(name+'.json')).write_text(
            json.dumps(data,indent=2,ensure_ascii=False),encoding='utf8',newline='\n')


def add_missing(prompts):
    """Shared path for room and gesture authors; never replace old recordings."""
    manifest = read_manifest()
    lines = list(dict.fromkeys(t for t in prompts if t not in manifest))
    if lines:
        asyncio.run(prepare(lines))
        apply(lines,manifest)
    print(f"{len(lines)} added with {VOICE} at {RATE}, {len(manifest)} total")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--extra',type=Path,help='JSON array of new public game lines')
    parser.add_argument('--extra-only',action='store_true')
    parser.add_argument('--apply',action='store_true')
    parser.add_argument('--workers',type=int,choices=[1,2,3],default=3)
    args = parser.parse_args()
    manifest = read_manifest()
    lines = [] if args.extra_only else off_voice(manifest)
    print('Replacement sources:',dict(Counter(BATCHES[header(ASSETS/manifest[line])] for line in lines)),flush=True)
    if args.extra:
        extra=json.loads(args.extra.read_text('utf-8-sig'))
        if not isinstance(extra,list) or not all(isinstance(v,str) and v.strip() for v in extra):
            raise ValueError('Expected an array of nonempty speech strings')
        lines.extend(v for v in extra if v not in manifest)
    lines=list(dict.fromkeys(lines))
    print('Total',len(lines),VOICE,RATE,flush=True)
    if not lines:
        return
    if args.apply:
        apply(lines,manifest)
    else:
        asyncio.run(prepare(lines,args.workers))


if __name__ == '__main__':
    main()
