# Draws the Wii U menu icon (128x128), the TV splash (1280x720) and the GamePad splash (854x480) from scratch, in the same dot-matrix style as the 3DS art.
# Nothing here comes from the original game. Run: python3 make_art.py  (needs Pillow). Writes icon.png, tv.png and drc.png next to this file.
import os
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "..", "n3ds", "make_art.py")).read().split("# icon 48x48")[0]
exec(src)

def save(im, w, h, name):
    im = im.filter(ImageFilter.GaussianBlur(S * 0.25)).resize((w, h), Image.LANCZOS)
    im.save(os.path.join(here, name))

def title(w, h, name, cell, r, ytext, ybase, hgt, yfloor, fstep):
    im = bg(w, h); d = ImageDraw.Draw(im)
    tw = (10 * 5 + 9 * 0.55) * cell                   # width of PAC'N-JUMP at this cell size
    x = (w - tw) / 2
    arc(d, w, h, x, x + tw, ybase, hgt, 30, r * 1.45)
    text(d, "PAC'N-JUMP", x, ytext, cell, r, (255, 214, 64), gap=0.55)
    floor_dots(d, x, x + tw, yfloor, fstep, r * 1.2)
    save(im, w, h, name)

w = h = 128
im = bg(w, h); d = ImageDraw.Draw(im)
arc(d, w, h, 18, 110, 42, 24, 10, 3.0)
text(d, "PNJ", 9, 52, 6.3, 2.6, (255, 214, 64), gap=0.9)
floor_dots(d, 14, 114, 114, 8.5, 2.6)
save(im, w, h, "icon.png")
title(1280, 720, "tv.png", 20.0, 8.6, 330, 250, 130, 560, 36)
title(854, 480, "drc.png", 13.3, 5.7, 220, 165, 87, 373, 24)
