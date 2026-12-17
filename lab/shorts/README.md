# 확신실험실 Shorts pipeline
Story JSON → narrated 1080×1920 Short with word-by-word captions in the safe zone, emoji scenes, SFX and a ducked beat. Runs free on CPU.

```
./fetch_models.sh                      # Supertonic 2 voice model (OpenRAIL: disclose AI voice)
pip install onnxruntime soundfile scipy faster-whisper pillow numpy
python3 render.py stories/ep01_pizza.json --preview   # one PNG per beat
python3 render.py stories/ep01_pizza.json             # out/ep01_pizza.mp4 (~3 min)
```

- **tts.py**: own ONNX inference for Supertonic 2. **qa.py**: every narrated line is transcribed by Whisper and must match the script (≥0.96). Otherwise it is re-synthesized, slower if needed, or the build fails. This catches mumbled numbers and brand names.
- **sfx.py**: all sound effects are synthesized (no licences). **render.py**: layout constants (`SAFE_BOTTOM`, `CAPTION_Y`…) are the single source of truth for the safe zone.
- `python3 kit.py` writes upload/<id>.md (title, description with sources, pinned comment) from each story file.
- Story rules: true stories with ≥2 independent sources listed in `description`; `say` writes numbers in Hangul; captions ≤2 short lines, `*highlight*` one key word; hook beat first, humble lesson last, brand outro.
- Three layouts, chosen by the story file: the default emoji explainer (true stories), `cast` → **theater.py** (기괴극장: googly-eyed emoji characters, one AI voice and pitch per character), `"mode": "horror"` → **horror.py** (규칙괴담: CCTV/VHS analog horror with drawn notice, elevator and hallway scenes, a drone bed and voice reverb). Fiction is labelled as fiction in `description`.
