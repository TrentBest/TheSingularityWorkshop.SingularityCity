import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const catalog = JSON.parse(await read("data/economy/institution-offerings.v1.json"));
const page = await read("economy.html");
const moduleSource = await read("assets/js/economy-institutions.mjs");
const index = await read("index.html");

assert.ok(page.includes('id="institution-grid"'));
assert.ok(page.includes('assets/js/economy-institutions.mjs'));
assert.ok(page.includes("Not yet a walkable district"));
assert.ok(index.includes('href="economy.html"'));
assert.ok(moduleSource.includes('dataset.offeringId'));
assert.ok(moduleSource.includes("catalog.offerings.map(renderOffering)"));
assert.ok(moduleSource.includes("deny-until-host-authorized"));
assert.ok(moduleSource.includes("authorizationRequirements"));
assert.ok(moduleSource.includes("ProfileId") === false, "The register must not treat profile identifiers as credentials.");
assert.equal(catalog.offerings.length, 6);
for (const offering of catalog.offerings) {
  assert.equal(offering.integrationStatus, "discovered-unplaced");
  assert.ok(moduleSource.includes("offering.supportedIntents"));
  assert.ok(moduleSource.includes("offering.maturity"));
}
const vault = catalog.offerings.find(item => item.id === "institution.personal-vault");
assert.equal(vault.accessPolicy, "deny-until-host-authorized");
assert.ok(vault.authorizationRequirements.includes("HostAuthorization"));
assert.ok(vault.authorizationRequirements.includes("DurableHostPersistence"));
assert.ok(!page.includes("Place a wager"));
assert.ok(!page.includes("Open vault"));
console.log("Validated the six source-backed Economy institution cards and fail-closed vault presentation.");
