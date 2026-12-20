# Cinematic planetary arrival and living settlement

**Status:** first deterministic WebGPU planetary-arrival slice implemented; deeper domain integrations remain open  
**Source branch:** `development`  
**Rendering direction:** Workshop Renderer + Visualize; no SVG/Canvas2D/Three.js scene path

## Experience intent

Singularity City becomes a continuous planetary world that a visitor can observe from space, follow during atmospheric entry, enter through the ship interior, and revisit as a settlement grows. It should feel like a place with persistent history and activity, not a sequence of unrelated illustrations.

The visitor sees:

1. A planet from orbit, with a stable horizon, atmosphere and landing region.
2. A spacecraft approaching from space and entering the atmosphere.
3. A visible re-entry/fireball effect, driven by vessel pose, speed/flight state and authored effect parameters. Until Physics supplies validated outcomes, the effect is explicitly an authored presentation approximation.
4. A descent and landing at a stable site.
5. An optional transition into the vessel interior, with camera/observer movement through supported spaces.
6. A time-lapse of the same settlement: landing infrastructure, scaffolding, construction equipment, habitats, roads and civic buildings appearing in stages.
7. Persistent traffic: later arrivals, departures, surface vehicles and other settlement activity.

## First running slice (City `development`)

The current `genesis-3d.html` page now composes a procedural spherical planet, translucent atmosphere shell, the existing 22-entity City settlement, a synthetic visitor-craft mesh and a deterministic re-entry plume through the pinned Visualize browser WebGPU backend. A 60-second simulation timeline can be played or scrubbed, and six named camera shots can change independently of simulation time. The City host increments its observer revision on each rendered shot/time update.

This is a presentation proof, not a completed planetary simulation. The craft mesh/trajectory and atmospheric effect are authored synthetic proxies; no flight dynamics, thermal state, collision, terrain conformity, or ship engineering properties are asserted. The existing settlement is shifted onto the synthetic planet's visible upper hemisphere but does not yet grow through construction stages. The close-up is still an exterior view, not a walkable ship interior. The scene is not yet driven by Renderer horizon decisions or a Ship Builder design projection.

The slice is covered by `tests/city-planetary-arrival.test.mjs` and the City Pages workflow now runs that test. Open the [planetary arrival WebGPU preview](https://trentbest.github.io/TheSingularityWorkshop.SingularityCity/genesis-3d.html).

## Non-negotiable continuity

Camera, simulation time, world state and rendering are separate state domains.

- Camera cuts and free-flight movement do not reset simulation time.
- Timeline scrubbing does not change entity identity or silently replace the source world.
- A camera shot is observer intent, not a new scene.
- Vessel landing changes the vessel's operational state/pose; it does not replace its design identity.
- Buildings progress through explicit construction states; scaffolding is a visible representation of a construction state, not a decorative random overlay.
- Every generated entity has a stable ID, source revision and provenance.
- Deterministic replay of the same source revision and simulation time produces the same world state.

## Ownership

| Concern | Owner |
|---|---|
| Planet/settlement world identity, authored event timeline, visitor journey, camera-shot choreography and controls | Singularity City |
| Vessel design, component identity, design revision and read-only presentation projection | Singularity Ship Builder |
| Authoritative physical outcomes, trajectories, forces, collision and environmental simulation | Physics |
| Observer-relative representation, Event Horizon classification, refresh/reuse and computational detail policy | Renderer |
| Geometry/material realization, animation presentation, resource residency and backend execution | Visualize |
| Narrative chronology and authored experience beats | StoryBuilder |

City must not invent ship engineering facts or implement a second Renderer policy. Visualize must not own City history or camera choreography. Renderer must not own camera UI, timeline state, pixels or GPU resources.

## Camera director

The initial camera rig should support named, deterministic shot definitions:

- `orbital-establishing` — planet, terminator, atmosphere and landing region.
- `approach-chase` — rear/quarter view tracking the vessel.
- `reentry-profile` — side view showing atmospheric entry and thermal trail.
- `cockpit-pilot` — pilot eye point with exterior view and separately composited cockpit/HUD.
- `landing-ground` — ground observer looking toward the landing site.
- `ship-interior` — walkable observer path only through authored/validated vessel spaces.
- `colony-overview` — elevated district/city view.
- `free-observer` — user-controlled orbit/fly/walk camera.

Every shot submission increments the host-owned observer revision. Camera cuts preserve the current world source revision and timeline time. Free observer controls should support mouse-look and WASD/arrow movement on desktop, with a mobile/VR-compatible control adapter later.

## Timeline and world state

Use explicit simulation time, not wall-clock time. The initial timeline can be a deterministic authored event stream:

| Phase | World events |
|---|---|
| Orbital arrival | Vessel enters the observer's world; planet/landing region already exist |
| Atmospheric entry | Vessel pose advances; presentation effects follow pose/flight-state inputs |
| Descent | Landing site and terrain detail are promoted for the approach |
| Landing | Vessel transitions to landed; landing pad/ground interaction state becomes active |
| First works | Survey markers, equipment and construction staging appear |
| Early settlement | Scaffolding, structural frames and first habitats advance through construction stages |
| Expansion | Roads, utilities, civic buildings and additional districts appear |
| Ongoing life | Vessels arrive/depart; surface traffic and settlement activity continue |

A first proof may use authored synthetic event data. Every synthetic record must say so. Physics and Ship Builder integrations replace only the relevant source domains when their contracts are available.

## First vertical slice

Keep the initial scope intentionally small:

- one planet and one landing district;
- one visitor vessel with stable identity and a Ship Builder-owned design projection;
- a deterministic arrival/landing trajectory;
- one explicit re-entry effect state;
- seven named cinematic shots plus free observer;
- a small set of timeline milestones that reveal scaffolding, construction equipment and completed buildings;
- one later ship arrival/departure;
- stable IDs and deterministic timeline replay.

The current 22-entity Genesis settlement remains the starting district. The first planet/atmosphere/craft meshes are procedural, but the settlement still uses shared-cube proxy geometry. Replace it progressively with source-backed/procedural terrain, vessel, landing site, scaffolding and building geometry.

## Evidence gates

1. **Scene correctness:** schema validation, stable IDs, source revision and coordinate-frame consistency.
2. **Timeline correctness:** deterministic state at fixed simulation times; camera changes do not alter timeline state; scrubbing does not mutate source identity.
3. **Camera correctness:** shot changes increment observer revision; free observer movement preserves world/time state.
4. **Visualize proof:** real WebGPU presentation of the actual City scene, with depth-tested planet/vessel/terrain/building geometry and a City-specific pixel/depth smoke test. Provider fixture proof is not City proof.
5. **Renderer integration:** consume the accepted observer/frame provenance and representation disposition. Do not duplicate Event Horizon policy in City.
6. **Ship Builder integration:** resolve vessel design ID/revision and geometry projection; fail closed on stale or missing design references.
7. **Physics integration:** only call trajectory, thermal or collision outcomes physical when backed by Physics-owned simulation evidence.
8. **Deployment:** Pages on `development`; report exact commit and CI evidence. No NuGet release or `master` mutation.

## Immediate cross-repository coordination

- City issue [#14](https://github.com/TrentBest/TheSingularityWorkshop.SingularityCity/issues/14) tracks the Renderer-driven Visualize 3D civilization.
- Visualize issue [#67](https://github.com/TrentBest/TheSingularityWorkshop.Visualize/issues/67) tracks a non-SVG Renderer-driven 3D Experience scene.
- Renderer issue [#29](https://github.com/TrentBest/TheSingularityWorkshop.Renderer/issues/29) tracks observer-to-presentation handoff provenance.
- Singularity Ship Builder issue [#6](https://github.com/TrentBest/SingularityShipBuilder/issues/6) requests a revisioned visitor-vessel projection for City.

No package publication, release, or `master` changes are part of this work.
