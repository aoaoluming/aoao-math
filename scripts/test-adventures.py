import json, pathlib
from playwright.sync_api import sync_playwright
OUT=pathlib.Path('docs/validation-v2');OUT.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 context=browser.new_context(viewport={'width':1180,'height':820},has_touch=True,device_scale_factor=1)
 page=context.new_page();errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 def welcome():page.locator('#welcome-start').click()
 def click(a):page.locator('[data-world="'+a+'"]').click()
 def screenshot(name):page.screenshot(path=str(OUT/(name+'.png')))
 def begin(level):
  page.locator(f'[data-level="{level}"]').click();click('bag');page.locator('[data-choice="1"]').click()
  if level==2:
   for part in ['roof','wheels','sign']:
    page.locator(f'[data-part="{part}"]').drag_to(page.locator(f'[data-socket="{part}"]'),force=True)
   screenshot('workshop');click('next');return
  if level==3:
   page.locator('.kitchen-canvas').wait_for()
   box=page.locator('.world-stage').bounding_box()
   def pos(x,y):return (box['x']+x/1000*box['width'],box['y']+y/600*box['height'])
   for y in range(190,410,35):
    page.mouse.move(*pos(210,y));page.mouse.down();page.mouse.move(*pos(600,y),steps=24);page.mouse.up()
   page.locator('.kitchen-tool-next').click()
   for x in [230,500,770]:
    page.mouse.move(*pos(x-60,240));page.mouse.down();page.mouse.move(*pos(x+60,360),steps=12);page.mouse.up()
   page.locator('.kitchen-tool-next').click()
   for i,x in enumerate([300,430,530]):
    b=page.locator(f'[data-fruit="{i}"]').bounding_box();page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);page.mouse.down();page.mouse.move(*pos(x,270),steps=12);page.mouse.up()
   screenshot('cake');click('next');return
  if level==1:
   box=page.locator('.direct-map').bounding_box()
   page.locator('.direct-map').tap(position={'x':box['width']*.40,'y':box['height']*.65});page.wait_for_timeout(1000);screenshot('map')
   page.locator('.direct-map').tap(position={'x':box['width']*.82,'y':box['height']*.21});page.wait_for_timeout(1700)
 def qs():return page.evaluate("async()=>{const s=await(await import('./src/store.js')).openStore();return s.runs[s.active].questions}")
 def countPlus(n):
  for _ in range(n):page.locator('.fill-supply [data-fill-source]').drag_to(page.locator('.count-tray'))
 def confirm():click('confirm');page.wait_for_timeout(250);click('confirm')
 page.goto('http://127.0.0.1:4174');welcome();screenshot('home')
 page.locator('.bunny-ear.left').click();page.wait_for_timeout(400);screenshot('pet-ear')
 page.locator('.pet-carrot-basket').drag_to(page.locator('.rabbit-button'));page.wait_for_timeout(1250);screenshot('pet-eating');page.wait_for_timeout(2400)
 begin(1);page.locator('canvas').click(position={'x':350,'y':220});page.locator('canvas').click(position={'x':850,'y':300});page.wait_for_timeout(1200);screenshot('pond');click('next')
 countPlus(qs()[0]['answer']-qs()[0]['initial']-1);click('confirm');page.wait_for_timeout(250)
 page.reload();welcome();page.locator('[data-level="1"]').click();assert int(page.locator('.count-tray strong').inner_text())==qs()[0]['answer']-1
 countPlus(1);screenshot('math-fill');confirm();click('windmill');click('next')
 for i in range(2):
  for _ in range(qs()[1]['answer']):page.locator('.shared-tray [data-from]').first.drag_to(page.locator(f'[data-bowl="{i}"]'))
 screenshot('math-split');confirm();page.wait_for_timeout(500);click('home-final')
 begin(2);page.locator('[data-passenger]').first.wait_for()
 for b in page.locator('[data-passenger]').all():b.click()
 screenshot('bus');click('horn');click('next');page.locator(f'[data-number="{qs()[0]["answer"]}"]').click();confirm()
 page.locator('.road-canvas').wait_for();box=page.locator('.world-stage').bounding_box();page.mouse.move(box['x']+250,box['y']+box['height']/2);page.mouse.down()
 for i in range(48):
  page.mouse.move(box['x']+250,box['y']+box['height']*(.4 if i%2 else .65),steps=3);page.wait_for_timeout(1000)
  if i==6:screenshot('driving')
  if page.locator('[data-world="next"]').count():break
 page.mouse.up();click('next')

 for _ in range(qs()[1]['initial']-qs()[1]['answer']):page.locator('.wants-off').last.click()
 click('next');page.locator(f'[data-number="{qs()[1]["answer"]}"]').click();confirm();countPlus(qs()[2]['answer']-qs()[2]['initial']);confirm();page.wait_for_timeout(400);click('ride');page.wait_for_timeout(400);click('home-final')
 begin(3);page.locator('[data-balloon="1"]').click();page.locator('[data-balloon="2"]').click();page.wait_for_timeout(1700);screenshot('garden');click('candle');click('next');page.locator(f'[data-number="{qs()[0]["answer"]}"]').click();screenshot('hidden');confirm();click('bell');click('next')
 for i in range(3):
  for _ in range(qs()[1]['answer']):page.locator('.shared-tray [data-from]').first.drag_to(page.locator(f'[data-bowl="{i}"]'))
 screenshot('birthday-split');confirm();page.wait_for_timeout(500);click('candle');click('home-final')
 page.wait_for_timeout(300)
 state=page.evaluate('''async()=>{const db=await new Promise(res=>{let r=indexedDB.open('aoao-math',1);r.onsuccess=()=>res(r.result)});return await new Promise(res=>{let r=db.transaction('save').objectStore('save').get('main');r.onsuccess=()=>res(r.result)})}''')
 assert len(state['completed'])==3,state['completed']
 assert state['balance']==18,state['balance']
 attempts=[e for e in state['events'] if e['type']=='attempt']
 assert len(attempts)==8,len(attempts)
 assert sum(e['correct'] for e in attempts)==7
 assert attempts[0]['correct']==False and attempts[1]['attemptNumber']==2
 assert len([x for x in state['ledger'] if x['amount']>0])==4
 for width,height in [(1024,768),(1180,820),(1366,1024)]:
  page.set_viewport_size({'width':width,'height':height});screenshot(f'home-{width}')
 assert not errors,errors
 (OUT/'browser-results.json').write_text(json.dumps({'errors':errors,'attempts':len(attempts),'completed':state['completed'],'balance':state['balance'],'checks':['all levels','wrong retry refresh','feeding','branch return','rewards once','split manipulations']},ensure_ascii=False,indent=2),encoding='utf8')
 print('PASS',len(attempts),'attempts, balance',state['balance'])
 browser.close()
