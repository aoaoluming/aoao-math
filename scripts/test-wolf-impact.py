"""Real isolated touch: shared moving wolf, actual impact frames and live audio lifetime."""
import json,sys,wave,struct,math
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(viewport={"width":1024,"height":650},has_touch=True,is_mobile=True);pg=c.new_page();errors=[];pg.on("pageerror",lambda e:errors.append(str(e)))
 pg.add_init_script("""(()=>{window.fx=[];if(!window.AudioBufferSourceNode)return;for(const name of ['start','stop']){const old=AudioBufferSourceNode.prototype[name];AudioBufferSourceNode.prototype[name]=function(...args){window.fx.push({name,duration:this.buffer?.duration,now:performance.now(),at:args[0],ctx:this.context.currentTime});return old.apply(this,args)}}})();""")
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();cdp=c.new_cdp_session(pg)
 def state():return pg.evaluate("async()=>await(await import('./src/store.js')).openStore()")
 def xy(x,y):
  r=pg.locator('.story-math-board').bounding_box();k=min(r['width']/1000,r['height']/540);return {'x':r['x']+(r['width']-1000*k)/2+x*k,'y':r['y']+(r['height']-540*k)/2+y*k,'id':0}
 def touch(t,pt=None):cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if pt is None else [xy(*pt)]})
 def drag(a,z,cancel=False):
  touch('touchStart',a)
  for i in range(1,9):touch('touchMove',(a[0]+(z[0]-a[0])*i/8,a[1]+(z[1]-a[1])*i/8))
  touch('touchCancel' if cancel else 'touchEnd')
 def seed(level):
  pg.evaluate("""async level=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),st=await import('./src/store.js');const s=m.initial();s.muted=false;const r={id:m.uid(),level,step:0,questions:am.adventureQuestions(level,[],()=>.1),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};s.runs[r.id]=r;s.active=r.id;await st.write(s)}""",level)
  pg.reload();pg.locator('#welcome-start').tap();pg.locator(f'[data-level="{level}"]').tap()
  pg.locator('.story-math-shell').wait_for()
  if level==42:pg.locator('[data-story-route="launch"]').tap()
  pg.locator('[data-wolf]').wait_for()
 def draft():
  s=state();r=s['runs'][s['active']];ss=r['adventure']['storyMath'];return ss['actions'][f"{ss['episode']}-{ss['phase']}"]
 def snap(name):
  (out/f'{name}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8');pg.screenshot(path=out/f'{name}.png')
 def throw(angle=30):
  d=draft();touch('touchStart',(220,390));touch('touchMove',(220,445));touch('touchMove',(220,390+(d['aim']-angle)/.22));touch('touchEnd')
 rows=[];allfx=[]
 for level in [33,34,42]:
  seed(level);snap(f'{level}-entry');a=pg.locator('[data-wolf]').get_attribute('transform');pg.wait_for_timeout(650);z=pg.locator('[data-wolf]').get_attribute('transform');assert a!=z
  assert pg.locator('[data-wolf-leg]').count()==2
  snap(f'{level}-walking');before=draft()['shots'];drag((220,390),(220,440),True);assert draft()['shots']==before
  if level==33:
   throw(30);pg.wait_for_function("()=>document.querySelector('[data-wolf]').dataset.wolfLean>8",timeout=2200);snap('33-dodge');pg.wait_for_timeout(2300)
  # Prepare a low missed shot then a legal high arc, preserving original aim semantics.
  for missAngle in [50,55,60,50,55]:
   throw(missAngle);pg.wait_for_timeout(2700)
   if draft()['lastMiss']:break
  assert draft()['lastMiss'];snap(f'{level}-miss')
  seen=False
  for i in range(5):
   throw(30 if i%2==0 else 34)
   try:
    pg.wait_for_function("()=>{const e=document.querySelector('[data-wolf]');return e&&+e.dataset.wolfAge>.06&&+e.dataset.wolfAge<.3}",timeout=2300);seen=True;break
   except Exception:pass
  assert seen,(level,draft())
  snap(f'{level}-boom');pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>.3");snap(f'{level}-flying')
  pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>.85");snap(f'{level}-soot');assert pg.locator('[data-wolf-soot]').count()==1
  pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>1.25");snap(f'{level}-blink')
  pg.wait_for_function("()=>+document.querySelector('[data-wolf]').dataset.wolfAge>1.8");snap(f'{level}-shake')
  pg.wait_for_function("()=>document.querySelector('[data-wolf]').dataset.wolfAge==='-1.000'");snap(f'{level}-restored');assert pg.locator('[data-wolf-blast]').count()==0
  allfx += [{**e,'level':level} for e in pg.evaluate('fx')];s=state();assert not [e for e in s['events'] if e['type']=='attempt'];assert s['balance']==3
  rows.append({'level':level,'walks':True,'twoLegs':True,'cancelNoShot':True,'missThenHit':True,'boomFlySootRecover':True,'noMathAttemptOrSpend':True})
 # Same runtime renderer: a listening artifact, never a substitute for ear approval.
 samples=pg.evaluate("""async()=>{const {renderEffect}=await import('./src/effect-voice.js');const c=new OfflineAudioContext(1,22050,22050);renderEffect(c,c.destination,'carrot-boom',0);return Array.from((await c.startRendering()).getChannelData(0));}""")
 assert all(math.isfinite(v) for v in samples) and .01<max(map(abs,samples))<.5
 with wave.open(str(out/'boom-listening.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050);w.writeframes(struct.pack('<'+'h'*len(samples),*[round(v*32767) for v in samples]))
 fx=allfx;booms=[e for e in fx if e['name']=='start' and abs((e.get('duration') or 0)-.62)<.01];assert len(booms)>=3
 for e in booms:
  cut=[z for z in fx if z['name']=='stop' and z['level']==e['level'] and abs((z.get('duration') or 0)-.62)<.01 and e['now']<=z['now']<e['now']+610 and (z.get('at') is None or z['at']<e['ctx']+.6)]
  assert not cut,cut
 assert not errors,errors
 (out/'results.json').write_text(json.dumps({'results':rows,'boomStarts':len(booms),'boomNotCutByImmediateSpeech':True,'errors':errors,'listening':'WAV supplied; no human/audio-model listening approval'},indent=2),encoding='utf-8');b.close();print('PASS wolf motion, boom/fly/soot/recovery and live audio lifetime')
