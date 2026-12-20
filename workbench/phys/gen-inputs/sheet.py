import sys, json, os
import pymupdf
from PIL import Image, ImageDraw, ImageFont
B = json.load(open("/home/claude/wt/phys-ingest-3/lazytopper/scripts/c12phys/figureBoxes.json"))
extra = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
B.update(extra)
SRC = "/home/claude/pi3/srcroot"
ids = [l.strip() for l in open(sys.argv[1]) if l.strip()]
out = sys.argv[2]; per = int(sys.argv[3])
cells = []
for i in ids:
    b = B.get(i)
    if not b: cells.append((i + " NO BOX", None)); continue
    if not b["figures"]: cells.append((i + " EMPTY", None)); continue
    doc = pymupdf.open(os.path.join(SRC, b["pdf"]))
    for k, f in enumerate(b["figures"]):
        pix = doc[f["page"] - 1].get_pixmap(dpi=110, clip=pymupdf.Rect(*f["bbox"]))
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        cells.append((f"{i}#{k+1} p{f['page']}", im))
W, H = 330, 250
font = ImageFont.load_default()
n = 0
for s in range(0, len(cells), per):
    chunk = cells[s:s + per]; cols = 3; rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * W, rows * H), "white"); d = ImageDraw.Draw(sheet)
    for k, (name, im) in enumerate(chunk):
        x, y = (k % cols) * W, (k // cols) * H
        if im is not None:
            im = im.copy(); im.thumbnail((W - 8, H - 20)); sheet.paste(im, (x + 4, y + 16))
        d.rectangle([x, y, x + W - 1, y + H - 1], outline="red"); d.text((x + 4, y + 2), name.replace("C12P-", ""), fill="blue", font=font)
    sheet.save(f"{out}_{n:02d}.png"); n += 1
print(len(cells), n)
