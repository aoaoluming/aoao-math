"""Exercise real gesture hints, local speech selection and mute, with silent media."""
from pathlib import Path
import json
import sys
from adventure_replay import game, record, Replay

files = json.loads(Path('assets/audio/manifest.json').read_text('utf8'))
cloud = (600, 65)
board = '.dew-board'


def play(t):
    p = t.page
    p.set_default_timeout(7000)
    said = []

    def line(text, hand=False):
        p.wait_for_function("""([text,file])=>{
          const last=window.__clips.at(-1);
          return document.querySelector('.dew-room footer p')?.textContent===text &&
             (last===file || last===text);
        }""", arg=[text, files[text]])
        if hand:
            t.waiting('[data-dew-guide] .bonus-gesture')
        said.append(text)

    def stroke(*pts):
        t.stroke(board, pts)

    def control(name):
        t.tap('[data-dew='+name+']')

    def finish():
        p.locator(board+'[data-raining=false]').wait_for(timeout=22000)

    def enter():
        t.tap('[data-act=pet-garden]')
        t.waiting(board)

    def leave():
        control('home')
        t.waiting('.adventure')

    enter()
    line('点一点白云，落下一滴水。', True)
    stroke(cloud)
    line('第一朵花开啦！')
    line('把叶子的一边往下压。', True)
    t.snap('hint-tip')
    stroke((799, 146))
    control('listen')
    line('点一点叶尖，再点白云。', True)
    stroke(cloud)
    line('点一下蝴蝶，叫醒它。', True)
    t.snap('hint-butterfly')
    stroke((600, 247))
    line('叶子会自己翻过来！')
    line('按住白云，让小雨一直下。', True)
    stroke((600, 247))
    line('蝴蝶睡着了。')
    stroke((140, 160))
    line('试试让两边轮流接水。')
    for _ in range(4):
        stroke(cloud)
    finish()
    line('点一下白云，把水珠收回来。', True)
    control('wish')
    line('每个空圈，放一滴水。', True)
    stroke((142, 161))
    line('数数花盆上的空圈。')
    stroke(cloud)
    control('listen')
    line('看看水珠滚到哪里去。')
    stroke(cloud)
    stroke(cloud)
    finish()
    line('把水珠往上推，送回云里。', True)
    target = p.locator('[data-dew-guide]>g').get_attribute('transform')
    assert target == 'translate(276 546)', target
    t.snap('hint-surplus')
    for x, k in [(276, 1), (276, 1), (164, 2), (220, 3)]:
        stroke((x, 550))
        line(str(k))
    for _ in range(3):
        stroke((235, 550), (227, 430))
    for x, y in [(600, 245), (398, 389), (802, 389)]:
        stroke((x, y))
    for _ in range(6):
        stroke(cloud)
    finish()
    line('花儿都开啦！')
    line('点一下小兔，看看你种的花。', True)
    t.snap('hint-album')
    assert len(set(said)-{'1','2','3'}) == 16
    leave()
    t.tap('[data-act=mute]')
    p.wait_for_timeout(150)
    start = p.evaluate('window.__clips.length')
    enter()
    control('listen')
    p.wait_for_timeout(660)
    assert p.evaluate('window.__clips.length') == start
    t.tap('[data-dew=free]')
    assert p.locator('[data-dew-guide] .bonus-gesture').count() <= 1
    leave()
    return dict(speech=said, muted=True, overTarget=target,
                systemFallback=p.evaluate('window.__prompts?.length??null'),
                webAudio=p.evaluate('!!(window.AudioContext||window.webkitAudioContext)'))


if __name__ == '__main__':
    out = Path(sys.argv[1])
    with game(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "") as (browser, url):
        t = Replay(browser, url, out)
        try:
            result = play(t)
            record(out, result)
            print('PASS', len(result['speech']), result['muted'], result['systemFallback'])
        except Exception:
            print(t.page.evaluate("()=>[document.querySelector('.dew-room footer p')?.textContent,window.__clips.slice(-5)]"))
            t.snap('failed')
            raise
        finally:
            t.close()
