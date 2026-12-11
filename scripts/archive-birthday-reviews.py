import json,shutil
from pathlib import Path
base=Path('D:/work/aoao-math-review-runs');dest=Path('docs/review/birthday-20261211');rows=[]
for folder,role in [('birthday-20261211','Neon visual'),('birthday-20261211-technical','Claude technical')]:
 for i,p in enumerate(sorted((base/folder).iterdir())):
  if not (p/'meta.json').exists():continue
  m=json.loads((p/'meta.json').read_text('utf-8'));label=('design' if i==0 else f'visual-round{i}') if role=='Neon visual' else f'technical-{i+1}'
  es=[json.loads(l) for l in (p/'stream.jsonl').read_text('utf-8').splitlines() if l.strip()];reads=[];usage=[]
  for e in es:
   if e.get('type')=='result':usage=list(e.get('modelUsage',{}))
   msg=e.get('message')
   if isinstance(msg,dict):
    for c in msg.get('content',[]):
     if isinstance(c,dict) and c.get('type')=='tool_use' and c.get('name')=='Read':reads.append(c['input'].get('file_path'))
  effective=m['status']=='completed' and (p/'report.md').exists();m.update(role=role,label=label,effective_review=effective,reported_usage_models=usage,read_materials=sorted(set(reads)),source=str(p),report=f'{label}.md' if effective else None)
  if effective:shutil.copyfile(p/'report.md',dest/f'{label}.md')
  rows.append(m)
(dest/'runs.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8');print([(r['label'],r['status'],r['wall_seconds']) for r in rows])
