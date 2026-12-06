/**
 * Deterministic, descriptive screening of authored terrain cells.
 *
 * This is a land-cover and authored-overlay triage aid only. It does not
 * calculate slope, drainage, flood risk, ecological value, legal suitability,
 * infrastructure access, or engineering buildability.
 */
export const CITY_SITE_SCREENING_SCHEMA = "singularity-city.site-screening.v1";

const DEFAULT_POLICY = Object.freeze({
  landCoverDisposition: Object.freeze({
    meadow: "candidate-for-review",
    woodland: "review-required",
    urban: "review-required",
    wetland: "not-a-building-candidate",
    water: "not-a-building-candidate"
  }),
  hazardDisposition: "review-required"
});

const finite = Number.isFinite;
const pointInPolygon = ([x, y], polygon) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const crosses = (yi > y) !== (yj > y) &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
};

function validateTerrain(terrain) {
  const elevation = terrain?.elevation;
  const space = terrain?.coordinateSpace;
  if (!Number.isInteger(elevation?.columns) || elevation.columns < 2 ||
      !Number.isInteger(elevation?.rows) || elevation.rows < 2 ||
      !Array.isArray(elevation.samples) || elevation.samples.length !== elevation.rows ||
      !elevation.samples.every(row => Array.isArray(row) &&
        row.length === elevation.columns && row.every(finite))) {
    throw new TypeError("Terrain requires a finite rectangular elevation-node grid.");
  }
  if (!finite(space?.width) || space.width <= 0 ||
      !finite(space?.height) || space.height <= 0 ||
      typeof space.units !== "string" || !space.units.trim()) {
    throw new TypeError("Terrain requires a declared coordinate-space extent and units.");
  }
  if (!Array.isArray(terrain.landCover) ||
      terrain.landCover.length !== elevation.rows - 1 ||
      !terrain.landCover.every(row => Array.isArray(row) &&
        row.length === elevation.columns - 1 &&
        row.every(value => typeof value === "string"))) {
    throw new TypeError("Land cover must describe each cell between adjacent elevation nodes.");
  }
  if (!Array.isArray(terrain.hazards) ||
      !terrain.hazards.every(hazard => Array.isArray(hazard.polygon) &&
        hazard.polygon.length >= 3 &&
        hazard.polygon.every(point => Array.isArray(point) &&
          point.length === 2 && point.every(finite)))) {
    throw new TypeError("Hazard overlays must contain finite polygon coordinates.");
  }
}

export function screenTerrainCandidateSites(terrain, policy = DEFAULT_POLICY) {
  validateTerrain(terrain);
  if (!policy || typeof policy !== "object" ||
      !policy.landCoverDisposition || typeof policy.landCoverDisposition !== "object" ||
      typeof policy.hazardDisposition !== "string") {
    throw new TypeError("A complete explicit site-screening policy is required.");
  }

  const { columns, rows } = terrain.elevation;
  const { width, height, units } = terrain.coordinateSpace;
  const hazards = terrain.hazards;
  const sites = [];

  for (let row = 0; row < rows - 1; row++) {
    for (let column = 0; column < columns - 1; column++) {
      const landCover = terrain.landCover[row][column];
      const disposition = policy.landCoverDisposition[landCover];
      if (typeof disposition !== "string" || !disposition) {
        throw new Error("No screening disposition declared for land cover: " + landCover);
      }

      const point = {
        x: ((column + 0.5) / (columns - 1)) * width,
        y: ((row + 0.5) / (rows - 1)) * height
      };
      const overlappingHazards = hazards
        .filter(hazard => pointInPolygon([point.x, point.y], hazard.polygon))
        .map(hazard => hazard.id);

      const finalDisposition = overlappingHazards.length
        ? policy.hazardDisposition
        : disposition;
      sites.push(Object.freeze({
        id: `terrain-cell-${row}-${column}`,
        row,
        column,
        point: Object.freeze(point),
        coordinateUnits: units,
        landCover,
        disposition: finalDisposition,
        reasonCodes: Object.freeze([
          `land-cover:${landCover}`,
          ...(overlappingHazards.length ? ["authored-hazard-overlay-overlap"] : [])
        ]),
        hazardIds: Object.freeze(overlappingHazards)
      }));
    }
  }

  return Object.freeze({
    schema: CITY_SITE_SCREENING_SCHEMA,
    method: "land-cover-cell-center-and-authored-hazard-overlay.v1",
    sourceCityId: terrain.cityId,
    sourceProvenance: terrain.provenance,
    coordinateSpace: Object.freeze({ ...terrain.coordinateSpace }),
    policy: Object.freeze({
      landCoverDisposition: Object.freeze({ ...policy.landCoverDisposition }),
      hazardDisposition: policy.hazardDisposition
    }),
    limitations: Object.freeze([
      "screening only; not a buildability, planning, ecological or engineering decision",
      "no slope or drainage calculation is performed",
      "hazard overlays are authored inputs and are not life-safety assessments",
      "cell centers are representative points, not parcel boundaries or surveyed locations"
    ]),
    sites: Object.freeze(sites)
  });
}
