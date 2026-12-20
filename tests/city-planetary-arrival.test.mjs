import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createPlanetaryArrivalFrame, planetaryArrivalShots, planetaryArrivalDurationMs } from "../assets/js/city-planetary-arrival.mjs";

const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");
const matrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const base={
 schema:"visualize.browser-submission.v1",
 source:{sourceId:"city-test",sourceRevision:4,sourceRevisionId:"city-test:4"},
 view:{observerPosition:[0,0,5],viewMatrix:[...matrix],projectionMatrix:[...matrix]},
 commands:[{geometryId:1,materialId:1,worldTransform:[...matrix],indexCount:3,firstIndex:0,baseVertex:0,representation:"interactive",instanceResourceId:null,instanceCount:1,firstInstance:0,entityId:1,partId:1}],
 geometries:[{id:1,revision:1,vertexLayout:"position.xyz.float32",positions:[0,0,0,1,0,0,0,1,0],indexFormat:"uint32",indices:[0,1,2]}],
 materials:[{id:1,revision:1,baseColorLinear:[0.2,0.3,0.4,1],isDoubleSided:false}],instances:[],imageCompositions:[]
};

test("planetary arrival composes valid sphere, atmosphere, City and visitor-craft draw records",()=>{
 const frame=createPlanetaryArrivalFrame(base,20000,"reentry-profile");
 assert.equal(frame.source.sourceRevision,4);
 assert.equal(frame.commands.length,5);
 assert.equal(frame.geometries.length,4);
 assert.equal(frame.materials.length,5);
 for(const command of frame.commands){
  assert.ok(frame.geometries.some(geometry=>geometry.id===command.geometryId));
  assert.ok(frame.materials.some(material=>material.id===command.materialId));
  assert.equal(command.worldTransform.length,16);
 }
 assert.deepEqual(frame.simulation.phase,"atmospheric-entry");
 assert.ok(frame.commands.some(command=>command.entityId===2101));
 assert.ok(frame.commands.some(command=>command.entityId===2103));
 assert.ok(frame.commands.some(command=>command.entityId===2104));
});

test("simulation time is clamped and the arrival remains deterministic across camera cuts",()=>{
 const first=createPlanetaryArrivalFrame(base,31000,"orbital-establishing");
 const second=createPlanetaryArrivalFrame(base,31000,"craft-close");
 assert.deepEqual(first.simulation.craftPosition,second.simulation.craftPosition);
 assert.equal(first.simulation.timeMs,second.simulation.timeMs);
 assert.notDeepEqual(first.commands.map(c=>c.worldTransform),[]);
 assert.equal(createPlanetaryArrivalFrame(base,-500).simulation.timeMs,0);
 assert.equal(createPlanetaryArrivalFrame(base,90000).simulation.timeMs,planetaryArrivalDurationMs);
});

test("arrival trajectory reaches a landed state and camera shots are explicit",()=>{
 const frame=createPlanetaryArrivalFrame(base,60000,"colony-overview");
 assert.equal(frame.simulation.phase,"settlement");
 assert.ok(Math.abs(frame.simulation.craftPosition[1]-11.15)<1e-9);
 assert.deepEqual(Object.keys(planetaryArrivalShots),[
  "orbital-establishing","approach-chase","reentry-profile","landing-ground","colony-overview","craft-close"
 ]);
 assert.throws(()=>createPlanetaryArrivalFrame(base,NaN),/finite/);
});

test("the Pages host exposes deterministic scrubbing, playback and cinematic camera controls",async()=>{
 const host=await read("assets/js/city-genesis-3d.mjs");
 const page=await read("genesis-3d.html");
 assert.match(host,/createPlanetaryArrivalFrame/);
 assert.match(host,/simulationTime/);
 assert.match(host,/requestAnimationFrame\(tick\)/);
 assert.match(host,/observerRevision\+\+/);
 assert.match(page,/id="timeline"/);
 assert.match(page,/data-camera="orbital-establishing"/);
 assert.match(page,/data-camera="colony-overview"/);
 assert.match(page,/Ship Builder vessel geometry/);
 assert.doesNotMatch(host,/three\.js|three\/|WebGLRenderingContext/i);
});
