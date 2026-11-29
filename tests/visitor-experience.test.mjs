import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");
const json=async path=>JSON.parse(await read(path));
test("interactive atlas exposes every blueprint district as a direct entry",async()=>{
 const blueprint=await json("data/city-blueprint.json"),atlas=await read("atlas.html"),explorer=await read("assets/js/district-explorer.mjs");
 for(const district of blueprint.districts)assert.match(atlas,new RegExp("district.html\\?district="+district.id));
 assert.match(atlas,/living-city-atlas\\.svg/);
 for(const id of ["workshop","civic","transit","underworks","waterfront"])assert.ok(explorer.includes(id));
 for(const key of ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"])assert.ok(explorer.includes(key));
});
test("civic district explorer is bound to authored parcel and building identities",async()=>{
 const model=await json("data/districts/civic-quarter.json"),explorer=await read("assets/js/district-explorer.mjs");
 assert.equal(model.buildings.length,3);assert.equal(model.parcels.filter(p=>p.buildingIds.length).length,3);
 for(const building of model.buildings){assert.ok(explorer.includes("buildingId"));assert.ok(building.rooms.length>0);}
 assert.match(explorer,/building\\.html\\?district=/);assert.match(explorer,/data\\/districts\\/civic-quarter\\.json/);
});
test("nested building reader renders authored floors and room identities",async()=>{
 const html=await read("building.html"),reader=await read("assets/js/building-explorer.mjs"),model=await json("data/districts/civic-quarter.json");
 assert.match(html,/building-explorer\\.mjs/);assert.match(reader,/data\\/districts\\/civic-quarter\\.json/);
 for(const building of model.buildings)for(const room of building.rooms){assert.ok(reader.includes("room.name"));assert.ok(room.id.startsWith("civic-room-"));}
 assert.match(reader,/Floor /);assert.match(reader,/room geometry is an illustrative layout/);
});
test("system cards resolve to concept pages and sourcebook readers load authored sources",async()=>{
 const city=await read("assets/js/city.js"),concept=await read("concept.html"),reader=await read("sourcebook.html"),readerJs=await read("assets/js/sourcebook.mjs"),books=await json("data/sourcebooks.json");
 assert.match(city,/concept\\.html\\?system=/);assert.match(concept,/concept\\.mjs/);assert.match(reader,/sourcebook\\.mjs/);assert.match(readerJs,/book\\.source/);
 assert.equal(books.books.length,10);
 for(const book of books.books){assert.ok((await read(book.source)).length>500,book.source+" should contain authored content");assert.ok((await read(book.descriptor)).length>20,book.descriptor+" should contain a descriptor");assert.ok((await read(book.cover)).startsWith("<svg"),book.cover+" should be an SVG cover");}
});
