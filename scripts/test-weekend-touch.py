import json,pathlib,time,sys
from trip_replay import Trip
from quiet_playback import quiet_playback
import os
from playwright.sync_api import sync_playwright
out=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else 'docs/validation-weekend/touch');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);quiet_playback(c);pg=c.new_page();pg.set_default_timeout(12000);errors=[];pg.on('pageerror',lambda e:(errors.append(str(e)),print('PAGEERROR',str(e),flush=True)));cdp=c.new_cdp_session(pg)
 pg.goto(os.environ.get("AOAO_GAME_TEST_URL","http://127.0.0.1:4174"),wait_until='domcontentloaded')
 def touch(kind,xy=None):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if xy is None else [{'x':xy[0],'y':xy[1],'id':1}]})
 def center(sel):
  r=pg.locator(sel).first.bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def tap(sel):touch('touchStart',center(sel));pg.wait_for_timeout(70);touch('touchEnd');pg.wait_for_timeout(300)
 def coord(x,y):
  r=pg.locator('.weekend-board').bounding_box();s=min(r['width']/1000,r['height']/540);return r['x']+(r['width']-1000*s)/2+x*s,r['y']+(r['height']-540*s)/2+y*s
 def swipe(a,z,cancel=False):
  touch('touchStart',coord(*a))
  for i in range(1,21):touch('touchMove',coord(a[0]+(z[0]-a[0])*i/20,a[1]+(z[1]-a[1])*i/20))
  touch('touchCancel' if cancel else 'touchEnd');pg.wait_for_timeout(120)
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def current():
  s=state();r=s['runs'][s['active']];w=r['adventure']['weekend'];return r,r['questions'][0 if w['stage']<2 else 1],w['drafts'][str(w['stage'])]
 def free_play(level,phase):
  pg.locator('.weekend-board').wait_for()
  pg.screenshot(path=str(out/f'{level}-free-{phase}.png'))
  before=current()[2]['operations']
  if level==4:
   x=float(pg.locator('[data-falling-x]').get_attribute('data-falling-x'))
   touch('touchStart',coord(x,495));deadline=time.time()+15
   while current()[2]['operations']==before and time.time()<deadline:
    x=float(pg.locator('[data-falling-x]').get_attribute('data-falling-x'))
    touch('touchMove',coord(x,495));pg.wait_for_timeout(80)
   touch('touchEnd')
  elif level==5:
   for _ in range(6):swipe((262,225),(308,235))
  elif level==6:
   tap('[data-hit="supply"]')
   swipe((300,365),(640,365))
   tap('rect[data-hit="tip"]')
  elif level==7:
   touch('touchStart',center('[data-hit="press"][data-i="0"]'));pg.wait_for_timeout(240);touch('touchEnd')
  elif level==8:
   swipe((190,195),(250,195))
  pg.wait_for_timeout(150)
  assert current()[2]['operations']>before,(level,phase)
  tap('[data-weekend="advance"]')
 tap('#welcome-start')
 start=int(sys.argv[1]) if len(sys.argv)>1 else 4
 for level in range(start,9):
  Trip.attached(pg).enter(level);pg.locator('.weekend-board').wait_for();print('level',level,flush=True)
  free_play(level,0)
  for phase in [1,3]:
   r,q,d=current();assert r['adventure']['weekend']['stage']==phase
   before=len([e for e in state()['events'] if e['type']=='attempt']);tap('[data-weekend="advance"]');assert len([e for e in state()['events'] if e['type']=='attempt'])==before+1
   if level==4:
    # Grab below the basket so the gesture cannot start on a stored apple.
    x=float(pg.locator('[data-falling-x]').get_attribute('data-falling-x'));touch('touchStart',coord(x,495));end=time.time()+55
    while current()[2]['count']<q['answer'] and time.time()<end:
     x=float(pg.locator('[data-falling-x]').get_attribute('data-falling-x'));touch('touchMove',coord(x,495));pg.wait_for_timeout(80)
    touch('touchEnd');assert current()[2]['count']==q['answer'],(current()[2],q)
   if level==5:
    for i in range(q['answer']):
     x=285+i%4*145;y=225+i//4*150
     for j in range(6):swipe((x-23,y),(x+23,y+10))
    assert len([x for x in current()[2]['items'] if x>=1])==q['answer']
   if level==6:
    needed=q['answer']-q['initial']
    for i in range(needed):tap('[data-hit="supply"]')
    swipe((300,365),(640,365));tap('rect[data-hit="tip"]');assert current()[2]['count']==q['answer'],(current()[2],q)
   if level==7:
    for i in range(q['bowls']):
     for j in range(q['answer']):
      touch('touchStart',center(f'[data-hit="press"][data-i="{i}"]'));pg.wait_for_timeout(240);touch('touchEnd');pg.wait_for_timeout(100)
    assert current()[2]['plates']==[q['answer']]*q['bowls']
   if level==8:
    for i in range(q['initial']-q['answer']):swipe((220+i*90-30,195),(220+i*90+30,195))
    assert current()[2]['items'].count(0)==q['answer']
   # Exact questions and manipulated state survive exit/reload; no operation creates an attempt.
   saved=current();pg.reload();tap('#welcome-start');pg.wait_for_timeout(350);pg.locator(f'[data-level="{level}"]').scroll_into_view_if_needed();tap(f'[data-level="{level}"]');pg.screenshot(path=str(out/'resume-before-wait.png'));print('resume',level,pg.locator('.weekend-board').count(),errors,flush=True);pg.locator('.weekend-board').wait_for();assert current()[1]==saved[1]
   assert len([e for e in state()['events'] if e['type']=='attempt'])==before+1
   pg.screenshot(path=str(out/f'level-{level}-phase-{phase}.png'));tap('[data-weekend="advance"]');assert current()[2]['solved']
   tap('[data-weekend="advance"]')
   if phase==1:
    Trip.attached(pg).toy(resume=level==6)
    pg.locator('.weekend-board').wait_for()
    free_play(level,2)
  pg.locator('.weekend-ending').wait_for();pg.screenshot(path=str(out/f'{level}-ending.png'));tap('[data-weekend="home"]')
 s=state();assert all(str(l) in s['completed'] for l in range(start,9));assert len([e for e in s['events'] if e['type']=='attempt'])==(9-start)*4;assert s['balance']==3+sum([3,3,4,4,4][start-4:]);assert not errors,errors
 (out/'results.json').write_text(json.dumps({'errors':errors,'completed':s['completed'],'balance':s['balance'],'attempts':len([e for e in s['events'] if e['type']=='attempt']),'pointerInput':'CDP touch only'},ensure_ascii=False,indent=2),encoding='utf8');print('PASS',9-start,'touch flows',flush=True);b.close()
