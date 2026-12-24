import json,sys,math,os
from quiet_playback import quiet_playback
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(6000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 quiet_playback(c)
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

 def hold_drag(a,z,ms=100):
  touch('touchStart',a);touch('touchMove',z);pg.wait_for_timeout(ms);touch('touchEnd');pg.wait_for_timeout(100)
 def play(level,formal):
  if level==64:
   for n in range(ad()['goal'] if formal else 1):
    hook=ad()['hook'];touch('touchStart',(hook['x'],hook['y']))
    for i in range(22):
     fish=pg.evaluate("()=>{const e=document.querySelector('[data-family-fish]');return e?{x:+e.dataset.x,y:+e.dataset.y}:null}")
     if fish is None:break
     touch('touchMove',(fish['x'],fish['y']-120));pg.wait_for_timeout(50)
     if pg.locator('[data-family-fish]').count()<ad()['goal']-len(ad()['taken']):break
    touch('touchMove',(875,200));touch('touchEnd');pg.wait_for_timeout(120)
  elif level==65:
   b0=ad()['ball'];touch('touchStart',(b0['x'],b0['y']))
   for x,y in [(650,365),(650,300),(590,235),(650,170),(710,235),(770,300),(530,300)]:
    touch('touchMove',(x,y));pg.wait_for_timeout(300)
   touch('touchEnd');pg.wait_for_timeout(200)
  elif level==66:
   a=ad()['plane'];hold_drag((a['x']-75,a['y']+40),(a['x']-75,(335 if state()['episode'] else 205)+40),5300 if formal else 350)
  elif level==67:
   for i in range(ad()['goal'] if formal else 1):
    for side in ([0,1] if formal else [0]):
     touch('touchStart',(650,480));touch('touchMove',(650,420));pg.wait_for_timeout(60);touch('touchMove',(650,325));touch('touchEnd');pg.wait_for_timeout(100)
     touch('touchStart',(650,480));touch('touchMove',(650,420));touch('touchMove',((430 if side==0 else 850),490));touch('touchEnd');pg.wait_for_timeout(120)
  elif level==68:
   hold_drag((900,285+ad()['ramp']*280),(900,347),5500 if formal else 300)
  elif level==69:
   for _ in range(12 if formal else 1):
    a=next((a for a in ad()['animals'] if not a['done']),None)
    if not a:break
    beam=ad()['beam'];touch('touchStart',(beam['x']-120,beam['y']+150));touch('touchMove',(a['x']-120,a['y']+150));pg.wait_for_timeout(450)
    touch('touchMove',((a['x']+875)/2-120,(a['y']+365)/2+150));pg.wait_for_timeout(4800 if formal else 150);touch('touchEnd');pg.wait_for_timeout(100)
  elif level==70:
   for _ in range(ad()['goal']+1 if formal else 1):
    a=ad()['angle'];touch('touchStart',(650+90*math.cos(a),245+90*math.sin(a)))
    for i in range(1,33):touch('touchMove',(650+110*math.cos(a+i*math.pi/16),245+70*math.sin(a+i*math.pi/16)))
    touch('touchEnd');pg.wait_for_timeout(100)
  elif level==71:
   for i in range(ad()['goal'] if formal else 1):
    u=.06+i*.097;drag((410+(i%3)*180,450),(350+530*u,310+95*math.sin(u*math.pi)))
  elif level==72:
   for i in range(ad()['goal'] if formal else 1):drag((330+(i%3)*90,455),(700,486-i*46))
  elif level==73:
   touch('touchStart',(372,320))
   for x in range(382,920,10):touch('touchMove',(x,320))
   touch('touchEnd');pg.wait_for_timeout(150)
  pg.wait_for_timeout(180)
 rows=[]
 for level in range(64,74):
  pg.goto(os.environ.get('AOAO_GAME_TEST_URL','http://127.0.0.1:4174'));pg.locator('#welcome-start').tap()
  pg.evaluate('''async level=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;s.balance=40;s.completed[35]=1;const r={id:m.uid(),level,step:0,questions:a.adventureQuestions(level,[],()=>0),startedAt:new Date().toISOString(),settled:false,adventure:a.newAdventure(level)};s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',level)
  pg.reload();pg.locator('#welcome-start').tap();snap(f'{level}-home');pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for();snap(f'{level}-entry')
  for episode in range(2):
   play(level,False);assert ad()['operations']>0,(level,'no free operation',ad());snap(f'{level}-{episode}-free')
   pg.locator('[data-family-next]').tap();assert state()['phase']=='math';snap(f'{level}-{episode}-math')
   q=current()['questions'][episode];touch('touchStart',(930,416));touch('touchEnd');pg.wait_for_timeout(100);assert state()['phase']=='math';snap(f'{level}-{episode}-retry')
   if q['type']=='equal':
    for i in range(q['a']):drag((390+i*65,235),((440 if i<q['answer'] else 735),439))
   else:
    for i in range(q['answer']):drag((342,400),(580,205 if q['type']=='missing' else 420))
   before=current();pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for();assert current()['questions']==before['questions'];assert state()['math']==before['adventure']['family']['math']
   touch('touchStart',(930,416));touch('touchEnd');pg.wait_for_timeout(120);assert state()['phase']=='action',(level,'math',state());snap(f'{level}-{episode}-action-entry')
   play(level,True);assert ad()['done'],(level,'action incomplete',ad());snap(f'{level}-{episode}-action-complete')
   pg.locator('[data-family-next]').tap();pg.wait_for_timeout(120)
  assert state()['phase']=='done' and current()['settled'];assert saved()['balance']==44 and saved()['completed']['35']==1;assert len([e for e in saved()['ledger'] if e.get('id')==current()['id']])==1;snap(f'{level}-ending');rows.append({'level':level,'touchTwoEpisodes':True,'explicitWrongThenCorrect':True,'completed':True});print('PASS',level,flush=True)
 assert not errors,errors;(out/'results.json').write_text(json.dumps({'results':rows,'errors':errors,'scope':'production isolated IndexedDB touch all ten, normal reward; real iPad/listening pending'},indent=2),'utf-8');b.close()
