"""Generate icons + OG image for AUverse. Requires Pillow.

Usage: python3 scripts/generate-assets.py
"""

from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = os.path.join(ROOT, "public", "icons")
PUBLIC = os.path.join(ROOT, "public")
os.makedirs(ICONS, exist_ok=True)

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REGULAR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def diagonal_gradient(size, start, end):
    img = Image.new("RGB", (size, size), start)
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = lerp(start, end, t)
    return img


def bubble_mark(size=1024, ratio=1.0, sparkle=True):
    """Draw the AUverse mark on a transparent canvas."""
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    s = size * ratio
    offset = (size - s) / 2

    def xy(x, y):
        return (offset + x * s / 1024, offset + y * s / 1024)

    box = [xy(238, 300), xy(786, 688)]
    draw.rounded_rectangle(box, radius=int(118 * s / 1024), fill=(255, 255, 255, 255))
    draw.polygon(
        [xy(310, 620), xy(310, 810), xy(500, 675)],
        fill=(255, 255, 255, 255),
    )
    dot_r = 35 * s / 1024
    for cx in (398, 512, 626):
        draw.ellipse(
            [xy(cx, 494)[0] - dot_r, xy(cx, 494)[1] - dot_r,
             xy(cx, 494)[0] + dot_r, xy(cx, 494)[1] + dot_r],
            fill=(124, 58, 237, 255),
        )

    if sparkle:
        def star(cx, cy, r_out, r_in, fill):
            points = []
            for i in range(8):
                angle = math.pi / 4 * i - math.pi / 2
                r = r_out if i % 2 == 0 else r_in
                points.append(xy(cx + math.cos(angle) * r, cy + math.sin(angle) * r))
            draw.polygon(points, fill=fill)

        star(805, 245, 72, 20, (255, 255, 255, 245))
        star(742, 300, 30, 9, (255, 255, 255, 190))

    return layer


def make_icon(size, ratio=1.0, maskable=False):
    big = 1024
    bg = diagonal_gradient(big, (139, 92, 246), (236, 72, 153))
    bg = bg.convert("RGBA")

    # glow
    glow = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([-220, -260, 620, 520], fill=(255, 255, 255, 55))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    bg = Image.alpha_composite(bg, glow)

    # subtle ring
    ring = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.ellipse([560, 520, 1180, 1140], outline=(255, 255, 255, 40), width=10)
    bg = Image.alpha_composite(bg, ring)

    mark = bubble_mark(big, ratio=ratio, sparkle=not maskable)
    composed = Image.alpha_composite(bg, mark)
    return composed.resize((size, size), Image.LANCZOS).convert("RGB")


make_icon(192, 0.86).save(os.path.join(ICONS, "icon-192.png"))
make_icon(512, 0.86).save(os.path.join(ICONS, "icon-512.png"))
make_icon(512, 0.62, maskable=True).save(os.path.join(ICONS, "icon-maskable-512.png"))
make_icon(180, 0.86).save(os.path.join(ICONS, "apple-touch-icon.png"))
make_icon(32, 0.94).save(os.path.join(ICONS, "favicon-32.png"))


def og_image():
    W, H = 1200, 630
    bg = Image.new("RGB", (W, H), (6, 8, 15))
    draw = ImageDraw.Draw(bg)

    # grid
    for x in range(0, W, 48):
        draw.line([(x, 0), (x, H)], fill=(20, 26, 40), width=1)
    for y in range(0, H, 48):
        draw.line([(0, y), (W, y)], fill=(20, 26, 40), width=1)

    glows = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glows)
    gd.ellipse([-200, -180, 620, 480], fill=(139, 92, 246, 150))
    gd.ellipse([420, 300, 1000, 850], fill=(236, 72, 153, 85))
    gd.ellipse([900, -200, 1400, 300], fill=(29, 155, 240, 60))
    glows = glows.filter(ImageFilter.GaussianBlur(150))
    bg = Image.alpha_composite(bg.convert("RGBA"), glows).convert("RGB")
    draw = ImageDraw.Draw(bg)

    bold = ImageFont.truetype(FONT_BOLD, 104)
    semi = ImageFont.truetype(FONT_BOLD, 54)
    body = ImageFont.truetype(FONT_REGULAR, 27)
    small = ImageFont.truetype(FONT_BOLD, 19)

    # logo mark
    mark = bubble_mark(120, 0.92).resize((120, 120), Image.LANCZOS)
    tile = diagonal_gradient(120, (139, 92, 246), (236, 72, 153)).convert("RGBA")
    rounded = Image.new("L", (120, 120), 0)
    ImageDraw.Draw(rounded).rounded_rectangle([0, 0, 119, 119], radius=28, fill=255)
    tile.putalpha(rounded)
    tile = Image.alpha_composite(tile, mark)
    bg.paste(tile.convert("RGB"), (76, 66), tile)
    draw = ImageDraw.Draw(bg)

    draw.text((212, 84), "AUverse", font=ImageFont.truetype(FONT_BOLD, 46), fill=(241, 245, 249))

    draw.text((78, 204), "Ide kamu.", font=ImageFont.truetype(FONT_BOLD, 80), fill=(241, 245, 249))
    draw.text((78, 288), "Jadi AU", font=ImageFont.truetype(FONT_BOLD, 80), fill=(241, 245, 249))
    draw.text((78, 372), "yang hidup.", font=ImageFont.truetype(FONT_BOLD, 80), fill=(241, 245, 249))
    draw.text(
        (82, 496),
        "Judul, alur, karakter, chat WhatsApp, timeline X,",
        font=body,
        fill=(148, 163, 184),
    )
    draw.text(
        (82, 530),
        "ending, dan sampul — semuanya dari Gemini AI.",
        font=body,
        fill=(148, 163, 184),
    )

    chips = [("Chat WA", (37, 211, 102)), ("Timeline X", (29, 155, 240)), ("Gemini AI", (139, 92, 246))]
    cx = 82
    for label, color in chips:
        tw = draw.textlength(label, font=small)
        draw.rounded_rectangle([cx, 568, cx + tw + 32, 608], radius=20, outline=color, width=2)
        draw.text((cx + 16, 578), label, font=small, fill=color)
        cx += tw + 46

    # phone mock
    phone = Image.new("RGBA", (300, 470), (0, 0, 0, 0))
    pd = ImageDraw.Draw(phone)
    pd.rounded_rectangle([0, 0, 299, 469], radius=44, fill=(5, 8, 13, 255), outline=(60, 70, 92, 255), width=2)
    pd.rounded_rectangle([8, 8, 291, 461], radius=38, fill=(11, 20, 26, 255))
    pd.rounded_rectangle([8, 8, 291, 72], radius=38, fill=(31, 44, 52, 255))
    pd.rectangle([8, 50, 291, 72], fill=(31, 44, 52, 255))
    pd.ellipse([24, 24, 58, 58], fill=(244, 114, 182, 255))
    pd.text((33, 32), "R", font=ImageFont.truetype(FONT_BOLD, 19), fill=(255, 255, 255))
    pd.text((68, 27), "rantau & rani", font=ImageFont.truetype(FONT_BOLD, 14), fill=(240, 245, 250))
    pd.text((68, 45), "3 anggota · online", font=ImageFont.truetype(FONT_REGULAR, 10), fill=(148, 163, 184))

    bubbles = [
        (24, 96, 210, 140, (32, 44, 51), "lo serius mau pindah?"),
        (80, 156, 268, 200, (0, 92, 75), "iye. besok pagi flight-nya"),
        (24, 216, 170, 254, (32, 44, 51), "terus gue?"),
        (62, 270, 268, 336, (0, 92, 75), "udah gue titip ke kamu."),
        (62, 346, 268, 392, (0, 92, 75), "jangan lupa disiram."),
    ]
    for x1, y1, x2, y2, color, label in bubbles:
        pd.rounded_rectangle([x1, y1, x2, y2], radius=14, fill=color)
        pd.text((x1 + 10, y1 + 10), label, font=ImageFont.truetype(FONT_REGULAR, 11), fill=(235, 240, 244))

    pd.rounded_rectangle([20, 404, 280, 438], radius=17, fill=(32, 44, 51))
    pd.text((36, 416), "Ketik pesan", font=ImageFont.truetype(FONT_REGULAR, 11), fill=(120, 135, 145))
    pd.ellipse([248, 406, 276, 434], fill=(37, 211, 102))
    phone = phone.rotate(4, expand=True, resample=Image.BICUBIC)
    bg.paste(phone.convert("RGB"), (846, 92), phone)

    # tweet card
    card = Image.new("RGBA", (300, 166), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([0, 0, 299, 165], radius=24, fill=(13, 16, 22, 250), outline=(40, 50, 68, 255), width=1)
    cd.ellipse([18, 18, 52, 52], fill=(29, 155, 240, 255))
    cd.text((27, 26), "D", font=ImageFont.truetype(FONT_BOLD, 19), fill=(255, 255, 255))
    cd.text((62, 21), "dara", font=ImageFont.truetype(FONT_BOLD, 14), fill=(240, 245, 250))
    cd.text((62, 39), "@darawrites · 2j", font=ImageFont.truetype(FONT_REGULAR, 10), fill=(148, 163, 184))
    cd.text((20, 72), "aku masih hafal jalan", font=ImageFont.truetype(FONT_REGULAR, 12), fill=(225, 232, 240))
    cd.text((20, 90), "pulang ke kamu.", font=ImageFont.truetype(FONT_REGULAR, 12), fill=(225, 232, 240))
    cd.text((20, 118), "Suka 9.4rb   Repost 1.2rb", font=ImageFont.truetype(FONT_BOLD, 11), fill=(120, 135, 150))
    card = card.rotate(-5, expand=True, resample=Image.BICUBIC)
    bg.paste(card.convert("RGB"), (742, 432), card)

    bg.save(os.path.join(PUBLIC, "og.png"), quality=92)
    print("og.png written")


og_image()
print("assets done")
