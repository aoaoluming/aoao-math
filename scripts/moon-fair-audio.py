"""Add missing activity guides in the original Mandarin voice."""
import json
import subprocess
import sys
from mandarin_audio import ROOT, add_missing


def prompts():
    source = """import {pages,lines} from './src/moon-fair/lines.js';
    console.log(JSON.stringify([...Object.values(pages),...Object.values(lines).flat()]))"""
    if "--wardrobe" in sys.argv:
        source = """import {fittingLines} from './src/starlight/lines.js';
        console.log(JSON.stringify(Object.values(fittingLines)))"""
    if "--parade" in sys.argv:
        source = """import {paradeLines, instructions, shortRules, fortReminders} from './src/parade-model.js';
        console.log(JSON.stringify([paradeLines, instructions, shortRules].flatMap(group=>Object.values(group)).concat(fortReminders)))"""
    if "--nursery" in sys.argv:
        source = """import {words,nameOf,flavors,fireflyCounts} from './src/nursery-lines.js';
        const actions = [words.gather, words.full];
        const sentences = actions.flatMap(line=>line.match(/[^。！？]+[。！？]?/gu));
        console.log(JSON.stringify([...Object.values(words),...Object.values(nameOf),...sentences,...flavors,...Object.values(fireflyCounts)]))"""
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", source], encoding="utf8", cwd=ROOT))


if __name__ == "__main__":
    add_missing(prompts())
