#!/usr/bin/env bash
# Downloads the Supertonic 2 TTS model (OpenRAIL; output must be disclosed as AI-generated).
set -euo pipefail
DIR="${TTS_MODEL_DIR:-$HOME/.cache/supertonic2}"
BASE=https://huggingface.co/Supertone/supertonic-2/resolve/main
for f in LICENSE onnx/duration_predictor.onnx onnx/text_encoder.onnx onnx/tts.json \
         onnx/unicode_indexer.json onnx/vector_estimator.onnx onnx/vocoder.onnx \
         voice_styles/M1.json voice_styles/M2.json voice_styles/F1.json voice_styles/F2.json; do
  [ -s "$DIR/$f" ] || { mkdir -p "$DIR/$(dirname "$f")"; curl -fsSL -o "$DIR/$f" "$BASE/$f"; }
done
echo "$DIR"
