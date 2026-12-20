"""Lay out unmodified game screenshots in a browser for the review document.

python scripts/capture-moon-fair.py <test-moon-fair output> <test-moon-shelf output> <report folder>
"""
from pathlib import Path
import base64
import json
import sys
from playwright.sync_api import sync_playwright


games, shelves, out = map(Path, sys.argv[1:4])
out.mkdir(parents=True, exist_ok=True)
sheets = [
    ("kitchen", "点心桌", "#ffad9a", "cone-tall corn-pop roll-roll soda-full noodle-up floss-raise pudding-tilt peel-ready"),
    ("outdoors", "去郊游", "#92ead5", "dive-done lily-done dig-lift leaf-wind cable-mid skip-flight camera-done bee-full"),
    ("crafts", "手作屋", "#efa9d6", "prism-done paint-done weave-done pot-done salon-tuft gears-done snip-done puppet-dance"),
    ("night", "星夜音乐会", "#ffe293", "harp-scale score-sing pairs-first echo-glow band-music magnet-push orbit-full fireworks-bloom"),
    ("park", "游乐场", "#a3dfff", "train-station hoops-aim pinball-flight carousel-spin claw-prize pipes-flow rocket-ready keeper-right"),
]
expected = {r["toy"] for r in json.loads((games/"play.json").read_text("utf8"))["games"]}
selected = [key.split("-")[0] for *_, group in sheets for key in group.split()]
assert len(selected) == len(expected) == 40 and set(selected) == expected

style = """
    * {box-sizing:border-box}
    body {margin:0;background:#191932;padding:30px 34px 36px;color:#fff5db;
          font:600 24px/1.4 "Microsoft YaHei","Arial",sans-serif}
    header {display:flex;align-items:center;gap:18px;margin:0 0 24px}
    header strong {font-size:34px;letter-spacing:2px}
    header i {height:28px;width:2px;background:#74658e}
    header b {font-size:26px}
    header aside {margin-left:auto;font:600 22px "Arial";letter-spacing:3px}
    main {display:grid;grid-template-columns:1fr 1fr;gap:18px}
    img {width:100%;display:block;border-radius:15px;outline:1px solid #635980}
"""


def sheet(stem, title, color, count, source, frames):
    body = f'<header><strong>月亮玩具箱</strong><i></i><b style="color:{color}">{title}</b><aside>{count}</aside></header>'
    pics = []
    for name in frames.split():
        content = base64.b64encode((source/(name+".png")).read_bytes()).decode("ascii")
        pics.append(f'<img alt="{name}" src="data:image/png;base64,{content}">')
    page.set_content(f'<!doctype html><meta charset="UTF-8"><style>{style}</style>{body}<main>{"".join(pics)}</main>')
    page.evaluate("()=>Promise.all([...document.images].map(im=>im.decode()))")
    page.screenshot(type="jpeg", quality=90, full_page=True, path=out/(stem+".jpg"))


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport=dict(width=1300,height=400))
    for i, (stem, title, color, frames) in enumerate(sheets):
        sheet(stem, title, color, f"{i+1:02} / 05", games, frames)
    sheet("shelf", "新玩具和玩过的玩具", "#ffce84", "52", shelves,
          "fresh-1 first-paw mixed-1 mixed-4")
    browser.close()
