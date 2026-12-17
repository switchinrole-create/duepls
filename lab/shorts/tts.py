"""Korean/English speech from the Supertonic 2 ONNX model (run ./fetch_models.sh first).

Minimal re-implementation of the reference inference loop: text -> unicode ids ->
duration -> text embedding -> flow-matching denoise steps -> vocoder.
"""
import json
import os
import re
from unicodedata import normalize

import numpy as np
import onnxruntime as ort

MODEL_DIR = os.environ.get("TTS_MODEL_DIR", os.path.expanduser("~/.cache/supertonic2"))
_SWAP = {"–": "-", "—": "-", "“": '"', "”": '"', "‘": "'", "’": "'", "…": "...", "~": ","}


def _mask(lengths, max_len=None):
    max_len = max_len or int(lengths.max())
    return (np.arange(max_len) < lengths[:, None]).astype(np.float32)[:, None, :]


class Voice:
    def __init__(self, style="M1", model_dir=MODEL_DIR):
        onnx = os.path.join(model_dir, "onnx")
        cfg = json.load(open(os.path.join(onnx, "tts.json")))
        self.sr = cfg["ae"]["sample_rate"]
        self.chunk = cfg["ae"]["base_chunk_size"] * cfg["ttl"]["chunk_compress_factor"]
        self.ldim = cfg["ttl"]["latent_dim"] * cfg["ttl"]["chunk_compress_factor"]
        self.index = json.load(open(os.path.join(onnx, "unicode_indexer.json")))
        load = lambda n: ort.InferenceSession(os.path.join(onnx, n + ".onnx"), providers=["CPUExecutionProvider"])
        self.dp, self.enc, self.est, self.voc = (load(n) for n in
            ("duration_predictor", "text_encoder", "vector_estimator", "vocoder"))
        s = json.load(open(os.path.join(model_dir, "voice_styles", style + ".json")))
        arr = lambda k: np.array(s[k]["data"], np.float32).reshape([1] + s[k]["dims"][1:])
        self.ttl, self.dps = arr("style_ttl"), arr("style_dp")

    def _ids(self, text, lang):
        t = normalize("NFKD", text)
        for a, b in _SWAP.items():
            t = t.replace(a, b)
        t = re.sub(r"\s+", " ", t).strip()
        if not re.search(r"[.!?,'\"]$", t):
            t += "."
        t = f"<{lang}>{t}</{lang}>"
        ids = np.array([[self.index[ord(c)] for c in t]], np.int64)
        if (ids < 0).any():
            raise ValueError(f"unsupported character in: {text!r}")
        return ids, _mask(np.array([ids.shape[1]]))

    def say(self, text, lang="ko", speed=1.2, steps=10, seed=7):
        """Returns mono float32 audio at self.sr."""
        ids, tmask = self._ids(text, lang)
        dur = self.dp.run(None, {"text_ids": ids, "style_dp": self.dps, "text_mask": tmask})[0] / speed
        emb = self.enc.run(None, {"text_ids": ids, "style_ttl": self.ttl, "text_mask": tmask})[0]
        n = (dur * self.sr).astype(np.int64)
        lmask = _mask((n + self.chunk - 1) // self.chunk)
        x = np.random.default_rng(seed).standard_normal((1, self.ldim, lmask.shape[2])).astype(np.float32) * lmask
        total = np.array([steps], np.float32)
        for k in range(steps):
            x = self.est.run(None, {"noisy_latent": x, "text_emb": emb, "style_ttl": self.ttl,
                                    "text_mask": tmask, "latent_mask": lmask,
                                    "current_step": np.array([k], np.float32), "total_step": total})[0]
        wav = self.voc.run(None, {"latent": x})[0][0]
        return wav[: int(n[0])].astype(np.float32)
