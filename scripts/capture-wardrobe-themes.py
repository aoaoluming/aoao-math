"""Fit sheets and a non-purchasable bag sketch using the actual SVG clothing layers."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport=dict(width=1080,height=460))
    p = ctx.new_page()
    p.goto('http://127.0.0.1:4174/')
    p.locator('#welcome-start').wait_for()
    p.evaluate("""async()=>{
      const {rabbit}=await import('./src/art.js'), {dressRabbit}=await import('./src/pet-companion.js')
      const {wardrobe,itemIcon}=await import('./src/wardrobe-art.js')
      const {themes}=await import('./src/wardrobe-themes.js')
      document.body.replaceChildren()
      document.head.querySelectorAll('link,style').forEach(e=>e.remove())
      const style=document.createElement('style')
      style.textContent='.bunny-smile-eyes,.bunny-mouth-open,.bunny-pet-glints,.held-carrot{display:none}body{margin:0;padding:24px;background:#f6eddf;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;font:18px Microsoft YaHei;color:#674d67;text-align:center}section{background:#fffaf0;padding:8px 4px 18px;border-radius:25px} svg{width:100%;display:block} b{display:block;margin:5px auto 0;font-size:22px} small{display:block;margin-top:8px}'
      document.head.append(style)
      function bunny(pet,caption=''){
        const card=document.createElement('section')
        card.innerHTML=rabbit()+caption
        document.body.append(card)
        const el=card.querySelector('svg')
        dressRabbit(el,pet)
        return el
      }
      const bag=(x,y,scale)=>'<g transform="translate('+x+' '+y+') scale('+scale+')" stroke="#905f57" stroke-width="2.6" stroke-linejoin="round"><path d="M-24 -13Q-22 -19 -12 -19H13Q25 -19 25 -11V10Q24 21 11 21H-10Q-24 19 -24 9Z" fill="#b76955"/><path d="M-24 -15Q-27 2 0 5Q26 3 25 -15Z" fill="#e99366"/><rect x="-5" y="-1" width="11" height="9" rx="3" fill="#ffda82"/></g>'
      const strap=(d,w)=>'<path d="'+d+'" fill="none" stroke="#89564d" stroke-linecap="round" stroke-width="'+w+'"/><path d="'+d+'" fill="none" stroke="#d68e65" stroke-width="'+(w-3)+'"/>'
      const pet={outfit:'clothes-bear-0',shoes:'shoes-bear-1',accessories:{head:'jewelry-bear-0',neck:'jewelry-pearl',chest:'jewelry-brooch'}}
      const options=[
        ['宽带斜挎','肩带横穿上衣，盖住项链和图案',strap('M88 198Q136 220 183 251',13)+bag(177,244,1.16)],
        ['侧挂小挎包','肩带藏在手臂后，留出胸口',strap('M175 199Q206 200 206 236',6)+bag(206,235,.75)],
        ['手提小包','挂在小爪旁，适合散步',strap('M36 229Q51 194 70 226L70 233',5)+bag(51,240,.72)]
      ]
      for(const [title,caption,draw] of options){
        const svg=bunny(pet,'<b>'+title+'</b><small>'+caption+'</small>')
        if(title==='宽带斜挎')svg.insertAdjacentHTML('beforeend',draw)
        else svg.querySelector('.bunny-arm.left').insertAdjacentHTML('beforebegin',draw)
      }
      window.sheet=idx=>{
        document.body.replaceChildren()
        document.body.style.cssText="grid-template-columns:repeat(5,1fr);gap:8px;padding:10px"
        for (let i=idx*20;i<idx*20+20;i++){
          const set=category=>wardrobe[category].filter(o=>o.theme===themes[i])
          const accessories=Object.fromEntries(set('jewelry').map(o=>[o.slot,o.id]))
          const j=Math.floor(i/2)%5
          bunny({outfit:set('clothes')[j].id,shoes:set('shoes')[j].id,accessories})
        }
      }
      window.proof=cat=>{
        document.body.replaceChildren()
        document.body.style.cssText="grid-template-columns:repeat(10,1fr);gap:4px;padding:5px"
        for (const o of wardrobe[cat].filter(o=>o.theme)){
          const div=document.createElement('div')
          div.innerHTML=itemIcon(o.id)
          document.body.append(div)
          div.querySelector("svg").style.height='89px'
        }
        const bad=[]
        for(const g of document.querySelectorAll('g[data-wear-item]')){
           const r=g.getBBox(),v=g.ownerSVGElement.viewBox.baseVal
           if(r.x<v.x||r.y<v.y||r.x+r.width>v.x+v.width||r.y+r.height>v.y+v.height)bad.push(g.dataset.wearItem)
        }
        return {count:document.querySelectorAll('[data-wear-item]').length,bad}
      }
    }""")
    p.screenshot(path=out/'bags.png',full_page=True)
    p.set_viewport_size(dict(width=1080,height=800))
    for i in range(2):
        p.evaluate('i=>sheet(i)',i)
        p.screenshot(path=out/f'looks-{i}.png',full_page=True)
    p.set_viewport_size(dict(width=1460,height=800))
    for category in ('clothes','shoes','jewelry'):
        res = p.evaluate('cat=>proof(cat)',category)
        print(category,res['count'],res['bad'][:8])
        p.screenshot(path=out/(category+'.png'),full_page=True)
        assert res['count']==200 and not res['bad']
    b.close()
