"""Run legacy end-to-end touch suites in fresh profiles on a temporary loopback origin."""
from adventure_replay import Files, ROOT
from pathlib import Path
import os
import sys
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from subprocess import run

out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=True)
groups = ["adventure-full","weekend","bonus","workshop","playroom","math-studio","discovery",
          "story","outing","family","courtyard","dock","window","track","nest","lantern"]
tests = sys.argv[2:] or groups
failed = []
with ThreadingHTTPServer(("127.0.0.1",0),partial(Files,directory=str(ROOT))) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    url = "http://127.0.0.1:"+str(server.server_port)
    for group in tests:
        if group not in groups:
            raise ValueError(group)
        print("Test", group, flush=True)
        args = [str(out/group)]
        if group=="weekend":
            args.insert(0,"4")
        if group=="math-studio":
            args.append("single")
        script = "test-"+group+"-touch.py"
        if group in ("story","outing"):
            script = "test-story-math-touch.py"
            args.extend(str(i) for i in (range(33,43) if group=="story" else range(43,63)))
        elif group=="family":
            script = "test-family-production.py"
        elif group in ("courtyard","dock","window","track","nest","lantern"):
            script = "test-"+group+".py"
        result = run([sys.executable, "-X", "utf8", "-u", "scripts/"+script, *args],
                     cwd=ROOT, env=dict(os.environ,AOAO_GAME_TEST_URL=url))
        if result.returncode:
            failed.append(group)
        else:
            print("Passed", group, flush=True)
    server.shutdown()
assert not failed,failed
