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
  const duration = 42000;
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
    phase: .25 + random(i + 450) * .12
  })).sort((a,b) => a.depth - b.depth);
  const factories = Array.from({length: 34}, (_, i) => ({
    x: (random(i + 610) - .5) * .88,
    depth: .22 + random(i + 710) * .74,
    width: .018 + random(i + 810) * .025,
    height: .035 + random(i + 910) * .055,
    phase: .43 + random(i + 1010) * .13,
    chimney: random(i + 1110) > .45
  })).sort((a,b) => a.depth - b.depth);
  async function alignEraTimingToCitySnapshot() {
    try {
      const response = await fetch("assets/data/regional-plan.v1.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Regional City snapshot unavailable: " + response.status);
      const plan = await response.json();
      if (plan.schemaVersion !== "1.0.0" || !Array.isArray(plan.growthStages)) {
        throw new TypeError("Regional City snapshot has an unsupported chronology contract.");
      }
      const stages = new Map(plan.growthStages.map(stage => [stage.id, stage.progress]));
      const colony = stages.get("colony");
      const city = stages.get("city");
      if (!Number.isFinite(colony) || !Number.isFinite(city) || colony >= city) {
        throw new TypeError("Genesis visual eras require ordered colony and city stages.");
      }
      houses.forEach((house, index) => {
        house.phase = colony + random(index + 450) * 0.12;
      });
      factories.forEach((factory, index) => {
        factory.phase = Math.max(colony, city - 0.12) + random(index + 1010) * 0.13;
      });
    } catch (error) {
      console.warn("Using deterministic fallback timing for Genesis visual layers.", error);
    }
  }
  alignEraTimingToCitySnapshot();
  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 1.75);
    const box = section.getBoundingClientRect();
    layer.width = Math.max(1, Math.round(box.width * ratio));
    layer.height = Math.max(1, Math.round(box.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function drawShip(w, h, progress, now) {
    // A compact landing craft is the first built object in the founding chronology.
    const approach = Math.max(0, Math.min(1, progress / 0.16));
    const parked = Math.max(0, Math.min(1, (progress - 0.13) / 0.035));
    const departure = Math.max(0, Math.min(1, (progress - 0.29) / 0.11));
    const visible = Math.max(0, 1 - departure);
    if (progress > 0.4 || visible <= 0.01) return;
    const ease = approach * approach * (3 - 2 * approach);
    const x = w * (0.54 + Math.sin(now * 0.0007) * 0.001 * (1 - parked));
    const y = h * (0.18 + ease * 0.46);
    const scale = 0.72 + ease * 0.38;
    const width = w * 0.105 * scale;
    const height = h * 0.075 * scale;
    ctx.save();
    ctx.globalAlpha = visible;
    // Landing beacon and pad become permanent spatial references.
    ctx.strokeStyle = "rgba(236,211,157,.68)";
    ctx.lineWidth = Math.max(1.5, w * 0.0018);
    ctx.setLineDash([8, 9]);
    ctx.beginPath();
    ctx.ellipse(w * 0.54, h * 0.69, w * 0.105, h * 0.022, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(238,189,115,.1)";
    ctx.beginPath();
    ctx.ellipse(w * 0.54, h * 0.69, w * 0.105, h * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();
    // Descent plume, tapering as the craft settles.
    const plume = ctx.createLinearGradient(x, y + height * .35, x, h * .69);
    plume.addColorStop(0, "rgba(255,232,177,.72)");
    plume.addColorStop(0.35, "rgba(255,191,105,.32)");
    plume.addColorStop(1, "rgba(255,191,105,0)");
    ctx.fillStyle = plume;
    ctx.beginPath();
    ctx.moveTo(x - width * .17, y + height * .28);
    ctx.lineTo(x + width * .17, y + height * .28);
    ctx.lineTo(x + width * .34, h * .69);
    ctx.lineTo(x - width * .34, h * .69);
    ctx.closePath();
    ctx.fill();
    // Hull, cockpit, side pods and landing legs.
    ctx.fillStyle = "#b8c5bd";
    ctx.strokeStyle = "#f0d8aa";
    ctx.lineWidth = Math.max(1, w * .0014);
    ctx.beginPath();
    ctx.moveTo(x, y - height * .55);
    ctx.lineTo(x + width * .17, y - height * .08);
    ctx.lineTo(x + width * .5, y + height * .12);
    ctx.lineTo(x + width * .43, y + height * .34);
    ctx.lineTo(x - width * .43, y + height * .34);
    ctx.lineTo(x - width * .5, y + height * .12);
    ctx.lineTo(x - width * .17, y - height * .08);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#355c68";
    ctx.beginPath();
    ctx.ellipse(x, y - height * .13, width * .105, height * .13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9c08e";
    ctx.beginPath();
    for (const side of [-1, 1]) {
      ctx.moveTo(x + side * width * .29, y + height * .23);
      ctx.lineTo(x + side * width * .37, y + height * .57);
      ctx.lineTo(x + side * width * .25, y + height * .57);
    }
    ctx.stroke();
    ctx.fillStyle = "#ffe2a6";
    ctx.shadowColor = "#ffc36d";
    ctx.shadowBlur = 16;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + side * width * .29, y + height * .36, Math.max(2, width * .025), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (parked > 0) {
      ctx.globalAlpha *= parked;
      ctx.fillStyle = "rgba(246,209,142,.72)";
      ctx.font = `10px 'DM Mono', monospace`;
      ctx.textAlign = "center";
      ctx.fillText("FOUNDING LANDING SITE", w * .54, h * .735);
    }
    ctx.restore();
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
    // The landing precedes every permanent structure.
    drawShip(w,h,p,now);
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
