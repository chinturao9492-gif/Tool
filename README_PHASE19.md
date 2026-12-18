# Phase 19 — Local Speech Recognition & Word-Timed Visemes

- Adds `/api/transcribe-audio` using faster-whisper, with word-level timestamps.
- Adds a UI button to transcribe an uploaded recording through the local backend.
- Builds estimated viseme frames within each recognized word and previews them with the audio.
- No hosted speech API is called.

## Model setup
Place a compatible faster-whisper model directory at `models/faster-whisper-small` (or set `STORYSOUL_WHISPER_MODEL_DIR`). Model files are not bundled and are not downloaded automatically. Install `backend/requirements.txt`. Start the local FastAPI backend, then use the studio at the same device.

Default inference uses CPU int8 and may be slow. Set `STORYSOUL_WHISPER_DEVICE=cuda` and `STORYSOUL_WHISPER_COMPUTE_TYPE=float16` on a compatible NVIDIA GPU machine.

## Limits
Whisper provides word-level timestamps, not phoneme-level alignment. Character-to-viseme mapping inside each word is heuristic. This does not create realistic facial deformation or guarantee accurate lip-sync. Model weights are not included. Runtime transcription was not tested because no Whisper model weights/audio sample are bundled.
