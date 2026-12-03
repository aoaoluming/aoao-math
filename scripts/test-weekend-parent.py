import json,csv,pathlib
from playwright.sync_api import sync_playwright
out=pathlib.Path('docs/validation-weekend/parent');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,accept_downloads=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 pg.evaluate('''async()=>{const st=await import('./src/store.js'),m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),wm=await import('./src/weekend-model.js');const s=await st.openStore();for(const level of [4,5,6,7,8]){const id='fixture-'+level;const qs=am.adventureQuestions(level);s.runs[id]={id,level,step:0,questions:qs,startedAt:new Date().toISOString(),adventure:am.newAdventure(level),settled:false};const q=qs[0],d=wm.weekendDraft(q);s.events.push({id:'fixture-event-'+level,type:'attempt',at:new Date().toISOString(),runId:id,level,question:q,answer:level===7?[q.answer,q.answer]:q.answer,correct:true,attemptNumber:1,hintLevel:0,activeMs:1234,draftSnapshot:d,outcome:'首次独立答对'});m.finish(s,s.runs[id]);}await st.write(s)}''')
 pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="parent-gate"]').tap();pg.locator('#gate-input').fill('家长');pg.locator('#gate-enter').tap();filter_levels=pg.evaluate("async()=> (await import('./src/content.js')).levels.length");assert pg.locator('#filter option').count()==filter_levels+1
 downloads={}
 for action in ['export-json','export-csv','backup']:
  with pg.expect_download() as dl:pg.locator(f'[data-act="{action}"]').tap()
  path=out/('fixture-'+action+('.csv' if action=='export-csv' else '.json'));dl.value.save_as(path);downloads[action]=path
 j=json.loads(downloads['export-json'].read_text(encoding='utf8'));assert len(j['events'])==5;assert all(e['question']['version']==1 and 'draftSnapshot' in e for e in j['events']);rows=list(csv.DictReader(downloads['export-csv'].read_text(encoding='utf-8-sig').splitlines()));assert len(rows)==5 and set(r['level'] for r in rows)==set('45678')
 backup=json.loads(downloads['backup'].read_text(encoding='utf8'));assert backup['balance']==21 and len(backup['completed'])==5;assert all(r['settled'] for r in backup['runs'].values())
 pg.locator('#import-file').set_input_files(str(downloads['backup']));pg.locator('#yes').wait_for();
 with pg.expect_download() as prior:pg.locator('#yes').tap()
 pg.locator('#yes').wait_for(state='detached');restored=pg.evaluate("async()=>await(await import('./src/store.js')).openStore()");assert restored['balance']==21 and len(restored['completed'])==5
 pg.screenshot(path=str(out/'parent-fixture.png'));(out/'results.json').write_text(json.dumps({'source':'isolated synthetic fixtures, not child data','jsonEvents':5,'csvRows':5,'backupBalance':21,'filterLevels':filter_levels,'backupImport':'passed with automatic previous-save download'},indent=2),encoding='utf8');print('PASS parent JSON, CSV, backup and level filter');b.close()
