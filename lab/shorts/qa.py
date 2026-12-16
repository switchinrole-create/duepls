"""Speech QA: transcribe a synthesized line and score it against the script (catches mumbled words)."""
import re
from unicodedata import normalize
from difflib import SequenceMatcher
from functools import lru_cache

import numpy as np
from scipy.signal import resample_poly

DIGITS = "영일이삼사오육칠팔구"


def sino(n):
    """Integer -> Sino-Korean reading (enough for years, ages and counts)."""
    if n == 0:
        return "영"
    out = ""
    for unit, name in ((10 ** 12, "조"), (10 ** 8, "억"), (10 ** 4, "만")):
        if n >= unit:
            out += sino(n // unit) + name
            n %= unit
    for unit, name in ((1000, "천"), (100, "백"), (10, "십")):
        q, n = divmod(n, unit)
        if q:
            out += ("" if q == 1 else DIGITS[q]) + name
    return out + (DIGITS[n] if n else "")


NATIVE = {1: "한", 2: "두", 3: "세", 4: "네", 5: "다섯", 6: "여섯", 7: "일곱", 8: "여덟", 9: "아홉"}
COUNTERS = "판개명마리살시번잔장권대"


def norm(text):
    text = re.sub(r"\b([1-9])\s*(?=[" + COUNTERS + "])", lambda m: NATIVE[int(m.group(1))], text)
    text = re.sub(r"\d[\d,]*", lambda m: sino(int(m.group().replace(",", ""))), text)
    text = re.sub(r"[^가-힣a-zA-Z]", "", text)
    # ㅐ/ㅔ and ㅒ/ㅖ sound the same in modern Korean, so the recogniser can't tell them apart
    return normalize("NFC", normalize("NFD", text).replace("\u1162", "\u1166").replace("\u1164", "\u1168"))


@lru_cache(None)
def _model():
    from faster_whisper import WhisperModel
    return WhisperModel("small", device="cpu", compute_type="int8")


def transcribe(wav, sr):
    seg, _ = _model().transcribe(resample_poly(wav, 16000, sr).astype(np.float32), language="ko", beam_size=5)
    return " ".join(s.text.strip() for s in seg)


def score(expected, heard):
    return SequenceMatcher(None, norm(expected), norm(heard)).ratio()
