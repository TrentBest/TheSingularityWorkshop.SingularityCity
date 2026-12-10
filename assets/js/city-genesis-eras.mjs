// A second, transparent cinematic layer supplies the missing human-scale eras:
// frontier settlement, industrial expansion, then the hand-off to the existing skyline.
const section = document.querySelector(".genesis-arrival");
const base = document.querySelector("#genesis-world");
if (section && base && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const layer = document.createElement("canvas");
  layer.className = "genesis-eras-layer";
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "absolute", inset: "0", width: "100%", height: "100%",
    pointerEvents: "none", zIndex: "1"
  });
  section.style.position = "relative";
  section.append(layer);
  const context = layer.getContext("2d");
  const duration = 26000;
  const started = performance.now();
  let ratio = 1;
  const random = n => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const houses = Array.from({length: 64}, (_, i) => ({
    x: (random(i + 12) - .5) * .76,
    depth: .18 + random(i + 90) * .78,
    width: .012 + random(i + 180) * .014,
    height: .012 + random(i + 270) * .027,
    roof: random(i + 360),
    phase: .17 + random(i + 450) * .15
  })).sort((a,b) => a.depth - b.depth);
  const factories = Array.from({length: 34}, (_, i) => ({
    x: (random(i + 610) - .5) * .88,
    depth: .22 + random(i + 710) * .74,
    width: .018 + random(i + 810) * .025,
    height: .035 + random(i + 910) * .055,
    phase: .39 + random(i + 1010) * .16,
    chimney: random(i + 1110) > .45
  })).sort((a,b) => a.depth - b.depth);
  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 1.75);
    const box = section.getBoundingClientRect();
    layer.width = Math.max(1, Math.round(box.width * ratio));
    layer.height = Math.max(1, Math.round(box.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function drawHouse(item, w, h, progress, now) {
    const reveal = Math.max(0, Math.min(1, (progress - item.phase) / .055));
    if (!reveal) return;
    const scale = .45 + item.depth * 1.12;
    const x = w * (.5 + item.x * scale * .49);
    const ground = h * (.47 + item.depth * .4);
    const width = Math.max(3, w * item.width * scale);
    const height = h * item.height * scale * reveal;
    const y = ground - height;
    context.save();
    context.globalAlpha = Math.min(1, reveal * 1.3) * Math.max(0, 1 - (progress - .43) * 1.8);
    context.fillStyle = item.roof > .5 ? "#8b6548" : "#a77b55";
    context.fillRect(x - width/2, y, width, height);
    context.fillStyle = "#c18c5c";
    context.beginPath();
    context.moveTo(x - width*.62, y + 1);
    context.lineTo(x, y - width*.34);
    context.lineTo(x + width*.62, y + 1);
    context.closePath();
    context.fill();
    context.fillStyle = "rgba(255,220,151,.88)";
    for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
      context.fillRect(x - width*.28 + col*width*.36, ground - height*.68 + row*height*.31, Math.max(1,width*.12), Math.max(1,h*.0028));
    }
    context.restore();
  }
  function drawFactory(item, w, h, progress, now) {
    const reveal = Math.max(0, Math.min(1, (progress - item.phase) / .07));
    if (!reveal) return;
    const scale = .5 + item.depth * 1.08;
    const x = w * (.5 + item.x * scale * .48);
    const ground = h * (.47 + item.depth * .4);
    const width = Math.max(4, w * item.width * scale);
    const height = h * item.height * scale * reveal;
    const y = ground - height;
    context.save();
    context.globalAlpha = reveal * Math.max(0, 1 - (progress - .67) * 2.1);
    context.fillStyle = "#59636a";
    context.fillRect(x - width/2, y, width, height);
    context.fillStyle = "#89918d";
    context.fillRect(x - width/2, y, width, Math.max(2,h*.004));
    if (item.chimney) {
      const chimneyX = x + width*.25;
      context.fillStyle = "#39464d";
      context.fillRect(chimneyX, y - height*.42, Math.max(2,width*.12), height*.42);
      context.fillStyle = "rgba(190,198,190,.18)";
      for (let puff=0; puff<3; puff++) {
        const drift = (now*.008 + puff*13 + item.x*100) % 24;
        context.beginPath();
        context.arc(chimneyX + drift, y - height*.48 - puff*5, Math.max(2,width*.12-puff), 0, Math.PI*2);
        context.fill();
      }
    }
    context.fillStyle = "rgba(255,197,113,.75)";
    for (let col=0; col<3; col++) context.fillRect(x-width*.34+col*width*.3, y+height*.35, Math.max(1,width*.08), Math.max(1,h*.003));
    context.restore();
  }
  function drawCranes(w,h,progress,now) {
    const alpha = Math.max(0,Math.min(.72,(progress-.42)*2.8)) * Math.max(0,1-(progress-.72)*2.5);
    if (!alpha) return;
    context.save();
    context.globalAlpha=alpha;
    context.strokeStyle="#d4b77e";
    context.lineWidth=Math.max(1,w*.0015);
    for(let i=0;i<7;i++){
      const x=w*(.18+i*.105), y=h*(.42+(i%3)*.055), arm=w*(.045+(i%2)*.012);
      context.beginPath(); context.moveTo(x,y); context.lineTo(x,y-h*.15); context.lineTo(x+arm,y-h*.15); context.moveTo(x,y-h*.15); context.lineTo(x-arm*.8,y-h*.15); context.moveTo(x+arm*.72,y-h*.15); context.lineTo(x+arm*.72,y-h*.055); context.stroke();
      context.beginPath(); context.moveTo(x-arm*.12,y-h*.15); context.lineTo(x-arm*.12,y-h*.01); context.stroke();
    }
    context.restore();
  }
  function frame(now) {
    const w=layer.clientWidth, h=layer.clientHeight;
    if (!w || !h) { requestAnimationFrame(frame); return; }
    if (layer.width!==Math.round(w*ratio) || layer.height!==Math.round(h*ratio)) resize();
    const p=Math.min(1,(now-started)/duration);
    context.clearRect(0,0,w,h);
    // The founding settlement hugs the river valley and stays deliberately low-rise.
    for (const house of houses) drawHouse(house,w,h,p,now);
    // Mills, warehouses, chimneys and cranes signal the industrial century.
    for (const factory of factories) drawFactory(factory,w,h,p,now);
    drawCranes(w,h,p,now);
    if (p<1) requestAnimationFrame(frame);
    else layer.remove();
  }
  resize();
  window.addEventListener("resize",resize,{passive:true});
  requestAnimationFrame(frame);
}
