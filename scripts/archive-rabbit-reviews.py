"""Archive public review reports and minimal metadata, excluding raw/private logs."""
import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'docs/review/rabbit-2026-12-09'
runs=pathlib.Path('D:/work/aoao-math-review-runs')
mapping={
 '20261209-104307-8dfe21539329':('neon-network-failed',False),
 '20261209-104317-16d4c40e6153':('claude-network-failed',False),
 '20261209-104517-d8c274c2bf56':('neon-design',True),
 '20261209-104532-9290e0deff86':('claude-design',True),
 '20261209-105429-90ba63a0088e':('neon-png-unreadable',False),
 '20261209-105430-983c88005cfe':('claude-review-timeout',False),
 '20261209-105759-f1a980caef66':('neon-round1',True),
 '20261209-110348-a34266eba50e':('neon-round2',True),
 '20261209-110843-d85668b7f322':('neon-round3',True),
 '20261209-110954-5d9be5843861':('claude-focused',True),
 '20261209-111342-b3b89edd8075':('neon-next-ten',True),
 '20261209-111707-ab9b72d249da':('neon-next-ten-followup',True),
}
records=[]
for directory,(label,usable) in mapping.items():
 folder=runs/directory;meta=folder/'meta.json'
 if not meta.exists():continue
 m=json.loads(meta.read_text(encoding='utf8'))
 record={k:m.get(k) for k in ['status','session_id','requested_model','init_model','effort','wall_seconds','input_sha256']}
 record.update(label=label,usable_review=usable and m['status']=='completed',raw_run=str(folder))
 report=folder/'report.md'
 if report.exists():
  target=out/(label+'-report.md');target.write_text(report.read_text(encoding='utf8'),encoding='utf8');record['report']=target.name
 records.append(record)
(out/'runs.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8')
print(f'Archived {len(records)} runs')
