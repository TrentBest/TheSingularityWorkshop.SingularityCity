import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readJson = async path => JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));

test("Singularity Stadium is a clearly provisional City venue with explicit authority boundaries", async () => {
  const [catalog, blueprint, venue] = await Promise.all([
    readJson("data/places.json"),
    readJson("data/city-blueprint.json"),
    readJson("data/venues/singularity-stadium.proposal.json")
  ]);
  const place = catalog.places.find(item => item.id === venue.placeId);
  assert.ok(place, "venue must resolve to a stable City place identity");
  assert.equal(venue.cityId, catalog.city.id);
  assert.equal(venue.status, "spatial-study");
  assert.equal(place.status, "concept");
  assert.equal(place.district, "Transit Nexus");
  const district = blueprint.districts.find(item => item.id === venue.districtId);
  assert.ok(district, "venue district must resolve in the City blueprint");
  assert.equal(venue.spatialBinding.frameId, blueprint.coordinateSpace.frameId);
  assert.equal(venue.spatialBinding.units, blueprint.coordinateSpace.units);
  assert.ok(venue.spatialBinding.anchor.x >= 0 && venue.spatialBinding.anchor.x <= blueprint.coordinateSpace.width);
  assert.ok(venue.spatialBinding.anchor.y >= 0 && venue.spatialBinding.anchor.y <= blueprint.coordinateSpace.height);
  assert.equal(venue.spatialBinding.provenance, "synthetic-fixture");
  assert.equal(venue.citySpatialScope.siteBoundary, "synthetic-fixture");
  assert.equal(venue.citySpatialScope.entrances.length, 4);
  assert.equal(venue.citySpatialScope.circulationRoutes.length, 3);
  assert.equal(venue.citySpatialScope.seatingSections.length, 4);
  assert.equal(venue.citySpatialScope.fieldGeometry, "synthetic-fixture");
  assert.ok(venue.authority.city.includes("visitor access"));
  assert.ok(venue.authority.matchConsumer.includes("match lifecycle and persistent match state"));
  assert.ok(venue.authority.physics.some(item => item.includes("physical outcomes")));
  assert.ok(venue.authority.storyBuilder.includes("canon"));
  assert.ok(venue.limitations.some(item => item.includes("not a surveyed parcel")));
  assert.ok(venue.limitations.some(item => item.includes("No teams, players")));
});


test("Singularity Stadium spatial study closes its geometry and cameo boundaries", async () => {
  const study = await readJson("data/venues/singularity-stadium.spatial-study.v1.json");
  assert.equal(study.status, "synthetic-spatial-study");
  assert.equal(study.spatialFrames.venue.frameId, "singularity-stadium-local-v1");
  assert.equal(study.spatialFrames.city.frameId, "singularity-city-blueprint-local-v1");
  assert.equal(study.spatialFrames.city.provenance, "synthetic-design-transform");
  assert.equal(study.field.lengthMetres, 105);
  assert.equal(study.field.widthMetres, 68);
  assert.equal(study.seatingSections.length, 4);
  assert.equal(study.entrances.length, 4);
  assert.equal(study.rabbitCameo.experienceId, "singularity-bunnies");
  assert.equal(study.rabbitCameo.actorReaction, "none");
  assert.equal(study.rabbitCameo.collision, "none");
  assert.equal(study.rabbitCameo.matchStateMutation, "none");
  assert.ok(study.limitations.some(item => item.includes("not a surveyed parcel")));
});
