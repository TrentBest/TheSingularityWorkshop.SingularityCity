import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateRegionalPlan } from "../assets/js/regional-plan-contract.mjs";

const source = JSON.parse(await readFile(new URL("../assets/data/regional-plan.v1.json", import.meta.url), "utf8"));

test("the authored regional snapshot satisfies the runtime contract", () => {
  assert.equal(validateRegionalPlan(source), source);
});

test("the regional contract rejects relationships to unknown City identities", () => {
  const candidate = structuredClone(source);
  candidate.places[0].connectsTo.push("city.not-a-real-place");
  assert.throws(() => validateRegionalPlan(candidate), /Unknown regional place relationship/);
});

test("the regional contract rejects coordinates outside its declared schematic frame", () => {
  const candidate = structuredClone(source);
  candidate.places[0].position.x = candidate.coordinateSpace.extent.width + 1;
  assert.throws(() => validateRegionalPlan(candidate), /outside the declared schematic coordinate space/);
});

test("the regional contract rejects duplicate place identities and self-links", () => {
  const duplicate = structuredClone(source);
  duplicate.places[1].id = duplicate.places[0].id;
  assert.throws(() => validateRegionalPlan(duplicate), /unique stable IDs/);
  const selfLink = structuredClone(source);
  selfLink.places[0].connectsTo.push(selfLink.places[0].id);
  assert.throws(() => validateRegionalPlan(selfLink), /invalid relationship/);
});

test("the regional contract rejects chronology drift and malformed Genesis massing", () => {
  const chronology = structuredClone(source);
  chronology.growthStages[3].progress = chronology.growthStages[2].progress;
  assert.throws(() => validateRegionalPlan(chronology), /ordered, illustrative chronology/);
  const massing = structuredClone(source);
  massing.genesisPresentation.centers[1].id = massing.genesisPresentation.centers[0].id;
  assert.throws(() => validateRegionalPlan(massing), /unique IDs and bounded massing values/);
});

test("older v1 snapshots remain valid without the optional Genesis presentation extension", () => {
  const legacy = structuredClone(source);
  delete legacy.genesisPresentation;
  assert.equal(validateRegionalPlan(legacy), legacy);
});

test("runtime maturity values remain aligned with the v1 schema vocabulary", () => {
  for (const status of ["proposed", "accepted", "superseded"]) {
    const candidate = structuredClone(source);
    candidate.status = status;
    assert.equal(validateRegionalPlan(candidate), candidate);
  }
});
