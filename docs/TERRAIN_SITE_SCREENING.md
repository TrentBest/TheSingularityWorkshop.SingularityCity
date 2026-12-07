# Terrain-cell site screening

City exposes a deterministic first-pass screen over the authored terrain fixture through
`assets/js/site-screening.mjs`.

## What it does

- Treats each land-cover entry as a cell between adjacent elevation grid nodes.
- Places one representative point at each cell center in the terrain's declared coordinate space.
- Applies an explicit disposition policy by land-cover class.
- Detects whether each representative point falls inside an authored hazard polygon.
- Returns stable cell IDs, reason codes, overlapping hazard IDs, source provenance and limitations.

The default policy treats meadow cells as candidates for further review, woodland and
already-urban cells as requiring review, and wetland/water cells as not being building
candidates. An authored hazard overlap changes the disposition to review-required; it
does not claim a validated hazard boundary or automatically declare a location unsafe.

## What it deliberately does not do

This is **not** a buildability score, parcel allocator, zoning decision, ecological
assessment, flood model, slope calculation, drainage model, route-access analysis,
permit decision or engineering assessment. The terrain fixture has no declared
horizontal metric scale, so the screen does not derive physical distances or slopes.
Cell centers are representative points, not parcel geometries.

The returned result is a deterministic triage artifact for inspection and later
scenario work. It must not be used as authoritative planning or life-safety evidence.

## Next integration gate

Before connecting candidate sites to the district parcel generator, City needs an
explicit spatial-frame relationship between the terrain coordinate space and the
blueprint coordinate space. Matching numeric extents alone is not proof of shared
origin, orientation or scale. A future integration should also introduce explicit
demand, resource and infrastructure-access inputs rather than infer them from the
fictional economy and construction fixtures.


## Explicit terrain-to-blueprint frame mapping

The authored fixtures declare distinct frame identities: `singularity-city-terrain-local-v1`
and `singularity-city-blueprint-local-v1`. Both declare a north-west origin,
east-positive X axis, south-positive Y axis and map-unit coordinates. The existing
[map data contract](MAPS_AS_CITY_DATA.md) establishes that these current fixtures
share the same local plane.

`data/spatial/terrain-to-blueprint.json` records that fixture relationship as an
explicit identity affine transform. The site mapper validates frame IDs and units,
applies the transform, and rejects results outside the blueprint extent. Tests cover
identity mapping, frame mismatch, singular transforms and out-of-bounds points.

This is a synthetic-fixture contract—not a georeference, survey or production-world
transform. Production datasets must supply their own frames, provenance and calibrated
transform; similar extents are never sufficient grounds to reuse this identity.


## Blueprint district membership

After terrain representative points are explicitly mapped into the blueprint frame,
`assignMappedSitesToBlueprintDistricts(mapping, blueprint)` tests each point against
the blueprint's authored district polygons. It reports one of three outcomes:
`single-district`, `outside-districts`, or `overlapping-districts`. Polygon
boundaries count as contained, and overlapping polygons remain explicitly ambiguous
rather than silently choosing one district.

This operation is a spatial membership query—not parcel allocation. It does not
intersect full terrain-cell geometry with parcels, infer zoning, establish ownership,
or determine suitability/buildability. The Civic Quarter district model has its own
`district-map-units` coordinate space; it is intentionally not joined to blueprint
coordinates until a separately evidenced district-to-blueprint transform is authored.
