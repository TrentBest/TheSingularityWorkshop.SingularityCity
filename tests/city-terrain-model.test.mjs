import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function readJson(path) {
  return JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
}

const terrain = await readJson("data/terrain/city-terrain.json");
const schema = await readJson("schemas/city-terrain.schema.json");

assert.equal(terrain.schema, "singularity-city.terrain-model.v1");
assert.equal(terrain.provenance.kind, "synthetic-authored-terrain-fixture");
assert.equal(terrain.sampling.elevation, "grid-node");
assert.equal(terrain.sampling.landCover, "cell-area-between-adjacent-elevation-grid-nodes");
assert.equal(terrain.sampling.horizontalMetricScale, "not-declared");

const elevation = terrain.elevation;
assert.equal(elevation.samples.length, elevation.rows);
assert.ok(elevation.samples.every(row => row.length === elevation.columns));
assert.ok(elevation.samples.flat().every(Number.isFinite));
assert.equal(elevation.unit, "metres");
assert.equal(terrain.coordinateSpace.units, "map-units");

// Land-cover records describe the cells between elevation nodes, so each
// dimension is one less than the corresponding node-grid dimension.
assert.equal(terrain.landCover.length, elevation.rows - 1);
assert.ok(terrain.landCover.every(row => row.length === elevation.columns - 1));
assert.ok(terrain.landCover.flat().every(value =>
  ["woodland", "meadow", "urban", "wetland", "water"].includes(value)
));

assert.equal(schema.properties.sampling.required.includes("horizontalMetricScale"), true);
assert.equal(schema.properties.sampling.properties.elevation.const, "grid-node");
assert.equal(schema.properties.sampling.properties.landCover.const,
  "cell-area-between-adjacent-elevation-grid-nodes");

const { width, height } = terrain.coordinateSpace;
for (const course of terrain.hydrology.watercourses) {
  assert.ok(course.points.length >= 2, "watercourse needs a connected path: " + course.id);
  for (const [x, y] of course.points) {
    assert.ok(x >= 0 && x <= width && y >= 0 && y <= height,
      "watercourse point must remain in the declared map extent: " + course.id);
  }
}
for (const hazard of terrain.hazards) {
  assert.equal(hazard.notForLifeSafety, true, "authored hazard overlays must not imply life-safety assessment");
  assert.ok(hazard.polygon.length >= 3);
}
for (const feature of terrain.terrainFeatures) {
  const [x, y] = feature.anchor;
  assert.ok(x >= 0 && x <= width && y >= 0 && y <= height,
    "terrain feature anchor must remain in the declared map extent: " + feature.id);
}

assert.ok(terrain.provenance.limitations.some(value => value.includes("not a DEM or survey")));
assert.ok(terrain.provenance.limitations.some(value => value.includes("buildability decisions require validated source data")));
assert.ok(!("cellWidthMetres" in elevation),
  "the authored map-unit grid must not imply a physical horizontal scale");

console.log("Validated City terrain fixture: elevation nodes, land-cover cells, map-unit boundary, hydrology and hazard evidence limits.");
