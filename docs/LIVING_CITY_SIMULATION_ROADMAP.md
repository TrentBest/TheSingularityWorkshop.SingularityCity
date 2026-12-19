# The Living City — Digiten Simulation and Playable World Roadmap

## Product vision

Singularity City is one persistent civilization with many ways to live in it. It is not a skyline scene populated by disposable crowd meshes, nor a set of disconnected minigames. Digitens, businesses, public institutions, vehicles, wildlife, infrastructure and places participate in a shared world whose state can be inspected and whose history can be explained.

The science-fiction setting should feel like a vast, technologically unfamiliar metropolis: dense vertical neighborhoods, layered transit, orbital and aerial connections, corporate districts, public commons, wild corridors, hidden infrastructure and places with distinct histories. The world should be substantially larger than any one playable district. Scale must come from partitioning, streaming and simulation fidelity—not from pretending one browser page simulates an entire planet at full detail.

This is a product and architecture target. The current Pages preview remains a static client experience with synthetic district fixtures and limited local movement. It does not yet contain persistent autonomous Digitens, a live economy, multiplayer, production police/taxi careers, or a validated civilization-scale simulation.

## The core rule: Digitens are the city

A Digiten is a persistent character, not a crowd instance. A resident identity survives changes in job, home, district, player control, representation detail and host device.

A Digiten's minimum useful state should eventually include:

- stable identity and provenance;
- home, household, workplace, affiliations and current location;
- needs, goals, capabilities, skills and constraints;
- schedule, current activity, intended destination and route;
- relationships, reputation, commitments and memories with declared retention policy;
- inventory, income, expenses, assets and economic account references;
- civic roles, permissions and institutional assignments where applicable;
- current simulation fidelity, last authoritative update and source world revision.

City owns residency, spatial relationships, schedules as City-level behavior, civic role references and the resident-to-place graph. SURPS owns shared character ontology, character creation and rules vocabulary. Economy owns authoritative economic ledger and transaction semantics. Physics owns physical outcomes. Specialist service repositories own their internal operational simulations. Renderer and Visualize own observer-relative presentation, not character identity or behavior.

A crowd renderer may instance thousands of visible bodies, but each visible resident must resolve to a stable identity or to an explicitly declared aggregate population. Never generate decorative people and imply they are living agents.

## A civilization-scale simulation architecture

### 1. Persistent world and event history

The authoritative host stores versioned world partitions and domain-owned state. Important changes are recorded as events with actor/system, cause, logical time, affected entity IDs, expected source revision, result revision and provenance.

The browser Pages deployment is a client and showcase, not the authority. It can inspect a pinned snapshot, run bounded presentation-only interactions, or connect to a separately authorized host when one exists. Offline browser state must never be represented as durable shared city state.

### 2. Nested spatial partitions

Use stable, independently addressable partitions:

World → region → metropolitan area → city → district → neighborhood → block → parcel → structure → floor → room → object/agent.

Partitions stream according to observer location, interaction, active events and dependency. Roads, transit, utilities, watersheds, commerce and social relationships can cross partition boundaries. A partition boundary must not sever identity or causality.

### 3. Fidelity tiers and aggregate refinement

- **Interactive:** full movement, collision, local agent behavior and transactional interactions.
- **Near field:** detailed schedules, traffic, conversations, shops and service activity.
- **District:** aggregate demand, transit headways, utility loads, public events and institutional processes.
- **Regional:** migration, freight, supply, population and ecological flows.
- **Distant:** event-driven coarse evolution and bounded aggregate updates.

A distant population aggregate has explicit count, composition, location range, activity assumptions and provenance. When an observer approaches, it can refine into individual Digitens using reproducible identities and reconciled state. Refinement must not duplicate residents, erase their balances or invent unexplained life histories.

Renderer's relevance/focus policy should guide what is represented in detail. It must not decide which Digitens exist or change authoritative simulation state. Visualize executes the chosen visual work; it is not the population simulator.

### 4. Time and causality

Keep authoritative world time, cinematic presentation time and render/input time separate. A 60 FPS renderer must not cause 60 economic days or 60 resident schedule steps. A time-lapse can accelerate a presentation of committed world snapshots without silently changing the authoritative history.

Daily schedules, shifts, transit timetables, market hours, weather, seasons and long-term development use declared calendars and simulation-step policies. Deterministic replay should reproduce the same event sequence from the same pinned inputs where the domain promises determinism.

## Digitens living and working

The first real vertical slice should be intentionally small and observable:

1. Create a small synthetic resident population with stable SURPS-compatible identities.
2. Assign households, homes, workplaces, occupations and service relationships.
3. Give each resident a deterministic daily schedule with meaningful activities and destinations.
4. Move residents along City-owned route identities; submit movement to the supported host/Physics contract rather than inventing collision outcomes in City JavaScript.
5. Record arrivals, work starts, purchases, service use and schedule changes as inspectable events.
6. Expose each resident's identity, current activity, destination, employer and provenance through an in-world inspection surface.
7. Test deterministic replay, identity stability, schedule conflicts, inaccessible destinations and partition handoff.

Start with a handful of residents and complete the causal loop. Then scale using measured budgets and fidelity tiers. Do not start by drawing ten thousand anonymous pedestrians.

## The economy should be caused by city life

Digitens create economic demand because they need food, housing, transport, services, entertainment, education, healthcare and goods. Employers pay wages; businesses buy inputs, employ workers, produce goods, set offers and sell inventory; households spend within budgets; public institutions procure services and maintain infrastructure.

City owns where actors, shops, workplaces, routes and services exist. Economy owns accounts, currencies, journal entries, balances, offers and transaction rules. Production and inventory capabilities must be explicit rather than hidden in a decorative shop screen.

The first transaction loop should be testable end to end:

Resident earns wages → receives income through an Economy ledger operation → visits a City shop → chooses an available offer → pays through an idempotent transaction → inventory and business receipts update → the resident's needs/activity and the business's records reflect the committed result.

A stock exchange is a later economic institution, not a live ticker graphic. City can host the exchange building, trading floor, company headquarters, public displays and visitor experiences. Economy must own the actual instrument definitions, order/transaction rules, valuation snapshots, market sessions and audit trail.

The exchange can report valuations for fictional companies headquartered in Singularity City using explicitly simulated company fundamentals and market events. Those values must be labelled simulated and must never be confused with real-world securities, brokerage quotes or investment advice. If real external market data is ever displayed, its source, timestamp, licensing and separation from the fictional City economy must be explicit.

## Vehicles, transport and playable work

Vehicles are first-class entities with stable identities, ownership/fleet relationships, capability profiles, condition, energy/fuel state, passengers/cargo and Physics-owned movement.

The initial transport vertical slice should connect a passenger, a pickup place, a destination, a route, a vehicle, a fare/contract and a completed service record. Later it can grow into a citywide fleet, traffic system, autonomous services, aerial lanes, maglev, freight and orbital terminals.

### Taxi / courier arcade pathway

An original high-energy taxi and courier experience can celebrate fast pickups, expressive driving, time pressure, city knowledge, vertical routes, unusual passengers and memorable destinations. Reward skilled handling, safe arrival, passenger comfort, accessibility, reliability, discovery and service quality—not reckless driving alone. It should be an homage in spirit, not a reproduction of another game's maps, characters, music, missions or protected expression.

### Public safety / police pathway

A police or public-safety career can share the same world, residents, vehicles, schedules, evidence and event history. It should model jurisdiction, dispatch, incident response, evidence provenance, due process, oversight, accountability, public trust and restitution. It must not reduce the city to crime or treat every allegation as proof. The existing Law Enforcement, Justice, Governance and Urban Underworld sourcebooks provide domain boundaries and narrative material.

### Other playable lives

Residents, builders, engineers, merchants, transit operators, emergency responders, researchers, civic participants and explorers should all inhabit the same city. Their experiences differ by granted capabilities and active role, not by loading disconnected duplicate worlds.

## Ecology: wildlife belongs to the same world

Birds, rabbits, pollinators and other wildlife should be represented as ecological agents or populations, not random decorative particles. Their presence depends on habitat, food, water, nesting/cover, noise, season, migration and human disturbance.

Singularity Bunnies should be able to enter City as a connected population with explicit provenance and behavior boundaries. Their presence can be delightful, disruptive or consequential: feeding, burrowing, reproduction, habitat pressure, interactions with gardens and infrastructure, public response and humane management. City owns where habitats and encounters occur; the originating wildlife simulation owns its source behavior where that integration contract exists. Do not claim the bunnies are integrated merely because a rabbit mesh appears.

Birds can provide early ambient life, but even ambient flocks should have bounded, deterministic or reproducible movement and habitat anchors. Renderer can reduce distant flocks to aggregates while preserving the underlying population state.

## Renderer and Visualize: make the scale visible

The renderer is central to making this possible. City supplies stable entities, spatial partitions, world revisions, relevance inputs and presentation metadata. Renderer decides what representation and detail are appropriate for an observer. Visualize performs the selected visual execution through its supported backends.

The target presentation ladder:

- horizon-scale skyline, atmospheric depth and distant district silhouettes;
- regional networks and landmark relationships;
- district streets, blocks, public spaces, transit and utility corridors;
- local buildings, facades, entrances, vehicles and active residents;
- near-field Digitens, faces/gestures, conversations, shop interactions and object detail;
- inspectable diegetic interfaces: kiosks, vehicle dashboards, public displays, dispatch consoles, shop terminals and the City stock exchange board.

A screen inside the world is a real interaction surface with a declared owner, data source, refresh policy and authorization boundary—not a flat texture pretending to be live data.

GPU work must be measured on a declared device/backend. Pages can demonstrate client-side WebGPU presentation but cannot claim to run server-side city simulation merely because the browser has a GPU.

## The Genesis-to-world experience

The opening should first let the landscape and city history speak. Once the time-lapse reaches the present/future city, offer three clear choices:

1. **Enter the city:** begin in first person and move through the inhabited world.
2. **See the city:** use an overview/map/isometric manifestation to choose districts and destinations.
3. **Explore the technology:** inspect the architecture, simulation contracts, domain ownership and measured evidence that power the experience.

The cinematic is a presentation clock. Entering the city should transition to a world snapshot with explicit revision and provenance. The technology path should be a curated tour, not an unfiltered source dump. Each destination must say what is implemented, what is illustrative, what is simulated and what remains a target.

## Delivery gates

| Gate | Demonstrable result | Evidence required |
|---|---|---|
| 0. World contract | Versioned world partitions, stable identities, event/time/provenance rules | Schemas, relationship validation, replay tests |
| 1. Inhabited block | Small population with homes, jobs, schedules, movement and inspection | Deterministic agent tests and first-person observation |
| 2. Economic loop | Wages, shop offers, purchases and inventory/ledger reconciliation | Economy receipts, idempotency and conservation tests |
| 3. Living transport | Passenger pickup/drop-off with vehicle and route state | Physics-owned movement evidence, service receipts |
| 4. Ecology | Habitat-linked birds/rabbits with population and impact rules | Source ownership, population bounds and ecological tests |
| 5. Public safety | Dispatch, response, evidence, due process and oversight | Explicit legal/civic workflow tests |
| 6. Exchange | Fictional City companies, valuation snapshots and audited market events | Economy-owned valuation/transaction records; clearly simulated labels |
| 7. Massive world | Multiple streamed districts with aggregate-to-agent refinement | Reproducible scale benchmarks, memory/CPU/GPU measurements |
| 8. Multi-role city | Taxi, police, resident, merchant, builder and explorer roles | Shared world identities and role authorization tests |

## Current evidence boundary

The repository already contains architecture documents for massive-world simulation, City identity, Economy, player experiences/FSM_UserIO, vehicles, public safety, justice and the underworld. It also contains synthetic connected district fixtures and a browser first-person proof. Those are foundations, not proof that the delivery gates above are complete.

The next implementation should build one small living block end to end before multiplying districts or claiming city-scale autonomy. This is how Singularity City becomes massive without becoming hollow.


## Transport interaction proof: Genesis flying taxi

A browser transport interaction proof is now present in the first-person route. It stages a stylized taxi and open passenger-door affordance, boards on explicit interaction, presents a rear-seat dashboard, drills the City blueprint through connected district → generated neighborhood grouping → parcel/block → building destination, animates a route trace, and places the first-person visitor beside the selected destination on arrival. The visitor can step out and continue on foot or hail another taxi. The map is sourced from the existing City blueprint, district catalog and connected district model records; unsupported blueprint-only districts are not presented as connected destinations.

This is deliberately a presentation vertical slice, not completion of delivery gate 3. The current route marker animation is not Physics-owned vehicle motion, the cabin is a diegetic overlay rather than a distinct fully modeled interior, and the static Pages client has no persistent dispatch/fleet/fare service. Only two districts currently have connected synthetic models. The next transport increment is to define a versioned City↔Physics vehicle/route contract, then make the taxi itself travel through the same streamed world while Renderer selects observer-relative exterior, window and destination detail. Public transit needs its own route/stop/vehicle state and transfer UX rather than a decorative button.
