# Inhabited Genesis and Physics Handoff

## Experience target

Genesis should become one continuous, navigable 3D world—not a fixed-camera time-lapse followed by a separate first-person demo. The visitor begins inside the landscape and remains embodied as the settlement, infrastructure, industry, and future city emerge around them. They can walk, turn, approach a worksite, inspect a building, follow a street, and observe the same transformation from different positions.

The target is not a detached cartoon of a city. It is a first-person manifestation of the City-owned spatial model: the same stable district, parcel, street, building, room, entrance, terrain-reference, and place identities that power the map and other City views. Renderer and Visualize decide how those entities are represented at each observer distance and presentation budget; they do not invent City identity or physical outcomes.

## Three clocks; one world

Keep these concepts distinct:

1. **Authoritative world time** — advances only through the owning simulation/host's declared logical-step policy. Construction, physical movement, service changes, and entity lifecycle transitions become visible at committed world revisions.
2. **Cinematic presentation time** — controls chapter pacing, transitions, captions, music/ambience, and optional time-lapse presentation. It may pause, accelerate, skip, or replay without silently advancing authoritative physical time.
3. **Render/input time** — samples device input and produces frames. Frame cadence must never become Physics timestep or world time.

A visitor may pause the cinematic clock while continuing to explore, or let the chapter progress while moving. Reduced-motion and skip behavior must preserve access to the world rather than requiring the visitor to watch a camera move.

## World-state progression

A chapter is a sequence of inspectable City world revisions, not merely a sequence of decorative drawings:

- **Arrival:** a colony ship reaches a declared founding site; the landing place and first arrival event receive stable identities.
- **First footprint / outpost:** temporary habitat, receiving, medical, water, power, communications and a shared commons are established.
- **Colony:** households, workshops, food systems, repair, education, care and first permanent streets emerge.
- **Town:** markets, bridges, civic institutions, local transit and a regional service catchment form.
- **City:** multiple districts, utilities, public realm, industry, transit and governance operate as an interconnected civic system.
- **Megacity:** several major centers and high-capacity movement corridors support a much larger metropolitan network.
- **Gigacity:** multiple cities and arcologies connect through regional infrastructure, ecological landscapes and federated institutions.
- **Singularity City:** a civilization-scale network links dense urban habitats, preserved wildland, remote settlements and future orbital infrastructure.

These are proposed fictional/history chapters and a design vocabulary, not accepted canon or a validated settlement progression. The current browser overlay only depicts a spacecraft landing and deterministic authored settlement/industry layers; it does not yet generate these stages from authoritative City world revisions.

The current 42-second Canvas2D sequence is a civilization-scale regional time-lapse. A colony ship descends, touches down at a persistent founding pad, holds through the first-footprint beat and departs as the settlement expands. The camera pulls back from the founding basin to a polycentric regional composition with twelve differentiated centers and 6,240 deterministic authored building forms. River/watershed geometry, protected ecological corridors, local street grids and inter-center rapid-transit/freight spines remain visible as the urban fabric expands. The final “300 YEARS LATER” label communicates the cinematic compression of centuries; it is an illustrative presentation marker, not authoritative world time or approved historical canon. **Visual maturity boundary:** this module draws with the browser's 2D Canvas API using procedural polygons, strokes and particles. It is not an SVG module, but its pseudo-isometric forms are still a 2D illustration—not true 3D geometry, a depth-tested scene, a Renderer `RenderFrame` consumed by Visualize, or the requested immersive world. The 42-second chronology is retained as the story scaffold while the 3D migration is tracked in [City issue #14](https://github.com/TrentBest/TheSingularityWorkshop.SingularityCity/issues/14).

These are deterministic authored visual layers, not authoritative City world revisions, validated historical epochs, a validated urban-growth solver, a real population model or Physics state. The showcase design target is to exceed Unity's Megacity sample in apparent regional footprint, polycentric breadth and visible urban-system diversity; this is not yet a measured comparison against a pinned sample revision or matched runtime budget. Do not silently promote these presentation forms into authoritative City history or Physics state. Replace them incrementally with inspectable, versioned world snapshots as the actual City model and domain simulations become available.

## Ownership and exchange

- **City:** stable spatial identities, coordinate frames, world revisions, districts, parcels, streets, buildings, entrances, public realm, civic relationships, and which entities exist in a City snapshot.
- **Physics:** physical geometry interpretation, collision/contact, terrain physical outputs, achieved physical state, and deterministic physical observations within its validated capability.
- **Host / controller:** device input, camera, requested movement, scheduling, audio, lifecycle, and adapters. It submits requests and consumes achieved state; it does not invent collision outcomes.
- **Renderer:** observer-relative representation, visibility/LOD policy, and fidelity allocation.
- **Visualize:** selected presentation backend and visual execution.
- **FSM_API / FSM_COS:** state orchestration and composition where a runtime needs them; they do not replace City identity or Physics authority.
- **StoryBuilder:** narrative chronology, canon, authored claims, and provenance. It references pinned City revisions but does not become the authority for City geography.
- **AnyApp / WebApp / MyVR:** host the same Experience identity on supported desktop, browser, and immersive devices. Each host supplies its own device adapter; none should fork the City world model.

The current City Pages artifact is static browser content. It cannot directly invoke the .NET Physics assembly as presently wired. A real Physics connection therefore requires an explicit supported host/portable adapter or source-generated Physics observation path. A copied algorithm in City JavaScript is not an acceptable substitute, and a terrain JSON import is not evidence of live collision integration.

Physics already has useful bounded primitives on its `development` branch: `AxisAlignedBounds`, `SweepAndPruneBroadphase`, sphere-sphere contact observations, rigid-body state/integration, and bounded contact response. Their limits matter: broadphase candidates are not contacts; the inspected narrowphase is sphere-sphere, not general character-vs-building geometry; the free-body integrator does not detect or resolve collisions. Reuse each primitive only where its contract fits. See [Physics capability catalog](https://github.com/TrentBest/TheSingularityWorkshop.Physics/blob/development/docs/PHYSICS_CAPABILITY_CATALOG.md), [Physics world-stepper issue #31](https://github.com/TrentBest/TheSingularityWorkshop.Physics/issues/31), and [character/world collision integration issue #73](https://github.com/TrentBest/TheSingularityWorkshop.Physics/issues/73).

## Player movement contract

A host samples input and submits a requested movement for a declared logical step. Physics returns achieved pose/displacement and supported contact observations with stable body/shape identities, units, coordinate frame, step/time, and explicit unsupported/blocked outcomes. The camera follows the achieved player state, not an unvalidated requested target.

Static City collision geometry must be derived from City-owned spatial records and pinned to the City world revision. A moving or newly constructed obstacle is applied at an explicit world-step boundary. If the active Physics capability cannot represent a shape or response, the adapter must reject or clearly downgrade that interaction; it must not fabricate a contact.

The current browser first-person view has a parcel-footprint movement guard to stop visitors walking through its synthetic building blocks. It is a temporary browser fixture only. It is not the Physics integration, and it must not grow into a parallel collision system. The City browser prototype remains a presentation/navigation proof until a supported host-to-Physics path is actually exercised.

## Implementation sequence

1. **Keep one spatial source:** map, isometric, first-person, and building readers resolve the same catalog-selected district model and stable entity IDs.
2. **Make the world walkable:** establish coordinate/frame conversions, terrain surfaces, street/sidewalk anchors, building shells and entrances from City data.
3. **Connect Physics:** agree the smallest supported player/static-world collision and movement contract with Physics; provide focused tests and a reproducible observation record. Do not assume arbitrary mesh, capsule, ramp, or character-controller support before it exists.
4. **Make Genesis inhabitable:** move the camera/player through the same 3D world while versioned City entities appear. Preserve stable IDs across revisions and distinguish world time from cinematic time.
5. **Observe and optimize:** use Renderer/Visualize for observer-relative detail; use Physics observations for physical outcomes; profile the actual host. A beautiful frame is not evidence of a correct simulation.
6. **Expand the city:** add real authored district/building/terrain data and domain-owned systems. Keep blueprint-only areas distinct from connected synthetic fixtures and verified world data.

## Acceptance evidence

- The player can move and look around during the Genesis progression; no fixed spectator camera is required.
- The same City entity IDs and coordinate frame are inspectable in map, first-person, and isometric manifestations.
- A construction/lifecycle transition is visible in the world at a declared revision and does not reset the player's location or silently teleport physical bodies.
- Player movement consumes Physics-owned achieved state/contact observations through a documented adapter; no City-owned collision solver is substituted.
- Logical world time is independent of render cadence and cinematic pacing.
- Tests cover supported collision boundaries, wall sliding/corners, invalid geometry, deterministic step ordering, and the explicit unsupported cases.
- StoryBuilder's generated destination declaration pins the exact City revision and separates authored canon from engineering evidence.
- Pages build/CiAi evidence passes for the exact candidate. Publication remains a separate, explicitly authorized action.

## Current status

This document defines the complete architecture target; the current opt-in browser implementation is an inhabited presentation prototype, not the completed authoritative Genesis runtime. It does not claim live Physics movement, a validated urban-growth solver, surveyed geography, hosted persistence, or Quest deployment. Current evidence includes the deterministic authored canvas time-lapse, the 60-second first-person staged reveal over the same synthetic district snapshot, the browser WebGL street-view prototype, the isometric prototype, and the existing read-only Physics terrain export.


## Browser inhabited-Genesis increment

The first-person district page now supports an opt-in `?genesis=1` presentation mode. It starts in the same selected district world with the authored building and street meshes progressively revealed around the visitor; the player can continue to walk and look while the reveal advances. The stage sequence and scrubber are driven by a 60-second presentation clock, with pause, resume, replay, and manual scrubbing. The normal `street.html` entry still opens the fully manifested district. The reveal is a staged view of the same synthetic district snapshot—not a sequence of authoritative City revisions, historical epochs, construction simulation, or Physics world steps. The current browser collision guard remains a temporary synthetic-fixture constraint.


## Civilization-scale regional time-lapse

The City front door now compresses the proposed founding history into an 18-second cinematic. The ship lands before permanent settlement appears; the first colony grows around the landing basin; subsequent eras add distinct polycentric centers, industrial/workshop regions, civic and knowledge centers, waterfront development, arcologies, regional transit/freight corridors and protected greenbelts. The camera pullback is essential to the reveal: the visitor sees the settlement become a region-wide civilization rather than watching one fixed skyline become taller.

The visual generator now reads its twelve center profiles, regional extents, founding point, 18-second presentation duration, 300-year display span and 520-forms-per-center budget from `assets/data/regional-plan.v1.json`, validated by `schemas/regional-plan.schema.json`. It deterministically derives 6,240 presentation forms from that versioned snapshot. These remain authored presentation massing, not City building records or an authoritative growth simulation. The number is a count of generated presentation forms, not an authoritative City building count. The regional plan remains schematic and non-georeferenced. The “300 YEARS LATER” end card is a cinematic time-compression marker only; the authoritative world clock, if/when implemented, remains separately owned by the simulation host and domain systems. StoryBuilder must review and author any dated fictional events before they are treated as canon.
