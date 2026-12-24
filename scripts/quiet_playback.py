"""Silence only a disposable Playwright context, preserving media events and timing."""
def quiet_playback(context, *, record_prompts=False):
    context.add_init_script("""(() => {
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(...args){
        this.defaultMuted=true;
        this.muted=true;
        this.volume=0;
        if(!this.muted) throw Error("Test audio was not muted");
        return play.apply(this,args);
      };
      // The live effects still run. Offline renderers keep their real samples.
      const Live=window.AudioContext || window.webkitAudioContext;
      if (Live && window.AudioNode) {
        const sinks=new WeakMap();
        const connect=AudioNode.prototype.connect;
        AudioNode.prototype.connect=function(to,...args) {
          const ctx=this.context;
          if (ctx instanceof Live && to===ctx.destination) {
            if(!sinks.has(ctx)){
              const sink=ctx.createGain();
              sink.gain.value=0;
              connect.call(sink,to);
              sinks.set(ctx,sink);
            }
            connect.call(this,sinks.get(ctx),...args);
            return to;
          }
          return connect.call(this,to,...args);
        };
      }
      // The operating system's synthesizer is outside the browser audio graph.
      if (window.speechSynthesis) {
        window.__prompts=[];
        const silent={cancel(){}, getVoices(){return []}, speak(u){
          window.__prompts.push({text:u.text,lang:u.lang});
          queueMicrotask(()=>u.onend?.());
        }};
        Object.defineProperty(window,"speechSynthesis",{value:RECORD_PROMPTS?silent:undefined});
      }
    })()""".replace("RECORD_PROMPTS", "true" if record_prompts else "false"))
