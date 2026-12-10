import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://localhost:4174');pg.locator('#welcome-start').tap();rows=[]
 def enter(level):
  pg.reload();pg.locator('#welcome-start').tap()
  for _ in range(12):
   if pg.locator(f'[data-level="{level}"]').count():break
   pg.locator('[data-adventure-page]').tap()
  pg.locator(f'[data-level="{level}"]').tap();pg.wait_for_timeout(150)
 for level in [1,2,3,7,18,23,25,35,41,42,58,62]:
  old=pg.evaluate('''async level=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level,step:0,settled:true,questions:a.adventureQuestionVariants(level)[0],adventure:a.newAdventure(level)};s.runs[r.id]=r;s.active=r.id;await st.write(s);return r}''',level)
  enter(level)
  def current():return pg.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();return s.runs[s.active]}")
  new=current();assert new['id']!=old['id'];assert new['questions'][0]['variant']!=old['questions'][0]['variant']
  enter(level);restored=current();assert restored['id']==new['id'] and restored['questions']==new['questions']
  rows.append({'level':level,'newVariant':new['questions'][0]['variant'],'previousVariant':old['questions'][0]['variant'],'sameRunPreserved':True,'promptsChanged':[q['prompt'] for q in old['questions']]!=[q['prompt'] for q in new['questions']]});print('PASS',level,flush=True)
 (out/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8');b.close()
