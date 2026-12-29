"""Horizontal layout, actual taps and audio routing on disposable profiles."""
from pathlib import Path
import os,sys,json
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
engine=sys.argv[2]
data=[]
with sync_playwright() as pw:
 b=getattr(pw,engine).launch()
 for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  context=b.new_context(viewport=dict(width=w,height=h),has_touch=True,is_mobile=True)
  p=context.new_page();p.set_default_timeout(5000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.speech=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.speech.push(new URL(this.src).pathname.slice(-22));return play.call(this)}""")
  p.goto(os.environ.get('MOON_URL','http://127.0.0.1:4174/'))
  def tap(sel):p.locator(sel).tap()
  def act(key):find_toy(p,key).tap()
  def measure(sel):
   boxes=p.locator(sel).evaluate_all("""es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})""")
   for x,y,a,c in boxes:
    assert x>=-1 and y>=-1 and x+a<=w+1 and y+c<=h+1 and a>=44 and c>=44,(w,h,sel,x,y,a,c)
   return boxes
  tap('#welcome-start');p.wait_for_timeout(440)
  controls=measure('.companion-links button')
  assert len(controls)==5 and all(l[0]+l[2]<r[0] for l,r in zip(controls,controls[1:]))
  tap('[data-act="pet-toys"]')
  cards=measure('.toy-shelf button')
  names=[]
  sheets=[]
  while True:
   view=measure('.moon-box button')
   sheets.append(dict(page=len(sheets)+1,controls=len(view),lastCard=measure('.toy-shelf button')[-1]))
   names.extend(p.locator('.toy-shelf button').evaluate_all('bs=>bs.map(b=>b.dataset.toyAction)'))
   step=p.locator('[data-page=next]')
   if step.is_disabled():break
   step.tap()
  assert len(names)==len(set(names))==52 and len(sheets)==5
  voices=[]
  for name in names:
   act(name)
   header=measure('.moon-box header button')
   measure('.toy-board')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1')
   assert p.locator('.toy-hand').count()==1
   line=p.locator('.moon-box p').inner_text()
   old=p.evaluate('speech.length')
   act('hear')
   p.wait_for_timeout(80)
   clip=p.evaluate("speech.at(-1)")
   assert p.evaluate("speech.length")>old and clip.endswith('.mp3'),(engine,w,name,line,clip)
   voices.append(clip)
   act('again');act('shelf')
  tap('[data-act="home"]');p.locator('.pet-stage').wait_for()
  assert not errors,errors
  data.append(dict(viewport=[w,h],toys=names,entry=controls[-1],card=cards[0],sheets=sheets,header=header,voiceRequests=voices,errors=errors))
  context.close();print('PASS',engine,w,h,flush=True)
 (out/(engine+'.json')).write_text(json.dumps(data,indent=2),'utf8')
 b.close()
