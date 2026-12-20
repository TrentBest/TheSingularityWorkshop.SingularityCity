import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const repository = "TrentBest/TheSingularityWorkshop.Economy";
const providerArtifact = "exports/institution-offerings.v1.json";
const providerContract = "docs/API/InstitutionOfferingCatalog.md";

const kinds = {
  exchange: "Exchange",
  casino: "Casino",
  bank: "Bank",
  marketHall: "MarketHall",
  tabletopShop: "TabletopShop",
  personalVault: "PersonalVault"
};
const offeringMaturities = {
  concept: "Concept",
  specified: "Specified",
  experimental: "Experimental",
  implemented: "Implemented"
};
const capabilityMaturities = {
  concept: "Concept",
  experimental: "Experimental",
  preview: "Preview",
  stable: "Stable"
};
const intents = {
  inspectOffering: "InspectOffering",
  browseCatalog: "BrowseCatalog",
  inspectAccountMetadata: "InspectAccountMetadata",
  playWithoutWager: "PlayWithoutWager",
  placeSimulatedWager: "PlaceSimulatedWager"
};
const authorization = {
  authenticatedHostPrincipal: "AuthenticatedHostPrincipal",
  trustedProfileIdentity: "TrustedProfileIdentity",
  hostAuthorization: "HostAuthorization",
  durableHostPersistence: "DurableHostPersistence"
};
const vaultPrerequisites = [
  "AuthenticatedHostPrincipal",
  "TrustedProfileIdentity",
  "HostAuthorization",
  "DurableHostPersistence"
];

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

export function buildEconomyInstitutionDiscovery(provider, overlay) {
  requireValue(provider?.schemaVersion === 1, "Unsupported Economy provider schema version.");
  requireValue(provider.provider === `https://github.com/${repository}`, "Unexpected Economy provider repository.");
  requireValue(/^[a-f0-9]{40}$/.test(provider.providerRevision), "Provider revision must be an immutable commit SHA.");
  requireValue(Array.isArray(provider.offerings) && provider.offerings.length > 0, "Provider offerings are missing.");

  requireValue(overlay?.schema === "singularity-city.economy-institution-overlay.v1", "Unsupported City institution overlay.");
  requireValue(overlay.cityId === "singularity-city", "Unexpected City identity.");
  requireValue(overlay.integrationStatus === "discovered-unplaced", "City overlay must remain unplaced until spatial placement is authored.");
  requireValue(overlay.places && typeof overlay.places === "object", "City place overlay is missing.");

  const ids = provider.offerings.map(item => item.id);
  requireValue(new Set(ids).size === ids.length, "Economy offering IDs must be unique.");
  const overlayIds = Object.keys(overlay.places);
  requireValue(overlayIds.length === ids.length && ids.every(id => Object.hasOwn(overlay.places, id)),
    "City place overlay must map every provider offering exactly once.");

  const offerings = provider.offerings.map(item => {
    requireValue(typeof item.id === "string" && /^institution\.[a-z0-9.-]+$/.test(item.id), "Invalid Economy offering ID.");
    requireValue(Number.isInteger(item.revision) && item.revision > 0, `Invalid offering revision: ${item.id}`);
    requireValue(typeof item.name === "string" && item.name.trim().length > 0, `Missing offering name: ${item.id}`);
    requireValue(Object.hasOwn(kinds, item.kind), `Unknown offering kind: ${item.kind}`);
    requireValue(Object.hasOwn(offeringMaturities, item.maturity), `Unknown offering maturity: ${item.maturity}`);
    requireValue(item.provenance?.sourceRepository === provider.provider, `Unexpected source repository: ${item.id}`);
    requireValue(typeof item.provenance.sourceArtifact === "string" && item.provenance.sourceArtifact.length > 0, `Missing source artifact: ${item.id}`);
    requireValue(/^[a-f0-9]{40}$/.test(item.provenance.sourceRevision), `Invalid evidence revision: ${item.id}`);
    requireValue(Array.isArray(item.capabilities) && item.capabilities.length > 0, `Missing capabilities: ${item.id}`);
    requireValue(item.capabilities.every(capability =>
      typeof capability.capabilityId === "string" &&
      Object.hasOwn(capabilityMaturities, capability.maturity) &&
      typeof capability.evidence === "string" && capability.evidence.length > 0),
      `Invalid capability declaration: ${item.id}`);
    requireValue(Array.isArray(item.supportedIntents) && item.supportedIntents.length > 0 &&
      item.supportedIntents.every(intent => Object.hasOwn(intents, intent)),
      `Invalid supported intent: ${item.id}`);
    requireValue(Array.isArray(item.authorizationRequirements) &&
      item.authorizationRequirements.every(requirement => Object.hasOwn(authorization, requirement)),
      `Invalid authorization requirement: ${item.id}`);

    const place = overlay.places[item.id];
    requireValue(typeof place?.cityPlaceId === "string" && /^[a-z0-9-]+$/.test(place.cityPlaceId),
      `Missing City place identity: ${item.id}`);
    requireValue(typeof place.cityBuildingId === "string" && /^[a-z0-9-]+$/.test(place.cityBuildingId),
      `Missing City building identity: ${item.id}`);
    requireValue(place.integrationStatus === "discovered-unplaced",
      `City placement status must remain discovered-unplaced: ${item.id}`);

    const mappedAuthorization = item.authorizationRequirements.map(value => authorization[value]);
    if (item.kind === "personalVault") {
      requireValue(vaultPrerequisites.every(value => mappedAuthorization.includes(value)),
        "Personal Gold Vaults require all trusted-host prerequisites.");
    }

    const result = {
      id: item.id,
      name: item.name,
      kind: kinds[item.kind],
      revision: item.revision,
      maturity: offeringMaturities[item.maturity],
      cityPlaceId: place.cityPlaceId,
      integrationStatus: place.integrationStatus,
      capabilities: item.capabilities.map(capability => capability.capabilityId),
      capabilityEvidence: item.capabilities.map(capability => ({
        capabilityId: capability.capabilityId,
        maturity: capabilityMaturities[capability.maturity],
        evidence: capability.evidence
      })),
      supportedIntents: item.supportedIntents.map(value => intents[value]),
      authorizationRequirements: mappedAuthorization,
      economyProvenance: {
        sourceRepository: item.provenance.sourceRepository,
        sourceArtifact: item.provenance.sourceArtifact,
        sourceRevision: item.provenance.sourceRevision
      }
    };
    if (item.kind === "personalVault") result.accessPolicy = "deny-until-host-authorized";
    result.cityBuildingId = place.cityBuildingId;
    return result;
  });

  const placeIds = offerings.map(item => item.cityPlaceId);
  requireValue(new Set(placeIds).size === placeIds.length, "City place identities must be unique.");
  const buildingIds = offerings.map(item => item.cityBuildingId);
  requireValue(new Set(buildingIds).size === buildingIds.length, "City building identities must be unique.");

  return {
    schema: "singularity-city.economy-institution-discovery.v1",
    cityId: overlay.cityId,
    integrationStatus: overlay.integrationStatus,
    source: {
      repository,
      artifact: "InstitutionOfferingCatalogExport.Create",
      artifactPath: providerArtifact,
      revision: provider.providerRevision,
      contractPath: providerContract,
      schemaPath: "schemas/institution-offerings.v1.schema.json"
    },
    ownership: overlay.ownership,
    offerings,
    limitations: overlay.limitations
  };
}

async function main() {
  const root = new URL("../", import.meta.url);
  const provider = JSON.parse(await readFile(new URL("../data/economy/provider-institution-offerings.v1.json", import.meta.url), "utf8"));
  const overlay = JSON.parse(await readFile(new URL("../data/economy/institution-city-overlay.v1.json", import.meta.url), "utf8"));
  const discovery = buildEconomyInstitutionDiscovery(provider, overlay);
  await writeFile(new URL("../data/economy/institution-offerings.v1.json", import.meta.url),
    JSON.stringify(discovery, null, 2) + "\n", "utf8");
  process.stdout.write(`Generated ${discovery.offerings.length} City institution projections from Economy commit ${provider.providerRevision}.\n`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main();
}
