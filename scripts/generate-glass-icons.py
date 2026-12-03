"""Render the supplied glass treatment as static PNGs; no runtime CSS dependency.

The HSV mark retains its nested diamond proportions (914:564:196).
Maskable output stays fully opaque and keeps the mark in the central safe circle.
"""
from math import sin, cos, radians
from PIL import Image, ImageDraw, ImageFilter

SIZE = 1024
STOPS = ((0, (20, 190, 245)), (.48, (0, 133, 220)), (1, (0, 75, 180)))


def background():
    image = Image.new("RGBA", (SIZE, SIZE))
    pixels = image.load()
    dx, dy = sin(radians(145)), -cos(radians(145))
    for y in range(SIZE):
        for x in range(SIZE):
            t = (x * dx + y * dy) / ((SIZE - 1) * (dx + dy))
            low, high = (STOPS[0], STOPS[1]) if t <= .48 else (STOPS[1], STOPS[2])
            amount = (t - low[0]) / (high[0] - low[0])
            color = [a + (b - a) * amount for a, b in zip(low[1], high[1])]
            # The reference's diagonal glass sheen, baked into the image.
            sheen_t = (x + y) / (2 * (SIZE - 1))
            sheen = .35 * max(0, 1 - sheen_t / .38) + .08 * max(0, (sheen_t - .72) / .28)
            color = [round(c * (1 - sheen) + 255 * sheen) for c in color]
            # Subtle inset shading at the bottom edge.
            shade = .22 * max(0, (y / SIZE - .965) / .035)
            pixels[x, y] = (*[round(c * (1 - shade)) for c in color], 255)
    return image


def diamond(draw, radius, fill):
    center = SIZE / 2
    draw.polygon([(center, center - radius), (center + radius, center),
                  (center, center + radius), (center - radius, center)], fill=fill)


def render(maskable=False):
    image = background()
    mark = Image.new("RGBA", image.size)
    draw = ImageDraw.Draw(mark)
    radius = SIZE * .36
    diamond(draw, radius, "#ffffff")
    diamond(draw, radius * 564 / 914, "#231f20")
    diamond(draw, radius * 196 / 914, "#ffffff")
    shadow = Image.new("RGBA", image.size, (0, 30, 80, 0))
    shadow.putalpha(mark.getchannel("A").filter(ImageFilter.GaussianBlur(SIZE * .018))
                    .point(lambda alpha: round(alpha * .25)))
    image.alpha_composite(shadow, (0, round(SIZE * .018)))
    image.alpha_composite(mark)
    if not maskable:
        radius = round(SIZE * 30 / 220)
        mask = Image.new("L", image.size)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, SIZE - 1, SIZE - 1), radius, fill=255)
        # Thin translucent light edge, not the former white padding.
        edge = Image.new("RGBA", image.size)
        ImageDraw.Draw(edge).rounded_rectangle((1, 1, SIZE - 2, SIZE - 2), radius,
                                               outline=(255, 255, 255, 107), width=3)
        image.alpha_composite(edge)
        image.putalpha(mask)
    return image


if __name__ == "__main__":
    regular = render()
    for name, size in (("favicon-r93.png", 64), ("pwa-icon-192.png", 192),
                       ("pwa-icon-512.png", 512)):
        regular.resize((size, size), Image.Resampling.LANCZOS).save(name, optimize=True)
    render(maskable=True).resize((512, 512), Image.Resampling.LANCZOS).save(
        "pwa-icon-maskable-512.png", optimize=True)
