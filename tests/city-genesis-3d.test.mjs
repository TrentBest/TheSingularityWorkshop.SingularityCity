import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");

test("City Genesis WebGPU source preserves City identity and explicit spatial semantics",async()=>{
 const scene=JSON.parse(await read("data/visualization/city-genesis.v1.json"));
 assert.equal(scene.schema,"singularity-city.browser-scene.v1");
 assert.equal(scene.sceneId,"singularity-city.genesis.first-3d-block");
 assert.equal(scene.coordinateSpace.id,"singularity-city.genesis.local");
 assert.equal(scene.coordinateSpace.unit,"city-unit");
 assert.equal(scene.coordinateSpace.handedness,"right-handed");
 assert.equal(scene.coordinateSpace.upAxis,"+Y");
 assert.equal(scene.observer.id,"singularity-city.genesis.visitor-camera");
 assert.equal(scene.observer.initialRevision,0);
 assert.equal(scene.observer.coordinateSpaceId,scene.coordinateSpace.id);
 assert.match(scene.coordinateSpace.note,/not surveyed metres/);
 assert.equal(scene.visualizeSubmission.schema,"visualize.browser-submission.v1");
 assert.equal(scene.visualizeSubmission.source.sourceId,scene.source.sourceId);
 assert.equal(scene.visualizeSubmission.source.sourceRevision,scene.source.sourceRevision);
 assert.ok(scene.entities.length>=20,"the scene should contain a meaningful founding district");
 const entityIds=scene.entities.map(entity=>entity.id);
 assert.equal(new Set(entityIds).size,entityIds.length,"City entity IDs must be unique");
 const geometryIds=new Set(scene.visualizeSubmission.geometries.map(resource=>resource.id));
 const materialIds=new Set(scene.visualizeSubmission.materials.map(resource=>resource.id));
 assert.ok(geometryIds.size>0&&materialIds.size>0);
 assert.equal(scene.visualizeSubmission.commands.length,scene.entities.length);
 for(const command of scene.visualizeSubmission.commands){
  assert.ok(entityIds.includes(command.entityId),"draw command must preserve a City entity ID");
  assert.ok(geometryIds.has(command.geometryId),"draw command must reference a known geometry");
  assert.ok(materialIds.has(command.materialId),"draw command must reference a known material");
  assert.equal(command.representation,"interactive");
  assert.equal(command.instanceResourceId,null,"the first slice is explicitly non-instanced");
  assert.equal(command.instanceCount,1);
  assert.equal(command.worldTransform.length,16);
  assert.ok(command.worldTransform.every(Number.isFinite));
 }
 const cube=scene.visualizeSubmission.geometries[0];
 assert.ok(cube.positions.length>=24&&cube.indices.length>=36);
 assert.ok(cube.indices.every(index=>Number.isInteger(index)&&index>=0&&index<cube.positions.length/3));
});

test("City Genesis browser host delegates rendering to the pinned Visualize backend",async()=>{
 const host=await read("assets/js/city-genesis-3d.mjs");
 const page=await read("genesis-3d.html");
 assert.match(host,/parseVisualizerBrowserSubmission/);
 assert.match(host,/createVisualizerWebGpuBackend/);
 assert.match(host,/observerRevision\+\+/);
 assert.match(host,/scene\.observer\.id/);
 assert.match(host,/browser-submission\.mjs/);
 assert.match(host,/browser-webgpu-backend\.mjs/);
 assert.match(page,/Workshop-native WebGPU/);
 assert.match(page,/<canvas id="city-surface"/);
 assert.doesNotMatch(host,/three\.js|three\/|WebGLRenderingContext/i);
});
