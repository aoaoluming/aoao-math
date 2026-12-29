"""Local speech scheduling in isolated, muted contexts. Never changes OS settings."""
from pathlib import Path
import sys
from adventure_replay import game, record
from quiet_playback import quiet_playback


def check(browser, url):
    ctx = browser.new_context(has_touch=True)
    quiet_playback(ctx, record_prompts=True)
    errors = []
    page = ctx.new_page()
    page.on('pageerror', lambda problem: errors.append(str(problem)))
    page.goto(url + 'style.css')  # load only the audio module on this origin
    try:
        result = page.evaluate("""async () => {
          const fetchLocal=window.fetch.bind(window);
          const dict=await (await fetchLocal('./assets/audio/manifest.json')).json();
          const {adventureQuestionVariants:draw}=await import('./src/adventure-model.js');
          const {voicePlan}=await import('./src/voice-plan.js');
          const prompt=draw(123)[0][1].prompt;
          const target=draw(172)[0][1].prompt;
          // This prompt now has its own continuous take. Simulate an old
          // catalogue to still exercise interrupted multi-part playback.
          const fullTake=dict[prompt];
          if(!fullTake)throw Error('whole recording is missing');
          delete dict[prompt];
          const series=voicePlan(prompt,dict);
          const whole=dict[target];
          const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
          const played=[];
          const play=HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play=function(...args){
            played.push(this);
            this.playbackRate=3;
            return play.apply(this,args);
          };
          const rows=[];
          let resolveManifest,requests=0;
          window.fetch=path=>{
            if(!String(path).endsWith('/assets/audio/manifest.json'))throw Error('unexpected request');
            requests++;
            return new Promise(ok=>resolveManifest=()=>ok({ok:true,json:async()=>dict}));
          };
          const sound=await import('./src/audio.js');
          sound.mute(true);
          await sound.say(target);
          if(requests)throw Error('loaded catalogue on import or when muted');
          sound.mute(false);
          const validate=(title,expected,utterances=[])=>{
            const actual=__clips.splice(0);
            const tts=(window.__prompts||[]).splice(0);
            const stopped=played.splice(0).every(a=>a.muted && (a.paused||a.ended));
            if(JSON.stringify(expected)!==JSON.stringify(actual) || !stopped ||
                JSON.stringify(tts.map(u=>u.text))!==JSON.stringify(utterances) ||
                tts.some(u=>u.lang!=="zh-CN"))
              throw Error(JSON.stringify({title,actual,expected,stopped,tts,utterances}));
            rows.push({title,clips:actual,tts:tts.length,stopped});
          };
          if(series.length!==3 || !whole) throw Error("missing local clips");
          const stale=sound.say(target);
          const cold=sound.say(prompt);
          await wait(120);
          if(__clips.length || window.__prompts?.length) throw Error("spoke before catalog loaded");
          if(requests!==1)throw Error('simultaneous prompts must share one catalogue request');
          window.fetch=fetchLocal;
          resolveManifest();
          await Promise.all([cold,stale]);
          validate("cold local, three sentences",series);
          // Fire interruptions from the first clip's real playing event.
          // Under load even a short wall-clock timer can fire on clip two.
          const begin=async()=>{
            const pending=sound.say(prompt);
            const a=played.at(-1);
            await Promise.race([
              new Promise(ok=>a.addEventListener("playing",ok,{once:true})),
              pending.then(()=>{throw Error("no playing event")})
            ]);
            if(a.paused||a.ended||a!==played.at(-1))throw Error("missed first clip");
            return {pending};
          };
          const {pending:old}=await begin();
          const {pending:again}=await begin();
          await Promise.all([old,again,sound.say(target)]);
          validate("replay then change",[series[0],series[0],whole]);
          for(const trigger of ['mute','pagehide','visibilitychange','stop']){
            const {pending}=await begin();
            if(trigger==='mute'){
              sound.mute(true);
              await sound.say(target);
              sound.mute(false);
            } else if(trigger==='stop') sound.stopSpeech();
            else if(trigger==='pagehide') window.dispatchEvent(new Event('pagehide'));
            else {
              Object.defineProperty(document,'hidden',{value:true,configurable:true});
              document.dispatchEvent(new Event('visibilitychange'));
              delete document.hidden;
            }
            await pending;
            await wait(80);
            validate(trigger,[series[0]]);
          }
          const fallback="换一张图，调一调。旧存档里的题目。让这么多星星亮起来。";
          const hasTts=!!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
          await sound.say(fallback);
          validate("one missing sentence",[],hasTts?[fallback]:[]);
          // A bad media resource must not schedule the remaining two parts.
          const original=dict["换一张图，调一调。"];
          dict["换一张图，调一调。"]="invalid-test-clip.mp3";
          await sound.say(prompt);
          validate("bad local resource",["invalid-test-clip.mp3"],hasTts?[prompt]:[]);
          dict["换一张图，调一调。"]=original;
          const middle="空格里该放几颗星星？";
          const second=dict[middle];
          dict[middle]="bad-middle.mp3";
          await sound.say(prompt);
          validate("bad second resource",[series[0],"bad-middle.mp3"],hasTts?[prompt]:[]);
          dict[middle]=second;
          // Exercise the watchdog deterministically, including a callback
          // already on the event queue when stopSpeech runs.
          const timer=window.setTimeout;
          let expire;
          window.setTimeout=(callback,ms,...rest)=>{
            if(ms===20000)expire=callback;
            return timer(callback,ms,...rest);
          };
          const {pending:slow}=await begin();
          expire();
          await slow;
          validate("media timeout",[series[0]],hasTts?[prompt]:[]);
          const {pending:late}=await begin();
          sound.stopSpeech();
          expire();
          await late;
          await wait(80);
          validate("cancel just before timeout",[series[0]]);
          window.setTimeout=timer;
          if(hasTts) {
            // Run only against this context's silent synthesizer. A device
            // can list a non-Mandarin Chinese voice first.
            const hk={lang:"zh-HK",name:"Cantonese",default:true};
            const zh={lang:"zh-CN",name:"Mandarin",default:true};
            const original={lang:"zh-Hans-CN",name:"Microsoft Xiaoxiao"};
            const builtIn=window.speechSynthesis;
            Object.defineProperty(window,"SpeechSynthesisUtterance",{
              value:class { constructor(text){this.text=text} },configurable:true
            });
            for(const [voices,expected] of [[[hk,zh,original],original],[[hk,zh],zh],[[hk],null]]){
              let actual;
              builtIn.getVoices=()=>voices;
              builtIn.speak=u=>{actual=u.voice;u.onend()};
              await sound.say(fallback);
              if(actual!==expected)throw Error("wrong Mandarin fallback");
              validate("selected "+(expected?.name||"zh-CN by language"),[]);
            }
            Object.defineProperty(window,"speechSynthesis",{value:undefined});
          }
          await sound.say(target);
          validate("no device speech",[whole]);
          await sound.say(prompt);
          validate("replay after errors",series);
          // The same filename may still be cached with yesterday's voice.
          dict[prompt]=fullTake;
          for(const line of [prompt,"拉住小鸟，往左下拉，松手发射！","小鸟回来啦，再试一次！"]){
            await sound.say(line);
            const url=new URL(played[0].src);
            if(!url.searchParams.get("voice"))throw Error("unversioned voice clip");
            validate("restored whole take",[dict[line]]);
          }
          return {hasTts,rows};
        }""")
        assert not errors, errors
        return result
    finally:
        ctx.close()


if __name__ == '__main__':
    path = Path(sys.argv[1])
    path.mkdir(parents=True, exist_ok=True)
    engine = sys.argv[2] if len(sys.argv)>2 else 'chromium'
    with game(engine) as (browser, base):
        output=check(browser, base)
        record(path, output)
        print(engine, len(output['rows']), 'PASS', 'device speech stub', output['hasTts'])
