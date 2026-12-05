const canvas=document.querySelector("#genesis-world");
const ctx=canvas.getContext("2d",{alpha:false});
const chooser=document.querySelector("#manifestation-choice");
const skip=document.querySelector("#skip-genesis");
const duration=26000;
const start=performance.now();
let finished=false,frame=0;
document.body.classList.add("genesis-playing");
const rand=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const buildings=Array.from({length:760},(_,i)=>{const gx=(i%38)-19,gz=Math.floor(i/38)-10;const jitter=(rand(i+4)-.5)*.58;const x=gx*.041+jitter,z=gz*.061+(rand(i+81)-.5)*.035;const dist=Math.hypot(x*.8,z+0.18);const height=2.5+rand(i+200)*11+Math.max(0,1-dist)*13;const phase=Math.min(.99,.19+dist*.21+rand(i+300)*.21);return{x,z,height,phase,w:.012+rand(i+400)*.008,color:rand(i+500)}});
function resize(){const d=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
function path(points,fill){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function drawNature(w,h,t){const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#91b8c4");sky.addColorStop(.52,"#d4d2b2");sky.addColorStop(1,"#334b3c");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
path([[0,h*.58],[w*.12,h*.36],[w*.24,h*.54],[w*.4,h*.31],[w*.53,h*.52],[w*.7,h*.29],[w*.86,h*.48],[w,h*.34],[w,h],[0,h]],"#657c69");
path([[0,h*.68],[w*.2,h*.55],[w*.37,h*.69],[w*.58,h*.51],[w*.78,h*.67],[w,h*.54],[w,h],[0,h]],"#405e4a");
ctx.beginPath();ctx.moveTo(w*.66,h);ctx.bezierCurveTo(w*.61,h*.83,w*.48,h*.8,w*.52,h*.65);ctx.bezierCurveTo(w*.57,h*.48,w*.39,h*.5,w*.38,h*.41);ctx.strokeStyle="#77aeb1";ctx.lineWidth=Math.max(12,w*.025);ctx.stroke();
for(let i=0;i<210;i++){const x=rand(i+9)*w,y=h*(.55+rand(i+71)*.42),r=2+rand(i+99)*8;ctx.fillStyle=["#193d32","#28523b","#416a46"][i%3];ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
}
function drawCity(w,h,t){const horizon=h*.49,ground=h*.84;
const water=ctx.createLinearGradient(0,horizon,0,h);water.addColorStop(0,"#284f58");water.addColorStop(1,"#101d2a");ctx.fillStyle=water;ctx.fillRect(0,horizon,w,h-horizon);
ctx.save();ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(w*.64,h);ctx.bezierCurveTo(w*.6,h*.83,w*.47,h*.78,w*.52,h*.63);ctx.bezierCurveTo(w*.57,h*.48,w*.39,h*.49,w*.38,h*.39);ctx.lineTo(w*.42,h*.39);ctx.bezierCurveTo(w*.43,h*.52,w*.62,h*.54,w*.57,h*.67);ctx.bezierCurveTo(w*.52,h*.8,w*.66,h*.85,w*.69,h);ctx.fillStyle="#173b48";ctx.fill();ctx.restore();
const progress=Math.max(0,(t-.12)/.78);
const roadAlpha=Math.min(1,progress*2.1);
ctx.globalAlpha=roadAlpha;ctx.strokeStyle="#8e9a8a";ctx.lineWidth=Math.max(3,w*.004);
for(const k of [-.32,-.16,0,.16,.32]){ctx.beginPath();ctx.moveTo(w*.5+k*w*.15,ground);ctx.lineTo(w*.5+k*w*.7,horizon);ctx.stroke()}
ctx.beginPath();ctx.ellipse(w*.5,ground,w*.48,h*.12,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
for(const b of buildings){const age=Math.max(0,Math.min(1,(progress-b.phase)/.12));if(age<=0)continue;const perspective=1/(1+Math.max(-.7,b.z)*1.25);const x=w*(.5+b.x*perspective);const base=h*(.52+b.z*.31);const bw=w*b.w*perspective;const bh=h*(b.height/23)*perspective*age;const depth=bw*.42;
ctx.fillStyle=b.color<.33?"#263f4c":b.color<.66?"#365968":"#536c78";ctx.fillRect(x-bw/2,base-bh,bw,bh);
path([[x+bw/2,base-bh],[x+bw/2+depth,base-bh-depth*.32],[x+bw/2+depth,base-depth*.32],[x+bw/2,base]],"#172f3b");
ctx.fillStyle="#b4d5d1";const rows=Math.min(14,Math.floor(bh/7));for(let r=0;r<rows;r++){const yy=base-bh+4+r*(bh/Math.max(1,rows));for(let c=0;c<2;c++){const xx=x-bw/2+3+c*(bw/2);ctx.globalAlpha=.16+rand(r*19+c*7+b.phase*99)*.42;ctx.fillRect(xx,yy,Math.max(1,bw*.16),Math.max(1,bh*.012))}}ctx.globalAlpha=1;
}
if(progress>.55){const a=Math.min(1,(progress-.55)*2);ctx.globalAlpha=a;ctx.strokeStyle="#d7d9d0";ctx.lineWidth=Math.max(2,w*.003);ctx.beginPath();ctx.moveTo(w*.08,h*.63);ctx.bezierCurveTo(w*.3,h*.52,w*.72,h*.57,w*.94,h*.43);ctx.stroke();ctx.globalAlpha=1}
const haze=ctx.createLinearGradient(0,horizon,0,horizon+h*.24);haze.addColorStop(0,"rgba(202,219,210,.28)");haze.addColorStop(1,"rgba(202,219,210,0)");ctx.fillStyle=haze;ctx.fillRect(0,horizon,w,h*.24);
}
function render(now){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){requestAnimationFrame(render);return}if(canvas.width!==Math.round(w*Math.min(devicePixelRatio||1,2)))resize();const elapsed=finished?duration:now-start;const t=Math.min(1,elapsed/duration);ctx.clearRect(0,0,w,h);drawNature(w,h,t);if(t>.12){ctx.save();ctx.globalAlpha=Math.min(1,(t-.12)*2.6);drawCity(w,h,t);ctx.restore()}
if(t>=1&&!finished){finished=true;chooser.hidden=false;skip.hidden=true;document.body.classList.remove("genesis-playing");canvas.setAttribute("aria-label","The city has reached its present-day state. Choose a way to enter.");}
frame=requestAnimationFrame(render)}
skip.addEventListener("click",()=>{if(!finished){finished=true;chooser.hidden=false;skip.hidden=true;document.body.classList.remove("genesis-playing");drawNature(canvas.clientWidth,canvas.clientHeight,1);drawCity(canvas.clientWidth,canvas.clientHeight,1)}});
window.addEventListener("resize",resize);resize();canvas.setAttribute("aria-label","A silent time-lapse from untouched nature through settlement growth to a dense futuristic city");requestAnimationFrame(render);
