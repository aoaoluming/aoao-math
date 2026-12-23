"""Render the actual in-game foley for listening; touch-check triggering and audio arbitration."""
import pathlib,json,wave,struct,math,sys
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
out=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else 'docs/validation-audio')
out.mkdir(parents=True,exist_ok=True)
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch(headless=True);c=b.new_context(viewport={'width':1180,'height':820},has_touch=True);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 quiet_playback(pg)
 pg.add_init_script('''(()=>{window.fxStarts=[];window.fxLevels=[];if(typeof AudioBufferSourceNode==='undefined')return;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.fxStarts.push(this.buffer?.duration);return start.apply(this,a)};const target=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(v,...a){window.fxLevels.push(v);return target.call(this,v,...a)};})();''')
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap();pg.locator('#welcome-start').wait_for(state='detached')
 if not pg.evaluate('typeof AudioContext!=="undefined" && typeof OfflineAudioContext!=="undefined"'):
  pg.locator('[data-pet-part=ear]').first.tap();assert pg.locator('.ear-react').count()==1;assert not errors,errors
  (out/(engine+'-results.json')).write_text(json.dumps({'audioSupported':False,'limitation':'This Windows WebKit runtime exposes neither AudioContext nor OfflineAudioContext; audio correctness NOT verified','petTouchWithoutAudio':'passed','errors':errors},indent=2),encoding='utf8');b.close();print('WebKit audio unavailable; graceful silent interaction passed, real Safari audio pending');sys.exit(0)
 # Offline rendering uses the identical live audio renderer, not an unrelated mock sample.
 rendered=pg.evaluate('''async()=>{const m=await import('./src/effect-voice.js');let result={};for(const kind of Object.keys(m.effectSpecs)){const c=new OfflineAudioContext(1,22050,22050);m.renderEffect(c,c.destination,kind,0);const b=await c.startRendering();result[kind]=Array.from(b.getChannelData(0));}return result;}''')
 stats={}
 for kind,samples in rendered.items():
  assert all(math.isfinite(v) for v in samples);peak=max(abs(v) for v in samples);assert 0<peak<.5,(kind,peak);assert abs(samples[0])<.001 and abs(samples[-1])<.001
  stats[kind]={'peak':round(peak,4),'rms':round(math.sqrt(sum(v*v for v in samples)/len(samples)),4)}
 if engine=='chromium':
  winter=pg.evaluate("""async()=>{
    const {walkLines,skateLines,bathLines,snowLines}=await import('./src/companion-lines.js')
    const clips=await (await fetch('./assets/audio/manifest.json')).json()
    const ctx=new OfflineAudioContext(1,24000,24000)
    const results=[]
    for(const line of [walkLines,skateLines,bathLines,snowLines].flatMap(Object.values)){
      const file=clips[line]
      const mp3=await (await fetch('./assets/audio/'+file)).arrayBuffer()
      const track=await ctx.decodeAudioData(mp3)
      const data=track.getChannelData(0)
      let peak=0,energy=0
      for(const sample of data){
        peak=Math.max(peak,Math.abs(sample));energy+=sample*sample
      }
      results.push({line,file,seconds:track.duration,peak,rms:Math.sqrt(energy/data.length)})
    }
    return results
  }""")
  assert all(0.5<clip['seconds']<12 and clip['rms']>.005 and clip['peak']<1.01 for clip in winter),winter
  (out/'moon-lines.json').write_text(json.dumps(winter,ensure_ascii=False,indent=2),encoding='utf8')
  for name,kinds in [('tuantuan-listening',['bunny-ear','bunny-face','bunny-belly','bunny-munch','bunny-content']),('actions-listening',['pickup','slide','place','return','rub','cut','press','silk']),('winter-listening',['slide','rub','duck','roll','bunny-content'])]:
   samples=[]
   for kind in kinds:samples+=rendered[kind]+[0]*5512
   with wave.open(str(out/(name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050);w.writeframes(struct.pack('<'+'h'*len(samples),*[round(v*32767) for v in samples]))
 pg.evaluate('async()=>{const s=await import("./src/audio.js");s.stop();s.mute(false);window.fxStarts=[]}')
 for part in ['ear','face','belly']:
  before=pg.evaluate('fxStarts.length');pg.locator(f'[data-pet-part="{part}"]').first.tap();pg.wait_for_timeout(50);assert pg.evaluate('fxStarts.length')>before,(part,'no animal voice');pg.wait_for_timeout(900)
 pet=pg.evaluate('fxStarts.slice()');assert any(abs(v-.44)<.01 for v in pet) and any(abs(v-.62)<.01 for v in pet)
 arbitration=pg.evaluate('''async()=>{const s=await import('./src/audio.js');s.stop();s.mute(false);const burst=Array.from({length:30},()=>s.effect('rub')).filter(Boolean).length;s.mute(true);const silent=s.effect('bunny-ear')===false;s.mute(false);const old=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return Promise.resolve()};s.say('准备好啦！点小脚印，继续出发吧。');await new Promise(r=>setTimeout(r,30));s.effect('bunny-ear');const ducked=window.fxLevels.includes(.22);s.stop();HTMLMediaElement.prototype.play=old;return {burst,silent,ducked,restored:window.fxLevels.at(-1)===1};}''')
 assert arbitration=={'burst':1,'silent':True,'ducked':True,'restored':True},arbitration
 assert not errors,errors
 (out/(engine+'-results.json')).write_text(json.dumps({'rendered':stats,'petTouchVoiceDurations':pet,'arbitration':arbitration,'errors':errors,'scope':'waveform and touch triggering, not a claim of human listening or real iPad'},indent=2),encoding='utf8');b.close();print('PASS',engine,len(stats),'rendered effects, pet touch, throttling, mute and speech ducking')
