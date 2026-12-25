# Makes the icons and splash screens for the Wii U, 3DS, DS and browser versions out of the Vita LiveArea art by BetterWinds
# (packaging/vita/sce_sys: icon0.png, livearea/contents/bg0.png and startup.png). It only crops, scales and layers those three images.
# Run: python3 tools/make_splash.py  (needs Pillow). The results are committed, so only run it again when that art changes.
import os, struct
from PIL import Image, ImageFilter
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
vita = os.path.join(root, "packaging", "vita", "sce_sys")
icon = Image.open(os.path.join(vita, "icon0.png")).convert("RGB")
back = Image.open(os.path.join(vita, "livearea", "contents", "bg0.png")).convert("RGB")
logo = Image.open(os.path.join(vita, "livearea", "contents", "startup.png")).convert("RGBA")
LOGO = (9, 47, 273, 91)          # the lettering inside startup.png
logo = logo.crop(LOGO)

def out(*p): return os.path.join(root, *p)

def splash(w, h, logo_w, name, crop=None, cy=0.5):
    b = back.crop(crop) if crop else back
    k = max(w / b.width, h / b.height); bw, bh = round(b.width * k), round(b.height * k)
    im = b.resize((bw, bh), Image.LANCZOS).crop(((bw - w) // 2, (bh - h) // 2, (bw - w) // 2 + w, (bh - h) // 2 + h)).convert("RGBA")
    l = logo.resize((logo_w, round(logo.height * logo_w / logo.width)), Image.LANCZOS)
    x, y = (w - l.width) // 2, round(h * cy - l.height / 2)
    pad = max(4, l.height // 3)                                       # a soft dark patch, so the maze does not run through the letters
    shade = Image.new("L", (w, h), 0); shade.paste(235, (x - pad // 2, y - pad // 2, x + l.width + pad // 2, y + l.height + pad // 2))
    im.paste((0, 0, 8, 255), (0, 0), shade.filter(ImageFilter.GaussianBlur(pad / 2)))
    im.alpha_composite(l, (x, y)); im.convert("RGB").save(name, optimize=True)

def ds_icon(name):                                                    # 32x32, 16 colours; the DS shows colour 0 as see-through, so it stays unused
    q = icon.resize((32, 32), Image.LANCZOS).quantize(15, dither=Image.Dither.NONE); pal = (q.getpalette() + [0] * 45)[:45]
    px = [v + 1 for v in q.tobytes()]
    data = b"".join(bytes(px[y * 32 + x] << 4 | px[y * 32 + x + 1] for x in range(0, 32, 2)) for y in range(31, -1, -1))
    table = bytes([255, 0, 255, 0]) + b"".join(bytes([pal[i * 3 + 2], pal[i * 3 + 1], pal[i * 3], 0]) for i in range(15))
    with open(name, "wb") as f:
        f.write(struct.pack("<2sIHHI", b"BM", 118 + len(data), 0, 0, 118) + struct.pack("<IiiHHIIiiII", 40, 32, 32, 1, 4, 0, len(data), 2835, 2835, 16, 0) + table + data)

splash(1280, 720, 520, out("packaging", "wiiu", "tv.png"))
splash(854, 480, 347, out("packaging", "wiiu", "drc.png"))
icon.save(out("packaging", "wiiu", "icon.png"), optimize=True)
splash(256, 128, 150, out("packaging", "n3ds", "banner.png"), crop=(0, 0, 840, 420))
icon.resize((48, 48), Image.LANCZOS).save(out("packaging", "n3ds", "icon.png"), optimize=True)
ds_icon(out("packaging", "nds", "icon.bmp"))
icon.resize((512, 512), Image.NEAREST).save(out("web", "play-icon-512.png"), optimize=True)
icon.resize((192, 192), Image.LANCZOS).save(out("web", "play-icon-192.png"), optimize=True)
icon.resize((180, 180), Image.LANCZOS).save(out("web", "play-apple-180.png"), optimize=True)
