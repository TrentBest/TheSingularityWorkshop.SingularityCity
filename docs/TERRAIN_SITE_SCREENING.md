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
