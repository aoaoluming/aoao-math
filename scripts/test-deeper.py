"""Isolated tablet pass for the chapter and resume changes. No family data."""
from pathlib import Path
from adventure_replay import game, record
from trip_replay import Trip
import sys


def run(t, name):
    p=t.page
    p.set_default_timeout(8000)
    def shot(tag):
        p.wait_for_timeout(490)
        t.snap(tag)
    def home():
        t.tap('[data-act=home]')
        t.waiting('.adventure')
    def pet(mode):
        t.tap(f'[data-act=pet-{mode}]')
    def pen(key):
        t.tap(f'[data-tool="{key}"]')
    def place(x,y):
        r=p.locator('.atelier main>canvas,.atelier main>svg').bounding_box()
        p.touchscreen.tap(r['x']+r['width']*x,r['y']+r['height']*y)
    def draft():
        return t.run()['adventure']['lantern']
    def tries():
        return [e for e in t.state()['events'] if e.get('type')=='attempt']
    def undo():
        t.tap('[data-yard-undo]')
        p.wait_for_timeout(110)
    def resume():
        p.reload();t.welcome()
        t.tap('[data-map]')
        t.tap('[data-latest]')
    def reset():
        t.tap('[data-yard-home]')
        t.waiting('.adventure')
    shot('home')
    pet('build')
    for i in range(3):
        pen(1+i%2);place(.36,.45);place(.47,.45)
    pen(3);place(.42,.45);pen(4);place(.4,.45);pen(5);place(.42,.45)
    pen(0)
    for i in range(18):place(.76,.38)
    t.await_save(lambda:len(t.state()['pet']['town'])==27)
    pen('overview')
    box=p.locator('[data-piece="3"]').bounding_box()
    p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
    shot('focus')
    view=t.state()['pet']['townView']
    assert p.locator('[data-piece="0"]').count()==1
    home();p.reload();t.welcome();pet('build')
    assert t.state()['pet']['townView']==view and p.locator('[data-piece="0"]').count()==1
    shot('restored')
    home();pet('draw');pen(4);pen('star');pen('mirror');pen('size');pen('star');pen('page1')
    for i in range(5):place(.12+i*.06,.34-i*.041)
    shot('draw')
    home();p.reload();t.welcome();pet('draw')
    for tool in [4,'star','mirror','page1']:
        assert p.locator(f'[data-tool="{tool}"]').get_attribute('aria-pressed')=='true'
    place(.444,.12)
    last=t.state()['pet']['sketches'][1][-1]
    assert last['w']==8 and last['c']==4 and last['star'] and last['mirror']
    pen('erase')
    home();pet('draw')
    assert p.locator('[data-tool=erase]').get_attribute('aria-pressed')=='false'
    shot('drawing-restored')
    home();pet('toys');t.tap('[data-toy-action=cone]')
    t.stroke('.toy-board',[(348,408)])
    t.tap('[data-toy-action=shelf]')
    t.waiting('.recent-toy')
    shot('recent')
    t.tap('[data-book=played]')
    assert p.locator('[data-toy-action=cone]').count()
    home();t.reach(153);shot('trains')
    t.reach(172);shot('picnic-chapter')
    t.enter(172);t.waiting('#yard[data-phase=free]')
    shot('picnic-free')
    q,other,parcel=t.run()['questions']
    if t.cdp:
        t.drag('gift',(264,331),0,True,True)
        assert 'lantern' not in t.run()['adventure'] and not tries()
    t.drag('gift',(251,351),0)
    t.drag('gift',(705,332),0)
    assert draft()['split'][0]==1
    t.drag('gift',(480,80),0)
    assert draft()['split']==q['giftStart'] and not tries()
    t.tap('#next');t.waiting('#yard[data-phase=math]')
    shot('picnic-ask')
    if t.cdp:
        t.drag('gift',(755,319),0,True,True)
        assert draft()['split']==q['giftStart']
    t.drag('gift',(253,327),0)
    t.drag('gift',None,0)
    expected=[0]+[-1]*(q['a']-1)
    assert draft()['split']==expected and not tries()
    assert not p.locator('#next.yard-edited').count()
    t.drag('gift',(498,310),0)
    assert draft()['split']==expected
    t.drag('gift',(755,338),0)
    undo()
    assert draft()['split']==expected
    t.tap('#next')
    assert not tries()
    for i in range(1,q['a']):t.drag('gift',(253,327),i)
    expected=[0]*q['a']
    t.tap('#next');t.tap('#next')
    assert len(tries())==1 and not tries()[0]['correct']
    t.tap('[data-yard-help]')
    shot('picnic-retry')
    reset();shot('resume')
    t.tap('[data-map]');shot('map');t.tap('[data-latest]')
    t.waiting('#yard[data-phase=math]')
    assert draft()['split']==expected and draft()['hint']==1
    t.lights(q['answer'],q['kind'])
    shot('picnic-balanced')
    t.tap('#next');t.toy()
    t.waiting('#yard[data-phase=math]')
    assert draft()['split']==other['giftStart'] and not draft()['hint']
    assert len(tries())==2 and tries()[-1]['correct'] and tries()[-1]['hintLevel']==1
    shot('picnic-adjust')
    t.tap('#next')
    t.drag('gift',(743 if other['giftStart'][0]==0 else 257,330),0)
    assert draft()['split']!=other['giftStart']
    undo()
    t.tap('#next')
    assert draft()['split']==other['giftStart'] and len(tries())==2
    assert not p.locator('#next.yard-edited').count()
    t.lights(other['answer'],q['kind'])
    before=draft()
    resume();t.waiting('#yard[data-phase=math]')
    assert draft()['split']==before['split'] and draft()['history']==before['history']
    t.tap('#next');t.waiting('#yard[data-phase=action]')
    assert len(tries())==3 and tries()[-1]['hintLevel']==0
    t.drag('ride',(892,253));t.tap('#next')
    t.last('picnic',True,abort_payment=bool(t.cdp))
    assert len(tries())==4 and t.state()['balance']==7
    r=t.run()
    assert sum(1 for e in t.state()['ledger'] if e.get('id')==r['id'])==1
    t.tap('#next');t.waiting('.adventure')
    t.enter(123);t.waiting('#yard[data-phase=free]')
    a,b,c=t.run()['questions']
    t.lights(1,a['kind']);t.tap('#next');t.waiting('#yard[data-phase=math]')
    t.tap('[data-yard=demo]');shot('pattern-question')
    assert len(tries())==4 and p.locator('[data-yard=demo]').count()==1
    t.drag('starPoint',None,4)
    assert draft()['mask']==31
    t.drag('starPoint',None,2)
    assert draft()['mask']==31
    for _ in range(2):t.drag('moonStep',None,0)
    assert draft()['mask']==7 and len(tries())==4
    t.drag('moonStep',None,1)
    assert draft()['mask']==15
    t.lights(a['answer'],a['kind']);t.tap('#next');t.toy()
    t.waiting('#yard[data-phase=math]')
    shot('pattern-adjust')
    t.tap('#next')
    assert len(tries())==5
    t.drag('moonStep',None,1)
    undo()
    t.tap('#next')
    assert len(tries())==5
    resume();t.waiting('#yard[data-phase=math]')
    assert t.run()['questions']==[a,b,c]
    t.lights(b['answer'],b['kind']);t.tap('#next')
    t.waiting('#yard[data-phase=action]');t.drag('ride',(895,252));t.tap('#next')
    t.waiting('#yard[data-phase=math]')
    tail=len(c['answer'])-1
    t.drag('demo',None,tail)
    t.drag('newLight',None,2)
    assert t.run()['adventure']['parcel']['places'][tail]==2
    undo()
    assert len(tries())==6
    assert not p.locator('#next.yard-edited').count()
    t.last('pattern',True);t.tap('#next');t.waiting('.adventure')
    assert len(tries())==7 and t.state()['balance']==11
    t.enter(226);t.waiting('[data-pattern-gap]')
    t.tap('[data-pattern-gap]');shot('pattern-guard')
    assert len(tries())==7
    t.tap('[data-garden-home]');t.waiting('.adventure')
    t.enter(243);t.waiting('[data-garden-answer]');shot('share-guard')
    assert not p.evaluate("()=>scrollX||scrollY||getSelection().toString()")
    return dict(engine=name,size=p.viewport_size,view=view,brush=last,attempts=len(tries()),balance=t.state()['balance'],noErrors=not t.errors)

if __name__=='__main__':
    out=Path(sys.argv[1]);engine=sys.argv[2]
    results=[]
    with game(engine) as (browser,url):
        for w,h in [(1024,650),(1180,820),(1366,1024),(1024,768)][:int(sys.argv[3]) if len(sys.argv)>3 else 1]:
            t=Trip(browser,url,out/str(w)/str(h),w,h)
            try:
                results.append(run(t,engine))
                record(out,results)
                print('PASS',results[-1],flush=True)
            except Exception:
                t.snap('failed')
                print(t.errors,t.page.locator('body').inner_text()[:220])
                raise
            finally:t.close()
