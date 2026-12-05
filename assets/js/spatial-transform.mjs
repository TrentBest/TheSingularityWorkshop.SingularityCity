/**
 * Explicit, reversible 2D affine transforms between named City spatial frames.
 *
 * This module never chooses a projection, georeference, origin, or scale. The
 * producer must supply the complete transform and its frame/unit identities.
 */
export const CITY_SPATIAL_TRANSFORM_SCHEMA = "singularity-city.spatial-transform.v1";

const nonEmpty = value => typeof value === "string" && value.trim().length > 0;
const finitePair = value => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);

export function validateSpatialTransform(transform) {
  if (!transform || typeof transform !== "object" || Array.isArray(transform))
    throw new TypeError("Spatial transform must be an object.");
  if (transform.schema !== CITY_SPATIAL_TRANSFORM_SCHEMA)
    throw new Error(`Unsupported spatial transform schema: ${transform.schema}`);
  if (!nonEmpty(transform.id) || !nonEmpty(transform.version))
    throw new Error("Spatial transform id and version are required.");
  for (const side of ["sourceFrame", "targetFrame"]) {
    const frame = transform[side];
    if (!nonEmpty(frame?.id) || !nonEmpty(frame?.units))
      throw new Error(`${side}.id and ${side}.units are required.`);
  }
  if (transform.sourceFrame.id === transform.targetFrame.id &&
      transform.sourceFrame.units !== transform.targetFrame.units)
    throw new Error("A frame cannot change units without a distinct target frame identity.");
  if (!Array.isArray(transform.matrix) || transform.matrix.length !== 4 ||
      !transform.matrix.every(Number.isFinite))
    throw new Error("matrix must contain four finite values [a, b, c, d].");
  if (!finitePair(transform.translation))
    throw new Error("translation must contain two finite target-frame coordinates.");

  const [a, b, c, d] = transform.matrix;
  const determinant = a * d - b * c;
  if (!Number.isFinite(determinant) || determinant === 0)
    throw new Error("Spatial transform matrix must be invertible.");

  return Object.freeze({
    schema: CITY_SPATIAL_TRANSFORM_SCHEMA,
    id: transform.id,
    version: transform.version,
    sourceFrame: Object.freeze({ id: transform.sourceFrame.id, units: transform.sourceFrame.units }),
    targetFrame: Object.freeze({ id: transform.targetFrame.id, units: transform.targetFrame.units }),
    matrix: Object.freeze([...transform.matrix]),
    translation: Object.freeze([...transform.translation])
  });
}

/** Maps a finite source-frame point into the declared target frame. */
export function transformSpatialPoint(point, transform) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y))
    throw new TypeError("Point x and y must be finite numbers.");
  const valid = validateSpatialTransform(transform);
  const [a, b, c, d] = valid.matrix;
  const [tx, ty] = valid.translation;
  const x = a * point.x + b * point.y + tx;
  const y = c * point.x + d * point.y + ty;
  if (!Number.isFinite(x) || !Number.isFinite(y))
    throw new RangeError("Transformed point exceeds the finite numeric range.");
  return Object.freeze({ x, y });
}

/** Returns the exact algebraic inverse, retaining the transform's identity/version lineage. */
export function invertSpatialTransform(transform) {
  const valid = validateSpatialTransform(transform);
  const [a, b, c, d] = valid.matrix;
  const [tx, ty] = valid.translation;
  const determinant = a * d - b * c;
  const matrix = [d / determinant, -b / determinant, -c / determinant, a / determinant];
  const [ia, ib, ic, id] = matrix;
  return validateSpatialTransform({
    schema: CITY_SPATIAL_TRANSFORM_SCHEMA,
    id: `${valid.id}:inverse`,
    version: valid.version,
    sourceFrame: valid.targetFrame,
    targetFrame: valid.sourceFrame,
    matrix,
    translation: [-(ia * tx + ib * ty), -(ic * tx + id * ty)]
  });
}
