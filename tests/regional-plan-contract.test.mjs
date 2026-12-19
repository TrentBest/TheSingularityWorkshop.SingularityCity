import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const plan = JSON.parse(await readFile(new URL("../assets/data/regional-plan.v1.json", import.meta.url), "utf8"));
const schema = JSON.parse(await readFile(new URL("../schemas/regional-plan.schema.json", import.meta.url), "utf8"));
const page = await readFile(new URL("../regional-plan.html", import.meta.url), "utf8");
const mapBackdrop = await readFile(new URL("../assets/images/singularity-city-regional-masterplan.svg", import.meta.url), "utf8");
const renderer = await readFile(new URL("../assets/js/regional-plan.mjs", import.meta.url), "utf8");
const genesis = await readFile(new URL("../assets/js/city-genesis.mjs", import.meta.url), "utf8");
const eras = await readFile(new URL("../assets/js/city-genesis-eras.mjs", import.meta.url), "utf8");
const genesisDocs = await readFile(new URL("../docs/GENESIS_AND_MANIFESTATION.md", import.meta.url), "utf8");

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
  assert.equal(schema.required.includes("genesisPresentation"), false);
  assert.ok(schema.properties.genesisPresentation, "Genesis presentation data is a backward-compatible schema extension");
  assert.equal(schema.properties.genesisPresentation.properties.durationMs.const, 18000);
  assert.equal(schema.properties.genesisPresentation.properties.yearSpan.const, 300);
  assert.equal(schema.properties.genesisPresentation.properties.centers.minItems, 12);
  assert.equal(schema.properties.genesisPresentation.properties.centers.maxItems, 12);
  assert.equal(plan.genesisPresentation.classification, "authored-presentation-massing");
  assert.equal(plan.genesisPresentation.centers.length, 12);
  assert.equal(new Set(plan.genesisPresentation.centers.map(center => center.id)).size, 12);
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
  assert.equal(schema.properties.growthStages.minItems, 8);
  assert.equal(schema.properties.growthStages.maxItems, 8);
  const names = plan.growthStages.map(stage => stage.name);
  assert.deepEqual(plan.growthStages.map(stage => stage.id), ["arrival", "first-footprint", "colony", "town", "city", "megacity", "gigacity", "singularity"]);
  assert.deepEqual(names, ["Arrival", "First Footprint", "Colony", "Town", "City", "Megacity", "Gigacity", "Singularity City"]);
  assert.match(plan.growthStages[0].spatialChange, /touches down.*founding pad/i);
  assert.match(plan.growthStages[2].spatialChange, /fixed-footprint.*above established roofs/i);
  assert.match(plan.growthStages[4].spatialChange, /vertical arcologies/i);
  let previous = -1;
  for (const stage of plan.growthStages) {
    assert.ok(stage.captionTitle && stage.spatialChange);
    assert.ok(Number.isFinite(stage.progress) && stage.progress > previous && stage.progress <= 1);
    assert.equal(stage.classification, "illustrative");
    previous = stage.progress;
  }
  assert.match(page, /id="regional-place-register"/);
  assert.match(page, /id="regional-map-overlay"/);
  assert.match(page, /Dashed gold lines = proposed place relationships/);
  assert.doesNotMatch(page, /Gold = transit · Blue = watershed/);
  assert.match(page, /pointer-events:all/);
  assert.match(page, /focus-visible/);
  assert.match(page, /assets\/js\/regional-plan\.mjs/);
  assert.match(renderer, /assets\/data\/regional-plan\.v1\.json/);
  assert.match(renderer, /validateRegionalPlan/);
  assert.match(renderer, /regional-plan-contract\\.mjs/);
  assert.match(renderer, /function renderMap/);
  assert.match(renderer, /createElementNS/);
  assert.match(renderer, /place-marker/);
  assert.match(renderer, /data-place-id/);
  assert.match(renderer, /focusRecord/);
  assert.match(renderer, /place\.connectsTo/);
  assert.match(renderer, /not georeferenced/);
  assert.match(renderer, /textContent/);
});

test("regional place geometry is projected from the shared model, not duplicated in the backdrop", () => {
  assert.match(mapBackdrop, /viewBox="0 0 1000 620"/);
  assert.match(mapBackdrop, /landscape-only illustrative substrate|landscape backdrop/i);
  assert.doesNotMatch(mapBackdrop, /FOUNDERS' QUARTER|CIVIC \\+ KNOWLEDGE CORE|WORKSHOP \\+ INNOVATION|ORBITAL GATEWAY/);
  assert.match(page, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(page, /place positions and relationship lines are projected from the versioned City regional-plan model/);
  assert.match(renderer, /place\.position\.x/);
  assert.match(renderer, /place\.position\.y/);
});

test("Genesis cinematic captions and settlement reveals consume the regional snapshot", () => {
  assert.match(genesis, /fetch\("assets\/data\/regional-plan\.v1\.json"/);
  assert.match(genesis, /plan\.growthStages\.map/);
  assert.match(genesis, /stage\.captionTitle/);
  assert.match(genesis, /stage\.spatialChange/);
  assert.match(eras, /fetch\("assets\/data\/regional-plan\.v1\.json"/);
  assert.match(eras, /stages\.get\("first-footprint"\)/);
  assert.match(eras, /stages\.get\("colony"\)/);
  assert.match(genesisDocs, /same versioned regional snapshot/);
});
