#!/usr/bin/env python3
"""Transparent bottle cutouts for the partner hero.

Traces the outer glass edge of the studio photos and writes WebP with alpha.
Originals in public/images are not modified.
"""

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "images"
OUT = SRC / "partners"

FILES = {
    "vial-px1.webp": "PX-1-SM_10mg.webp",
    "vial-px2.webp": "PX-2-TZ_10mg.webp",
    "vial-px3.webp": "PX-3-RT_10mg.webp",
}


def contour(lum):
    gx = np.abs(lum[:, 2:] - lum[:, :-2])
    height = lum.shape[0]
    left = np.full(height, np.nan)
    right = np.full(height, np.nan)

    def pick(y, x0, x1, thresh, side):
        band = gx[y, x0:x1]
        found = np.where(band >= thresh)[0]
        if len(found) == 0:
            return np.nan
        return x0 + int(found[0 if side == "L" else -1])

    for y in range(108, 206):
        left[y] = pick(y, 370, 460, 12, "L")
        right[y] = pick(y, 660, 760, 12, "R")
    for y in range(206, 400):
        left[y] = pick(y, 360, 430, 10, "L")
        right[y] = pick(y, 680, 770, 10, "R")
    for y in range(400, 930):
        left[y] = pick(y, 360, 410, 8, "L")
        right[y] = pick(y, 700, 770, 8, "R")
    for y in range(930, 1005):
        left[y] = pick(y, 370, 480, 12, "L")
        right[y] = pick(y, 620, 760, 12, "R")

    index = np.arange(height)
    good = np.isfinite(left) & np.isfinite(right)
    left = np.interp(index, index[good], left[good])
    right = np.interp(index, index[good], right[good])
    # Keep the outline on the glass. Bright horizontal streaks in a few
    # photos would otherwise pull the mask out to the frame.
    left = np.clip(left, 360, 480)
    right = np.clip(right, 640, 770)
    kernel = np.ones(11) / 11
    return np.convolve(left, kernel, mode="same"), np.convolve(right, kernel, mode="same")


def cut(path):
    rgb = np.array(Image.open(path).convert("RGB"))
    left, right = contour(rgb.mean(axis=2))
    height, width = rgb.shape[:2]
    mask = Image.new("L", (width, height), 0)
    draw = ImageDraw.Draw(mask)
    rows = list(range(112, 1000, 2))
    points = [(float(right[y]), float(y)) for y in rows]
    points.append((float((right[999] + left[999]) / 2), 1008.0))
    points += [(float(left[y]), float(y)) for y in reversed(rows)]
    points.append((float((left[112] + right[112]) / 2), 104.0))
    draw.polygon(points, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(1.15))
    alpha = np.array(mask).astype(np.float32) / 255
    core = np.array(mask.filter(ImageFilter.MinFilter(5))) > 210
    edge = (alpha > 0.05) & ~core
    alpha[edge & (rgb.min(axis=2) >= 248)] = 0
    rgba = np.dstack([rgb, np.clip(alpha * 255, 0, 255).astype(np.uint8)])
    image = Image.fromarray(rgba, "RGBA")
    return image.crop(image.getbbox())


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, source in FILES.items():
        image = cut(SRC / source)
        image.save(OUT / name, "WEBP", quality=92, method=6)
        print(name, image.size)


if __name__ == "__main__":
    main()
