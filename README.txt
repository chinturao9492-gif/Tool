Place the complete Stable Video Diffusion image-to-video XT model directory here:
models/stable-video-diffusion-img2vid-xt/

The backend is configured for local_files_only=True and will not download model weights or call an external generation service. Obtain model weights yourself from the model publisher, review and accept its current license/terms, and copy the complete model snapshot into that folder. Model weights are not included in this project ZIP.

Phase 19 optional speech recognition model:
Place a compatible faster-whisper model directory at:
  models/faster-whisper-small
Alternatively set STORYSOUL_WHISPER_MODEL_DIR to its local path.
The model weights are intentionally not bundled. The backend will not download
weights automatically; see README_PHASE19.md for setup and CPU/GPU options.
