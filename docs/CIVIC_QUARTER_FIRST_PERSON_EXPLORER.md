# Civic Quarter First-Person Street Explorer

The City preview now has an initial browser-side 3D street experience at [street.html](../street.html).

## Implemented

- WebGL 1 perspective rendering in the visitor's browser.
- First-person mouse-look through Pointer Lock and WASD movement, with Escape releasing pointer capture.
- Geometry assembled from existing `data/districts/civic-quarter.json` records: parcel footprints, building names, floor counts and public square.
- Inspector exposes stable City building ID, parcel ID, floor count and room names.
- The page validates the district schema and explicit `synthetic-authored-fixture` provenance before rendering.

## Not claimed

This is a first spatial implementation, not a Mega City competitor yet. It does not include photorealistic materials, physically based lighting, detailed façades, animated traffic, live crowds, collision/pathfinding, interiors, authoritative Physics terrain, multiplayer or shared persistence. Geometry is projected from the authored district model, not surveyed coordinates.

## Controls

- Click the viewport to capture the mouse.
- `W A S D` to walk; hold `Shift` to move faster.
- Move the mouse to look.
- `Escape` to release pointer capture.

## Next fidelity gates

1. Physics-owned terrain and real world transforms.
2. Walkable collision, building entrances and room transitions.
3. Renderer-driven per-entity level of detail and Visualize frame submission.
4. Detailed building shells, façades, windows, roofs, street furniture and vegetation.
5. Identity-bound residents, vehicles, schedules and observable event streams.
6. Lighting, shadows, weather, spatial audio and hardware-tier telemetry.

The page remains a static preview. No server-side world state or shared simulation is implied.
