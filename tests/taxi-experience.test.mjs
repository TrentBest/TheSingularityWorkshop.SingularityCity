import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read=path=>readFile(new URL("../"+path,import.meta.url),"utf8");
const [scene,html,taxi,catalog,blueprint]=await Promise.all([
 read("assets/js/street-explorer.mjs"),read("street.html"),read("assets/js/taxi-experience.mjs"),
 read("data/districts/catalog.json").then(JSON.parse),read("data/city-blueprint.json").then(JSON.parse)
]);

test("first-person Genesis includes a visible flying taxi and explicit passenger-door interaction",()=>{
 const world=scene.slice(scene.indexOf("function buildWorld("),scene.indexOf("\nfunction upload("));
 assert.match(world,/Genesis arrival taxi/);
 assert.match(world,/box\(m,0,1\.25,7\.2,2\.35,\.72,4\.1/);
 assert.match(world,/boxRotated\(m,1\.25,1\.38,7\.0/);
 assert.match(html,/id="taxi-door-target"/);
 assert.match(html,/id="taxi-cabin"/);
 assert.match(html,/id="taxi-screen"/);
});

test("diegetic destination map drills from city districts through neighborhood, block and place",()=>{
 for(const level of ["district","neighborhood","block","destination"])assert.ok(taxi.includes('state.level="'+level+'"')||taxi.includes('"'+level+'"'));
 assert.match(taxi,/blueprint\.districts\.forEach/);
 assert.match(taxi,/function neighborhoods\(\)/);
 assert.match(taxi,/state\.model\.parcels/);
 assert.match(taxi,/state\.neighborhood\.buildings/);
 assert.match(taxi,/function activate\(node,label,action\)/);
 assert.match(taxi,/event\.key===\"Enter\"\|\|event\.key===\" \\"/);
 assert.match(taxi,/aria-label/);
 assert.match(taxi,/beginFlight\(\)/);
 assert.match(taxi,/getPointAtLength/);
 assert.match(taxi,/state\.phase="arrived"/);
 assert.match(taxi,/state\.phase="walking"/);
 assert.equal(catalog.districts.filter(d=>d.modelPath).length,2);
 assert.equal(blueprint.districts.length,5);
});

test("taxi experience is connected to the shared City district model and documents its evidence boundary",()=>{
 assert.match(scene,/mountTaxiExperience\(\{catalog,blueprint/);
 assert.match(scene,/onDistrictLoaded:model=>\{districtModel=model/);
 assert.match(html,/REAR SEAT NAVIGATION/);
 assert.match(html,/HAIL ANOTHER TAXI/);
 assert.match(taxi,/DISTRICT MODEL NOT YET CONNECTED/);
});
