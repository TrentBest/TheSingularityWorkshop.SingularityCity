const sourceUrl = new URL("../../data/economy/institution-offerings.v1.json", import.meta.url);
const root = document.querySelector("#institution-grid");
const sourceLine = document.querySelector("#source-line");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function renderOffering(offering) {
  const card = element("article", offering.id === "institution.personal-vault" ? "vault" : "");
  card.dataset.offeringId = offering.id;
  card.append(element("p", "eyebrow", offering.kind.toUpperCase()));
  card.append(element("h2", "", offering.name));
  card.append(element("p", "", "Economy maturity: " + offering.maturity + ". City placement: " + offering.integrationStatus + "."));
  const meta = element("div", "meta");
  meta.append(element("span", "pill", offering.id));
  meta.append(element("span", "pill", "City anchor · " + offering.cityPlaceId));
  card.append(meta);
  card.append(element("strong", "", "Supported inspection / interaction intents"));
  const intents = element("ul", "");
  for (const intent of offering.supportedIntents) intents.append(element("li", "", intent));
  card.append(intents);
  if (offering.accessPolicy === "deny-until-host-authorized") {
    card.append(element("p", "", "Access policy: deny until host-authorized."));
    const requirements = element("ul", "");
    for (const requirement of offering.authorizationRequirements) requirements.append(element("li", "", requirement));
    card.append(element("strong", "", "Required host controls"));
    card.append(requirements);
    card.append(element("p", "", "A profile identifier is not an access credential. No vault access or custody operation is exposed here."));
  }
  return card;
}

async function load() {
  if (!root) return;
  try {
    const response = await fetch(sourceUrl);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const catalog = await response.json();
    if (catalog.schema !== "singularity-city.economy-institution-discovery.v1" || !Array.isArray(catalog.offerings)) {
      throw new Error("Unsupported institution discovery contract");
    }
    sourceLine.textContent = "SOURCE " + catalog.source.repository + " · " + catalog.source.artifact + " · " + catalog.source.revision;
    root.replaceChildren(...catalog.offerings.map(renderOffering));
  } catch (error) {
    root.replaceChildren(element("p", "", "Institution register unavailable: " + error.message));
    if (sourceLine) sourceLine.textContent = "SOURCE COULD NOT BE LOADED";
  }
}

load();
