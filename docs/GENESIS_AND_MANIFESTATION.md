# Genesis Arrival and Shared City Manifestations

## Visitor experience

The next target is an inhabited Genesis: the player remains inside one continuous 3D City manifestation while the world changes around them. The current canvas cinematic remains an authored presentation proof; the architecture, Physics ownership boundary, separate clocks, and acceptance evidence are specified in [Inhabited Genesis and Physics Handoff](INHABITED_GENESIS_AND_PHYSICS_HANDOFF.md).

The City front door begins with a silent, full-screen progression: untouched landscape, founding settlement, infrastructure, dense urban growth, and the present/future city. The sequence is a visual explanation of a place becoming a civilization. It should not introduce narration, marketing copy, controls or a menu before the world has had time to emerge. A discreet skip control is available for returning visitors and accessibility.

At the end, the visitor chooses a way to inhabit the same place:

- **First person:** WASD/arrow-key movement, mouse look, direct spatial inspection.
- **Isometric / city overview:** click-to-move, click-to-inspect, readable overview and destination selection.
- **Technology:** inspect the [Massive World Simulation Architecture](MASSIVE_WORLD_SIMULATION_ARCHITECTURE.md) and [Living City Simulation Roadmap](LIVING_CITY_SIMULATION_ROADMAP.md), including the boundary between implemented proofs and future simulation.

The first-person browser proof derives axis-aligned walk-blocking footprints from each connected building parcel and keeps the visitor outside those footprints while allowing sliding along their edges. This is a lightweight navigation constraint, not a full collision/physics system: terrain elevation, ramps, doors, dynamic obstacles and authoritative Physics collision remain outside this fixture. The initial browser proof uses the synthetic Civic Quarter as a shared fixture. Its five building records now exercise all five deterministic upper-floor profile families in the default first-person route. The opening provides both Skip and Replay controls; visitors who request reduced motion are taken directly to the final city. The two views are separate manifestations, not separate world models. They must resolve the same City entity IDs and coordinate frame. The isometric proof is a lightweight browser presentation, not a substitute for the full production observer/renderer pipeline.

## Engineering-driven urban growth

The opening sequence is not a collection of unrelated skyline illustrations. Its generated settlement must be explainable from explicit inputs and constraints:

1. Terrain, slope, water, flood exposure, soil/ecological constraints and resource access.
2. A founding site chosen against those constraints.
3. Population, food, water, shelter, sanitation and material supply needs.
4. Street and transit connectivity, parcel access and service capacity.
5. Building use, floor area, occupancy, construction capacity and utility demand.
6. Energy, water, waste, mobility and public-service networks.
7. Density and vertical growth only where land, access, structure, services and demand permit it.

Each generated entity should retain stable identity, purpose, dependencies, inputs, provenance and the rule or decision that produced it. A road is not placed solely because it looks attractive; it connects places and enables movement. A building is not a decorative mesh; it provides a declared function and consumes/depends on services. Density is a consequence of the model, not an artist's slider.

The current Genesis browser animation is a deterministic, authored visual proof of this progression. The latest presentation increment adds a colony-ship descent/landing overlay and eight timed chapter captions (Arrival, First Footprint, Colony, Town, City, Megacity, Gigacity, Singularity City) over a 42-second cinematic clock. Founding houses and industrial buildings remain deterministic authored overlays; the later procedural skyline remains an authored visual composition. Its cinematic pass layers the untouched landscape with a low-rise riverside founding settlement, a distinct industrial era of mills and warehouses with smoke and construction cranes, then a deep atmospheric skyline with more than one thousand deterministic tower forms, illuminated facades, landmark spires, a river corridor, a converging street grid, elevated transit, moving light traces and a restrained orbital accent. The frontier and industrial layers are deterministic presentation overlays that recede as the futuristic skyline takes over. The sequence remains a visual composition: tower placement and growth timing are authored procedural parameters, not outputs of a validated urban-growth solver. It is not yet a validated urban-growth simulator, a real population model, or a live connection to City domain simulation. The fixture must remain labelled synthetic until the authoritative generation and simulation systems actually drive it.

## Ownership and runtime

- **City** owns place identity, terrain/spatial references, settlement structure, districts, parcels, streets, buildings, civic relationships and world-specific scenario data.
- **Physics** owns physical terrain and physical simulation; City consumes validated outputs.
- **Economy and civic domains** own their authoritative state and constraints.
- **Renderer** selects observer-relative representation and computational detail.
- **Visualize** executes presentation work through its selected backend. The current CPU/SVG and browser WebGPU proofs are not a production city renderer.
- **FSM_API / FSM_COS** provide state and composition foundations; neither makes the City model itself authoritative.
- **WebApp** provides browser discovery, distribution and browser capabilities.
- **AnyApp** provides desktop execution, local services, persistence and delegated computation.
- **MyVR** provides VR device presentation, pose/input and immersive interaction.

One Experience identity and one City world revision may be manifested through browser, desktop and VR. Each manifestation owns its device-specific camera, input, audio/haptics and lifecycle, while domain events return through bounded host authorization. MyVR is not a separate City simulation, and the browser is not a reduced source of truth. Quest support depends on a real WebXR/OpenXR/native adapter and capability validation; this static Pages proof does not claim Quest deployment.

## Evidence ladder

- **Current:** synthetic district data, a 42-second deterministic Canvas2D time-lapse with a colony-ship landing and eight founding-era captions with dense illuminated city massing, browser WebGL first-person fixture with an opt-in 60-second inhabited staged-reveal mode, and isometric click-to-move fixture. The Genesis Canvas2D module uses procedural drawing; it is not an SVG module, but it is still 2D pseudo-isometric artwork—not a true 3D scene, depth-tested WebGPU manifestation, or Renderer → Visualize browser integration. The 3D migration is tracked in [City issue #14](https://github.com/TrentBest/TheSingularityWorkshop.SingularityCity/issues/14), coordinated with Visualize #61–#63 and Renderer #29. Skip and Replay are available; reduced-motion visitors receive the final city immediately. The generated StoryBuilder destination declaration records the exact source revision, narrative beats, ownership boundaries, proof classifications, controls, accessibility and handoffs in each Pages artifact.
- **Next:** replace the illustrative Genesis growth with a deterministic City-owned settlement model whose output can be inspected and replayed; make both navigation modes consume the same world coordinates and stable identities.
- **Then:** connect authoritative time, resident/service demand, construction, utilities, mobility and ecological processes; stream observer-relative representations through Renderer and Visualize.
- **Later:** package the same Experience identity for WebApp, AnyApp and MyVR; validate desktop and Quest capability combinations and synchronized bounded interactions.

Never describe a browser canvas or a synthetic fixture as a live simulation, surveyed city, hardware-verified GPU renderer or Quest-ready application without corresponding evidence.


## Cinematic quality pass

The Genesis sequence remains a deterministic, silent, authored visual time-lapse rather than a live urban-growth simulation. The current 42-second presentation has eight timed founding-era captions and a separately rendered colony-ship landing sequence. The landing layer now uses its own correctly scoped canvas context (the previous `ctx`/`context` mismatch stopped the animation before the first frame), visibly descends to a marked pad, shows touchdown/contact rings and a planted landing gear, holds on the ground through the arrival beat, and only then departs. Founding habitats and industrial buildings keep their foundation and lower-floor window coordinates fixed; successive upper modules are added above the existing roofline, rather than stretching the whole building up from ground level. Their faceted shells, luminous glazing, structural ribs and roof beacons give the settlement a more deliberate science-fiction vocabulary. These are authored presentation elements, while captions, spatial-change descriptions and settlement-era timing remain sourced from the same versioned regional snapshot as the place register; they are not outputs of a validated settlement solver or StoryBuilder-authored historical record. The procedural skyline remains the fallback if the image cannot load. Its towers now establish a stable podium and add upper floors above the existing roofline; floor/window coordinates below the active construction deck remain fixed. Five deterministic architectural profiles introduce tapered crowns, stepped arcologies, cantilevered upper volumes, split landmarks and ring-like sky-garden structures, with luminous structural ribs. The chapter caption is decorative and does not compete with the skip/replay or manifestation controls. The scene continues to respect reduced-motion preferences by presenting the final frame immediately; visitors can still replay or skip the sequence. These are presentation refinements, not new claims about surveyed geography, procedural city simulation, or Renderer-owned production rendering.


The home-page first-person destination now opens `street.html?genesis=1`, making the inhabited mode discoverable from the main Genesis arrival choice. The ordinary `street.html` route remains the fully manifested spatial proof for direct district inspection.


## Regional master-plan concept

The first civilization-scale design proposal is documented in [Singularity City — Regional Master Plan and Civilization History](SINGULARITY_CITY_REGIONAL_MASTER_PLAN.md), with a large schematic overview at [Regional Master Plan](../regional-plan.html). Its authored scale vocabulary is City → Megacity → Gigacity → Singularity City. The eight cinematic beats are designed to introduce that chronology, but the current browser sequence still does not load authoritative historical City snapshots. The regional concept map is not georeferenced and is not aligned to the existing 900 × 590 local blueprint. Its eight illustrative growth stages carry ordered presentation progress and caption/spatial-change text consumed by Genesis, but do not assert elapsed world time or historical canon. StoryBuilder review is requested through [StoryBuilder issue #19](https://github.com/TrentBest/StoryBuilder/issues/19); fictional canon remains unaccepted until that review.


## Inhabited first-person Genesis implementation

The first-person `street.html?genesis=1` path now builds its arrival sequence inside the WebGL world as well as in the separate canvas presentation. The scene contains a marked founding pad and a stylized landing craft that descends, settles on its landing gear, remains parked through the founding interval, and then lifts away. This is a deterministic presentation animation; it is not a Physics-owned flight, landing, or contact simulation.

District buildings now establish a two-floor podium and then add individual upper-floor modules above the current roofline as Genesis progresses. Window rows are generated at each floor's fixed elevation, so adding later floors does not stretch or relocate the lower façade. Construction progress is distributed across the authored buildings, and the existing parcel-derived collision footprints continue to use the stable building bounds. The current WebGL proof uses deterministic box-mesh modules for the craft and buildings, with five repeatable upper-floor profiles (tapered, stepped, cantilevered, split-spire, and sky-garden); it is a functional first-person spatial proof, not yet the final high-detail Renderer/Visualize architecture, a structural solver, or a validated construction process. The deterministic Genesis clock and its synthetic-authored provenance remain explicit.


The focused `tests/inhabited-genesis-growth.test.mjs` contract checks the 3D landing craft/pad, fixed footing, modular roof-up floor stack, stable lower-floor window elevations and five deterministic profile branches. The Pages build runs `node --check` on `street-explorer.mjs` and executes this focused test before packaging the artifact.


## Flying taxi arrival and destination selection

The first-person visitor route now includes a deterministic flying-taxi presentation in the WebGL district scene. The taxi is staged ahead of the arrival point with a visibly opened passenger door; the explicit **Board Flying Taxi** interaction opens a cabin/dashboard overlay while retaining the live district view behind its passenger-window frame. The rear-seat navigation display starts with the City blueprint and lets the visitor drill through district, generated neighborhood grouping, parcel/block, and an authored building destination. Only districts with connected synthetic district models can be entered; blueprint-only districts are visibly unavailable rather than silently inventing a destination.

The district polygons, neighborhood targets, parcel targets and building targets are also keyboard-operable: Enter and Space activate them, and each target exposes an accessible name. The map's hierarchy and current selection remain available through the visible breadcrumb controls. Selecting a building starts a short animated route trace on the dashboard. At route completion the first-person camera is repositioned beside that building's parcel, the cabin offers **Open Door / Step Out**, and the visitor can continue walking or hail another taxi. The destination hierarchy uses existing City blueprint, district catalog, parcel and building identities; the neighborhood grouping is a presentation-level grouping of available building records, not an authoritative neighborhood model.

Evidence boundary: taxi geometry, door affordance, cabin frame, dashboard map and route marker are browser presentation proofs. The route animation is not yet a Physics-owned flight path; it does not yet move a 3D vehicle through streamed city geometry, render a distinct physically modeled cabin/interior, or invoke the production Renderer/Visualize focus pipeline. The two currently connected district models are selectable; the remaining blueprint districts are not yet connected. Taxi fleets, hailing dispatch, fares, vehicle persistence and public-transit service remain future integrations. The current Pages experience remains local synthetic state, not a persistent transport service.


## Civilization-scale Genesis cinematic — current implementation

The former single-horizon skyline treatment has been replaced by a regional aerial reveal. The 42-second cinematic begins with the colony ship approaching and landing at the founding site. It holds at the pad through the first-footprint beat, then departs as the colony develops. The camera continuously pulls back from the founding center until the final frame exposes the entire authored regional composition.

The 42-second regional composition contains twelve distinct growth centers (founding, workshop, civic, research, waterfront, north, west, east, south, arcology, greenbelt and orbital gateway) and 6,240 deterministic building forms distributed across those centers. The center profiles, regional extents, founding point, 42-second presentation duration, 300-year display span and 520-form-per-center budget are now loaded from `assets/data/regional-plan.v1.json` and constrained by `schemas/regional-plan.schema.json`; the generated forms remain authored presentation massing, not authoritative City building records. It draws a persistent river basin, protected green corridors, local street grids and inter-center rapid-transit/freight spines. The composition now adds two conceptual space-elevator/orbital-transfer towers in the reserved gateway area and animated inhabitant/wildlife traces across the urban centers and protected corridors. These are cinematic engineering concepts and authored movement marks, not approved infrastructure or authoritative resident/animal records. The final reveal is intentionally polycentric: multiple skylines and connected urban fabrics occupy the region, with ecological space still legible between them. The landing craft is a separate, synchronized visual layer; it no longer paints a second set of unrelated houses/factories over the city renderer.

The final-frame label “300 YEARS LATER” is a cinematic design marker to communicate centuries compressed into seconds. It is not a dated historical event, authoritative City world-time value, or StoryBuilder-approved canon. The eight chapter order and caption/spatial-change text remain City-authored illustrative proposals in `assets/data/regional-plan.v1.json`. StoryBuilder review is still required before treating fictional chronology as canon.

All twelve centers and their 6,240 forms are deterministic authored presentation geometry. They are not 6,240 authoritative City buildings, surveyed parcels, a validated urban-growth simulation, a population model, or a measured comparison against Unity's Megacity sample. The visual ambition is to exceed Unity's Megacity sample in apparent regional footprint, polycentric urban breadth and diversity of visible city systems. This is a design target, not a measured claim: a factual comparison still requires a defined Unity sample revision, matching camera/scene budgets, asset counts, frame-time measurements and hardware. The cinematic clock is 42 seconds and remains independent of authoritative world time and render/input time. Skip, Replay and reduced-motion behavior remain part of the front door.
