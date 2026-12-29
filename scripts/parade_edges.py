"""Isolated checks where a tap-only tour cannot prove the gesture."""
import json
from pathlib import Path
from adventure_replay import ROOT
from math import hypot
from time import monotonic

VOICES=json.loads((ROOT/'assets/audio/manifest.json').read_text('utf8'))
GRIP=(212,310)
SOURCES={'march':(62,310),'fort':GRIP,'fleet':(137,448),'sky':(500,467)}
# Fixed finger gestures on the board. No aim/trajectory supplied by the game.
FORT_HIGH=((100,52),(120,72),(116,96))
FORT_LOW=((108,8),(136,36),(120,72))
FORT_LAST=((116,24),(124,52),(120,88))


def fort_pull(hit,lower=False):
    wave=hit//2
    dx,dy=(FORT_LAST if hit%2 else FORT_LOW if lower else FORT_HIGH)[wave]
    return GRIP[0]-dx,GRIP[1]+dy
VIEWPORTS=((1024,650),(1024,768),(1133,744),(1180,820),(1194,834),(1366,1024))


def visibility(p, hidden):
    p.evaluate("""hidden=>{
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden})
      document.dispatchEvent(new Event('visibilitychange'))
    }""",hidden)


def voice(p):
    phrase=p.locator('.garden-line').inner_text()
    if phrase in VOICES:
        p.wait_for_function("v=>__clips.at(-1)===v",arg=VOICES[phrase],timeout=3000)
    return phrase


def shape(r):
    return r.page.locator('[data-cast]').evaluate('n=>n.innerHTML')


def finger(r, action, pt=None, other=None):
    pts=[] if pt is None else [pt]+([other] if other else [])
    points=r.page.locator('.garden-board').evaluate("""(el,points)=>{
      const m=el.getScreenCTM()
      return points.map(([x,y],id)=>{
         const a=new DOMPoint(x,y).matrixTransform(m)
         return {id,x:a.x,y:a.y}
      })
    }""",pts)
    if r.cdp:
        r.cdp.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=points))
    else:
        m=r.page.mouse
        if points:m.move(points[0]['x'],points[0]['y'])
        if action=='Start':m.down()
        if action=='End':m.up()


def check_layout(r, label, states):
    p=r.page
    name=p.locator('.garden-board').get_attribute("data-garden-phase")
    for w,h in VIEWPORTS:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(70)
        row=p.evaluate("""()=>{
          const e=document.querySelector('.garden-board'),m=e.getScreenCTM();
          const tests=[...document.querySelectorAll('.garden-challenge header button,[data-garden-answer]')];
          const sizes=tests.map(n=>{
            const b=n.getBoundingClientRect()
            if(b.x<-.5||b.y<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5)throw Error('cut off: '+n.outerHTML.slice(0,116))
            if(!n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))throw Error('occluded '+n.outerHTML.slice(0,115))
            return Math.min(b.width,b.height)
          });
          const board=e.getBoundingClientRect()
          if(board.right>innerWidth+.5||board.bottom>innerHeight+.5||board.top<-.5||board.x<-.5)throw Error('board spill')
          if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)throw Error('overflow')
          if(getComputedStyle(e).touchAction!=='none')throw Error('browser gesture')
          return {w:innerWidth,h:innerHeight,button:Math.min(...sizes),scale:m.a}
        }""")
        assert row['button']>=44 and row['scale']*99>=64,row
        states.append(dict(phase=name,**row))
        if (w,h)==(1180,820):r.snap(label+'-'+name+'-wide')
    p.set_viewport_size(dict(width=1024,height=650))
    p.wait_for_timeout(80)


def details(r,level):
    p=r.page
    r.reach(level)
    label=str((level-200)*5)
    r.waiting(f'[data-level="{level}"] [data-parade-cover]')
    r.snap(label+'-cover')
    r.enter(level)
    r.waiting('[data-garden-answer]')
    first=r.run()['questions']
    q=first[0]
    kind=r.guard()['parade']['kind']
    frozen=shape(r)
    layouts=[]
    check_layout(r,label,layouts)
    r.tap('[data-garden-repeat]')
    assert p.locator('.garden-line').inner_text()==q['prompt']
    wrong=next(x for x in q['options'] if x!=q['answer'])
    r.shoot([(263,448),(470,430),(747,446)],delay=175)
    if r.cdp:r.shoot([(263,448)],cancel=True,extra=True)
    assert r.tries()==0 and shape(r)==frozen
    r.tap('[data-guard-mode]')
    r.waiting('[data-guard-mode][aria-pressed=true]')
    assert not p.locator('[data-parade]').count()
    r.tap('[data-guard-mode]')
    r.waiting('[data-parade]')
    assert r.run()['questions']==first and shape(r)==frozen
    r.tap(f'[data-garden-answer="{wrong}"]')
    r.waiting('[data-garden-stolen]')
    for _ in range(3):r.shoot([(263,446)])
    p.wait_for_timeout(210)
    r.snap(label+'-steal')
    assert r.guard()['lives']==3 and r.tries()==1
    r.waiting('[data-garden-answer]')
    assert shape(r)==frozen
    r.answer()
    line=voice(p)
    assert line in VOICES
    check_layout(r,label,layouts)
    r.tap('[data-garden-rules]')
    rule=voice(p)
    assert rule in VOICES and line!=rule
    r.tap('[data-garden-repeat]')
    assert voice(p)==line
    r.snap(label+'-demo')
    source=SOURCES[kind]
    r.shoot([source])
    assert r.guard()['shots']==0
    r.shoot([source,(100,92),source])
    r.shoot([source,(954,22)])
    r.shoot([(501,43)])
    if kind=='fort':
        r.waiting('[data-garden-phase=loaded] [data-parade-ammo]')
    assert r.guard()['phase']=='loaded' and r.tries()==2
    # A full lift off the board and a background change must leave the round loaded.
    if r.cdp:
        finger(r,'Start',source)
        finger(r,'Move',(551,316))
        visibility(p,True)
        still=shape(r)
        p.wait_for_timeout(360)
        assert still==shape(r)
        finger(r,'End')
        visibility(p,False)
        assert r.guard()['shots']==0
    def point(a):return (a['x'],a['y'])
    groups=r.groups()
    finger(r,'Start',source)
    for i in (0,1,2,0) if len(groups)>2 else (0,1,0):
        g=groups[i]
        x,y=point(g)
        dest=fort_pull(0,i==1) if kind=='fort' else (x+17,y-17)
        finger(r,'Move',dest)
        p.wait_for_timeout(48)
        if kind=='fort':
            assert not p.locator('[data-trajectory],[data-first-contact],[data-sling-impact]').count()
            assert not p.locator('.garden-board').get_attribute('data-aim')
        else:
            assert p.locator('.garden-board').get_attribute('data-aim')==str(g['i'])
        assert not p.locator('.garden-guide .bonus-gesture').count()
    # Freeze mid-gesture and check actual layout at the finger.
    r.snap(label+'-drag')
    before=shape(r)
    p.wait_for_timeout(681)
    assert before==shape(r) and not p.evaluate('()=>String(getSelection())')
    finger(r,'Move',source)
    finger(r,'End')
    assert r.guard()['shots']==0
    if r.cdp:
        r.shoot([source,(560,312)],cancel=True)
        r.shoot([source,(546,288),source],extra=True)
        assert r.guard()['phase']=='loaded' and r.guard()['shots']==0
    if kind=='march':
        limit=monotonic()+16
        while any(v['x']>354 for v in r.groups()) and monotonic()<limit:
            p.wait_for_timeout(210)
        assert all(v['x']==354 for v in r.groups())
        assert r.guard()['lives']==3
        r.snap(label+'-gate')
    r.tap('[data-garden-home]')
    r.waiting('.adventure')
    r.enter(level)
    r.waiting('[data-parade-ammo]')
    assert r.guard()['lives']==3 and r.tries()==2
    # Upper rail, lower beam, offset gunwale, and top edge of a balloon.
    g=r.groups()[1 if kind=='fort' else 0]
    target={'march':(62,165),'fort':fort_pull(0,True),
            'fleet':(g['x']+62,g['y']+31),'sky':(g['x'],g['y']-135)}[kind]
    r.shoot(([source,target] if kind in ('march','fleet','fort') else [target]))
    r.await_save(lambda:r.guard()['hits']==1,timeout=4)
    assert r.guard()['parade']['cleared']==[g['i']]
    r.shoot([(436,437)])
    p.wait_for_timeout(849)
    r.snap(label+'-impact')
    r.resume(level)
    r.waiting('[data-garden-answer]')
    assert r.tries()==2 and r.guard()['hits']==1 and len(r.groups())==len(groups)-1
    r.snap(label+'-resume')
    r.answer()
    r.shoot([target])
    if kind!='fort':
        p.wait_for_timeout(650)
        assert r.guard()['phase']=='loaded' and r.guard()['shots']==1
    # A real touch on the remaining target and a second finger cannot double-fire.
    if r.guard()['phase']=='loaded' and p.locator('[data-parade-ammo]').count():
        g=r.groups()[0]
        r.shoot([source,fort_pull(1)] if kind=='fort' else [point(g)],extra=bool(r.cdp))
    r.await_save(lambda:r.guard()['hits']==2,timeout=4)
    r.waiting('[data-garden-answer]')
    assert r.guard()['shots']==2 and r.tries()==3
    assert r.state()['balance']==3
    return dict(level=level,kind=kind,layout=layouts,questionFrozen=True,slideOut=True,
                voice=line,rule=rule,incorrectOne=True,shots=2,cancelAndSecond=bool(r.cdp),hits=2,
                technical='CDP touch' if r.cdp else 'touch tap and mouse drag')
