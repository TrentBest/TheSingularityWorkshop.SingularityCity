# Workshop Campus — Connected District Proof

Workshop Campus is the second connected district model in Singularity City. It turns the creator-district marker into a coherent spatial model whose parcels, buildings, rooms, streets, mobility, transit, utility networks, civic services and entrances share stable identities.

## What is connected

- **Land and built form:** three parcels connect to the Capability Foundry, Research Laboratories and Creator Commons.
- **Rooms:** the Foundry contains Forge Hall, Composition Studio and Release Observatory; the laboratories contain Physics Laboratory, Rendering Laboratory, Simulation Theatre and Systems Observatory; the Commons contains Experience Gallery and Creator Forum.
- **Place and entrance identity:** each building resolves to a City place identity and has an explicit entrance anchor. Destination repository references are reference-only; they do not claim a live runtime handoff.
- **Mobility and transit:** a connected pedestrian/service graph supports a three-stop illustrative electric-shuttle loop.
- **Utilities:** water and energy networks connect campus facilities to shared infrastructure nodes.
- **Civic services:** capability composition, release observability and laboratory access are associated with named institutions and physical places.
- **Public realm:** Discovery Green is represented as a parcel-backed public space.
- **Population and scenario:** aggregate values are synthetic teaching inputs; canopy, temperature and runoff deltas are illustrative, not calibrated predictions.

## Identity and projection

The district uses the same versioned coordinate-frame contract as Civic Quarter. The City atlas exposes the Workshop district and its stable place entries. The district explorer loads the authored parcel/building model through the district catalog, and the building reader resolves the selected building's floor and room records. The district explorer, first-person street view, isometric view and nested building reader now resolve the selected district through the shared district catalog. Switching manifestations preserves the district identity; the first-person and isometric views consume this campus model directly. The geometry remains a synthetic browser-side representation, not a Physics-owned collision world or a surveyed environment.

The City place catalog includes stable place IDs for the campus buildings. The district model's placeId and entrance placeId references must resolve to those records. The same building and parcel IDs are used by the district explorer, first-person inspector, isometric inspector and nested interior reader. Parcel/building, room/floor, mobility edge/node, transit stop/node, service/institution/place and public-space/parcel relationships are validated by the campus contract test.

## Evidence boundary

This is an internally consistent **synthetic authored fixture**. It is not a survey of a real campus, a live Workshop occupancy feed, operational utility design, production transit service, laboratory telemetry, or a deployed destination runtime. Physics remains authoritative for physical terrain and evolution; City consumes physical outputs and owns City-level spatial/civic identity. Renderer and Visualize manifest the model but do not own it.

## Reproduce

Run node tests/workshop-campus.test.mjs. The test checks unique identities, referential integrity, connected mobility, utility graph endpoints, entrance/place resolution, coordinate-frame alignment and the scenario arithmetic.
