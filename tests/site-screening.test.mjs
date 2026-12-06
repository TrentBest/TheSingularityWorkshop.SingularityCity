import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mapScreenedSitesToBlueprint, screenTerrainCandidateSites } from "../assets/js/site-screening.mjs";

const terrain = JSON.parse(await readFile(
  new URL("../data/terrain/city-terrain.json", import.meta.url), "utf8"
));
const blueprint = JSON.parse(await readFile(new URL("../data/city-blueprint.json", import.meta.url), "utf8"));
const transform = JSON.parse(await readFile(new URL("../data/spatial/terrain-to-blueprint.json", import.meta.url), "utf8"));
const first = screenTerrainCandidateSites(terrain);
const second = screenTerrainCandidateSites(terrain);

assert.equal(first.schema, "singularity-city.site-screening.v1");
assert.equal(first.method, "land-cover-cell-center-and-authored-hazard-overlay.v1");
assert.equal(first.sites.length, (terrain.elevation.rows - 1) * (terrain.elevation.columns - 1));
assert.deepEqual(first.sites, second.sites, "screening must be deterministic");
assert.equal(first.coordinateSpace.units, "map-units");
assert.ok(first.sites.every(site => site.coordinateUnits === "map-units"));
assert.ok(first.sites.some(site => site.disposition === "candidate-for-review"));
assert.ok(first.sites.some(site => site.disposition === "not-a-building-candidate"));
assert.ok(first.sites.some(site => site.hazardIds.includes("hazard-lowland-east") &&
  site.disposition === "review-required"));
assert.ok(first.sites.every(site => site.point.x > 0 && site.point.x < terrain.coordinateSpace.width &&
  site.point.y > 0 && site.point.y < terrain.coordinateSpace.height));
assert.ok(first.limitations.some(value => value.includes("not a buildability")));
assert.ok(first.limitations.some(value => value.includes("no slope or drainage")));

assert.throws(() => screenTerrainCandidateSites({
  ...terrain,
  landCover: terrain.landCover.slice(1)
}), /Land cover must describe each cell/);

assert.throws(() => screenTerrainCandidateSites(terrain, {
  landCoverDisposition: { meadow: "candidate-for-review" },
  hazardDisposition: "review-required"
}), /No screening disposition declared/);

assert.throws(() => screenTerrainCandidateSites(terrain, {
  landCoverDisposition: {},
  hazardDisposition: null
}), /complete explicit site-screening policy/);

console.log("Validated deterministic terrain-cell screening, authored hazard overlays, policy completeness and evidence limits.");


const mapped = mapScreenedSitesToBlueprint(first, blueprint, transform);
assert.equal(mapped.schema, "singularity-city.site-blueprint-mapping.v1");
assert.equal(mapped.sites.length, first.sites.length);
assert.deepEqual(mapped.sites.map(site => site.point), first.sites.map(site => site.point));
assert.ok(mapped.sites.every(site => site.coordinateUnits === blueprint.coordinateSpace.units));
assert.throws(() => mapScreenedSitesToBlueprint(first, blueprint, {...transform,
  sourceFrame:{id:"unrelated-frame",units:"map-units"}}), /source frame/);
assert.throws(() => mapScreenedSitesToBlueprint(first, blueprint, {...transform,
  matrix:[1,0,0,0]}), /invertible/);
assert.throws(() => mapScreenedSitesToBlueprint(first, {...blueprint,
  coordinateSpace:{...blueprint.coordinateSpace,width:10}}, {...transform,
  matrix:[100,0,0,100]}), /outside/);
