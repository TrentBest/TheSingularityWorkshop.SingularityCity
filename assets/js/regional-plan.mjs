import { validateRegionalPlan } from "./regional-plan-contract.mjs";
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

async function loadRegionalPlan() {
  if (!root || !growthRoot) return;
  const status = document.querySelector("#regional-model-status");
  try {
    const response = await fetch("assets/data/regional-plan.v1.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Regional plan request failed: ${response.status}`);
    const plan = validateRegionalPlan(await response.json());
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
