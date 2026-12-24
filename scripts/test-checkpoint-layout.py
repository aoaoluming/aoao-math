"""Measure real SVG bounds for all checkpoint decks. Draw a small proof sheet per skill."""
from pathlib import Path
import sys
from adventure_replay import game, record
from quiet_playback import quiet_playback

out = Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
engine = sys.argv[2] if len(sys.argv) > 2 else "chromium"
with game(engine) as (browser, base):
    context = browser.new_context(has_touch=True, viewport=dict(width=1280, height=1000))
    quiet_playback(context)
    page = context.new_page()
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(base)
    page.locator('#welcome-start').wait_for()
    result = page.evaluate("""async () => {
      const { chapters, skills } = await import('./src/course.js')
      const { checkpointVariants } = await import('./src/checkpoint-model.js')
      const { checkpointMath } = await import('./src/checkpoint-art.js')
      const mount = document.createElement('div')
      mount.style.cssText = 'position:fixed;inset:0;background:#edf5ec;display:flex;align-items:start;flex-wrap:wrap;align-content:start;overflow:hidden'
      document.body.replaceChildren(mount)
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
      svg.classList.add('story-math-board','garden-board')
      svg.setAttribute('viewBox','0 0 1000 540')
      svg.style.cssText='width:900px;height:486px;display:block'
      mount.append(svg)
      const fits=(a,b,tolerance=1)=>a.left>=b.left-tolerance&&a.top>=b.top-tolerance&&a.right<=b.right+tolerance&&a.bottom<=b.bottom+tolerance
      const bounds=el=>el.getBoundingClientRect()
      const issues=[], repeats = new Set(), proofs = new Map()
      let problems = 0, minButton = Infinity
      for (const {gate} of chapters) {
        if (gate===63) continue
        for (const q of checkpointVariants(gate).flat()) {
          problems++
          const html=checkpointMath(q)
          const score=(q.sequence?.length||0)*5+q.a+q.b
          const key=q.quantity?'quantityPattern':q.skill
          if (!proofs.has(key)||score>proofs.get(key).score)
            proofs.set(key,{html,score,prompt:q.prompt})
          if (repeats.has(html)) continue
          repeats.add(html)
          svg.innerHTML=html
          const frame = svg.firstElementChild
          const [card,...items] = frame.children
          const flag=(el,why)=>issues.push({id:q.id,skill:q.skill,why,element:el.outerHTML.slice(0,88)})
          for (const el of items) {
            const r=bounds(el)
            if (!el.hasAttribute('data-garden-answer')) {
              if (!fits(r,bounds(card),3)) flag(el,'outside question')
              continue
            }
            const box=bounds(el.firstElementChild)
            minButton=Math.min(box.width,box.height,minButton)
            if (!fits(box,bounds(svg))) flag(el,'button outside board')
            if (!fits(bounds(el.lastElementChild),box)) flag(el,'answer outside button')
            for(const [u,v] of [[.5,.5],[.18,.3],[.82,.7]]) {
              const hit = document.elementFromPoint(box.x+box.width*u,box.y+box.height*v)
              if (hit?.closest('[data-garden-answer]')!==el) flag(el,'button occluded')
            }
          }
        }
      }
      const rows=[...proofs].map(([key,proof])=>({key,name:skills[key]||'数量规律',...proof}))
      window.drawSheet=i=>{
        mount.replaceChildren()
        for(const {name,html} of rows.slice(i*16,i*16+16)){
          const tile = document.createElement('section')
          tile.style.cssText='box-sizing:border-box;width:320px;height:250px;text-align:center;font:700 18px/26px sans-serif;color:#4b3a58;background:#f4f8f3;border:2px solid white;padding-top:10px'
          tile.innerHTML=name+'<svg class="story-math-board garden-board" viewBox="130 85 740 455" style="display:block;width:100%;height:198px">'+html+'</svg>'
          mount.append(tile)
        }
      }
      return {problems,distinctSVG:repeats.size,skills:rows.filter(q=>q.key!=='quantityPattern').map(q=>q.name),samples:rows.length,issues,minButton}
    }""")
    for i in range(2):
        page.evaluate('i=>drawSheet(i)',i)
        page.screenshot(path=out/f'problems-{i+1}.png')
    context.close()
    record(out,result)
    print(engine,result['problems'],result['distinctSVG'],len(result['skills']),result['minButton'],len(result['issues']),result['issues'][:3])
    assert result['problems']==49*8*6 and len(result['skills'])==31 and result['samples']==32
    assert not result['issues'] and not errors and result['minButton']>=44
