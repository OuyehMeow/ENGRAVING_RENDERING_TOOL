#!/usr/bin/env python3
"""
Color Separation Scheme 2 Empirical Study Runner:
Custom Pen Palette / Spot-Color Perceptual Separation (CIELAB K-Means++ + Beer-Lambert Subtractive NNLS
vs. Opaque-Friendly Tint-Line Partition) -> Single Merged Multi-Layer Inkscape SVG.

All generated SVGs & preview PNGs are written strictly outside the Git repository to `--out-dir`.
"""
import argparse
import json
import os
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path(__file__).resolve().parents[2]
SPOT_CLI = REPO_ROOT / "src" / "engraving_lab" / "spot_cli.mjs"


def load_font(size: int):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def auto_crop_subject(img: Image.Image, thresh: int = 240, pad: int = 10) -> Image.Image:
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    x0, y0, x1, y1 = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
            sat = max(r, g, b) - min(r, g, b)
            if lum < thresh or sat > 22:
                if x < x0: x0 = x
                if x > x1: x1 = x
                if y < y0: y0 = y
                if y > y1: y1 = y
    if x1 <= x0 + 8 or y1 <= y0 + 8:
        return rgb
    return rgb.crop((max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad), min(h, y1 + pad)))


def add_banner_with_swatches(img: Image.Image, title: str, subtitle: str, palette_hex=None) -> Image.Image:
    bar_h = 84
    out = Image.new("RGB", (img.width, img.height + bar_h), (24, 22, 20))
    out.paste(img, (0, bar_h))
    draw = ImageDraw.Draw(out)
    draw.text((16, 10), title, fill=(248, 244, 236), font=load_font(23))
    draw.text((16, 44), subtitle, fill=(208, 198, 184), font=load_font(16))
    if palette_hex:
        r = 12
        start_x = img.width - 18 - len(palette_hex) * 32
        for idx, hx in enumerate(palette_hex):
            c = tuple(int(hx.lstrip("#")[i:i+2], 16) for i in (0, 2, 4))
            cx = start_x + idx * 32 + r
            cy = 42
            draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c, outline=(245, 240, 232), width=2)
    return out


def make_grid(images, cols: int, gap: int = 16, bg=(220, 214, 204)) -> Image.Image:
    rows = (len(images) + cols - 1) // cols
    tw = max(im.width for im in images)
    th = max(im.height for im in images)
    grid = Image.new("RGB", (cols * tw + (cols + 1) * gap, rows * th + (rows + 1) * gap), bg)
    for idx, im in enumerate(images):
        r, c = divmod(idx, cols)
        resized = im if im.size == (tw, th) else im.resize((tw, th), Image.Resampling.LANCZOS)
        grid.paste(resized, (gap + c * (tw + gap), gap + r * (th + gap)))
    return grid


def main():
    parser = argparse.ArgumentParser(description="Run Scheme 2 Spot-Color / Custom Pen Palette separation study.")
    parser.add_argument("--input", required=True, help="Path to source color image")
    parser.add_argument("--out-dir", required=True, help="External output directory (outside Git repo)")
    parser.add_argument("--width-mm", type=float, default=110.0, help="Subject physical width in mm")
    args = parser.parse_args()

    out_dir = Path(args.out_dir).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    src = Image.open(args.input).convert("RGB")
    cropped = auto_crop_subject(src, thresh=240, pad=10)
    work_w = 560
    work_h = int(round(work_w * (cropped.height / cropped.width)))
    work_img = cropped.resize((work_w, work_h), Image.Resampling.LANCZOS)

    raw_rgb_path = out_dir / "_work_rgb.raw"
    raw_rgb_path.write_bytes(work_img.tobytes())

    margin_mm = 6.0
    canvas_w_mm = args.width_mm + margin_mm * 2
    canvas_h_mm = args.width_mm * (work_h / work_w) + margin_mm * 2
    preview_w = 1100
    preview_h = int(round(preview_w * (canvas_h_mm / canvas_w_mm)))

    experiments = [
        {
            "jobName": "01_spot_auto5_subtractive",
            "title": "1. Auto 5-Pen K-Means + Subtractive Mix (Wavy)",
            "cfg": {
                "preset": "03_fine_wavy_banknote",
                "numColors": 5,
                "spotMode": "spot_subtractive",
                "mixStrength": 0.65,
                "subjectWidthMm": args.width_mm,
                "marginMm": margin_mm,
                "pitchMm": 0.42,
                "nibMm": 0.20,
                "waveAmpMm": 0.85,
                "whitePoint": 0.89,
                "usmAmount": 0.72,
                "minStrokeMm": 0.25,
                "exportPlatePreviews": True
            }
        },
        {
            "jobName": "02_spot_auto5_partition",
            "title": "2. Auto 5-Pen K-Means + Opaque Partition (Wavy)",
            "cfg": {
                "preset": "03_fine_wavy_banknote",
                "numColors": 5,
                "spotMode": "spot_partition",
                "mixStrength": 0.30,
                "subjectWidthMm": args.width_mm,
                "marginMm": margin_mm,
                "pitchMm": 0.42,
                "nibMm": 0.20,
                "waveAmpMm": 0.85,
                "whitePoint": 0.89,
                "usmAmount": 0.72,
                "minStrokeMm": 0.25,
                "exportPlatePreviews": False
            }
        },
        {
            "jobName": "03_spot_riso3_subtractive",
            "title": "3. Risograph 3-Pen (Yellow + Pink + Blue)",
            "cfg": {
                "preset": "03_fine_wavy_banknote",
                "paletteColors": ["#f5c400", "#e8256f", "#1c57b8"],
                "spotMode": "spot_subtractive",
                "mixStrength": 0.80,
                "subjectWidthMm": args.width_mm,
                "marginMm": margin_mm,
                "pitchMm": 0.42,
                "nibMm": 0.20,
                "waveAmpMm": 0.85,
                "whitePoint": 0.89,
                "usmAmount": 0.72,
                "minStrokeMm": 0.25,
                "exportPlatePreviews": False
            }
        },
        {
            "jobName": "04_spot_vintage3_tonal",
            "title": "4. Vintage 3-Pen (Ochre + Prussian Blue + Sepia)",
            "cfg": {
                "preset": "02_fine_7level_tonal_band",
                "paletteColors": ["#cf8f32", "#1f5a85", "#241c18"],
                "spotMode": "spot_subtractive",
                "mixStrength": 0.70,
                "subjectWidthMm": args.width_mm,
                "marginMm": margin_mm,
                "pitchMm": 0.42,
                "nibMm": 0.20,
                "waveAmpMm": 0.0,
                "whitePoint": 0.89,
                "usmAmount": 0.75,
                "minStrokeMm": 0.25,
                "exportPlatePreviews": False
            }
        }
    ]

    all_stats = []
    full_cards = []
    zoom_cards = []

    for exp in experiments:
        cmd = [
            "node", str(SPOT_CLI),
            str(raw_rgb_path), str(work_w), str(work_h),
            str(out_dir), exp["jobName"],
            str(preview_w), str(preview_h),
            json.dumps(exp["cfg"])
        ]
        res = subprocess.run(cmd, check=True, capture_output=True, text=True)
        stat = json.loads(res.stdout.strip().splitlines()[-1])
        all_stats.append(stat)
        print(f"OK {exp['jobName']}: {stat['totalPaths']} paths, {stat['penDownMeters']}m, palette={stat['palette']}")

        rgb_file = out_dir / f"{exp['jobName']}_preview.rgb"
        im = Image.frombytes("RGB", (preview_w, preview_h), rgb_file.read_bytes())
        im.save(out_dir / f"{exp['jobName']}_preview.png", optimize=True)
        rgb_file.unlink()

        sub = f"{len(stat['palette'])} pens | {stat['totalPaths']:,} paths | Pen-down {stat['penDownMeters']}m | Single SVG"
        full_cards.append(add_banner_with_swatches(im, exp["title"], sub, stat["palette"]))

        # Detail 1:1 crop centered on bouquet + turquoise/cobalt vase + peony + sunflower junction
        zx0, zy0 = int(preview_w * 0.16), int(preview_h * 0.22)
        zx1, zy1 = int(preview_w * 0.84), int(preview_h * 0.68)
        z_im = im.crop((zx0, zy0, zx1, zy1)).resize((960, 740), Image.Resampling.LANCZOS)
        zoom_cards.append(add_banner_with_swatches(z_im, exp["title"], "1:1 Detail Zoom (Peony / Sunflower / Vase)", stat["palette"]))

        if exp["cfg"].get("exportPlatePreviews"):
            plate_cards = []
            for ch in stat["channels"]:
                pf = out_dir / f"{exp['jobName']}_plate_{ch['key']}.rgb"
                pim = Image.frombytes("RGB", (preview_w, preview_h), pf.read_bytes())
                pim.save(out_dir / f"{exp['jobName']}_plate_{ch['key']}.png", optimize=True)
                pf.unlink()
                p_sub = f"{ch['paths']:,} paths | {ch['penDownMeters']}m | Angle {ch['angleDeg']}deg"
                plate_cards.append(add_banner_with_swatches(
                    pim.resize((660, int(660 * preview_h / preview_w)), Image.Resampling.LANCZOS),
                    f"Layer {ch['label']}", p_sub, [ch["hex"]]
                ))
            # 5 plates in a single clean 5-column strip (or 3+2 -> let's use 5 columns for crisp side-by-side)
            strip = make_grid(plate_cards, cols=len(plate_cards), gap=12)
            strip.save(out_dir / "spot_5_plates_breakdown.png", optimize=True)

    raw_rgb_path.unlink(missing_ok=True)
    (out_dir / "spot_stats.json").write_text(json.dumps(all_stats, indent=2), encoding="utf-8")

    make_grid(full_cards, cols=2, gap=18).save(out_dir / "spot_comparison_2x2.png", optimize=True)
    make_grid(zoom_cards, cols=2, gap=18).save(out_dir / "spot_detail_zoom_2x2.png", optimize=True)
    print(f"Done! Outputs saved in {out_dir}")


if __name__ == "__main__":
    main()
