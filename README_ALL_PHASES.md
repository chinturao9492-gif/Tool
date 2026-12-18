# StorySoul AI Studio — Phase History

- Phases 1–5: Studio foundation, story/scene planning, local generation integration, scene assembly, and motion-plan metadata.
- Phase 6: Reference-video pose landmark extraction (MediaPipe).
- Phase 7: Pose landmark skeleton preview.
- Phase 8: Manual 2D joint placement / rig setup.
- Phase 9: Foreground character cutout using local GrabCut.
- Phase 10: Manual body-part PNG layer cutting.
- Phase 11: Rigid 2D layer deformation preview.
- Phase 12: 2D inverse-kinematics skeleton demonstrator.
- Phase 13: Manual layer-to-joint rig binding.
- Phase 14: Procedural rigid-layer animation presets.
- Phase 15: Editable per-layer keyframes, keyframe management, linear angle interpolation, and JSON export.

## Overall limitations
The project is an incremental prototype. It does not yet provide automatic high-quality body segmentation, mesh/skin deformation, hidden-pixel reconstruction, reliable motion-capture retargeting to a character image, or a fully tested end-to-end AI story-to-MP4 pipeline. Stable Video Diffusion integration requires compatible hardware and model weights and is not story/action-prompt controlled by the current code.


## Phase 17 — Lip Sync & Speech Animation
Local browser audio-energy analysis drives approximate 2D mouth opening during playback; exports time-stamped mouth-motion JSON. Not phoneme recognition or realistic lip sync. See README_PHASE17.md.


## Phase 18 — Phoneme & Viseme Engine
- Added English/Telugu transcript input and approximate character-to-viseme mapping.
- Generates estimated viseme frames across the audio duration and previews them with the 2D mouth overlay.
- This is a rule-based estimate, not ASR, acoustic phoneme recognition, or accurate speech alignment.


## Phase 19
Local faster-whisper speech recognition with word timestamps and estimated within-word viseme frames. Requires separately installed local model weights; no hosted speech service.
