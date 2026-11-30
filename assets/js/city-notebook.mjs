const catalogUrl="data/places.json";
const storageKey="singularity-city:visitor-notebook:v1";
const schema="singularity-city.visitor-notebook.v1";
const $=id=>document.getElementById(id);
const status=$("notebook-status"),select=$("notebook-place"),note=$("notebook-note"),history=$("notebook-history");
let catalog,notebook;
function emptyNotebook(){return {schema,revision:0,updatedAt:null,lastPlaceId:null,visits:[],notes:{}};}
function validNotebook(value){
 return value&&value.schema===schema&&Number.isInteger(value.revision)&&value.revision>=0&&(value.updatedAt===null||typeof value.updatedAt==="string")&&(value.lastPlaceId===null||typeof value.lastPlaceId==="string")&&Array.isArray(value.visits)&&value.visits.length<=100&&value.visits.every(item=>item&&typeof item.placeId==="string"&&typeof item.visitedAt==="string")&&value.notes&&typeof value.notes==="object"&&!Array.isArray(value.notes)&&Object.entries(value.notes).every(([id,item])=>/^[a-z0-9][a-z0-9-]*$/.test(id)&&item&&typeof item.text==="string"&&item.text.length<=2000&&typeof item.updatedAt==="string");
}
function loadNotebook(){
 try{const raw=localStorage.getItem(storageKey);if(!raw)return emptyNotebook();const parsed=JSON.parse(raw);return validNotebook(parsed)?parsed:emptyNotebook();}
 catch{return emptyNotebook();}
}
function persist(){
 notebook.revision++;notebook.updatedAt=new Date().toISOString();
 try{localStorage.setItem(storageKey,JSON.stringify(notebook));render();status.textContent="Saved in this browser · revision "+notebook.revision;}
 catch{notebook.revision--;status.textContent="Browser storage unavailable or full. Export your notebook to keep this change.";}
}
function render(){
 history.replaceChildren();
 const entries=notebook.visits.slice(0,8);
 if(!entries.length){const empty=document.createElement("p");empty.className="notebook-empty";empty.textContent="No visits recorded yet. Choose a place and make your first entry.";history.append(empty);}
 for(const visit of entries){
  const place=catalog.places.find(item=>item.id===visit.placeId);if(!place)continue;
  const item=document.createElement("article");item.className="notebook-entry";
  const title=document.createElement("strong");title.textContent=place.title;
  const date=document.createElement("time");date.dateTime=visit.visitedAt;date.textContent=new Date(visit.visitedAt).toLocaleString();
  item.append(title,date);history.append(item);
 }
 if(notebook.lastPlaceId&&catalog.places.some(p=>p.id===notebook.lastPlaceId))select.value=notebook.lastPlaceId;
 note.value=notebook.notes[select.value]?.text||"";
}
function recordVisit(){
 const placeId=select.value;if(!catalog.places.some(p=>p.id===placeId))return;
 notebook.lastPlaceId=placeId;notebook.visits.unshift({placeId,visitedAt:new Date().toISOString()});notebook.visits=notebook.visits.slice(0,100);persist();
}
function saveNote(){
 const placeId=select.value;if(!catalog.places.some(p=>p.id===placeId))return;
 const value=note.value.trim();if(value.length>2000){status.textContent="Notes are limited to 2,000 characters.";return;}
 if(value)notebook.notes[placeId]={text:value,updatedAt:new Date().toISOString()};
 else delete notebook.notes[placeId];
 notebook.lastPlaceId=placeId;persist();
}
function exportNotebook(){
 const blob=new Blob([JSON.stringify(notebook,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),link=document.createElement("a");
 link.href=url;link.download="singularity-city-visitor-notebook.json";link.click();URL.revokeObjectURL(url);
 status.textContent="Notebook export prepared. This file is your portable local copy.";
}
async function start(){
 try{
  const response=await fetch(catalogUrl);if(!response.ok)throw new Error("Place catalog unavailable");
  catalog=await response.json();if(catalog.schema!=="singularity-city.catalog.v1"||!Array.isArray(catalog.places))throw new Error("Unsupported place catalog");
  notebook=loadNotebook();
  for(const place of catalog.places){const option=document.createElement("option");option.value=place.id;option.textContent=place.title+" · "+place.district;select.append(option);}
  select.addEventListener("change",()=>{note.value=notebook.notes[select.value]?.text||"";});
  document.addEventListener("city:place-selected",event=>{const id=event.detail?.placeId;if(!catalog.places.some(place=>place.id===id))return;select.value=id;note.value=notebook.notes[id]?.text||"";status.textContent="Map selection linked · "+catalog.places.find(place=>place.id===id).title;});
  $("notebook-visit").addEventListener("click",recordVisit);
  $("notebook-save-note").addEventListener("click",saveNote);
  $("notebook-export").addEventListener("click",exportNotebook);
  render();status.textContent=notebook.revision?"Local notebook restored · revision "+notebook.revision:"Your private browser notebook is ready.";
 }catch(error){status.textContent=error.message;for(const control of [$("notebook-visit"),$("notebook-save-note"),$("notebook-export")])control.disabled=true;}
}
start();
