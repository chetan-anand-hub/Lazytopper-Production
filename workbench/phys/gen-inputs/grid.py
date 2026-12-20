import sys, pymupdf
from PIL import Image, ImageDraw, ImageFont
# grid.py <pdf> <page> <out.png> [y0 y1] : render with a 50 pt grid labelled in PDF points
pdf, pno, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
doc = pymupdf.open(pdf if pdf.startswith("/") else "/home/claude/pi3/srcroot/" + pdf); page = doc[pno - 1]
r = page.rect
y0 = float(sys.argv[4]) if len(sys.argv) > 4 else 0; y1 = float(sys.argv[5]) if len(sys.argv) > 5 else r.height
dpi = 80; s = dpi / 72
pix = page.get_pixmap(dpi=dpi, clip=pymupdf.Rect(0, y0, r.width, y1))
im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples); d = ImageDraw.Draw(im)
for x in range(0, int(r.width) + 1, 50):
    d.line([(x * s, 0), (x * s, im.height)], fill=(255, 120, 120)); d.text((x * s + 2, 2), str(x), fill="red")
for y in range(int(y0 // 50 * 50), int(y1) + 1, 50):
    yy = (y - y0) * s
    if yy < 0: continue
    d.line([(0, yy), (im.width, yy)], fill=(120, 120, 255)); d.text((2, yy + 1), str(y), fill="blue")
im.save(out); print(r.width, r.height)
