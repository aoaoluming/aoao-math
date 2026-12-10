"""Four iPad landscape sizes, isolated state, WebKit tap/layout only."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
if engine=='webkit':os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(Path('.tools/pw-browsers').resolve())
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('docs/review/story-math-2026-12-09/layout')/engine;out.mkdir(parents=True,exist_ok=True);checks=[]
levels=[int(n) for n in sys.argv[3:]] or range(33,43)
with sync_playwright() as pw:
 b=getattr(pw,engine).launch()
 for width,height in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  c=b.new_context(viewport={'width':width,'height':height},has_touch=True,is_mobile=True);p=c.new_page();p.set_default_timeout(7000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto('http://127.0.0.1:4174');p.locator('#welcome-start').tap()
  for level in levels:
   for phase in (['choose','math','action'] if level==42 else ['free','math','action']):
    p.evaluate('''async ({level,phase})=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),sm=await import('./src/story-math-model.js'),st=await import('./src/store.js');await st.openStore();let s=m.initial();s.muted=true;const r={id:m.uid(),level,step:0,questions:am.adventureQuestions(level,[],()=>.4),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};r.adventure.storyMath={version:1,episode:0,phase,math:{0:sm.storyMathDraft(r.questions[0])},actions:{},routes:[]};s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',{'level':level,'phase':phase})
    p.reload();p.locator('#welcome-start').tap();p.locator(f'[data-level="{level}"]').tap();p.locator('.story-math-shell').wait_for()
    boxes=p.locator('.story-math-shell button').evaluate_all('(es)=>es.filter(e=>e.getBoundingClientRect().width).map(e=>{let r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,label:e.getAttribute("aria-label")}})')
    bad=[r for r in boxes if r['x']<0 or r['y']<0 or r['x']+r['w']>width+1 or r['y']+r['h']>height+1];assert not bad,(engine,width,height,level,phase,bad)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1'),(width,height,level,phase)
    p.locator('[data-story-repeat]').tap()
    if phase!='choose':
     assert p.locator('.story-math-board').evaluate("e=>{const ev=new Event('selectstart',{bubbles:true,cancelable:true});e.dispatchEvent(ev);return ev.defaultPrevented}")
    if width==1024 and height==650 and (phase=='math' or level in [39,40,41,42]):p.screenshot(path=out/f'{level}-{phase}.png')
    checks.append({'viewport':[width,height],'level':level,'phase':phase,'buttonsInside':True,'noOverflow':True})
  assert not errors,errors;c.close()
 b.close()
(out/'results.json').write_text(json.dumps({'engine':engine,'checks':checks,'note':'Touch taps/layout. Moving gestures validated by isolated Chromium CDP; real iPad sound and grip pending.'},ensure_ascii=False,indent=2),encoding='utf8');print('PASS',engine,len(checks),'landscape scenes')
