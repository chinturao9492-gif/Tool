# Phase 13 — Character Rig Binding Engine

Adds a local 2D binding workspace to the cumulative StorySoul AI Studio project. It loads the manually created transparent PNG body-part layers, assigns each layer to a joint from the saved Phase 8 rig (or default rig), rotates the rigid layer around that pivot, previews the composite, saves bindings with the character project, and exports a binding JSON file.

## Limits
This is manual rigid-layer pivot binding. It does not perform automatic body-part segmentation, mesh/skin deformation, hidden-pixel reconstruction, automatic joint estimation, or AI motion transfer. The cut PNG layers must be aligned to the original image dimensions. Runtime visual testing with user assets has not been performed.

## Checks
JavaScript syntax and HTML parsing were checked. These checks do not establish full browser/runtime correctness.
