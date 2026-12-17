"""Procedural sound effects and a light beat. Everything is synthesized, so there is no licence to track."""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
_rng = np.random.default_rng(3)


def _t(sec):
    return np.arange(int(sec * SR)) / SR


def _env(n, attack=0.005, decay=6.0):
    t = np.arange(n) / SR
    return np.minimum(t / attack, 1.0) * np.exp(-decay * t)


def _band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)


def _sweep(f0, f1, sec):
    f = np.geomspace(f0, f1, int(sec * SR))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def _bell(freq, sec=0.9, decay=5.0):
    t = _t(sec)
    tone = np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2.76 * t)
    return tone * _env(len(t), 0.002, decay)


def _cat(*parts, gap=0.0):
    out = []
    for p in parts:
        out += [p, np.zeros(int(gap * SR))]
    return np.concatenate(out)


def whoosh():
    n = int(0.4 * SR)
    shape = np.sin(np.linspace(0, np.pi, n)) ** 2
    return _band(_rng.standard_normal(n), 300, 5000) * shape * 0.5


def pop():
    return _sweep(500, 1400, 0.07) * _env(int(0.07 * SR), 0.001, 40) * 0.8


def tick():
    """Very quiet click for each caption word."""
    return _sweep(1800, 2600, 0.025) * _env(int(0.025 * SR), 0.0005, 160) * 0.12


def alarm():
    """Two-tone siren, 1.2 s."""
    t = _t(1.2)
    f = np.where((t * 4).astype(int) % 2 == 0, 880, 660)
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.18 * _env(len(t), 0.01, 1.2)


def slide_up():
    """Slide whistle up (an entrance)."""
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = np.geomspace(400, 1600, n) * (1 + 0.03 * np.sin(2 * np.pi * 6 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) * 0.35


def slide_down():
    """Slide whistle down (a fail)."""
    return slide_up()[::-1]


def honk():
    t = _t(0.35)
    wave = np.sign(np.sin(2 * np.pi * 310 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 466 * t))
    return _band(wave, 200, 2500) * _env(len(t), 0.005, 5) * 0.3


def dun():
    """Three dramatic low stabs: dun, dun, DUN."""
    def stab(f, sec):
        t = _t(sec)
        saw = 2 * ((f * t) % 1) - 1 + 2 * ((f * 1.5 * t) % 1) - 1
        return sosfilt(butter(2, 900, "lowpass", fs=SR, output="sos"), saw) * _env(len(t), 0.005, 3) * 0.35
    return _cat(stab(98, 0.32), stab(92.5, 0.32), stab(73.4, 1.1), gap=0.06)


def crickets():
    """Awkward silence."""
    out = np.zeros(int(1.6 * SR))
    for k in range(5):
        s = int((0.1 + k * 0.3) * SR)
        for c in range(3):
            x = _bell(4300, 0.04, 90) * 0.12
            o = s + int(c * 0.045 * SR)
            out[o:o + len(x)] += x
    return out


def gavel():
    knock = _band(_rng.standard_normal(int(0.12 * SR)), 150, 1800) * _env(int(0.12 * SR), 0.001, 45)
    return _cat(knock * 0.8, knock * 0.8, knock, gap=0.12)


def snore():
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    rasp = _band(_rng.standard_normal(n), 80, 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t))
    return rasp * np.sin(np.pi * t / t[-1]) ** 2 * 0.5


def boom():
    n = int(1.0 * SR)
    body = _sweep(110, 35, 1.0) * _env(n, 0.003, 3.5)
    hit = _band(_rng.standard_normal(n), 40, 400) * _env(n, 0.001, 18)
    return (body + 0.6 * hit) * 0.9


def ding():
    return _bell(1320) * 0.45


def cash():
    click = _band(_rng.standard_normal(int(0.03 * SR)), 2000, 8000) * 0.6
    return _cat(click, _bell(1760, 0.25, 12) * 0.4, _bell(2093, 0.8) * 0.4, gap=0.03)


def typing():
    parts = []
    for _ in range(9):
        c = _band(_rng.standard_normal(int(0.012 * SR)), 1500, 7000) * _env(int(0.012 * SR), 0.0005, 300)
        parts.append(c * 0.5)
        parts.append(np.zeros(int(_rng.uniform(0.04, 0.11) * SR)))
    return np.concatenate(parts)


def riser():
    n = int(1.2 * SR)
    ramp = np.linspace(0, 1, n) ** 2
    return (_sweep(200, 1600, 1.2) * 0.3 + _band(_rng.standard_normal(n), 800, 6000) * 0.4) * ramp * 0.6


def scratch():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    wobble = np.sin(2 * np.pi * (300 + 900 * np.abs(np.sin(2 * np.pi * 7 * t))) * t)
    return wobble * _band(_rng.standard_normal(n), 300, 3000) * np.exp(-3 * t) * 0.8


def boing():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 220 + 140 * np.sin(2 * np.pi * 12 * t) * np.exp(-5 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 6) * 0.6


def doorbell():
    return _cat(_bell(659, 0.5, 4) * 0.45, _bell(523, 0.9, 4) * 0.45)


def chime():
    notes = [_bell(f, 0.7, 6) * 0.3 for f in (784, 988, 1175)]
    out = np.zeros(int(1.0 * SR))
    for i, x in enumerate(notes):
        s = int(i * 0.09 * SR)
        out[s:s + len(x)] += x
    return out


def party():
    out = np.zeros(int(1.0 * SR))
    out[: int(0.07 * SR)] += pop()
    for _ in range(12):
        s = int(_rng.uniform(0.05, 0.6) * SR)
        x = _bell(_rng.uniform(2000, 4200), 0.25, 18) * 0.15
        out[s:s + len(x)] += x
    return out


def sting():
    lo = boom() * 0.6
    up = _cat(_bell(523, 0.25, 8) * 0.35, _bell(784, 0.9, 4) * 0.4)
    out = np.zeros(max(len(lo), len(up)))
    out[: len(lo)] += lo
    out[: len(up)] += up
    return out


def beat(sec, bpm=118):
    """Quiet kick/hat loop to keep energy under the narration."""
    out = np.zeros(int(sec * SR))
    step = 60 / bpm
    kick = _sweep(130, 45, 0.18) * _env(int(0.18 * SR), 0.001, 18)
    hat = sosfilt(butter(2, 7000, "highpass", fs=SR, output="sos"),
                  _rng.standard_normal(int(0.03 * SR))) * _env(int(0.03 * SR), 0.0005, 120)
    k = 0
    while k * step < sec:
        s = int(k * step * SR)
        x = kick if k % 2 == 0 else kick * 0.7
        out[s:s + len(x)] += x[: len(out) - s]
        h = int((k + 0.5) * step * SR)
        if h < len(out):
            out[h:h + len(hat)] += hat[: len(out) - h] * 0.5
        k += 1
    return out * 0.35


# ---------- horror ----------
def heartbeat():
    """Four slow lub-dubs, 2.6 s."""
    thump = _sweep(70, 40, 0.14) * _env(int(0.14 * SR), 0.002, 22)
    out = np.zeros(int(2.6 * SR))
    for k in range(4):
        for off, g in ((0.0, 1.0), (0.22, 0.7)):
            s = int((k * 0.65 + off) * SR)
            out[s:s + len(thump)] += thump[: len(out) - s] * g
    return out * 0.9


def static():
    """Short burst of broken-TV static."""
    n = int(0.35 * SR)
    gate = (np.arange(n) // int(0.03 * SR)) % 3 != 1
    return _band(_rng.standard_normal(n), 900, 9000) * gate * _env(n, 0.001, 4) * 0.35


def knock():
    """Three knocks on a door."""
    hit = _band(_rng.standard_normal(int(0.12 * SR)), 90, 900) * _env(int(0.12 * SR), 0.0008, 45)
    return _cat(hit, hit, hit * 1.2, gap=0.22) * 1.4


def elevator():
    """Elevator chime, detuned and slow, so it sounds wrong."""
    a = _bell(587, 1.4, 2.2) + 0.7 * _bell(601, 1.4, 2.2)
    b = _bell(466, 1.8, 1.8) + 0.7 * _bell(452, 1.8, 1.8)
    return _cat(a[: int(0.45 * SR)], b) * 0.3


def hit():
    """Horror stinger: low impact plus a dissonant screech cluster."""
    n = int(1.6 * SR)
    t = _t(1.6)
    screech = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 6 * t) * 3) for f in (1244, 1318, 1397, 1480))
    return np.pad(boom(), (0, n - int(1.0 * SR))) * 0.9 + screech * _env(n, 0.004, 2.4) * 0.07


def suck():
    """Reverse swell into a cut: noise that grows and stops dead."""
    n = int(1.1 * SR)
    shape = np.linspace(0, 1, n) ** 3
    return _band(_rng.standard_normal(n), 200, 6000) * shape * 0.45


def drone(sec):
    """Uneasy bed: two low tones beating against each other, wind, and a slow swell."""
    t = _t(sec)
    tone = np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.3 * t) + 0.3 * np.sin(2 * np.pi * 110.7 * t)
    wind = _band(_rng.standard_normal(len(t)), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
    swell = 0.7 + 0.3 * np.sin(2 * np.pi * t / 9.0)
    return (tone * 0.09 + wind * 0.12) * swell


def reverb(x):
    """Small-room echo for a narrator in an empty hallway."""
    out = x.copy()
    for delay, g in ((0.047, 0.32), (0.089, 0.22), (0.141, 0.14), (0.23, 0.08)):
        d = int(delay * SR)
        out[d:] += x[:-d] * g
    return out


EFFECTS = {f.__name__: f for f in (slide_up, slide_down, honk, dun, crickets, gavel, snore, alarm, whoosh, pop, boom, ding, cash, typing, riser, scratch,
                                   boing, doorbell, chime, party, sting,
                                   heartbeat, static, knock, elevator, hit, suck)}
