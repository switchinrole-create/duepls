"""규칙괴담 layout: analog-horror CCTV / VHS look over three drawn scenes.

Story fields: rules (list of printed rules), clock ("02:13:07"), cam_label.
Beat fields: scene (notice | elevator | hallway | black | logo), rules (how many printed rules show), torn,
floor (int, or [from, to] to count during the beat), lit13, figure (flicker = glimpsed in the dark frames | near = it came closer), jolt (impact frame + shake),
glitch (heavy glitch for the whole beat).
"""
import math
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

import render as R

W, H = R.W, R.H
CAP_Y = R.CAPTION_Y + 90
RED = (200, 16, 16)
MYEONGJO = "/usr/share/fonts/truetype/nanum/NanumMyeongjoExtraBold.ttf"
BRUSH = "/usr/share/fonts/truetype/nanum/NanumBrush.ttf"
rng = np.random.default_rng(13)


# ---------- textures ----------
@lru_cache(None)
def grain_tiles():
    return [rng.normal(0, 14, (H, W, 1)).astype(np.float32) for _ in range(6)]


@lru_cache(None)
def vignette():
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
    v = np.clip(1.15 - d ** 2 * 0.75, 0.18, 1.0)
    v[::4] *= 0.86  # scanlines
    return v[..., None].astype(np.float32)


@lru_cache(None)
def concrete():
    n = rng.normal(0, 1, (H // 8, W // 8))
    im = Image.fromarray(np.uint8(np.clip(42 + n * 9, 0, 255))).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    return Image.merge("RGB", (im.point(lambda v: v * 0.92), im, im.point(lambda v: v * 0.95)))


# ---------- scenes ----------
def wrap(text, font, width):
    lines, cur = [], ""
    for word in text.split(" "):
        test = (cur + " " + word).strip()
        if font.getlength(test) > width and cur:
            lines.append(cur)
            cur = word
        else:
            cur = test
    return lines + [cur]


@lru_cache(None)
def notice(rules, shown, torn):
    """Printed rule sheet taped to the elevator wall; torn = the last shown rule is ripped off mid-sentence.
    Returns the image and the y of the newest rule (camera target)."""
    img = concrete().copy()
    pw, ph, top = 780, 790, 330
    paper = Image.new("RGBA", (pw, ph), (232, 226, 208, 255))
    arr = np.array(paper).astype(np.float32)
    arr[..., :3] += rng.normal(0, 6, (ph, pw, 1))
    stain = np.exp(-(((np.mgrid[0:ph, 0:pw][0] - 640) / 260.0) ** 2 + ((np.mgrid[0:ph, 0:pw][1] - 560) / 200.0) ** 2))
    arr[..., :3] -= stain[..., None] * np.array([30, 40, 70])
    paper = Image.fromarray(np.uint8(np.clip(arr, 0, 255)), "RGBA")
    d = ImageDraw.Draw(paper)
    title = ImageFont.truetype(MYEONGJO, 62)
    body = ImageFont.truetype(MYEONGJO, 44)
    d.text((pw / 2, 80), "엘리베이터 이용 안내", font=title, fill=(25, 22, 20), anchor="mm")
    d.line((70, 140, pw - 70, 140), fill=(25, 22, 20), width=4)
    y, newest = 185, 300
    for k, rule in enumerate(rules[:shown]):
        newest = y + 40
        for li, line in enumerate(wrap(f"{k + 1}. {rule}", body, pw - 150)):
            d.text((75 if li == 0 else 118, y), line, font=body, fill=(28, 24, 22))
            y += 62
        y += 34
        if k == 1:  # someone wrote on the sheet in red marker
            d.text((pw - 240, y - 34), "진짜임", font=ImageFont.truetype(BRUSH, 74), fill=(170, 10, 10))
            y += 50
    if not torn:
        d.text((pw - 70, ph - 60), "관리사무소", font=ImageFont.truetype(MYEONGJO, 36), fill=(60, 55, 50), anchor="rm")
    if torn:  # rip the bottom off just below the start of the newest rule
        cut = newest + 30
        pts = [(0, ph)] + [(x, cut + int(rng.integers(-28, 28))) for x in range(0, pw + 40, 40)] + [(pw, ph)]
        mask = Image.new("L", (pw, ph), 255)
        ImageDraw.Draw(mask).polygon(pts, fill=0)
        paper.putalpha(mask)
    paper = paper.rotate(-2.2, resample=Image.BICUBIC, expand=True)
    shadow = Image.new("RGBA", paper.size, (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 160), (0, 0), paper.split()[3])
    x0 = (W - paper.width) // 2
    img = img.convert("RGBA")
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18)), (x0 + 14, top + 22))
    img.alpha_composite(paper, (x0, top))
    tape = Image.new("RGBA", (170, 54), (220, 210, 150, 150))
    for tx in (x0 + 40, x0 + paper.width - 210):
        img.alpha_composite(tape.rotate(8 if tx < W / 2 else -8, expand=True), (tx, top - 22))
    return img.convert("RGB"), top + newest


@lru_cache(None)
def steel():
    streaks = rng.normal(0, 1, (1, W)).repeat(H, 0) * 8 + rng.normal(0, 3, (H, W))
    base = np.clip(70 + streaks, 0, 255)
    rgb = np.stack([base * 0.95, base, base * 1.04], -1)
    return Image.fromarray(np.uint8(np.clip(rgb, 0, 255)), "RGB")


@lru_cache(None)
def elevator(floor, lit13):
    img = steel().copy()
    d = ImageDraw.Draw(img)
    px0, px1, py0, py1 = 300, 780, 330, 1150
    d.rounded_rectangle((px0, py0, px1, py1), radius=30, fill=(28, 28, 30), outline=(120, 120, 125), width=6)
    d.rectangle((px0 + 60, py0 + 40, px1 - 60, py0 + 230), fill=(8, 4, 4))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    digits = ImageFont.truetype(R.FONT, 170)
    gd.text((W / 2, py0 + 135), str(floor), font=digits, fill=(255, 40, 20, 255), anchor="mm")
    labels = list(range(1, 13)) + ([13] if lit13 else [])
    f = ImageFont.truetype(R.FONT_SMALL, 46)
    for k, n in enumerate(labels):
        col, row = k % 3, k // 3  # three columns; the 13 button that should not exist sits alone on top
        cx, cy = W / 2 + (col - 1) * 130 + (130 if n == 13 else 0), py1 - 90 - row * 112
        on = n == 13 or n == floor
        d.ellipse((cx - 44, cy - 44, cx + 44, cy + 44), fill=(55, 55, 58), outline=(150, 150, 155), width=5)
        color = (255, 60, 30, 255) if on else (200, 200, 205, 255)
        if on:
            gd.ellipse((cx - 40, cy - 40, cx + 40, cy + 40), outline=color, width=8)
        gd.text((cx, cy), str(n), font=f, fill=color, anchor="mm")
    img = img.convert("RGBA")
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(16)))
    img.alpha_composite(glow)
    return img.convert("RGB")


def lerp(a, b, k):
    return a + (b - a) * k


@lru_cache(None)
def hallway(figure):
    """One-point perspective corridor with ceiling lights and doors.
    figure: None, "far" (a silhouette against the lit end of the hall) or "near" (it has come closer)."""
    img = Image.new("RGB", (W, H), (0, 0, 0))
    d = ImageDraw.Draw(img)
    near = (-160, 160, W + 160, 1560)          # x0, y0, x1, y1
    far = (470, 700, 610, 900)
    steps = 60
    rect = lambda k: [lerp(near[j], far[j], k) for j in range(4)]
    for s in range(steps):
        k0, k1 = (s / steps) ** 0.7, ((s + 1) / steps) ** 0.7
        a, b = rect(k0), rect(k1)
        light = max(math.exp(-((k0 - c) / 0.07) ** 2) for c in (0.12, 0.42, 0.72))
        v = (1 - k0) * 55 + light * 70
        floor_c, wall_c, ceil_c = (int(v * 0.85), int(v * 0.9), int(v * 0.8)), (int(v * 0.95), int(v), int(v * 0.88)), (int(v * 0.7),) * 3
        d.polygon([(a[0], a[3]), (a[2], a[3]), (b[2], b[3]), (b[0], b[3])], fill=floor_c)
        d.polygon([(a[0], a[1]), (a[2], a[1]), (b[2], b[1]), (b[0], b[1])], fill=ceil_c)
        d.polygon([(a[0], a[1]), (b[0], b[1]), (b[0], b[3]), (a[0], a[3])], fill=wall_c)
        d.polygon([(a[2], a[1]), (b[2], b[1]), (b[2], b[3]), (a[2], a[3])], fill=wall_c)
    for c in (0.12, 0.42, 0.72):  # ceiling lights
        a, b = rect(c ** 0.7), rect((c + 0.03) ** 0.7)
        cx = W / 2
        d.polygon([(cx - (cx - a[0]) * 0.25, a[1] + 2), (cx + (a[2] - cx) * 0.25, a[1] + 2),
                   (cx + (b[2] - cx) * 0.25, b[1] + 2), (cx - (cx - b[0]) * 0.25, b[1] + 2)], fill=(235, 240, 225))
    for c in (0.2, 0.5, 0.78):  # doors on both walls
        a, b = rect(c ** 0.7), rect((c + 0.09) ** 0.7)
        for side in (0, 2):
            xa, xb = a[side], b[side]
            ya0, ya1 = lerp(a[1], a[3], 0.25), a[3]
            yb0, yb1 = lerp(b[1], b[3], 0.25), b[3]
            d.polygon([(xa, ya0), (xb, yb0), (xb, yb1), (xa, ya1)], fill=(22, 26, 24))
    d.rectangle(far, fill=(120, 124, 112))  # lit door at the end of the hall
    if figure:
        cx = W / 2
        base, k = (far[3], 1.0) if figure == "far" else (1180, 3.4)
        silhouette = [(cx - 34 * k, base), (cx - 22 * k, base - 120 * k), (cx + 22 * k, base - 120 * k), (cx + 34 * k, base)]
        d.polygon(silhouette, fill=(3, 3, 3))
        d.ellipse((cx - 19 * k, base - 160 * k, cx + 19 * k, base - 115 * k), fill=(3, 3, 3))
        for side in (-1, 1):
            ex = cx + side * 6.5 * k
            d.ellipse((ex - 2.8 * k, base - 143 * k, ex + 2.8 * k, base - 139 * k), fill=(235, 235, 225))
    return img.filter(ImageFilter.GaussianBlur(1.2))


@lru_cache(None)
def logo():
    img = Image.new("RGB", (W, H), (0, 0, 0))
    d = ImageDraw.Draw(img)
    d.text((W / 2, 700), "확신실험실", font=ImageFont.truetype(R.FONT, 120), fill=(235, 235, 230), anchor="mm")
    d.text((W / 2, 860), "규칙괴담", font=ImageFont.truetype(BRUSH, 190), fill=RED, anchor="mm")
    return img


def scene(story, b, u, dur):
    """Base image and the point the camera creeps toward."""
    kind = b.get("scene", "black")
    if kind == "notice":
        img, y = notice(tuple(story["rules"]), b["rules"], bool(b.get("torn")))
        return img, (W / 2, y)
    if kind == "elevator":
        fl = b.get("floor", 7)
        if isinstance(fl, list):
            fl = int(round(lerp(fl[0], fl[1], R.clamp(u / max(dur * 0.6, 0.1)))))
        return elevator(fl, bool(b.get("lit13"))), (W / 2, 560)
    if kind == "hallway":
        fig = b.get("figure")
        dark = flicker_dark(u)
        return hallway("near" if fig == "near" else "far" if (fig == "flicker" and dark) else None), (W / 2, 760)
    if kind == "logo":
        return logo(), (W / 2, 780)
    return Image.new("RGB", (W, H), (0, 0, 0)), (W / 2, H / 2)


def flicker_dark(u):
    """Deterministic light flicker: a few dark frames, about 1-2 per second (well under photosensitive limits)."""
    return int(u * 15) % 11 in (4, 5) or int(u * 15) % 17 == 9


# ---------- frame ----------
def frame(story, i, u, dur, vdur, t, total):
    b = story["beats"][i]
    img, focus = scene(story, b, u, dur)
    kind = b.get("scene", "black")
    # camera: slow creeping push-in plus handheld drift; jolt = snap zoom and violent shake
    z = 1.04 + 0.12 * R.ease_out(u / max(dur, 0.1))
    dx, dy = math.sin(t * 0.8) * 10 + math.sin(t * 2.3) * 4, math.cos(t * 0.6) * 8
    if b.get("jolt"):
        z += 0.25 * max(0.0, 1 - u / 0.35)
        k = max(0.0, 1 - u / 0.6) * 34
        dx, dy = dx + rng.uniform(-k, k), dy + rng.uniform(-k, k)
    cw, ch = W / z, H / z
    fx = min(max(focus[0] + dx, cw / 2), W - cw / 2)
    fy = min(max(focus[1] + dy, ch / 2), H - ch / 2)
    img = img.resize((W, H), Image.BILINEAR, box=(fx - cw / 2, fy - ch / 2, fx + cw / 2, fy + ch / 2))

    a = np.asarray(img, np.float32)
    if kind in ("elevator", "hallway"):  # CCTV grade: green-grey, low saturation
        g = a.mean(axis=2, keepdims=True)
        a = a * 0.35 + g * np.array([0.6, 0.7, 0.62], np.float32)
    if kind == "hallway" and flicker_dark(u):
        a *= 0.35
    a = a * vignette() + grain_tiles()[int(t * 30) % 6]
    glitch = b.get("glitch") or (i > 0 and u < 0.18)
    shift = 14 if glitch else 5
    a[..., 0] = np.roll(a[..., 0], shift, axis=1)
    a[..., 2] = np.roll(a[..., 2], -shift, axis=1)
    if glitch:
        for _ in range(7):
            y0 = int(rng.integers(0, H - 60))
            h = int(rng.integers(8, 70))
            a[y0:y0 + h] = np.roll(a[y0:y0 + h], int(rng.integers(-90, 90)), axis=1)
    band = int((t * 260) % (H + 200)) - 100  # VHS tracking line rolling down
    if 0 <= band < H - 24:
        a[band:band + 24] = a[band:band + 24] * 0.6 + 90 + rng.normal(0, 30, (24, W, 1))
    if b.get("jolt") and u < 0.1:  # one red impact frame (single flash, not a strobe)
        a = 255 - a
        a[..., 1:] *= 0.25
    img = Image.fromarray(np.uint8(np.clip(a, 0, 255)), "RGB").convert("RGBA")

    # UI layer: never moved by the camera, so captions stay inside the Shorts safe zone
    k = R.token_count(b["text"])
    shown = k if i == 0 else min(k, 1 + int(k * u / max(0.7 * vdur, 0.1)))  # the hook frame is complete at frame 0
    cap = caption(b["text"], shown)
    jx, jy = (rng.integers(-3, 4), rng.integers(-3, 4)) if glitch else (0, 0)
    img.alpha_composite(cap, (int(jx), int(CAP_Y - cap.height / 2 + jy)))
    img.alpha_composite(R.brand_bug(story["exp"]), (40, 170))
    img.alpha_composite(hud(story, t), (0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle((0, 140, W, 150), fill=(0, 0, 0, 120))
    d.rectangle((0, 140, int(W * t / total), 150), fill=RED)
    return img.convert("RGB")


@lru_cache(None)
def caption(text, shown):
    return R.text_block(text, shown, size=88, hi_fg="white", hi_bg=(150, 0, 0, 235))


def hud(story, t):
    """CCTV overlay: blinking REC, running timestamp, camera label (top of frame, clear of the Shorts UI)."""
    im = Image.new("RGBA", (W, 330), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(R.FONT_SMALL, 40)
    d.rectangle((0, 248, W, 308), fill=(0, 0, 0, 150))
    if int(t * 2) % 2 == 0:
        d.ellipse((44, 266, 72, 294), fill=(230, 20, 20))
    hh, mm, ss = (int(x) for x in story.get("clock", "02:13:07").split(":"))
    s = hh * 3600 + mm * 60 + ss + int(t)
    d.text((86, 260), f"REC  {s // 3600:02d}:{s // 60 % 60:02d}:{s % 60:02d}", font=f, fill=(240, 240, 235))
    d.text((W - 60, 260), story.get("cam_label", "CAM 03"), font=f, fill=(240, 240, 235), anchor="ra")
    return im
