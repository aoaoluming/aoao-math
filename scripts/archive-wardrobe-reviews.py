import json,shutil
from pathlib import Path
root=Path('D:/work/aoao-math');dest=root/'docs/review/wardrobe-20261211';base=Path('D:/work/aoao-math-review-runs/wardrobe-20261211')
labels={'20261211-110825-e8630b67eeed':('design-unverified',False,'PNG returned empty; visual claims withdrawn in next turn'), '20261211-111703-ed8696967d3f':('png-blocked',False,'All PNG reads empty; no visual assessment'), '20261211-111914-8e112767fdd1':('visual-round1',True,None),'20261211-112829-3de5508ec52e':('visual-round2',True,None),'20261211-113837-ccc95f83bc96':('visual-round3',True,None),'20261211-114125-83737a8f21c0':('visual-round4',True,None)}
rows=[]
for dirname,(label,valid,reason) in labels.items():
 p=base/dirname
 if not (p/'meta.json').exists():continue
 meta=json.loads((p/'meta.json').read_text('utf-8'));events=[json.loads(l) for l in (p/'stream.jsonl').read_text('utf-8').splitlines() if l.strip()]
 reads=[];models=[]
 for e in events:
  if e.get('type')=='result':models=list(e.get('modelUsage',{}))
  m=e.get('message')
  if isinstance(m,dict):
   for c in m.get('content',[]):
    if isinstance(c,dict) and c.get('type')=='tool_use' and c.get('name')=='Read':reads.append(c['input'].get('file_path'))
 meta.update(label=label,effective_visual_review=valid and meta['status']=='completed',invalid_reason=reason,reported_usage_models=models,read_materials=sorted(set(reads)),source=str(p),report=f'{label}.md')
 if (p/'report.md').exists():shutil.copyfile(p/'report.md',dest/f'{label}.md')
 rows.append(meta)
p=Path('D:/work/aoao-math-review-runs/wardrobe-20261211-technical/20261211-111730-23f38e399988');meta=json.loads((p/'meta.json').read_text('utf-8'));meta.update(label='technical-failed',effective_visual_review=False,source=str(p),failure='HTTP 402 upstream overage_limit_reached; is_error=true and exit 1; no valid report',upstream_error_model_label='claude-opus-5-jibao',report=None);rows.append(meta)
(dest/'runs.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8');print('Archived',len(rows),'runs; valid visual',sum(r['effective_visual_review'] for r in rows))
