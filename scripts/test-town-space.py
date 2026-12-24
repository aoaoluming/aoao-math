"""Isolated touch regression for unlimited building and drawing."""
from adventure_replay import Replay,game,Path
import sys

with game(sys.argv[1]) as (browser,url):
 for w,h in [(1024,650),(1180,820),(844,390)]:
  t=Replay(browser,url,Path(sys.argv[2])/str(w),w,h)
  p=t.page
  p.set_default_timeout(4000)
  def tool(name): t.tap(f'[data-tool="{name}"]')
  def touch(x,y):
   a,b=p.locator('.atelier main>svg,.atelier main>canvas').evaluate("""(s,[x,y])=>{
    if(s.tagName==='svg'){let p=new DOMPoint(x*1080,y*540).matrixTransform(s.getScreenCTM());return [p.x,p.y]}
    let r=s.getBoundingClientRect();return [r.x+x*r.width,r.y+y*r.height]
   }""",[x,y])
   p.touchscreen.tap(a,b)
  try:
   t.tap('[data-act=pet-build]')
   for i in range(30):touch(.48,.55)
   t.await_save(lambda:len(t.state()['pet']['town'])==30)
   assert t.state()['pet']['town'][-1]['y']==29
   t.snap('tower')
   tool('down');tool('up');tool('undo')
   for _ in range(5):
    if p.locator('[data-tool=down]').is_enabled():tool('down')
   tool(3)
   for i in range(12):touch(.969,.65)
   t.snap('bridge')
   tool('overview')
   assert p.locator('[data-piece]').count()==41
   t.snap('overview')
   box=p.locator('[data-piece="28"]').bounding_box()
   p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
   assert p.locator('[data-piece="28"]').count()==1
   saved=t.state()['pet']['town']
   assert len(saved)==41 and saved[-1]['x']>25
   p.reload();t.welcome();t.tap('[data-act=pet-build]')
   assert t.state()['pet']['town']==saved
   tool('left');tool('right')
   t.tap('[data-act=home]');t.tap('[data-act=pet-draw]')
   tool('mirror');touch(.25,.4);tool('size');touch(.38,.54)
   t.snap('paper')
   assert [s['w'] for s in t.state()['pet']['sketches'][0]]==[19,8]
   print(w,'PASS',flush=True)
  except Exception:
   t.snap('failed');raise
  finally:t.close()
