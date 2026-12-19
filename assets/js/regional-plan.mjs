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
  card.id = `place-${place.id}`;
  const top = element("div", "place-record-top");
  top.append(element("span", "place-kind", place.kind.replaceAll("-", " ")));
  top.append(element("span", "place-status", place.classification));
  card.append(top);
  card.append(element("h3", "", place.name));
  card.append(element("p", "place-description", place.description));
  card.append(element("code", "place-id", place.id));
  card.append(element("p", "place-meta", `Scale: ${place.scale} · Schematic position: ${place.position.x}, ${place.position.y}`));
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

const svgNS = "http://www.w3.org/2000/svg";
const labelOffsets = {
  "city.founding-landing": { dx: 0, dy: -15, anchor: "middle" },
  "city.civic-quarter": { dx: 14, dy: -10, anchor: "start" },
  "city.workshop-campus": { dx: 13, dy: -10, anchor: "start" },
  "city.research-commons": { dx: 13, dy: -10, anchor: "start" },
  "city.habitat-reserve": { dx: 13, dy: -7, anchor: "start" },
  "city.transit-nexus": { dx: 13, dy: -9, anchor: "start" },
  "city.orbital-gateway": { dx: -13, dy: -10, anchor: "end" }
};

function svgElement(tag, attributes = {}, label = "") {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  if (label) node.textContent = label;
  return node;
}

function renderMap(plan) {
  const svg = document.querySelector("#regional-map-overlay");
  if (!svg) return;
  const fragment = document.createDocumentFragment();
  const places = new Map(plan.places.map(place => [place.id, place]));
  const edges = new Set();
  for (const place of plan.places) {
    for (const targetId of place.connectsTo) {
      const edge = [place.id, targetId].sort().join("|");
      if (edges.has(edge)) continue;
      edges.add(edge);
      const target = places.get(targetId);
      fragment.append(svgElement("line", {
        x1: place.position.x, y1: place.position.y,
        x2: target.position.x, y2: target.position.y,
        class: "relation",
        "aria-label": `Proposed relationship: ${place.name} to ${target.name}`
      }));
    }
  }
  for (const place of plan.places) {
    const group = svgElement("g", {
      tabindex: "0",
      role: "button",
      "aria-label": `Focus place record: ${place.name}`,
      "data-place-id": place.id
    });
    group.append(svgElement("circle", {
      cx: place.position.x, cy: place.position.y, r: 8,
      class: `place-marker ${place.kind}`
    }));
    const offset = labelOffsets[place.id] ?? { dx: 12, dy: -10, anchor: "start" };
    group.append(svgElement("text", {
      x: place.position.x + offset.dx,
      y: place.position.y + offset.dy,
      "text-anchor": offset.anchor,
      class: "place-label"
    }, place.name));
    const focusRecord = () => {
      const record = document.getElementById(`place-${place.id}`);
      if (record) {
        record.scrollIntoView({ behavior: "smooth", block: "center" });
        record.setAttribute("tabindex", "-1");
        record.focus({ preventScroll: true });
      }
    };
    group.addEventListener("click", focusRecord);
    group.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        focusRecord();
      }
    });
    fragment.append(group);
  }
  svg.replaceChildren(fragment);
}

function validatePlan(plan) {
  if (!plan || plan.schemaVersion !== "1.0.0" || plan.planId !== "singularity-city.regional-plan") {
    throw new Error("Unsupported regional plan identity or schema version.");
  }
  if (!plan.coordinateSpace || plan.coordinateSpace.kind !== "schematic-normalized" ||
      plan.coordinateSpace.georeferenced !== false ||
      !Number.isFinite(plan.coordinateSpace.extent?.width) ||
      !Number.isFinite(plan.coordinateSpace.extent?.height) ||
      plan.coordinateSpace.extent.width <= 0 || plan.coordinateSpace.extent.height <= 0) {
    throw new Error("The regional plan requires a bounded, explicitly non-georeferenced coordinate space.");
  }
  if (plan.status !== "proposed" || plan.provenance?.authority !== "SingularityCity" ||
      plan.provenance?.classification !== "authored-concept" ||
      !["not-reviewed-or-accepted", "reviewed-not-accepted", "accepted"].includes(plan.provenance?.storyBuilderCanon)) {
    throw new Error("The regional concept provenance or maturity declaration is invalid.");
  }
  if (!Array.isArray(plan.places) || plan.places.length === 0) {
    throw new Error("The regional plan must contain at least one place.");
  }
  const ids = new Set();
  for (const place of plan.places) {
    if (!place || typeof place.id !== "string" || !/^[a-z0-9][a-z0-9.-]+$/.test(place.id) ||
        ids.has(place.id) || typeof place.name !== "string" || !place.name.trim() ||
        typeof place.description !== "string" || !place.description.trim() ||
        typeof place.evidence !== "string" || !place.evidence.trim()) {
      throw new Error("Regional place records require unique stable IDs and descriptive provenance.");
    }
    ids.add(place.id);
    const { x, y } = place.position ?? {};
    if (!Number.isFinite(x) || !Number.isFinite(y) ||
        x < 0 || x > plan.coordinateSpace.extent.width ||
        y < 0 || y > plan.coordinateSpace.extent.height) {
      throw new Error(`Place ${place.id} is outside the declared schematic coordinate space.`);
    }
    if (!Array.isArray(place.connectsTo) || new Set(place.connectsTo).size !== place.connectsTo.length ||
        place.connectsTo.includes(place.id) || !Array.isArray(place.dependencies)) {
      throw new Error(`Place ${place.id} has an invalid relationship or dependency collection.`);
    }
  }
  for (const place of plan.places) {
    for (const relation of place.connectsTo) {
      if (!ids.has(relation)) throw new Error(`Unknown regional place relationship: ${relation}`);
    }
  }
  const expectedStages = ["arrival", "first-footprint", "colony", "town", "city", "megacity", "gigacity", "singularity"];
  if (!Array.isArray(plan.growthStages) || plan.growthStages.length !== expectedStages.length) {
    throw new Error("The regional plan requires the eight declared illustrative growth stages.");
  }
  let previousProgress = -1;
  for (const [index, stage] of plan.growthStages.entries()) {
    if (stage.id !== expectedStages[index] || stage.classification !== "illustrative" ||
        typeof stage.captionTitle !== "string" || !stage.captionTitle.trim() ||
        typeof stage.spatialChange !== "string" || !stage.spatialChange.trim() ||
        !Number.isFinite(stage.progress) || stage.progress <= previousProgress || stage.progress > 1) {
      throw new Error("Growth stages must preserve the ordered, illustrative chronology contract.");
    }
    previousProgress = stage.progress;
  }
  const presentation = plan.genesisPresentation;
  if (presentation !== undefined) {
    if (presentation.classification !== "authored-presentation-massing" ||
        presentation.durationMs !== 18000 || presentation.yearSpan !== 300 ||
        !Number.isFinite(presentation.world?.width) || !Number.isFinite(presentation.world?.height) ||
        !Array.isArray(presentation.centers) || presentation.centers.length !== 12) {
      throw new Error("The optional Genesis presentation extension is malformed.");
    }
    const centerIds = new Set();
    for (const center of presentation.centers) {
      if (!center.id || centerIds.has(center.id) ||
          ![center.x, center.y, center.phase, center.radius, center.density, center.height].every(Number.isFinite) ||
          center.x < 0 || center.x > presentation.world.width ||
          center.y < 0 || center.y > presentation.world.height ||
          center.phase < 0 || center.phase > 1 || center.radius <= 0 ||
          center.density < 0 || center.density > 1 || center.height <= 0) {
        throw new Error("Genesis presentation centers require unique IDs and bounded massing values.");
      }
      centerIds.add(center.id);
    }
  }
  return plan;
}

async function loadRegionalPlan() {
  if (!root || !growthRoot) return;
  const status = document.querySelector("#regional-model-status");
  try {
    const response = await fetch("assets/data/regional-plan.v1.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Regional plan request failed: ${response.status}`);
    const plan = validatePlan(await response.json());
    renderMap(plan);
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
    if (status) status.textContent = `Model ${plan.revision} · schema ${plan.schemaVersion} · ${plan.places.length} proposed places · not georeferenced`;
  } catch (error) {
    root.replaceChildren(element("p", "model-error", `The regional model could not be loaded: ${error.message}`));
    if (status) status.textContent = "Regional model unavailable; no map or chronology has been presented as current.";
  }
}

loadRegionalPlan();
