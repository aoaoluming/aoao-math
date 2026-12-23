import json,sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);engine=sys.argv[2] if len(sys.argv)>2 else 'chromium';rows=[]
with sync_playwright() as p:
 b=getattr(p,engine).launch()
 for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);quiet_playback(c);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();pg.locator('[data-act="pet-clothes"]').tap()
  assert pg.locator('[data-keep-outfit]').is_disabled()
  pg.locator('[data-outfit="clothes-milk-bun-0"]').tap();assert pg.locator('[data-keep-outfit]').is_disabled();assert '1' in pg.locator('.spending-basket').inner_text();assert pg.locator('.food-reserve svg').count()==3
  pg.screenshot(path=out/f'{w}-reserved.png');(out/f'{w}-reserved.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
  for cat in ['clothes','jewelry','shoes']:
   pg.locator(f'[data-category="{cat}"]').tap()
   for n in range(8):
    if n==1:pg.locator('[data-atlas]').tap()
    if 2<=n<=5:pg.locator('[data-page="1"]').tap()
    if n==6:pg.locator('[data-chapter="39"]').tap()
    if n==7:pg.locator('.outfit-swatch').last.tap()
    for sel in ['.wardrobe-tabs button','.outfit-swatch','.wardrobe-pages button:visible','[data-keep-outfit]:visible','[data-chapter]','[data-act="home"]']:
     for r in pg.locator(sel).evaluate_all('(es)=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})'):
      assert r['w']>=44 and r['h']>=44,(sel,r,w,h)
      assert 0<=r['x'] and 0<=r['y'] and r['x']+r['w']<=w+1 and r['y']+r['h']<=h+1,(sel,r,w,h)
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1')
    if 1<=n<=5:
     assert pg.locator('[data-chapter]').count()==(10 if n==5 else 20)
     assert pg.locator('[data-chapter]').evaluate_all('bs=>bs.every(b=>b.clientWidth>=60 && b.clientHeight>=58)')
  if engine=='chromium':
   cdp=c.new_cdp_session(pg);r=pg.locator('.outfit-swatch').first.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
   def touch(t,pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':a,'y':z,'id':i} for i,(a,z) in enumerate(pts)]})
   before=pg.locator('[data-preview-label]').inner_text();touch('touchStart',[(x,y)]);pg.wait_for_timeout(750);touch('touchMove',[(x+60,y+20),(x+90,y+30)]);touch('touchCancel',[])
   assert pg.locator('[data-preview-label]').inner_text()==before
   assert pg.evaluate('getSelection().toString()')=='';assert pg.evaluate('scrollY')==0
  rows.append({'engine':engine,'viewport':[w,h],'screens':24,'targetsAtLeast44':True,'noOverflow':True,'foodReserve':True});c.close()
 b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print('PASS',rows)
