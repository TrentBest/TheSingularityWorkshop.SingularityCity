import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");
const json=async path=>JSON.parse(await read(path));
test("interactive atlas exposes every blueprint district as a direct entry",async()=>{
 const blueprint=await json("data/city-blueprint.json"),districtCatalog=await json("data/districts/catalog.json"),atlas=await read("atlas.html"),explorer=await read("assets/js/district-explorer.mjs");
 for(const district of blueprint.districts)assert.match(atlas,new RegExp("district.html\\?district="+district.id));
 assert.ok(atlas.includes("living-city-atlas.svg"));
 for(const district of blueprint.districts){assert.ok(districtCatalog.districts.some(item=>item.id===district.id),district.id+" must have a catalog record");}
 assert.ok(explorer.includes("districtCatalogUrl"));assert.ok(explorer.includes("districtCatalog.districts.find"));assert.ok(explorer.includes("blueprint-only"));
 for(const key of ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"])assert.ok(explorer.includes(key));
});
test("civic district explorer is bound to authored parcel and building identities",async()=>{
 const model=await json("data/districts/civic-quarter.json"),explorer=await read("assets/js/district-explorer.mjs");
 assert.equal(model.buildings.length,5);assert.equal(model.parcels.filter(p=>p.buildingIds.length).length,5);assert.equal(new Set(model.buildings.map(b=>b.parcelId)).size,5);
 assert.ok(explorer.includes("buildingId"));assert.ok(explorer.includes("building.html?district="));assert.ok(explorer.includes("record.modelPath"));assert.ok(explorer.includes("transformSpatialPoint"));assert.ok(explorer.includes("districtTransform.sourceFrame.id"));
 for(const building of model.buildings)assert.ok(building.rooms.length>0);
});
test("nested building reader renders authored floors and room identities",async()=>{
 const html=await read("building.html"),reader=await read("assets/js/building-explorer.mjs"),model=await json("data/districts/civic-quarter.json");
 assert.ok(html.includes("building-explorer.mjs"));assert.ok(reader.includes("data/districts/catalog.json"));assert.ok(reader.includes("record.modelPath"));
 for(const building of model.buildings)for(const room of building.rooms){assert.ok(reader.includes("room.name"));assert.ok(room.id.startsWith("civic-room-"));}
 assert.ok(reader.includes("Floor "));assert.ok(reader.includes("Room geometry is an illustrative layout"));
});
test("system cards resolve to concept pages and sourcebook readers load authored sources",async()=>{
 const city=await read("assets/js/city.js"),concept=await read("concept.html"),reader=await read("sourcebook.html"),readerJs=await read("assets/js/sourcebook.mjs"),books=await json("data/sourcebooks.json");
 assert.ok(city.includes("concept.html?system="));assert.ok(concept.includes("concept.mjs"));assert.ok(reader.includes("sourcebook.mjs"));assert.ok(readerJs.includes("book.source"));
 assert.equal(books.books.length,10);
 for(const book of books.books){assert.ok((await read(book.source)).length>500,book.source+" should contain authored content");assert.ok((await read(book.descriptor)).length>20,book.descriptor+" should contain a descriptor");assert.ok((await read(book.cover)).startsWith("<svg"),book.cover+" should be an SVG cover");}
});


test("connected district identities flow through first-person, isometric and interior manifestations",async()=>{
 const catalog=await json("data/districts/catalog.json"),street=await read("assets/js/street-explorer.mjs"),streetHtml=await read("street.html"),iso=await read("assets/js/isometric-city.mjs"),isoHtml=await read("isometric.html"),interior=await read("assets/js/building-explorer.mjs"),district=await read("assets/js/district-explorer.mjs"),districtHtml=await read("district.html");
 const connected=catalog.districts.filter(item=>item.modelStatus==="connected-synthetic-proof");
 assert.ok(connected.length>=2);
 for(const item of connected){
  const model=await json(item.modelPath);
  assert.equal(model.district.id,item.id);
  assert.ok(model.district.coordinateSpace.width>0&&model.district.coordinateSpace.height>0);
  assert.ok(model.buildings.length>0);
 }
 assert.ok(street.includes('get("district")')&&street.includes('data/districts/catalog.json')&&street.includes("record.modelPath"));
 assert.ok(iso.includes('get("district")')&&iso.includes('data/districts/catalog.json')&&iso.includes("record.modelPath"));
 assert.ok(interior.includes('catalog.districts.find(item=>item.id===district)')&&interior.includes("record.modelPath"));
 assert.ok(district.includes('street.html?district=')&&district.includes('isometric.html?district='));
 assert.ok(streetHtml.includes('id="isometric-link"')&&isoHtml.includes('id="first-person-link"')&&districtHtml.includes('id="street-link"')&&districtHtml.includes('id="iso-link"'));
 assert.ok(!street.includes("civic-quarter.json")&&!iso.includes("civic-quarter.json")&&!interior.includes("civic-quarter.json"));
});
