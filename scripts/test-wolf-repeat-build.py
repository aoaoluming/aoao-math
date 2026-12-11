import json,subprocess,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/validation-wolf-repeat/build');out.mkdir(parents=True,exist_ok=True)
code="import {initial,uid} from './src/model.js';import {storyMathDraft} from './src/story-math-model.js';import {adventureQuestions,newAdventure} from './src/adventure-model.js';const s=initial();s.muted=false;const r={id:uid(),level:33,step:0,questions:adventureQuestions(33,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:newAdventure(33)};const d=storyMathDraft(r.questions[0]);d.beads=r.questions[0].answer;d.solved=true;r.adventure.storyMath={version:1,episode:0,phase:'action',math:{0:d},actions:{},routes:[]};s.runs[r.id]=r;s.active=r.id;console.log(JSON.stringify(s));"
fixture=out/'synthetic-fixture.json';fixture.write_text(subprocess.check_output(['node','--input-type=module','-e',code],encoding='utf-8'),'utf-8');rows=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for artifact in ['dist','release']:
  c=b.new_context(viewport={'width':1024,'height':650},has_touch=True,is_mobile=True,accept_downloads=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.add_init_script("""(()=>{window.booms=0;const f=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(Math.abs((this.buffer?.duration||0)-.62)<.01)window.booms++;return f.apply(this,a)}})()""")
  pg.goto(f'http://127.0.0.1:4174/{artifact}/index.html');pg.locator('#welcome-start').tap();pg.locator('[data-act="parent-gate"]').tap();pg.locator('#gate-input').fill('家长');pg.locator('#gate-enter').tap();pg.locator('#import-file').set_input_files(str(fixture));pg.locator('#yes').wait_for()
  with pg.expect_download():pg.locator('#yes').tap()
  pg.locator('#yes').wait_for(state='detached');pg.locator('[data-act="home"]').tap();pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="33"]').tap();pg.locator('.story-math-shell').wait_for();pg.screenshot(path=out/f'{artifact}-entry.png');cdp=c.new_cdp_session(pg)
  def pt(x,y):
   r=pg.locator('.story-math-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k,'id':0}
  for repeat in range(2):
   assert pg.locator('[data-story="aim"]').count()==1
   for t,z in [('touchStart',pt(220,390)),('touchMove',pt(220,445)),('touchMove',pt(220,390)),('touchEnd',None)]:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if z is None else [z]})
   pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>.3",timeout=3000);pg.wait_for_function("()=>document.querySelector('[data-wolf]').dataset.wolfAge==='-1.000'")
  pg.screenshot(path=out/f'{artifact}-after-two.png');assert pg.evaluate('booms')==2;assert pg.locator('[data-story="aim"]').count()==1;assert not errors,errors
  rows.append({'artifact':artifact,'twoFormalHits':True,'twoBooms':True,'aimRemains':True,'errors':errors});c.close()
 b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2),'utf-8');print('PASS wolf dist and standalone release touch/audio trigger smoke')
