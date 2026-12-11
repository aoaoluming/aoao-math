import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(has_touch=True,is_mobile=True,accept_downloads=True,viewport={'width':1180,'height':820});pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 pg.evaluate('''async()=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;for(const level of [35,...Array.from({length:10},(_,i)=>64+i)])s.events.push({id:m.uid(),type:'attempt',at:new Date().toISOString(),run:'synthetic',level,question:level===35?{prompt:'旧35保留',answer:2,tag:'旧数据'}:a.adventureQuestions(level,[],()=>0)[0],answer:2,correct:false,attemptNumber:1,hintLevel:0,activeMs:1500,outcome:'继续尝试'});await st.write(s)}''');pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="parent-gate"]').tap();pg.locator('#gate-input').fill('家长');pg.locator('#gate-enter').tap();assert pg.locator('#filter option').count()==74
 for level in range(64,74):pg.locator('#filter').select_option(str(level));assert pg.locator('[data-note]').count()==1
 for kind in ['json','csv']:
  with pg.expect_download() as event:pg.locator(f'[data-act="export-{kind}"]').tap()
  file=out/f'learning.{kind}';event.value.save_as(file)
  if kind=='json':
   v=json.loads(file.read_text('utf-8-sig'));assert len(v['levelCatalog'])==73;assert next(x for x in v['levelCatalog'] if x['id']==35)['displayLevel']==36;assert all(any(x['id']==i and x['displayLevel']==i for x in v['levelCatalog']) for i in range(64,74))
  else:assert 'displayLevel' in file.read_text('utf-8-sig')
 (out/'results.json').write_text(json.dumps({'all73Options':True,'tenNewFilters':True,'legacy35Displays36':True,'jsonCatalogAndCsvDisplayLevel':True},indent=2),'utf-8');b.close();print('PASS parent ten new filters and stable-ID exports')
