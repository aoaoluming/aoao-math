"""Count actual drawn marks in saved formal night questions. No live accounts."""
from adventure_replay import game,record,Replay
from trip_replay import Trip
from pathlib import Path
import sys

out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
with game() as (b,url):
    t=Trip(b,url,out)
    try:
        p=t.page
        p.set_default_timeout(6400)
        audit=p.evaluate("""async ()=>{
          const {adventureQuestionVariants:draws}=await import('./src/adventure-model.js');
          const {art}=await import('./src/lantern-art.js');
          const {course}=await import('./src/course.js');
          let rows=[];
          for(let id=109;id<=201;id++){
            const questions=draws(id).flatMap(d=>d.slice(0,2));
            for(const q of questions.filter(q=>q.rule===3 || q.rule===9)){
              const host=document.createElementNS('http://www.w3.org/2000/svg','svg');
              host.innerHTML=art(q,{mask:0,phase:'math'});
              const icons=[...host.querySelectorAll('[data-yard=count]')].filter(b=>+b.dataset.y<154);
              const row=(y)=>icons.filter(i=>+i.dataset.y===y);
              const shown=q.rule===9 ? row(111).length:row(80).filter(i=>i.querySelector('path')).length;
              const total=q.rule===9 ? row(48).length:row(80).length;
              const covered=q.rule===9 ? +host.querySelector('rect[fill="#a8bee9"]').getAttribute('width')/76 :
                row(80).filter(i=>i.querySelector('circle')).length;
              const valid=total===q.a&&shown===q.b&&total-shown===q.answer&&covered===q.answer;
              rows.push({level:course.get(id).number,stage:q.stage||1,v:q.v,total,shown,covered,answer:q.answer,valid});
            }
          }
          return rows
        }""")
        for level in [136,190]:
            p.goto(url+'style.css')
            p.evaluate("""async id=>{
              const {initial}=await import('./src/model.js');
              const {openStore,write}=await import('./src/store.js');
              const {adventureQuestionVariants:variants,newAdventure}=await import('./src/adventure-model.js');
              await openStore();
              const s=initial();
              const questions=variants(id).find(([q])=>q.v===2);
              s.active='s';s.runs.s={id:'s',step:0,startedAt:new Date().toISOString(),level:id,
                settled:false,questions,adventure:newAdventure(id)};
              await write(s);
            }""",level)
            p.goto(url);t.welcome();t.enter(level)
            t.waiting('#yard[data-phase=free]');t.lights(1,0);t.tap('#next')
            t.waiting('#yard[data-phase=math]');p.wait_for_timeout(420);t.snap(str(level))
            t.lights(3,0);t.tap('#next');t.waiting('[data-excursion]')
            assert len([e for e in t.state()['events'] if e['type']=='attempt' and e['correct']])==1
        record(out,audit)
        false=[r for r in audit if not r['valid']]
        print('Rendered',len(audit),'mismatches',len(false),'across',len(set(r['level'] for r in false)),'levels',false[:1])
        assert audit and not false
    finally:t.close()
