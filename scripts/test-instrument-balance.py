"""Measure the game's existing voices and individual instrument sounds, with no speaker output."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import sys

from playwright.sync_api import sync_playwright
from quiet_playback import quiet_playback


class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def measure(page, base):
    page.goto(base + '/index.html')
    # Decode the exact Mandarin instructions for the music scenes. No player data.
    reference = page.evaluate("""async () => {
      const {lines} = await import('./src/moon-fair/lines.js')
      const {companionLines,walkLines,skateLines}=await import('./src/companion-lines.js')
      const {familyLines}=await import('./src/family-games-model.js')
      const {dockStories}=await import('./src/dock-model.js')
      const {playroomStories}=await import('./src/playroom-model.js')
      const manifest=await (await fetch('assets/audio/manifest.json')).json()
      const samples=[companionLines.music,walkLines.music,skateLines.voice,familyLines.music,
         playroomStories[17].intro, dockStories[85].free,dockStories[87].action,
         ...['harp','band','echo','score','puppet'].flatMap(k=>lines[k])]
      const decoder=new OfflineAudioContext(1,48000,48000)
      const rows=[]
      for(const text of new Set(samples)){
        if(!manifest[text])throw Error('no voice '+text)
        const bytes=await (await fetch('assets/audio/'+manifest[text])).arrayBuffer()
        const buf=await decoder.decodeAudioData(bytes)
        const data=buf.getChannelData(0)
        let power=0,peak=0
        for(const v of data){power+=v*v;peak=Math.max(peak,Math.abs(v))}
        rows.push({text,seconds:+buf.duration.toFixed(2),rmsDb:+(10*Math.log10(power/data.length)).toFixed(2),peak:+peak.toFixed(4)})
      }
      return rows
    }""")
    # Offline render each *existing* sound separately through the real live mixer.
    # Nothing from these measurements is played or saved as audio.
    page.evaluate("""() => {
      window.__AOAO_AUDIO__={probe:'ignored.mp3'}
      window.Audio=class { play(){ return Promise.resolve() } pause(){} }
      window.AudioContext=class {
        constructor(){
          const ctx=new OfflineAudioContext(1,48000,48000)
          ctx.resume=()=>Promise.resolve()
          window.probe=ctx
          return ctx
        }
      }
    }""")
    rows = page.evaluate("""async () => {
      const sounds=[...Array.from({length:6},(_,i)=>'family-note-'+i),
        ...Array.from({length:3},(_,i)=>'moon-note-'+i),'press','pop','cut','pickup']
      const rows=[]
      for(const mode of ['solo','guidance','after','normal-effect']){
        for(const sound of sounds){
          if(mode==='normal-effect' && sound.includes('note'))continue
          const channel=await import('./src/audio.js?check='+rows.length)
          channel.unlock()
          const ctx=window.probe
          const speaking=mode==='guidance'||mode==='after'
          if(speaking)void channel.say('probe')
          const pause=ctx.suspend(.19)
          const render=ctx.startRendering()
          await pause
          if(mode==='after'){
            channel.stopSpeech()
            const pauseAgain=ctx.suspend(.39)
            await OfflineAudioContext.prototype.resume.call(ctx)
            await pauseAgain
          }
          const start=Math.round(ctx.currentTime*ctx.sampleRate)
          const play=mode==='normal-effect'||sound.includes('note-')?channel.effect:(channel.instrument??channel.effect)
          if(!play(sound))throw Error('sound unavailable '+sound)
          await OfflineAudioContext.prototype.resume.call(ctx)
          const data=(await render).getChannelData(0)
          let peak=0,energy=0
          const samples=Math.round(.23*ctx.sampleRate)
          for(const v of data.subarray(start,start+samples)){peak=Math.max(peak,Math.abs(v));energy+=v*v}
          rows.push({mode,sound,rmsDb:+(10*Math.log10(energy/samples)).toFixed(2),peak:+peak.toFixed(4)})
          channel.stop()
        }
      }
      return rows
    }""")
    import statistics
    typical = round(statistics.median(r['rmsDb'] for r in reference), 2)
    differences = {mode: round(statistics.median(
        r['rmsDb'] for r in rows if 'note-' in r['sound'] and r['mode']==mode)-typical, 2)
        for mode in ('solo','guidance','after')}
    return dict(voiceMedianDbFS=typical, noteMinusVoiceDb=differences, instructions=reference, measurements=rows)


def main():
    output = Path(sys.argv[1])
    output.parent.mkdir(exist_ok=True, parents=True)
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(('127.0.0.1',0), partial(Files,directory=str(root))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch()
        try:
            context = browser.new_context()
            quiet_playback(context)
            result = measure(context.new_page(), f'http://127.0.0.1:{server.server_port}')
            levels = result['noteMinusVoiceDb']
            assert -4 <= levels['solo'] <= 0,levels
            assert -8 <= levels['guidance'] <= -3,levels
            assert abs(levels['after']-levels['solo'])<.1,levels
            measured = {(row["mode"],row["sound"]):row for row in result['measurements']}
            for key in ('press','pop','cut','pickup'):
                lift = measured[('solo',key)]['rmsDb']-measured[('normal-effect',key)]['rmsDb']
                assert 12 < lift < 18, (key,lift)
            assert all(0<r["peak"]<.4 for r in result["measurements"])
            output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n','utf8')
            print('Voice median dBFS:',result['voiceMedianDbFS'],'note minus voice dB:',result['noteMinusVoiceDb'])
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
