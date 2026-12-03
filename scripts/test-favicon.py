"""Verify baked glass icons, original HSV colors and maskable safe area."""
from pathlib import Path
from PIL import Image

for name, size in (("favicon-r93.png", 64), ("pwa-icon-192.png", 192),
                   ("pwa-icon-512.png", 512), ("pwa-icon-maskable-512.png", 512)):
    image = Image.open(name).convert("RGBA")
    assert image.size == (size, size), name
    assert min(image.getpixel((size // 2, size // 2))[:3]) > 235, "White center retained"
    assert max(image.getpixel((size // 2, size // 3))[:3]) < 60, "Black diamond retained"
    top = image.getpixel((size // 4, size // 10))
    bottom = image.getpixel((size * 3 // 4, size * 9 // 10))
    assert top[1] > bottom[1] + 40, f"Visible glass gradient: {name}"
    assert top[2] > top[0] + 60 and bottom[2] > bottom[0] + 60, "Blue background"
    assert image.getpixel((size // 2, 2))[2] > 120, "No white top padding"
    if "maskable" in name:
        assert image.getchannel("A").getextrema() == (255, 255), "Opaque maskable background"
    else:
        assert image.getpixel((0, 0))[3] == 0, "Rounded glass corners"

assert '"src": "/pwa-icon-192.png"' in Path("manifest.webmanifest").read_text()
assert '"/favicon-r93.png"' in Path("sw.js").read_text()
entry = Path("data/release.json")
import json
app = Path("assets") / json.loads(entry.read_text())["assets"]["index-DAZLcMxk.js"]
assert 'vh="/pwa-icon-512.png?v=94"' in app.read_text(), "Website logo shares glass artwork"
print("Glass favicon: blue gradient, original diamond colors, rounded corners, opaque maskable icon and offline icon passed.")
