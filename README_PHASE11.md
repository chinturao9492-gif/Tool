# StorySoul AI Studio — Phase 11

## Added
- Local canvas compositor for the Phase 10 transparent PNG body-part layers.
- Per-layer rotation controls (rigid 2D rotation) around an estimated pivot at the center of the polygon mask.
- Simple looping movement preview and PNG frame export.
- Character selector populated from the existing character library.

## Important limitations
This is a basic rigid-layer 2D articulation prototype. It does not perform mesh deformation, inverse kinematics, automatic joint pivot detection, hidden-pixel reconstruction, automatic segmentation, or Phase 6 pose retargeting. Layers are drawn in their saved order; overlap/order may need manual adjustment. It is not a finished AI image-to-video engine.

## Run
Open the existing project using its supplied local backend launcher as described in README.md. No third-party video generation website is used.
