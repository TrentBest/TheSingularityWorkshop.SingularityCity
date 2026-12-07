import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assignMappedSitesToBlueprintDistricts, mapScreenedSitesToBlueprint, screenTerrainCandidateSites } from "../assets/js/site-screening.mjs";

const terrain = JSON.parse(await readFile(
  new URL("../data/terrain/city-terrain.json", import.meta.url), "utf8"
));
const blueprint = JSON.parse(await readFile(new URL("../data/city-blueprint.json", import.meta.url), "utf8"));
const transform = JSON.parse(await readFile(new URL("../data/spatial/terrain-to-blueprint.json", import.meta.url), "utf8"));
const assignmentSchema = JSON.parse(await readFile(new URL("../schemas/site-district-assignment.schema.json", import.meta.url), "utf8"));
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

const districtAssignments = assignMappedSitesToBlueprintDistricts(mapped, blueprint);
assert.equal(districtAssignments.schema, "singularity-city.site-district-assignment.v1");
assert.equal(districtAssignments.counts.total, mapped.sites.length);
assert.equal(districtAssignments.counts.singleDistrict + districtAssignments.counts.outsideDistricts +
  districtAssignments.counts.overlappingDistricts, mapped.sites.length);
assert.equal(districtAssignments.counts.singleDistrict, 26);
assert.equal(districtAssignments.counts.outsideDistricts, 28);
assert.equal(districtAssignments.counts.overlappingDistricts, 0);
assert.deepEqual(districtAssignments, assignMappedSitesToBlueprintDistricts(mapped, blueprint),
  "district membership must be deterministic");
assert.equal(assignmentSchema.properties.schema.const, districtAssignments.schema);
assert.deepEqual(assignmentSchema.properties.sites.items.properties.membership.enum,
  ["single-district", "outside-districts", "overlapping-districts"]);
assert.ok(districtAssignments.counts.singleDistrict > 0);
assert.ok(districtAssignments.counts.outsideDistricts > 0);
assert.ok(districtAssignments.sites.every(site =>
  site.membership !== "single-district" || site.districts.length === 1));
assert.ok(districtAssignments.limitations.some(value => value.includes("no parcel allocation")));
assert.throws(() => assignMappedSitesToBlueprintDistricts(mapped, {
  ...blueprint, coordinateSpace: {...blueprint.coordinateSpace, frameId:"other-frame"}
}), /exact target frame/);
assert.throws(() => assignMappedSitesToBlueprintDistricts(mapped, {
  ...blueprint, districts:[{id:"broken",name:"Broken",polygon:[[0,0],[1,1]]}]
}), /finite polygon/);
const overlapping = assignMappedSitesToBlueprintDistricts(mapped, {
  ...blueprint,
  districts:[
    {id:"all-a",name:"All A",polygon:[[-1,-1],[901,-1],[901,591],[-1,591]]},
    {id:"all-b",name:"All B",polygon:[[-1,-1],[901,-1],[901,591],[-1,591]]}
  ]
});
assert.equal(overlapping.counts.overlappingDistricts, mapped.sites.length);
console.log("Validated explicit mapped-site membership against blueprint district polygons without parcel inference.");

const boundaryAssignment = assignMappedSitesToBlueprintDistricts({
  ...mapped,
  sites:[{...mapped.sites[0], point:{x:90,y:95}, coordinateUnits:"map-units"}]
}, blueprint);
assert.equal(boundaryAssignment.sites[0].membership, "single-district");
assert.equal(boundaryAssignment.sites[0].districts[0].id, "workshop",
  "district polygon boundary points are included deterministically");
