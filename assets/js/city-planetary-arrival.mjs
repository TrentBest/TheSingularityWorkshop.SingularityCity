const ID = Object.freeze({ planet: 2101, atmosphere: 2102, visitorCraft: 2103, reentryPlume: 2104 });
const RESOURCE = Object.freeze({ sphere: 201, craft: 202, plume: 203, planet: 21, atmosphere: 22, craftMaterial: 23, plumeMaterial: 24 });
const DURATION_MS = 60000;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t=clamp(value); return t*t*(3-2*t); };
const lerp = (a,b,t) => a+(b-a)*t;

function sphereGeometry(latitudeBands=18, longitudeBands=28) {
  const positions=[],indices=[];
  for(let lat=0;lat<=latitudeBands;lat++){
    const theta=lat*Math.PI/latitudeBands, sinTheta=Math.sin(theta), cosTheta=Math.cos(theta);
    for(let lon=0;lon<=longitudeBands;lon++){
      const phi=lon*2*Math.PI/longitudeBands;
      positions.push(sinTheta*Math.cos(phi),cosTheta,sinTheta*Math.sin(phi));
    }
  }
  for(let lat=0;lat<latitudeBands;lat++) for(let lon=0;lon<longitudeBands;lon++){
    const a=lat*(longitudeBands+1)+lon,b=a+longitudeBands+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  return {id:RESOURCE.sphere,revision:1,vertexLayout:"position.xyz.float32",positions,indexFormat:"uint32",indices};
}

function craftGeometry() {
  // Authored presentation proxy: pointed nose, broad wings and a raised cabin.
  const positions=[
    0,0,1.9,  -0.48,-0.12,-0.9,  0.48,-0.12,-0.9,
    -2.0,-0.16,-0.55, 2.0,-0.16,-0.55,
    0,0.42,-0.45, -0.38,0.05,-0.95, 0.38,0.05,-0.95,
    0,-0.32,-1.15
  ];
  const indices=[0,1,2, 1,3,2, 2,4,0, 0,4,1, 0,5,7, 0,6,5, 0,7,2, 0,1,6, 1,8,3, 2,4,8, 1,3,8, 2,8,7];
  return {id:RESOURCE.craft,revision:1,vertexLayout:"position.xyz.float32",positions,indexFormat:"uint32",indices};
}
function plumeGeometry() {
  return {id:RESOURCE.plume,revision:1,vertexLayout:"position.xyz.float32",
    positions:[-0.28,0,0,0.28,0,0,0,-1.9,0,0,0,0.28,0,0,-0.28,0,-1.9,0],
    indexFormat:"uint32",indices:[0,1,2,3,4,5,0,3,5,1,4,5,0,2,3,1,3,2]};
}
function transform(scale,position,rotationY=0) {
  const c=Math.cos(rotationY),s=Math.sin(rotationY);
  return [c*scale[0],0,-s*scale[0],0, 0,scale[1],0,0, s*scale[2],0,c*scale[2],0,
    position[0],position[1],position[2],1];
}
function command(geometryId,materialId,entityId,worldTransform,indexCount) {
  return {geometryId,materialId,worldTransform,indexCount,firstIndex:0,baseVertex:0,
    representation:"interactive",instanceResourceId:null,instanceCount:1,firstInstance:0,entityId,partId:1};
}
export const planetaryArrivalShots = Object.freeze({
  "orbital-establishing":{eye:[27,22,34],target:[0,9,0]},
  "approach-chase":{eye:[13,16,24],target:[0,11,0]},
  "reentry-profile":{eye:[22,12,16],target:[0,10,0]},
  "landing-ground":{eye:[8,12,13],target:[0,10,0]},
  "colony-overview":{eye:[0,29,34],target:[0,10,0]},
  "craft-close":{eye:[2,12.5,4],target:[0,11,0]}
});
export const planetaryArrivalDurationMs = DURATION_MS;

export function createPlanetaryArrivalFrame(baseSubmission,timeMs=0,shot="orbital-establishing") {
  if(!baseSubmission||!Array.isArray(baseSubmission.commands)) throw new TypeError("A validated City Visualize submission is required.");
  if(!Number.isFinite(timeMs)) throw new TypeError("Simulation time must be finite.");
  const time= Math.max(0,Math.min(DURATION_MS,timeMs));
  const descent=smooth((time-7000)/39000);
  const craftPosition=[lerp(18,0,descent),lerp(19,11.15,descent),lerp(18,0,descent)];
  const heading=Math.atan2(-craftPosition[0],-craftPosition[2]);
  const entry=clamp((time-12000)/22000);
  const plumeScale= time>=46000 ? 0 : smooth(entry)* (1-smooth((time-39000)/7000));
  const commands=baseSubmission.commands.map(item=>({
    ...item,worldTransform:[...item.worldTransform.slice(0,13),item.worldTransform[13]+10.22,...item.worldTransform.slice(14)]
  }));
  const planet=sphereGeometry(),craft=craftGeometry(),plume=plumeGeometry();
  const planetCommand=command(RESOURCE.sphere,RESOURCE.planet,ID.planet,transform([10,10,10],[0,0,0]),planet.indices.length);
  const atmosphereCommand=command(RESOURCE.sphere,RESOURCE.atmosphere,ID.atmosphere,transform([10.45,10.45,10.45],[0,0,0]),planet.indices.length);
  const craftCommand=command(RESOURCE.craft,RESOURCE.craftMaterial,ID.visitorCraft,
    transform([0.9,0.9,0.9],craftPosition,heading),craft.indices.length);
  const plumeCommand=command(RESOURCE.plume,RESOURCE.plumeMaterial,ID.reentryPlume,
    transform([0.7*plumeScale,0.7*plumeScale,0.7*plumeScale],
      [craftPosition[0],craftPosition[1]-0.15,craftPosition[2]-1.0],heading),plume.indices.length);
  const commandsWithArrival=[planetCommand,atmosphereCommand,...commands,craftCommand];
  if(plumeScale>0.01) commandsWithArrival.push(plumeCommand);
  const camera=planetaryArrivalShots[shot]??planetaryArrivalShots["orbital-establishing"];
  return {
    ...baseSubmission,
    view:baseSubmission.view,
    commands:commandsWithArrival,
    geometries:[...baseSubmission.geometries,planet,craft,plume],
    materials:[...baseSubmission.materials,
      {id:RESOURCE.planet,revision:1,baseColorLinear:[0.10,0.27,0.34,1],isDoubleSided:true},
      {id:RESOURCE.atmosphere,revision:1,baseColorLinear:[0.10,0.42,0.68,0.22],isDoubleSided:true},
      {id:RESOURCE.craftMaterial,revision:1,baseColorLinear:[0.72,0.78,0.82,1],isDoubleSided:true},
      {id:RESOURCE.plumeMaterial,revision:1,baseColorLinear:[1,0.25,0.035,0.82],isDoubleSided:true}],
    instances:baseSubmission.instances,
    imageCompositions:baseSubmission.imageCompositions,
    simulation:{timeMs:time,phase:time<7000?"orbital-arrival":time<30000?"atmospheric-entry":time<46000?"powered-descent":time<52000?"touchdown":"settlement",craftPosition,shot}
  };
}
