const canvas=document.querySelector("#arena"),gl=canvas.getContext("webgl",{antialias:true,alpha:false});
if(!gl)throw new Error("WebGL is unavailable for the stadium spatial study.");
const $=id=>document.getElementById(id);
const vertexSource='attribute vec3 aPosition;attribute vec3 aColor;uniform mat4 uViewProjection;varying vec3 vColor;void main(){vColor=aColor;gl_Position=uViewProjection*vec4(aPosition,1.0);}';
const fragmentSource='precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}';
function shader(type,source){const value=gl.createShader(type);gl.shaderSource(value,source);gl.compileShader(value);if(!gl.getShaderParameter(value,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(value));return value}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
const positions=[],colors=[];
function tri(a,b,c,color){for(const p of [a,b,c]){positions.push(...p);colors.push(...color)}}
function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color)}
function box(cx,cy,cz,w,h,d,color){const x=w/2,y=h/2,z=d/2;const p=[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z]].map(v=>[v[0]+cx,v[1]+cy,v[2]+cz]);quad(p[0],p[1],p[2],p[3],color);quad(p[5],p[4],p[7],p[6],color);quad(p[4],p[0],p[3],p[7],color);quad(p[1],p[5],p[6],p[2],color);quad(p[3],p[2],p[6],p[7],color);quad(p[4],p[5],p[1],p[0],color)}
function ground(cx,cz,w,d,y,color){quad([cx-w/2,y,cz-d/2],[cx+w/2,y,cz-d/2],[cx+w/2,y,cz+d/2],[cx-w/2,y,cz+d/2],color)}
function addRabbit(x,y,z,index){const fur=[.72,.67,.56],cream=[.88,.84,.74];box(x,y+.35,z,.9,.55,1.35,fur);box(x,y+.72,z-.48,.58,.58,.56,cream);box(x-.17,y+1.25,z-.55,.13,.75,.16,cream);box(x+.17,y+1.25,z-.55,.13,.75,.16,cream);box(x-.2,y+.76,z-.76,.07,.07,.05,[.12,.1,.08]);box(x+.2,y+.76,z-.76,.07,.07,.05,[.12,.1,.08]);}
const study=await fetch("data/venues/singularity-stadium.spatial-study.v1.json").then(r=>{if(!r.ok)throw new Error("Stadium spatial study data could not be loaded");return r.json()});
ground(0,0,240,200,-.55,[.18,.25,.19]);ground(0,0,204,164,-.48,[.35,.37,.31]);ground(0,0,study.field.widthMetres,study.field.lengthMetres,0,[.16,.39,.20]);
const halfW=study.field.widthMetres/2,halfL=study.field.lengthMetres/2,white=[.9,.91,.82];
box(0,.035,-halfL,halfW*2,.035,.22,white);box(0,.035,halfL,halfW*2,.035,.22,white);box(-halfW,.035,0,.22,.035,halfL*2,white);box(halfW,.035,0,.22,.035,halfL*2,white);box(0,.035,0,halfW*2,.035,.18,white);
for(let i=0;i<48;i++){const a=i*Math.PI*2/48;box(Math.cos(a)*9,.04,Math.sin(a)*9,.16,.025,.16,white)}
for(let end of [-1,1]){const z=end*(halfL-5);box(0,1.25,z,7,.12,.12,[.92,.92,.82]);box(-3.5,.65,z,.12,1.2,.12,[.92,.92,.82]);box(3.5,.65,z,.12,1.2,.12,[.92,.92,.82])}
for(const section of study.seatingSections){for(let row=0;row<section.levels;row++){const y=1.15+row*.95,color=row%2?[.4,.44,.4]:[.53,.45,.32];if(section.side==="west"||section.side==="east"){const sign=section.side==="west"?-1:1;box(sign*(49+row*2.45),y,0,2.35,1,124,color)}else{const sign=section.side==="north"?-1:1;box(0,y,sign*(63+row*2.35),104,1,2.25,color)}}}
box(-78,15,0,25,1.4,132,[.25,.31,.31]);box(78,15,0,25,1.4,132,[.25,.31,.31]);box(0,14,-77,112,1.2,20,[.25,.31,.31]);box(0,14,77,112,1.2,20,[.25,.31,.31]);
for(const entrance of study.entrances){const [x,,z]=entrance.position;box(x,2,z,7,.35,1.2,[.72,.72,.62]);box(x-3.1,3,z,.35,6,.35,[.7,.75,.68]);box(x+3.1,3,z,.35,6,.35,[.7,.75,.68]);box(x,6,z,6.5,.35,.35,[.7,.75,.68])}
ground(0,-128,26,48,-.35,[.34,.34,.29]);ground(-137,0,48,26,-.35,[.34,.34,.29]);
box(0,9,-57,18,8,1,[.14,.2,.2]);box(0,13,-57,14,1,.2,[.75,.69,.45]);
const cameo=window.WorkshopPassport?.hasVisited("singularity-bunnies")===true;
if(cameo)study.rabbitCameo.positions.forEach((p,i)=>addRabbit(p[0],p[1],p[2],i));
$("cameoStatus").textContent=cameo?"LOCAL JOURNEY TRACE · TWO RABBITS BY THE TOUCHLINE":"BASELINE VISITOR VIEW · NO BUNNIES TRACE";
const vertexBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.STATIC_DRAW);
const colorBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,colorBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(colors),gl.STATIC_DRAW);
gl.useProgram(program);const posLoc=gl.getAttribLocation(program,"aPosition"),colorLoc=gl.getAttribLocation(program,"aColor"),vpLoc=gl.getUniformLocation(program,"uViewProjection");
function norm(v){const n=Math.hypot(...v)||1;return v.map(x=>x/n)}function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)}function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function perspective(fovy,aspect,near,far){const f=1/Math.tan(fovy/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0])}
function lookAt(eye,center,up){const z=norm(eye.map((v,i)=>v-center[i])),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function multiply(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
const camera={x:-66,y:13,z:0,yaw:-Math.PI/2,pitch:-.12,keys:new Set(),locked:false};
function resize(){const dpr=Math.min(devicePixelRatio||1,1.8);canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);gl.viewport(0,0,canvas.width,canvas.height)}
addEventListener("resize",resize);resize();addEventListener("keydown",e=>{camera.keys.add(e.code);if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault()});addEventListener("keyup",e=>camera.keys.delete(e.code));
canvas.addEventListener("click",()=>canvas.requestPointerLock?.());$("enterArena").addEventListener("click",()=>{$("arenaIntro").hidden=true;canvas.requestPointerLock?.()});
document.addEventListener("pointerlockchange",()=>camera.locked=document.pointerLockElement===canvas);document.addEventListener("mousemove",e=>{if(!camera.locked)return;camera.yaw-=e.movementX*.0022;camera.pitch=Math.max(-1.25,Math.min(1.25,camera.pitch-e.movementY*.0018))});
let previous=performance.now();function frame(now){const dt=Math.min(.05,(now-previous)/1000);previous=now;const forward=[-Math.sin(camera.yaw),0,-Math.cos(camera.yaw)],right=[Math.cos(camera.yaw),0,-Math.sin(camera.yaw)];let dx=0,dz=0;if(camera.keys.has("KeyW")||camera.keys.has("ArrowUp")){dx+=forward[0];dz+=forward[2]}if(camera.keys.has("KeyS")||camera.keys.has("ArrowDown")){dx-=forward[0];dz-=forward[2]}if(camera.keys.has("KeyD")||camera.keys.has("ArrowRight")){dx+=right[0];dz+=right[2]}if(camera.keys.has("KeyA")||camera.keys.has("ArrowLeft")){dx-=right[0];dz-=right[2]}const speed=camera.keys.has("ShiftLeft")?22:13,length=Math.hypot(dx,dz)||1;camera.x=Math.max(-114,Math.min(114,camera.x+dx/length*speed*dt));camera.z=Math.max(-94,Math.min(94,camera.z+dz/length*speed*dt));$("arenaCoordinates").textContent="X "+camera.x.toFixed(1)+" · Y "+camera.y.toFixed(1)+" · Z "+camera.z.toFixed(1);const cp=Math.cos(camera.pitch),forward3=[-Math.sin(camera.yaw)*cp,Math.sin(camera.pitch),-Math.cos(camera.yaw)*cp],eye=[camera.x,camera.y,camera.z],center=eye.map((v,i)=>v+forward3[i]);const vp=multiply(perspective(Math.PI/3,canvas.width/canvas.height,.1,500),lookAt(eye,center,[0,1,0]));gl.clearColor(.035,.065,.05,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);gl.enableVertexAttribArray(posLoc);gl.vertexAttribPointer(posLoc,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,colorBuffer);gl.enableVertexAttribArray(colorLoc);gl.vertexAttribPointer(colorLoc,3,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(vpLoc,false,vp);gl.drawArrays(gl.TRIANGLES,0,positions.length/3);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
