"""Isolated wardrobe/garden touch exploration; no real profile access."""
import json,sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch();rows=[]
 for w,h in [(1024,650),(1180,820)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  quiet_playback(c)
  pg.set_default_timeout(8000);pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
  def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
  def shot(n):
   pg.screenshot(path=out/f'{w}-{n}.png')
   (out/f'{w}-{n}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
  shot('home')
  pg.evaluate("async()=>{const d=await import('./src/store.js'),s=await d.openStore();s.balance=500;await d.write(s);}")
  pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="pet-clothes"]').tap()
  shot('entry')
  for cat,total,groups in [('clothes',470,90),('jewelry',470,90),('shoes',470,90),('scarves',40,8)]:
   pg.locator(f'[data-category="{cat}"]').tap();ids=[]
   for n in range(groups):
    points=pg.locator('.outfit-rack [data-outfit]').evaluate_all("""cards=>cards.map(card=>{
      const r=card.getBoundingClientRect();
      return [card.dataset.outfit,r.left+r.width/2,r.top+r.height/2];
    })""")
    for item,x,y in points:
     ids.append(item)
     pg.touchscreen.tap(x,y)
     assert pg.evaluate("""id=>['.companion-rabbit','[data-keep-outfit]'].every(selector=>
       document.querySelectorAll(selector+' [data-wear-item="'+id+'"]').length===1)""",item),item
    if n in (0,10,groups-1):shot(f'{cat}-page{n+1}')
    if n+1<groups:pg.locator('[data-page="1"]').tap()
   assert len(ids)==total and len(set(ids))==total,(cat,ids)
   assert state()['balance']==500
   print(engine,w,cat,len(ids),flush=True)
  # Three categories remain independently equipped, and head + necklace coexist.
  def select(cat,id):
   pg.locator(f'[data-category="{cat}"]').tap()
   if not pg.locator(f'.outfit-rack [data-outfit="{id}"]').count():
    chapter=pg.evaluate("async id=>(await import('./src/wardrobe-art.js')).wardrobeItems[id].chapter",id)
    pg.locator('[data-atlas]').tap()
    for _ in range(5):
     if pg.locator(f'[data-chapter="{chapter}"]').count():break
     pg.locator('[data-page="1"]').tap()
    pg.locator(f'[data-chapter="{chapter}"]').tap()
   pg.locator(f'.outfit-rack [data-outfit="{id}"]').tap()
  def buy(cat,id):select(cat,id);pg.locator('[data-keep-outfit]').tap();pg.wait_for_timeout(160)
  for cat,id in [('clothes','berry'),('jewelry','jewelry-crown'),('jewelry','jewelry-pearl'),('shoes','shoes-mary')]:buy(cat,id)
  s=state();assert s['balance']==487 and len([e for e in s['ledger'] if e.get('kind')=='outfit'])==4,s
  shot('mixed-owned');pg.locator('[data-act="home"]').tap();shot('home-dressed')
  assert pg.locator('.rabbit-button [data-pet-wear]').count()==3
  pg.reload();pg.locator('#welcome-start').tap();assert state()['pet']['accessories']==s['pet']['accessories']
  pg.locator('[data-act="pet-clothes"]').tap();buy('clothes','sky');pg.locator('[data-owned-only]').tap();buy('clothes','berry');assert state()['balance']==485
  shot('rewear');pg.locator('[data-act="home"]').tap();pg.locator('[data-act="pet-toys"]').tap();pg.locator('[data-act="pet-bubbles"]').tap();shot('garden-entry')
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
  pg.locator('[data-bubble-shape="flower"]').tap();pg.wait_for_timeout(180);assert state()['pet']['bubbleStyle']=='flower';pg.locator('[data-act="home"]').tap();pg.locator('.companion-links').wait_for();assert not pg.locator('.soap-bubble').count();pg.locator('[data-act="pet-toys"]').tap();pg.locator('[data-act="pet-bubbles"]').tap();assert pg.locator('[data-bubble-shape="flower"]').get_attribute('aria-pressed')=='true';pg.locator('[data-act="home"]').tap();pg.locator('.companion-links').wait_for()
  assert not [e for e in state()['events'] if e['type']=='attempt'];pg.locator('[data-act="pet-clothes"]').tap();
  for cat,id in [('jewelry','jewelry-butterfly'),('jewelry','jewelry-brooch'),('jewelry','jewelry-bracelet')]:buy(cat,id)
  assert pg.locator('.wear-slots button').count()==7;shot('all-seven-slots');old=state();select('clothes','moon');assert pg.locator('.temporarily-stored').count()==1;shot('temporary-preview');pg.locator('[data-cancel-preview]').tap();assert state()['pet']==old['pet'] and state()['balance']==old['balance'];assert pg.locator('.companion-rabbit [data-pet-outfit] [data-wear-item]').get_attribute('data-wear-item')=='berry';select('clothes','moon')
  before=state();pg.evaluate("()=>{const old=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){IDBObjectStore.prototype.put=old;throw Error('synthetic wardrobe failure');};}")
  pg.locator('[data-keep-outfit]').tap();pg.locator('.saving-error').wait_for();assert pg.locator('[data-keep-outfit]').is_disabled();shot('save-error')
  # A failed store deliberately rejects all reads/writes on this page.
  # Confirm the visible rollback first, then reopen the committed snapshot.
  assert str(before['balance']) in pg.locator('[data-companion-balance]').inner_text()
  pg.reload();pg.locator('#welcome-start').tap()
  after=state()
  for field in ('pet','balance','ledger'):assert after[field]==before[field],field
  assert not errors,errors
  rows.append({'width':w,'height':h,'engine':engine,'catalog':[470,470,470,40],'independentLayers':True,'freePreview':True,'repeatDebit':False,'failureRollback':True,'noMathAttempts':True,'errors':errors});c.close()
 b.close();(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print('PASS',rows)
