# Phase 18 — Phoneme & Viseme Engine (rule-based prototype)

## What was added
- Transcript input for English or Telugu text.
- Local rule-based character-to-viseme mapping for approximate mouth shapes: rest, closed, teeth, wide, open, round, pucker, and mid.
- Estimated frame timing distributed across transcript characters over the loaded audio duration.
- Playback drives the existing 2D facial overlay using the generated viseme frames.
- JSON export now identifies the output as an estimated transcript-to-viseme sequence.

## Important limitations
This is **not** automatic speech recognition, acoustic phoneme detection, or true forced alignment. The user must enter the transcript. Timing is estimated evenly from character weights across the audio duration and will not match natural speech timing exactly. The English/Telugu character rules are approximations, not linguistically complete phoneme conversion. Mouth shapes are still a procedural 2D overlay and do not alter original face pixels. This does not generate MP4.

The existing Phase 17 audio-volume analysis remains available as a fallback. No external generation website or API is used.

## Requirements
A modern browser with Web Audio API support.
