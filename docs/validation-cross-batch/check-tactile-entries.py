"""Visit every home card in display order on an isolated loopback origin."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import argparse,threading,functools,json
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def measure(locator):
    return locator.evaluate("""e=>{
        let b=e.getBoundingClientRect()
        let center=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)
        return {w:Math.round(b.width),h:Math.round(b.height),
                visible:b.top>=0&&b.left>=0&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1,
                hit:e.contains(center)}
    }""")

def check(root,output,engine):
    handler=functools.partial(Quiet,directory=str(root))
    back=','.join(['[data-act=home]','[data-world=home]','[data-weekend=home]','[data-bonus=home]','[data-story-home]','[data-garden-home]','[data-family-home]','[data-yard-home]'])
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=getattr(pw,engine).launch()
        context=browser.new_context(has_touch=True,is_mobile=True,viewport={'width':1024,'height':650})
        pg=context.new_page()
        pg.set_default_timeout(6500)
        errors=[]
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.goto(f'http://127.0.0.1:{server.server_port}/')
        pg.locator('#welcome-start').tap()
        catalog=pg.evaluate("async()=> (await import('./src/content.js')).levels.map(l=>l.id)")
        rows=[]
        for page_num in range(1,50):
            cards=pg.locator('[data-level]')
            ids=cards.evaluate_all("els=>els.map(e=>+e.dataset.level)")
            assert ids and not any(r['id'] in ids for r in rows),ids
            for level in ids:
                card=pg.locator(f'[data-level="{level}"]')
                card.wait_for()
                pg.wait_for_timeout(320)
                title=card.locator('.level-title').text_content()
                row=dict(id=level,display=len(rows)+1,page=page_num,title=title,card=measure(card))
                awaitable=pg.locator(back).first
                card.tap()
                awaitable.wait_for()
                pg.wait_for_timeout(400)
                row.update(home=measure(awaitable),scroll=pg.evaluate("()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]"))
                assert not pg.locator('.saving-error').count()
                awaitable.tap()
                pg.locator('[data-act=birthday]').wait_for()
                assert not errors,errors
                rows.append(row)
                output.write_text(json.dumps(rows,indent=2,ensure_ascii=False),'utf8')
            print(engine,page_num,ids,flush=True)
            if len(rows)==len(catalog):break
            pg.locator('[data-adventure-page]').tap()
        assert sorted(catalog)==sorted(r['id'] for r in rows)
        ledger=pg.evaluate("""async()=>{const s=await(await import('./src/store.js')).openStore();
            return [s.events.filter(e=>e.type==='attempt').length,s.balance,s.ledger.length]}""")
        print("attempts, balance, ledger",ledger)
        assert ledger[:2]==[0,3]
        context.close()
        browser.close()
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('output',type=Path)
    p.add_argument('--engine',default='chromium')
    args=p.parse_args()
    check(Path(__file__).resolve().parents[2],args.output,args.engine)
