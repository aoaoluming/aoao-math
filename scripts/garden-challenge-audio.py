import asyncio,hashlib,json,pathlib,subprocess,sys
root=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(root/'.tools'));import edge_tts
async def main():
 folder=root/'assets/audio';lines=json.loads((folder/'lines.json').read_text('utf-8'));manifest=json.loads((folder/'manifest.json').read_text('utf-8'));new=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {gardenAudioLines} from './src/garden-challenge-model.js';console.log(JSON.stringify(gardenAudioLines()));"],cwd=root,encoding='utf-8'))
 for line in new:
  if line not in lines:lines.append(line)
  name=hashlib.sha256(line.encode()).hexdigest()[:16]+'.mp3';dest=folder/name
  if not dest.exists():await edge_tts.Communicate(line,'zh-CN-XiaoxiaoNeural',rate='-12%').save(str(dest))
  manifest[line]=name
 (folder/'lines.json').write_text(json.dumps(lines,ensure_ascii=False,indent=2),'utf-8');(folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),'utf-8');print('Local garden Mandarin ready',len(new),len(manifest))
asyncio.run(main())
