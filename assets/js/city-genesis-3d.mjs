import { parseVisualizerBrowserSubmission } from "../../visualization-lab/browser-submission.mjs";
import { createVisualizerWebGpuBackend } from "../../visualization-lab/browser-webgpu-backend.mjs";

const canvas=document.querySelector("#city-surface");
const status=document.querySelector("#status");
const buttons=[...document.querySelectorAll("[data-camera]")];
let device=null,context=null,backend=null,scene=null,baseSubmission=null,disposed=false,observerRevision=0;

function normalize(v){const n=Math.hypot(...v);if(!Number.isFinite(n)||n===0)throw new Error("Invalid camera basis.");return v.map(x=>x/n);}
function subtract(a,b){return a.map((x,i)=>x-b[i]);}
function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function lookAt(eye,target){
 const z=normalize(subtract(eye,target)),x=normalize(cross([0,1,0],z)),y=cross(z,x);
 return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
}
function perspective(fov,aspect,near,far){
 const y=1/Math.tan(fov/2),x=y/aspect;
 return [x,0,0,0,0,y,0,0,0,0,far/(near-far),-1,0,0,near*far/(near-far),0];
}
const cameras={
 aerial:{eye:[18,15,24],target:[0,1,0]},
 street:{eye:[7,3.2,11],target:[0,2.2,0]},
 north:{eye:[0,19,24],target:[0,1,0]}
};
function resize(){
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
 const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.width*(9/16)*dpr));
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;return true;}
 return false;
}
async function initialize(){
 if(backend)return;
 if(!navigator.gpu)throw new Error("WebGPU is unavailable. Open this Pages experience in a WebGPU-capable browser.");
 const adapter=await navigator.gpu.requestAdapter();
 if(!adapter)throw new Error("No compatible WebGPU adapter was provided.");
 device=await adapter.requestDevice();
 context=canvas.getContext("webgpu");
 if(!context)throw new Error("Could not acquire the WebGPU canvas context.");
 context.configure({device,format:navigator.gpu.getPreferredCanvasFormat(),alphaMode:"opaque"});
 backend=createVisualizerWebGpuBackend({device,context,format:navigator.gpu.getPreferredCanvasFormat()});
 device.lost.then(info=>{backend?.dispose();backend=null;status.textContent="WebGPU device lost: "+info.message+". Reload to recreate the device.";});
}
function render(name){
 if(!backend||!baseSubmission)return;
 const camera=cameras[name]??cameras.aerial;
 observerRevision++;
 resize();
 const aspect=canvas.width/canvas.height;
 const submission=parseVisualizerBrowserSubmission({
  ...baseSubmission,
  view:{observerPosition:camera.eye,viewMatrix:lookAt(camera.eye,camera.target),projectionMatrix:perspective(Math.PI/3,aspect,0.1,160)}
 });
 const result=backend.render(submission);
 buttons.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.camera===name)));
 status.textContent="VISUALIZE WEBGPU SUBMITTED\n"+
  "City source: "+scene.source.sourceId+" @ "+scene.source.sourceRevision+"\n"+
  "Coordinate space: "+scene.coordinateSpace.id+" ("+scene.coordinateSpace.unit+", "+scene.coordinateSpace.handedness+", up "+scene.coordinateSpace.upAxis+")\n"+
  "Stable City entities: "+scene.entities.length+"\n"+
  "Depth-tested ordered draws: "+result.drawCalls+" · indices: "+result.indexCount+"\n"+
  "Observer: "+scene.observer.id+" @ "+observerRevision+" · view: "+name+" · GPU geometry uploads: "+result.geometryUploadCount+"\n"+
  "Visualize backend: "+result.draws.length+" entity/part records preserved.";
}
async function start(){
 try{
  const response=await fetch("./data/visualization/city-genesis.v1.json",{cache:"no-store"});
  if(!response.ok)throw new Error("Could not load City scene source ("+response.status+").");
  scene=await response.json();
  if(scene.schema!=="singularity-city.browser-scene.v1"||!scene.coordinateSpace?.id||!scene.coordinateSpace?.unit)
   throw new Error("City scene schema or coordinate-space declaration is invalid.");
  if(!Array.isArray(scene.entities)||scene.entities.length!==scene.visualizeSubmission?.commands?.length)
   throw new Error("City semantic entity catalog does not match the submitted draw commands.");
  const ids=new Set(scene.entities.map(entity=>entity.id));
  if(ids.size!==scene.entities.length||scene.visualizeSubmission.commands.some(command=>!ids.has(command.entityId)))
   throw new Error("City semantic entity identities are missing or duplicated.");
  baseSubmission=parseVisualizerBrowserSubmission(scene.visualizeSubmission);
  await initialize();
  render("aerial");
 }catch(error){status.textContent="CITY WEBGPU INITIALIZATION FAILED\n"+(error?.stack??error?.message??String(error));}
}
buttons.forEach(button=>button.addEventListener("click",()=>render(button.dataset.camera)));
window.addEventListener("resize",()=>{if(backend)render(buttons.find(button=>button.getAttribute("aria-pressed")==="true")?.dataset.camera??"aerial");});
function dispose(){
 if(disposed)return;disposed=true;backend?.dispose();backend=null;context?.unconfigure();context=null;device?.destroy();device=null;
}
window.addEventListener("pagehide",dispose,{once:true});
start();
