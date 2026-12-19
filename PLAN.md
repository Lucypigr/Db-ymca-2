# M01 — V0.1.0

## M01-A: Core foundation
Implemented in this proposed patch: dependency declarations, TypeScript configuration, product catalogue, inventory state, store dimensions, collision layout, Rapier controller, input abstraction, door state, quality configuration, audio abstraction and asset loader. Includes an explicitly labelled collision-debug scene and 23 core test cases. Execution is not yet verified.

## M01-B: Realistic assets
Verify commercial use and redistribution rights. Import compatible GLB models and PBR textures through Bridge asset packets. Verify archive entries before import. Record actual files and attribution. Bridge does not support every requested source domain or texture format; do not bypass its restrictions. Missing assets remain explicit release blockers.

## M01-C: Scene and interaction
Integrate verified assets, realistic 100m² interior, original packaging textures, four shelving aisles, refrigeration, fresh and frozen food areas, POS, microwave, coffee machine, warehouse, glass doors and exterior. Connect inventory state to rendered objects, raycast interaction, pickup, inspection, rotation and placement. Implement physical door animation and occlusion-aware interaction.

## M01-D: Interface and optimization
Complete desktop and touch controls, landscape prompt, pause, tutorial, quality and audio settings, contact shadows, economical floor reflection, batching and shared resources.

## M01-E: Acceptance
TypeScript, Vitest, build and Playwright. Verify ten acceptance requirements from the original M01 specification. Capture actual entrance, shelves, checkout and warehouse screenshots. Measure build bytes and observed FPS, identify test hardware. Update handoff and release only after required verification and authorization.

No M02 functionality is authorized.
