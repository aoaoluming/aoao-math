"""Isolated touch coverage for newly added Moon companion toys."""
import json,sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch()
 rows=[]
 for w,h in [(1024,650),(1180,820)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
  quiet_playback(c)
  page=c.new_page();cdp=c.new_cdp_session(page);errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:4174');page.locator('#welcome-start').tap()
  def state():
   return page.evaluate("async()=>await(await import('./src/store.js')).openStore()")
  def screenshot(name):
   page.wait_for_timeout(550);page.screenshot(path=out/f'{w}-{name}.png')
   view=page.evaluate('''()=>{const ns='http://www.w3.org/2000/svg';const root=document.createElementNS(ns,'svg');root.setAttribute('xmlns',ns);root.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);const node=(tag,attrs,parent=root)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e;};const rect=(r,fill,stroke='none')=>node('rect',{x:r.x,y:r.y,width:r.width,height:r.height,rx:12,fill,stroke,'stroke-width':2});const label=(x,y,value,size=21)=>{const t=node('text',{x,y,'font-size':size,fill:'#51465d','text-anchor':'middle'});t.textContent=value;};const r=e=>e.getBoundingClientRect();const shell=document.querySelector('.companion-shell');rect(r(shell),'#f7efdd');for(const e of shell.querySelectorAll('.companion-park,.companion-band,.companion-dress')){rect(r(e),getComputedStyle(e).backgroundColor);if(e.matches('.companion-park')){let q=e.firstElementChild.cloneNode(true);for(const [k,v]of Object.entries({x:r(e).x,y:r(e).y,width:r(e).width,height:r(e).height}))q.setAttribute(k,v);root.append(q);}}for(const e of shell.querySelectorAll('button,.food-reserve,[data-outfit-hint],h1')){const b=r(e);if(e.matches('button,.food-reserve'))rect(b,getComputedStyle(e).backgroundColor,'#b09c99');label(b.x+b.width/2,b.y+b.height/2+5,e.textContent.trim()||e.getAttribute('aria-label')||'');}const bunny=shell.querySelector('.companion-rabbit svg');const b=r(bunny),clone=bunny.cloneNode(true);for(const [k,v]of Object.entries({x:b.x,y:b.y,width:b.width,height:b.height}))clone.setAttribute(k,v);root.append(clone);return new XMLSerializer().serializeToString(root); }''')
   (out/f'{w}-{name}.svg').write_text(view,encoding='utf8')
  def back():
   page.locator('[data-act="home"]').tap()
   page.locator('.companion-links').wait_for()
  def open_room(id):
   page.locator(f'[data-act="pet-{id}"]').tap()
   page.locator(f'[data-companion="{id}"]').wait_for()
  def original_rack(chapter):
   # Ten favourites and forty new themes precede the original racks.
   page.locator('[data-atlas]').tap()
   for _ in range((50+chapter)//20):page.locator('[data-page="1"]').tap()
   page.locator(f'[data-chapter="{chapter}"]').tap()
  open_room('walk')
  page.locator('[data-land="0"]').tap()
  page.wait_for_timeout(650)
  assert state()['pet']['lastStop']==0
  assert page.locator('[data-land="0"]').evaluate("e=>e.getBoundingClientRect().right<innerWidth")
  walk=page.locator('[data-walker]').bounding_box();park=page.locator('.companion-park').bounding_box()
  a=(walk['x']+walk['width']/2,walk['y']+walk['height']/2)
  z=(park['x']+park['width']*.79,park['y']+park['height']*.61)
  def touch(t,coords):
   cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(coords)]})
  touch('touchStart',[a]);touch('touchMove',[z]);touch('touchCancel',[])
  assert state()['pet']['lastStop']==0
  touch('touchStart',[a]);touch('touchMove',[z]);touch('touchEnd',[])
  page.wait_for_timeout(250);assert state()['pet']['lastStop']==2
  for _ in range(2):page.locator('[data-scenery="2"]').tap()
  assert len([e for e in state()['events'] if e.get('part')=='outing' and e.get('action')=='look'])==2
  screenshot('outing')
  back();open_room('clothes')
  original_rack(0)
  page.locator('[data-outfit="sky"]').tap()
  assert page.locator('[data-keep-outfit]').is_disabled()
  assert state()['balance']==3 and state()['pet'].get('outfit') is None
  screenshot('reserved')
  back()
  page.evaluate("""async()=>{const db=await import('./src/store.js');const s=await db.openStore();const model=await import('./src/model.js');model.finish(s,{id:'fixture-first-clear',level:43});await db.write(s);}""")
  page.reload();page.locator('#welcome-start').tap();open_room('clothes')
  original_rack(0)
  page.locator('[data-outfit="sky"]').tap()
  page.locator('[data-keep-outfit]').tap();page.wait_for_timeout(280)
  assert page.locator('[data-keep-outfit]').is_hidden() and not page.locator('[data-outfit="sky"]').count()
  page.locator('[data-owned-only]').tap()
  page.locator('[data-outfit="sky"]').tap()
  assert page.locator('[data-keep-outfit][data-wearing]').is_disabled()
  page.locator('[data-remove-slot="clothes"]').tap()
  page.locator('[data-remove-slot="clothes"]').wait_for(state='detached')
  page.locator('[data-outfit="sky"]').tap()
  page.locator('[data-keep-outfit]').tap()
  page.wait_for_timeout(180)
  s=state();assert s['pet']['outfit']=='sky' and s['balance']==5 and len([e for e in s['ledger'] if e.get('kind')=='outfit'])==1
  screenshot('wardrobe')
  back()
  assert page.locator('.rabbit-button [data-pet-outfit]').count()==1
  open_room('walk')
  assert page.locator('[data-walker] [data-pet-outfit]').count()==1
  assert state()['pet']['lastStop']==2
  back()
  open_room('music')
  assert page.locator('.companion-rabbit [data-pet-outfit]').count()==1
  assert page.locator('[data-note-pad]').count()==7
  page.locator('[data-duet-auto][aria-pressed="false"]').tap()
  for i in range(3):page.locator(f'[data-note-pad="{i}"]').tap()
  page.wait_for_selector('.rabbit-turn')
  page.locator('[data-note-pad="1"]').tap()
  assert page.locator('.rabbit-turn').count()==0
  screenshot('duet')
  back();page.wait_for_timeout(960)
  s=state();assert s['balance']==5 and not [e for e in s['events'] if e['type']=='attempt']
  open_room('clothes')
  original_rack(1)
  page.locator('[data-outfit="peach"]').tap()
  page.evaluate("""()=>{const original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){IDBObjectStore.prototype.put=original;throw Error('synthetic wardrobe failure');};}""")
  page.locator('[data-keep-outfit]').tap()
  page.locator('.saving-error').wait_for()
  assert page.locator('[data-keep-outfit]').is_disabled()
  assert '5' in page.locator('[data-companion-balance]').inner_text()
  # The failed queue rejects reads until a fresh page opens the committed save.
  page.reload();page.locator('#welcome-start').tap()
  assert state()['balance']==5 and state()['pet']['outfit']=='sky'
  assert len([e for e in state()['ledger'] if e.get('kind')=='outfit'])==1
  assert not errors,errors
  rows.append({'width':w,'height':h,'tipReserve':True,'touchWalkAndCancel':True,'revisitScenery':True,'oneClothesDebit':True,'writeFailurePreservesWardrobe':True,'musicInterrupt':True,'errors':errors})
  c.close()
 (out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
 print('PASS',rows)
