import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
const genesis=await readFile(new URL("../assets/js/city-genesis.mjs",import.meta.url),"utf8");
const eras=await readFile(new URL("../assets/js/city-genesis-eras.mjs",import.meta.url),"utf8");
const iso=await readFile(new URL("../assets/js/isometric-city.mjs",import.meta.url),"utf8");
const isoHtml=await readFile(new URL("../isometric.html",import.meta.url),"utf8");
const street=await readFile(new URL("../assets/js/street-explorer.mjs",import.meta.url),"utf8");
const streetHtml=await readFile(new URL("../street.html",import.meta.url),"utf8");
const doc=await readFile(new URL("../docs/GENESIS_AND_MANIFESTATION.md",import.meta.url),"utf8");
const workflow=await readFile(new URL("../.github/workflows/pages.yml",import.meta.url),"utf8");
const pagesDoc=await readFile(new URL("../docs/PAGES_EXPERIENCE.md",import.meta.url),"utf8");
const inhabited=await readFile(new URL("../docs/INHABITED_GENESIS_AND_PHYSICS_HANDOFF.md",import.meta.url),"utf8");
test("City opens with an 18-second ship landing and civilization-scale regional reveal", () => {
  assert.match(html, /id="genesis-world"/);
  assert.match(html, /id="replay-genesis"/);
  assert.match(html, /id="manifestation-choice"/);
  assert.match(html, /city-genesis\.mjs/);
  assert.match(html, /city-genesis-eras\.mjs/);
  assert.match(html, /300 illustrative years/);
  assert.match(genesis, /const duration = 18000/);
  assert.match(genesis, /let CITY_WORLD = \{ width: 2600, height: 1500/);
  assert.match(genesis, /let CITY_CENTERS = \[/);
  assert.match(genesis, /function buildCityBuildings\(centers, formsPerCenter\)/);
  assert.match(genesis, /length: formsPerCenter/);
  assert.match(genesis, /cameraScale = baseScale \* \(2\.15 - 1\.15 \* ease\)/);
  assert.match(genesis, /300 YEARS LATER/);
  assert.match(genesis, /FOUNDING YEAR/);
  assert.doesNotMatch(genesis, /arrivalPlate/);
  assert.doesNotMatch(genesis, /length: 1050/);
  assert.match(genesis, /drawNature/);
  assert.match(genesis, /drawCity/);
  assert.match(genesis, /prefers-reduced-motion/);
  assert.match(genesis, /showFinalCity/);
  assert.match(genesis, /replayGenesis/);
  assert.match(genesis, /replay\.addEventListener\("click", replayGenesis\)/);
  assert.match(genesis, /THE ARRIVAL/);
  assert.match(genesis, /THE COLONY/);
  assert.match(genesis, /THE MEGACITY/);
  assert.match(genesis, /THE GIGACITY/);
});

test("the landing craft is a single chronology-driven event synchronized with skip and replay", () => {
  assert.match(eras, /const duration = 18000/);
  assert.match(eras, /alignLandingToCitySnapshot/);
  assert.match(eras, /FOUNDING SITE  \/  YEAR ZERO/);
  assert.match(eras, /departureStart/);
  assert.match(eras, /departureEnd/);
  assert.match(eras, /context\.save\(\)/);
  assert.match(eras, /touchdown/);
  assert.match(eras, /city:genesis-finish/);
  assert.match(eras, /city:genesis-replay/);
  assert.match(genesis, /city:genesis-finish/);
  assert.match(genesis, /city:genesis-replay/);
  assert.doesNotMatch(eras, /drawHouse|drawFactory|drawCranes/);
});

test("regional growth preserves multiple centers, transit links, watershed and protected habitat", () => {
  const centers = [...genesis.matchAll(/\{ id: "([^"]+)", x:/g)].map(match => match[1]);
  assert.equal(centers.length, 12);
  assert.equal(new Set(centers).size, 12);
  assert.match(genesis, /river basin/);
  assert.match(genesis, /Protected ecological corridors/);
  assert.match(genesis, /rapid-transit and freight spines/);
  assert.match(genesis, /local street grids/i);
  assert.match(genesis, /not authoritative parcels, surveyed geography, or a growth solver/);
  assert.match(doc, /18-second/);
  assert.match(doc, /6,240 deterministic building forms/);
  assert.match(inhabited, /300 YEARS LATER/);
});

test("first-person and isometric manifestations are separately reachable and share district records",()=>{
 assert.match(isoHtml,/iso-world/);assert.match(isoHtml,/isometric-city\.mjs/);assert.match(iso,/canvas\.addEventListener\("click"/);assert.match(iso,/target=\{/);
 assert.match(iso,/model\.buildings/);assert.match(iso,/model\.parcels/);assert.match(iso,/data\/districts\/catalog\.json/);assert.match(iso,/record\.modelPath/);assert.match(iso,/get\("district"\)/);
 assert.match(street,/ArrowUp/);assert.match(street,/ArrowDown/);assert.match(street,/ArrowLeft/);assert.match(street,/ArrowRight/);assert.match(street,/function collides\(x,z\)/);assert.match(street,/b\.bounds\.halfWidth\+radius/);assert.match(street,/if\(!collides\(nextX,state\.z\)\)/);assert.match(street,/data\/districts\/catalog\.json/);assert.match(street,/record\.modelPath/);
 assert.match(streetHtml,/WASD \/ ARROW KEYS/);
});
test("growth and platform claims retain their evidence boundaries",()=>{
 assert.match(doc,/deterministic, authored visual proof/);assert.match(doc,/not yet a validated urban-growth simulator/);
 assert.match(doc,/MyVR/);assert.match(doc,/Quest/);assert.match(doc,/not a production city renderer/);
 assert.match(doc,/Skip and Replay/);assert.match(doc,/StoryBuilder destination declaration/);
 assert.match(workflow,/storybuilder-destination\.json/);assert.match(workflow,/sourceRevision/);
 assert.match(workflow,/destinationId/);assert.match(pagesDoc,/exact source SHA/);
 assert.match(doc,/INHABITED_GENESIS_AND_PHYSICS_HANDOFF\.md/);assert.match(pagesDoc,/INHABITED_GENESIS_AND_PHYSICS_HANDOFF\.md/);
 assert.match(inhabited,/Authoritative world time/);assert.match(inhabited,/Cinematic presentation time/);assert.match(inhabited,/\*\*Physics:\*\*/);assert.match(inhabited,/temporary browser fixture only/);assert.match(inhabited,/does not claim/);
});

test("inhabited Genesis reveals the selected district inside the walkable world",()=>{
 assert.ok(html.includes('href="street.html?genesis=1"'));assert.ok(html.includes("class=\"genesis-inhabit\""));assert.match(streetHtml,/id="genesis-controls"/);assert.match(streetHtml,/id="genesis-progress"/);assert.match(streetHtml,/id="genesis-stage"/);
 assert.match(street,/GENESIS_DURATION=60000/);assert.match(street,/function buildWorld\(data,progress=1\)/);assert.match(street,/genesisStarted=performance\.now\(\)/);assert.match(street,/function updateGenesis\(progress\)/);assert.match(street,/function setupGenesis\(\)/);assert.match(street,/const revealStart=\.49\+buildingIndex\*\.045/);assert.match(street,/const localProgress=Math\.max\(0,Math\.min\(1,\(progress-revealStart\)\/\.36\)\)/);assert.match(street,/baseFloors=Math\.min\(2,b\.floors\)/);
 assert.match(inhabited,/presentation clock/);
});
