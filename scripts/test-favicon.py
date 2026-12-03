"""Verify blue icon edges without changing the white HSV diamond."""
from pathlib import Path
from PIL import Image

for name, size in (("favicon-r92.png", 64), ("pwa-icon-192.png", 192),
                   ("pwa-icon-512.png", 512)):
    image = Image.open(name).convert("RGB")
    assert image.size == (size, size), name
    edge = [image.getpixel((x, y)) for x in range(size)
            for y in (0, size - 1)]
    edge += [image.getpixel((x, y)) for y in range(size)
             for x in (0, size - 1)]
    assert all(b > r + 60 and b > g + 40 for r, g, b in edge), name
    assert min(image.getpixel((size // 2, size // 2))) > 235, "White center retained"
    assert max(image.getpixel((size // 2, size // 3))) < 60, "Black diamond retained"

assert '"src": "/pwa-icon-192.png"' in Path("manifest.webmanifest").read_text()
assert '"/favicon-r92.png"' in Path("sw.js").read_text()
print("Favicon: blue outer edges, original diamond colors, square sizes and offline icon passed.")
