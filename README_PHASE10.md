# StorySoul AI Studio — Phase 10

## Body Parts Layer Cutter
- Select a saved character image and a body-part label.
- Draw a polygon around that part on the image canvas.
- Create a transparent PNG at the original image dimensions.
- Layers are stored in the browser project and can be downloaded or deleted.

## Honest limitations
This is manual, user-guided polygon segmentation. It does not automatically recognize anatomy, infer hidden body pixels, or create a deformable/animated rig. The next step is mask refinement and a tested 2D deformation/mesh engine. Browser localStorage has limited capacity; large source images and many layers may exceed it. Use smaller images and export layers periodically.
