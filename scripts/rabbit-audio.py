"""Add local Mandarin lines without removing any existing recording mapping."""
import asyncio, hashlib, json, pathlib, re, sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.tools'))
import edge_tts
async def main():
 folder=ROOT/'assets/audio'
 lines=json.loads((folder/'lines.json').read_text(encoding='utf8'))
 manifest=json.loads((folder/'manifest.json').read_text(encoding='utf8'))
 source=(ROOT/'src/party-play.js').read_text(encoding='utf8')
 block=source.split('export const PARTY_LINES = {',1)[1].split('};',1)[0]
 new=re.findall(r': "([^"]+)"',block)
 new+=re.findall(r'export const BUBBLE_LINE =\s*"([^"]+)"',(ROOT/'src/pet-bubbles.js').read_text(encoding='utf8'))
 for line in new:
  if line not in lines:lines.append(line)
  name=hashlib.sha256(line.encode()).hexdigest()[:16]+'.mp3';path=folder/name
  if not path.exists() or path.stat().st_size<500:
   await edge_tts.Communicate(line,'zh-CN-XiaoxiaoNeural',rate='-12%').save(str(path))
  manifest[line]=name
 (folder/'lines.json').write_text(json.dumps(lines,ensure_ascii=False,indent=2),encoding='utf8')
 (folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
 print(f'Local Mandarin ready: {len(new)} lines')
asyncio.run(main())
