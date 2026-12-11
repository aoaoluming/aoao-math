import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);pg=c.new_page();pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();cdp=c.new_cdp_session(pg);rows=[]
 def data():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def run():
  s=data();return s['runs'][s['active']]
 def seed(level):
  pg.evaluate('''async level=>{const m=await import('./src/model.js'),a=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;s.balance=40;const r={id:m.uid(),level,questions:a.adventureQuestions(level,[],()=>0),step:0,startedAt:new Date().toISOString(),adventure:a.newAdventure(level)};r.adventure.family.phase='math';s.runs[r.id]=r;s.active=r.id;await st.write(s)}''',level);pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for()
 def pt(x,y,i=0):
  r=pg.locator('.family-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':i,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
 def t(kind,*ps):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[pt(*v) for v in ps]})
 def drag(a,z):t('touchStart',a);t('touchMove',z);t('touchEnd');pg.wait_for_timeout(130)
 for level in range(64,74):
  seed(level);before=data();src=(390,235) if level==67 else (342,400);dest=(440,439) if level==67 else (580,205) if level in [66,70] else (580,420)
  t('touchStart',src);t('touchMove',dest);t('touchCancel');pg.wait_for_timeout(100);assert data()==before
  t('touchStart',src);t('touchMove',dest,(930,416,1));t('touchCancel');pg.wait_for_timeout(100);assert data()==before
  drag(src,dest);d=run()['adventure']['family']['math']['0'];assert not [e for e in data()['events'] if e['type']=='attempt']
  val=(390,370) if level==67 else (433,167) if level in [66,70] else (480,365)
  t('touchStart',val);t('touchEnd');pg.wait_for_timeout(100);assert run()['adventure']['family']['math']['0']==d
  drag(val,(390,285) if level==67 else (342,450));d=run()['adventure']['family']['math']['0'];assert d['split'][0]==-1 if level==67 else not d['values']
  # A failed explicit submit cannot survive via background save or create a reward.
  before=data();pg.evaluate("()=>{const old=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){IDBObjectStore.prototype.put=old;throw Error('synthetic family save failure')}}")
  t('touchStart',(930,416));t('touchEnd');pg.locator('.saving-error').wait_for();pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}");pg.wait_for_timeout(100);assert data()==before;assert data()['balance']==40
  pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for();assert run()['questions']==before['runs'][before['active']]['questions'];rows.append({'level':level,'cancelAndMultitouchNoAttempt':True,'tapCountsNoRemoval':True,'dragBackAdjusts':True,'saveFailureGate':True});print('PASS safety',level,flush=True)
 (out/'results.json').write_text(json.dumps(rows,indent=2),'utf-8');b.close()
