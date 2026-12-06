"""Genera los iconos PWA (emblema original del juego, no es un logotipo oficial)."""
from PIL import Image, ImageDraw
import os, sys
out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'icons')
os.makedirs(out, exist_ok=True)
def emblem(size, maskable=False):
    S = size * 4
    im = Image.new('RGBA', (S, S), (12, 12, 14, 255))
    d = ImageDraw.Draw(im)
    pad = S * (0.2 if maskable else 0.1)
    w = S - 2 * pad
    def P(x, y): return (pad + x / 96 * w, pad + y / 96 * w)
    shield = [P(48, 6), P(84, 18), P(84, 46), P(78, 66), P(64, 82), P(48, 90), P(32, 82), P(18, 66), P(12, 46), P(12, 18)]
    d.polygon(shield, fill=(196, 18, 47, 255), outline=(242, 239, 232, 255), width=int(S * 0.012))
    d.polygon([P(48, 6), P(84, 18), P(84, 46), P(48, 46)], fill=(224, 35, 63, 255))
    book = [P(26, 40), P(37, 37), P(48, 41), P(59, 37), P(70, 40), P(70, 64), P(59, 61), P(48, 65), P(37, 61), P(26, 64)]
    d.polygon(book, fill=(242, 239, 232, 255))
    d.line([P(48, 41), P(48, 65)], fill=(138, 12, 33, 255), width=int(S * 0.01))
    import math
    cx, cy = P(48, 25)
    r1, r2 = w * 0.09, w * 0.04
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        r = r1 if i % 2 == 0 else r2
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d.polygon(pts, fill=(217, 178, 107, 255))
    return im.resize((size, size), Image.LANCZOS)
for s in (192, 512):
    emblem(s).save(os.path.join(out, f'icon-{s}.png'))
emblem(512, True).save(os.path.join(out, 'icon-maskable-512.png'))
print('ok')
