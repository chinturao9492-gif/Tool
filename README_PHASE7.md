# StorySoul AI Studio — Phase 7

## What was added
- Load the `storysoul_pose_motion.json` exported by Phase 6.
- Render a 2D skeleton from MediaPipe Pose landmarks in a canvas.
- Play/pause, scrub frame-by-frame, and change playback speed.
- Runs in the browser; it does not call an external video-generation website or service.

## How to use
1. Start the local backend as described in `README.md`.
2. In Motion capture (Phase 6), analyze a clear reference video.
3. Download the generated pose JSON.
4. Open Motion preview (Phase 7), load that JSON, then play or scrub.

## Important limitation
Phase 7 previews the captured human pose as a 2D skeleton. It does **not** animate/deform the uploaded character artwork. Real character-image motion transfer still needs character segmentation, per-limb rigging, joint mapping, image warping/inpainting, and validation. The existing Stable Video Diffusion endpoint is image-conditioned and does not obey exact story actions.

## Checks
This phase is a front-end playback addition. JavaScript syntax and HTML structure are checked; actual playback should be verified with a valid Phase 6 JSON file in a browser.
