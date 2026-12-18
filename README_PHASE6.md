# StorySoul AI Studio — Phase 6: Local Motion Capture

Phase 6 adds a local reference-video pose extraction workflow. Upload a video showing one person; the backend samples frames and extracts MediaPipe Pose 33-point landmarks with normalized x/y/z coordinates, visibility, and timestamps. The studio can download the resulting `storysoul_pose_motion.json`.

## Added
- Motion Capture panel in the studio UI.
- Reference video upload (up to 100 MB).
- Local `/api/analyze-motion` endpoint.
- Pose landmark extraction using MediaPipe Pose and OpenCV.
- JSON export with per-frame timestamps and 33 landmark records.

## Install / run
Use the Phase 1–5 combined project structure. Install Python dependencies from `backend/requirements.txt`, including the new `mediapipe` and `opencv-python-headless` packages. Start the backend using the existing launcher, then open `public/index.html`.

## Important limitations
This phase performs motion capture only. It does **not** yet transfer the extracted movement to a still character image, rig the character, preserve identity, generate facial expressions, or render a new animated character video. That requires a separate character segmentation/rigging and motion-retargeting/synthesis stage. The MediaPipe/OpenCV endpoint has been syntax-checked but could not be run end-to-end here because those runtime packages and a sample video are not installed/provided.

The existing Stable Video Diffusion workflow remains unchanged and still requires its local model weights and a compatible GPU. No hosted generation API is called by the new motion-capture feature.
