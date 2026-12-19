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
test("City opens with a silent nature-to-city genesis sequence and a real mode choice",()=>{
 assert.match(html,/id="genesis-world"/);assert.match(html,/id="replay-genesis"/);assert.match(html,/id="manifestation-choice"/);assert.match(html,/city-genesis\.mjs/);
 assert.match(html,/street\.html/);assert.match(html,/isometric\.html/);assert.match(html,/MASSIVE_WORLD_SIMULATION_ARCHITECTURE\.md/);assert.match(html,/THE TECHNOLOGY/);
 assert.match(html,/id="genesis-caption"/);assert.match(genesis,/storyBeats/);assert.match(genesis,/THE ARRIVAL/);assert.match(genesis,/THE COLONY/);assert.match(genesis,/THE TOWN/);assert.match(genesis,/THE MEGACITY/);assert.match(genesis,/THE GIGACITY/);assert.match(genesis,/SINGULARITY CITY/);assert.match(genesis,/updateStoryBeat/);
 assert.match(genesis,/drawCloudLayers/);assert.match(genesis,/drawForestCanopy/);assert.match(genesis,/cameraPush/);
 assert.match(genesis,/singularity-city-arrival\.svg/);assert.match(genesis,/drawArrivalPlate/);assert.match(genesis,/ctx\.drawImage\(arrivalPlate/);
 assert.match(genesis,/drawNature/);assert.match(genesis,/drawCity/);assert.match(genesis,/duration\s*=\s*42000/);
 assert.match(genesis,/length: 1050/);assert.match(genesis,/drawSkylineAtmosphere/);assert.match(genesis,/drawInfrastructure/);
 assert.match(genesis,/drawRiver/);assert.match(genesis,/prefers-reduced-motion/);assert.match(genesis,/const floorHeight/);assert.match(genesis,/const foundationFloors/);assert.match(genesis,/const visibleFloors/);assert.match(genesis,/profile: Math\.floor/);assert.match(genesis,/lower floors and their window coordinates never move/);
 assert.match(html,/city-genesis-eras\.mjs/);assert.match(eras,/prefers-reduced-motion/);assert.match(eras,/drawShip/);assert.match(eras,/drawHouse/);assert.match(eras,/drawFactory/);assert.match(eras,/context\.save\(\)/);assert.match(eras,/const baseHeight/);assert.match(eras,/const floorHeight/);assert.match(eras,/upperProgress/);assert.match(eras,/FOUNDING LANDING SITE/);assert.match(eras,/drawCranes/);assert.match(eras,/length: 64/);assert.match(eras,/length: 34/);assert.match(genesis,/showFinalCity/);assert.match(genesis,/replayGenesis/);assert.match(genesis,/replay\.addEventListener\("click", replayGenesis\)/);
});

test("the landing renderer uses its owned context and holds a visible touchdown", () => {
  const shipStart = eras.indexOf("function drawShip(");
  const shipEnd = eras.indexOf("function drawHouse(", shipStart);
  assert.ok(shipStart >= 0 && shipEnd > shipStart, "ship renderer must exist");
  const ship = eras.slice(shipStart, shipEnd);
  assert.equal(ship.includes("ctx"), false, "landing renderer must not reference an undefined ctx");
  assert.ok(ship.includes("context.save()"));
  assert.match(ship, /touchdown/);
  assert.match(ship, /FOUNDING LANDING SITE/);
  assert.match(ship, /parked/);
});
test("habitat and industrial construction preserve the foundation while adding roof modules", () => {
  for (const [name, nextName] of [["drawHouse", "drawFactory"], ["drawFactory", "drawCranes"]]) {
    const rendererStart = eras.indexOf("function " + name + "(");
    const rendererEnd = eras.indexOf("function " + nextName + "(", rendererStart);
    assert.ok(rendererStart >= 0 && rendererEnd > rendererStart, name + " renderer must exist");
    const renderer = eras.slice(rendererStart, rendererEnd);
    assert.match(renderer, /const baseHeight/);
    assert.match(renderer, /const floorHeight/);
    assert.match(renderer, /upperProgress/);
    assert.match(renderer, /baseTop = ground - baseHeight/);
  }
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
