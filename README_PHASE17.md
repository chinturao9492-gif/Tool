# Phase 17 — Lip Sync & Speech Animation

- Upload an audio file in the browser.
- Analyze it locally with Web Audio API using 40 ms RMS-energy windows.
- Playback drives the Phase 16 2D mouth overlay from the analyzed audio-energy curve.
- Scrub audio and export `storysoul_lipsync_motion.json`.

## Important limitations
This is an audio-volume-driven mouth-opening approximation. It does not transcribe speech, identify phonemes, infer accurate visemes (A/E/O/F/V etc.), generate speech, modify original face pixels, or render MP4. The mouth is a procedural overlay and works only when a character and its Phase 16 facial overlay are available. Audio stays in the browser; no external generation service is used.

## Requirements
A modern browser with Web Audio API support.
