# Convenience Life — M01-A handoff

## Status
Proposed core foundation patch; awaiting Bridge commit and actual test results. M01 is not complete and is not approved for release.

## Implemented
- Version-pinned direct dependencies and relative Vite base.
- Twelve fictional product definitions with dimensions, prices, barcodes and expiry metadata.
- Seventy-two product instances and four cartons with unique identities and transactional placement.
- Approximately 100m² store layout and Rapier player collision controller.
- Door state machine, input abstraction, audio feedback, asset loader and quality presets.
- Explicitly labelled collision-debug scene.
- Core unit tests covering catalogue, item conservation, doors and settings.

## Known gaps
- No verified external assets have been imported.
- Debug wireframes are not final store artwork.
- Item rendering and player-facing pickup, inspection, placement and door controls are not connected yet.
- Mobile joystick, full menus, dynamic quality switching, final sound assets, reflection and batching remain unfinished.
- Browser acceptance tests and four required screenshots remain outstanding.
- Dependency lockfile must be generated from a real npm installation; no fabricated lockfile.
- TypeScript checks, tests, build, download size and FPS are unverified.
- No GitHub Pages deployment or Notion update has been performed.

## M01-B progress
Original product meshes, fictional packaging textures, PBR materials and store fixtures are connected to the existing scene. This replaces the visible collision-debug wireframes with development artwork. Existing inventory and physics remain unchanged. External realistic asset acquisition is blocked by the lack of verified compatible download URLs; this batch does not claim that requirement is complete. Door rendering, item interaction, mobile joystick, visual quality, browser acceptance and device performance remain outstanding.

## Next action
Apply this batch and run actual TypeScript checks, Vitest and production build. Inspect the rendered scene. Resolve errors, continue verified asset acquisition and connect interactive doors, pickup, inspection and placement. Continue M01 only.
