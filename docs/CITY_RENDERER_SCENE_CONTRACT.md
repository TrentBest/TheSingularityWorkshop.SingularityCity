# City-to-Renderer Scene Source Contract

## Purpose

Singularity City owns the world facts that make a rendered place meaningful: stable place, parcel, building, room, route, service and district identities; their relationships; their spatial frames; and the provenance of the records. Renderer owns observer-relative representation policy. Visualize and host adapters own concrete scene resources, graphics execution and presentation.

The objective is to let the same City world support increasingly faithful manifestations—from map and isometric views to first-person scenes and high-fidelity rendering—without turning presentation into world authority.

## Current source identity

Every connected district model declares:

- `sourceId`: a stable identifier for the source dataset, independent of its file path and display name.
- `sourceRevision`: a positive integer identifying the exact source revision represented by that dataset.
- `provenance.kind`, `provenance.source`, and `provenance.revision`: human-readable lineage and evidence classification.

The two current connected district fixtures use distinct source IDs and revision `1`. This is an authored fixture revision, not a live simulation clock, server sequence, timestamp, or browser frame counter. A future authoritative producer must advance its revision monotonically whenever the source snapshot changes. It must never manufacture revision progress from render cadence.

The existing `provenance.revision` string remains for human-facing lineage. It is not coerced into the numeric revision required by Renderer.

## Identity and coordinate preservation

The adapter must preserve City-owned IDs as stable subject identities:

| City source | Renderer subject |
|---|---|
| District | District/world grouping identity |
| Parcel | Land/parcel entity |
| Building | Structure entity |
| Room | Interior-space entity |
| Place / entrance | Discoverable place and transition anchor |
| Route / mobility edge | Navigable path or network segment |
| Utility / public-realm feature | Infrastructure or environmental subject |

A representation change must not replace a City identity. Geometry, material and instance-resource IDs are separate renderer-facing resources and may change as the representation is promoted or demoted.

District-local coordinates must be transformed only through an explicit, validated transform whose source and target frame IDs and units match the records. The current 2D transforms map synthetic district-local map units into the City blueprint frame. They do not define a surveyed geodetic location, vertical datum, world scale in metres, handedness, or a complete 3D transform. No adapter may infer those properties from image dimensions or matching extents.

## High-fidelity manifestation inputs

Photorealism is an outcome of evidence-rich source data and capable presentation, not a City-owned shader setting. City should progressively supply or reference:

- building and site identity, use, massing, floor/room hierarchy and entrances;
- material identity and provenance, including known physical properties when sourced;
- terrain, hydrology, land cover and ecological context from Physics-owned datasets;
- street, transit, utility, public-realm and access relationships;
- time-dependent state such as occupancy, construction, vegetation growth and service activity when an authoritative producer exists;
- uncertainty, synthetic assumptions, source age and confidence so the renderer does not present conjecture as measured reality.

Renderer chooses observer-relative representation, fidelity and work budgets. Visualize or another host resolves geometry/material/texture resources, GPU execution, temporal effects and final pixels. Physics remains authoritative for physical terrain evolution. City must not duplicate those solvers or claim that a visual material label is a calibrated physical measurement.

## Renderer snapshot handoff

A future City adapter should create an immutable `RenderSceneSnapshot` from one complete City source revision:

1. Select a source ID and numeric revision from the authoritative City producer.
2. Preserve stable City entity identities and source-defined semantic roles.
3. apply the explicitly declared transform into the chosen Renderer world frame; provide frame and unit labels without guessing conversions.
4. Resolve geometry, material and instance resources against the same source revision and populate the typed resource catalog.
5. Build observer-relative frames from the snapshot and retain its exact source ID/revision in the frame provenance.
6. Test at least two observers against the same source revision, then advance the source and prove each observer invalidates and refreshes independently while City identities remain stable.

The current district fixtures satisfy only the authored source-identity and revision declaration. They remain `connected-synthetic-proof` data. The first browser consumer now exists as a bounded synthetic proof: `data/visualization/city-genesis.v1.json` carries City-owned stable entity identities, source revision, explicit City-local coordinate-space identity/unit/handedness/up axis, and a nested `visualize.browser-submission.v1` envelope. `genesis-3d.html` validates the City wrapper, then passes the immutable Visualize submission through the provider-owned browser decoder and WebGPU backend. This is actual depth-tested multi-command geometry, but it is not yet a production `RenderSceneSnapshot`, live Renderer observer policy, authoritative runtime revision stream, or Physics-backed world.

## Evidence ladder

| Stage | Evidence | Current status |
|---|---|---|
| Stable City identities | District/parcel/building/room/place records | Implemented in connected synthetic fixtures |
| Explicit source lineage | `sourceId`, numeric `sourceRevision`, provenance | Implemented for Civic Quarter and Workshop Campus |
| Host observer provenance | Stable City observer ID and incrementing view revision | Implemented in the City Genesis host wrapper; not yet a Renderer-issued frame token |
| Explicit spatial mapping | Validated 2D transforms plus named City-local 3D frame/unit | Implemented for synthetic presentation; not surveyed/geodetic truth |
| Live world snapshot | Authoritative producer and monotonic runtime revision | Not implemented |
| Renderer snapshot adapter | Typed geometry/material resources and `RenderSceneSnapshot` | Not implemented |
| Multi-observer live integration | Independent invalidation and refresh from one live source | Not implemented |
| Browser WebGPU manifestation | City-owned scene envelope → Visualize v1 decoder/backend; ordered depth-tested commands | Implemented for deterministic synthetic Genesis fixture; no live Renderer policy or physical-GPU performance claim |

## Verification

The Pages validation suite checks that every connected district source has a unique non-empty `sourceId`, a positive safe-integer `sourceRevision`, and explicit synthetic-fixture provenance. This prevents a future integration from silently treating the human-readable `v1` label as a numeric runtime revision or promoting authored geometry into surveyed truth.

The test is a contract check, not proof of a live Renderer adapter. That adapter belongs at the City/host integration boundary; Renderer must remain independent of Singularity City.


## Current browser WebGPU proof

The City Genesis preview is a first real 3D manifestation, not a relabelled SVG or Canvas2D scene:

- City owns the synthetic scene source, entity IDs, source revision, provenance and the explicit `singularity-city.genesis.local` coordinate frame in `city-unit` units.
- The City wrapper contains the provider-owned `visualize.browser-submission.v1` envelope. The provider envelope carries the immutable source revision, view matrices, ordered draw commands, geometry and material resources; the City wrapper retains the named coordinate semantics that v1 does not yet serialize.
- The City wrapper also retains the host-owned observer ID and an incrementing observer revision across the Aerial, Street and North-overlook views. These remain City host provenance for now; provider v1 does not yet serialize the observer ID/revision pair.
- The Pages workflow pins Visualize to `8aa0f83c78fbdc9e03df7de69c8e2e1704e79c6e` and packages the provider-owned `browser-submission.mjs` decoder and `browser-webgpu-backend.mjs`. City owns only the source data and browser host orchestration.
- The browser backend executes ordered indexed non-instanced commands in one depth-tested WebGPU pass. The preview contains a terrain platform, water corridor, avenues, commons, sixteen habitat blocks and a civic tower. Aerial, street and north-overlook controls change the observer view over the same source revision.
- The current provider slice does not yet submit live Renderer observer/horizon decisions, does not carry a named coordinate frame/unit or explicit observer ID/revision in the v1 envelope, and does not support instancing or retained-image pixel payloads. These gaps remain tracked with Visualize #61/#62 and Renderer #29.
- This is deterministic synthetic geometry on a visitor's supported WebGPU browser/device. It is not surveyed city data, Physics collision, live population simulation, a physical-GPU benchmark, or final Genesis narrative canon.
