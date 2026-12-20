import { parseVisualizerBrowserSubmission } from "../../visualization-lab/browser-submission.mjs";
import { createVisualizerWebGpuBackend } from "../../visualization-lab/browser-webgpu-backend.mjs";
import { createPlanetaryArrivalFrame, planetaryArrivalShots, planetaryArrivalDurationMs } from "./city-planetary-arrival.mjs";

const canvas=document.querySelector("#city-surface");
const status=document.querySelector("#status");
const buttons=[...document.querySelectorAll("[data-camera]")];
const timeline=document.querySelector("#timeline");
const playButton=document.querySelector("#play");
const timeLabel=document.querySelector("#time-label");
let device=null,context=null,backend=null,scene=null,baseSubmission=null,disposed=false,observerRevision=0;
let simulationTime=0,playing=false,lastFrame=0,animationHandle=0,currentShot="orbital-establishing";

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
 const format=navigator.gpu.getPreferredCanvasFormat();
 context.configure({device,format,alphaMode:"opaque"});
 backend=createVisualizerWebGpuBackend({device,context,format});
 device.lost.then(info=>{backend?.dispose();backend=null;status.textContent="WebGPU device lost: "+info.message+". Reload to recreate the device.";});
}
function render(){
 if(!backend||!baseSubmission)return;
 observerRevision++;
 resize();
 const camera=planetaryArrivalShots[currentShot];
 const aspect=canvas.width/canvas.height;
 const composed=createPlanetaryArrivalFrame(baseSubmission,simulationTime,currentShot);
 const submission=parseVisualizerBrowserSubmission({
  ...composed,
  view:{observerPosition:camera.eye,viewMatrix:lookAt(camera.eye,camera.target),projectionMatrix:perspective(Math.PI/3,aspect,0.1,160)}
 });
 const result=backend.render(submission);
 timeline.value=String(simulationTime);
 timeLabel.textContent=(simulationTime/1000).toFixed(1)+"s / 60s · "+composed.simulation.phase.replaceAll("-"," ");
 buttons.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.camera===currentShot)));
 status.textContent="VISUALIZE WEBGPU · PLANETARY ARRIVAL\n"+
  "Simulation: "+composed.simulation.timeMs+" ms · phase: "+composed.simulation.phase+"\n"+
  "Visitor craft: ["+composed.simulation.craftPosition.map(v=>v.toFixed(2)).join(", ")+"] · shot: "+currentShot+"\n"+
  "City source: "+scene.source.sourceId+" @ "+scene.source.sourceRevision+" · observer: "+scene.observer.id+" @ "+observerRevision+"\n"+
  "Planet + atmosphere + settlement + craft: "+result.drawCalls+" depth-tested draws · "+result.indexCount+" indices\n"+
  "GPU geometry uploads: "+result.geometryUploadCount+" · deterministic simulation clock (independent of wall time).";
}
function tick(now){
 if(!playing)return;
 if(lastFrame===0)lastFrame=now;
 simulationTime=Math.min(planetaryArrivalDurationMs,simulationTime+Math.min(100,now-lastFrame)*1.0);
 lastFrame=now;
 render();
 if(simulationTime>=planetaryArrivalDurationMs){playing=false;lastFrame=0;playButton.textContent="Replay arrival";return;}
 animationHandle=requestAnimationFrame(tick);
}
function setPlaying(value){
 playing=value;lastFrame=0;playButton.textContent=playing?"Pause":"Play arrival";
 if(playing)animationHandle=requestAnimationFrame(tick);
 else if(animationHandle)cancelAnimationFrame(animationHandle);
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
  render();
 }catch(error){status.textContent="CITY WEBGPU INITIALIZATION FAILED\n"+(error?.stack??error?.message??String(error));}
}
buttons.forEach(button=>button.addEventListener("click",()=>{currentShot=button.dataset.camera;render();}));
timeline.addEventListener("input",()=>{simulationTime=Number(timeline.value);render();});
playButton.addEventListener("click",()=>{if(simulationTime>=planetaryArrivalDurationMs)simulationTime=0;setPlaying(!playing);render();});
window.addEventListener("resize",()=>{if(backend)render();});
function dispose(){
 if(disposed)return;disposed=true;setPlaying(false);backend?.dispose();backend=null;context?.unconfigure();context=null;device?.destroy();device=null;
}
window.addEventListener("pagehide",dispose,{once:true});
start();
