"""Play the four practice cards and their checkpoint on one unseeded profile."""
from pathlib import Path
import runpy
import sys

from adventure_replay import game,record
from trip_replay import Trip


def run(t, chapter):
    p=t.page
    pattern=chapter==26
    def choose():
        t.tap('[data-map]')
        if pattern:
            t.tap('[data-browse=pattern]')
        else:
            t.tap('[data-chapter="41"]')
            t.tap('[data-adventure-page]')
        t.tap('[data-adventure-page]')
    choose()
    journey = [123,151,162,171,226] if pattern else [172,173,174,175,243]
    def visible():
        return p.locator('[data-level]').evaluate_all("es=>es.map(e=>+e.dataset.level)")
    assert visible()==journey
    assert not t.state()['completed'] and t.state()['balance']==3
    t.snap('start')
    for i,level in enumerate(journey[:-1]):
        assert visible()==journey
        t.tap(f'[data-level="{level}"]')
        t.waiting('#yard[data-phase=free]')
        q,other,last=t.run()['questions']
        if pattern:
            assert q['pattern'] and other['pattern'] and last['repeat']
        else:
            assert last['task']=='share' and last['answer'][0]==last['answer'][1]
        t.lights(1,q["kind"])
        t.tap('#next')
        t.waiting('#yard[data-phase=math]')
        t.lights(q['answer'],q['kind'])
        t.tap('#next')
        t.toy()
        t.waiting('#yard[data-phase=math]')
        t.lights(other['answer'],other['kind'])
        t.tap('#next')
        t.waiting('#yard[data-phase=action]')
        t.drag("ride",(895,252))
        t.tap('#next')
        assert t.last()==('chain' if pattern else ['train','dew','post','boats'][i])
        t.tap('#next')
        t.waiting('.adventure')
        assert p.locator('.level-card .done').count()==i+1
        assert t.state()['balance']==3+4*(i+1)
        print('PASS',level,'practice',i+1,flush=True)
    t.snap('four-ready')
    assert visible()==journey
    play=runpy.run_path(str(Path(__file__).with_name('test-checkpoints.py')))['play']
    win=play(t,chapter)
    after=visible()
    if not pattern:
        assert after==[181,182,183,184,244]
        choose()
    t.snap('all-five')
    assert visible()==journey and p.locator('.level-card .done').count()==5
    s=t.state()
    assert sorted(map(int,s['completed']))==journey
    assert len(s['runs'])==5 and s['balance']==23
    assert [entry['level'] for entry in s['ledger'] if entry.get('level')]==journey
    answers=[e for e in s['events'] if e['type']=='attempt']
    assert len(answers)==12+win['attempts']
    assert all(e['correct'] and e['hintLevel']==0 for e in answers)
    assert sorted(e['sourceLevel'] for e in answers[12:16])==journey[:4]
    assert [e['round'] for e in answers[12:18]]==[1,1,2,2,3,3]
    t.page.reload()
    t.welcome()
    if not pattern:assert visible()==after
    assert s['ledger']==t.state()['ledger']
    assert s['events']==t.state()['events']
    return dict(levels=journey,earned=20,questions=len(answers),checkpoint=win,allCorrect=True,after=after,
                reloadUnchanged=True,historyIntact=True)


out=sys.argv[1]
with game(path="release/" if "--release" in sys.argv else "dist/" if "--dist" in sys.argv else "") as (b,base):
    t=Trip(b,base,out)
    try:
        result=run(t,43 if '--share' in sys.argv else 26)
        record(out,result)
        print("PASS",result)
    except Exception:
        t.snap('failed')
        raise
    finally:t.close()
