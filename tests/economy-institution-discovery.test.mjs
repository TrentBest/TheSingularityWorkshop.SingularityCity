import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildEconomyInstitutionDiscovery } from "../scripts/build-economy-institution-discovery.mjs";

const root = new URL("../", import.meta.url);
const readJson = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));
const catalog = await readJson("data/economy/institution-offerings.v1.json");
const provider = await readJson("data/economy/provider-institution-offerings.v1.json");
const overlay = await readJson("data/economy/institution-city-overlay.v1.json");
const schema = await readJson("schemas/economy-institution-discovery.schema.json");
assert.deepEqual(buildEconomyInstitutionDiscovery(provider, overlay), catalog, "City projection must be reproducible from the pinned provider export and City overlay.");

assert.equal(catalog.schema, schema.properties.schema.const);
assert.equal(catalog.cityId, "singularity-city");
assert.equal(catalog.integrationStatus, "discovered-unplaced");
assert.equal(catalog.source.repository, "TrentBest/TheSingularityWorkshop.Economy");
assert.equal(catalog.source.artifact, "InstitutionOfferingCatalogExport.Create");
assert.equal(catalog.source.artifactPath, "exports/institution-offerings.v1.json");
assert.equal(catalog.source.revision, provider.providerRevision);
assert.equal(catalog.source.schemaPath, "schemas/institution-offerings.v1.schema.json");
assert.match(catalog.source.revision, /^[a-f0-9]{40}$/);
assert.equal(schema.properties.source.properties.revision.pattern, "^[a-f0-9]{40}$");
assert.equal(schema.properties.source.properties.artifact.const, "InstitutionOfferingCatalogExport.Create");

const expected = new Map([
  ["institution.exchange", ["Singularity Exchange", "Exchange", "Specified"]],
  ["institution.casino", ["Singularity Casino", "Casino", "Experimental"]],
  ["institution.bank", ["Singularity Bank", "Bank", "Experimental"]],
  ["institution.market-hall", ["Market Hall", "MarketHall", "Specified"]],
  ["institution.surps-shop", ["SURPS Shop", "TabletopShop", "Specified"]],
  ["institution.personal-vault", ["Personal Gold Vaults", "PersonalVault", "Specified"]]
]);
assert.equal(catalog.offerings.length, expected.size, "all six Economy offerings must be represented");
const ids = catalog.offerings.map(item => item.id);
const placeIds = catalog.offerings.map(item => item.cityPlaceId);
const buildingIds = catalog.offerings.map(item => item.cityBuildingId);
assert.equal(new Set(ids).size, ids.length, "Economy offering identities must be unique");
assert.equal(new Set(placeIds).size, placeIds.length, "City place identities must be unique");
assert.equal(new Set(buildingIds).size, buildingIds.length, "City building identities must be unique");

for (const offering of catalog.offerings) {
  const declaration = expected.get(offering.id);
  assert.ok(declaration, `unexpected Economy offering: ${offering.id}`);
  assert.deepEqual([offering.name, offering.kind, offering.maturity], declaration);
  assert.equal(offering.revision, 1);
  assert.equal(offering.integrationStatus, "discovered-unplaced");
  assert.match(offering.cityBuildingId, /^[a-z0-9-]+$/);
  assert.equal(overlay.places[offering.id].cityBuildingId, offering.cityBuildingId);
  assert.equal(schema.properties.offerings.items.required.includes("cityBuildingId"), true);
  assert.ok(offering.capabilities.length > 0);
  assert.equal(offering.capabilityEvidence.length, offering.capabilities.length);
  assert.equal(offering.economyProvenance.sourceRepository, provider.provider);
  assert.equal(offering.economyProvenance.sourceRevision, "b57e447aa8f9df270b149a1d7a3519fc27a0e900");
  assert.ok(Array.isArray(offering.authorizationRequirements));
  assert.ok(offering.supportedIntents.length > 0);
  for (const forbidden of ["footprint", "dimensions", "entrance", "coordinates", "geometry", "parcelId", "districtId"]) {
    assert.ok(!(forbidden in offering), `${offering.id} must not invent City placement field ${forbidden}`);
  }
}

const vault = catalog.offerings.find(item => item.id === "institution.personal-vault");
assert.deepEqual([...vault.authorizationRequirements].sort(), [
  "AuthenticatedHostPrincipal",
  "DurableHostPersistence",
  "HostAuthorization",
  "TrustedProfileIdentity"
].sort());
assert.equal(vault.accessPolicy, "deny-until-host-authorized");
assert.deepEqual(vault.supportedIntents, ["InspectOffering"]);
assert.ok(catalog.limitations.some(item => item.includes("ProfileId is never an access credential")));

console.log("Validated six source-pinned Economy offerings, distinct City place/building identities, unplaced spatial status, and fail-closed personal vault prerequisites.");

assert.throws(
  () => buildEconomyInstitutionDiscovery({ ...provider, schemaVersion: 2 }, overlay),
  /Unsupported Economy provider schema version/
);
const missingVaultControl = structuredClone(provider);
missingVaultControl.offerings.find(item => item.id === "institution.personal-vault")
  .authorizationRequirements = ["authenticatedHostPrincipal"];
assert.throws(
  () => buildEconomyInstitutionDiscovery(missingVaultControl, overlay),
  /require all trusted-host prerequisites/
);

console.log("Validated reproducible provider-to-City projection, source provenance, unique unplaced City place/building anchors, and fail-closed vault prerequisites.");
