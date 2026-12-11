import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch();c=b.new_context(has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();rows=[];errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  pg.set_viewport_size({'width':w,'height':h})
  for phase,index in [('question',0),('question',1),('loaded',0),('steal',0),('hit',0),('won',0),('lost',0)]:
   pg.evaluate("""async ([phase,index])=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),gm=await import('./src/garden-challenge-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level:63,step:index,questions:gm.gardenVariants()[1],startedAt:new Date().toISOString(),settled:['won','lost'].includes(phase),adventure:am.newAdventure(63)};Object.assign(r.adventure.garden,{phase,index,lives:phase==='lost'?0:3,hits:phase==='won'?6:2});if(phase==='won')r.reward=4;s.runs[r.id]=r;s.active=r.id;await st.write(s)}""",[phase,index]);pg.reload();pg.locator('#welcome-start').tap()
   while not pg.locator('[data-level="63"]').count():pg.locator('[data-adventure-page]').tap()
   pg.locator('[data-level="63"]').tap();pg.locator('.garden-board, .garden-ending').wait_for();pg.wait_for_timeout(70)
   metrics=pg.evaluate("""()=>{const a=[...document.querySelectorAll('.garden-challenge header button,.garden-ending button,[data-garden-answer]')].map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height}});return {overflow:document.documentElement.scrollWidth>innerWidth+1,targets:a,min:Math.min(...a.map(r=>Math.min(r.w,r.h))),select:getComputedStyle(document.querySelector('.garden-board,.garden-ending')).getPropertyValue('-webkit-user-select')||getComputedStyle(document.querySelector('.garden-board,.garden-ending')).getPropertyValue('user-select')}}""")
   assert not metrics['overflow'] and metrics['min']>=44,(w,h,phase,metrics);assert metrics['select']=='none',metrics
   pg.screenshot(path=out/f'{engine}-{w}-{h}-{phase}-{index}.png');rows.append({'w':w,'h':h,'phase':phase,'index':index,'minTarget':metrics['min']})
 assert not errors,errors;(out/f'{engine}-results.json').write_text(json.dumps({'engine':engine,'cases':rows,'errors':errors,'audio':'Windows WebKit does not provide Web Audio; not an audio approval'},indent=2),'utf-8');b.close();print('PASS',engine,len(rows),'garden layouts and touch targets')
