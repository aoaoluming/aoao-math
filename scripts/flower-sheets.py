"""Render the actual greenhouse SVGs at packet, album and specimen scale."""
from pathlib import Path
import json
import sys
import subprocess

from adventure_replay import game, quiet_playback


def sheets(out, stage, engine):
    out.mkdir(exist_ok=True, parents=True)
    with game(engine) as (browser, url):
        ctx = browser.new_context(viewport={"width": 1120, "height": 760})
        quiet_playback(ctx)
        page = ctx.new_page()
        page.route(url+"proof", lambda r: r.fulfill(content_type="text/html", body="""<!doctype html>
        <meta charset=utf-8><style>
        *{box-sizing:border-box}body{margin:0;font:700 21px "Microsoft YaHei",sans-serif;color:#275a50;background:#faf0d4}
        main{padding:20px 24px 24px}header{display:flex;align-items:center;justify-content:space-between;padding:2px 4px 17px;font-size:26px}
        small{font-size:16px;color:#845440}section{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
        article{background:linear-gradient(#fffcf2,#fff9e7);border-radius:20px;border:2px solid #edcd8b;text-align:center;position:relative;padding:8px 0}
        article>svg{width:86%;height:235px;overflow:visible}
        aside{display:flex;gap:9px;justify-content:center;align-items:center}
        aside svg{height:46px;width:46px}aside span{min-width:96px}
        .special section{grid-template-columns:repeat(3,1fr)}
        .special article>svg{height:330px}
        .all section{grid-template-columns:repeat(8,1fr);gap:6px}
        .all article{border-width:1px;padding:2px 0 7px;font-size:16px;border-radius:13px}
        .all article>svg{width:100%;height:131px}
        .all aside svg{display:none}
        .growth section{display:block} .growth article{display:flex;align-items:center;justify-content:space-evenly;gap:5px;margin-bottom:9px}
        .growth article>svg{height:139px;width:136px}.growth article>span{min-width:107px}
        .pair section{grid-template-columns:repeat(3,1fr);gap:13px}
        .pair article{padding:14px 0 12px;font-size:22px}
        .pair article.new{background:linear-gradient(#fbfff6,#fffce5);border-color:#95c89c}
        .pair article>svg{height:310px;width:88%}.pair b{display:block;font-size:21px;margin-bottom:5px}
        .pair article small{display:block;margin-top:5px;font-size:17px;font-weight:500}
        .duo section{grid-template-columns:repeat(3,1fr)}
        .duo article>svg{width:46%;height:172px}
        .duo article small{display:block;padding-top:3px}
        .duo b{display:block}
        </style><main></main>"""))
        if stage in ("reference", "compare"):
            for module in ("botany", "nursery-art"):
                name = "src/"+module+".js"
                original = subprocess.check_output(
                    ["git", "-c", "safe.directory=" + Path.cwd().as_posix(), "show", "0bb0251:"+name])
                if stage == "compare":
                    name = name.replace(".js","-earlier.js")
                    original = original.replace(b'./botany.js', b'./botany-earlier.js')
                page.route(url + name, lambda r, request, data=original: r.fulfill(
                    content_type="text/javascript; charset=utf-8",body=data))
        page.goto(url+"proof")
        sets = page.evaluate("""async stage=>{
          const {flowers,gardenSheets,gardenSeeds,numberSeeds,wishSeeds} = await import('/src/seed-catalog.js');
          const {flowerIcon,plantArt,envelope,specimenIcon} = await import('/src/nursery-art.js');
          const earlier=stage==='compare'?await import('/src/nursery-art-earlier.js'):null;
          const notes={
            tulip:"卷起的杯口，宽叶抱住花茎",hearts:"弯枝垂花，蓝绿色深裂叶",protea:"尖苞片和银白花心，厚革质叶",
            clover:"三片小叶各有一道浅色折纹",lupine:"小叶从一点向外展开",cyclamen:"心形叶上的银色斑纹",
            orchid:"厚阔的叶片和气生根",lavender:"银绿色的细叶",sunflower:"有锯齿的心形大叶",
            hyacinth:"肥厚的带状叶",iris:"成扇排列的剑形叶",bells:"两片带弧形叶脉的阔叶",
            lotus:"挺出水面，叶缘完整",waterlily:"叶片贴着水面，带缺口",calla:"箭形叶上点缀浅色斑点"
          };
          let immature=false; const pot=(seed,water=flowers[seed].days-(immature?1:0))=>plantArt({seed,water,last:""},{detail:true});
          window.show=async (title,seeds,mode='')=>{
            immature=mode==="buds"; if(immature)mode="all";
            const root=document.querySelector("main");
            root.className=mode;
            const cards=seeds.map((k,i)=>{
              const f=flowers[k];
              if(mode==="audit"){
                const stages=Array.from({length:f.days+1},(_,water)=>
                  plantArt({seed:k,water,last:""})+pot(k,water)).join('');
                return '<article data-id="'+k+'">'+stages+envelope(k)+flowerIcon(k)+specimenIcon(k)+'</article>';
              }
              if(mode==="pair"||mode==="duo"){
                const prior=earlier.plantArt({seed:k,water:f.days,last:""},{detail:true});
                const after=mode==="pair"&&i<3?prior:pot(k);
                const info=mode==="duo"?notes[k]:i<3?"原来":"现在 · "+notes[k];
                return '<article data-id="'+k+'" class="'+(i>=3?"new":"")+'"><b>'+f.name+'</b>'+
                       (mode==="duo"?prior:"")+after+'<small>'+info+'</small></article>';
              }
              const body=mode==="growth"?'<span>'+f.name+'</span>'+Array.from({length:f.days+1},(_,i)=>pot(k,i)).join(""):
              pot(k)+'<aside>'+envelope(k)+'<span>'+f.name+'</span>'+flowerIcon(k)+'</aside>';
              return '<article data-id="'+k+'">'+body+'</article>';
            }).join('');
            root.innerHTML='<header>'+title+'<small>月团团 · 大花房</small></header><section>'+cards+'</section>';
            const bounds=[];
            for (const card of root.querySelectorAll('article')){
              for(const svg of card.querySelectorAll('svg')){
                if(svg.innerHTML.includes("undefined")||svg.innerHTML.includes("NaN"))
                  throw Error("Missing art: "+card.dataset.id);
                // Nested transforms can inflate getBBox(). Render into a padded
                // canvas at 2x and check actual strokes, including their caps.
                const v=svg.viewBox.baseVal, pad=24, canvas=document.createElement("canvas");
                canvas.width=2*v.width+pad*2; canvas.height=2*v.height+pad*2;
                const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+canvas.width+'" height="'+canvas.height+
                  '" viewBox="'+[v.x-pad/2,v.y-pad/2,v.width+pad,v.height+pad].join(' ')+'">'+svg.innerHTML+'</svg>';
                const img=new Image();
                img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(source);
                await img.decode();
                const ctx=canvas.getContext("2d");
                ctx.drawImage(img,0,0);
                const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
                let count=0, overflow=0;
                for(let p=3;p<data.length;p+=4) if(data[p]>32){
                  count++;
                  const i=(p-3)/4, x=i%canvas.width,y=Math.floor(i/canvas.width);
                  if(x<pad||y<pad||x>=canvas.width-pad||y>=canvas.height-pad)overflow++;
                }
                if(!count) throw Error("Empty art: "+card.dataset.id);
                if(overflow)bounds.push([card.dataset.id,v.width,overflow]);
              }
            }
            return bounds;
          };
          const sets=[['special','郁金香 · 荷包牡丹 · 帝王花',['tulip','hearts','protea'],'special']];
          const real=Object.keys(flowers).filter(k=>![...wishSeeds,...numberSeeds].includes(k));
          if(stage==="audit"){
            return Array.from({length:Math.ceil(real.length/8)},(_,i)=>
              ["art-"+(i+1),"",real.slice(i*8,i*8+8),"audit"]);
          }
          if(stage==="compare") {
            const changed=real.filter(k=>!gardenSeeds.includes(k)&&earlier.flowerIcon(k)!==flowerIcon(k));
            if(changed.join()!=="tulip,hearts,protea")throw Error("Original flower changes: "+changed.join());
            const trio=sets[0][2];
            return [
              ["three","三朵花的变化",[...trio,...trio],"pair"],
              ["leaves","看叶子认花　·　左边是原来，右边是现在",Object.keys(notes).slice(3),"duo"]
            ];
          }
          if(stage==="special")return sets;
          if(["reference","foliage","all"].includes(stage)){
            const old=Object.keys(flowers).filter(k=>![...wishSeeds,...numberSeeds,...gardenSeeds].includes(k));
            sets.push(["originals","原有四十八种花",old,"all"],["original-buds","原有花种 · 花苞期",old,"buds"]);
            if(stage!=="reference")sets.push(["buds","六十四种新花 · 花苞期",gardenSeeds,"buds"]);
            if(stage!=="all")return sets;
          }
          for(const [i,{title,seeds}] of gardenSheets.entries()){
            if (stage!=="all"&&i+1>Number(stage))break;
            sets.push(['page-'+(i+1),title,seeds,'']);
          }
          if(stage==='all'){
            sets.push(['all','六十四种新花',gardenSeeds,'all']);
            sets.push(['growth','从种子到开花',['cherry','lilac','carnation','cotton','clivia','campsis'],'growth']);
          }
          return sets;
        }""", stage)
        result = {}
        for name, title, keys, mode in sets:
            result[name] = page.evaluate('args=>show(...args)', [title, keys, mode])
            if mode != "audit":
                page.locator("main").screenshot(path=out/(name+'.png'))
            print(name, len(keys), "bounds", result[name][:8], flush=True)
        (out/'bounds.json').write_text(json.dumps(result, indent=2), 'utf8')
        ctx.close()
        if stage == "audit":
            assert not any(result.values()), result


if __name__ == '__main__':
    sheets(Path(sys.argv[1]), sys.argv[2] if len(sys.argv)>2 else 'all',
           sys.argv[3] if len(sys.argv)>3 else 'chromium')
