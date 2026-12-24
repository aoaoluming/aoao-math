"""New levels in isolated synthetic storage; gestures are real CDP touch."""
import json,sys,math,os
from quiet_playback import quiet_playback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path(sys.argv[1] if len(sys.argv)>1 else 'docs/review/story-math-2026-12-09/round1');OUT.mkdir(parents=True,exist_ok=True)
LEVELS=[int(x) for x in sys.argv[2:]] or list(range(33,43))
with sync_playwright() as pw:
 b=pw.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();pg.set_default_timeout(8000);cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:(errors.append(str(e)),print('PAGEERROR',str(e),flush=True)))
 quiet_playback(c)
 pg.goto(os.environ.get('AOAO_GAME_TEST_URL','http://127.0.0.1:4174'));pg.locator('#welcome-start').tap()
 def saved():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def run():
  s=saved();return s['runs'][s['active']]
 def ss():return run()['adventure']['storyMath']
 def xy(x,y):
  r=pg.locator('.story-math-board').bounding_box();k=min(r['width']/1000,r['height']/540);return r['x']+(r['width']-1000*k)/2+x*k,r['y']+(r['height']-540*k)/2+y*k
 def center(sel):
  r=pg.locator(sel).first.bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def touch(t,*pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'id':i,'x':p[0],'y':p[1]} for i,p in enumerate(pts)]})
 def tap(sel):touch('touchStart',center(sel));touch('touchEnd');pg.wait_for_timeout(150)
 def move(a,z,n=15):
  for i in range(1,n+1):touch('touchMove',(a[0]+(z[0]-a[0])*i/n,a[1]+(z[1]-a[1])*i/n))
 def drag(a,z,cancel=False,extra=False):
  touch('touchStart',a)
  if extra:touch('touchMove',a,(a[0]+70,a[1]+60))
  move(a,z);touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(200)
 def snap(name):
  pg.screenshot(path=OUT/f'{name}.png')
  if pg.locator('.story-math-board').count():
   svg=pg.locator('.story-math-board').evaluate('e=>new XMLSerializer().serializeToString(e)')
   (OUT/f'{name}.svg').write_text('\n'.join(x.rstrip() for x in svg.split('\n')),encoding='utf8')
 def resume(level):
  pg.reload();tap('#welcome-start');tap(f'[data-level="{level}"]');pg.locator('.story-math-shell').wait_for()
 def seed(level):
  pg.evaluate('''async level=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js');await st.openStore();let s=m.initial();s.muted=true;const r={id:m.uid(),level,step:0,questions:am.adventureQuestions(level,[],()=>level===41?.4:.1),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',level);resume(level)
 def play(level,route,episode,free=False):
  if route in ('sweep','catch','turn','trail'):
   course=run()['questions'][episode]['course']
   if route=='sweep':
    for pt in course['patches'][:1] if free else course['patches']:
     for _ in range(course['strokes']):drag(xy(pt['x']-95,pt['y']),xy(pt['x']+95,pt['y']))
   elif route=='catch':
    a=xy(490,403);touch('touchStart',a)
    for i in range(1 if free else course['count']):
     z=xy(course['lanes'][i%len(course['lanes'])],403);move(a,z,4);a=z
     pg.wait_for_timeout(274000/course['speed'] + (130 if i==0 else 0))
    touch('touchEnd');pg.wait_for_timeout(180)
   elif route=='turn':
    if free:
     a=course['start'];goal=course['stops'][0];delta=(goal-a+540)%360-180
     def wheel(angle):return xy(500+121*math.cos(math.radians(angle)),266+121*math.sin(math.radians(angle)))
     touch('touchStart',wheel(a))
     for i in range(1,10):touch('touchMove',wheel(a+delta*i/9))
     touch('touchEnd');pg.wait_for_timeout(170)
     assert ss()['actions'][f'{episode}-free']['outing']['marks'][0]==1
    else:
     for i in range(len(course['stops'])):tap(f'[data-story="outing-target"][data-index="{i}"]')
   else:
    nodes=course['nodes']; end=2 if free else len(nodes)
    for i in range(1,end):
     a,z=nodes[i-1:i+1]
     if level >= 58 and (level % 2 == 0 or free):
      before=ss()['actions'][f'{episode}-{"free" if free else "action"}']['outing']['progress']
      target=xy(z['x'],z['y'])
      touch('touchStart',target);touch('touchCancel')
      assert ss()['actions'][f'{episode}-{"free" if free else "action"}']['outing']['progress']==before
      touch('touchStart',target);touch('touchMove',(target[0]+12,target[1]+8));touch('touchEnd');pg.wait_for_timeout(100)
      assert ss()['actions'][f'{episode}-{"free" if free else "action"}']['outing']['progress']==i
     else:drag(xy(a['x'],a['y']),xy(z['x'],z['y']))
  elif route=='launch':
   # Moving wolves can honestly dodge; retry the same solved parcel without another answer.
   for trial in range(5):
    d=ss()['actions'][f'{episode}-{"free" if free else "action"}']
    angle=(40 if level==35 and episode==1 else 30) if trial%2==0 else 28
    a=xy(220,390);z=xy(220,390+(d['aim']-angle)/.22)
    touch('touchStart',a);move(a,xy(220,445));move(xy(220,445),z);touch('touchEnd');pg.wait_for_timeout(2100)
    if ss()['actions'][f'{episode}-{"free" if free else "action"}']['hit']:break
  elif route=='spray':
   a=xy(190,395);touch('touchStart',a)
   for x,y in [(510,220),(670,335),(830,205)]:
    z=xy(x,y);move(a,z);a=z;pg.wait_for_timeout(1800)
   touch('touchEnd');pg.wait_for_timeout(250)
  elif route=='ferry':drag(xy(235,405),xy(815,275))
  elif route=='jump':drag(xy(225,410),xy(320,410));pg.wait_for_timeout(1500)
  elif route=='pump':
   for i in range(4):drag(xy(258,235),xy(258,355))
  elif route=='kite':
   a=xy(210,430);touch('touchStart',a);z=xy(210,361);move(a,z);pg.wait_for_timeout(900);move(z,xy(210,455));pg.wait_for_timeout(900);touch('touchEnd');pg.wait_for_timeout(200)
  elif route=='cable':
   a=xy(200,328);touch('touchStart',a);move(a,xy(200,425));pg.wait_for_timeout(4800);touch('touchEnd');pg.wait_for_timeout(250)
 def solve(level,episode):
  q=run()['questions'][episode];d=ss()['math'][str(episode)]
  if q['type']=='equal':
   for i in range(q['left']):
    # Pick by stable identity; current layout is derived from placements.
    drag(center(f'[data-story="snack"][data-index="{i}"]'),xy(350 if i<q['answer'] else 650,175))
  else:
   for i in range(q['answer']-d['beads']):drag(xy(140,383),xy(365,382))
  drag(xy(925,416),xy(925,455));pg.wait_for_timeout(250)
 results=[]
 for level in LEVELS:
  print('ENTER',level,flush=True);seed(level)
  for episode in [0,1]:
   if level==42:
    pg.screenshot(path=OUT/f'42-{episode}-choose.png')
    vector=pg.evaluate('''()=>{const ns='http://www.w3.org/2000/svg',r=document.createElementNS(ns,'svg');r.setAttribute('xmlns',ns);r.setAttribute('width',innerWidth);r.setAttribute('height',innerHeight);for(const el of document.querySelectorAll('.story-route-choices svg')){const b=el.getBoundingClientRect(),n=el.cloneNode(true);for(const [k,v]of Object.entries({x:b.x,y:b.y,width:b.width,height:b.height}))n.setAttribute(k,v);r.append(n);}for(const el of document.querySelectorAll('.story-choice-hand')){const b=el.getBoundingClientRect(),t=document.createElementNS(ns,'text');t.setAttribute('x',b.x);t.setAttribute('y',b.y+40);t.setAttribute('font-size',48);t.textContent='☝';r.append(t);}return new XMLSerializer().serializeToString(r)}''')
    (OUT/f'42-{episode}-choose.svg').write_text(vector,encoding='utf8')
    tap(f'[data-story-route="{"launch" if episode==0 else "spray"}"]')
   route=run()['questions'][episode]['route'];snap(f'{level}-{episode}-free')
   if level in [43,48,53,58] and episode==0:
    before=ss()['actions']['0-free']['outing'];q=run()['questions'][episode]['course']
    if route=='sweep':a=q['patches'][0];start=xy(a['x']-73,a['y']);end=xy(a['x']+76,a['y'])
    elif route=='catch':start=xy(490,398);end=xy(700,397)
    elif route=='turn':start=center('[data-story="outing-wheel"]');end=xy(615,224)
    else:a,z=q['nodes'][:2];start=xy(a['x'],a['y']);end=xy(z['x'],z['y'])
    drag(start,end,cancel=True,extra=True)
    assert ss()['actions']['0-free']['outing']==before
   play(level,route,episode,True);tap('[data-story-next]');assert ss()['phase']=='math',(level,ss())
   snap(f'{level}-{episode}-math')
   if episode==0:
    before=len([e for e in saved()['events'] if e['type']=='attempt']);tap('[data-story="submit"]');assert len([e for e in saved()['events'] if e['type']=='attempt'])==before
    if level!=41:
     drag(xy(140,383),xy(365,382),cancel=True);assert ss()['math']['0']['beads']==0
     drag(xy(140,383),xy(30,20));assert ss()['math']['0']['beads']==0
     drag(xy(140,383),xy(365,382),extra=True);assert ss()['math']['0']['beads']==1
     tap('[data-story="bead"]');assert ss()['math']['0']['beads']==1
     drag(center('[data-story="bead"]'),xy(140,405));assert ss()['math']['0']['beads']==0
    drag(xy(925,416),xy(925,455));assert ss()['phase']=='math'
    assert len([e for e in saved()['events'] if e['type']=='attempt'])==before+1
    old=run()['questions'];resume(level);assert run()['questions']==old
   solve(level,episode);assert ss()['phase']=='action',(level,ss());snap(f'{level}-{episode}-loaded')
   attemptCount=len([e for e in saved()['events'] if e['type']=='attempt'])
   if episode==0:resume(level);assert ss()['phase']=='action'
   play(level,route,episode);a=ss()['actions'][f'{episode}-action'];assert a['hit'],(level,route,a)
   assert len([e for e in saved()['events'] if e['type']=='attempt'])==attemptCount
   snap(f'{level}-{episode}-delivered');tap('[data-story-next]')
  r=run();assert r['settled'];assert r['reward']==4;assert saved()['balance']==7
  snap(f'{level}-ending');tap('[data-story-home]');assert len([e for e in saved()['ledger'] if e.get('level')==level])==1
  results.append({'level':level,'complete':True,'attempts':len([e for e in saved()['events'] if e['type']=='attempt']),'reward':r['reward']})
 assert not errors,errors
 (OUT/'results.json').write_text(json.dumps({'engine':'Chromium CDP touch','results':results,'errors':errors},ensure_ascii=False,indent=2),encoding='utf8');b.close();print('PASS',len(results),'story math adventures',flush=True)
