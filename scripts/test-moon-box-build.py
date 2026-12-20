"""Smoke-test releases, parent exports and active learning record isolation."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy, browse
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for artifact in ('','dist/','release/'):
  ctx=b.new_context(has_touch=True,is_mobile=True,accept_downloads=True,viewport=dict(width=1024,height=650))
  p=ctx.new_page();p.set_default_timeout(7000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  cd=ctx.new_cdp_session(p)
  def tap(sel):p.locator(sel).tap()
  def act(key):tap('[data-act="'+key+'"]')
  p.goto('http://127.0.0.1:4174/'+artifact+'index.html')
  tap('#welcome-start')
  if not artifact:
   p.evaluate("""async()=>{
    const db=await import('./src/store.js'),m=await import('./src/model.js')
    const s=await db.openStore()
    s.events.push({id:m.uid(),type:'attempt',at:new Date().toISOString(),level:35,question:{prompt:'合成记录',answer:2,tag:'合成'},answer:1,correct:false,attemptNumber:1,hintLevel:0,activeMs:1500,outcome:'继续尝试'})
    await db.write(s)
   }""")
   p.reload();tap('#welcome-start')
  act('pet-toys')
  names=browse(p)
  assert len(names)==52 and set('skate jump kite swing bath fog light boat snow stamp clay rain'.split())<=set(names)
  for name in ['skate','bath','snow']:
   find_toy(p,name).tap()
   assert p.locator(f'.toy-board[data-toy="{name}"] .toy-hand').count()==1
   tap('[data-toy-action="shelf"]')
  find_toy(p,'jump').tap()
  x,y,k=p.locator('.toy-board').evaluate("e=>{let t=e.getScreenCTM();return[t.e+500*t.a,t.f+312*t.a,t.a]}")
  for typ,dy in [('Start',0),('Move',88),('End',0)]:
   cd.send('Input.dispatchTouchEvent',{'type':'touch'+typ,'touchPoints':[] if typ=='End' else [dict(x=x,y=y+k*dy,id=1)]})
  assert p.locator('.toy-board').get_attribute('data-done')=='true'
  # Mix old and new games, then check the actual stored order in both exports and shelf.
  tap('[data-toy-action=shelf]')
  for name,points in [('cone',[(348,408),(501,408)]),('pinball',[(898,367),(696,435)])]:
   find_toy(p,name).tap()
   ox,oy,k=p.locator('.toy-board').evaluate("e=>{let t=e.getScreenCTM();return[t.e,t.f,t.a]}")
   for x,y in points:p.touchscreen.tap(ox+x*k,oy+y*k)
   assert p.locator('.toy-board').get_attribute('data-done')=='true',name
   tap('[data-toy-action=shelf]')
  tap('[data-book=played]')
  assert browse(p)==['pinball','cone','jump']
  act('home');act('parent-gate');gate=p.locator('#gate-input');gate.fill('家长');gate.select_text()
  assert gate.evaluate("e=>e.selectionEnd-e.selectionStart")==2
  tap('#gate-enter')
  levels=p.locator('#filter option').count()-1
  if not artifact:
   p.locator('#filter').select_option('35')
   note=p.locator('[data-note]')
   note.select_option('误触')
   assert note.input_value()=='误触'
  for kind in ('json','csv'):
   with p.expect_download() as dl:act('export-'+kind)
   body=dl.value.path().read_text('utf-8-sig')
   if kind=='json':
    data=json.loads(body)
    assert len(data['levelCatalog'])==levels
    if not artifact:assert '合成记录' in body and '误触' in body
    assert len([e for e in data['events'] if e['type']=='attempt'])==int(not artifact)
    assert [e['toy'] for e in data['events'] if e.get('part')=='moon-box']==['jump','cone','cone','pinball','pinball']
   else:assert 'displayLevel' in body
  assert not errors,errors
  results.append(dict(artifact=artifact or 'source',catalog=levels,toys=names,touched=['jump','cone','pinball'],parentJsonCsv=True,errors=errors))
  ctx.close();print('PASS',artifact or 'source',flush=True)
 b.close()
(out/'build.json').write_text(json.dumps(results,indent=2),'utf8')
