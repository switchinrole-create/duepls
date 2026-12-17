"""Story JSON -> 1080x1920 Short (voice, captions in the safe zone, emoji scenes, SFX, beat).

Usage: python3 render.py stories/ep01_pizza.json [--preview]
--preview writes one PNG per beat (mid-beat) instead of the video, for quick visual checks.
"""
import json
import math
import os
import re
import subprocess
import sys
from functools import lru_cache

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.signal import resample_poly

import qa
import sfx
from tts import Voice

W, H, FPS = 1080, 1920, 30
GAP = 0.08            # silence between beats: keep it fast
TAIL = 0.9            # hold on the final beat for the brand sting
SAFE_BOTTOM = 1450    # nothing important below this (Shorts title / channel UI)
SAFE_RIGHT = 950      # nothing important right of this (like / comment buttons)
CAPTION_Y = 1200      # centre of the caption block
EMOJI_Y = 730         # centre of the emoji row
BRAND = "#FF5A1F"
HILITE_FG, HILITE_BG = "#FFE14D", (0, 0, 0, 235)
FONT = "/usr/share/fonts/truetype/nanum/NanumSquareEB.ttf"
FONT_SMALL = "/usr/share/fonts/truetype/nanum/NanumSquareB.ttf"
EMOJI_FONT = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
HERE = os.path.dirname(os.path.abspath(__file__))


# ---------- easing ----------
def clamp(x):
    return max(0.0, min(1.0, x))


def ease_out(x):
    return 1 - (1 - clamp(x)) ** 3


def ease_back(x):
    x = clamp(x)
    c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


# ---------- audio ----------
MIN_SCORE = 0.96


MIX_MIN_SCORE = 0.95


def masked_beats(mix, starts, total, beats):
    """Beats whose narration speech recognition can't hear in the final mix (effects too loud)."""
    ends = starts[1:] + [total]
    bad = []
    for i, (s, e, b) in enumerate(zip(starts, ends, beats)):
        seg = mix[int(s * sfx.SR):int(e * sfx.SR)].astype(np.float32)
        lead = np.zeros(int(0.3 * sfx.SR), np.float32)  # the recogniser clips a first syllable with no lead-in
        heard = qa.transcribe(np.concatenate([lead, seg]), sfx.SR)
        sc = max(qa.score(b["say"], heard), qa.score(b["hear"], heard) if b.get("hear") else 0)
        if sc < MIX_MIN_SCORE:
            print(f"  mix QA beat {i}: {sc:.2f} heard {heard!r}", file=sys.stderr)
            bad.append(i)
    return bad


def checked_line(voice, text, speed, hear=None, pitch=1.0):
    """Synthesize until speech recognition hears the script; slow down if fast takes keep slurring.
    `hear` is an optional written form the recogniser may use instead (e.g. '3M' for '쓰리엠')."""
    best = (-1, None, "")
    for sp in (speed, speed - 0.15, speed - 0.3):
        for seed in (7, 11, 23):
            # check the line as it will be heard: after the cartoon pitch shift
            w = resample_poly(voice.say(text, speed=sp, seed=seed), sfx.SR, int(round(voice.sr * pitch)))
            heard = qa.transcribe(w, sfx.SR)
            sc = max(qa.score(text, heard), qa.score(hear, heard) if hear else 0)
            if sc > best[0]:
                best = (sc, w, heard)
            if sc >= MIN_SCORE:
                return w
    raise SystemExit(f"QA failed ({best[0]:.2f}): said {text!r}, heard {best[2]!r}")

@lru_cache(None)
def voice_for(style):
    return Voice(style)


def speaker(story, b):
    """Voice style and pitch factor of a beat: its cast member's, else the story narrator's."""
    c = story.get("cast", {}).get(b.get("who"), {})
    return c.get("voice", story.get("voice", "M2")), c.get("pitch", 1.0)


def horror(story):
    return story.get("mode") == "horror"


def build_audio(story):
    clips = []
    for b in story["beats"]:
        style, pitch = speaker(story, b)
        voice = voice_for(style)
        # resampling to a lower rate and playing at SR raises pitch and tempo together (cartoon voice)
        w = checked_line(voice, b["say"], b.get("speed", story.get("speed", 1.25)), b.get("hear"), pitch)
        clips.append(w / (np.abs(w).max() + 1e-9) * 0.9)
    starts, t = [], 0.0
    for i, (c, b) in enumerate(zip(clips, story["beats"])):
        starts.append(t)
        t += len(c) / sfx.SR + b.get("pause", 0) + (TAIL if i == len(clips) - 1 else GAP)
    total = t
    n = int(total * sfx.SR) + sfx.SR
    vox = np.zeros(n)
    fx = []  # one effects track per beat, so a beat's effects can be turned down alone
    for s, c, b in zip(starts, clips, story["beats"]):
        i = int(s * sfx.SR)
        vox[i:i + len(c)] += c
        track = np.zeros(n)
        names = b["sfx"] if isinstance(b["sfx"], list) else [b["sfx"]]
        cues = [(i, nm) for nm in names] + [(i + len(c), nm) for nm in b.get("post", [])]
        for j, nm in cues:
            e = sfx.EFFECTS[nm]() * 0.55
            track[j:j + len(e)] += e[: n - j]
        vdur, k = len(c) / sfx.SR, token_count(b["text"])
        if "cast" in story or horror(story):  # timing comes from the effects, not ticks and snaps
            fx.append(track)
            continue
        for w in range(1, k):  # matches the caption reveal timing in frame()
            j = i + int((w / k) * 0.7 * vdur * sfx.SR)
            tick = sfx.tick()
            track[j:j + len(tick)] += tick[: n - j]
        if vdur > 2.2:
            j = i + int(vdur * 0.5 * sfx.SR)
            sw = sfx.whoosh() * 0.35
            track[j:j + len(sw)] += sw[: n - j]
        fx.append(track)
    if horror(story):
        vox = sfx.reverb(vox)
    env = np.convolve(np.abs(vox), np.ones(2205) / 2205, mode="same")
    music = sfx.drone if horror(story) else sfx.beat
    bed = music(n / sfx.SR)[:n] * (1 - 0.65 * np.clip(env / 0.05, 0, 1))  # duck the bed under the voice
    gains = [1.0] * len(fx)
    for attempt in range(3):
        mix = np.tanh((vox + sum(g * f for g, f in zip(gains, fx)) + bed) * 1.1) * 0.95
        bad = masked_beats(mix, starts, total, story["beats"])
        if not bad:
            break
        for i in bad:
            gains[i] *= 0.4
    else:
        raise SystemExit(f"QA failed: narration still masked in beats {bad}")
    return mix[: int(total * sfx.SR)].astype(np.float32), starts, total, clips


# ---------- graphics ----------
def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


@lru_cache(None)
def background(color):
    base = np.array(hex_rgb(color), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.38) / H) ** 2)
    light = np.clip(1.25 - d * 1.1, 0.55, 1.25)[..., None]
    img = np.clip(base * light, 0, 255).astype(np.uint8)
    return Image.fromarray(img, "RGB")


@lru_cache(None)
def dots():
    tile = Image.new("RGBA", (W + 120, H + 120), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    for y in range(0, H + 120, 60):
        for x in range(0, W + 120, 60):
            ox = 30 if (y // 60) % 2 else 0
            d.ellipse((x + ox - 5, y - 5, x + ox + 5, y + 5), fill=(255, 255, 255, 34))
    return tile


@lru_cache(None)
def emoji_img(ch, size):
    im = coin(size) if ch == "₿" else glyph(ch).resize((size, size), Image.LANCZOS)
    shadow = Image.new("RGBA", (size + 60, size + 60), (0, 0, 0, 0))
    a = im.split()[3].point(lambda v: v * 0.35)
    shadow.paste((0, 0, 0, 255), (30, 48), a)
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    shadow.alpha_composite(im, (30, 30))
    return shadow


def glyph(ch):
    f = ImageFont.truetype(EMOJI_FONT, 109)
    im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((8, 8), ch, font=f, embedded_color=True)
    return im.crop(im.getbbox())


def coin(size):
    """Bitcoin coin drawn by hand (no emoji exists for it)."""
    s = 400
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((0, 0, s - 1, s - 1), fill="#C46A00")
    d.ellipse((18, 18, s - 19, s - 19), fill="#F7931A")
    f = ImageFont.truetype(FONT, 300)
    for x in (s / 2 - 34, s / 2 + 14):  # the two short strokes above and below the B
        d.rectangle((x, 38, x + 22, 92), fill="white")
        d.rectangle((x, s - 92, x + 22, s - 38), fill="white")
    d.text((s / 2 + 8, s / 2 + 6), "B", font=f, fill="white", anchor="mm")
    return im.rotate(-12, resample=Image.BICUBIC).resize((size, size), Image.LANCZOS)


def tokens(line):
    """'a b *c d* e' -> [('a ', False), ('b ', False), ('c d', True), (' e', False)]; a token = one reveal step."""
    out = []
    for i, part in enumerate(re.split(r"\*", line)):
        if not part:
            continue
        if i % 2:
            out.append((part, True))
        else:
            out += [(w, False) for w in re.findall(r"\s*\S+\s*", part)]
    return out


PAD = 14  # highlight box padding


def text_block(text, shown, size=92, max_w=920, hi_fg=HILITE_FG, hi_bg=HILITE_BG):
    """Caption image with only the first `shown` tokens drawn (layout stays fixed)."""
    lines = [tokens(l) for l in text.split("\n")]
    while True:
        font = ImageFont.truetype(FONT, size)
        widths = [sum(font.getlength(p) + (2 * PAD if h else 0) for p, h in l) for l in lines]
        if max(widths) <= max_w or size <= 56:
            break
        size -= 4
    lh = int(size * 1.32)
    im = Image.new("RGBA", (W, lh * len(lines) + 60), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    k = 0
    for li, (line, w) in enumerate(zip(lines, widths)):
        x, y = (W - w) / 2, 30 + li * lh
        for part, hi in line:
            pw = font.getlength(part) + (2 * PAD if hi else 0)
            if k < shown:
                if hi:
                    d.rounded_rectangle((x, y - 6, x + pw, y + size + 14), radius=18, fill=hi_bg)
                    d.text((x + PAD, y), part, font=font, fill=hi_fg)
                else:
                    d.text((x, y), part, font=font, fill="white", stroke_width=10, stroke_fill="black")
            x += pw
            k += 1
    return im


def token_count(text):
    return sum(len(tokens(l)) for l in text.split("\n"))


def paste_scaled(canvas, im, cx, cy, scale, angle=0.0):
    if scale <= 0.01:
        return
    w, h = max(1, int(im.width * scale)), max(1, int(im.height * scale))
    im = im.resize((w, h), Image.BILINEAR)
    if angle:
        im = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    canvas.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


@lru_cache(None)
def brand_bug(exp):
    f = ImageFont.truetype(FONT_SMALL, 38)
    label = f"확신실험실 · {exp}"
    w = int(f.getlength(label)) + 90
    im = Image.new("RGBA", (w, 70), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 69), radius=35, fill=(0, 0, 0, 150))
    d.ellipse((22, 23, 46, 47), fill=BRAND)
    d.text((62, 14), label, font=f, fill="white")
    return im


def counter_text(target, u):
    """Counts up to e.g. '1조 원' over 1.1 s in 억 steps."""
    if "조" not in target:
        return target
    k = ease_out(u / 1.1)
    eok = int(k * 10000)
    return target if eok >= 10000 else f"{eok:,}억 원"


def frame(story, i, u, dur, vdur, t, total):
    if horror(story):
        import horror as hz
        return hz.frame(story, i, u, dur, vdur, t, total)
    if "cast" in story:
        import theater
        return theater.frame(story, i, u, dur, vdur, t, total)
    b = story["beats"][i]
    canvas = background(b["bg"]).convert("RGBA")
    off = int(t * 40) % 60
    canvas.alpha_composite(dots().crop((off, off, off + W, off + H)))

    em = b["emoji"]
    snap = 1.0
    if i and vdur > 2.2:  # second shot halfway through a long beat
        snap = 1 + 0.22 * ease_back((u - vdur * 0.5) / 0.15)
    size = {1: 520, 2: 400}.get(len(em), 300)
    gap = size * 0.92
    for j, ch in enumerate(em):
        cx = W / 2 + (j - (len(em) - 1) / 2) * gap
        s = ease_back((u - j * 0.09) / 0.28) if i else 1.0  # the hook frame is complete from frame 0
        bob = 14 * math.sin(2 * math.pi * 1.1 * t + j)
        ang = 5 * math.sin(2 * math.pi * 0.8 * t + j * 1.7)
        paste_scaled(canvas, emoji_img(ch, size), W / 2 + (cx - W / 2) * snap, EMOJI_Y + bob, s * snap, ang)

    if "counter" in b:
        f = ImageFont.truetype(FONT, 132)
        txt = counter_text(b["counter"], u)
        im = Image.new("RGBA", (W, 190), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((W / 2, 95), txt, font=f, fill=HILITE_FG, anchor="mm",
                                stroke_width=12, stroke_fill="black")
        paste_scaled(canvas, im, W / 2, EMOJI_Y + 300, 1.0 + 0.06 * math.sin(u * 20) * (1 - clamp(u / 1.1)))

    n = token_count(b["text"])
    shown = n if i == 0 else max(1, math.ceil(n * clamp(u / (0.7 * vdur))))
    cap = caption(b["text"], shown)
    paste_scaled(canvas, cap, W / 2, CAPTION_Y + (110 if "counter" in b else 0), 0.86 + 0.14 * ease_back(u / 0.18))

    canvas.alpha_composite(brand_bug(story["exp"]), (40, 170))
    d = ImageDraw.Draw(canvas)
    d.rectangle((0, 140, W, 150), fill=(0, 0, 0, 90))
    d.rectangle((0, 140, int(W * t / total), 150), fill=BRAND)

    # punch-in zoom on each cut, plus shake on impact beats
    punch = 0.10 * (1 - ease_out(u / 0.22)) if i else 0.0
    z = 1 + punch + 0.025 * clamp(u / max(dur, 0.1))
    img = canvas.convert("RGB")
    if z > 1.001:
        cw, ch = W / z, H / z
        sx = sy = 0
        if b.get("move") == "shake":
            k = max(0.0, 1 - u / 0.5) * 18
            sx, sy = np.random.uniform(-k, k, 2)
            sx = float(np.clip(sx, -(W - cw) / 2, (W - cw) / 2))
            sy = float(np.clip(sy, -(H - ch) / 2, (H - ch) / 2))
        box = (W / 2 - cw / 2 + sx, H / 2 - ch / 2 + sy, W / 2 + cw / 2 + sx, H / 2 + ch / 2 + sy)
        img = img.resize((W, H), Image.BILINEAR, box=box)
    if u < 0.07 and i > 0:  # flash frame on the cut
        img = Image.blend(img, Image.new("RGB", (W, H), "white"), 0.55 * (1 - u / 0.07))
    return img


@lru_cache(None)
def caption(text, shown):
    return text_block(text, shown)


def beat_at(starts, t):
    i = max(k for k, s in enumerate(starts) if s <= t)
    return i


def main():
    path = sys.argv[1]
    story = json.load(open(path, encoding="utf-8"))
    out_dir = os.path.join(HERE, "out")
    os.makedirs(out_dir, exist_ok=True)
    base = os.path.join(out_dir, story["id"])
    audio, starts, total, clips = build_audio(story)
    ends = starts[1:] + [total]
    vdurs = [len(c) / sfx.SR for c in clips]
    if "--preview" in sys.argv:
        for i, (s, e, vd) in enumerate(zip(starts, ends, vdurs)):
            u = min(0.6, (e - s) / 2)
            frame(story, i, u, e - s, vd, s + u, total).save(f"{base}_beat{i:02d}.png")
        print("preview", len(starts), "beats", round(total, 2), "s")
        return
    sf.write(base + ".wav", audio, sfx.SR)
    json.dump({"starts": starts, "total": total}, open(base + ".timing.json", "w"))
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", base + ".wav",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "10M", "-bufsize", "20M", "-pix_fmt", "yuv420p",
                           "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                           base + ".mp4"], stdin=subprocess.PIPE)
    np.random.seed(1)
    for k in range(int(total * FPS)):
        t = k / FPS
        i = beat_at(starts, t)
        ff.stdin.write(frame(story, i, t - starts[i], ends[i] - starts[i], vdurs[i], t, total).tobytes())
    ff.stdin.close()
    ff.wait()
    print(base + ".mp4", round(total, 2), "s")


if __name__ == "__main__":
    main()
