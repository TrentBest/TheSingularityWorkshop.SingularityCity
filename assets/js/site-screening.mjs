/**
 * Deterministic, descriptive screening of authored terrain cells.
 *
 * This is a land-cover and authored-overlay triage aid only. It does not
 * calculate slope, drainage, flood risk, ecological value, legal suitability,
 * infrastructure access, or engineering buildability.
 */
import { validateSpatialTransform, transformSpatialPoint } from "./spatial-transform.mjs";

export const CITY_SITE_SCREENING_SCHEMA = "singularity-city.site-screening.v1";
export const CITY_SITE_BLUEPRINT_MAPPING_SCHEMA = "singularity-city.site-blueprint-mapping.v1";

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


/**
 * Maps screened representative points into the blueprint frame.
 * Matching extents or unit labels are never treated as proof of alignment.
 */
export function mapScreenedSitesToBlueprint(screening, blueprint, transform) {
  if (!screening || !Array.isArray(screening.sites) || !screening.coordinateSpace || !blueprint?.coordinateSpace)
    throw new TypeError("Screening results and a blueprint coordinate space are required.");
  const valid = validateSpatialTransform(transform);
  const source = screening.coordinateSpace;
  const target = blueprint.coordinateSpace;
  if (valid.sourceFrame.id !== source.frameId || valid.sourceFrame.units !== source.units)
    throw new Error("Transform source frame must exactly match the screening coordinate space.");
  if (valid.targetFrame.id !== target.frameId || valid.targetFrame.units !== target.units)
    throw new Error("Transform target frame must exactly match the blueprint coordinate space.");
  if (!Number.isFinite(target.width) || target.width <= 0 || !Number.isFinite(target.height) || target.height <= 0)
    throw new TypeError("Blueprint coordinate-space extent must be finite and positive.");
  const sites = screening.sites.map(site => {
    if (site.coordinateUnits !== source.units) throw new Error("Every screened site must use the declared source-frame units.");
    const point = transformSpatialPoint(site.point, valid);
    if (point.x < 0 || point.y < 0 || point.x > target.width || point.y > target.height)
      throw new RangeError("Transformed site falls outside the blueprint coordinate-space extent.");
    return Object.freeze({ id:site.id, point:Object.freeze(point), coordinateUnits:target.units,
      disposition:site.disposition, sourceSiteId:site.id, reasonCodes:site.reasonCodes, hazardIds:site.hazardIds });
  });
  return Object.freeze({ schema:CITY_SITE_BLUEPRINT_MAPPING_SCHEMA, transform:Object.freeze({id:valid.id,version:valid.version}),
    sourceFrame:valid.sourceFrame,targetFrame:valid.targetFrame,sourceCityId:screening.sourceCityId,
    blueprintCityId:blueprint.cityId,sites:Object.freeze(sites) });
}


const pointOnSegment = (point, start, end) => {
  const cross = (point.y - start[1]) * (end[0] - start[0]) -
    (point.x - start[0]) * (end[1] - start[1]);
  const scale = Math.max(1, Math.abs(end[0] - start[0]), Math.abs(end[1] - start[1]));
  if (Math.abs(cross) > Number.EPSILON * 16 * scale) return false;
  const dot = (point.x - start[0]) * (point.x - end[0]) +
    (point.y - start[1]) * (point.y - end[1]);
  return dot <= Number.EPSILON * 16 * scale * scale;
};

function pointInDistrict(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const start = polygon[j];
    const end = polygon[i];
    if (pointOnSegment(point, start, end)) return true;
    const crosses = (start[1] > point.y) !== (end[1] > point.y) &&
      point.x < ((end[0] - start[0]) * (point.y - start[1])) /
        (end[1] - start[1]) + start[0];
    if (crosses) inside = !inside;
  }
  return inside;
}

/**
 * Assigns mapped representative points to blueprint district polygons.
 * This is spatial membership only: it does not allocate parcels or establish
 * zoning, ownership, environmental suitability, or development permission.
 */
export function assignMappedSitesToBlueprintDistricts(mapping, blueprint) {
  if (!mapping || !Array.isArray(mapping.sites) || !mapping.targetFrame ||
      !blueprint?.coordinateSpace || !Array.isArray(blueprint.districts) ||
      blueprint.districts.length === 0)
    throw new TypeError("A mapped site set and blueprint with district polygons are required.");
  const frame = mapping.targetFrame;
  const target = blueprint.coordinateSpace;
  if (frame.id !== target.frameId || frame.units !== target.units)
    throw new Error("Mapped sites and blueprint districts must share the exact target frame and units.");
  for (const district of blueprint.districts) {
    if (typeof district.id !== "string" || !district.id ||
        typeof district.name !== "string" || !Array.isArray(district.polygon) ||
        district.polygon.length < 3 ||
        !district.polygon.every(point => Array.isArray(point) && point.length === 2 && point.every(finite)))
      throw new TypeError("Every blueprint district requires an identity and finite polygon.");
  }
  const sites = mapping.sites.map(site => {
    if (!site.point || !finite(site.point.x) || !finite(site.point.y) ||
        site.coordinateUnits !== frame.units)
      throw new TypeError("Every mapped site must have a finite point in the target frame units.");
    const matches = blueprint.districts
      .filter(district => pointInDistrict(site.point, district.polygon))
      .map(district => Object.freeze({ id: district.id, name: district.name }));
    const membership = matches.length === 0 ? "outside-districts" :
      matches.length === 1 ? "single-district" : "overlapping-districts";
    return Object.freeze({
      id: site.id,
      point: site.point,
      coordinateUnits: frame.units,
      disposition: site.disposition,
      membership,
      districts: Object.freeze(matches),
      reasonCodes: Object.freeze([
        ...site.reasonCodes,
        membership === "outside-districts" ? "no-blueprint-district-contains-point" :
          membership === "overlapping-districts" ? "multiple-blueprint-districts-contain-point" :
            "contained-by-blueprint-district"
      ]),
      hazardIds: site.hazardIds
    });
  });
  const counts = Object.freeze({
    total: sites.length,
    singleDistrict: sites.filter(site => site.membership === "single-district").length,
    outsideDistricts: sites.filter(site => site.membership === "outside-districts").length,
    overlappingDistricts: sites.filter(site => site.membership === "overlapping-districts").length
  });
  return Object.freeze({
    schema: "singularity-city.site-district-assignment.v1",
    method: "mapped-representative-point-in-blueprint-district-polygon.v1",
    sourceCityId: mapping.sourceCityId,
    blueprintCityId: mapping.blueprintCityId,
    targetFrame: frame,
    counts,
    limitations: Object.freeze([
      "point membership only; no parcel allocation or parcel-boundary intersection",
      "district polygons are authored blueprint fixtures, not legal planning boundaries",
      "membership does not establish zoning, ownership, suitability, permission or buildability",
      "a representative cell-center point does not characterize the full terrain cell"
    ]),
    sites: Object.freeze(sites)
  });
}
