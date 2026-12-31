import json
from mandarin_audio import ASSETS, add_missing

if __name__ == '__main__':
    add_missing(json.loads((ASSETS / 'lines.json').read_text('utf8')))
