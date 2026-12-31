"""Touch everyday activities and compare recorded speech with the displayed guide."""
import json
from pathlib import Path
import sys

from adventure_replay import ROOT, Replay, game, record


def check(t):
    page = t.page
    page.set_default_timeout(6000)
    catalog = json.loads((ROOT / 'assets/audio/manifest.json').read_bytes())
    rows = []

    def expect_clip(where, line):
        file = catalog[line]
        page.wait_for_function("() => __clips.length > 0")
        clips = page.evaluate("__clips.splice(0)")
        assert clips == [file], (where, line, clips, file)
        assert not page.evaluate("window.__prompts?.length")
        rows.append(dict(action=where, text=line, file=file))

    def back():
        t.tap("[data-act=home]")
        t.waiting(".adventure")

    expect_clip("welcome", "欢迎来到月团团的小家！点点兔子，或者去找布鲁伊玩吧！")
    t.tap(".pet-carrot-basket")
    expect_clip("feed", "谢谢你！胡萝卜真好吃！")
    for mode in ["music", "clothes", "build", "draw", "walk", "bubbles"]:
        if mode in ("walk", "bubbles"):
            t.tap("[data-act=pet-toys]")
            t.waiting(".moon-box")
            expect_clip("toys", page.locator(".moon-box p").first.text_content())
        t.tap(f"[data-act=pet-{mode}]")
        workshop = mode in ("build", "draw")
        caption = ".atelier aside span" if workshop else ".companion-line"
        repeat = "[data-tool=help]" if workshop else "[data-companion-repeat]"
        t.waiting(caption)
        text = page.locator(caption).text_content()
        expect_clip(mode, text)
        t.tap(repeat)
        expect_clip(mode + " replay", text)
        if mode == "music":
            t.tap("[data-duet-auto]")
            t.tap(repeat)
            expect_clip("auto reply", page.locator(caption).text_content())
        back()
    t.enter(2)
    t.waiting(".dialogue-text")
    bus = page.locator(".dialogue-text").text_content()
    expect_clip("bus", bus)
    for selector in [".speaker-portrait", "[data-world=repeat]"]:
        t.tap(selector)
        expect_clip(selector, bus)
    return rows


if __name__ == "__main__":
    engine = sys.argv[1] if len(sys.argv) > 1 else "chromium"
    out = ROOT / "test-results/interaction-voice" / engine
    with game(engine) as (browser, base):
        # Replay creates an isolated guest and installs quiet_playback before navigation.
        t = Replay(browser, base, out, 1180, 820)
        try:
            rows = check(t)
            record(out, rows)
            print(engine, len(rows), "interaction voice requests passed")
        finally:
            t.close()
