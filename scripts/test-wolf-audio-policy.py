import json,sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('docs/validation-wolf/audio-policy');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();c=b.new_context(has_touch=True);pg=c.new_page()
 quiet_playback(pg)
 pg.add_init_script("""(()=>{window.manualFxStops=0;const stop=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.stop=function(at){if(at===undefined)window.manualFxStops++;return stop.apply(this,arguments)}})()""")
 pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 result=pg.evaluate("""async()=>{const s=await import('./src/audio.js'),manifest=await(await fetch('./assets/audio/manifest.json')).json(),text=Object.keys(manifest)[0],old=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return Promise.resolve()};s.stop();s.mute(false);let n=manualFxStops;const boom=s.effect('carrot-boom');s.say(text,{preserveEffects:true});s.stopSpeech();const preserved=manualFxStops===n;s.mute(true);const mutedStops=manualFxStops>n;const mutedNoNew=s.effect('carrot-boom')===false;s.mute(false);s.effect('carrot-boom');n=manualFxStops;s.say(text);const defaultSayStillStops=manualFxStops>n;s.stop();s.mute(false);const first=s.effect('carrot-boom'),second=s.effect('carrot-boom');n=manualFxStops;Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));const backgroundStops=manualFxStops>n;delete document.hidden;s.stop();HTMLMediaElement.prototype.play=old;return {boom,preserved,mutedStops,mutedNoNew,defaultSayStillStops,throttled:first&&!second,backgroundStops};}""")
 assert all(result.values()),result;(out/'results.json').write_text(json.dumps(result,indent=2),'utf-8');b.close();print('PASS wolf audio preservation, default speech behavior, mute, throttle and background cleanup')
