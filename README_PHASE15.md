# Phase 15 — Advanced Movement & Editable Keyframes

## Added
- Per-layer angle controls for the selected character's saved transparent PNG body-part layers.
- Add/replace a keyframe at the current animation time.
- Keyframe list with Go and Delete controls.
- Linear interpolation of each layer's rotation between keyframes.
- Clear keyframes and export a `storysoul.keyframes.v1` JSON file.
- Keyframes are stored on the character object and included when the project is saved.

## How to use
1. Select a character that has Phase 10 body-part PNG layers and Phase 13 rig bindings.
2. In Character Animation, pause or scrub to the desired time.
3. Adjust the per-layer angle sliders.
4. Click **Add keyframe at current time**.
5. Move to another time, adjust angles, and add another keyframe.
6. Press Play to preview the interpolated motion. Use Go/Delete to manage keyframes.

## Important limitations
This is a 2D rigid-layer pivot animation editor. It interpolates rotations only. It does not perform mesh/skin deformation, automatic body-part segmentation, hidden-pixel reconstruction, automatic motion capture retargeting, or MP4 rendering. The procedural presets remain available when no custom keyframes exist. Browser runtime with user images has not been tested in this build.
