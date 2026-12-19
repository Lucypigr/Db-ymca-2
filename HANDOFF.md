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

## Next action
Receive the actual Bridge result and new commit SHA. Resolve any real compiler or test errors before asset acquisition and scene integration. Continue M01 only.
