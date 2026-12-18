# StorySoul AI Studio — Phase 9: Foreground Cutout Engine

## Added
- New local endpoint: `POST /api/segment-character`.
- Uses OpenCV GrabCut to estimate the main foreground subject and returns a transparent PNG cutout.
- The Character Rig panel has an **Extract character foreground** button.
- The extracted cutout is saved on the selected character record in browser project storage and displayed in the rig editor.
- No hosted image or video-generation service is called.

## Important limitations
- This is whole-subject foreground extraction, not semantic body-part segmentation.
- Arms, legs, head, torso, and hands are not separated into independently movable layers.
- GrabCut works best when the subject is clearly separated from the background; complex backgrounds, similar colors, hair, and occlusions can produce imperfect edges.
- The extracted image is not yet deformed or animated by the rig, and Phase 6 motion is not yet transferred to it.
- Runtime extraction requires the local backend and OpenCV from `backend/requirements.txt`.

## Validation
Python syntax compilation, JavaScript syntax checking, and HTML parsing were run. OpenCV extraction was not end-to-end tested against a sample character image in this environment.
