"""Disposable touch-only playthrough. See adventure_replay for muted audio."""
from adventure_replay import Replay,game,Path
import sys

def run(t):
 p=t.page
 def tap(id): t.tap('[data-act="pet-'+id+'"]')
 def tool(id):t.tap('[data-tool="'+str(id)+'"]')
 def mark(name):
  p.wait_for_timeout(340)
  t.snap(name)
 def xy(x,y):
  r=p.locator('.atelier main').bounding_box()
  return (r['x']+r['width']*x,r['y']+r['height']*y)
 def dot(x,y):p.touchscreen.tap(*xy(x,y))
 def home():
  t.tap('[data-act=home]')
  t.waiting('[data-act=pet-build]')
 def drag(start,end,cancel=False):
  def fire(kind,points):
   t.cdp.send("Input.dispatchTouchEvent",dict(type=kind,touchPoints=points))
  x,y=start
  fire("touchStart",[dict(x=x,y=y)])
  for i in range(1,9):
   fire("touchMove",[dict(x=x+(end[0]-x)*i/8,y=y+(end[1]-y)*i/8)])
  fire("touchCancel" if cancel else "touchEnd",[])
 mark('home')
 balance=t.state()['balance']
 tap('toys');mark('box')
 t.tap('[data-page=next]')
 tap('walk');t.waiting('[data-walker]');home()
 tap('toys');tap('bubbles');t.waiting('[data-wand]');home()
 tap('build');mark('build')
 for i,x in [(0,.37),(1,.53),(3,.45),(4,.45),(5,.45),(6,.76)]:
  tool(i);dot(x,.45)
 assert p.locator('[data-piece]').count()==6
 if t.cdp:
  r=p.locator('[data-tool="2"]').bounding_box()
  start=(r['x']+20,r['y']+22)
  drag(start,xy(.17,.5),True)
  assert p.locator('[data-piece]').count()==6
  drag(start,xy(.17,.5))
  assert p.locator('[data-piece]').count()==7
 mark('town')
 count=p.locator('[data-piece]').count()
 tool('clear')
 assert p.locator('[data-piece]').count()==count
 if t.cdp:
  b=p.locator('[data-tool=clear]').bounding_box()
  t.cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=b['x']+22,y=b['y']+22)]))
  p.wait_for_timeout(1650)
  t.cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
  assert p.locator('[data-piece]').count()==0
  tool('undo')
 home()
 tap('build');assert p.locator('[data-piece]').count()>=6;home()
 tap('draw');tool('mirror')
 if t.cdp:
  for i in range(5):
   tool(1+i);drag(xy(.48,.52),xy(.22,.16+.14*i))
 tool('star')
 for x,y in [(.24,.21),(.28,.48),(.22,.78),(.45,.26)]:dot(x,y)
 mark('drawing');tool('page1');dot(.3,.5);tool('page0');home()
 p.reload();t.welcome();tap('draw');mark('restored')
 assert len(t.state()['pet']['sketches'][0])>=4
 home()
 assert balance==t.state()['balance']
 if len(sys.argv)>3:music(t)

def music(t):
 p=t.page
 def hit(i):t.tap('[data-note-pad="'+str(i)+'"]')
 def shot(x):
  p.wait_for_timeout(310)
  t.snap(x)
 t.tap('[data-act=pet-music]')
 hit(7);hit(2)
 shot('free')
 t.tap('[data-ear]')
 goal=lambda:int(p.locator('.pitch-sky').evaluate("e=>e.style.getPropertyValue('--goal')"))
 n=goal()
 hit(7-n);shot('compare')
 t.tap('[data-duet-replay]');assert n==goal()
 hit(n);shot('match')
 t.tap('[data-duet-replay]');assert goal()!=n
 t.tap('[data-ear]')
 assert p.locator('.companion-band').get_attribute('data-take-length')=='2'
 t.tap('[data-album]');t.tap('[data-store="0"]')
 t.waiting('[data-play="0"]:enabled')
 shot('album')
 t.tap('[data-close]');hit(4)
 t.tap('[data-album]');t.tap('[data-store="0"]')
 assert len(t.state()['pet']['songs'][0])==2
 t.tap('[data-close]');t.tap('[data-act=home]')
 p.reload();t.welcome();t.tap('[data-act=pet-music]');t.tap('[data-album]')
 t.tap('[data-play="0"]')
 t.waiting('[data-duet-phase=reply]')
 hit(6)
 assert p.locator('.companion-band').get_attribute('data-take-length')=='3'
 if t.cdp:
  t.tap('[data-album]')
  b=p.locator('[data-store="0"]').bounding_box()
  point=[dict(x=b['x']+b['width']/2,y=b['y']+b['height']/2)]
  def touch(kind):
   t.cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=point if kind=='touchStart' else []))
  touch('touchStart');p.wait_for_timeout(450);touch('touchCancel')
  assert len(t.state()['pet']['songs'][0])==2
  touch('touchStart');p.wait_for_timeout(1550);touch('touchEnd')
  t.await_save(lambda:len(t.state()['pet']['songs'][0])==3)
  t.tap('[data-close]')
 t.tap('[data-act=home]')

if __name__=='__main__':
 with game(sys.argv[2]) as (b,url):
  for w,h in [(1024,650),(1180,820),(844,390),(1366,1024)][:int(sys.argv[4]) if len(sys.argv)>4 else 1]:
   t=Replay(b,url,Path(sys.argv[1])/str(w),w,h)
   t.page.set_default_timeout(4000)
   try:
    run(t)
    print('PASS',w,h,flush=True)
   except Exception:
    t.snap('fail');raise
   finally:t.close()
