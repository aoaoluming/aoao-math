import json,sys,math
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(6000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 def saved():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def current():
  v=saved();return v['runs'][v['active']]
 def state():return current()['adventure']['family']
 def ad():
  s=state();v=s['actions'].get(f"{s['episode']}-{s['phase']}")
  return v if v is not None else pg.evaluate("async ([q,free])=>(await import('./src/family-games-model.js')).familyActionDraft(q,free)",[current()['questions'][s['episode']],s['phase']=='free'])
 def xy(x,y,i=0):
  r=pg.locator('.family-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':i,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
 def touch(t,*pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[xy(*v) for v in pts]})
 def drag(a,z,cancel=False):
  touch('touchStart',a)
  for i in range(1,11):touch('touchMove',(a[0]+(z[0]-a[0])*i/10,a[1]+(z[1]-a[1])*i/10))
  touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(80)
 def snap(name):
  pg.screenshot(path=out/f'{name}.png');(out/f'{name}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')


 rows=[]
 for level,phase in [(66,'free'),(67,'math'),(69,'free')]:
  pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
  pg.evaluate("""async ([level,phase])=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level,step:0,questions:a.adventureQuestions(level,[],()=>0),startedAt:new Date().toISOString(),adventure:a.newAdventure(level)};r.adventure.family.phase=phase;s.runs[r.id]=r;s.active=r.id;await st.write(s)}""",[level,phase]);pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for();snap(f'{level}-{phase}-entry')
  if level==67:
   q=current()['questions'][0]
   for i in range(q['a']):drag((390+i*65,235),((440 if i<q['answer'] else 735),439))
   snap('67-math-filled');touch('touchStart',(930,416));touch('touchEnd');pg.wait_for_timeout(100);assert state()['phase']=='action';snap('67-action-clean-plates')
  elif level==66:
   touch('touchStart',(235,365));touch('touchMove',(235,260));pg.wait_for_timeout(250);touch('touchMove',(235,390));pg.wait_for_timeout(250);touch('touchEnd');pg.wait_for_timeout(150);assert ad()['operations']==1;snap('66-up-down-control')
  else:
   beam=ad()['beam'];touch('touchStart',(beam['x']-120,beam['y']+150));touch('touchMove',(300,330));pg.wait_for_timeout(500);touch('touchMove',(510,420));pg.wait_for_timeout(700);touch('touchEnd');pg.wait_for_timeout(150);assert ad()['operations']==1;snap('69-light-follow')
  rows.append({'level':level,'newVisualsAndNativeTouch':True})
 assert not errors,errors;(out/'results.json').write_text(json.dumps({'cases':rows,'errors':errors},indent=2),'utf-8');b.close();print('PASS final 66/67/69 visual corrections and real touch')
