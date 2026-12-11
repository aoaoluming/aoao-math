import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch();c=b.new_context(has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();rows=[];errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  pg.set_viewport_size({'width':w,'height':h})
  for level in (list(map(int,sys.argv[3].split(','))) if len(sys.argv)>3 else range(64,74)):
   for phase in ['free','math']:
    pg.evaluate('''async ([level,phase])=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level,step:0,questions:a.adventureQuestions(level,[],()=>.8),startedAt:new Date().toISOString(),settled:false,adventure:a.newAdventure(level)};r.adventure.family.phase=phase;s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',[level,phase]);pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for()
    metrics=pg.evaluate('''()=>{const es=[...document.querySelectorAll('.family-games header button,[data-family-stock],[data-family-snack],[data-family-confirm],[data-family-role]:not([data-family-role="count"])')];const rs=es.map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,x:r.x,y:r.y}});return {min:Math.min(...rs.map(r=>Math.min(r.w,r.h))),overflow:document.documentElement.scrollWidth>innerWidth+1,select:getComputedStyle(document.querySelector('.family-board')).getPropertyValue('-webkit-user-select')||getComputedStyle(document.querySelector('.family-board')).getPropertyValue('user-select'),targets:rs}}''');assert not metrics['overflow'],(w,h,level,phase,metrics);assert metrics['min']>=43.5,(w,h,level,phase,metrics);assert metrics['select']=='none',metrics
    # Actual touch to a native object; on WebKit use native touchscreen (no CDP).
    target=pg.locator('[data-family-stock]' if phase=='math' and level!=67 else '[data-family-snack]' if phase=='math' else '[data-family-role]:not([data-family-role="count"])').first
    r=pg.evaluate('''sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}''','[data-family-stock]' if phase=='math' and level!=67 else '[data-family-snack]' if phase=='math' else '[data-family-role]:not([data-family-role="count"])');pg.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2);pg.wait_for_timeout(40)
    if w==1024 and h==650:pg.screenshot(path=out/f'{engine}-{level}-{phase}.png')
    rows.append({'w':w,'h':h,'level':level,'phase':phase,'min':metrics['min'],'nativeTouch':True})
 assert not errors,errors;(out/f'{engine}-results.json').write_text(json.dumps({'cases':rows,'errors':errors,'audio':'WebKit Windows has no WebAudio; no listening approval'},indent=2),'utf-8');print('PASS',engine,len(rows));b.close()
