"""Silent, fresh-profile checks for the live instrument. No microphone or saved performance."""
from pathlib import Path
import sys
from adventure_replay import Replay,game,record

def play(t,engine,w,h,deep):
    p=t.page
    name=f"{engine}-{w}-{h}"
    sound=p.evaluate("""()=>{
      window.__hits=[];
      window.__voiceRequests=0;
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(...args){
        window.__voiceRequests++;
        return play.apply(this,args)
      };
      if (!window.AudioContext||!window.OscillatorNode) return false;
      const params=new WeakMap();
      const set=AudioParam.prototype.setValueAtTime;
      AudioParam.prototype.setValueAtTime=function(value,at){
        params.set(this,value);
        return set.call(this,value,at);
      };
      const start=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...args){
        const item={t:performance.now(),pitch:params.get(this.frequency),
          echo:!!document.querySelector('.rabbit-turn')};
        if (document.querySelector('[data-duet-phase]')) __hits.push(item);
        return start.apply(this,args);
      };
      return true;
    }""")
    def phase(key):
        t.waiting(f'[data-duet-phase="{key}"]')
    def total():
        return int(p.locator('.companion-band').get_attribute('data-take-length'))
    def offset():
        return int(p.locator('.companion-band').get_attribute('data-first'))
    def beads():
        return p.locator('[data-pitch]').evaluate_all("es=>es.map(e=>+e.dataset.pitch)")
    def hits(echo):
        return p.evaluate("flag=>__hits.filter(v=>v.echo===flag)",echo)
    def tap(i):
        t.tap(f'[data-note-pad="{i}"]')
    def open_room():
        t.tap('[data-act=pet-music]')
        phase('idle')
    def home():
        t.tap('[data-act=home]')
        t.waiting('[data-act=pet-music]')
    def click_bubble():
        # This is intentionally outside the body of the rabbit button.
        r=p.locator('.companion-echo-mark').bounding_box()
        p.touchscreen.tap(r['x']+.79*r['width'],r['y']+.5*r['height'])
        p.wait_for_timeout(70)
    def controls():
        return p.evaluate("""()=>{
          const boxes=[...document.querySelectorAll('[data-note-pad],.companion-echo-mark,[data-duet-page]:not([hidden]),[data-duet-auto],[data-duet-new]:not([hidden])')];
          return {overflow:document.documentElement.scrollHeight>innerHeight+1 || document.documentElement.scrollWidth>innerWidth+1,
             outside:boxes.some(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight}),
             selectable:boxes.some(e=>getComputedStyle(e).userSelect==='text'),
             occluded:boxes.some(e=>{const r=e.getBoundingClientRect();const n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !e.contains(n)}),
             minKey:Math.min(...boxes.filter(e=>e.hasAttribute('data-note-pad')).flatMap(e=>[e.offsetWidth,e.offsetHeight])),
             overlap:document.querySelector('.companion-phrase').getBoundingClientRect().bottom>Math.min(...boxes.filter(e=>e.hasAttribute('data-note-pad')).map(e=>e.getBoundingClientRect().top))+1}
        }""")
    s=t.state()
    open_room()
    assert p.locator('[data-note-pad]').count()==8
    assert p.locator('[data-note-pad] em').all_text_contents()==['Do','Re','Mi','Fa','Sol','La','Si','Do↑']
    assert p.locator('[data-duet-auto]').get_attribute("aria-pressed")=='false'
    assert p.evaluate("()=>__voiceRequests>0")
    t.snap(name+'-start')
    def check():
        bounds=controls()
        assert all(not bounds[k] for k in ('overflow','outside','occluded','selectable','overlap')),(name,bounds)
        return bounds
    bounds=check()
    pads=p.locator('[data-note-pad]').evaluate_all("es=>es.map(e=>{const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,id:0}})")
    def send(kind,points):
        t.cdp.send("Input.dispatchTouchEvent",dict(type="touch"+kind,touchPoints=points))
    def swipe():
        if t.cdp:
            send('Start',[pads[0]])
            send('Move',[pads[6]])
            send('End',[])
            p.wait_for_timeout(55)
        else:
            for i in range(7):tap(i)
    swipe()
    phase('ready')
    assert total()==7 and beads()==list(range(7)),(name,total(),beads())
    if sound:
        assert [round(x['pitch']) for x in hits(False)]==[262,294,330,349,392,440,494],hits(False)
    p.wait_for_timeout(1610 if deep else 130)
    phase('ready')
    if deep: assert not hits(True)
    for _ in range(3):swipe()
    phase('ready')
    assert total()==28 and offset()==12 and len(beads())==16,(total(),offset(),beads())
    check()
    t.snap(name+'-beyond')
    t.tap('[data-duet-page="-1"]')
    assert offset()==0 and len(beads())==24
    check()
    assert p.locator('[data-duet-page="1"]').is_visible()
    t.tap('[data-duet-page="1"]')
    assert offset()==12
    t.tap('[data-duet-new]')
    assert not total()
    t.snap(name+'-restore')
    t.tap('[data-duet-new]')
    assert total()==28
    click_bubble()
    phase("reply")
    assert offset()==0
    if not deep:
        tap(0)
        phase("ready")
        assert total()==29 and not p.locator('.rabbit-turn').count()
        home()
        return dict(width=w,height=h,engine=engine,keys=8,minKey=bounds['minKey'],length=29,restore=True,interrupted=True)
    t.snap(name+'-reply')
    phase('again')
    assert total()==28 and offset()==12
    assert t.state()['events'][-1]['notes']==28
    if sound:
        played,received=hits(False),hits(True)
        assert len(played)==len(received)==28,(len(played),len(received))
        assert [v['pitch'] for v in played]==[v['pitch'] for v in received]
        assert max(b['t']-a['t'] for a,b in zip(received,received[1:]))>=1380
    t.snap(name+'-done')
    t.tap('[data-duet-replay]')
    phase('reply')
    click_bubble()
    phase("ready")
    stop=len(hits(True))
    p.wait_for_timeout(400)
    assert len(hits(True))==stop and total()==28
    t.tap('[data-duet-replay]')
    phase('reply')
    tap(3)
    assert total()==29
    t.tap('[data-companion-repeat]')
    assert p.evaluate("()=>__voiceRequests>1")
    t.tap('[data-duet-new]')
    assert not total()
    for _ in range(4):tap(3)
    assert total()==4 and len(beads())==4
    if t.cdp:
        assert len(hits(False))==33
        before=beads()
        send('Start',[pads[1]])
        send('Start',[pads[1],dict(pads[5],id=1)])
        p.wait_for_timeout(120)
        assert total()==5
        send('Cancel',[])
        p.wait_for_timeout(90)
        assert beads()==before
        p.evaluate("""()=>document.querySelector('.companion-keys').addEventListener('pointerdown',e=>{
          window.__duetPointer=e.pointerId
        },{once:true})""")
        send('Start',[pads[0]])
        send('Move',[pads[1]])
        p.evaluate("()=>document.querySelector('.companion-keys').releasePointerCapture(__duetPointer)")
        send('Move',[pads[2]])
        send('End',[])
        p.wait_for_timeout(100)
        assert beads()==before
        # A gesture beginning between keys should not add a note.
        p.touchscreen.tap((pads[0]['x']+pads[1]['x'])/2,pads[0]['y'])
        assert total()==4
    t.tap('[data-duet-auto]')
    phase('waiting')
    if t.cdp:
        send('Start',[pads[0]])
        p.wait_for_timeout(1650)
        phase('playing')
        assert not p.evaluate("()=>getSelection().toString()")
        send('End',[])
        phase('waiting')
    t.snap(name+'-auto')
    phase('reply')
    tap(3)
    phase('waiting')
    assert total()==1
    p.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
      document.dispatchEvent(new Event('visibilitychange'))}""")
    before=len(hits(True))
    p.wait_for_timeout(1570)
    p.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
    assert len(hits(True))==before and total()==1
    t.tap('[data-duet-replay]')
    phase('reply')
    home()
    before=len(hits(True))
    p.wait_for_timeout(1560)
    assert len(hits(True))==before
    final=t.state()
    assert s['balance']==final['balance'] and s['ledger']==final['ledger'] and s['completed']==final['completed']
    assert not [e for e in final['events'] if e['type']=='attempt']
    assert all(isinstance(e['notes'],int) and not any(k in e for k in ['keys','pitches','sound','recording']) for e in final['events'] if e.get('part')=='music')
    t.tap('[data-act=mute]')
    open_room()
    assert total()==0
    before=len(hits(False))
    tap(6)
    t.tap('[data-duet-replay]')
    phase('again')
    assert len(hits(False))==before
    home()
    return dict(width=w,height=h,engine=engine,keys=8,minKey=bounds['minKey'],length=28,
                heardByProbe=28 if sound else None,sameOrder=True if sound else None,
                manualExtra=29,restore=True,repeat=True,interrupt=True,
                cancelAndHold=bool(t.cdp),silentOnExit=True,muted=True,noDebit=True,noMathEvent=True)

def measure_keys(browser,base):
    """Measure each pad separately, including the mixer, with no live output."""
    ctx=browser.new_context()
    try:
        page=ctx.new_page()
        page.goto(base+'style.css')
        measured=page.evaluate("""async ()=>{
          const {drums}=await import('./src/duet-model.js')
          window.AudioContext=class{
            constructor(){
              const ctx=new OfflineAudioContext(1,14400,48000)
              ctx.resume=()=>Promise.resolve()
              window.monitor=ctx
              return ctx
            }
          }
          const result=[]
          for(const pad of drums){
            const voice=await import('./src/audio.js?isolated='+pad.label)
            if(!voice.playDrum(pad.sound))throw Error('pad blocked')
            const data=(await monitor.startRendering()).getChannelData(0)
            let crossings=[],energy=0,peak=0
            for(let i=1;i<11040;i++){
              const a=data[i-1],b=data[i]
              if (a<=0 && b>0) crossings.push(i-1-a/(b-a))
              energy+=b*b
              peak=Math.max(peak,Math.abs(b))
            }
            const hz=(crossings.length-1)*48000/(crossings.at(-1)-crossings[0])
            result.push({name:pad.label,hz:+hz.toFixed(2),
              rmsDb:+(10*Math.log10(energy/11040)).toFixed(2),peak:+peak.toFixed(3)})
          }
          return result
        }""")
        assert [round(x['hz']) for x in measured]==[262,294,330,349,392,440,494,523],measured
        assert all(-25<x['rmsDb']<-23 and x['peak']<.3 for x in measured)
        return measured
    finally:ctx.close()

if __name__=='__main__':
    out=Path(sys.argv[1])
    engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
    path=sys.argv[3] if len(sys.argv)>3 else ''
    with game(engine,path) as (browser,base):
        if engine=='chromium' and not path:
            import json
            out.mkdir(parents=True,exist_ok=True)
            measurement=measure_keys(browser,base)
            (out/'key-levels.json').write_text(json.dumps(measurement,indent=2)+'\n','utf8')
            print("Measured pads",measurement,flush=True)
        rows=[]
        for width,height in [(1024,650),(1180,820),(1024,768),(1366,1024),(844,390),(912,815)]:
            t=Replay(browser,base,out,width,height)
            try:
                rows.append(play(t,engine,width,height,width==1024 and height==650))
                record(out,rows)
                print('PASS',rows[-1],flush=True)
            except Exception:
                t.snap(f'failed-{width}-{height}')
                print(t.errors,flush=True)
                raise
            finally:t.close()
