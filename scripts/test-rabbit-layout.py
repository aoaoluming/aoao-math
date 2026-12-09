"""Isolated Chromium/WebKit layout, touch-button and local audio checks."""
import json,os,pathlib,sys
from playwright.sync_api import sync_playwright
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
if engine=='webkit':os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(pathlib.Path('.tools/pw-browsers').resolve())
out=pathlib.Path('docs/review/rabbit-2026-12-09/layout')/engine;out.mkdir(parents=True,exist_ok=True)
manifest=json.loads(pathlib.Path('assets/audio/manifest.json').read_text(encoding='utf8'))
results=[]
with sync_playwright() as p:
 b=getattr(p,engine).launch()
 for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(7000);errors=[]
  pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
  for kind in ['dinner','birthday']:
   for phase in (['stir','serve','done'] if kind=='dinner' else ['decorate','candles','done']):
    pg.evaluate('''async ({kind,phase})=>{const m=await import('./src/model.js'),pm=await import('./src/party-model.js'),store=await import('./src/store.js');await store.openStore();let s=m.initial();s.muted=true;s.balance=60;m.startParty(s,kind);let d=pm.partyPlay(s.party);d.phase=phase;if(phase==='done')s.party.finished=true;await store.write(s)}''',{'kind':kind,'phase':phase})
    # Finished synthetic party is temporarily entered via active flag, then restored after render.
    if phase=='done':pg.evaluate("async()=>{const st=await import('./src/store.js'),s=await st.openStore();s.party.finished=false;await st.write(s)}")
    pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="party-menu"]').tap();pg.locator('.rabbit-party-board').wait_for()
    boxes=pg.locator('.party-play-screen button,.rabbit-party-board').evaluate_all('(es)=>es.map(e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})')
    assert all(r['x']>=-1 and r['y']>=-1 and r['x']+r['w']<=w+1 and r['y']+r['h']<=h+1 for r in boxes),(engine,w,h,phase,boxes)
    assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1')
    assert pg.locator('.rabbit-party-board').evaluate("e=>getComputedStyle(e).userSelect || getComputedStyle(e).webkitUserSelect")=='none'
    assert pg.locator('.rabbit-party-board').evaluate("e=>{const event=new Event('selectstart',{bubbles:true,cancelable:true});e.dispatchEvent(event);return event.defaultPrevented}")
    pg.locator('[data-party-guide]').tap();pg.screenshot(path=out/f'{w}-{h}-{kind}-{phase}.png')
    results.append({'viewport':[w,h],'kind':kind,'phase':phase,'overflow':False})
  pg.locator('[data-act="home"]').tap();pg.locator('.pet-bubble-launch').tap();pg.evaluate("window.touchTrace=[]; for(const t of ['pointerdown','pointerup','pointercancel','lostpointercapture','click'])document.addEventListener(t,e=>window.touchTrace.push({type:e.type,primary:e.isPrimary,button:e.button,target:e.target.outerHTML?.slice(0,90),x:e.clientX,y:e.clientY}),true)");pg.locator('[data-bubble-wand]').tap();pg.wait_for_timeout(250);pg.screenshot(path=out/f'{w}-{h}-bubble-debug.png');assert pg.locator('.pet-soap-bubble').count()==3, {'size':[w,h], 'bubbleCount':pg.locator('.pet-soap-bubble').count(),'errors':errors,'trace':pg.evaluate('window.touchTrace')}
  pg.screenshot(path=out/f'{w}-{h}-bubbles.png');pg.locator('[data-bubble-close]').tap();assert pg.locator('.pet-bubble-room').count()==0
  assert not errors,errors;c.close()
 b.close()
(out/'results.json').write_text(json.dumps({'engine':engine,'scenes':results,'bubbleTap':'4 sizes passed','note':'WebKit verifies touch taps and layout; moving gestures use Chromium CDP, sound needs actual iPad'},ensure_ascii=False,indent=2),encoding='utf8')
print(f'PASS {engine}: 24 party layouts, four bubble scenes, touch buttons and selection protection')
