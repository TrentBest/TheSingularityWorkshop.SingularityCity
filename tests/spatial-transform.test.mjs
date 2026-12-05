import assert from "node:assert/strict";
import {
  CITY_SPATIAL_TRANSFORM_SCHEMA,
  invertSpatialTransform,
  transformSpatialPoint,
  validateSpatialTransform
} from "../assets/js/spatial-transform.mjs";

const transform = {
  schema: CITY_SPATIAL_TRANSFORM_SCHEMA,
  id: "physics-local-to-city-plan",
  version: "1",
  sourceFrame: { id: "physics-local-east-north", units: "metres" },
  targetFrame: { id: "city-site-plan", units: "city-units" },
  // 90-degree rotation, 2x scale, then explicit target-frame translation.
  matrix: [0, -2, 2, 0],
  translation: [100, -50]
};

const original = { x: 12.5, y: -3 };
const sourceCopy = { ...original };
const mapped = transformSpatialPoint(original, transform);
assert.deepEqual(mapped, { x: 106, y: -25 });
assert.deepEqual(original, sourceCopy);
assert.ok(Object.isFrozen(mapped));

const inverse = invertSpatialTransform(transform);
assert.equal(inverse.sourceFrame.id, transform.targetFrame.id);
assert.equal(inverse.targetFrame.id, transform.sourceFrame.id);
const roundTrip = transformSpatialPoint(mapped, inverse);
assert.ok(Math.abs(roundTrip.x - original.x) < 1e-12);
assert.ok(Math.abs(roundTrip.y - original.y) < 1e-12);

// Explicit unit scaling is carried by the matrix, never guessed by the module.
const metresToMillimetres = {
  ...transform,
  id: "metres-to-millimetres",
  sourceFrame: { id: "survey-metres", units: "metres" },
  targetFrame: { id: "model-millimetres", units: "millimetres" },
  matrix: [1000, 0, 0, 1000],
  translation: [0, 0]
};
assert.deepEqual(transformSpatialPoint({ x: 1.25, y: -0.5 }, metresToMillimetres),
  { x: 1250, y: -500 });

assert.throws(() => validateSpatialTransform({ ...transform, matrix: [1, 2, 2, 4] }), /invertible/);
assert.throws(() => validateSpatialTransform({ ...transform, translation: [0] }), /translation/);
assert.throws(() => validateSpatialTransform({ ...transform, sourceFrame: { id: "", units: "metres" } }), /sourceFrame/);
assert.throws(() => transformSpatialPoint({ x: NaN, y: 0 }, transform), /finite/);
assert.throws(() => transformSpatialPoint({ x: Number.MAX_VALUE, y: Number.MAX_VALUE }, {
  ...transform,
  matrix: [2, 0, 0, 2],
  translation: [0, 0]
}), /finite numeric range/);
console.log("Validated explicit City spatial transforms: axis rotation, scale, translation, inverse round-trip, and invalid inputs.");
