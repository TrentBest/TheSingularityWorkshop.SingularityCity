# Massive World Simulation Architecture

## Mission

Singularity City is a technology demonstrator and runtime for inhabited worlds at a scale and fidelity beyond a conventional game-city showcase. The ambition is not simply a larger skyline or a denser crowd. It is a persistent, causally connected world whose geography, structures, inhabitants, transport, ecology, economy, infrastructure, institutions and experiences can evolve together.

The first flagship setting may be science fiction, but the platform must represent **any defensible world scale, geographic form, culture, technology level or historical period**. A single city is one authored world configuration, not a hard-coded limit.

This is an architectural target, not a claim that the current browser preview already implements a massive persistent simulation.

## Design laws

1. **One world, many scales.** A world may range from a room or settlement to a planetary urban network. Scale is data and runtime configuration, not a separate engine.
2. **One identity, many representations.** The same parcel, street, building, resident, vehicle or institution retains stable identity across maps, first-person scenes, aerial views, books and simulation levels.
3. **Simulation is not rendering.** Authoritative domain state must remain meaningful when no camera is watching. Rendering is a projection of state, never its owner.
4. **Fidelity follows relevance.** Spend computation where observers, interactions, causal dependencies and active events require it. Reduce distant simulation to validated aggregates without silently changing identity or history.
5. **GPU is a first-class execution target.** Large regular workloads should be designed for GPU execution, with CPU/reference paths for validation, unsupported devices, orchestration and workloads where transfer cost dominates.
6. **Domain ownership is explicit.** City does not reimplement Physics, Renderer, Visualize, FSM or Economy. It composes their contracts.
7. **Evidence before claims.** Every dataset and output declares whether it is measured, sourced, authored, synthetic, reconstructed or simulated.

## World scale and partitioning

The world model must not assume one fixed map extent, one tile size, one coordinate origin or one projection.

Use nested, independently addressable spatial partitions:

- **World / region:** planetary, orbital, continental or interplanetary context.
- **Metro / settlement network:** cities, towns, villages, habitats and connected hinterlands.
- **City / district:** civic geography, land use, institutions, networks and services.
- **Neighborhood / block / parcel:** local density, ownership, access and development.
- **Structure / floor / room:** building shells, interior topology, occupancy and interaction.
- **Object / agent / component:** vehicles, equipment, residents, robots and physical objects.

A partition is not a simulation boundary by default. Cross-boundary relationships—roads, rail, utilities, watersheds, supply chains, migration and communication—must remain explicit and traversable.

Each partition should declare stable identity, spatial frame, bounds, resolution, source revision, ownership and streaming dependencies. Coordinate transforms must be explicit and versioned. Do not bake Tacoma, Greenhollow, Earth or a particular projection into the generic world model.

## Temporal scale and eras

Time is a first-class world dimension. Support:

- real-time operation for moment-to-moment play;
- accelerated and paused simulation for planning and observation;
- daily, seasonal and annual cycles;
- historical snapshots and bounded historical reconstructions;
- authored alternate-history and future scenarios;
- long-running world evolution across generations.

A world definition should declare its calendar, epoch, time zone policy where applicable, simulation tick policy, time scale, historical interval and provenance. Calendar labels are not interchangeable with elapsed simulation time. Historical facts, reconstructed states and fictional scenarios must remain distinct.

Changing the era is not a cosmetic skin. It can change street networks, building materials, mobility, energy, communications, institutions, laws, population, language, ecology and available technologies. A cross-era comparison should map stable identities only where continuity is justified; otherwise use explicit successor/predecessor relationships.

## Simulation fidelity and scheduling

Use multiple fidelity bands, with domain-owned rules for what can be safely aggregated:

| Band | Typical scope | Expected work |
|---|---|---|
| Interactive | Current player/observer and immediate interactions | Full input, collision, animation, local AI, physics and authoritative interaction |
| Local | Nearby streets, buildings and active services | Agent schedules, traffic interactions, sound sources, local economy and event propagation |
| District | District-scale networks and populations | Transit headways, service coverage, demand, incidents, utility loads and civic processes |
| Regional | Connected settlements and supply networks | Aggregate mobility, migration, freight, resource and environmental flows |
| World | Distant regions and long time spans | Coarse population/economic/ecological evolution and event-driven updates |

Fidelity changes must be deterministic or explainably bounded. A crowd represented by an aggregate still has a declared population, composition, location range, activity model and provenance. When an observer approaches, the aggregate can be refined into individual agents using stable or reproducibly generated identities. Refinement must reconcile with the aggregate instead of creating duplicate people or losing state.

Use event-driven updates for dormant systems and fixed/variable-rate scheduling only where the owning domain requires it. Define budgets per subsystem and measure queue depth, simulation lag, memory, CPU/GPU time, transfer volume and visible quality. Never equate entity count with simulation quality.

## GPU and compute architecture

The intended execution path is:

Authoritative domain data → work selection → compact GPU inputs → compute/render execution → validated results → domain/observer projection

Candidate GPU workloads include:

- large-scale visibility, instance preparation, culling and level-of-detail selection;
- terrain, voxel and volumetric field processing;
- crowd and traffic broad-phase calculations;
- particle, weather, water and environmental field updates;
- spatial queries and neighborhood aggregation;
- procedural geometry and material preparation;
- large batched observer representations.

The GPU is not automatically the owner of truth. Host/domain policy defines the operation, inputs, bounds, revision and acceptance criteria. GPU results that affect authoritative state must pass the owning domain's validation and commit path. Presentation-only results may remain disposable derived data.

Avoid premature GPU readback. Keep data resident and compose GPU stages where possible; transfer compact results only at deliberate boundaries. Measure transfer and synchronization costs as part of the workload. Keep a CPU reference implementation for correctness tests and a fallback when GPU support is absent. Do not advertise WebGPU browser execution as server-side GPU simulation: Pages only serves the client code.

## Technology ownership and composition

| Technology | City integration responsibility |
|---|---|
| FSM_API | State-machine execution and deterministic transition machinery where a domain needs it |
| FSM_UserIO | Semantic interaction boundary for player, AI, accessibility, remote and software actors |
| FSM_COS | Compute/runtime composition where its published contract applies |
| Physics | Physical laws, terrain, volumetrics, collision/physical evolution and authoritative physical outputs |
| Renderer | Observer representation policy, relevance and representation decisions |
| Visualize | Visual manifestation, GPU backends and rendering experiments |
| Economy | Authoritative economic ledgers, valuation, exchange and transactions |
| SURPS | Shared roleplaying ontology, rules, character and book composition |
| City | Spatial/civic identity, settlement structure, relationships, experiences and City-owned simulation |

City should consume published dependency contracts and coordinate with their development branches during active integration. Do not vendor or fork their implementations into this repository.

## Streaming, persistence and authority

Large worlds require partition-aware streaming, but streaming is not persistence. The authoritative host owns commits, authorization, concurrency, recovery and replication. Clients may cache and propose; they do not become authoritative by writing local state.

Persist stable IDs, revisions, events, source provenance and domain-owned state. Derived meshes, tiles, indexes and observer caches must be rebuildable. Cross-partition operations need explicit transaction/orchestration semantics. Missing data, stale revisions, failed writes and missing authorization fail closed.

## Validation gates before scale claims

A benchmark or demo must state:

- world dimensions and spatial resolution;
- entity/agent counts and what each entity actually simulates;
- active versus aggregated populations;
- simulation tick and wall-clock duration;
- hardware, GPU backend, driver and browser/runtime;
- CPU/GPU timing method and whether timings are measured or estimated;
- memory, transfer and synchronization costs;
- determinism and reproducibility limits;
- fidelity reduction and fallback behavior.

A giant static scene is not a massive simulation. A large number of decorative agents is not a living population. A GPU draw call is not proof that domain simulation is GPU-accelerated.

## Delivery sequence

1. **Contracts:** spatial frames, stable identities, domain ownership, world/time metadata and provenance.
2. **Playable district:** one district with map/world identity, walkable streets, authored interiors, player presence and FSM_UserIO-mediated interactions.
3. **Living local simulation:** residents, vehicles, services, sound, incidents and economy with inspectable event history.
4. **GPU vertical slice:** one real City workload measured on GPU, CPU reference parity and bounded fallback.
5. **Streaming settlement:** multiple districts with partition handoff, persistent state and aggregate-to-agent refinement.
6. **Regional world:** connected settlements, long-distance mobility, supply networks and regional ecology.
7. **Era and scenario authoring:** historical, contemporary, alternate and speculative world definitions using the same schema family.
8. **Scale campaign:** reproducible benchmarks and progressive increases in world size, population, simulation complexity and fidelity.

The target is a world that remains coherent from a room to a planet and from a single moment to centuries—not merely a city that looks large from one camera.
