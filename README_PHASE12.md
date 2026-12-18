# StorySoul AI Studio — Phase 12

## Inverse Kinematics (2D)
- Added an interactive two-bone IK demonstrator for an arm or leg.
- Drag the green hand/foot end-effector target; the middle joint (elbow/knee) is solved using the two-segment law-of-cosines construction.
- Targets outside the reachable range are clamped for the displayed joint chain and reported in the status text.
- Reset target and export the computed joint positions, segment lengths, and reachability state as JSON.
- All calculations run locally in the browser; no external animation website or API is used.

## Scope and limitations
This phase demonstrates a working 2D IK solver on a simple stick-limb rig. It is not yet connected to uploaded character images, Phase 10 PNG layers, or Phase 11 deformation. It does not create a finished character animation or MP4. The solver uses fixed segment lengths and a chosen bend direction.

## Validation
JavaScript syntax and HTML parsing were checked. Interactive pointer behavior and visual rendering were not end-to-end tested in a real browser in this environment.
