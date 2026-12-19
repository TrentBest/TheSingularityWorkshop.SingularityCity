import {mountTaxiExperience} from "./taxi-experience.mjs";
const canvas=document.querySelector("#world"),gl=canvas.getContext("webgl",{antialias:true}),requestedDistrict=new URLSearchParams(location.search).get("district")||"civic";
let districtModel;const params=new URLSearchParams(location.search),genesisMode=params.has("genesis"),GENESIS_DURATION=60000;let genesisProgress=genesisMode?0:1,genesisPlaying=genesisMode,lastGenesisStage=-1;const $=s=>document.querySelector(s),state={x:0,y:1.72,z:13,yaw:0,pitch:-.08,keys:new Set(),last:0,buildings:[]};
const vs='attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;uniform mat4 uViewProjection;varying vec3 vColor;void main(){vec3 light=normalize(vec3(-.45,.85,.35));float d=max(dot(normalize(aNormal),light),0.0);vColor=aColor*(.42+d*.58);gl_Position=uViewProjection*vec4(aPosition,1.0);}';
const fs='precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}';
function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function makeProgram(){const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
function mesh(){return{p:[],n:[],c:[]}}
function box(m,cx,cy,cz,w,h,d,color){const x=w/2,y=h/2,z=d/2,faces=[[[ -x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[0,0,1]],[[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[0,0,-1]],[[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],[-1,0,0]],[[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],[1,0,0]],[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],[0,1,0]],[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[0,-1,0]]];for(const f of faces)for(const v of [f[0],f[1],f[2],f[0],f[2],f[3]]){m.p.push(v[0]+cx,v[1]+cy,v[2]+cz);m.n.push(...f[4]);m.c.push(...color)}}
function boxRotated(m,cx,cy,cz,w,h,d,color,angle){const part=mesh();box(part,0,0,0,w,h,d,color);const c=Math.cos(angle),s=Math.sin(angle);for(let i=0;i<part.p.length;i+=3){const x=part.p[i],z=part.p[i+2];m.p.push(cx+x*c+z*s,cy+part.p[i+1],cz-x*s+z*c);m.n.push(part.n[i]*c+part.n[i+2]*s,part.n[i+1],-part.n[i]*s+part.n[i+2]*c);m.c.push(part.c[i],part.c[i+1],part.c[i+2])}}
function buildWorld(data,progress=1){
  const m=mesh(),frame=data.district.coordinateSpace,centerX=frame.width/2,centerZ=frame.height/2;
  state.buildings=[];
  box(m,0,-.18,0,80,.3,80,[.19,.27,.28]);
  // Genesis arrival taxi: deterministic presentation geometry, not Physics flight.
  box(m,0,1.25,7.2,2.35,.72,4.1,[.34,.52,.59]);
  box(m,0,1.72,6.9,1.55,.48,2.5,[.12,.31,.39]);
  box(m,0,1.05,7.2,2.75,.12,3.6,[.18,.29,.34]);
  boxRotated(m,1.25,1.38,7.0,.10,1.12,1.65,[.52,.72,.73],.72);
  for(const [x,z] of [[-1.05,5.7],[1.05,5.7],[-1.05,8.7],[1.05,8.7]]){
    box(m,x,1.98,z,.16,.22,.16,[.69,.78,.72]);
    box(m,x,2.12,z,.92,.07,.12,[.32,.63,.65]);
  }

  // The founding pad and arrival craft belong to the inhabited scene, not the
  // separate canvas cinematic. The craft descends, settles, then lifts away.
  if(progress<.52){
    const padX=-6.5,padZ=-5.5;
    box(m,padX,-.015,padZ,8,.12,7,[.18,.29,.32]);
    box(m,padX,.055,padZ,6.8,.025,5.8,[.28,.39,.40]);
    for(const offset of [-2.4,2.4]){
      box(m,padX+offset,.09,padZ, .12,.035,5.2,[.55,.72,.67]);
      box(m,padX,.09,padZ+offset,6.2,.035,.12,[.55,.72,.67]);
    }
    const altitude=progress<.18?1.65+(1-progress/.18)*10.5:
      progress<.42?1.65:1.65+((progress-.42)/.10)*10.5;
    if(progress<.48){
      const hullY=altitude;
      box(m,padX,hullY,padZ,2.5,.72,4.6,[.58,.68,.70]);
      box(m,padX,hullY+.42,padZ-.35,1.25,.18,2.1,[.20,.43,.53]);
      box(m,padX,hullY-.08,padZ,4.8,.16,1.0,[.35,.48,.53]);
      box(m,padX,hullY-.34,padZ-1.85,.18,.78,.18,[.72,.76,.68]);
      box(m,padX,hullY-.34,padZ+1.85,.18,.78,.18,[.72,.76,.68]);
      for(const side of [-1,1]){
        box(m,padX+side*1.05,hullY-.58,padZ-1.55,.12,.95,.12,[.78,.79,.70]);
        box(m,padX+side*1.05,hullY-.58,padZ+1.55,.12,.95,.12,[.78,.79,.70]);
        box(m,padX+side*1.05,hullY-.98,padZ-1.55,.38,.10,.38,[.28,.39,.43]);
        box(m,padX+side*1.05,hullY-.98,padZ+1.55,.38,.10,.38,[.28,.39,.43]);
      }
      box(m,padX,hullY+.56,padZ-1.5,.42,.12,.42,[.42,.82,.83]);
    }
  }

  for(const [streetIndex,street] of data.streets.entries()){
    if(progress<.2+streetIndex*.055)continue;
    for(let i=0;i+1<street.points.length;i++){
      const a=street.points[i],b=street.points[i+1],
        ax=(a[0]-centerX)/24,az=(a[1]-centerZ)/24,
        bx=(b[0]-centerX)/24,bz=(b[1]-centerZ)/24,
        dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),
        width=street.mode==="street"?1.25:street.mode==="local"?.86:.46,
        color=street.mode==="pedestrian"?[.35,.39,.34]:[.13,.17,.19];
      boxRotated(m,(ax+bx)/2,.005,(az+bz)/2,len,.08,width,color,Math.atan2(-dz,dx));
    }
  }

  const parcels=new Map(data.parcels.map(p=>[p.id,p]));
  for(const [buildingIndex,b] of data.buildings.entries()){
    const revealStart=.49+buildingIndex*.045;
    if(progress<revealStart)continue;
    const localProgress=Math.max(0,Math.min(1,(progress-revealStart)/.36));
    const g=parcels.get(b.parcelId).geometry,
      buildingX=(g.x+g.width/2-centerX)/24,
      buildingZ=(g.y+g.height/2-centerZ)/24,
      w=g.width/24*.72,d=g.height/24*.72,
      floorHeight=.92,baseFloors=Math.min(2,b.floors),
      upperFloors=b.floors-baseFloors,
      upperProgress=upperFloors*localProgress,
      completeUpper=Math.floor(upperProgress),
      partialUpper=upperProgress-completeUpper,
      visibleFloors=baseFloors+completeUpper,
      color=b.id.endsWith("hall")?[.57,.68,.70]:
        b.id.endsWith("library")?[.39,.58,.65]:[.68,.59,.45],
      profile=buildingIndex%5; // tapered, stepped, cantilevered, split-spire, sky-garden

    // Foundation and podium are established once. Each new floor is a module
    // stacked above the previous roof; existing lower floors never stretch.
    box(m,buildingX,.12,buildingZ,w+.24,.24,d+.24,[.40,.51,.53]);
    for(let floor=0;floor<visibleFloors;floor++){
      const floorY=floor*floorHeight,upperLevel=floor-baseFloors;
      let setback=0,offsetX=0,terrace=false;
      if(upperLevel>=0){
        if(profile===0)setback=Math.min(w*.18,upperLevel*.10);
        if(profile===1&&upperLevel>0&&upperLevel%2===0)setback=w*.12;
        if(profile===2)offsetX=upperLevel%2===0?.34:-.34;
        if(profile===3){setback=w*.14;offsetX=upperLevel%2===0?-.38:.38;}
        if(profile===4)terrace=upperLevel%3===1;
      }
      const floorWidth=terrace?w+.72:w-setback*2;
      const floorDepth=terrace?d+.46:d-setback*1.2;
      const floorX=buildingX+offsetX;
      const floorColor=floor<baseFloors?color:[color[0]*.88,color[1]*.91,color[2]*.94];
      box(m,floorX,floorY+floorHeight/2,buildingZ,floorWidth,floorHeight*.94,floorDepth,floorColor);
      for(const side of [-1,1]){
        const count=Math.max(2,Math.floor(floorWidth/.7));
        for(let i=0;i<count;i++){
          const wx=floorX-floorWidth/2+.38+i*.7;
          if(wx<floorX+floorWidth/2-.2)
            box(m,wx,floorY+.48,buildingZ+side*(floorDepth/2+.012),.28,.38,.035,[.12,.27,.34]);
        }
        box(m,floorX+side*(floorWidth/2+.025),floorY+.46,buildingZ,.055,.88,.055,[.28,.52,.58]);
      }
      if(terrace){
        box(m,floorX,floorY+.90,buildingZ,floorWidth+.12,.10,floorDepth+.12,[.24,.43,.36]);
        box(m,floorX,floorY+.98,buildingZ,floorWidth*.68,.06,floorDepth*.64,[.36,.58,.42]);
      }
    }
    if(partialUpper>.08){
      const partialHeight=floorHeight*partialUpper;
      const upperOffset=profile===2?(completeUpper%2===0?.34:-.34):profile===3?(completeUpper%2===0?-.38:.38):0;
      const partialWidth=profile===0?Math.max(w*.62,w-completeUpper*.2):w;
      box(m,buildingX+upperOffset,visibleFloors*floorHeight+partialHeight/2,buildingZ,partialWidth,partialHeight,d,[.48,.60,.62]);
    }
    const roofY=(visibleFloors+partialUpper)*floorHeight;
    box(m,buildingX,roofY+.04,buildingZ,w+.12,.08,d+.12,[.22,.34,.39]);
    if(localProgress>.28){
      box(m,buildingX,roofY+.18,buildingZ,w*.72,.18,d*.72,[.24,.42,.46]);
      for(const side of [-1,1])
        box(m,buildingX+side*w*.34,roofY+.30,buildingZ,.08,.42,d*.72,[.36,.72,.72]);
    }
    if(profile===3&&localProgress>.72){
      for(const side of [-1,1]){
        box(m,buildingX+side*.34,roofY+.70,buildingZ,.16,.92,.16,[.36,.68,.72]);
        box(m,buildingX+side*.34,roofY+1.20,buildingZ,.34,.10,.34,[.72,.78,.70]);
      }
    }
    state.buildings.push({...b,parcelId:b.parcelId,bounds:{x:buildingX,z:buildingZ,halfWidth:w/2,halfDepth:d/2}});
  }

  if(progress>.34){
    const sq=data.publicRealm.spaces[0],g=parcels.get(sq.parcelId).geometry,
      sx=(g.x+g.width/2-centerX)/24,sz=(g.y+g.height/2-centerZ)/24;
    box(m,sx,.04,sz,g.width/24,.12,g.height/24,[.25,.39,.29]);
    for(const [x,z] of [[-5,2],[-3,3],[0,2.5],[2,3],[4,2],[-6,-.1],[6,-.1]]){
      box(m,x,.8,z,.18,1.5,.18,[.36,.27,.18]);
      box(m,x,1.85,z,.95,1.15,.95,[.16,.38,.27]);
    }
  }
  return m;
}
function upload(a){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b}
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function projection(fov,aspect,n,f){const q=1/Math.tan(fov/2),nf=1/(n-f);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0])}
function view(){const cp=Math.cos(state.pitch),sp=Math.sin(state.pitch),sy=Math.sin(state.yaw),cy=Math.cos(state.yaw),fx=sy*cp,fy=sp,fz=-cy*cp,sx=cy,sz=sy,ux=-sy*sp,uy=cp,uz=cy*sp;return new Float32Array([sx,ux,-fx,0,0,uy,-fy,0,sz,uz,-fz,0,-(sx*state.x+sz*state.z),-(ux*state.x+uy*state.y+uz*state.z),fx*state.x+fy*state.y+fz*state.z,1])}
let gpu,program;
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==Math.floor(w*devicePixelRatio)||canvas.height!==Math.floor(h*devicePixelRatio)){canvas.width=Math.floor(w*devicePixelRatio);canvas.height=Math.floor(h*devicePixelRatio);gl.viewport(0,0,canvas.width,canvas.height)}gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(gl.getUniformLocation(program,"uViewProjection"),false,mul(projection(Math.PI/3,canvas.width/canvas.height,.08,180),view()));for(const [name,b] of [["aPosition",gpu.p],["aNormal",gpu.n],["aColor",gpu.c]]){const l=gl.getAttribLocation(program,name);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)}gl.drawArrays(gl.TRIANGLES,0,gpu.count);$("#coordinates").textContent="X "+state.x.toFixed(1)+" · Z "+state.z.toFixed(1);requestAnimationFrame(draw)}
function select(b){$("#place-name").textContent=b.name;$("#place-copy").textContent="A "+b.floors+"-floor building in "+(districtModel?.district.name||"this district")+". The City model links this structure to a stable parcel identity and "+b.rooms.length+" inspectable room records.";$("#entity-id").textContent=b.id;$("#parcel-id").textContent=b.parcelId;$("#floor-count").textContent=b.floors;$("#room-count").textContent=b.rooms.map(r=>r.name).join(" · ");$("#selection-label").textContent=b.id.toUpperCase();document.querySelectorAll("[data-building]").forEach(n=>n.setAttribute("aria-pressed",String(n.dataset.building===b.id)))}
function collides(x,z){const radius=.38;return state.buildings.some(b=>Math.abs(x-b.bounds.x)<b.bounds.halfWidth+radius&&Math.abs(z-b.bounds.z)<b.bounds.halfDepth+radius)}
function setupControls(){canvas.addEventListener("click",()=>{canvas.focus();canvas.requestPointerLock?.()});document.addEventListener("pointerlockchange",()=>{$("#viewport-message").textContent=document.pointerLockElement===canvas?"WASD TO WALK · MOUSE TO LOOK · ESC TO RELEASE":"CLICK TO ENTER · WASD TO WALK · MOUSE TO LOOK · ESC TO RELEASE"});document.addEventListener("mousemove",e=>{if(document.pointerLockElement===canvas){state.yaw-=e.movementX*.002;state.pitch=Math.max(-.65,Math.min(.55,state.pitch-e.movementY*.0018))}});document.addEventListener("keydown",e=>{if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight"].includes(e.code)){state.keys.add(e.code);if(document.pointerLockElement===canvas)e.preventDefault()}});document.addEventListener("keyup",e=>state.keys.delete(e.code));window.addEventListener("blur",()=>state.keys.clear());function move(t){if(genesisMode&&genesisPlaying){const next=Math.min(1,(t-genesisStarted)/GENESIS_DURATION);if(next!==genesisProgress){genesisProgress=next;updateGenesis(next)}if(next>=1){genesisPlaying=false;$("#genesis-play").textContent="REPLAY GENESIS"}}const dt=Math.min(.04,(t-state.last)/1000||0);state.last=t;const v=(state.keys.has("ShiftLeft")?7:3.2)*dt,f=(state.keys.has("KeyW")||state.keys.has("ArrowUp")?1:0)-(state.keys.has("KeyS")||state.keys.has("ArrowDown")?1:0),s=(state.keys.has("KeyD")||state.keys.has("ArrowRight")?1:0)-(state.keys.has("KeyA")||state.keys.has("ArrowLeft")?1:0);const nextX=Math.max(-18,Math.min(18,state.x+Math.sin(state.yaw)*f*v+Math.cos(state.yaw)*s*v));const nextZ=Math.max(-18,Math.min(18,state.z-Math.cos(state.yaw)*f*v+Math.sin(state.yaw)*s*v));if(!collides(nextX,state.z))state.x=nextX;if(!collides(state.x,nextZ))state.z=nextZ;requestAnimationFrame(move)}requestAnimationFrame(move)}
let genesisStarted=0;function refreshWorld(){if(gpu){gl.deleteBuffer(gpu.p);gl.deleteBuffer(gpu.n);gl.deleteBuffer(gpu.c)}const m=buildWorld(districtModel,genesisProgress);gpu={p:upload(m.p),n:upload(m.n),c:upload(m.c),count:m.p.length/3}}function updateGenesis(progress){const stage=progress<.2?"LANDSCAPE":progress<.42?"ACCESS & STREETS":progress<.62?"CIVIC FOUNDATIONS":progress<.82?"DISTRICT EMERGES":"CONNECTED DISTRICT";$("#genesis-stage").textContent=stage;$("#genesis-stage-label").textContent=stage+" · PRESENTATION CLOCK";$("#genesis-progress").value=String(Math.round(progress*100));const bucket=Math.floor(progress*20);if(bucket!==lastGenesisStage){lastGenesisStage=bucket;refreshWorld()}}function setupGenesis(){if(!genesisMode)return;$("#genesis-controls").hidden=false;$("#genesis-play").addEventListener("click",()=>{if(genesisPlaying){genesisPlaying=false;$("#genesis-play").textContent="RESUME GENESIS"}else{if(genesisProgress>=1)genesisProgress=0;genesisPlaying=true;genesisStarted=performance.now()-genesisProgress*GENESIS_DURATION;$("#genesis-play").textContent="PAUSE GENESIS";updateGenesis(genesisProgress)}});$("#genesis-progress").addEventListener("input",event=>{genesisPlaying=false;genesisProgress=Number(event.target.value)/100;$("#genesis-play").textContent=genesisProgress>=1?"REPLAY GENESIS":"RESUME GENESIS";updateGenesis(genesisProgress)});updateGenesis(genesisProgress);if(genesisPlaying){genesisStarted=performance.now();$("#genesis-play").textContent="PAUSE GENESIS"}}async function start(){if(!gl)throw Error("WebGL is unavailable in this browser.");const catalogResponse=await fetch("data/districts/catalog.json");if(!catalogResponse.ok)throw Error("City district catalog unavailable: "+catalogResponse.status);const catalog=await catalogResponse.json();const record=catalog.districts.find(item=>item.id===requestedDistrict);if(!record?.modelPath)throw Error("The selected district has no connected first-person model yet.");const r=await fetch(record.modelPath);if(!r.ok)throw Error("District model unavailable: "+r.status);const data=await r.json();districtModel=data;if(data.schema!=="singularity-city.district-model.v1"||data.provenance.kind!=="synthetic-authored-fixture")throw Error("Unsupported district model or provenance.");document.title=data.district.name+" · Singularity City";const heading=$("#district-heading");if(heading)heading.textContent="FIRST-PERSON SPATIAL PROOF / "+data.district.name.toUpperCase();const label=$("#district-world-name");if(label)label.textContent=data.district.name.toUpperCase();const modelLabel=$("#district-model-label");if(modelLabel)modelLabel.textContent="DATA · "+data.district.id.toUpperCase()+" / "+(data.district.modelRevision||"v1");const worldCanvas=$("#world");if(worldCanvas)worldCanvas.setAttribute("aria-label","Interactive 3D "+data.district.name+". Click to capture the mouse, use WASD or arrow keys to walk and mouse to look.");const isoLink=$("#isometric-link");if(isoLink)isoLink.href="isometric.html?district="+encodeURIComponent(data.district.id);state.x=0;state.z=Math.min(13,Math.max(2,data.district.coordinateSpace.height/24-2));program=makeProgram();refreshWorld();gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(.035,.075,.11,1);const root=$("#destinations");root.replaceChildren();for(const b of data.buildings){const button=document.createElement("button");button.type="button";button.dataset.building=b.id;const name=document.createElement("strong"),meta=document.createElement("span");name.textContent=b.name;meta.textContent=b.floors+" FLOORS";button.append(name,meta);button.addEventListener("click",()=>select(b));root.append(button)}select(data.buildings[0]);
 const blueprintResponse=await fetch("data/city-blueprint.json");if(!blueprintResponse.ok)throw Error("City blueprint unavailable: "+blueprintResponse.status);const blueprint=await blueprintResponse.json();
 mountTaxiExperience({catalog,blueprint,initialDistrict:data.district.id,onDistrictLoaded:model=>{districtModel=model;state.x=0;state.z=Math.min(13,Math.max(2,model.district.coordinateSpace.height/24-2));const nextHeading=$("#district-heading");if(nextHeading)nextHeading.textContent="FIRST-PERSON SPATIAL PROOF / "+model.district.name.toUpperCase();const nextName=$("#district-world-name");if(nextName)nextName.textContent=model.district.name.toUpperCase();const nextLabel=$("#district-model-label");if(nextLabel)nextLabel.textContent="DATA · "+model.district.id.toUpperCase()+" / "+(model.district.modelRevision||"v1");root.replaceChildren();for(const b of model.buildings){const button=document.createElement("button");button.type="button";button.dataset.building=b.id;const name=document.createElement("strong"),meta=document.createElement("span");name.textContent=b.name;meta.textContent=b.floors+" FLOORS";button.append(name,meta);button.addEventListener("click",()=>select(b));root.append(button)}select(model.buildings[0]);refreshWorld();$("#load-state").textContent="TAXI DESTINATION CONNECTED · SYNTHETIC";},onTaxiArrival:(model,building)=>{const parcel=model.parcels.find(item=>item.id===building.parcelId);if(!parcel)return;const frame=model.district.coordinateSpace,g=parcel.geometry;state.x=(g.x+g.width/2-frame.width/2)/24;state.z=(g.y+g.height/2-frame.height/2)/24+g.height/48+1.4;state.yaw=0;state.pitch=-.08;refreshWorld();}});
 setupGenesis();$("#load-state").textContent="DISTRICT MODEL CONNECTED · SYNTHETIC";setupControls();requestAnimationFrame(draw)}
start().catch(e=>{$("#load-state").textContent="WORLD VIEW UNAVAILABLE";$("#place-name").textContent="Could not load the district";$("#place-copy").textContent=e.message;console.error(e)});