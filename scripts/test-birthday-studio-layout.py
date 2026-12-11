import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);engine=sys.argv[2] if len(sys.argv)>2 else 'chromium';rows=[]
with sync_playwright() as p:
 b=getattr(p,engine).launch()
 for w,h in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
  r=pg.locator('[data-act="birthday"]').bounding_box();assert r['height']>=44 and r['y']+r['height']<=h;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth');pg.locator('[data-act="birthday"]').tap();modal=pg.locator('.modal').bounding_box();assert modal['y']>=0 and modal['y']+modal['height']<=h+1;pg.locator('#party-close').tap()
  for phase in ['decorate','candles','done']:
   pg.evaluate("async(phase)=>{const m=await import('./src/model.js'),st=await import('./src/store.js'),pm=await import('./src/party-model.js');const s=m.initial();s.balance=60;m.startParty(s,'birthday');const d=pm.partyPlay(s.party);d.phase=phase;d.fruit=[{kind:0,x:450,y:330}];d.icing=[{x:500,y:320,color:1}];if(phase==='done'){pm.completeParty(s);d.giftOpen=true;d.gifts=[0,1,null];}await st.write(s);}",phase)
   pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-act="birthday"]').tap();pg.locator('.rabbit-party-board').wait_for()
   selectors=['.party-play-tools button','.party-play-footer button','[data-act="home"]']+(['[data-fruit-source]','[data-cream-color]','[data-play="cream-bag"]','[data-play="sponge"]'] if phase=='decorate' else ['[data-gift]'] if phase=='done' else [])
   for sel in selectors:
    for r in pg.locator(sel).evaluate_all('(es)=>es.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})'):
     assert r['w']>=44 and r['h']>=44,(engine,w,h,phase,sel,r)
     assert r['x']>=-1 and r['y']>=-1 and r['x']+r['w']<=w+1 and r['y']+r['h']<=h+1,(engine,w,h,phase,sel,r)
   pg.locator('[data-party-theme]').tap();assert pg.evaluate('getSelection().toString()')=='';assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1')
   pg.screenshot(path=out/f'{w}-{h}-{phase}.png');(out/f'{w}-{h}-{phase}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
  rows.append({'engine':engine,'viewport':[w,h],'stages':3,'homeBirthdayVisible':True,'targets44':True,'noOverflow':True});c.close()
 b.close();(out/'results.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print('PASS',rows)
