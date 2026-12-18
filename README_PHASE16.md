# Phase 16 — Facial Animation Engine

Adds a procedural 2D facial overlay to the existing character animation preview. Users can position the overlay (X/Y), choose Neutral/Happy/Sad/Angry/Surprised/Laugh/Cry presets, adjust eye openness, mouth openness, smile curvature and brow tilt, save settings with the character, and export JSON.

## Honest scope
The overlay is drawn on the preview canvas. It does not edit the source image, segment or deform the real face, track facial landmarks, synthesize realistic expressions, or provide lip-sync. Positioning is manual.

## Validation
JavaScript syntax and HTML structure were checked. No full browser interaction test with a real character image was performed.
