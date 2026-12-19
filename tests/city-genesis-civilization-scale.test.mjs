import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [cinematic, landing, chronology] = await Promise.all([
  readFile(new URL("../assets/js/city-genesis.mjs", import.meta.url), "utf8"),
  readFile(new URL("../assets/js/city-genesis-eras.mjs", import.meta.url), "utf8"),
  readFile(new URL("../assets/data/regional-plan.v1.json", import.meta.url), "utf8").then(JSON.parse)
]);

test("Genesis is a compressed multi-century regional expansion, not a single rising skyline", () => {
  assert.match(cinematic, /const duration = 42000/);
  assert.match(cinematic, /let CITY_WORLD = \{ width: 2600, height: 1500/);
  assert.match(cinematic, /cameraScale = baseScale \* \(2\.15 - 1\.15 \* ease\)/);
  assert.match(cinematic, /cameraX = CITY_WORLD\.founding\.x/);
  assert.match(cinematic, /cameraY = CITY_WORLD\.founding\.y/);
  assert.match(cinematic, /300 YEARS LATER/);\n  assert.match(cinematic, /function drawOrbitalInfrastructure/);\n  assert.match(cinematic, /function drawLivingSystems/);\n  assert.match(cinematic, /ORBITAL TRANSFER SPINES/);
  assert.match(cinematic, /FOUNDING YEAR/);
  assert.match(cinematic, /A CIVILIZATION STILL IN MOTION/);
  assert.doesNotMatch(cinematic, /arrivalPlate/);
  assert.doesNotMatch(cinematic, /length: 1050/);
});

test("Genesis chronology captions are announced to assistive technology", async () => {
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(home, /id="genesis-caption" role="status" aria-live="polite" aria-atomic="true"/);
  assert.doesNotMatch(home, /id="genesis-caption"[^>]*aria-hidden="true"/);
  assert.match(cinematic, /caption\.querySelector\("strong"\)\.textContent = beat\.title/);
  assert.match(cinematic, /caption\.querySelector\("span"\)\.textContent = beat\.detail/);
});

test("the regional time-lapse develops twelve polycentric centers from the versioned City snapshot", () => {
  const centerIds = chronology.genesisPresentation.centers.map(center => center.id);
  assert.equal(centerIds.length, 12);
  assert.equal(new Set(centerIds).size, 12);
  assert.equal(chronology.genesisPresentation.formsPerCenter, 520);
  assert.equal(chronology.genesisPresentation.durationMs, 42000);
  assert.equal(chronology.genesisPresentation.yearSpan, 300);\n  assert.match(chronology.growthStages.find(stage => stage.id === "singularity").spatialChange, /wildlife corridors/);
  assert.equal(chronology.genesisPresentation.world.width, 2600);
  assert.equal(chronology.genesisPresentation.world.height, 1500);
  assert.ok(chronology.genesisPresentation.centers.every(center =>
    Number.isFinite(center.x) && Number.isFinite(center.y) &&
    Number.isFinite(center.phase) && Number.isFinite(center.radius)));
  assert.ok(cinematic.includes("plan.genesisPresentation"));
  assert.ok(cinematic.includes("CITY_CENTERS = presentation.centers"));
  assert.ok(cinematic.includes("buildCityBuildings(CITY_CENTERS, presentation.formsPerCenter)"));
  assert.match(cinematic, /CITY_BUILDINGS/);
  assert.match(cinematic, /Protected ecological corridors/);
  assert.match(cinematic, /rapid-transit and freight spines/);
});

test("the colony ship lands first, holds at the founding pad, then departs as the city expands", () => {
  assert.match(landing, /const duration = 42000/);
  assert.match(landing, /FOUNDING SITE  \/  YEAR ZERO/);
  assert.match(landing, /landingEnd/);
  assert.match(landing, /departureStart/);
  assert.match(landing, /departureEnd/);
  assert.match(landing, /city:genesis-finish/);
  assert.match(landing, /city:genesis-replay/);
  assert.match(cinematic, /city:genesis-finish/);
  assert.match(cinematic, /city:genesis-replay/);
});

test("the eight City chronology beats remain the shared timing source", () => {
  assert.equal(chronology.growthStages.length, 8);
  assert.deepEqual(chronology.growthStages.map(stage => stage.id), [
    "arrival", "first-footprint", "colony", "town", "city", "megacity", "gigacity", "singularity"
  ]);
  assert.ok(cinematic.includes("assets/data/regional-plan.v1.json"));
  assert.ok(landing.includes("assets/data/regional-plan.v1.json"));
});

test("the cinematic scale claim remains illustrative rather than a validated world simulation", () => {
  assert.match(cinematic, /not authoritative parcels, surveyed geography, or a growth solver/);
  assert.match(landing, /single authored landing-craft overlay/);
});
