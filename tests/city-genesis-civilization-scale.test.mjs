import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [cinematic, landing, chronology] = await Promise.all([
  readFile(new URL("../assets/js/city-genesis.mjs", import.meta.url), "utf8"),
  readFile(new URL("../assets/js/city-genesis-eras.mjs", import.meta.url), "utf8"),
  readFile(new URL("../assets/data/regional-plan.v1.json", import.meta.url), "utf8").then(JSON.parse)
]);

test("Genesis is a compressed multi-century regional expansion, not a single rising skyline", () => {
  assert.match(cinematic, /const duration = 18000/);
  assert.match(cinematic, /const CITY_WORLD = \{ width: 2600, height: 1500/);
  assert.match(cinematic, /cameraScale = baseScale \* \(2\.15 - 1\.15 \* ease\)/);
  assert.match(cinematic, /cameraX = CITY_WORLD\.founding\.x/);
  assert.match(cinematic, /cameraY = CITY_WORLD\.founding\.y/);
  assert.match(cinematic, /300 YEARS LATER/);
  assert.match(cinematic, /FOUNDING YEAR/);
  assert.match(cinematic, /A CIVILIZATION STILL IN MOTION/);
  assert.doesNotMatch(cinematic, /arrivalPlate/);
  assert.doesNotMatch(cinematic, /length: 1050/);
});

test("the regional time-lapse develops twelve polycentric centers and more than six thousand authored forms", () => {
  const centerIds = [...cinematic.matchAll(/\{ id: "([^"]+)", x:/g)].map(match => match[1]);
  assert.equal(centerIds.length, 12);
  assert.equal(new Set(centerIds).size, 12);
  assert.match(cinematic, /formsPerCenter: 520/);
  assert.match(cinematic, /plan\\.genesisPresentation/);\n  assert.match(cinematic, /CITY_CENTERS = presentation\\.centers/);\n  assert.match(cinematic, /buildCityBuildings\\(CITY_CENTERS, presentation\\.formsPerCenter\\)/);
  assert.match(cinematic, /CITY_BUILDINGS/);
  assert.match(cinematic, /Protected ecological corridors/);
  assert.match(cinematic, /rapid-transit and freight spines/);
});

test("the colony ship lands first, holds at the founding pad, then departs as the city expands", () => {
  assert.match(landing, /const duration = 18000/);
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
  assert.equal(chronology.growthStages.length, 8);\n  assert.equal(chronology.genesisPresentation.durationMs, 18000);\n  assert.equal(chronology.genesisPresentation.yearSpan, 300);\n  assert.equal(chronology.genesisPresentation.formsPerCenter, 520);\n  assert.equal(chronology.genesisPresentation.centers.length, 12);\n  assert.equal(new Set(chronology.genesisPresentation.centers.map(center => center.id)).size, 12);\n  assert.equal(chronology.genesisPresentation.world.width, 2600);\n  assert.equal(chronology.genesisPresentation.world.height, 1500);
  assert.equal(chronology.genesisPresentation.durationMs, 18000);
  assert.equal(chronology.genesisPresentation.yearSpan, 300);
  assert.equal(chronology.genesisPresentation.formsPerCenter, 520);
  assert.equal(chronology.genesisPresentation.centers.length, 12);
  assert.equal(new Set(chronology.genesisPresentation.centers.map(center => center.id)).size, 12);
  assert.equal(chronology.genesisPresentation.world.width, 2600);
  assert.equal(chronology.genesisPresentation.world.height, 1500);
  assert.deepEqual(chronology.growthStages.map(stage => stage.id), [
    "arrival", "first-footprint", "colony", "town", "city", "megacity", "gigacity", "singularity"
  ]);
  assert.match(cinematic, /assets\/data\/regional-plan\.v1\.json/);
  assert.match(landing, /assets\/data\/regional-plan\.v1\.json/);
});

test("the cinematic scale claim remains illustrative rather than a validated world simulation", () => {
  assert.match(cinematic, /not authoritative parcels, surveyed geography, or a growth solver/);
  assert.match(landing, /single authored landing-craft overlay/);
});
