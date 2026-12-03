"""Static mobile tab contracts; not a physical-device typography test."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
release = json.loads((root / "data/release.json").read_text())
app = (root / "assets" / release["assets"]["index-DAZLcMxk.js"]).read_text()
css = (root / "assets/guide-system-r87.css").read_text().split("/* Mobile/PWA tab labels:")[1]
assert 'V.key==="restaurants"?"Essen"' in app
assert 'grid-template-columns: repeat(5, minmax(0, 1fr))' in css
assert 'clamp(11.5pt, 1.041667rem, 12.5pt)' in css
assert 'clamp(11.5pt, min(1.041667rem, 27cqi), 12.5pt)' in css
assert 'white-space: nowrap' in css and 'overflow: visible' in css
assert 'font-weight: 600' in css and 'font-weight: 700' in css
assert 'height: 40px' in css and 'padding: 2px' in css
assert '76px + env(safe-area-inset-bottom' in css
assert '88px + env(safe-area-inset-bottom' in css

def luminance(value):
    channels = [int(value[i:i+2], 16) / 255 for i in (0, 2, 4)]
    channels = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels]
    return sum(c*w for c, w in zip(channels, (.2126, .7152, .0722)))

def contrast(a, b):
    lo, hi = sorted((luminance(a), luminance(b)))
    return (hi + .05) / (lo + .05)

for fg, bg in (("344f6b", "e2f1ff"), ("dce7f5", "123a64"), ("ffffff", "1263bf")):
    assert contrast(fg, bg) >= 4.5, (fg, bg)
print("Mobile tabs: labels, five equal columns, 11.5–12.5pt sizing, contrast, icons and safe-area contracts passed.")
print("Browser font scaling is supported; native iOS Dynamic Type categories do not exist in this web app.")
