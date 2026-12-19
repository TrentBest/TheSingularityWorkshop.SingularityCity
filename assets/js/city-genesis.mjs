const canvas = document.querySelector("#genesis-world");
const ctx = canvas.getContext("2d", { alpha: false });
const chooser = document.querySelector("#manifestation-choice");
const skip = document.querySelector("#skip-genesis");
const replay = document.querySelector("#replay-genesis");
const duration = 42000;
let start = performance.now();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let finished = false;
let frame = 0;
let pixelRatio = 1;

document.body.classList.add("genesis-playing");

const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};


const caption = document.querySelector("#genesis-caption");
const fallbackStoryBeats = [
  { at: 0, title: "THE ARRIVAL", detail: "A colony ship descends toward the place that will become home." },
  { at: 0.12, title: "THE FIRST FOOTPRINT", detail: "A landing field, temporary habitats and the first shared systems." },
  { at: 0.25, title: "THE COLONY", detail: "New arrivals build homes, workshops, food systems and a commons." },
  { at: 0.4, title: "THE TOWN", detail: "A market, civic square, bridges and streets bind a growing community." },
  { at: 0.55, title: "THE CITY", detail: "Districts, institutions, transit and public landscapes take shape." },
  { at: 0.7, title: "THE MEGACITY", detail: "Several centers rise along high-capacity movement corridors." },
  { at: 0.84, title: "THE GIGACITY", detail: "A constellation of cities, arcologies and living landscapes connects." },
  { at: 0.95, title: "SINGULARITY CITY", detail: "A civilization-scale world, still becoming." }
];
let storyBeats = fallbackStoryBeats;

async function loadAuthoredChronology() {
  const response = await fetch("assets/data/regional-plan.v1.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Regional City snapshot could not be loaded: " + response.status);
  const plan = await response.json();
  if (plan.schemaVersion !== "1.0.0" || plan.planId !== "singularity-city.regional-plan" ||
      !Array.isArray(plan.growthStages) || plan.growthStages.length !== 8) {
    throw new TypeError("Regional City snapshot does not satisfy the eight-era Genesis contract.");
  }
  let previous = -1;
  storyBeats = plan.growthStages.map(stage => {
    if (typeof stage.captionTitle !== "string" || !stage.captionTitle.trim() ||
        typeof stage.spatialChange !== "string" || !stage.spatialChange.trim() ||
        !Number.isFinite(stage.progress) || stage.progress < 0 || stage.progress > 1 ||
        stage.progress <= previous) {
      throw new TypeError("Regional City growth stages require ordered progress, captions and spatial descriptions.");
    }
    previous = stage.progress;
    return { at: stage.progress, title: stage.captionTitle, detail: stage.spatialChange };
  });
  const presentation = plan.genesisPresentation;
  if (!presentation || presentation.classification !== "authored-presentation-massing" ||
      presentation.durationMs !== duration || presentation.yearSpan !== 300 ||
      presentation.centers?.length !== 12 || presentation.formsPerCenter !== 520) {
    throw new TypeError("Regional City snapshot does not satisfy the Genesis presentation contract.");
  }
  const centerIds = new Set();
  for (const center of presentation.centers) {
    if (!center.id || centerIds.has(center.id) || ![center.x,center.y,center.phase,center.radius,center.density,center.height].every(Number.isFinite)) {
      throw new TypeError("Genesis centers require unique IDs and finite spatial/massing values.");
    }
    centerIds.add(center.id);
  }
  CITY_WORLD = presentation.world;
  CITY_CENTERS = presentation.centers;
  CITY_BUILDINGS = buildCityBuildings(CITY_CENTERS, presentation.formsPerCenter);
  updateStoryBeat(Math.min(1, (performance.now() - start) / duration));
}
loadAuthoredChronology().catch(error => {
  console.warn("Using the deterministic Genesis fallback chronology.", error);
});
let activeBeat = -1;
function updateStoryBeat(progress) {
  const index = storyBeats.reduce((found, beat, i) => progress >= beat.at ? i : found, 0);
  if (index === activeBeat || !caption) return;
  activeBeat = index;
  const beat = storyBeats[index];
  caption.querySelector("strong").textContent = beat.title;
  caption.querySelector("span").textContent = beat.detail;
  caption.classList.remove("is-changing");
  void caption.offsetWidth;
  caption.classList.add("is-changing");
}

function drawCloudLayers(w, h, progress, now, visibility = 1) {
  if (visibility <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = visibility * 0.46;
  for (let layer = 0; layer < 3; layer++) {
    const y = h * (0.17 + layer * 0.095);
    const drift = (now * (0.003 + layer * 0.0012)) % (w * 1.4);
    for (let i = -1; i < 4; i++) {
      const x = i * w * 0.42 + drift - w * 0.35;
      const cloud = ctx.createLinearGradient(x, y, x + w * 0.34, y + h * 0.025);
      cloud.addColorStop(0, "rgba(230,239,231,0)");
      cloud.addColorStop(0.48, layer === 0 ? "rgba(235,224,207,.2)" : "rgba(169,205,211,.14)");
      cloud.addColorStop(1, "rgba(230,239,231,0)");
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.16, y, w * 0.18, h * (0.012 + layer * 0.003), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const shaft = ctx.createLinearGradient(w * 0.72, h * 0.22, w * 0.38, h * 0.72);
  shaft.addColorStop(0, "rgba(255,225,177,.12)");
  shaft.addColorStop(1, "rgba(255,225,177,0)");
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(w * 0.69, h * 0.2);
  ctx.lineTo(w * 0.77, h * 0.2);
  ctx.lineTo(w * 0.53, h * 0.78);
  ctx.lineTo(w * 0.42, h * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawForestCanopy(w, h, now) {
  ctx.save();
  for (let i = 0; i < 52; i++) {
    const x = (i / 51) * w;
    const base = h * (0.89 + rand(i + 2410) * 0.075);
    const crown = h * (0.025 + rand(i + 2510) * 0.055);
    const sway = Math.sin(now * 0.00035 + i * 1.7) * w * 0.0015;
    ctx.fillStyle = ["#102f29", "#173c30", "#234b38"][i % 3];
    ctx.beginPath();
    ctx.moveTo(x + sway, base);
    ctx.lineTo(x - crown * 0.55 + sway, base - crown * 0.72);
    ctx.lineTo(x + sway, base - crown * 1.5);
    ctx.lineTo(x + crown * 0.58 + sway, base - crown * 0.68);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The Genesis finale is a regional aerial manifestation, not a single skyline.
// These deterministic centers and structures are authored cinematic massing;
// they are not authoritative parcels, surveyed geography, or a growth solver.
let CITY_WORLD = { width: 2600, height: 1500, founding: { x: 1290, y: 760 } };
let CITY_CENTERS = [
  { id: "founding", x: 1290, y: 760, phase: 0.02, radius: 235, density: 0.72, height: 0.35 },
  { id: "workshop", x: 850, y: 840, phase: 0.34, radius: 300, density: 0.82, height: 0.46 },
  { id: "civic", x: 1080, y: 470, phase: 0.43, radius: 315, density: 0.88, height: 0.78 },
  { id: "research", x: 1510, y: 420, phase: 0.52, radius: 280, density: 0.76, height: 0.9 },
  { id: "waterfront", x: 1780, y: 820, phase: 0.59, radius: 325, density: 0.7, height: 0.58 },
  { id: "north", x: 1320, y: 190, phase: 0.66, radius: 350, density: 0.78, height: 0.72 },
  { id: "west", x: 440, y: 550, phase: 0.71, radius: 310, density: 0.68, height: 0.48 },
  { id: "east", x: 2150, y: 510, phase: 0.73, radius: 330, density: 0.82, height: 0.92 },
  { id: "south", x: 1320, y: 1230, phase: 0.77, radius: 300, density: 0.76, height: 0.62 },
  { id: "arcology", x: 1910, y: 1120, phase: 0.83, radius: 285, density: 0.9, height: 1.0 },
  { id: "greenbelt", x: 620, y: 1170, phase: 0.86, radius: 245, density: 0.46, height: 0.32 },
  { id: "gateway", x: 2350, y: 180, phase: 0.91, radius: 205, density: 0.54, height: 0.76 }
];
function buildCityBuildings(centers, formsPerCenter) {
  return centers.flatMap((center, district) =>
    Array.from({ length: formsPerCenter }, (_, index) => {
      const seed = district * 1000 + index;
      const angle = rand(seed + 31) * Math.PI * 2;
      const radial = Math.sqrt(rand(seed + 71));
      const spread = center.radius * radial * (1.12 - center.density * 0.18);
      const industrial = district === 1 || (district === 4 && rand(seed + 91) > 0.7);
      const landmark = rand(seed + 111) > 0.982;
      return {
        x: center.x + Math.cos(angle) * spread,
        y: center.y + Math.sin(angle) * spread * 0.68,
        phase: Math.min(0.985, center.phase + radial * 0.13 + rand(seed + 151) * 0.12),
        width: 5 + rand(seed + 181) * (industrial ? 13 : 10),
        depth: 4 + rand(seed + 211) * (industrial ? 10 : 8),
        height: (3 + rand(seed + 241) * 15) * center.height * (landmark ? 2.5 : 1),
        hue: rand(seed + 271),
        industrial,
        landmark,
        profile: Math.floor(rand(seed + 301) * 5)
      };
    })
  ).sort((a, b) => a.y - b.y);
}
let CITY_BUILDINGS = buildCityBuildings(CITY_CENTERS, 520);
function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function polygon(points, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawNature(w, h, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#6b9aa9");
  sky.addColorStop(0.48, "#c4c9b0");
  sky.addColorStop(1, "#243e39");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const sun = ctx.createRadialGradient(w * 0.72, h * 0.28, 2, w * 0.72, h * 0.28, h * 0.28);
  sun.addColorStop(0, "rgba(255,239,194,.72)");
  sun.addColorStop(1, "rgba(255,239,194,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);
  drawCloudLayers(w, h, t, performance.now(), 1 - Math.min(0.72, t * 0.8));

  polygon([[0,h*.55],[w*.12,h*.34],[w*.24,h*.51],[w*.4,h*.29],[w*.54,h*.5],[w*.7,h*.27],[w*.86,h*.46],[w,h*.32],[w,h],[0,h]], "#607b70");
  polygon([[0,h*.68],[w*.2,h*.53],[w*.37,h*.68],[w*.58,h*.49],[w*.78,h*.65],[w,h*.52],[w,h],[0,h]], "#385c49");

  ctx.beginPath();
  ctx.moveTo(w * 0.66, h);
  ctx.bezierCurveTo(w * 0.61, h * 0.83, w * 0.48, h * 0.8, w * 0.52, h * 0.65);
  ctx.bezierCurveTo(w * 0.57, h * 0.48, w * 0.39, h * 0.5, w * 0.38, h * 0.41);
  ctx.strokeStyle = "#75aeb0";
  ctx.lineWidth = Math.max(12, w * 0.025);
  ctx.stroke();

  // Layered foothills give the opening landscape a readable sense of distance.
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(0, h * (0.7 + layer * 0.065));
    for (let x = 0; x <= 24; x++) {
      const px = (x / 24) * w;
      const py = h * (0.67 + layer * 0.065 + Math.sin(x * 0.71 + layer * 1.9) * 0.018 + Math.sin(x * 1.63 + layer) * 0.009);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    ctx.fillStyle = ["rgba(73,105,83,.28)", "rgba(43,78,59,.45)", "rgba(25,58,43,.72)"][layer];
    ctx.fill();
  }

  for (let i = 0; i < 260; i++) {
    const x = rand(i + 9) * w;
    const y = h * (0.55 + rand(i + 71) * 0.42);
    const radius = 2 + rand(i + 99) * Math.max(3, w * 0.006);
    ctx.fillStyle = ["#193b31", "#28533c", "#456b49"][i % 3];
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  drawForestCanopy(w, h, performance.now());
}


function drawLivingSystems(progress, now) {
  if (progress < 0.32) return;
  const reveal = Math.min(1, (progress - 0.32) / 0.22);
  ctx.save();
  ctx.globalAlpha *= reveal;
  // Authored movement traces suggest inhabited districts; they are not resident records.
  for (let district = 0; district < CITY_CENTERS.length; district++) {
    const center = CITY_CENTERS[district];
    for (let person = 0; person < 34; person++) {
      const seed = district * 811 + person * 17;
      const angle = rand(seed + 9) * Math.PI * 2 + now * (0.000025 + (person % 4) * 0.000006);
      const radius = center.radius * (0.12 + rand(seed + 21) * 0.62);
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius * 0.52;
      ctx.fillStyle = person % 7 === 0 ? "rgba(255,218,151,.95)" : "rgba(115,242,221,.82)";
      ctx.beginPath();
      ctx.arc(x, y, 1.7 + rand(seed + 31) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wildlife traces follow the protected green corridors.
  for (let animal = 0; animal < 84; animal++) {
    const travel = (rand(animal + 5100) + now * (0.000006 + (animal % 3) * 0.000002)) % 1;
    const x = 80 + travel * 2410;
    const corridor = animal % 2 === 0
      ? 1040 - Math.sin(travel * Math.PI * 2) * 440
      : 1330 - Math.sin(travel * Math.PI * 2) * 90;
    const y = corridor + Math.sin(now * 0.0007 + animal) * 5;
    ctx.fillStyle = "rgba(185,218,133,.88)";
    ctx.fillRect(x, y, 3.2, 2.2);
    ctx.fillRect(x - 4, y + 1, 2.2, 1.5);
  }
  ctx.restore();
}

function drawOrbitalInfrastructure(progress, now) {
  const reveal = Math.max(0, Math.min(1, (progress - 0.78) / 0.16));
  if (reveal <= 0) return;
  ctx.save();
  ctx.globalAlpha *= reveal;
  // Conceptual orbital-transfer towers; not approved construction sites.
  const elevators = [
    { x: 2240, ground: 470, width: 26, platform: -250 },
    { x: 2415, ground: 390, width: 21, platform: -340 }
  ];
  for (const elevator of elevators) {
    const { x, ground, width, platform } = elevator;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(103,231,218,.88)";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#65e4dc";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(x - width * 0.24, ground);
    ctx.lineTo(x - width * 0.12, platform);
    ctx.moveTo(x + width * 0.24, ground);
    ctx.lineTo(x + width * 0.12, platform);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(220,231,216,.8)";
    ctx.lineWidth = 2;
    for (let deck = 0; deck < 18; deck++) {
      const y = ground - deck * ((ground - platform) / 18);
      ctx.beginPath();
      ctx.moveTo(x - width * 0.32, y);
      ctx.lineTo(x + width * 0.32, y - 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#b9d4d0";
    ctx.fillRect(x - width * 0.7, ground - 13, width * 1.4, 15);
    ctx.fillStyle = "#75e9d8";
    ctx.fillRect(x - width * 0.95, ground - 20, width * 1.9, 5);
    ctx.strokeStyle = "rgba(230,202,151,.9)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - width * 2.4, platform);
    ctx.lineTo(x + width * 2.4, platform);
    ctx.stroke();
    const liftY = platform + ((now * 0.025) % Math.abs(ground - platform));
    ctx.fillStyle = "#f4d49b";
    ctx.fillRect(x - 5, liftY, 10, 13);
  }
  ctx.strokeStyle = "rgba(112,224,217,.32)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(2328, -300, 440, 68, -0.08, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = "rgba(211,246,238,.92)";
  ctx.font = "600 20px 'DM Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("ORBITAL TRANSFER SPINES", 2328, -380);
  ctx.restore();
}

function drawCity(w, h, t, now) {
  const progress = Math.max(0, Math.min(1, (t - 0.1) / 0.82));
  const ease = progress * progress * (3 - 2 * progress);
  const baseScale = Math.min(w / CITY_WORLD.width, h / CITY_WORLD.height);
  const cameraScale = baseScale * (2.15 - 1.15 * ease);
  const cameraX = CITY_WORLD.founding.x + (1300 - CITY_WORLD.founding.x) * ease;
  const cameraY = CITY_WORLD.founding.y + (750 - CITY_WORLD.founding.y) * ease;

  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, (t - 0.08) * 5));
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(cameraScale, cameraScale);
  ctx.translate(-cameraX, -cameraY);

  // Broad terrain first: river basin, watersheds, forests and protected green
  // corridors remain visible between the polycentric urban centers.
  const ground = ctx.createLinearGradient(0, 0, CITY_WORLD.width, CITY_WORLD.height);
  ground.addColorStop(0, "#183b36");
  ground.addColorStop(0.48, "#294b3d");
  ground.addColorStop(1, "#132f35");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, CITY_WORLD.width, CITY_WORLD.height);
  for (let i = 0; i < 48; i++) {
    const x = rand(i + 1800) * CITY_WORLD.width;
    const y = rand(i + 1900) * CITY_WORLD.height;
    const rx = 35 + rand(i + 2000) * 125;
    const ry = 18 + rand(i + 2100) * 70;
    ctx.fillStyle = i % 3 === 0 ? "rgba(90,139,91,.16)" : "rgba(8,29,30,.17)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand(i + 2200) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // The watershed is a permanent organizing feature, not a decorative stripe.
  ctx.beginPath();
  ctx.moveTo(2050, -80);
  ctx.bezierCurveTo(1840, 190, 1960, 390, 1650, 570);
  ctx.bezierCurveTo(1320, 770, 1600, 930, 1270, 1110);
  ctx.bezierCurveTo(1010, 1250, 1080, 1390, 900, 1580);
  ctx.lineWidth = 104;
  ctx.strokeStyle = "#174d61";
  ctx.stroke();
  ctx.lineWidth = 62;
  ctx.strokeStyle = "#287b89";
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(153,231,224,.28)";
  ctx.stroke();

  // Protected ecological corridors are deliberately continuous through the
  // urban footprint rather than being erased as density increases.
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(112,173,105,.52)";
  ctx.lineWidth = 48;
  ctx.beginPath();
  ctx.moveTo(40, 1040);
  ctx.bezierCurveTo(520, 920, 620, 430, 1100, 350);
  ctx.bezierCurveTo(1530, 280, 1760, 80, 2510, 360);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(270, 1380);
  ctx.bezierCurveTo(780, 1190, 1450, 1390, 1880, 1320);
  ctx.bezierCurveTo(2190, 1270, 2250, 930, 2590, 880);
  ctx.stroke();
  ctx.restore();

  // Polycentric rapid-transit and freight spines connect the centers as each
  // era reaches the corresponding regional scale.
  const founding = CITY_CENTERS[0];
  for (let i = 1; i < CITY_CENTERS.length; i++) {
    const center = CITY_CENTERS[i];
    const reveal = Math.max(0, Math.min(1, (progress - center.phase + 0.12) / 0.18));
    if (!reveal) continue;
    ctx.save();
    ctx.globalAlpha *= reveal;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(founding.x, founding.y);
    ctx.quadraticCurveTo((founding.x + center.x) * 0.5 + (i % 2 ? 85 : -85),
      (founding.y + center.y) * 0.5 - 75, center.x, center.y);
    ctx.strokeStyle = "rgba(13,27,35,.88)";
    ctx.lineWidth = 26;
    ctx.stroke();
    ctx.strokeStyle = "rgba(202,187,143,.8)";
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = "rgba(92,228,218,.94)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // Local street grids grow with each center. Fine streets appear only after
  // the founding access and regional connections have reached that district.
  for (const center of CITY_CENTERS) {
    const reveal = Math.max(0, Math.min(1, (progress - center.phase + 0.08) / 0.16));
    if (!reveal) continue;
    const radius = center.radius * (0.22 + 0.78 * reveal);
    ctx.save();
    ctx.globalAlpha *= reveal * 0.76;
    ctx.strokeStyle = "rgba(181,190,164,.52)";
    ctx.lineWidth = 5;
    for (let ring = 1; ring <= 3; ring++) {
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, radius * ring / 3, radius * ring * 0.48 / 3, -0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(202,196,168,.38)";
    ctx.lineWidth = 2.4;
    for (let street = -4; street <= 4; street++) {
      const offset = street * radius * 0.17;
      ctx.beginPath();
      ctx.moveTo(center.x - radius, center.y + offset * 0.45);
      ctx.lineTo(center.x + radius, center.y - offset * 0.45);
      ctx.moveTo(center.x + offset, center.y - radius * 0.48);
      ctx.lineTo(center.x - offset, center.y + radius * 0.48);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Thousands of deterministic structures fill the districts. Their phases
  // are spread across the founding centuries, so the city expands outward and
  // develops several distinct skylines instead of growing one central tower.
  for (const building of CITY_BUILDINGS) {
    if (building.phase > progress) continue;
    const age = Math.min(1, (progress - building.phase) / 0.045);
    const height = building.height * (0.18 + 0.82 * age);
    const x = building.x;
    const y = building.y;
    const width = building.width;
    const depth = building.depth;
    const lift = height * 1.55;
    const front = building.industrial ? "#334b51" : building.hue > 0.66 ? "#47717a" : "#345665";
    const side = building.industrial ? "#1d333b" : "#1d3c4b";
    const roof = building.hue > 0.72 ? "#80b9ad" : "#78969a";
    ctx.save();
    ctx.globalAlpha *= Math.min(1, age * 1.5);
    // Shadow and three visible faces give the regional massing a legible
    // oblique 3D read even when the camera pulls back to civilization scale.
    ctx.fillStyle = "rgba(3,13,20,.34)";
    ctx.beginPath();
    ctx.moveTo(x - width * 0.5 + 8, y - depth * 0.25 + 8);
    ctx.lineTo(x + width * 0.5 + 8, y - depth * 0.25 + 8);
    ctx.lineTo(x + width * 0.5 + 8, y + depth * 0.25 + 8);
    ctx.lineTo(x - width * 0.5 + 8, y + depth * 0.25 + 8);
    ctx.fill();
    polygon([[x-width/2,y],[x-width/2,y-lift],[x,y-depth*.25-lift],[x,y-depth*.25]], front);
    polygon([[x,y-depth*.25],[x,y-depth*.25-lift],[x+width/2,y-lift],[x+width/2,y]], side);
    polygon([[x-width/2,y-lift],[x,y-depth*.25-lift],[x+width/2,y-lift],[x,y+depth*.25-lift]], roof,
      "rgba(157,224,213,.24)", 0.7);
    if (height > 12 && cameraScale > baseScale * 0.9) {
      ctx.strokeStyle = building.hue > 0.7 ? "rgba(143,255,224,.72)" : "rgba(246,213,153,.52)";
      ctx.lineWidth = Math.max(1, width * 0.045);
      ctx.beginPath();
      ctx.moveTo(x - width * 0.25, y - lift * 0.25);
      ctx.lineTo(x - width * 0.25, y - lift * 0.82);
      ctx.moveTo(x + width * 0.2, y - lift * 0.25);
      ctx.lineTo(x + width * 0.2, y - lift * 0.82);
      ctx.stroke();
    }
    if (building.landmark && age > 0.9) {
      ctx.strokeStyle = "rgba(131,244,224,.92)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - lift);
      ctx.lineTo(x, y - lift - 24);
      ctx.stroke();
      ctx.fillStyle = "#c7fff1";
      ctx.beginPath();
      ctx.arc(x, y - lift - 25, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Transit vehicles, orbital logistics and district beacons establish scale.
  if (progress > 0.58) {
    ctx.save();
    ctx.globalAlpha *= Math.min(0.9, (progress - 0.58) * 2.4);
    for (let i = 0; i < 26; i++) {
      const travel = (now * (0.000018 + (i % 5) * 0.000002) + i * 0.137) % 1;
      const x = 250 + travel * 2100;
      const y = 240 + ((i * 137) % 980) + Math.sin(travel * 7 + i) * 14;
      ctx.fillStyle = i % 4 === 0 ? "#a9fff0" : "#f0d7a2";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;
      ctx.fillRect(x, y, 16, 4);
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  drawLivingSystems(progress, now);\n  drawOrbitalInfrastructure(progress, now);\n\n  // Final reveal: many urban cores, protected green systems and the regional
  // transit web are visible at once. The pullback is the actual scale payoff.
  if (progress > 0.92) {
    const reveal = Math.min(1, (progress - 0.92) / 0.08);
    ctx.save();
    ctx.globalAlpha *= reveal;
    ctx.fillStyle = "rgba(3,13,24,.78)";
    ctx.fillRect(1750, 1260, 770, 120);
    ctx.strokeStyle = "rgba(111,232,221,.72)";
    ctx.strokeRect(1750, 1260, 770, 120);
    ctx.textAlign = "right";
    ctx.fillStyle = "#d9fff4";
    ctx.font = "700 30px 'DM Mono', monospace";
    ctx.fillText("SINGULARITY CITY", 2480, 1310);
    ctx.font = "14px 'DM Mono', monospace";
    ctx.fillStyle = "#9dc9c6";
    ctx.fillText("300 YEARS LATER  ·  A CIVILIZATION STILL IN MOTION", 2480, 1348);
    ctx.restore();
  }
  ctx.restore();

  // A diegetic founding-year counter communicates centuries compressed into
  // seconds without claiming to advance authoritative City world time.
  ctx.save();
  ctx.textAlign = "right";
  ctx.font = "600 11px 'DM Mono', monospace";
  ctx.fillStyle = "rgba(220,245,237,.82)";
  ctx.fillText(`FOUNDING YEAR  ${String(Math.round(progress * 300)).padStart(3, "0")} / 300`, w - 34, 38);
  ctx.fillStyle = "rgba(112,232,221,.62)";
  ctx.fillRect(w - 244, 50, 210, 2);
  ctx.fillStyle = "rgba(112,232,221,.95)";
  ctx.fillRect(w - 244, 50, 210 * progress, 2);
  ctx.restore();
}
function revealChoice() {
  if (finished) return;
  finished = true;
  window.dispatchEvent(new Event("city:genesis-finish"));
  chooser.hidden = false;
  skip.hidden = true;
  document.body.classList.remove("genesis-playing");
  canvas.setAttribute("aria-label", "A vast polycentric Singularity City has emerged across the regional landscape. Choose a way to enter.");
  updateStoryBeat(1);
}

function render(now) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) {
    frame = requestAnimationFrame(render);
    return;
  }
  const expectedWidth = Math.round(w * pixelRatio);
  const expectedHeight = Math.round(h * pixelRatio);
  if (canvas.width !== expectedWidth || canvas.height !== expectedHeight) resize();

  const elapsed = finished || reducedMotion ? duration : now - start;
  const t = Math.min(1, elapsed / duration);
  updateStoryBeat(t);
  ctx.clearRect(0, 0, w, h);
  drawNature(w, h, t);
  if (t > 0.1) drawCity(w, h, t, now);
  if (t >= 1) revealChoice();
  if (!finished) frame = requestAnimationFrame(render);
}

function showFinalCity() {
  finished = false;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w && h) {
    resize();
    drawNature(w, h, 1);
    drawCity(w, h, 1, performance.now());
  }
  revealChoice();
}

skip.addEventListener("click", () => {
  cancelAnimationFrame(frame);
  showFinalCity();
});

function replayGenesis() {
  cancelAnimationFrame(frame);
  chooser.hidden = true;
  skip.hidden = false;
  finished = false;
  start = performance.now();
  window.dispatchEvent(new Event("city:genesis-replay"));
  document.body.classList.add("genesis-playing");
  activeBeat = -1;
  canvas.setAttribute("aria-label", "Replaying the silent City Genesis time-lapse");
  if (reducedMotion) {
    showFinalCity();
    return;
  }
  frame = requestAnimationFrame(render);
}

replay.addEventListener("click", replayGenesis);

window.addEventListener("resize", () => {
  resize();
  if (finished) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    drawNature(w, h, 1);
    drawCity(w, h, 1, performance.now());
  }
});

resize();
canvas.setAttribute("aria-label", "A 42-second civilization-history cinematic: colony ship landing, planned settlement growth, inhabited polycentric city, orbital transfer towers and protected wildlife corridors");
if (reducedMotion) {
  showFinalCity();
} else {
  frame = requestAnimationFrame(render);
}
