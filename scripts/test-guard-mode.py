"""Exercise map shortcuts, preserving the exact problem while switching actions."""
from adventure_replay import Replay,game,record
import sys
import json
from pathlib import Path

voices=json.loads((Path(__file__).resolve().parents[1]/'assets/audio/manifest.json').read_text('utf8'))

out=sys.argv[1]
rows=[]
with game() as (browser,base):
    for mode,skillset in [('add',{'add'}),('sub',{'sub'}),('pattern',{'pattern','order','spacing'}),('quantity',{'pattern'})]:
        r=Replay(browser,base,out)
        p=r.page
        try:
            r.tap('[data-map]')
            r.tap('[data-browse="'+('pattern' if mode=='quantity' else mode)+'"]')
            if mode=='quantity':
                r.tap('[data-adventure-page]')
                assert p.locator('.guard-card').get_attribute('data-number')=='130'
            r.snap(mode+'-shelf')
            assert p.locator('.guard-card').count()==1
            r.tap('.guard-card')
            r.waiting('[data-garden-answer]')
            level=r.run()['level']
            def s():
                return r.run()['adventure']['garden']
            questions=r.run()['questions']
            assert set(q['skill'] for q in questions)==skillset
            if mode in ('add','sub'):
                q=questions[0]
                last=q['answer']-1
                if mode=='sub':
                    r.tap(f'[data-garden-count="{q["a"]-1}"]')
                    assert not s().get('counted')
                for _ in range(2):
                    r.tap(f'[data-garden-count="{last}"]')
                r.await_save(lambda:s().get('counted')==[last])
                if last>0:
                    r.tap('[data-garden-count="0"]')
                    r.await_save(lambda:s()['counted']==[last,0])
                assert not [e for e in r.state()['events'] if e['type']=='attempt']
                assert p.locator('.garden-line').inner_text()==q['prompt']
                assert p.locator('[data-garden-ordinal] text').first.evaluate("e=>getComputedStyle(e).fill")=='rgb(255, 255, 255)'
                assert p.locator('.garden-uncounted').count()==max(0,q['answer']-2)
                assert p.locator('[data-guard-slot]').first.evaluate("e=>+getComputedStyle(e).opacity")<.7
                r.snap(mode+'-count')
            r.tap('[data-guard-mode]')
            r.waiting('[data-guard-mode][aria-pressed=true]')
            r.resume(level)
            r.waiting('[data-guard-mode][aria-pressed=true]')
            assert r.run()['questions']==questions
            if mode in ('add','sub'):
                assert len(s()['counted'])==p.locator('[data-garden-ordinal]').count()==min(q['answer'],2)
            r.snap(mode+'-sling')
            n=0
            while s()['hits']<6 and n<15:
                n+=1
                r.waiting('[data-garden-answer]')
                q=r.run()['questions'][s()['index']]
                assert q['skill'] in skillset
                if mode=='quantity':
                    assert q['quantity']==(s()['index']<4)
                    if q['quantity']:
                        cells=p.locator('[data-star-cell]').evaluate_all("es=>es.map(e=>+e.dataset.starCell)")
                        assert cells==[v for i,v in enumerate(q['sequence']) if i!=q['gap']]+q['options']
                    else:
                        assert p.locator('[data-star-cell]').count()==0
                    r.snap('repeat-'+str(n))
                if n>1:
                    assert not s().get('counted')
                if s()['hits']==1:
                    before=s()
                    r.tap('[data-guard-mode]')
                    r.waiting('[data-guard-mode][aria-pressed=false]')
                    for key in ['index','lives','hits','shots']:
                        assert before[key]==s()[key]
                    r.tap('[data-guard-mode]')
                    r.waiting('[data-guard-mode][aria-pressed=true]')
                r.tap(f'[data-garden-answer="{q["answer"]}"]')
                r.waiting('[data-garden-aim]')
                assert not s().get('mission')
                if n==1:
                    p.wait_for_timeout(420)
                    r.snap(mode+'-aim')
                    r.stroke('.garden-board',[(220,390),(220,451)],cancel=True)
                    assert s()['phase']=='loaded' and not s()['shots']
                r.stroke('.garden-board',[(220,390),(220,449),(220,390)])
                r.await_save(lambda:s()['phase']!='loaded')
            r.waiting('.garden-ending')
            p.wait_for_function("clip=>window.__clips.includes(clip)",arg=voices["三轮都完成啦，菜园守住啦！"])
            assert s()['hits']==6 and r.run()['reward']==4 and r.state()['balance']==7
            r.tap("[data-garden-restart]")
            r.waiting('[data-guard-mode][aria-pressed=true]')
            assert s()['hits']==0 and s()['lives']==4 and r.state()['balance']==7
            rows.append(dict(mode=mode,level=level,shots=n,earned=4,hits=6,retained=True))
            record(out,rows)
            print('PASS',rows[-1],flush=True)
        finally:r.close()
