"""기괴극장 layout: googly-eyed emoji characters, a speaking bounce, comic camera moves.

Story fields: cast = {key: {emoji, name, color, voice, pitch, eyes: [[x, y], ...] (0..1 in the glyph)}}
Beat fields: who (cast key or absent for the narrator), stage (cast keys on screen), cam (push | snap | dutch | drama),
shock (eyes pop and the speaker shakes).
"""
import math
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageOps

import render as R

W, H = R.W, R.H
STAGE_Y = 620


@lru_cache(None)
def body(ch, size):
    return R.glyph(ch).resize((size, size), Image.LANCZOS)


def googly(img, eyes, r, look, crazy, t, seed):
    """Draws wobbly googly eyes on a copy of img. look = (-1..1, -1..1) pupil direction."""
    im = img.copy()
    d = ImageDraw.Draw(im)
    for k, (ex, ey) in enumerate(eyes):
        cx, cy = ex * im.width, ey * im.height
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill="white", outline="black", width=max(3, int(r * 0.12)))
        if crazy:
            ox = math.sin(t * 13 + seed + k * 2.1)
            oy = math.cos(t * 17 + seed * 1.3 + k)
        else:
            ox, oy = look
        pr = r * 0.48
        px, py = cx + ox * (r - pr) * 0.9, cy + oy * (r - pr) * 0.9
        d.ellipse((px - pr, py - pr, px + pr, py + pr), fill="black")
        d.ellipse((px - pr * 0.45, py - pr * 0.6, px - pr * 0.05, py - pr * 0.2), fill="white")
    return im


def stage_of(story, i):
    b = story["beats"][i]
    return b.get("stage") or story.get("stage") or list(story["cast"])


def frame(story, i, u, dur, vdur, t, total):
    b = story["beats"][i]
    cast = story["cast"]
    who = b.get("who")
    stage = stage_of(story, i)
    prev = stage_of(story, i - 1) if i else []
    scene = R.background(b.get("bg", story.get("bg", "#2D3436"))).convert("RGBA")
    off = int(t * 40) % 60
    scene.alpha_composite(R.dots().crop((off, off, off + W, off + H)))

    size = {1: 560, 2: 470}.get(len(stage), 380)
    talking = who in stage and u < vdur
    focus = (W / 2, STAGE_Y)
    xs = {1: [0.5], 2: [0.3, 0.7]}.get(len(stage), [0.2, 0.5, 0.8])
    pos = {key: xs[k] * W for k, key in enumerate(stage)}
    for key in stage:
        c = cast[key]
        x = pos[key]
        is_spk = key == who
        s = 1.12 if is_spk else (0.9 if who else 1.0)
        if is_spk and talking:
            s += 0.05 * abs(math.sin(t * 17))
        if i and key not in prev:  # the hook frame starts with the full cast on stage
            s *= R.ease_back(u / 0.3)
        dx = dy = 0.0
        if is_spk and b.get("shock"):
            k = max(0.0, 1 - u / 0.6) * 22
            dx, dy = np.random.uniform(-k, k, 2)
        if is_spk:
            focus = (x, STAGE_Y)
        sx = pos.get(who, W / 2)
        look = (max(-1.0, min(1.0, (sx - x) / 300)), 0.1)
        r = size * c.get("eye", 0.13) * (1.6 if (is_spk and b.get("shock")) else 1.0)
        img = googly(body(c["emoji"], size), c.get("eyes", [[0.36, 0.42], [0.64, 0.42]]), r, look,
                     is_spk and talking, t, hash(key) % 7)
        ang = 4 * math.sin(t * 2.2 + hash(key) % 5) + (6 * math.sin(t * 25) if is_spk and talking else 0)
        R.paste_scaled(scene, img, x + dx, STAGE_Y + dy + 10 * math.sin(t * 2 + x), s, ang)

    img = camera(scene.convert("RGB"), b.get("cam"), u, dur, focus, i)

    ui = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    n = R.token_count(b["text"])
    shown = n if i == 0 else max(1, math.ceil(n * R.clamp(u / (0.7 * vdur))))  # hook readable at frame 0
    cap = R.caption(b["text"], shown)
    cy = R.CAPTION_Y + 90  # below the stage, still above SAFE_BOTTOM
    R.paste_scaled(ui, cap, W / 2, cy, 0.9 + 0.1 * R.ease_back(u / 0.15))
    if who in cast:
        R.paste_scaled(ui, name_tag(cast[who]["name"], cast[who]["color"]), W / 2, cy - cap.height / 2 - 20, 1.0)
    ui.alpha_composite(R.brand_bug(story["exp"]), (40, 170))
    d = ImageDraw.Draw(ui)
    d.rectangle((0, 140, W, 150), fill=(0, 0, 0, 90))
    d.rectangle((0, 140, int(W * t / total), 150), fill=R.BRAND)
    out = img.convert("RGBA")
    out.alpha_composite(ui)
    out = out.convert("RGB")
    if u < 0.06 and i > 0:
        out = Image.blend(out, Image.new("RGB", (W, H), "white"), 0.5 * (1 - u / 0.06))
    return out


def camera(img, cam, u, dur, focus, i):
    """Comic camera: push = slow dramatic push-in, snap = instant zoom, dutch = tilted, drama = B&W push-in."""
    z = 1.0
    if cam in ("push", "drama"):
        z = 1 + 0.35 * R.ease_out(u / max(dur, 0.1))
    elif cam == "snap":
        z = 1.45
    elif cam == "dutch":
        # rotate first, then crop the centre: 1.25x covers the corners of a 9:16 frame tilted 8 degrees
        img = img.rotate(8.0, resample=Image.BICUBIC)
        k = 1.25
        return img.resize((W, H), Image.BILINEAR, box=(W / 2 - W / k / 2, H / 2 - H / k / 2, W / 2 + W / k / 2, H / 2 + H / k / 2))
    elif i:
        z = 1 + 0.08 * (1 - R.ease_out(u / 0.2))
    if z > 1.001:
        cw, ch = W / z, H / z
        fx = min(max(focus[0], cw / 2), W - cw / 2)
        fy = min(max(focus[1], ch / 2), H - ch / 2)
        img = img.resize((W, H), Image.BILINEAR, box=(fx - cw / 2, fy - ch / 2, fx + cw / 2, fy + ch / 2))
    if cam == "drama":
        img = ImageOps.grayscale(img).convert("RGB")
    return img


@lru_cache(None)
def name_tag(name, color):
    f = R.ImageFont.truetype(R.FONT, 48)
    w = int(f.getlength(name)) + 56
    im = Image.new("RGBA", (w, 76), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 75), radius=38, fill=color, outline="black", width=5)
    d.text((w / 2, 38), name, font=f, fill="white", anchor="mm", stroke_width=4, stroke_fill="black")
    return im
