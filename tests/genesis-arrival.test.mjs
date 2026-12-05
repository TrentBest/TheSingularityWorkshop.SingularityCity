import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const root=new URL("../",import.meta.url);
const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
const genesis=await readFile(new URL("../assets/js/city-genesis.mjs",import.meta.url),"utf8");
const iso=await readFile(new URL("../assets/js/isometric-city.mjs",import.meta.url),"utf8");
const isoHtml=await readFile(new URL("../isometric.html",import.meta.url),"utf8");
const doc=await readFile(new URL("../docs/GENESIS_AND_MANIFESTATION.md",import.meta.url),"utf8");
test("City opens with a silent nature-to-city genesis sequence and a real mode choice",()=>{
 assert.match(html,/id="genesis-world"/);assert.match(html,/id="manifestation-choice"/);assert.match(html,/city-genesis\.mjs/);
 assert.match(html,/street\.html/);assert.match(html,/isometric\.html/);
 assert.match(genesis,/drawNature/);assert.match(genesis,/drawCity/);assert.match(genesis,/duration=26000/);
});
test("first-person and isometric manifestations are separately reachable",()=>{
 assert.match(isoHtml,/iso-world/);assert.match(isoHtml,/isometric-city\.mjs/);assert.match(iso,/canvas\.addEventListener\("click"/);assert.match(iso,/target=\{/);
 assert.match(iso,/data\.buildings/);assert.match(iso,/data\.parcels/);
});
test("growth and platform claims retain their evidence boundaries",()=>{
 assert.match(doc,/deterministic, authored visual proof/);assert.match(doc,/not yet a validated urban-growth simulator/);
 assert.match(doc,/MyVR/);assert.match(doc,/Quest/);assert.match(doc,/not a production city renderer/);
});
