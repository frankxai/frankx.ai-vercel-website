"""Cuts the crew figures for the 20-case test out of two pictures that are already public.

    python3 scripts/build-crew-figures.py

Nothing is drawn or generated. The paper behind each figure is divided out, so the figure can be laid on
any light sheet with `mix-blend-mode: multiply`. Mini Frank comes from the crew sheet Frank supplied for
/partnerships. The October model sheet in public/images/flagship-preview is a retired identity: do not use it.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/crew"
CREW, CAST = "public/images/partnerships/uva-rec-impact/original-crew.jpg", "public/images/flagship-preview/core-cast-sheet.png"
FIGURES = {
    # name: (source, box, scale, who, what)
    "frank-listens": (CREW, (4, 2, 142, 111), 3, "host.frank", "Mini Frank listens with a notebook"),
    "frank-writes": (CREW, (164, 2, 310, 111), 3, "host.frank", "Mini Frank writes on a sheet of paper"),
    "frank-decides": (CREW, (492, 2, 634, 111), 3, "host.frank", "Mini Frank with both hands on the finished page"),
    "brio-walks": (CAST, (546, 356, 708, 694), 1, "custom.brio", "Brio, a copper robot with a backpack, seen from the side"),
    "brio-reads": (CAST, (304, 356, 526, 694), 1, "custom.brio", "Brio reads a notebook"),
    "nilo-checks": (CAST, (308, 8, 524, 342), 1, "custom.nilo", "Nilo, a white robot, holds a camera"),
    "riff-stops": (CAST, (286, 704, 522, 968), 1, "custom.riff", "Riff, a red lobster, raises one claw"),
}


def lift(im: Image.Image) -> Image.Image:
    """Divide by the paper colour, interpolated between the four corners, so the paper turns white."""
    a = np.asarray(im.convert("RGB")).astype(float)
    h, w, _ = a.shape
    k = max(3, min(h, w) // 40)
    c = [np.median(a[y, x].reshape(-1, 3), 0) for y in (slice(0, k), slice(h - k, h)) for x in (slice(0, k), slice(w - k, w))]
    # A corner that a figure touches is dark. Use the brightest corner there instead.
    best = max(c, key=lambda v: v.sum())
    c = [v if v.sum() > best.sum() * 0.93 else best for v in c]
    y, x = np.mgrid[0:1:h * 1j, 0:1:w * 1j][..., None]
    paper = (c[0] * (1 - x) + c[1] * x) * (1 - y) + (c[2] * (1 - x) + c[3] * x) * y
    out = np.clip(a / paper, 0, 1)
    # Paper grain close to white becomes white, with a soft shoulder so contact shadows stay.
    low = out.min(-1, keepdims=True)
    t = np.clip((low - 0.90) / 0.07, 0, 1)
    out = out * (1 - t) + t
    return Image.fromarray((out * 255).round().astype("uint8"))


OUT.mkdir(parents=True, exist_ok=True)
record = {}
for name, (source, box, scale, who, what) in FIGURES.items():
    im = lift(Image.open(ROOT / source).crop(box))
    if scale > 1:
        im = im.resize((im.width * scale, im.height * scale), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2, 70, 2))
    path = OUT / f"{name}.webp"
    im.save(path, quality=84, method=6)
    record[path.name] = {
        "identity_id": who, "shows": what, "width": im.width, "height": im.height, "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "source": "/" + source.removeprefix("public/"), "source_sha256": hashlib.sha256((ROOT / source).read_bytes()).hexdigest(), "box": box,
    }
(OUT / "provenance.json").write_text(json.dumps({
    "schema": "frankx.crew-figures.v1", "builtBy": "scripts/build-crew-figures.py",
    "rights": "First-party FrankX characters, cut from pictures already public on frankx.ai. No new generation.",
    "use": "Illustration. Never beside a claim as proof, and never in place of a photo of Frank.",
    "figures": record}, indent=2) + "\n")
print(*(f"{n} {v['width']}x{v['height']} {v['bytes'] // 1024} KB" for n, v in record.items()), sep="\n")
