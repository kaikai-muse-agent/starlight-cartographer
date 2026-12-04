#!/usr/bin/env python3
"""STARLIGHT CARTOGRAPHER screenshot shooter: serves game/, captures the 4
staged shots in headless Chrome, converts to JPEG (<=256 KiB, 1280x720) and
checks for JS errors via the #err div the page surfaces."""
import json
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path('/home/hatch/workspace/makefun/space-exploration-game')
GAME = ROOT / 'game'
SHOTS = ROOT / 'screenshots'
CHROME = '/home/hatch/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell'
PORT = 8904

SHOT_DEFS = [
    ('1-cover.jpg', '?shot=cover&seed=20261204'),
    ('2-scan.jpg', '?shot=scan&seed=20261204'),
    ('3-harvest.jpg', '?shot=harvest&seed=20261204'),
    ('4-atlas.jpg', '?shot=atlas&seed=20261204'),
]


def serve():
    import os
    os.chdir(GAME)
    try:
        httpd = ThreadingHTTPServer(('127.0.0.1', PORT), SimpleHTTPRequestHandler)
    except OSError:
        return None
    httpd.daemon_threads = True
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd


def shoot(name, query):
    png = Path('/tmp/space-shot.png')
    if png.exists():
        png.unlink()
    url = f'http://127.0.0.1:{PORT}/index.html{query}'
    cmd = [
        CHROME, '--headless=new', '--disable-gpu', '--no-sandbox',
        '--window-size=1280,720', '--hide-scrollbars',
        '--virtual-time-budget=9000',
        f'--screenshot={png}', url,
    ]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if not png.exists():
        print(f'{name}: CHROME FAILED rc={r.returncode}\n{r.stderr[-2000:]}')
        return None
    return png


def convert(png, out):
    from PIL import Image
    im = Image.open(png).convert('RGB')
    assert im.size == (1280, 720), f'unexpected size {im.size}'
    for q in (88, 82, 75, 65):
        im.save(out, 'JPEG', quality=q)
        if out.stat().st_size <= 262144:
            return q
    return 65


def check_errors(query):
    import re
    cmd = [
        CHROME, '--headless=new', '--disable-gpu', '--no-sandbox',
        '--window-size=1280,720', '--hide-scrollbars',
        '--virtual-time-budget=9000',
        '--dump-dom', f'http://127.0.0.1:{PORT}/index.html{query}',
    ]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    m = re.search(r'<div id="err"[^>]*>(.*?)</div>', r.stdout, re.S)
    if m and m.group(1).strip():
        return m.group(1).strip()[:300]
    return None


def main():
    only = sys.argv[1:] or None
    httpd = serve()
    if httpd is None:
        print('could not bind server port; is another shooter running?')
        return 1
    SHOTS.mkdir(parents=True, exist_ok=True)
    rc = 0
    for name, query in SHOT_DEFS:
        if only and name not in only:
            continue
        err = check_errors(query)
        if err:
            print(f'{name}: JS ERROR: {err}')
            rc = 1
            continue
        png = shoot(name, query)
        if png is None:
            rc = 1
            continue
        out = SHOTS / name
        q = convert(png, out)
        print(f'{name}: {out.stat().st_size} bytes quality={q}')
    httpd.shutdown()
    return rc


if __name__ == '__main__':
    sys.exit(main())
