#!/usr/bin/env python3
"""Wait for GitHub Pages propagation and verify exact release bytes over HTTPS."""
from pathlib import Path
import concurrent.futures
import hashlib
import json
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://hsv-guide.github.io"
manifest = json.loads((ROOT / "data/release.json").read_text())
paths = ["index.html", "404.html", "restaurants/index.html", "cafes/index.html",
         "events/index.html", "reservieren/index.html", "karte/index.html",
         "sw.js", "data/release.json", "assets/guide-system-r87.css"]
paths += ["assets/" + name for name in manifest["moduleGraph"]]


def check(path):
    url_path = "/" if path == "index.html" else "/" + path
    req = urllib.request.Request(
        f"{SITE}{url_path}?guide_release=r87&verify={time.time_ns()}",
        headers={"Cache-Control": "no-cache", "User-Agent": "HSV-Guide-Release-Verification/1.0"}
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as response:
            received = response.read()
        expected = (ROOT / path).read_bytes()
        return path, hashlib.sha256(received).digest() == hashlib.sha256(expected).digest()
    except Exception:
        return path, False


deadline = time.monotonic() + 600
attempt = 0
while True:
    attempt += 1
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(check, paths))
    missing = [path for path, ok in results if not ok]
    if not missing:
        print(f"GitHub Pages: {len(paths)} release files match local bytes over HTTPS.", flush=True)
        break
    print(f"Deployment check {attempt}: {len(missing)} files not propagated yet; first: {missing[0]}", flush=True)
    if time.monotonic() > deadline:
        raise SystemExit("Push completed, but live propagation could not be fully confirmed within 10 minutes.")
    # Bounded, non-busy deployment polling; no development server is started.
    time.sleep(20)
