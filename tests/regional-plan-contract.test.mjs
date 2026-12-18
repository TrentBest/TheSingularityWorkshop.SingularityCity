import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const plan = JSON.parse(await readFile(new URL("../assets/data/regional-plan.v1.json", import.meta.url), "utf8"));
const schema = JSON.parse(await readFile(new URL("../schemas/regional-plan.schema.json", import.meta.url), "utf8"));
const page = await readFile(new URL("../regional-plan.html", import.meta.url), "utf8");
const renderer = await readFile(new URL("../assets/js/regional-plan.mjs", import.meta.url), "utf8");

test("regional plan is a versioned, non-georeferenced City concept", () => {
  assert.equal(plan.schemaVersion, "1.0.0");
  assert.equal(plan.planId, "singularity-city.regional-plan");
  assert.equal(plan.status, "proposed");
  assert.equal(plan.coordinateSpace.kind, "schematic-normalized");
  assert.equal(plan.coordinateSpace.georeferenced, false);
  assert.equal(plan.provenance.authority, "SingularityCity");
  assert.equal(plan.provenance.classification, "authored-concept");
  assert.equal(plan.provenance.storyBuilderCanon, "not-reviewed-or-accepted");
  assert.equal(schema.properties.planId.const, plan.planId);
  assert.equal(schema.properties.coordinateSpace.properties.georeferenced.const, false);
});

test("regional place identities and relationships form a closed graph", () => {
  const ids = plan.places.map(place => place.id);
  assert.equal(new Set(ids).size, ids.length, "place IDs must be unique");
  const known = new Set(ids);
  for (const place of plan.places) {
    assert.ok(place.name && place.description && place.evidence);
    assert.ok(place.position.x >= 0 && place.position.x <= 1000);
    assert.ok(place.position.y >= 0 && place.position.y <= 620);
    for (const target of place.connectsTo) assert.ok(known.has(target), `${place.id} references missing ${target}`);
  }
  assert.ok(ids.includes("city.founding-landing"));
  assert.ok(ids.includes("city.orbital-gateway"));
  assert.ok(plan.places.some(place => place.kind === "ecological-network"));
});

test("growth sequence and browser register consume the same model contract", () => {
  const names = plan.growthStages.map(stage => stage.name);
  for (const name of ["Founding colony", "Town", "City", "Megacity", "Gigacity", "Singularity City"]) assert.ok(names.includes(name));
  assert.match(page, /id="regional-place-register"/);
  assert.match(page, /id="regional-map-overlay"/);
  assert.match(page, /pointer-events:all/);
  assert.match(page, /focus-visible/);
  assert.match(page, /assets\/js\/regional-plan\.mjs/);
  assert.match(renderer, /assets\/data\/regional-plan\.v1\.json/);
  assert.match(renderer, /validatePlan/);
  assert.match(renderer, /function renderMap/);
  assert.match(renderer, /createElementNS/);
  assert.match(renderer, /place-marker/);
  assert.match(renderer, /data-place-id/);
  assert.match(renderer, /focusRecord/);
  assert.match(renderer, /place\.connectsTo/);
  assert.match(renderer, /not georeferenced/);
  assert.match(renderer, /textContent/);
});
