"""Archive review reports and read-material inventory, never raw private logs."""
import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1];out=root/'docs/review/story-math-2026-12-09';runs=pathlib.Path('D:/work/aoao-math-review-runs')
mapping={
 '20261209-115306-21cdf63ba3fd':'neon-design',
 '20261209-120433-f39adcee904a':'neon-round1',
 '20261209-120433-dc49aeb15bdf':'claude-round1',
 '20261209-121239-8edfa849ba36':'claude-round2',
 '20261209-121434-b967b1c52129':'neon-round2',
 '20261209-122037-96f733105848':'claude-round3',
 '20261209-122422-52ceb4888222':'neon-round3',
}
records=[]
for directory,label in mapping.items():
 folder=runs/directory;meta=folder/'meta.json'
 if not meta.exists():continue
 m=json.loads(meta.read_text(encoding='utf8'));r={k:m.get(k) for k in ['status','session_id','requested_model','init_model','effort','wall_seconds','input_sha256']};r.update(label=label,raw_run=str(folder));materials=[]
 for line in (folder/'stream.jsonl').read_text(encoding='utf8').splitlines():
  try:event=json.loads(line)
  except ValueError:continue
  if event.get('type')=='assistant':
   for block in event.get('message',{}).get('content',[]):
    if block.get('type')=='tool_use' and block.get('name')=='Read':
     name=block.get('input',{}).get('file_path')
     if name and name not in materials:materials.append(name)
 r['materials']=materials;report=folder/'report.md'
 if report.exists():
  target=out/(label+'-report.md');target.write_text(report.read_text(encoding='utf8'),encoding='utf8');r['report']=target.name
 records.append(r)
(out/'runs.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8');print('Archived',len(records),'review runs')
