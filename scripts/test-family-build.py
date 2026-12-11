import json,subprocess,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
code="import {initial,uid} from './src/model.js';import {adventureQuestions,newAdventure} from './src/adventure-model.js';console.log(JSON.stringify(Array.from({length:10},(_,i)=>{const s=initial();s.muted=true;const level=64+i,r={id:uid(),level,step:0,questions:adventureQuestions(level,[],()=>0),startedAt:new Date().toISOString(),settled:false,adventure:newAdventure(level)};r.adventure.family.phase='math';s.runs[r.id]=r;s.active=r.id;return s})));"
fixtures=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],encoding='utf-8'));rows=[]
if len(sys.argv)>2:fixtures=[s for s in fixtures if s['runs'][s['active']]['level'] in list(map(int,sys.argv[2].split(',')))]
with sync_playwright() as p:
 b=p.chromium.launch()
 for artifact in ['dist','release']:
  c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True);pg=c.new_page();cdp=c.new_cdp_session(pg);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  def pt(x,y):
   r=pg.locator('.family-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'id':0,'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k}
  def t(kind,z=None):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if z is None else [pt(*z)]})
  for s in fixtures:
   r=s['runs'][s['active']];level=r['level'];q=r['questions'][0];pg.goto(f'http://127.0.0.1:4174/{artifact}/index.html');pg.locator('#welcome-start').tap()
   pg.evaluate('''async s=>await new Promise((resolve,reject)=>{const request=indexedDB.open('aoao-math',1);request.onsuccess=()=>{const db=request.result,tx=db.transaction('save','readwrite');tx.objectStore('save').put(s,'main');tx.oncomplete=()=>{db.close();resolve()};tx.onerror=reject}})''',s)
   pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap();pg.locator('.family-board').wait_for()
   for i in range(q['a'] if q['type']=='equal' else q['answer']):
    start=(390+i*65,235) if q['type']=='equal' else (342,400);end=((440 if i<q['answer'] else 735),439) if q['type']=='equal' else (580,205 if q['type']=='missing' else 420)
    t('touchStart',start);t('touchMove',end);t('touchEnd');pg.wait_for_timeout(80)
   t('touchStart',(930,416));t('touchEnd');pg.wait_for_timeout(150);assert not pg.locator('[data-family-confirm]').count();assert pg.locator('[data-family-role]').count()>0
   pg.screenshot(path=out/f'{artifact}-{level}-math-changes-scene.png');pg.locator('[data-family-home]').tap();pg.wait_for_timeout(80);assert pg.locator('[data-level]').count()>0;rows.append({'artifact':artifact,'level':level,'touchMathToAction':True,'returnHome':True})
  assert not errors,errors;c.close()
 b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),'utf-8');print('PASS',len(fixtures),'family games dist/release touch math and return')
