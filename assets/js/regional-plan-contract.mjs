export function validateRegionalPlan(plan) {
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
  if (!["proposed", "accepted", "superseded"].includes(plan.status) || plan.provenance?.authority !== "SingularityCity" ||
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
        !Number.isFinite(presentation.world?.founding?.x) || !Number.isFinite(presentation.world?.founding?.y) ||
        presentation.world.founding.x < 0 || presentation.world.founding.x > presentation.world.width ||
        presentation.world.founding.y < 0 || presentation.world.founding.y > presentation.world.height ||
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
