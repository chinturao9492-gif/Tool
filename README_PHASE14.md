# Phase 14 — Procedural 2D Character Animation Engine

Adds a browser-local animation preview for characters that already have manually created transparent PNG body-part layers (Phase 10) and joint bindings (Phase 13).

## Features
- Character selector for saved project characters.
- Procedural cycles: idle/breathing, walk, run, wave, jump, and dance.
- Play, pause, reset, duration selection, and a time scrubber.
- Saves the selected preset and duration in the character project data.
- Exports an animation recipe JSON containing the preset and layer bindings.

## Technical limits
This phase animates each transparent PNG as a rigid image rotated around its manually assigned pivot. It does not perform mesh/skin deformation, automatic body-part segmentation, hidden-pixel reconstruction, physics, facial animation, Phase 6 pose retargeting, or MP4 rendering. Good results require aligned, independently cut PNG layers and accurate Phase 13 pivot bindings. It is a procedural preview, not a production AI animation engine.

## Validation
JavaScript syntax and HTML parsing were checked. Browser runtime playback with real user character assets was not tested.
