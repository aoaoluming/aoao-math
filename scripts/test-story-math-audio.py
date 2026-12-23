"""Check actual local audio requests for each of the twenty formal task entries."""
import json,sys
from pathlib import Path
from quiet_playback import quiet_playback
from playwright.sync_api import sync_playwright
manifest=json.loads(Path('assets/audio/manifest.json').read_text(encoding='utf8'));results=[]
output=Path(sys.argv[1]) if len(sys.argv)>1 else Path('docs/review/story-math-2026-12-09/audio-results.json')
levels=[int(n) for n in sys.argv[2:]] or range(33,43)
with sync_playwright() as pw:
 b=pw.chromium.launch();c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);p=c.new_page()
 quiet_playback(p)
 p.goto('http://127.0.0.1:4174');p.locator('#welcome-start').tap();requests=[];p.on('request',lambda r:requests.append(r.url))
 for level in levels:
  for episode in [0,1]:
   q=p.evaluate('''async ({level,episode})=>{const m=await import('./src/model.js'),am=await import('./src/adventure-model.js'),sm=await import('./src/story-math-model.js'),st=await import('./src/store.js');await st.openStore();let s=m.initial();const r={id:m.uid(),level,step:episode,questions:am.adventureQuestions(level,[],()=>.3),startedAt:new Date().toISOString(),settled:false,adventure:am.newAdventure(level)};if(level===42)sm.chooseStoryRoute(r,episode,episode?'spray':'jump');r.adventure.storyMath={version:1,episode,phase:'math',math:{},actions:{},routes:[]};s.runs[r.id]=r;s.active=r.id;await st.write(s);return r.questions[episode]}''',{'level':level,'episode':episode})
   requests.clear();p.reload();p.locator('#welcome-start').tap();p.locator(f'[data-level="{level}"]').tap();p.wait_for_timeout(200)
   expected=manifest[q['prompt']];assert any(u.endswith(expected) for u in requests),(level,episode,expected)
   p.locator('[data-story-repeat]').tap();p.wait_for_timeout(100);assert p.locator('.story-math-line').inner_text()==q['prompt']
   results.append({'level':level,'episode':episode,'prompt':q['prompt'],'file':expected,'autoRequest':True,'repeatTextMatches':True})
 b.close()
output.write_text(json.dumps({'tasks':results,'note':'Local Mandarin requests, not a claim about actual iPad sound playback.'},ensure_ascii=False,indent=2),encoding='utf8');print('PASS',len(results),'formal tasks request saved-prompt local Mandarin and repeat same question')
