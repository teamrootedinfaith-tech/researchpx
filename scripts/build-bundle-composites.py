#!/usr/bin/env python3
"""Square 2-vial and 3-vial composites from the studio vial photos.

Each source is a 1080 product photo. The vial is cut out with the same
idea as home-mockup/build_hero.py: a soft silhouette, then composited onto
one continuous sage field taken from that photo. The printed label is left
as photographed.

Writes:
  public/images/bundles/<stem>_x2.webp
  public/images/bundles/<stem>_x3.webp
  public/images/w720/bundles/<stem>_x2.webp
  public/images/w720/bundles/<stem>_x3.webp
"""

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "images"
OUT = SRC / "bundles"
OUT_SMALL = SRC / "w720" / "bundles"
SIZE = 1080
SKIP = {"hero-vials.webp", "image-coming-soon.webp", "GHK-Cu_50mg_two-pack.webp"}

# Silhouette on the 1080 studio frame. The vial sits a little right of center.
# These points stay on the glass and the label, outside the white spotlight.
SILHOUETTE = [
    (556, 112),
    (478, 120),
    (398, 142),
    (386, 192),
    (402, 228),
    (422, 262),
    (410, 322),
    (390, 392),
    (372, 460),
    (368, 730),
    (376, 860),
    (400, 936),
    (456, 972),
    (556, 980),
    (656, 972),
    (710, 936),
    (734, 860),
    (740, 730),
    (742, 460),
    (722, 392),
    (698, 322),
    (686, 262),
    (696, 228),
    (720, 192),
    (726, 142),
    (634, 120),
]


def silhouette_alpha(size):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).polygon(SILHOUETTE, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(0.8))
    core = mask.filter(ImageFilter.MinFilter(11))
    alpha = np.array(mask).astype(np.float32) / 255
    edge = (np.array(mask) > 80) & (np.array(core) < 40)
    return alpha, edge


def sage_field(rgb):
    column = rgb[:860, 4:20].mean(axis=1)
    ys = np.linspace(0, len(column) - 1, rgb.shape[0])
    gradient = column[np.clip(ys.astype(np.int32), 0, len(column) - 1)]
    return np.repeat(gradient[:, None, :], rgb.shape[1], axis=1)


def isolate(path):
    image = Image.open(path).convert("RGB")
    if image.size != (SIZE, SIZE):
        image = image.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    rgb = np.array(image)
    alpha, edge = silhouette_alpha(SIZE)
    # The spotlight is pure white and sits just outside the glass. Drop it
    # so two copies do not show two white panels. The label face is darker
    # than this and stays untouched.
    alpha[edge & (rgb.min(axis=2) >= 248)] = 0
    field = sage_field(rgb)
    straight = np.zeros((SIZE, SIZE, 4), np.uint8)
    color = rgb.astype(np.float32) * alpha[..., None] + field * (1 - alpha[..., None])
    straight[..., :3] = np.clip(color, 0, 255).astype(np.uint8)
    straight[..., 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    cut = Image.fromarray(straight, "RGBA")
    return cut.crop(cut.getbbox()), field.astype(np.uint8)


def fit_height(image, height):
    height = max(1, int(round(height)))
    width = max(1, int(round(image.size[0] * height / image.size[1])))
    return image.resize((width, height), Image.Resampling.LANCZOS)


def compose(cut, field, count):
    canvas = Image.fromarray(field, "RGB").convert("RGBA")
    pad = 20
    avail = SIZE - pad * 2
    if count == 2:
        gap = 8
        one = fit_height(cut, avail)
        total = one.size[0] * 2 + gap
        if total > avail:
            one = fit_height(cut, avail * avail / total)
            total = one.size[0] * 2 + gap
        x = (SIZE - total) // 2
        y = (SIZE - one.size[1]) // 2
        canvas.alpha_composite(one, (x, y))
        canvas.alpha_composite(one, (x + one.size[0] + gap, y))
    else:
        aspect = cut.size[0] / cut.size[1]
        grow = 1.14
        overlap = -0.02
        side_h = int(avail / (aspect * (2 + grow - 2 * overlap)))
        front_h = min(avail, int(side_h * grow))
        side_h = max(1, int(front_h / grow))
        side = fit_height(cut, side_h)
        front = fit_height(cut, front_h)
        gap = -int(round(side.size[0] * overlap))
        total = side.size[0] * 2 + front.size[0] + 2 * gap
        if total > avail:
            scale = avail / total
            side = fit_height(cut, side_h * scale)
            front = fit_height(cut, front_h * scale)
            gap = -int(round(side.size[0] * overlap))
            total = side.size[0] * 2 + front.size[0] + 2 * gap
        x = (SIZE - total) // 2
        top = (SIZE - front.size[1]) // 2
        side_y = top + front.size[1] - side.size[1]
        right = x + side.size[0] + gap + front.size[0] + gap
        canvas.alpha_composite(side, (x, side_y))
        canvas.alpha_composite(side, (right, side_y))
        canvas.alpha_composite(front, (x + side.size[0] + gap, top))
    return canvas.convert("RGB")


def sources():
    files = sorted(path for path in SRC.glob("*.webp") if path.name not in SKIP)
    return files


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    OUT_SMALL.mkdir(parents=True, exist_ok=True)
    count = 0
    for path in sources():
        cut, field = isolate(path)
        stem = path.stem
        for vials in (2, 3):
            plate = compose(cut, field, vials)
            name = f"{stem}_x{vials}.webp"
            plate.save(OUT / name, "WEBP", quality=82, method=6)
            plate.resize((720, 720), Image.Resampling.LANCZOS).save(OUT_SMALL / name, "WEBP", quality=80, method=6)
            count += 2
        print(path.name)
    print(f"{len(list(sources()))} products, {count} files")


if __name__ == "__main__":
    main()
