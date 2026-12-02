import sys, pathlib, asyncio, json, hashlib
root=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'.tools'))
import edge_tts
async def main():
    folder=root/'assets/audio'
    lines=json.loads((folder/'lines.json').read_text(encoding='utf-8'))
    manifest={}
    for i,line in enumerate(lines):
        name=hashlib.sha256(line.encode()).hexdigest()[:16]+'.mp3'
        output=folder/name
        if not output.exists() or output.stat().st_size<500:
            voice='zh-CN-YunxiNeural' if any(x in line for x in ['超级大份','纸箱巴士','我可没偷吃']) else 'zh-CN-XiaoxiaoNeural'
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(line,voice,rate='-12%').save(str(output))
                    break
                except Exception:
                    if attempt==2: raise
                    await asyncio.sleep(1)
        manifest[line]=name
        (folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
        print(f'Audio {i+1}/{len(lines)}',flush=True)
asyncio.run(main())
