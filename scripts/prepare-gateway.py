"""Build the production Pages gateway and keep the one-time family code off the server."""
from pathlib import Path
import hashlib
import re
import secrets
from zipfile import ZipFile, ZIP_DEFLATED
import sys

root = Path(__file__).resolve().parents[1]
out = root / 'release'
out.mkdir(exist_ok=True)
label = sys.argv[1] if len(sys.argv) > 1 else 'accounts-v2'
if not re.fullmatch(r'[a-z0-9-]{1,40}', label):
    raise ValueError("invalid package label")
setup = out / 'family-setup.txt'
if not setup.exists():
    code = "-".join(secrets.token_hex(3).upper() for _ in range(4))
    with setup.open('x', encoding='utf-8') as f:
        f.write(code+'\n\n')
        f.write('月团团 · 家长首次设置码\n请连家中 Wi-Fi，打开 http://192.168.1.5:8088/ ，进入游戏后点右上角“家长”。\n')
        f.write('首次输入上面的整行代码，设置独立的家长密码，然后在“注册管理”创建游戏账号。\n')
        f.write('设置码仅用于第一次设置，完成后失效。切勿将本文件上传到 NAS、网盘或代码仓库。\n')
else:
    code = setup.read_text(encoding='utf-8').splitlines()[0]
if not re.fullmatch(r'[A-F0-9]{6}(?:-[A-F0-9]{6}){3}', code):
    raise ValueError('invalid setup file, will not replace')
digest = hashlib.sha256(code.encode()).hexdigest()
(out/'setup.env').write_text('AOAO_SETUP_SHA256='+digest+'\n', encoding='ascii')
pages = out / f'aoao-pages-{label}.zip'
with ZipFile(pages, 'w', compression=ZIP_DEFLATED) as archive:
    archive.writestr('_worker.js', (root/'deploy/cloudflare/gateway.js').read_text(encoding='utf-8'))
    archive.writestr('index.html', '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>月团团</title><p>正在连接游戏服务，请稍后重试。</p></html>')
with ZipFile(pages,'r') as archive:
    assert not archive.testzip()
    print(pages.name, len(archive.namelist()), pages.stat().st_size, hashlib.sha256(pages.read_bytes()).hexdigest())
