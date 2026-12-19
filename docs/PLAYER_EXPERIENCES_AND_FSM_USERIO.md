# Player Experiences and FSM_UserIO

## A city with many lives

Singularity City must offer many meaningful ways to inhabit the same world. Crime may exist as one authored domain and story source, but it must never define the game's only loop or the city's identity.

The platform should support science-fiction flagship content while remaining capable of contemporary, historical, alternate-history and other speculative settings. Experience content is selected by world definition, access policy, installed domain capabilities and authored scenario—not by hard-coded assumptions in the City core.

## Experience pathways

These are product and simulation targets, not claims that every mode is already playable.

| Pathway | Player fantasy and loop | City systems exercised |
|---|---|---|
| Taxi, shuttle and courier | Pick up passengers or cargo, read the city, route under pressure, manage reputation, vehicle condition and customer needs | Street graph, traffic, navigation, mobility demand, vehicle physics, economy, resident schedules |
| Transit operator | Drive, pilot or dispatch buses, trains, trams, shuttles, orbital lifts or inter-habitat services | Timetables, stops, passenger flows, accessibility, fleet and energy |
| Emergency response | Coordinate rescue, medical, fire, disaster and evacuation services | Incidents, routing, command authority, triage abstractions, infrastructure resilience |
| Builder and urban planner | Survey, design, permit, construct, maintain and retrofit districts | Parcels, zoning, materials, budgets, utilities, environmental impact, civic approval |
| Engineer and maintainer | Diagnose and repair transit, power, water, communications, buildings and machines | Asset graphs, telemetry, work orders, safety zones, inventories and service continuity |
| Resident and community life | Work, study, socialize, raise families, join institutions, attend events and navigate housing | Character identity, needs, relationships, schedules, housing, education and public spaces |
| Merchant and entrepreneur | Operate shops, markets, logistics, services, venues and supply chains | Economy, inventory, tenancy, demand, labor and transport |
| Explorer and researcher | Discover districts, investigate anomalies, document places and compare historical layers | Maps, sourcebooks, evidence provenance, environmental and spatial systems |
| Civic and political life | Participate in elections, public consultation, governance, justice and policy | Institutions, public will, authority, budgets, process and accountability |
| SURPS adventures | Run authored campaigns, mysteries, exploration, diplomacy, survival and science-fiction stories | Character/rulebook ontology, scenarios, encounters, locations and world events |
| Creative and sandbox play | Build, script, customize vehicles and places, stage events and author experiences | Workshop tools, manifests, permissions, simulation and publishing workflows |

### Taxi-rush homage

A high-energy passenger/courier mode is a deliberate target: fast pickups, expressive driving, memorable routes, time pressure, citywide discovery and a strong sense of personality. It should be an original Singularity City experience—not a copy of another game's characters, music, maps, branding or protected presentation.

The science-fiction version can use orbital terminals, vertical traffic, maglev corridors, aerial lanes, pressure-safe habitat links, autonomous fleets and radically different passenger needs. Other eras can substitute historically appropriate vehicles, street forms and service expectations without changing the underlying mobility contracts.

Scoring should reward more than speed: safe handling, passenger comfort, route knowledge, accessibility, reliability, discovery, cargo integrity and emergent city events can all matter. Optional challenge rules can create arcade intensity without making reckless behavior the only optimal strategy.

## FSM_UserIO: the interaction boundary

FSM_UserIO is the Workshop's platform-neutral semantic interaction package. It is not a keyboard/controller library or a GUI event system. The published `0.1.0-alpha.1` package exposes the `SemanticIntent(string Name, ulong? ProtocolId = null)` baseline. The current `development` source additionally defines `SemanticInteraction`, `InteractionContext`, `SemanticObservation`, `SemanticExpression`, `InteractionCapability`, `SemanticPayload` and non-authoritative feedback contracts; those expanded APIs are not available from the published alpha package until a separately authorized release. Neither surface owns device discovery, UI frameworks, authorization or execution.

Singularity City should consume that semantic boundary through a host adapter. The City domain must not depend directly on keyboard, mouse, gamepad, VR, WebXR, speech SDK, accessibility toolkit or browser event types.

The intended flow is:

Actor/form + granted capabilities → source adapter → semantic observation/intent → FSM_UserIO → City host policy → authorization/validation → domain command → FSM_API/domain execution → committed event → Renderer/Visualize/audio observers

An input gesture is not a domain command. A semantic intent is not permission. A permission is not a successful commit. The host resolves the actor, session, target identity, scope, expected revision and authorization before dispatching a domain command. Failed validation or persistence must not be reported as success.

### Source adapters

Potential adapters include:

- desktop keyboard, mouse and gamepad;
- console-style controller layouts;
- VR tracked hands, gaze, gesture and spatial controls;
- voice recognition and accessible switch/assistive input;
- AI agent proposals and NPC/system-originated interactions;
- remote operator and networked client messages;
- automated simulation agents.

These adapters translate their native events into application-owned semantic intent. They do not get to manufacture authority or bypass host policy.

### City semantic vocabulary

The first City host should define a small, versioned vocabulary around outcomes rather than devices. Examples include:

- city.place.inspect
- city.place.enter
- city.map.select
- city.route.plan
- city.vehicle.board
- city.vehicle.drive
- city.service.request
- city.construction.propose
- city.civic.vote
- city.experience.pause

These are proposed City-owned names, not additions to the FSM_UserIO package or a claim that the alpha package already defines an observation envelope. The host owns vocabulary, protocol identity mapping, context, validation and execution.

Do not create a giant universal action enum. Experience-specific vocabularies can compose from small shared concepts and declare their requirements.

### First integration gate

Before claiming FSM_UserIO integration, the repository must have:

1. a documented, pinned dependency decision based on the actual published package or a coordinated development reference;
2. a host-side adapter that consumes the real SemanticIntent contract without importing platform event types into City domain code;
3. tests proving source events from at least two distinct modalities map to the same semantic intent;
4. tests proving an intent without authority is rejected and cannot mutate City state;
5. tests proving invalid targets, stale revisions, duplicate requests and persistence failures do not report a successful commit;
6. an end-to-end playable interaction whose committed event updates the same stable City entity shown by map and world observers.

The current City browser preview does not yet meet this gate. Do not add a fake JavaScript clone of the C# package or claim that a static browser event handler is FSM_UserIO integration.

## SURPS sourcebooks and experiences

City sourcebooks should teach both the reusable systems of inhabited places and the distinctive history/canon of particular places. The existing catalogue already includes residents, mobility, buildings, governance, public safety, justice, elections, antagonists and urban underworld material. Expand the programme so the non-criminal life of a city is equally rich.

High-value additions and experience links include:

- passenger transport, taxi/shuttle work and logistics;
- public works, utilities, engineering and maintenance;
- education, research, health and community services;
- markets, hospitality, arts, entertainment and sport;
- housing, neighborhoods, migration and everyday resident life;
- emergency preparedness, disaster response and resilience;
- science-fiction megastructures, orbital habitats and interplanetary settlements;
- historical settlement forms, deep-time landscapes and changing urban eras.

SURPS owns shared ontology, core rules and book composition. City owns city-domain content and place-specific authored models. Books must distinguish sourced facts, attributed interpretations, authored reconstructions, scenarios and unknowns. A fictional future city is not a historical claim; a historical reconstruction is not a measured present-day city.

## Acceptance progression

- **Input boundary:** semantic intent reaches host policy independent of source device.
- **Play loop:** one non-criminal pathway (taxi/shuttle/courier) is playable end to end.
- **World loop:** passenger, route, vehicle and destination resolve to stable City identities.
- **Simulation loop:** traffic, passenger demand and service outcomes evolve and are inspectable.
- **Content loop:** the same world can host a SURPS adventure and a systems/education experience.
- **Era loop:** a second world definition changes time, mobility, built form and institutions without forking City core.
