const root = document.querySelector("#regional-place-register");
const growthRoot = document.querySelector("#regional-growth-sequence");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function renderPlace(place) {
  const card = element("article", "place-record");
  const top = element("div", "place-record-top");
  top.append(element("span", "place-kind", place.kind.replaceAll("-", " ")));
  top.append(element("span", "place-status", place.classification));
  card.append(top);
  card.append(element("h3", "", place.name));
  card.append(element("p", "place-description", place.description));
  card.append(element("code", "place-id", place.id));
  const meta = element("p", "place-meta", `Scale: ${place.scale} · Schematic position: ${place.position.x}, ${place.position.y}`);
  card.append(meta);
  const relations = element("p", "place-relations");
  relations.append(element("strong", "", "Proposed connections: "));
  relations.append(document.createTextNode(place.connectsTo.join(" · ")));
  card.append(relations);
  const dependencies = element("p", "place-dependencies");
  dependencies.append(element("strong", "", "Prerequisites: "));
  dependencies.append(document.createTextNode(place.dependencies.join(" · ")));
  card.append(dependencies);
  card.append(element("p", "place-evidence", `Evidence: ${place.evidence}`));
  return card;
}

function validatePlan(plan) {
  if (plan.schemaVersion !== "1.0.0" || plan.planId !== "singularity-city.regional-plan") {
    throw new Error("Unsupported regional plan identity or schema version.");
  }
  if (plan.coordinateSpace.georeferenced !== false || plan.provenance.classification !== "authored-concept") {
    throw new Error("The regional concept must remain explicitly un-georeferenced and proposed.");
  }
  const ids = new Set();
  for (const place of plan.places) {
    if (!place.id || ids.has(place.id)) throw new Error("Regional place IDs must be present and unique.");
    ids.add(place.id);
    for (const relation of place.connectsTo) {
      if (!plan.places.some(candidate => candidate.id === relation)) {
        throw new Error(`Unknown regional place relationship: ${relation}`);
      }
    }
  }
  return plan;
}

async function loadRegionalPlan() {
  if (!root || !growthRoot) return;
  try {
    const response = await fetch("assets/data/regional-plan.v1.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Regional plan request failed: ${response.status}`);
    const plan = validatePlan(await response.json());
    const fragment = document.createDocumentFragment();
    for (const place of plan.places) fragment.append(renderPlace(place));
    root.replaceChildren(fragment);
    const growth = document.createDocumentFragment();
    for (const stage of plan.growthStages) {
      const item = element("article", "growth-stage");
      item.append(element("span", "place-status", stage.classification));
      item.append(element("h3", "", stage.name));
      item.append(element("p", "", stage.spatialChange));
      growth.append(item);
    }
    growthRoot.replaceChildren(growth);
    const status = document.querySelector("#regional-model-status");
    if (status) status.textContent = `Model ${plan.revision} · schema ${plan.schemaVersion} · ${plan.places.length} proposed places · not georeferenced`;
  } catch (error) {
    root.replaceChildren(element("p", "model-error", `The regional model could not be loaded: ${error.message}`));
  }
}

loadRegionalPlan();
