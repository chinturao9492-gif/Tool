# StorySoul AI Studio — Phase 8: 2D Character Rig Setup

## Added
- Character selector connected to the existing local character library.
- Canvas displays the selected character image with 14 draggable joint markers (head, neck, shoulders, elbows, wrists, hips, knees, ankles).
- Joint positions are stored as normalized image coordinates on the character record and persist through the existing local project save.
- Reset joint positions and export a `storysoul.character-rig.v1` JSON file with joint/link metadata.

## Important limitations
This is a manual 2D rig annotation tool. It does not automatically segment the character into body parts, create a deformable mesh, perform inverse kinematics, transfer Phase 6 motion onto the character, or render an animated character/video. The exported rig is groundwork for those later stages. It works best with a single full-body, front-facing character image. Joint defaults are rough starting positions and must be dragged into place.

## Run
Use the existing local project launcher and open the local studio. No third-party video-generation website is used. Browser storage is local to the browser; export the rig JSON as a backup.
