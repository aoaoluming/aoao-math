import re
from mandarin_audio import ROOT, add_missing

if __name__ == '__main__':
    source=(ROOT/'src/party-play.js').read_text(encoding='utf8')
    block=source.split('export const PARTY_LINES = {',1)[1].split('};',1)[0]
    new=re.findall(r': "([^"]+)"',block)
    new+=re.findall(r'export const BUBBLE_LINE =\s*"([^"]+)"',(ROOT/'src/pet-bubbles.js').read_text(encoding='utf8'))
    add_missing(new)
