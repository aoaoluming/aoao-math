"""Isolated synthetic CDP touch, no resident profiles."""
import json,sys,os,math
from pathlib import Path
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('MOON_URL','http://127.0.0.1:4174/')
width=int(os.getenv('MOON_WIDTH','1024'))
with sync_playwright() as pw:
 b=pw.chromium.launch()
 ctx=b.new_context(has_touch=True,is_mobile=True,viewport=dict(width=width,height=650 if width==1024 else 820))
 p=ctx.new_page();p.set_default_timeout(4500)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 cd=ctx.new_cdp_session(p)
 def tap(sel):
  p.locator(sel).tap(timeout=4000)
 def act(k):find_toy(p,k).tap(timeout=4000)
 def send(t,*pts):
  cd.send('Input.dispatchTouchEvent',{'type':'touch'+t,'touchPoints':[dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(pts)]})
 def point(x,y):
  return (ox+x*k,oy+y*k)
 def snap(tag):
  p.screenshot(path=out/(tag+'.png'))
 def state():
  return p.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 p.goto(url);tap('#welcome-start');snap('home');before=state()
 tap('[data-act="pet-toys"]');p.wait_for_timeout(420);snap('shelf')
 (out/'shelf.svg').write_text(p.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig').replace("'#f7efdd'","getComputedStyle(document.body).backgroundColor")),'utf8')
 edges={'clay':(794,257),'rain':(464,116),'stamp':(202,269),'fog':(914,413),'light':(181,395),'boat':(285,309),'jump':(680,392),'kite':(365,330),'swing':(306,325)}
 paths={
 'clay':[(735,229),(828,156),(817,124)],
 'rain':[(333,98),(540,98),(722,104)],
 'stamp':[(245,311),(325,308),(367,327)],
 'fog':[(378,187),(533,338),(748,258)],
 'light':[(124,342),(214,343),(334,340)],
 'boat':[(242,359),(356,320),(510,349)],
 'jump':[(550,332),(549,366),(550,420)],
 'kite':[(367,195),(531,118),(632,150)],
 'swing':[(480,320),(620,315),(335,336)],
 }
 def vector(tag):
  svg=board.evaluate("""e=>{
   const c=e.cloneNode(true),nodes=[...c.querySelectorAll('*')];
   Array.from(e.querySelectorAll('*')).forEach((a,i)=>{
     let n=nodes[i],v=getComputedStyle(a);
     if(v.opacity==='0'||v.visibility==='hidden'||v.display==='none')n.remove();
     if(a.matches('.toy-hand,.bunny-eyes'))n.setAttribute('transform',v.transform==='none'?'':v.transform)
     n.removeAttribute('class');n.removeAttribute('style');
     for(const k of n.getAttributeNames())if(k.startsWith('data-'))n.removeAttribute(k)
   })
   return c.innerHTML
  }""")
  (out/(tag+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520">'+svg+'</svg>','utf8')
 def record(tag):
  snap(name+'-'+tag);vector(name+'-'+tag)
  if tag=='done':
   nav=p.evaluate("""()=>Array.from(document.querySelectorAll('.moon-box header button')).map(b=>{
    let r=b.getBoundingClientRect(),s=b.querySelector('svg').cloneNode(true)
    s.setAttribute('x',r.left+6);s.setAttribute('y',r.top+6);s.setAttribute('width',r.width-12);s.setAttribute('height',r.height-12);s.removeAttribute('class')
    return '<rect rx="20" fill="#fff3da" x="'+r.x+'" y="'+r.y+'" width="'+r.width+'" height="'+r.height+'"/>'+s.outerHTML
   }).join('')""")
   (out/(name+'-bar.svg')).write_text(nav,'utf8')
 names=sys.argv[2:] or list(paths)
 for name in names:
  act(name)
  board=p.locator('.toy-board')
  k,ox,oy=board.evaluate('e=>{let t=e.getScreenCTM();return[t.a,t.e,t.f]}')
  print(name,k,ox,oy,errors,flush=True)
  p.wait_for_timeout(1460 if name=='rain' else 490);record('start')
  a,m,z=map(lambda xy:point(*xy),paths[name])
  # Native hold, edge pickup and slow movement with jitter.
  assert p.locator('.pet-stage,.moon-toy,.pet-bubble-room').count()==0
  assert p.evaluate("()=>[document.body.scrollHeight<=innerHeight, getSelection().toString()==='']").count(True)==2
  edge=point(*edges[name])
  send('Start',edge);p.wait_for_timeout(550)
  assert not p.locator('.toy-hand').count(),name
  for step in range(1,7):
   send('Move',(edge[0]+step*4+(-1)**step,edge[1]+step*3));p.wait_for_timeout(46)
  send('Cancel')
  assert board.get_attribute('data-done')=='false'
  assert p.evaluate("getSelection().toString()===''&&scrollY===0")
  # Actual captured pointer, explicitly released by browser API.
  p.evaluate("document.addEventListener('pointerdown', e=>window.captured=e.pointerId,{once:true})")
  send('Start',a);send('Move',m)
  board.evaluate("e=>e.releasePointerCapture(window.captured)")
  send('Move',z);send('End')
  assert board.get_attribute('data-done')=='false'
  # Exercise background lifecycle with a synthetic visibility event mid-touch.
  send('Start',a);send('Move',m)
  p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
  send('End')
  p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
  assert board.get_attribute('data-done')=='false' and p.locator('.toy-hand').count()
  for event in ('selectstart','contextmenu','dragstart'):
   assert board.evaluate("(e,t)=>!e.dispatchEvent(new Event(t,{bubbles:true,cancelable:true}))",event)
  assert board.evaluate("e=>getComputedStyle(e).touchAction==='none'&&getComputedStyle(e).userSelect==='none'")
  if name=='rain':
   send('Start',a);send('Move',z);p.wait_for_timeout(275);send('Cancel')
   assert '#498eda' not in board.inner_html()
   assert board.get_attribute('data-done')=='false'
  if name in ('fog','light','boat'):
   short={'fog':(425,210),'light':(152,345),'boat':(311,341)}[name]
   send('Start',a);send('Move',point(*short));send('End')
   assert board.get_attribute('data-done')=='false'
   assert p.locator('.toy-hand').count()
   act('undo')
  # Ignore taps that don't match a toy; no stale phase or inventory transition.
  send('Start',point(35,30));send('End')
  assert board.get_attribute('data-done')=='false'
  assert p.locator('.toy-hand').count()
  if name=='kite':
   send('Start',a);send('Move',point(433,337));send('End')
   assert board.get_attribute('data-done')=='false'
   record('miss');act('undo')
  send('Start',a);send('Move',m);send('Cancel')
  assert board.get_attribute('data-done')=='false'
  assert p.locator('.toy-hand').count()
  send('Start',a);send('End')
  if name=='stamp':
   assert board.get_attribute('data-done')=='true'
   act('undo')
  assert board.get_attribute('data-done')=='false'
  act('hear')
  send('Start',a);send('Move',m)
  if name=='stamp':p.wait_for_timeout(750)
  if name=='rain':
   assert '#498eda' not in board.inner_html()
   send('Move',z);p.wait_for_timeout(315)
   assert '#498eda' in board.inner_html()
   m=z
  record('move')
  send('Start',m,point(404,333));send('Move',z,point(555,210))
  if name=='rain':p.wait_for_timeout(1190)
  send('End')
  p.wait_for_timeout(304);record('done')
  assert board.get_attribute('data-done')=='true',errors
  assert [e for e in state()['events'] if e.get('part')=='moon-box'][-1]['result']=={'rain':'flower','clay':'shape','stamp':'pair','fog':'bird','light':'butterfly','boat':'shore','jump':'flower','kite':'rainbow','swing':'sleep'}[name]
  if name=='boat':assert '#c4ffff' not in board.inner_html()
  if name=='kite':assert [e['result'] for e in state()['events'] if e.get('toy')=='kite']==['try','rainbow']
  p.evaluate("window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('pageshow'))")
  if name=='swing':assert 'translate(500 330)' in board.inner_html()
  if name=='rain':
   send('Start',z);send('Move',point(535,119));send('End')
   p.wait_for_timeout(190)
   assert len([e for e in state()['events'] if e.get('toy')=='rain' and e['result']=='flower'])==1
   act('undo')
  # Primary remains still. A secondary touch on either action cannot navigate or undo.
  for sel in ('[data-act="home"]','[data-toy-action="undo"]'):
   rc=p.locator(sel).bounding_box()
   q=(rc['x']+rc['width']/2,rc['y']+rc['height']/2)
   def count_plays():return len([e for e in state()['events'] if e.get('part')=='moon-box'])
   initial_count=count_plays()
   blank=point(35,30)
   send('Start',blank);send('Start',blank,q);send('End')
   assert count_plays()==initial_count
   assert p.locator('.moon-box').count() and p.locator('[data-toy-action="undo"]').is_enabled()
   assert board.get_attribute('data-done')=='true'
   send('Start',z);send('Start',z,q)
   cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[dict(x=z[0],y=z[1],id=1)]})
   send('End')
   assert board.get_attribute('data-done')=='true' and p.locator('.moon-box').count()==1
   assert count_plays()==initial_count+(1 if name=='stamp' else 0)
   if name=='stamp':act('undo')
  act('undo')
  assert board.get_attribute('data-done')=='false'
  act('again')
  assert board.get_attribute('data-done')=='false' and p.locator('.toy-hand').count()==1
  act('shelf')
 tap('[data-act="home"]');p.locator('.pet-stage').wait_for()
 assert not errors,errors
 after=state()
 assert all(before.get(key)==after.get(key) for key in ['ledger','memories','pet','balance'])
 assert not [e for e in after['events'] if e['type']=='attempt']
 (out/'results.json').write_text(json.dumps(dict(toys=names,scale=k,errors=errors,events=[e for e in after['events'] if e.get('part')=='moon-box']),indent=2),'utf8')
 b.close()
