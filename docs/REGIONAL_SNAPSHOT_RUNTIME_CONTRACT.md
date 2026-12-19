# Regional Snapshot Runtime Contract

**Owner:** Singularity City  
**Contract module:** `assets/js/regional-plan-contract.mjs`  
**Consumer:** `assets/js/regional-plan.mjs`  
**Data:** `assets/data/regional-plan.v1.json`  
**Status:** validation of authored City concepts; not a site approval or runtime simulation.

## Why this contract exists

The regional-plan JSON is consumed by more than one presentation surface. JSON Schema validation in CI is necessary, but a browser consumer must also reject malformed data before it draws relationships, place markers, growth stages or optional Genesis massing. The pure JavaScript validator is shared by the browser and Node tests so the executable contract is exercised directly.

## Enforced invariants

- The plan has the expected identity and v1 schema version.
- The coordinate frame is bounded, schematic and explicitly not georeferenced.
- The plan remains a proposed City-authored concept with declared provenance.
- Place IDs are unique and stable; place records include descriptive and evidence fields.
- Every place position lies inside the declared coordinate extent.
- Relationship collections contain no duplicates or self-links, and every target resolves to a City place identity.
- The eight illustrative growth stages retain their declared order, captions, descriptions and strictly increasing progress values.
- If the optional Genesis presentation extension is present, its authored-massing classification, presentation clock, twelve unique centers and bounded massing values are checked.
- Older v1 regional snapshots remain valid when the additive Genesis extension is absent.

## Authority boundaries

This contract validates structural consistency, not truth. It does not georeference the regional concept, prove a proposed connection is buildable, establish terrain/ecology, create authoritative buildings or parcels, simulate urban growth, or certify a historical event. City owns spatial/civic identities and revisions. StoryBuilder owns fictional chronology, claims, canon and narrative provenance. Physics owns physical outcomes within its verified capabilities. Specialist domains retain their own authority.

The Genesis centers remain authored presentation massing. They are not authoritative City places. The optional extension is deliberately additive so an older v1 consumer can continue to read the base regional plan.

## Verification

`tests/regional-plan-runtime-contract.test.mjs` exercises the same exported validator used by the browser. It checks the current snapshot, unresolved relationships, out-of-frame positions, duplicate identities, self-links, chronology drift, malformed Genesis centers and compatibility with a v1 snapshot that omits the optional extension.
