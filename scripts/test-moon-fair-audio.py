"""Decode each new prompt and check real playback, audio sequencing, mute and exit."""
import json
import os
from pathlib import Path
import sys

from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
from moon_shelf import find_toy

out = Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
engine = sys.argv[2] if len(sys.argv)>2 else 'chromium'
url = os.environ.get("MOON_URL","http://127.0.0.1:4174/")
errors = []
manifest=json.loads(Path('assets/audio/manifest.json').read_text('utf8'))

observer = """
window.voices=[];window.mediaProblems=[];window.noteStarts=[];window.blocked=0;
document.addEventListener('audio-blocked',()=>blocked++);
const play=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){
  if(this.src){
    const clip=new URL(this.src).pathname.split("/").at(-1);
    voices.push({clip,at:performance.now()});
    const current=voices.at(-1);
    this.addEventListener('playing',()=>current.start=performance.now(),{once:true});
    this.addEventListener('pause',()=>current.pause=performance.now(),{once:true});
    this.addEventListener('error',()=>mediaProblems.push([clip,this.error?.code]),{once:true});
  }
  return play.call(this);
};
if (typeof OscillatorNode!=="undefined"){
  // Reading frequency.value before the first quantum only gives the default
  // (440 Hz). Capture the real scheduled value without changing the audio.
  const scheduled=new WeakMap(),set=AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime=function(value,time){
    scheduled.set(this,value);
    return set.call(this,value,time)
  };
  const start=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args){
    noteStarts.push([scheduled.get(this.frequency),performance.now()]);
    return start.apply(this,args)
  }
}
"""

decode = """async()=>{
 const {pages,lines}=await import('./src/moon-fair/lines.js');
 const clips=await (await fetch('./assets/audio/manifest.json')).json();
 const all=[...new Set([...Object.values(pages),...Object.values(lines).flat()])];
 const webAudio=typeof OfflineAudioContext!=='undefined';
 const ctx=webAudio&&new OfflineAudioContext(1,22050,22050);
 const rows=[];
 for(const line of all){
   const file=clips[line];
   const result={line,file};
   const response=await fetch('./assets/audio/'+file);
   if(!response.ok)throw new Error('Cannot open '+file);
   const raw=await response.arrayBuffer();
   if(webAudio){
      const audio=await ctx.decodeAudioData(raw);
      const data=audio.getChannelData(0);
      let peak=0,sum=0,clips=0;
      for(const n of data){
         peak=Math.max(peak,Math.abs(n));sum+=n*n;
         if(Math.abs(n)>=.9999)clips++;
      }
      Object.assign(result,{seconds:audio.duration,peak,rms:Math.sqrt(sum/data.length),clips});
   }
   rows.push(result);
 }
 return {webAudio,rows};
}"""


def wait_for_voice(file):
    # Poll an observed media event without page-side string evaluation. The
    # preview disallows unsafe-eval on the same routes as the production game.
    p.evaluate("""async file => {
        const until = performance.now() + 4700;
        while (voices.at(-1)?.clip !== file || !voices.at(-1)?.start) {
            if (performance.now() > until)
                throw Error(JSON.stringify({file,last:voices.at(-1),mediaProblems}));
            await new Promise(resolve => setTimeout(resolve, 16));
        }
    }""", file)


def tap(key):
    find_toy(p,key).tap()


def home():
    p.locator('[data-act=home]').tap()


def board_tap(x,y):
    a,b=p.locator('.toy-board').evaluate(
        "(e,[x,y])=>{let m=e.getScreenCTM();return [m.e+x*m.a,m.f+y*m.d]}",[x,y])
    p.touchscreen.tap(a,b)


def run():
    p.goto(url)
    p.locator('#welcome-start').tap()
    result=p.evaluate(decode)
    p.evaluate("async()=>{(await import('./src/audio.js')).stop();voices=[]}")
    for c in result['rows']:
        if result['webAudio']:
            assert 0.5<c['seconds']<9 and .025<c['rms']<.25 and c['peak']<1.01 and not c['clips'],c
        p.evaluate("async text=>{const m=await import('./src/audio.js');void m.say(text)}",c['line'])
        wait_for_voice(c['file'])
    result['playing']=p.evaluate("voices.filter(v=>v.start).length")
    assert result['playing']==len(result['rows'])
    p.evaluate("async()=>{(await import('./src/audio.js')).stop();voices=[];noteStarts=[]}")
    p.locator('[data-act=pet-toys]').tap()
    # The shelf module loads on the first visit. Wait for its page controls
    # before looking up a toy which may be on a later page.
    p.locator('.toy-shelf').wait_for()
    tap('echo')
    tap('hear')
    wait_for_voice(manifest[p.locator('.moon-box p').inner_text()])
    assert p.evaluate("voices.at(-1).clip")==manifest[p.locator('.moon-box p').inner_text()]
    p.evaluate("noteStarts=[]")
    board_tap(149,146)
    p.wait_for_timeout(915)
    wait_for_voice(manifest['点大萤火虫，看看谁先亮。'])
    p.wait_for_timeout(970)
    wait_for_voice(manifest['照着刚才的顺序，点小萤火虫。'])
    result['echo']=p.evaluate("({notes:noteStarts.length,afterDemonstration:noteStarts.every(n=>n[1]<voices.at(-1).at)})")
    if result['webAudio']:
        assert result['echo']['notes']>=2 and result['echo']['afterDemonstration']
    tap("shelf")
    tap("score")
    for x,y in [(305,260),(445,125),(585,395),(725,260),(865,125)]:
        board_tap(x,y)
    p.wait_for_timeout(220)
    p.evaluate("noteStarts=[]")
    board_tap(117,410)
    p.wait_for_timeout(2490)
    result['scoreNotes']=p.evaluate("noteStarts.map(n=>Math.round(n[0]))")
    if result['webAudio']:
        assert result['scoreNotes']==[392,523,262,392,523],result['scoreNotes']
    board_tap(117,410)
    p.wait_for_timeout(140)
    home()
    count=p.evaluate("noteStarts.length")
    p.wait_for_timeout(814)
    assert p.evaluate("noteStarts.length")==count
    p.locator('[data-act=mute]').tap()
    p.wait_for_timeout(210)
    before=p.evaluate('[voices.length,noteStarts.length]')
    p.locator('[data-act=pet-toys]').tap()
    p.locator('.toy-shelf').wait_for()
    tap('hear')
    tap('harp')
    tap('hear')
    board_tap(313,265)
    p.wait_for_timeout(743)
    assert p.locator('.toy-board').get_attribute('data-done')=='true'
    assert before==p.evaluate('[voices.length,noteStarts.length]')
    assert not p.evaluate('blocked||mediaProblems.length'),p.evaluate('mediaProblems')
    assert not errors,errors
    result.update(engine=engine,mute=True,stopsOnExit=True,errors=errors)
    (out/(engine+'.json')).write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
    print('PASS',engine,result['playing'],'decoded',result['webAudio'],result['echo'],result['scoreNotes'],flush=True)


with sync_playwright() as pw:
    browser=getattr(pw,engine).launch()
    ctx=browser.new_context(has_touch=True,is_mobile=True,viewport=dict(width=1024,height=650))
    quiet_playback(ctx)
    p=ctx.new_page()
    p.set_default_timeout(4700)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script(observer)
    try:
        run()
    finally:
        browser.close()
