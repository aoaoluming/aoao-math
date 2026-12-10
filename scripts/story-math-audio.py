"""Generate this release's finite local Mandarin lines; preserve old manifest."""
import asyncio,hashlib,json,pathlib,subprocess,sys
ROOT=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'.tools'))
import edge_tts
async def main():
 folder=ROOT/'assets/audio';manifest=json.loads((folder/'manifest.json').read_text(encoding='utf8'));lines=json.loads((folder/'lines.json').read_text(encoding='utf8'));new=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {allStoryMathLines} from "./src/story-math-model.js"; console.log(JSON.stringify(allStoryMathLines()))'],cwd=ROOT,encoding='utf8'));sem=asyncio.Semaphore(4)
 async def make(line):
  name=hashlib.sha256(line.encode()).hexdigest()[:16]+'.mp3';path=folder/name
  async with sem:
   if not path.exists() or path.stat().st_size<500:
    for retry in range(3):
     try:await edge_tts.Communicate(line,'zh-CN-XiaoxiaoNeural',rate='-12%').save(str(path));break
     except Exception:
      if retry==2:raise
      await asyncio.sleep(1)
  manifest[line]=name
  if line not in lines:lines.append(line)
 await asyncio.gather(*(make(line) for line in new))
 (folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8');(folder/'lines.json').write_text(json.dumps(lines,ensure_ascii=False,indent=2),encoding='utf8');print(f'PASS local Mandarin {len(new)} lines')
asyncio.run(main())
