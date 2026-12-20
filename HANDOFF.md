# Convenience Life — M01-D1 handoff

## Status
M01-D1 settings, tutorial and adaptive rendering patch awaiting actual validation. M01-C functionality is retained. M01 is not complete.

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

## M01-C progress
- Connected raycast-based item pickup, compatible empty-slot placement, held item rotation and product inspection.
- Preserved inventory identity and conservation, with six additional placement eligibility test cases.
- Added animated entrance, warehouse and four refrigerator door panels.
- Added touch joystick, contextual interaction buttons, crosshair and product metadata HUD.
- Added original store signage, price labels, environment lighting and floor material improvements.

## Remaining blockers
External realistic assets are still unavailable. Procedural artwork is not certified photorealistic. Door swing collision uses the existing simplified closed-door collider rather than continuously rotating physical colliders. Browser interaction, actual visual appearance, mobile usability, frame rate and deployment remain unverified. Full settings menus, tutorial, batching and final visual acceptance remain pending.

## M01-D1 progress
- Added persistent quality, volume and sensitivity settings.
- Added five-step interactive onboarding, skip and restart controls.
- Added a mobile-accessible pause button and responsive menus.
- Added mobile adaptive pixel ratio with hysteresis and cooldown.
- Disabled multisample antialiasing on mobile at context creation to reduce GPU load.
- These changes have not yet been tested. Actual FPS improvement is unverified.

## Next action
Run TypeScript checks, Vitest and production build. Resolve failures using actual logs. Continue M01-D2 with verified external assets, improved materials, fixture details, interaction animation and browser acceptance. External realistic assets remain outstanding. Do not start M02.
