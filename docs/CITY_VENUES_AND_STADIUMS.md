# City Venues and Stadiums

## Purpose

A venue is a City place with a spatially meaningful visitor journey. It is not merely a sports page or a match menu. City owns where the venue is, how visitors approach and move through it, which spaces are public or restricted, and the identities of entrances, circulation paths, sections, seats and field-side boundaries.

A venue can host independently owned Experiences. City must not absorb their simulation.

## First proposed destination: Singularity Stadium

[Singularity Stadium](../data/venues/singularity-stadium.proposal.json) is now an authored **synthetic spatial study** in the Transit Nexus area of the City blueprint. The design anchor remains (460, 365) in frame singularity-city-blueprint-local-v1. A venue-local metre frame defines a 105 × 68 m pitch, a perimeter site envelope, four entrances, two approach routes, a continuous concourse, four seating sections, and a west-grandstand visitor viewpoint. The venue-local to City-map transform is explicitly synthetic (0.3 map units per metre); it is not geospatial or surveyed.

The detailed geometry is in [singularity-stadium.spatial-study.v1.json](../data/venues/singularity-stadium.spatial-study.v1.json), with its contract in [stadium-spatial-study.schema.json](../schemas/stadium-spatial-study.schema.json). It is a spatial design fixture, not a constructed or navigable stadium, and it makes no seat-count or venue-capacity claim.

## Authority boundaries

| Concern | Owner |
|---|---|
| City place identity, district/parcel placement, venue envelope, entrances, circulation, seating, sightlines, visitor access | Singularity City |
| Stadium history, fictional events, canon and campaign context | StoryBuilder |
| Teams, lineups, formations, tactics, rules, clock, score and persistent match lifecycle | Match consumer |
| Ball/player contact, collision, friction, bounce and physical outcomes | Physics |
| Actor and behaviour lifecycle/state transitions | FSM_API |
| Rendering, fidelity and visual manifestation | Renderer / Visualize |
| Visitor session, input, access enforcement and seat-occupancy orchestration | Host / Experience |

City coordinates must not be silently reinterpreted as Physics world coordinates. A future shared physical scene needs an explicit coordinate-frame identity, units, axis/origin and transform with provenance.

## Visitor journey target

1. Discover Singularity Stadium from the City and approach it along a City-owned route.
2. Enter through a City-owned entrance and navigate forecourt, concourses and accessible circulation.
3. Explore permitted public areas and find a seat as a spatial interaction.
4. Seat occupancy may request the host to start or resume a match session; it must not directly own or reset match state.
5. The match continues independently when the visitor stands, leaves, changes viewpoint or returns.
6. The visitor can revisit the City and other destinations without losing the narrative thread.

The sequence is a design target, not a current runtime capability.

## Implementation sequence

1. Validate the synthetic spatial study against the City district model and refine the site placement/approach route.
2. Manifest the authored venue envelope, entrances and circulation with stable City identities.
3. Add seat-level identities, sightline validation and access-zone enforcement.
4. Establish an explicit City-to-Physics spatial transform before physical geometry is shared.
5. Define a host-mediated seat-occupancy event that requests a match session without owning match state.
6. Prove that leaving/re-entering a seat or changing viewpoint does not restart a persistent match.
7. Build the visitor-scale immersive scene through Renderer → Visualize and FSM_UserIO only after the actual host path is available and verified.

## Evidence status

The venue-site and stadium-spatial-study fixtures are validated by the Pages test suite. They prove stable City identity, explicit local/City coordinate frames, a synthetic spatial layout, and non-overlapping domain ownership. They do not prove a surveyed site, seat count, navigable 3D scene, match simulation, native host integration or deployment.
