"""Freeze the reviewed build and create a picture-only folder for the experience review."""
import argparse
import hashlib
import json
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(__file__).resolve().parents[1]
review = root/'docs/review/expansion-20261212'
parser = argparse.ArgumentParser()
parser.add_argument('round')
args = parser.parse_args()
tag = args.round
source = root/f'docs/validation-courtyard/production{tag}'
pictures = review/f'boards/run{tag}'
tech = root/f'.tools/expansion-review/74-technical-r1/batch{tag}'
for folder in [pictures, tech]:
    folder.mkdir(parents=True, exist_ok=True)
files = [root/'src'/name for name in ('courtyard.js','courtyard-art.js','courtyard-play.js','courtyard-model.js',
                                      'app.js','store.js','model.js','direct-drag.js','economy.js')]
if int(tag)>=4: files += [root/'src/audio.js',root/'style.css']
files += [root/'scripts/test-courtyard.py',source/'results.json']
if int(tag)>=3:
    for folder in ['settle','safety','webkit']:
        path=root/f'docs/validation-courtyard/{folder}{tag}/results.json'
        name=f'{folder}.json'
        shutil.copy2(path,tech/name)
for level in range(74,81):
    frames = []
    objects = {}
    ns = "{http://www.w3.org/2000/svg}"
    ET.register_namespace("", ns[1:-1])
    phases=['free','math','retry','undo','placed','playing','done'] if int(tag)>=3 else ['free','math','retry','placed','playing','done']
    for index,phase in enumerate(phases):
        path = source/f'{level}-{phase}.svg'
        frame = path.read_text('utf8')
        # The exported SVG already contains nested figures. Keep each actual viewport intact.
        svg = ET.fromstring(frame)
        svg.set('y',str(index*820))
        for c in list(svg):
            if c.tag == ns+'svg' and c.get('viewBox') in ['0 0 180 230','0 0 260 290']:
                svg.remove(c)
        for parent in list(svg.iter()):
            for j, child in enumerate(list(parent)):
                raw=ET.tostring(child,encoding='unicode')
                if len(raw)<320 or child.tag!=ns+'svg' or child.get('id'):
                    continue
                if raw in objects:
                    parent.remove(child)
                    parent.insert(j,ET.Element(ns+'use',{'href':'#'+objects[raw]}))
                else:
                    objects[raw]=f"pic{len(objects)}"
                    child.set('id',objects[raw])
        frame=ET.tostring(svg,encoding='unicode')
        frames.append(frame)
    board = pictures/f'{level}.svg'
    board.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 {len(phases)*820}">\n'+'\n'.join(frames)+'\n</svg>', 'utf8')
    files.append(board)
hashes = {}
for path in files:
    shutil.copy2(path,tech/path.name)
    hashes[path.name]=hashlib.sha256(path.read_bytes()).hexdigest()
if int(tag)>=3:
    for name in ['settle.json','safety.json','webkit.json']:
        hashes[name]=hashlib.sha256((tech/name).read_bytes()).hexdigest()
(review/f'batch{tag}-sha256.json').write_text(json.dumps(hashes,indent=2),'utf8')
print('Frozen',len(hashes),'materials')
