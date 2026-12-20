# City Experience Channels

## One world, independent observers

Singularity City has one domain model and multiple independent ways to experience it. Presentation mode must never change city identity or authoritative state.

| Mode | Visualization | Renderer |
|---|---:|---:|
| Visualization only | On | Hidden |
| Renderer only | Hidden | On |
| Both together | On | On |

The controls in the browser preview switch these modes without reloading the City data. Visualization is the visible spatial projection. Renderer is a textual observer that describes the selected place and summarizes the connected Civic Quarter fixture. The two are deliberately separable. A separate Hyper-visualization proving ground below the district scene embeds Visualize's WebGPU Soldier Field lab.

## Current browser proof

- The Visualization channel uses the existing City map, district SVG, terrain layers, network overlays and place selection.
- The Renderer channel reads the same selected-place fields and district status from the City browser model and presents them as text.
- The audio control is opt-in and starts only after a user gesture. It currently produces a low procedural tone/noise ambience sketch through Web Audio.
- The current sound is **not** a recording, measured soundscape, or simulation of traffic, weather, crowds, machinery or individual events. It is a first audible output proving that audio can be independently enabled and muted.
- All current city and district content remains synthetic authored preview data.

## District map-to-scene exploration

The City map is also a district selector. Selecting a district footprint or its map label highlights that footprint and updates the scene directly below the map. Previous/next controls move through the blueprint districts while retaining the same district identity in the selected-scene heading and Renderer observer.

The first scene is an oblique aerial massing study. District parcel-grid dimensions and occupancy are sourced from `data/city-blueprint.json`; illustrative building heights are explicitly placeholders, not surveyed building facts. Civic Quarter additionally labels Civic Hall, Civic Library, Community Clinic and Founders Square using records from `data/districts/civic-quarter.json`. Other districts remain massing studies until they have richer domain models. This is a first visible spatial view, not photorealism or a first-person world.

## Hyper-visualization proving ground

The City Pages workflow checks out the exact Visualize source revision `23e9ecf1150153df191b8b125373a27231339acf` from [TheSingularityWorkshop.Visualize](https://github.com/TrentBest/TheSingularityWorkshop.Visualize/commit/23e9ecf1150153df191b8b125373a27231339acf), validates its Soldier Field browser module and Renderer/FSM policy matrix, then copies the complete lab into the City artifact at `visualization-lab/`. The source is pinned by commit rather than following a moving branch; updating it requires an explicit reviewed revision change and matching contract test. The page embeds this local copy and exposes the exact Visualize source revision used for the build. The pinned provider accepts the existing v1 browser submission and also validates v2 per-instance semantic identity sidecars for grouped instanced draws. City currently consumes its authored v1 Genesis fixture; the Stadium spatial-study has not yet been exported through the .NET Renderer frame contract, so this provider upgrade does not claim that Stadium is already Renderer-driven. Its `renderer-policy.json` is generated from the real .NET Renderer `ObserverRepresentationPolicy`; the generator advances each selected representation through `RendererComputationMachine`/FSM_API and records the verified state. The browser runner queries the resulting 9-distance × 5-minimum-representation decision matrix and, by default, refreshes and draws only the selected horizon. An explicit stress toggle runs all eight instance-buffer workloads. Visualize then maps the selected FSM state to 0 / 64 / 256 / 1,024 / 4,096 dust motes; the Interactive state draws 32,768 additional micro-geometry triangles. This is a fixed Visualize-owned detail budget, not yet screen-space adaptive or physically simulated.

This is a cross-repository policy-to-presentation proof, not yet a live City renderer:
- The policy is generated in .NET and delivered as a deterministic static manifest; Renderer does not execute inside the browser.
- The lab uses procedural soldier geometry, not City-owned building or street geometry.
- The current stress fixture renders the same selected population in every horizon; it does not yet perform per-entity occlusion, culling, or geometry promotion.
- The attention-floor example demonstrates a Renderer decision but is not yet connected to live camera focus or focal-beam detail.
- WebGPU executes on the visitor's supported browser/device GPU. GitHub Pages only serves the files; it does not provide a GPU server.
- Browser frame/JavaScript timing and upload counters are diagnostic telemetry, not GPU timestamp measurements.

This is the current capability showcase and a proving ground for the next City integration: stable City entity IDs and transforms should enter Renderer policy, selected frames should flow through Visualize, and actual submitted work should respond to observer movement and attention.

## Sound as a world observation

The intended soundscape should be derived from observable world state and spatial context, not attached as arbitrary decorative loops. A future audio observer should consume stable City identities and domain-owned event streams, then select sound sources according to listener position, distance, occlusion, time and observer budget.

Candidate sound domains include:

- environmental ambience: wind, rain, water, birds and seasonal conditions;
- mobility: pedestrians, bicycles, road traffic, transit arrivals and departures;
- civic and commercial life: markets, public spaces, workshops and service activity;
- construction and infrastructure: machinery, maintenance, utilities and alarms;
- authored events: announcements, performances, ceremonies and localized incidents.

Physics and domain owners remain authoritative for the events and physical conditions they produce. City supplies spatial context and discoverability. The audio observer renders an acoustic interpretation; it does not invent authoritative events.

## Separation contract

- City owns place identity, spatial relationships, domain facts and source provenance.
- Renderer owns textual/semantic representation policy for the observer.
- Visualize owns visual manifestation and rendering backends.
- Audio presentation is a separate observer/output channel; it must be usable with or without visual output.
- The host owns user input, audio permission, device lifecycle, accessibility settings and presentation orchestration.
- Domain repositories own the events and physical consequences that can become audible.

The current textual observer is a small browser proof, not yet the complete shared Renderer package integration. The procedural audio sketch is not yet a domain-event-driven soundscape. No first-person movement, spatial audio positioning, persistence, live simulation or multiplayer audio is claimed.

## Next vertical slice

1. Replace the current shared-cube proxy with richer source-backed building, street, terrain and hydrology geometry from City-owned records; preserve synthetic provenance wherever authoritative records do not exist.
2. Promote the City host's observer ID/revision and named coordinate frame/unit through the shared Renderer/Visualize frame contract; Renderer owns observer-relative representation and refresh/reuse decisions.
3. Feed the same immutable City source revision through Renderer and prove that moving between street, window and aerial viewpoints changes the selected representation/workload while stable entity/resource identities remain intact.
4. Add a City-specific Chromium/SwiftShader browser pixel/depth-order smoke test for the full multi-command scene, rather than relying only on Visualize's provider fixture pixel evidence.
5. Connect Physics-owned terrain/collision and authoritative environmental outcomes only through their published contracts; City must not invent physical truth.
6. Add a small event stream for one district (transit arrival, pedestrian activity and water flow), with explicit synthetic provenance, then map those events to independently testable audio cues.
7. Add listener position, distance attenuation, occlusion and mute/volume/accessibility controls; verify visual, textual and audio observers against the same source revision.


## City Genesis 3D WebGPU proof

The separate [3D Genesis preview](../genesis-3d.html) is the first City-owned geometry consumed by Visualize's browser WebGPU backend. It is not the Soldier Field demo and does not route City presentation through SVG or Canvas2D.

The City source wrapper `data/visualization/city-genesis.v1.json` declares:
- a host-owned observer identity and monotonically incremented observer revision for the three camera presets (retained in the City wrapper until the provider envelope supports the pair);
- stable semantic City entity IDs and a deterministic source identity/revision;
- explicit synthetic City-local coordinate frame, unit, handedness and up axis;
- one shared cube geometry, typed material resources and ordered draw commands for terrain, water, roads, green space, sixteen habitat blocks and a civic landmark.

The host imports Visualize's exact-pinned browser decoder and WebGPU backend. It validates the City source wrapper, passes the nested `visualize.browser-submission.v1` payload through the provider decoder, and submits all commands in one depth-tested pass. The three observer presets change the view/projection while preserving the same source revision and entity identities.

This is the first actual City WebGPU scene slice. It is intentionally narrower than a full living world: the geometry is synthetic, commands are non-instanced, and there is no live Renderer horizon/bucket decision, Physics collision, live world clock, population simulation, retained-image payload resolution or physical-GPU performance claim. Coordinate semantics remain in the City-owned wrapper because the current provider v1 envelope does not yet carry a named coordinate frame/unit or explicit observer ID/revision pair. Those provider-contract gaps are tracked in Visualize #61/#62 and Renderer #29.
