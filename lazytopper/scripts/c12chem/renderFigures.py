"""CHEM-INFRA-1 (19 Dec 2026): render Class 12 Chemistry figures at build time. Called by rowsToTs.mjs; not imported by the app.

stdin: {"outDir": ..., "jobs": [{"rowId", "kind": "structure", "smiles", "out"} | {"rowId", "kind": "page-crop",
        "file", "page", "bbox": [x0, y0, x1, y1], "out"}]}
  structure  -> <outDir>/<rowId>.svg   RDKit 2D depiction of the exact SMILES: black-and-white atom palette, every dark colour
                                       rewritten to one navy (#14213D), white background, viewBox kept, numbers rounded to 1 dp.
  page-crop  -> <outDir>/<rowId>.webp  PyMuPDF render of `bbox` (PDF points, top-left origin) on 1-based `page` of `file`
                                       (an absolute path; rowsToTs.mjs resolves it), 200 dpi, WebP quality 80. A publisher
                                       watermark stamp (an Acrobat "/Private /Watermark" form XObject, e.g. NCERT's diagonal
                                       "(c) NCERT not to be republished") is blanked in memory first (CHEM-CONTENT-2); the file on
                                       disk is never changed.
Requires: pip install rdkit --break-system-packages (and pymupdf + pillow for page crops). Fails loudly on a bad SMILES.
"""
import io
import json
import os
import re
import sys

NAVY = "#14213D"


def structure_svg(smiles: str) -> str:
    from rdkit import Chem
    from rdkit.Chem import rdDepictor
    from rdkit.Chem.Draw import rdMolDraw2D

    mol = Chem.MolFromSmiles(smiles)
    if mol is None:
        raise ValueError(f"invalid SMILES: {smiles}")
    rdDepictor.SetPreferCoordGen(True)
    rdDepictor.Compute2DCoords(mol)
    d = rdMolDraw2D.MolDraw2DSVG(-1, -1)  # flexible canvas: size follows the molecule
    o = d.drawOptions()
    o.useBWAtomPalette()
    o.scalingFactor = 32  # px per Å on the flexible canvas (~48 px bonds)
    o.bondLineWidth = 2
    o.padding = 0.08
    o.addStereoAnnotation = False
    o.clearBackground = True
    rdMolDraw2D.PrepareAndDrawMolecule(d, mol)
    d.FinishDrawing()
    svg = d.GetDrawingText()
    svg = re.sub(r"<\?xml[^>]*\?>\s*", "", svg)
    svg = re.sub(r"<!--.*?-->\s*", "", svg, flags=re.S)
    svg = re.sub(r"#000000|#000\b", NAVY, svg, flags=re.I)
    svg = re.sub(r"(\d+\.\d)\d+", r"\1", svg)
    svg = re.sub(r"\s*\n\s*", "\n", svg).strip() + "\n"
    if "viewBox" not in svg:
        m = re.search(r"width='([\d.]+)px' height='([\d.]+)px'", svg)
        if m:
            svg = svg.replace("<svg ", f"<svg viewBox='0 0 {m.group(1)} {m.group(2)}' ", 1)
    colours = {c.upper() for c in re.findall(r"#[0-9A-Fa-f]{6}\b", svg)}
    stray = colours - {NAVY, "#FFFFFF"}
    if stray:
        raise ValueError(f"colour(s) left in structure SVG for {smiles}: {sorted(stray)}")
    return svg


_WM_OPS = re.compile(rb"[A-Za-z]+")
_WM_ALLOWED = {b"q", b"Q", b"re", b"W", b"n", b"cm", b"gs", b"Do"}


def _is_watermark_form(doc, xref: int) -> bool:
    """An Acrobat watermark stamp: a form XObject tagged /PieceInfo ... /Private /Watermark, or (the same stamp after the tag was
    stripped, as in the NCERT Exemplar PDFs) a page-sized form whose stream only clips and places two or more nested XObjects
    (operators q Q re W n cm gs Do and nothing that paints text or paths itself)."""
    if doc.xref_get_key(xref, "Subtype") != ("name", "/Form"):
        return False
    obj = doc.xref_object(xref, compressed=True)
    if "/Private/Watermark" in obj.replace(" ", ""):
        return True
    m = re.search(r"/BBox\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]", obj)
    if not m or float(m.group(3)) - float(m.group(1)) < 500 or float(m.group(4)) - float(m.group(2)) < 700:
        return False
    stream = doc.xref_stream(xref) or b""
    ops = set(_WM_OPS.findall(re.sub(rb"/[A-Za-z0-9_.]+", b"", stream)))
    return ops <= _WM_ALLOWED and stream.count(b"Do") >= 2


def strip_watermarks(doc) -> int:
    """Blank every watermark stamp (_is_watermark_form) in an in-memory PDF; the file on disk is never changed. Returns the count."""
    n = 0
    for xref in range(1, doc.xref_length()):
        try:
            hit = _is_watermark_form(doc, xref)
        except Exception:  # noqa: BLE001 - a free or broken xref is simply not a watermark
            continue
        if hit:
            doc.update_stream(xref, b"")
            n += 1
    return n


def page_crop_webp(path: str, page: int, bbox) -> bytes:
    import pymupdf
    from PIL import Image

    doc = pymupdf.open(path)
    strip_watermarks(doc)
    pix = doc[page - 1].get_pixmap(clip=pymupdf.Rect(*bbox), dpi=200)
    img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=80, method=6)
    return buf.getvalue()


def main() -> None:
    job = json.load(sys.stdin)
    out_dir = job["outDir"]
    os.makedirs(out_dir, exist_ok=True)
    for j in job["jobs"]:
        dest = os.path.join(out_dir, j["out"])
        if j["kind"] == "structure":
            with open(dest, "w", encoding="utf-8", newline="\n") as f:
                f.write(structure_svg(j["smiles"]))
        else:
            src = j["file"]
            if not os.path.isabs(src):
                raise ValueError(f"{j['rowId']}: page-crop file must be absolute: {src}")
            data = page_crop_webp(src, j["page"], j["bbox"])
            if not data:
                raise ValueError(f"{j['rowId']}: empty page crop")
            with open(dest, "wb") as f:
                f.write(data)
    print(json.dumps({"rendered": len(job["jobs"])}))


if __name__ == "__main__":
    main()
