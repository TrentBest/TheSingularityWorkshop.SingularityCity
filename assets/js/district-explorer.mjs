import { transformSpatialPoint } from "./spatial-transform.mjs";

const blueprintUrl = "data/city-blueprint.json";
const districtCatalogUrl = "data/districts/catalog.json";
const requested = new URLSearchParams(location.search).get("district") || "civic";
const svgNS = "http://www.w3.org/2000/svg";
const $ = id => document.getElementById(id);
const svg = (name, attrs = {}) => {
  const node = document.createElementNS(svgNS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
};

let district;
let position = { x: 450, y: 295 };
const keys = new Set();
let last = 0;
let landmarks = [];

function insideDistrict(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    const crosses = ((yi > point.y) !== (yj > point.y)) &&
      (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (crosses) inside = !inside;
  }
  return inside;
}

function render(blueprint, districtCatalog, districtModel, districtTransform) {
  const record = districtCatalog.districts.find(item => item.id === requested) ||
    districtCatalog.districts.find(item => item.id === "civic");
  district = blueprint.districts.find(item => item.id === record?.id);
  if (!record || !district) throw new Error("District identity is missing from the blueprint or district catalog.");

  document.title = district.name + " | District Explorer";
  const streetLink = $("street-link"), isoLink = $("iso-link");
  if (streetLink) streetLink.href = "street.html?district=" + encodeURIComponent(district.id);
  if (isoLink) isoLink.href = "isometric.html?district=" + encodeURIComponent(district.id);
  $("district-title").textContent = district.name;
  $("hud-district").textContent = district.name;
  $("district-id").textContent = district.id;
  $("district-summary").textContent = record.description;

  const center = district.polygon.reduce((sum, point) =>
    [sum[0] + point[0] / district.polygon.length, sum[1] + point[1] / district.polygon.length], [0, 0]);
  position = { x: center[0], y: center[1] };
  landmarks = [];

  const xs = district.polygon.map(point => point[0]);
  const ys = district.polygon.map(point => point[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const pad = 55;
  $("world").setAttribute("viewBox", [minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2].join(" "));

  $("world-districts").replaceChildren();
  for (const item of blueprint.districts) {
    $("world-districts").append(svg("polygon", {
      points: item.polygon.map(point => point.join(",")).join(" "),
      fill: item.id === district.id ? "#416b45" : "#1b302f",
      stroke: item.id === district.id ? "#d4bd76" : "#47615a",
      "stroke-width": item.id === district.id ? 5 : 2,
      opacity: item.id === district.id ? 1 : .55
    }));
  }

  $("world-routes").replaceChildren();
  for (const route of blueprint.routes) {
    const points = route.points.map(point => point.join(",")).join(" ");
    $("world-routes").append(svg("polyline", {
      points, fill: "none", stroke: "#8d8a70",
      "stroke-width": route.kind === "transit" ? 15 : 10,
      "stroke-linecap": "square", opacity: .75
    }));
    $("world-routes").append(svg("polyline", {
      points, fill: "none", stroke: "#d2c79c", "stroke-width": 2,
      "stroke-dasharray": "8 10", opacity: .7
    }));
  }

  $("world-buildings").replaceChildren();
  if (record.modelPath && districtModel && districtTransform) {
    if (districtTransform.sourceFrame.id !== districtModel.district.coordinateSpace.frameId ||
        districtTransform.targetFrame.id !== blueprint.coordinateSpace.frameId) {
      throw new Error("District spatial transform frame identities do not match their source and target models.");
    }
    const mapPoint = point => transformSpatialPoint(point, districtTransform);
    const buildings = new Map(districtModel.buildings.map(building => [building.id, building]));
    for (const parcel of districtModel.parcels) {
      for (const buildingId of parcel.buildingIds || []) {
        const building = buildings.get(buildingId);
        if (!building) continue;
        const geometry = parcel.geometry;
        const first = mapPoint({ x: geometry.x, y: geometry.y });
        const lastPoint = mapPoint({ x: geometry.x + geometry.width, y: geometry.y + geometry.height });
        const x = first.x, y = first.y;
        const width = lastPoint.x - first.x, height = lastPoint.y - first.y;
        const insetX = 5 * width / geometry.width, insetY = 5 * height / geometry.height;
        const group = svg("g", { "data-building": building.id, role: "img", "aria-label": building.name });
        group.append(svg("rect", { x, y, width, height, fill: "#9a8d67", stroke: "#f0d99a", "stroke-width": 3, rx: 3 }));
        group.append(svg("rect", {
          x: x + insetX, y: y + insetY, width: width - 2 * insetX, height: height - 2 * insetY,
          fill: "#526c59", stroke: "#243e35", "stroke-width": 2
        }));
        const label = svg("text", {
          x: x + width / 2, y: y + height / 2 + 3, fill: "#fff1bd",
          "font-size": Math.max(8, 10 * Math.min(width / geometry.width, height / geometry.height)),
          "text-anchor": "middle"
        });
        label.textContent = building.name;
        group.append(label);
        $("world-buildings").append(group);
        landmarks.push({
          x: x + width / 2, y: y + height / 2, name: building.name,
          buildingId: building.id, rooms: building.rooms.length
        });
      }
    }
    $("district-summary").textContent = "Connected City model: " + landmarks.length +
      " authored buildings, linked to parcels and room records. Walk to a building and press Enter to enter its floor plan.";
  } else {
    const grid = district.parcelGrid;
    for (let row = 0; row < grid.rows; row++) {
      for (let column = 0; column < grid.columns; column++) {
        const seed = (blueprint.generation.seed + row * 13 + column * 7 + district.id.length * 19) % 100;
        if (seed / 100 > grid.occupancy) continue;
        const x = grid.origin[0] + column * (grid.width + grid.gap);
        const y = grid.origin[1] + row * (grid.height + grid.gap);
        const group = svg("g");
        group.append(svg("rect", { x, y, width: grid.width, height: grid.height, fill: "#9a8d67", stroke: "#d9c58c", "stroke-width": 2, rx: 2 }));
        group.append(svg("rect", { x: x + 5, y: y + 5, width: grid.width - 10, height: grid.height - 10, fill: "#5d6c58", stroke: "#334b40", "stroke-width": 2 }));
        const landmark = { x: x + grid.width / 2, y: y + grid.height / 2, name: "Illustrative structure " + String(landmarks.length + 1).padStart(2, "0") };
        if (insideDistrict(landmark, district.polygon)) {
          landmarks.push(landmark);
          const sign = svg("text", { x: landmark.x, y: landmark.y + 3, fill: "#f5e7b0", "font-size": 8, "text-anchor": "middle" });
          sign.textContent = String(landmarks.length).padStart(2, "0");
          group.append(sign);
        }
        $("world-buildings").append(group);
      }
    }
    $("district-summary").textContent = record.modelStatus === "blueprint-only"
      ? "Blueprint-only district: numbered structures are generated presentation markers, not authored buildings or connected simulation entities."
      : "District presentation markers are illustrative; inspect the district catalog for model evidence status.";
  }

  $("world-decor").replaceChildren();
  for (let i = 0; i < 32; i++) {
    const x = (i * 137 + district.id.length * 41) % 880 + 10;
    const y = (i * 83 + district.id.length * 67) % 570 + 10;
    if (Math.abs(x - position.x) < 55 && Math.abs(y - position.y) < 55) continue;
    $("world-decor").append(svg("circle", {
      cx: x, cy: y, r: i % 4 === 0 ? 8 : 4,
      fill: i % 4 === 0 ? "#3c8050" : "#6e9650", stroke: "#a1b96a", "stroke-width": 1
    }));
  }
  drawPlayer();
  updateHud();
}

function drawPlayer() {
  const root = $("world-player");
  root.replaceChildren();
  const group = svg("g", { transform: "translate(" + position.x + " " + position.y + ")", "aria-label": "Player" });
  group.append(svg("ellipse", { cx: 0, cy: 10, rx: 13, ry: 6, fill: "#101a18", opacity: .5 }));
  group.append(svg("rect", { x: -9, y: -12, width: 18, height: 20, fill: "#315d9a", stroke: "#c5d5eb", "stroke-width": 2, rx: 2 }));
  group.append(svg("rect", { x: -7, y: -21, width: 14, height: 12, fill: "#d8b78a", stroke: "#473c31", "stroke-width": 2, rx: 2 }));
  group.append(svg("rect", { x: -8, y: -23, width: 16, height: 6, fill: "#6b4c2c" }));
  group.append(svg("rect", { x: -10, y: 6, width: 7, height: 9, fill: "#57432d" }));
  group.append(svg("rect", { x: 3, y: 6, width: 7, height: 9, fill: "#57432d" }));
  root.append(group);
}

function updateHud() {
  $("hud-position").textContent = Math.round(position.x) + ", " + Math.round(position.y);
  $("district-coordinates").textContent = Math.round(position.x) + " / " + Math.round(position.y);
}

function move(deltaTime) {
  const speed = 125 * deltaTime;
  let dx = 0, dy = 0;
  if (keys.has("ArrowLeft") || keys.has("a")) dx--;
  if (keys.has("ArrowRight") || keys.has("d")) dx++;
  if (keys.has("ArrowUp") || keys.has("w")) dy--;
  if (keys.has("ArrowDown") || keys.has("s")) dy++;
  if (dx && dy) { dx *= .707; dy *= .707; }
  const next = { x: position.x + dx * speed, y: position.y + dy * speed };
  if (insideDistrict(next, district.polygon)) position = next;
  drawPlayer();
  updateHud();
}

function loop(time) {
  const deltaTime = Math.min(.05, (time - last) / 1000 || 0);
  last = time;
  move(deltaTime);
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", event => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
  keys.add(event.key);
  if (event.key === "Enter") {
    const nearest = landmarks.map(item => ({ ...item, distance: Math.hypot(item.x - position.x, item.y - position.y) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest && nearest.distance < 55 && nearest.buildingId) {
      location.href = "building.html?district=" + encodeURIComponent(district.id) + "&building=" + encodeURIComponent(nearest.buildingId);
    } else {
      $("district-summary").textContent = nearest && nearest.distance < 55
        ? "You inspect " + nearest.name + ". This landmark is illustrative; its interior is not yet modeled."
        : "Walk closer to a building and press Enter to enter it.";
    }
  }
});
window.addEventListener("keyup", event => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());
document.querySelectorAll("[data-move]").forEach(button => {
  const key = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[button.dataset.move];
  button.addEventListener("pointerdown", event => { event.preventDefault(); keys.add(key); });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(type, () => keys.delete(key));
});
$("atlas-return").addEventListener("click", () => location.href = "atlas.html");

const loadJson = async path => {
  const response = await fetch(path);
  if (!response.ok) throw new Error("City data unavailable: " + path);
  return response.json();
};
loadJson(blueprintUrl).then(async blueprint => {
  const districtCatalog = await loadJson(districtCatalogUrl);
  if (districtCatalog.blueprintFrameId !== blueprint.coordinateSpace.frameId) {
    throw new Error("District catalog blueprint frame does not match the City blueprint.");
  }
  const record = districtCatalog.districts.find(item => item.id === requested) ||
    districtCatalog.districts.find(item => item.id === "civic");
  let model = null, transform = null;
  if (record?.modelPath) {
    [model, transform] = await Promise.all([loadJson(record.modelPath), loadJson(record.spatialTransformPath)]);
  }
  render(blueprint, districtCatalog, model, transform);
  requestAnimationFrame(loop);
}).catch(error => {
  $("district-title").textContent = "District unavailable";
  $("district-summary").textContent = error.message;
});
