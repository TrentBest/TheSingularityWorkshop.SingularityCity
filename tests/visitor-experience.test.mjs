import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");
const json=async path=>JSON.parse(await read(path));
test("interactive atlas exposes every blueprint district as a direct entry",async()=>{
 const blueprint=await json("data/city-blueprint.json"),atlas=await read("atlas.html"),explorer=await read("assets/js/district-explorer.mjs");
 for(const district of blueprint.districts)assert.match(atlas,new RegExp("district.html\\?district="+district.id));
 assert.match(atlas,/living-city-atlas\.svg/);
 for(const id of ["workshop","civic","transit","underworks","waterfront"])assert.ok(explorer.includes(id));
 for(const key of ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"])assert.ok(explorer.includes(key));
});
test("system cards resolve to concept pages and sourcebook readers load authored sources",async()=>{
 const city=await read("assets/js/city.js"),concept=await read("concept.html"),reader=await read("sourcebook.html"),readerJs=await read("assets/js/sourcebook.mjs"),books=await json("data/sourcebooks.json");
 assert.match(city,/concept\.html\?system=/);assert.match(concept,/concept\.mjs/);assert.match(reader,/sourcebook\.mjs/);assert.match(readerJs,/book\.source/);
 assert.equal(books.books.length,10);
 for(const book of books.books){assert.ok((await read(book.source)).length>500,book.source+" should contain authored content");assert.ok((await read(book.descriptor)).length>20,book.descriptor+" should contain a descriptor");assert.ok((await read(book.cover)).startsWith("<svg"),book.cover+" should be an SVG cover");}
});
