import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../assets/css/city.css", import.meta.url), "utf8");
const genesis = await readFile(new URL("../assets/js/city-genesis.mjs", import.meta.url), "utf8");

test("City opens with a silent Genesis time-lapse before visitor controls", () => {
  assert.match(html, /class="genesis-arrival"/);
  assert.match(html, /id="genesis-world"/);
  assert.match(html, /assets\/js\/city-genesis\.mjs/);
  assert.match(html, /id="manifestation-choice"/);
  assert.match(genesis, /drawNature/);
  assert.match(genesis, /drawCity/);
});

test("the Genesis entry remains responsive and respects reduced-motion preferences", () => {
  assert.match(css, /\.genesis-arrival/);
  assert.match(css, /@media\(max-width:700px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});


test("Workshop Campus is a connected, provenance-labelled district model", async () => {
  const readJson = async path => JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
  const [model, catalog, transform, places, blueprint, cityScript] = await Promise.all([
    readJson("data/districts/workshop-campus.json"),
    readJson("data/districts/catalog.json"),
    readJson("data/spatial/workshop-campus-to-blueprint.json"),
    readJson("data/places.json"),
    readJson("data/city-blueprint.json"),
    readFile(new URL("../assets/js/city.js", import.meta.url), "utf8")
  ]);
  assert.equal(model.district.id, "workshop");
  assert.equal(model.provenance.kind, "synthetic-authored-fixture");
  assert.equal(catalog.districts.find(item => item.id === "workshop").modelStatus, "connected-synthetic-proof");
  assert.equal(transform.sourceFrame.id, model.district.coordinateSpace.frameId);
  assert.equal(transform.targetFrame.id, blueprint.coordinateSpace.frameId);
  assert.deepEqual([75, 70], transform.translation);
  assert.ok(Math.abs(75 + 320 * transform.matrix[0] - 370) < 1e-9);
  assert.ok(Math.abs(70 + 260 * transform.matrix[3] - 285) < 1e-9);

  const unique = (items, label) => {
    const ids = new Set();
    for (const item of items) {
      assert.ok(item.id && !ids.has(item.id), "duplicate " + label + " identity: " + item.id);
      ids.add(item.id);
    }
    return ids;
  };
  const parcelIds = unique(model.parcels, "parcel");
  const buildingIds = unique(model.buildings, "building");
  const roomIds = unique(model.buildings.flatMap(building => building.rooms), "room");
  const placeIds = new Set(places.places.map(place => place.id));
  for (const id of ["workshop-foundry", "workshop-laboratories", "workshop-commons"]) {
    const place = places.places.find(item => item.id === id);
    assert.equal(place.entryUrl, "district.html?district=workshop");
  }
  assert.match(cityScript, /if\(p\.entryUrl\)\{window\.location\.href=p\.entryUrl;return;\}/);
  for (const parcel of model.parcels) for (const id of parcel.buildingIds) assert.ok(buildingIds.has(id));
  for (const building of model.buildings) {
    assert.ok(parcelIds.has(building.parcelId));
    assert.ok(model.parcels.find(parcel => parcel.id === building.parcelId).buildingIds.includes(building.id));
    assert.ok(placeIds.has(building.placeId), "building place identity must resolve: " + building.placeId);
    for (const room of building.rooms) assert.ok(room.floor >= 1 && room.floor <= building.floors);
    for (const entrance of building.entrances) {
      assert.ok(placeIds.has(entrance.placeId), "entrance place identity must resolve: " + entrance.placeId);
      assert.ok(Number.isFinite(entrance.anchor.x) && Number.isFinite(entrance.anchor.y));
      assert.equal(entrance.destination.status, "reference-only");
    }
  }
  const network = (value, label) => {
    const nodes = unique(value.nodes, label + " node");
    for (const edge of value.edges) {
      assert.ok(nodes.has(edge.from), label + " missing from-node " + edge.from);
      assert.ok(nodes.has(edge.to), label + " missing to-node " + edge.to);
    }
    return nodes;
  };
  const mobility = network(model.mobility, "mobility");
  const adjacency = new Map([...mobility].map(id => [id, []]));
  for (const edge of model.mobility.edges) {
    adjacency.get(edge.from).push(edge.to);
    adjacency.get(edge.to).push(edge.from);
  }
  const visited = new Set(), queue = [model.mobility.nodes[0].id];
  while (queue.length) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    queue.push(...adjacency.get(id).filter(next => !visited.has(next)));
  }
  assert.equal(visited.size, mobility.size, "campus mobility graph must be connected");
  network(model.water, "water");
  network(model.energy, "energy");
  const mobilityIds = new Set(model.mobility.nodes.map(node => node.id));
  const stopIds = unique(model.transit.stops, "transit stop");
  for (const stop of model.transit.stops) assert.ok(mobilityIds.has(stop.nodeId));
  for (const route of model.transit.routes) for (const id of route.stopIds) assert.ok(stopIds.has(id));
  const institutionIds = unique(model.institutions, "institution");
  const serviceIds = unique(model.services, "service");
  for (const institution of model.institutions) for (const id of institution.serviceIds) assert.ok(serviceIds.has(id));
  for (const service of model.services) {
    assert.ok(institutionIds.has(service.institutionId));
    assert.ok(buildingIds.has(service.placeId));
  }
  for (const space of model.publicRealm.spaces) assert.ok(parcelIds.has(space.parcelId));
  assert.equal(model.scenario.proposal.treeCanopyPercent - model.scenario.baseline.treeCanopyPercent, model.scenario.outputs.canopyChangePercentagePoints);
  assert.ok(Math.abs(model.scenario.proposal.summerSurfaceTemperatureC - model.scenario.baseline.summerSurfaceTemperatureC - model.scenario.outputs.surfaceTemperatureChangeC) < 1e-9);
  assert.equal(Math.round((model.scenario.proposal.stormwaterRunoffIndex / model.scenario.baseline.stormwaterRunoffIndex - 1) * 100), model.scenario.outputs.runoffIndexChangePercent);
  assert.ok(roomIds.size >= 8);
});
