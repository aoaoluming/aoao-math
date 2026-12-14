"""Isolated wardrobe/garden touch exploration; no real profile access."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch();rows=[]
 for w,h in [(1024,650),(1180,820)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
  def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
  def shot(n):
   pg.screenshot(path=out/f'{w}-{n}.png')
   (out/f'{w}-{n}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
  shot('home')
  pg.evaluate("async()=>{const d=await import('./src/store.js'),s=await d.openStore();s.balance=500;await d.write(s);}")
  pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="pet-clothes"]').tap()
  shot('entry')
  for cat in ['clothes','jewelry','shoes']:
   pg.locator(f'[data-category="{cat}"]').tap();ids=[]
   for n in range(50):
    cards=pg.locator('.outfit-rack [data-outfit]');ids+=cards.evaluate_all('(es)=>es.map(e=>e.dataset.outfit)')
    for i in range(cards.count()):
     card=cards.nth(i);item=card.get_attribute('data-outfit');card.tap()
     assert pg.locator(f'.companion-rabbit [data-wear-item="{item}"]').count()==1,item
     assert pg.locator(f'[data-keep-outfit] [data-wear-item="{item}"]').count()==1,item
    if n in (0,19,39):shot(f'{cat}-page{n+1}')
    if n<49:pg.locator('[data-page="1"]').tap()
   assert len(ids)==270 and len(set(ids))==270,(cat,ids)
   assert state()['balance']==500
  # Three categories remain independently equipped, and head + necklace coexist.
  def select(cat,id):
   pg.locator(f'[data-category="{cat}"]').tap()
   for _ in range(50):
    if pg.locator(f'.outfit-rack [data-outfit="{id}"]').count():break
    pg.locator('[data-page="1"]').tap()
   pg.locator(f'.outfit-rack [data-outfit="{id}"]').tap()
  def buy(cat,id):select(cat,id);pg.locator('[data-keep-outfit]').tap();pg.wait_for_timeout(160)
  for cat,id in [('clothes','berry'),('jewelry','jewelry-crown'),('jewelry','jewelry-pearl'),('shoes','shoes-mary')]:buy(cat,id)
  s=state();assert s['balance']==487 and len([e for e in s['ledger'] if e.get('kind')=='outfit'])==4,s
  shot('mixed-owned');pg.locator('[data-act="home"]').tap();shot('home-dressed')
  assert pg.locator('.rabbit-button [data-pet-wear]').count()==3
  pg.reload();pg.locator('#welcome-start').tap();assert state()['pet']['accessories']==s['pet']['accessories']
  pg.locator('[data-act="pet-clothes"]').tap();buy('clothes','sky');pg.locator('[data-owned-only]').tap();buy('clothes','berry');assert state()['balance']==485
  shot('rewear');pg.locator('[data-act="home"]').tap();pg.locator('[data-act="pet-bubbles"]').tap();shot('garden-entry')
  pg.locator('[data-bubble-shape="heart"]').tap()
  if engine=='chromium':
   cdp=c.new_cdp_session(pg)
   def touch(t,pts):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
   r=pg.locator('[data-wand]').bounding_box();a=(r['x']+r['width']/2,r['y']+r['height']/2)
   touch('touchStart',[a]);
   for n in range(1,8):touch('touchMove',[(a[0]+n*35,a[1]-n*20)]);pg.wait_for_timeout(40)
   touch('touchEnd',[]);assert pg.locator('.soap-bubble').count()>=4
   shot('heart-wave');pg.locator('.soap-bubble').last.tap(force=True);shot('popped')
   r=pg.locator('[data-wand]').bounding_box();a=(r['x']+r['width']/2,r['y']+r['height']/2)
   touch('touchStart',[a]);touch('touchMove',[(a[0]+80,a[1]-40),(a[0]+120,a[1])]);touch('touchCancel',[])
   assert not pg.locator('.wand-held').count()
  pg.locator('[data-buy-bubbles]').tap();pg.wait_for_timeout(180);assert state()['balance']==483
  assert state()['pet']['toys']==['flower-bubbles'];assert state()['pet']['bubbleStyle']=='heart';assert pg.locator('[data-buy-bubbles]').is_disabled();shot('garden-owned')
  pg.locator('[data-bubble-shape="flower"]').tap();pg.wait_for_timeout(180);assert state()['pet']['bubbleStyle']=='flower';pg.locator('[data-act="home"]').tap();pg.locator('.companion-links').wait_for();assert not pg.locator('.soap-bubble').count();pg.locator('[data-act="pet-bubbles"]').tap();assert pg.locator('[data-bubble-shape="flower"]').get_attribute('aria-pressed')=='true';pg.locator('[data-act="home"]').tap();pg.locator('.companion-links').wait_for()
  assert not [e for e in state()['events'] if e['type']=='attempt'];pg.locator('[data-act="pet-clothes"]').tap();
  for cat,id in [('jewelry','jewelry-butterfly'),('jewelry','jewelry-brooch'),('jewelry','jewelry-bracelet')]:buy(cat,id)
  assert pg.locator('.wear-slots button').count()==7;shot('all-seven-slots');old=state();select('clothes','moon');assert pg.locator('.temporarily-stored').count()==1;shot('temporary-preview');pg.locator('[data-cancel-preview]').tap();assert state()['pet']==old['pet'] and state()['balance']==old['balance'];assert pg.locator('.companion-rabbit [data-pet-outfit] [data-wear-item]').get_attribute('data-wear-item')=='berry';select('clothes','moon')
  before=state();pg.evaluate("()=>{const old=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){IDBObjectStore.prototype.put=old;throw Error('synthetic wardrobe failure');};}")
  pg.locator('[data-keep-outfit]').tap();pg.locator('.saving-error').wait_for();assert state()['balance']==before['balance'];assert state()['pet']==before['pet'];assert pg.locator('[data-keep-outfit]').is_disabled();shot('save-error')
  assert not errors,errors
  rows.append({'width':w,'height':h,'engine':engine,'catalog':[270,270,270],'independentLayers':True,'freePreview':True,'repeatDebit':False,'failureRollback':True,'noMathAttempts':True,'errors':errors});c.close()
 b.close();(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print('PASS',rows)
