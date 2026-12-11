import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1] if len(sys.argv)>1 else 'docs/validation-wardrobe/catalog1');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch();pg=b.new_page(viewport={'width':1400,'height':1280},has_touch=True);pg.goto('http://127.0.0.1:4174');pg.locator('#welcome-start').tap()
 for cat in (sys.argv[2].split(',') if len(sys.argv)>2 else ['clothes','jewelry','shoes']):
  pg.evaluate('''async(cat)=>{const {wardrobe}=await import('./src/wardrobe-art.js');const{rabbit}=await import('./src/art.js');const{dressRabbit}=await import('./src/pet-companion.js');const host=document.querySelector('#app');host.innerHTML='<div class="catalog" style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;padding:20px;background:#f5e9e5"></div>';const grid=host.firstElementChild;for(const o of wardrobe[cat]){const e=document.createElement('div');e.style='height:292px;border:2px solid #c5a9ba;border-radius:20px;background:#fff6e7;text-align:center';e.innerHTML=rabbit()+`<span style="font:20px sans-serif;color:#765f7d">${o.name}</span>`;const svg=e.querySelector('svg');svg.style='display:block;width:224px;height:256px;margin:0 auto';grid.append(e);dressRabbit(svg,{outfit:cat==='clothes'?o.id:'bare',shoes:cat==='shoes'?o.id:undefined,accessories:cat==='jewelry'?{[o.slot]:o.id}:{}});}}''',cat)
  pg.screenshot(path=out/f'{cat}.png');(out/f'{cat}.svg').write_text(pg.evaluate(Path('scripts/export-screen-vector.js').read_text('utf-8-sig')),encoding='utf-8')
 b.close()

