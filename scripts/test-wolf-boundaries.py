import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 # Transformed actual SVG bounds across patrol endpoints, dodge and every reaction phase.
 bounds=pg.evaluate("""async()=>{const m=await import('./src/wolf-play.js');let boxes=[];const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 1000 540');svg.style.cssText='position:fixed;top:0;left:0;width:1000px;height:540px;visibility:hidden';document.body.append(svg);for(const time of [0,1.2,2.4,3.6])for(const dodge of [0,1])for(let age=-.1;age<=2.15;age+=.05){svg.innerHTML=m.wolfArt(m.wolfPose(time,dodge),age);const r=svg.getBBox();boxes.push({time,dodge,age,x:r.x,y:r.y,right:r.x+r.width,bottom:r.y+r.height});}svg.remove();return boxes;}""")
 bad=[x for x in bounds if x['x']<0 or x['y']<20 or x['right']>1000 or x['bottom']>540];assert not bad,bad[:2]
 for width,height in [(1024,650),(1024,768),(1180,820),(1366,1024)]:
  pg.set_viewport_size({'width':width,'height':height})
  pg.evaluate("""async()=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=true;const r={id:m.uid(),level:33,step:0,questions:am.adventureQuestions(33,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(33)};s.runs[r.id]=r;s.active=r.id;await st.write(s)}""")
  pg.reload();pg.locator('#welcome-start').tap();pg.locator('[data-level="33"]').tap();pg.locator('.story-math-shell').wait_for();pg.wait_for_timeout(120)
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  pg.screenshot(path=out/f'{engine}-{width}-{height}.png')
  pg.locator('[data-story-home]').tap();pg.locator('.home').wait_for();assert pg.locator('.story-math-board').count()==0
 assert not errors,errors
 (out/f'{engine}-results.json').write_text(json.dumps({'engine':engine,'transformedPoseSamples':len(bounds),'minTop':min(x['y'] for x in bounds),'maxRight':max(x['right'] for x in bounds),'maxBottom':max(x['bottom'] for x in bounds),'fourLandscapeSizes':True,'touchHomeCleanup':True,'errors':errors,'audio': 'not a listening approval; Windows WebKit has no Web Audio'},indent=2),encoding='utf-8');b.close();print('PASS',engine,'wolf pose bounds and four touch layouts')
