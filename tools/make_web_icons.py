# Draws the icons for the browser build (web/play-icon-512.png, play-icon-192.png and play-apple-180.png) from scratch, in the same dot-matrix style as the 3DS art.
# Nothing here comes from the original game. Run: python3 tools/make_web_icons.py  (needs Pillow).
import os
here = os.path.dirname(os.path.abspath(__file__)); web = os.path.join(here, "..", "web")
src = open(os.path.join(here, "..", "packaging", "n3ds", "make_art.py")).read().split("# icon 48x48")[0]
exec(src)
w = h = 512
im = bg(w, h); d = ImageDraw.Draw(im)
arc(d, w, h, 70, 442, 170, 96, 14, 11)
text(d, "PNJ", 36, 205, 25, 10.5, (255, 214, 64), gap=0.9)
floor_dots(d, 56, 456, 455, 34, 10.5)
big = im.filter(ImageFilter.GaussianBlur(S * 0.25)).resize((w, h), Image.LANCZOS)
big.save(os.path.join(web, "play-icon-512.png"))
big.resize((192, 192), Image.LANCZOS).save(os.path.join(web, "play-icon-192.png"))
big.resize((180, 180), Image.LANCZOS).save(os.path.join(web, "play-apple-180.png"))
