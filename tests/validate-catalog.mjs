import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { generateParcels } from "../assets/js/city-generator.mjs";
import { transformSpatialPoint, validateSpatialTransform } from "../assets/js/spatial-transform.mjs";
const json=p=>JSON.parse(readFileSync(p,"utf8"));
const catalog=json("data/places.json"), blueprint=json("data/city-blueprint.json"), schema=json("schemas/city-blueprint.schema.json"), researchSchema=json("schemas/source-observation.schema.json"), systems=json("data/city-systems.json"), systemsSchema=json("schemas/city-systems.schema.json"), district=json("data/districts/civic-quarter.json"), districtSchema=json("schemas/civic-district.schema.json"), districtCatalog=json("data/districts/catalog.json"), districtCatalogSchema=json("schemas/district-catalog.schema.json"), civicTransform=json("data/spatial/civic-quarter-to-blueprint.json"), terrain=json("data/terrain/city-terrain.json"), terrainSchema=json("schemas/city-terrain.schema.json"), mapLayers=json("data/map-layers.json"), mapLayersSchema=json("schemas/map-layer-catalog.schema.json");
assert.equal(catalog.schema,"singularity-city.catalog.v1");
assert.ok(catalog.city?.id && Array.isArray(catalog.places) && catalog.places.length);
assert.equal(blueprint.schema,"singularity-city.blueprint.v1");
assert.equal(blueprint.cityId,catalog.city.id);
assert.equal(schema.properties.schema.const,blueprint.schema);
assert.equal(researchSchema.properties.schema.const,"singularity-city.source-observation.v1");
assert.equal(systems.schema,"singularity-city.systems.v1");
assert.equal(systems.cityId,catalog.city.id);
assert.equal(systemsSchema.properties.schema.const,systems.schema);
assert.ok(systems.systems.length>=10,"city systems catalog must cover a broad domain");
const systemIds=new Set();
for(const system of systems.systems){
 assert.ok(system.id&&!systemIds.has(system.id),`duplicate city system: ${system.id}`);systemIds.add(system.id);
 assert.ok(system.title&&system.domain&&system.summary&&system.components.length&&system.measures.length&&system.theoryAnchor);
 assert.ok(["concept","preview","contract","implemented"].includes(system.status));
}
assert.ok(researchSchema.required.includes("source")&&researchSchema.required.includes("evidence")&&researchSchema.required.includes("blueprintMappings"));
assert.equal(blueprint.coordinateSpace.width,900); assert.equal(blueprint.coordinateSpace.height,590);
assert.equal(blueprint.generation.algorithm,"grid-parcels.v1");
const placeIds=new Set();
for(const p of catalog.places){
 assert.ok(p.id&&!placeIds.has(p.id),`duplicate place: ${p.id}`);placeIds.add(p.id);
 assert.ok(p.title&&p.description&&p.owner?.repository&&p.owner?.path);
 assert.ok(Number.isFinite(p.coordinates?.x)&&Number.isFinite(p.coordinates?.y));
 assert.ok(p.coordinates.x>=0&&p.coordinates.x<=900&&p.coordinates.y>=0&&p.coordinates.y<=590);
 assert.ok(Array.isArray(p.capabilities));
 if(p.owner.repository==="TrentBest/TheSingularityWorkshop.SingularityCity")assert.ok(existsSync(p.owner.path),p.owner.path);
}
const districtIds=new Set();let parcelCount=0;const districtSourceIds=new Set();
for(const d of blueprint.districts){
 assert.ok(d.id&&!districtIds.has(d.id),`duplicate district: ${d.id}`);districtIds.add(d.id);
 assert.ok(d.polygon.length>=3&&d.parcelGrid.columns>0&&d.parcelGrid.rows>0);
 assert.ok(d.parcelGrid.occupancy>=0&&d.parcelGrid.occupancy<=1);
 const a=generateParcels(d,blueprint.generation.seed),b=generateParcels(d,blueprint.generation.seed);
 assert.deepEqual(a,b,`${d.id} parcel generation is not deterministic`);
 assert.ok(a.every(p=>p.width>0&&p.height>0));parcelCount+=a.length;
}
assert.ok(parcelCount>=20,`expected at least 20 parcels, got ${parcelCount}`);
const routeIds=new Set();for(const r of blueprint.routes){assert.ok(r.id&&!routeIds.has(r.id));routeIds.add(r.id);assert.ok(r.points.length>=2);}
const html=readFileSync("index.html","utf8"),js=readFileSync("assets/js/city.js","utf8"),generator=readFileSync("assets/js/city-generator.mjs","utf8");
assert.match(html,/id="city-systems"/);assert.ok(js.includes("city-systems.json"));assert.ok(js.includes("function renderSystems"));
assert.ok(existsSync("assets/images/living-city-atlas.svg"),"living city atlas image missing");
assert.ok(existsSync("docs/LIVING_PICTURE.md"),"living picture guide missing");
assert.ok(existsSync("docs/CIVIL_SYSTEMS_AND_CITY_THEORY.md"),"civil systems theory atlas missing");
const atlas=readFileSync("assets/images/living-city-atlas.svg","utf8");
assert.ok(atlas.startsWith("<svg")&&atlas.includes("<title")&&atlas.includes("<desc"),"atlas SVG must have accessible title and description");
const theory=readFileSync("docs/CIVIL_SYSTEMS_AND_CITY_THEORY.md","utf8");
for(const domain of ["Geography","Architecture","Civil and municipal infrastructure","Urban planning","Transportation","Water, energy","Ecology","People, households","Institutions","Economy","Culture","Risk, resilience","Commons theory","Environmental justice"])assert.ok(theory.includes(domain),`missing city domain/theory: ${domain}`);

for(const id of ["place-markers","district-layer","parcel-layer","route-layer"])assert.ok(html.includes(`id="${id}"`),`missing SVG layer ${id}`);
assert.match(html,/id="source-repository"/);assert.match(html,/docs\/BUILD_YOUR_CITY\.md/);
assert.match(js,/data\/places\.json/);assert.match(js,/data\/city-blueprint\.json/);assert.match(js,/city-generator\.mjs/);assert.match(generator,/export function generateParcels/);assert.match(js,/renderBlueprint/);assert.match(js,/inspectParcel/);
console.log(`Validated ${catalog.places.length} places, ${blueprint.districts.length} districts, ${systems.systems.length} city systems, ${parcelCount} deterministic parcels and ${blueprint.routes.length} routes.`);

assert.equal(district.schema,"singularity-city.district-model.v1");
assert.equal(district.cityId,catalog.city.id);
assert.equal(districtSchema.properties.schema.const,district.schema);
assert.equal(district.district.id,"civic");
assert.equal(districtCatalog.schema,"singularity-city.district-catalog.v1");
assert.equal(districtCatalog.cityId,blueprint.cityId);
assert.equal(districtCatalogSchema.properties.schema.const,districtCatalog.schema);
assert.equal(districtCatalog.blueprintFrameId,blueprint.coordinateSpace.frameId);
const districtRecords=new Map(districtCatalog.districts.map(item=>[item.id,item]));
assert.equal(districtRecords.size,blueprint.districts.length,"district catalog identities must be unique");
assert.deepEqual([...districtRecords.keys()].sort(),blueprint.districts.map(item=>item.id).sort(),"every blueprint district must have one catalog record");
for(const item of districtCatalog.districts){
 assert.ok(item.description&&["blueprint-only","connected-synthetic-proof","connected-validated"].includes(item.modelStatus));
 if(item.modelPath){
  assert.ok(existsSync(item.modelPath),"missing district model "+item.modelPath);
  assert.ok(item.spatialTransformPath&&existsSync(item.spatialTransformPath),"missing spatial transform for "+item.id);
  const model=json(item.modelPath),transform=validateSpatialTransform(json(item.spatialTransformPath));
  assert.ok(typeof model.sourceId==="string"&&model.sourceId.length>0,"district source identity is required");
  assert.ok(Number.isSafeInteger(model.sourceRevision)&&model.sourceRevision>0,"district source revision must be a positive monotonic integer");
  assert.ok(!districtSourceIds.has(model.sourceId),`duplicate district source identity: ${model.sourceId}`);districtSourceIds.add(model.sourceId);
  assert.equal(model.provenance.kind,"synthetic-authored-fixture","connected fixture provenance must remain explicit");
  assert.equal(model.district.id,item.id);
  assert.equal(transform.sourceFrame.id,model.district.coordinateSpace.frameId);
  assert.equal(transform.targetFrame.id,blueprint.coordinateSpace.frameId);
 }else assert.equal(item.modelStatus,"blueprint-only",item.id+" without a model must remain blueprint-only");
}
assert.equal(districtCatalog.districts.filter(item=>item.modelStatus==="blueprint-only").length,3);
assert.equal(district.district.coordinateSpace.frameId,civicTransform.sourceFrame.id);
assert.equal(civicTransform.targetFrame.id,blueprint.coordinateSpace.frameId);
const civicOrigin=transformSpatialPoint({x:0,y:0},civicTransform);
const civicExtent=transformSpatialPoint({x:640,y:420},civicTransform);
assert.deepEqual(civicOrigin,{x:475,y:75});
assert.ok(Math.abs(civicExtent.x-810)<1e-9&&Math.abs(civicExtent.y-290)<1e-9,"Civic Quarter transform must map its local extent to the declared district bounds");

assert.equal(district.provenance.kind,"synthetic-authored-fixture");
const unique=(items,label)=>{const ids=new Set();for(const item of items){assert.ok(item.id&&!ids.has(item.id),`duplicate ${label} id: ${item.id}`);ids.add(item.id);}return ids;};
const parcelIds=unique(district.parcels,"parcel"),buildingIds=unique(district.buildings,"building"),roomIds=unique(district.buildings.flatMap(b=>b.rooms),"room");
const institutionIds=unique(district.institutions,"institution"),serviceIds=unique(district.services,"service");
for(const parcel of district.parcels)for(const id of parcel.buildingIds)assert.ok(buildingIds.has(id),`parcel ${parcel.id} references missing building ${id}`);
for(const building of district.buildings){assert.ok(parcelIds.has(building.parcelId),`building ${building.id} references missing parcel`);assert.ok(district.parcels.find(p=>p.id===building.parcelId).buildingIds.includes(building.id));for(const room of building.rooms)assert.ok(room.floor>=1&&room.floor<=building.floors);}
const checkNetwork=(network,label)=>{const nodes=unique(network.nodes,label+" node");for(const edge of network.edges){assert.ok(nodes.has(edge.from),`${label} edge ${edge.id} missing from node`);assert.ok(nodes.has(edge.to),`${label} edge ${edge.id} missing to node`);assert.notEqual(edge.from,edge.to);}};
checkNetwork(district.mobility,"mobility");checkNetwork(district.water,"water");checkNetwork(district.energy,"energy");
const adjacency=new Map(district.mobility.nodes.map(n=>[n.id,[]]));
for(const edge of district.mobility.edges){adjacency.get(edge.from).push(edge.to);adjacency.get(edge.to).push(edge.from);}
const visited=new Set(),queue=[district.mobility.nodes[0].id];while(queue.length){const id=queue.shift();if(visited.has(id))continue;visited.add(id);queue.push(...adjacency.get(id).filter(next=>!visited.has(next)));}
assert.equal(visited.size,district.mobility.nodes.length,"mobility graph must be connected");
const mobilityNodeIds=new Set(district.mobility.nodes.map(n=>n.id));
for(const stop of district.transit.stops)assert.ok(mobilityNodeIds.has(stop.nodeId),`transit stop ${stop.id} references missing mobility node`);
for(const route of district.transit.routes)for(const stopId of route.stopIds)assert.ok(district.transit.stops.some(s=>s.id===stopId),`transit route references missing stop ${stopId}`);
for(const institution of district.institutions)for(const serviceId of institution.serviceIds)assert.ok(serviceIds.has(serviceId));
for(const service of district.services){assert.ok(institutionIds.has(service.institutionId));assert.ok(buildingIds.has(service.placeId));assert.ok(district.institutions.find(i=>i.id===service.institutionId).serviceIds.includes(service.id));}
for(const space of district.publicRealm.spaces)assert.ok(parcelIds.has(space.parcelId));
assert.equal(district.scenario.proposal.treeCanopyPercent-district.scenario.baseline.treeCanopyPercent,district.scenario.outputs.canopyChangePercentagePoints);
assert.ok(Math.abs((district.scenario.proposal.summerSurfaceTemperatureC-district.scenario.baseline.summerSurfaceTemperatureC)-district.scenario.outputs.surfaceTemperatureChangeC)<1e-9,"scenario temperature delta must reconcile");
assert.equal(Math.round((district.scenario.proposal.stormwaterRunoffIndex/district.scenario.baseline.stormwaterRunoffIndex-1)*100),district.scenario.outputs.runoffIndexChangePercent);
assert.ok(district.provenance.limitations.length>=3);
assert.ok(district.population.kind==="synthetic-aggregate");
const districtHtml=readFileSync("index.html","utf8");
for(const id of ["connected-district","district-metrics","district-streets","district-parcels","district-buildings","district-networks","district-stops","district-inspector-title","district-entities"])assert.ok(districtHtml.includes(`id="${id}"`),`missing district projection target ${id}`);
assert.ok(js.includes("districts/civic-quarter.json"));
assert.ok(js.includes("renderConnectedDistrict")&&js.includes("inspectDistrictEntity"));
assert.ok(existsSync("docs/CIVIC_QUARTER_VERTICAL_SLICE.md"));
console.log(`Validated connected Civic Quarter: ${district.parcels.length} parcels, ${district.buildings.length} buildings, ${roomIds.size} rooms, ${district.mobility.nodes.length} connected mobility nodes, ${district.water.edges.length} water links, ${district.energy.edges.length} energy links, ${district.services.length} civic services.`);

assert.equal(terrain.schema,"singularity-city.terrain-model.v1");
assert.equal(terrain.cityId,catalog.city.id);
assert.equal(terrainSchema.properties.schema.const,terrain.schema);
assert.equal(terrain.coordinateSpace.width,blueprint.coordinateSpace.width);
assert.equal(terrain.coordinateSpace.height,blueprint.coordinateSpace.height);
assert.equal(terrain.elevation.samples.length,terrain.elevation.rows);
assert.ok(terrain.elevation.samples.every(row=>row.length===terrain.elevation.columns));
assert.equal(terrain.landCover.length,terrain.elevation.rows-1);
assert.ok(terrain.landCover.every(row=>row.length===terrain.elevation.columns-1));
assert.ok(terrain.elevation.samples.flat().every(Number.isFinite));
assert.ok(terrain.elevation.samples.flat().every(value=>value>=-12000&&value<=12000),"terrain elevations must remain finite plausible metre values");
const terrainWidth=terrain.coordinateSpace.width,terrainHeight=terrain.coordinateSpace.height;
const checkTerrainPoint=(point,label)=>{
 assert.ok(Array.isArray(point)&&point.length===2&&point.every(Number.isFinite),`${label} must be a finite [x,y] point`);
 assert.ok(point[0]>=0&&point[0]<=terrainWidth&&point[1]>=0&&point[1]<=terrainHeight,`${label} lies outside the declared coordinate space`);
};
const checkTerrainLine=(points,label)=>{
 assert.ok(points.length>=3,`${label} requires at least three points`);
 points.forEach((point,index)=>checkTerrainPoint(point,`${label} point ${index}`));
};
const watershedIds=unique(terrain.hydrology.watersheds,"watershed");
const watercourseIds=unique(terrain.hydrology.watercourses,"watercourse");
const hazardIds=unique(terrain.hazards,"terrain hazard");
const featureIds=unique(terrain.terrainFeatures,"terrain feature");
for(const watershed of terrain.hydrology.watersheds){checkTerrainLine(watershed.boundary,`watershed ${watershed.id} boundary`);checkTerrainPoint(watershed.outlet,`watershed ${watershed.id} outlet`);}
for(const course of terrain.hydrology.watercourses)checkTerrainLine(course.points,`watercourse ${course.id}`);
for(const hazard of terrain.hazards){checkTerrainLine(hazard.polygon,`hazard ${hazard.id} polygon`);assert.equal(hazard.notForLifeSafety,true,`hazard ${hazard.id} must retain its non-safety limitation`);}
for(const feature of terrain.terrainFeatures)checkTerrainPoint(feature.anchor,`terrain feature ${feature.id} anchor`);
const landCoverKinds=new Set(["woodland","meadow","urban","wetland","water"]);
assert.ok(terrain.landCover.flat().every(kind=>landCoverKinds.has(kind)),"land-cover cells must use a declared category");
assert.ok(terrain.provenance.kind.includes("synthetic"),"fixture terrain must remain explicitly identified as synthetic");
assert.ok(terrain.provenance.source&&terrain.provenance.revision,"terrain provenance must identify its source and revision");
assert.ok(terrain.hydrology.watersheds.length&&terrain.hydrology.watercourses.length);
assert.ok(terrain.hazards.every(h=>h.notForLifeSafety===true),"synthetic hazard screening must not imply life-safety use");
assert.ok(terrain.provenance.limitations.length>=3);
assert.equal(mapLayers.schema,"singularity-city.map-layer-catalog.v1");
assert.equal(mapLayers.cityId,catalog.city.id);
assert.equal(mapLayersSchema.properties.schema.const,mapLayers.schema);
const layerIds=unique(mapLayers.layers,"map layer");
for(const layer of mapLayers.layers)assert.ok(layer.title&&layer.category&&layer.source&&layer.description&&typeof layer.defaultVisible==="boolean");
for(const required of ["terrain","land-cover","watersheds","districts","parcels","mobility","transit","utilities","hazards"])assert.ok(layerIds.has(required),"missing map layer "+required);
for(const id of ["terrain-layer","land-cover-layer","hydrology-layer","hazards-layer","transit-layer","utilities-layer","map-layer-controls","terrain-readout"])assert.ok(html.includes(`id="${id}"`),"missing map stack projection "+id);
assert.ok(js.includes("renderTerrain")&&js.includes("renderMapLayerControls")&&js.includes("renderInfrastructure"));
assert.ok(js.includes("Marching-squares"),"terrain elevation must render derived contour lines");
assert.ok(existsSync("docs/MAPS_AS_CITY_DATA.md"));
assert.ok(existsSync("docs/CITY_BUILDER_AND_FIRST_PERSON_EXPERIENCE.md"));
console.log(`Validated terrain-first map stack: ${terrain.elevation.columns}×${terrain.elevation.rows} elevation samples, ${terrain.hydrology.watercourses.length} watercourses, ${mapLayers.layers.length} toggleable map layers.`);
