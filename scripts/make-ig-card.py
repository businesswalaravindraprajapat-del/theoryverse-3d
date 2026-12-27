import json
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path.cwd()
MODELS_PATH = ROOT / "src" / "data" / "models.json"
OUT_PATH = ROOT / "public" / "social" / "latest-ig-card.jpg"

CATEGORY_FALLBACK_WEBP = {
    "house": "public/images/models/house-duplex-villa.webp",
    "car": "public/images/models/car-apex-gtx.webp",
    "electronics": "public/images/models/elec-edge-ai-board.webp",
    "engines": "public/images/models/engine-electric-turbine.webp",
    "aerospace": "public/images/models/space-ion-probe.webp",
    "fusion": "public/images/models/fusion-tokamak-reactor.webp",
    "water": "public/images/models/water-ro-desalination.webp",
    "robotics": "public/images/models/elec-drone-fc.webp",
}

def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()

def resolve_image(model: dict) -> Path:
    raw = str(model.get("image", "")).lstrip("./")
    p = ROOT / "public" / raw
    if p.exists() and p.suffix.lower() in {".webp", ".jpg", ".jpeg", ".png"}:
        return p
    fb = ROOT / CATEGORY_FALLBACK_WEBP.get(model.get("category", ""), "public/images/models/house-duplex-villa.webp")
    return fb

def main():
    models = json.loads(MODELS_PATH.read_text(encoding="utf-8"))
    if not models:
        raise SystemExit("No models found in src/data/models.json")
    model = models[0]

    W, H = 1080, 1080
    canvas = Image.new("RGB", (W, H), (7, 11, 20))
    draw = ImageDraw.Draw(canvas)

    # Subtle engineering grid background
    for x in range(0, W, 60):
        draw.line([(x, 0), (x, H)], fill=(15, 28, 52), width=1)
    for y in range(0, H, 60):
        draw.line([(0, y), (W, y)], fill=(15, 28, 52), width=1)

    # Top glowing accent bar
    draw.rectangle([0, 0, W, 10], fill=(34, 211, 238))

    font_brand = load_font(34, bold=True)
    font_handle = load_font(26, bold=True)
    font_pill = load_font(24, bold=True)
    font_title = load_font(44, bold=True)
    font_sub = load_font(26, bold=False)
    font_price = load_font(48, bold=True)
    font_footer = load_font(24, bold=False)

    # Header
    draw.text((60, 44), "THEORYVERSE 3D", font=font_brand, fill=(248, 250, 252))
    draw.text((60, 88), "3D Models • CAD Blueprints • Full BOM", font=font_sub, fill=(148, 163, 184))

    badge_text = f"NEW {model.get('version', 'v1.0')}"
    b_box = [W - 260, 46, W - 60, 102]
    draw.rounded_rectangle(b_box, radius=28, fill=(14, 116, 144), outline=(56, 189, 248), width=2)
    draw.text(((b_box[0] + b_box[2]) // 2, (b_box[1] + b_box[3]) // 2), badge_text, font=font_pill, fill=(240, 249, 255), anchor="mm")

    # Product image container (960x540 crisp 16:9)
    img_x, img_y, img_w, img_h = 60, 146, 960, 540
    draw.rounded_rectangle([img_x - 3, img_y - 3, img_x + img_w + 3, img_y + img_h + 3], radius=26, fill=(30, 41, 59), outline=(56, 189, 248), width=3)

    src_path = resolve_image(model)
    with Image.open(src_path) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im = ImageOps.fit(im, (img_w, img_h), Image.Resampling.LANCZOS)
        mask = Image.new("L", (img_w, img_h), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, img_w, img_h], radius=24, fill=255)
        canvas.paste(im, (img_x, img_y), mask)

    # Price pill overlay on bottom-right of image (auto-sized & centered)
    is_free = model.get("tier") == "free" or int(model.get("priceInr") or 0) == 0
    price_str = "FREE PACK" if is_free else f"Rs. {int(model['priceInr']):,}"
    p_bbox = draw.textbbox((0, 0), price_str, font=font_price)
    pill_w = max(250, (p_bbox[2] - p_bbox[0]) + 56)
    pr_box = [img_x + img_w - pill_w - 20, img_y + img_h - 88, img_x + img_w - 20, img_y + img_h - 18]
    draw.rounded_rectangle(pr_box, radius=18, fill=(7, 11, 20), outline=(52, 211, 153), width=3)
    draw.text(((pr_box[0] + pr_box[2]) // 2, (pr_box[1] + pr_box[3]) // 2), price_str, font=font_price, fill=(52, 211, 153), anchor="mm")

    # Category tag overlay on top-left of image (auto-sized & centered)
    cat_label = str(model.get("category", "3D")).upper()
    c_bbox = draw.textbbox((0, 0), cat_label, font=font_pill)
    cat_w = max(140, (c_bbox[2] - c_bbox[0]) + 44)
    c_box = [img_x + 20, img_y + 20, img_x + 20 + cat_w, img_y + 66]
    draw.rounded_rectangle(c_box, radius=12, fill=(7, 11, 20), outline=(148, 163, 184), width=2)
    draw.text(((c_box[0] + c_box[2]) // 2, (c_box[1] + c_box[3]) // 2), cat_label, font=font_pill, fill=(226, 232, 240), anchor="mm")

    # Title block
    title = str(model.get("titleEn", "3D Engineering Model"))
    lines = textwrap.wrap(title, width=32)[:2]
    y_cursor = 720
    for line in lines:
        draw.text((60, y_cursor), line, font=font_title, fill=(248, 250, 252))
        y_cursor += 54

    # Feature chips row
    bom_count = len(model.get("bom") or [])
    est_cost = model.get("estimatedBuildCostInr")
    chip_text = f"Photo Preview  •  CAD SVG  •  {bom_count}-Part BOM  •  3D .OBJ"
    draw.text((60, y_cursor + 12), chip_text, font=font_sub, fill=(125, 211, 252))

    if est_cost:
        draw.text((60, y_cursor + 52), f"Est. Real Build Cost: Rs. {int(est_cost):,}", font=font_sub, fill=(148, 163, 184))

    # Footer bar
    draw.rectangle([0, H - 110, W, H], fill=(13, 21, 38))
    draw.line([(0, H - 110), (W, H - 110)], fill=(56, 189, 248), width=2)
    draw.text((60, H - 76), "@examgurushorts", font=font_handle, fill=(244, 114, 182))
    draw.text((345, H - 74), "|   Daily Auto Release • Link in Bio", font=font_footer, fill=(203, 213, 225))
    draw.text((60, H - 40), "businesswalaravindraprajapat-del.github.io/theoryverse-3d", font=font_footer, fill=(148, 163, 184))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT_PATH, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"Generated IG card: {OUT_PATH} ({OUT_PATH.stat().st_size // 1024} KB) from {src_path.name} for {model['slug']}")

if __name__ == "__main__":
    main()
