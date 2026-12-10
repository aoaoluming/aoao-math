import json,sys,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
if engine=='webkit':os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(Path('.tools/pw-browsers').resolve())
with sync_playwright() as p:
 b=getattr(p,engine).launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();cdp=c.new_cdp_session(pg) if engine=='chromium' else None;pg.goto('http://localhost:4174');pg.locator('#welcome-start').tap()
 cases=pg.evaluate('''async()=>{const m=await import('./src/adventure-model.js');return [2,3].flatMap(level=>m.adventureQuestionVariants(level).flatMap(qs=>qs.flatMap((q,index)=>q.answer===4?[{level,variant:q.variant,index}]:[])))}''');results=[]
 for case in cases:
  for drift in ([0,12] if cdp else [0]):
   pg.evaluate('''async x=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const questions=a.adventureQuestionVariants(x.level)[x.variant];const r={id:m.uid(),level:x.level,questions,step:0,settled:false,adventure:a.newAdventure(x.level)};r.adventure.beat=x.level===3?3:x.index===0?3:6;r.adventure.tasks[questions[x.index].id]={...a.taskDraft(questions[x.index]),value:3};s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',case)
   pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{case["level"]}"]').tap();pg.locator('[data-world="confirm"]').tap();pg.wait_for_timeout(100);el=pg.locator('[data-number="4"]');r=el.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
   if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
   if drift:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+drift,'y':y+3,'id':1}]})
   if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:el.tap()
   pg.wait_for_timeout(100);pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{case["level"]}"]').tap();pg.locator('[data-world="confirm"]').tap();pg.wait_for_timeout(150)
   s=pg.evaluate("async()=>await(await import('./src/store.js')).openStore()");e=[e for e in s['events'] if e['type']=='attempt'][-1];assert e['answer']==4 and e['correct'],(case,drift,e);results.append({**case,'drift':drift,'answer':e['answer'],'correct':e['correct']});print(results[-1],flush=True)
 (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8');b.close()
