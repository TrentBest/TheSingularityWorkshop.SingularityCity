import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [scene, district] = await Promise.all([\n  readFile(new URL("../assets/js/street-explorer.mjs", import.meta.url), "utf8"),\n  readFile(new URL("../data/districts/civic-quarter.json", import.meta.url), "utf8").then(JSON.parse)\n]);

test("inhabited Genesis renders a landing craft and founding pad in the first-person world", () => {
  const world = scene.slice(scene.indexOf("function buildWorld("), scene.indexOf("\nfunction upload("));
  assert.match(world, /founding pad and arrival craft belong to the inhabited scene/i);
  assert.match(world, /const padX=-6\.5,padZ=-5\.5/);
  assert.match(world, /const altitude=progress<\.18/);
  assert.match(world, /box\(m,padX,hullY,padZ,2\.5,\.72,4\.6/);
  assert.match(world, /progress<\.48/);
});

test("the default Civic Quarter exercises all five inhabited skyline profile families", () => {\n  assert.equal(district.buildings.length, 5);\n  assert.deepEqual(district.buildings.map(building => building.id), [\n    "civic-building-hall", "civic-building-library", "civic-building-clinic",\n    "civic-building-archive", "civic-building-exchange"\n  ]);\n  assert.ok(district.buildings.every(building => building.floors >= 2));\n  assert.match(scene, /profile=buildingIndex%5/);\n});\n\ntest("inhabited Genesis adds upper floors above a stable two-floor podium", () => {
  const world = scene.slice(scene.indexOf("function buildWorld("), scene.indexOf("\nfunction upload("));
  assert.match(world, /floorHeight=\.92,baseFloors=Math\.min\(2,b\.floors\)/);
  assert.match(world, /box\(m,buildingX,\.12,buildingZ,w\+\.24,\.24,d\+\.24/);
  assert.match(world, /upperProgress=upperFloors\*localProgress/);
  assert.match(world, /for\(let floor=0;floor<visibleFloors;floor\+\+\)/);
  assert.match(world, /floorY\+floorHeight\/2/);
  assert.match(world, /existing lower floors never stretch/i);
  assert.match(world, /profile=buildingIndex%5/);
  assert.match(world, /if\(profile===1/);
  assert.match(world, /if\(terrace\)/);
  assert.match(world, /if\(profile===3&&localProgress>\.72\)/);
  assert.match(world, /state\.buildings\.push/);
});
