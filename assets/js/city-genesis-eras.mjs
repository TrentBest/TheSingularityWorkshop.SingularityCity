// A single authored landing-craft overlay accompanies the regional Genesis.
// The city itself is rendered by city-genesis.mjs; this layer must not paint a
// second set of unrelated houses/factories over that shared cinematic.
const section = document.querySelector(".genesis-arrival");
const base = document.querySelector("#genesis-world");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (section && base && !reducedMotion) {
  const layer = document.createElement("canvas");
  layer.className = "genesis-landing-layer";
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "absolute", inset: "0", width: "100%", height: "100%",
    pointerEvents: "none", zIndex: "1"
  });
  section.style.position = "relative";
  section.append(layer);
  const context = layer.getContext("2d");
  const duration = 18000;
  let started = performance.now();
  let ratio = 1;
  let active = true;
  let frameId = 0;
  let landingEnd = 0.12;
  let departureStart = 0.2;
  let departureEnd = 0.34;

  async function alignLandingToCitySnapshot() {
    try {
      const response = await fetch("assets/data/regional-plan.v1.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Regional City snapshot unavailable: " + response.status);
      const plan = await response.json();
      if (plan.schemaVersion !== "1.0.0" || !Array.isArray(plan.growthStages) || plan.growthStages.length !== 8) {
        throw new TypeError("Genesis requires the versioned eight-era City chronology.");
      }
      const stages = new Map(plan.growthStages.map(stage => [stage.id, stage.progress]));
      const firstFootprint = stages.get("first-footprint");
      const colony = stages.get("colony");
      if (!Number.isFinite(firstFootprint) || !Number.isFinite(colony) || firstFootprint >= colony) {
        throw new TypeError("Genesis landing requires ordered first-footprint and colony stages.");
      }
      landingEnd = firstFootprint;
      departureStart = colony * 0.78;
      departureEnd = Math.min(0.42, colony + 0.08);
    } catch (error) {
      console.warn("Using deterministic Genesis landing timing fallback.", error);
    }
  }
  alignLandingToCitySnapshot();

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    const bounds = section.getBoundingClientRect();
    layer.width = Math.max(1, Math.round(bounds.width * ratio));
    layer.height = Math.max(1, Math.round(bounds.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function drawLanding(w, h, progress, now) {
    const approach = Math.max(0, Math.min(1, progress / landingEnd));
    const landed = Math.max(0, Math.min(1, (progress - landingEnd * 0.82) / (landingEnd * 0.18)));
    const departure = Math.max(0, Math.min(1, (progress - departureStart) / (departureEnd - departureStart)));
    const visible = 1 - departure;
    if (visible <= 0.005 || progress > departureEnd) return;

    const eased = approach * approach * (3 - 2 * approach);
    const x = w * 0.5;
    const padY = h * 0.59;
    const y = h * (0.105 + eased * 0.39) - departure * h * 0.48;
    const shipW = w * 0.105;
    const shipH = h * 0.09;
    const gear = landed;
    context.save();
    context.globalAlpha = visible;

    // The founding pad remains centered as the aerial camera pulls back.
    context.strokeStyle = "rgba(244,211,153,.78)";
    context.lineWidth = Math.max(1.5, w * 0.0018);
    context.setLineDash([9, 8]);
    context.beginPath();
    context.ellipse(x, padY, w * 0.11, h * 0.025, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.strokeStyle = "rgba(103,231,218,.72)";
    context.beginPath();
    context.ellipse(x, padY, w * 0.068, h * 0.014, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "rgba(242,193,116,.12)";
    context.beginPath();
    context.ellipse(x, padY, w * 0.11, h * 0.025, 0, 0, Math.PI * 2);
    context.fill();

    // Descent plume and dust wake terminate at touchdown, not at a fade.
    if (departure < 0.01) {
      const plume = context.createLinearGradient(x, y + shipH * 0.28, x, padY);
      plume.addColorStop(0, "rgba(255,236,191,.74)");
      plume.addColorStop(0.38, "rgba(255,187,105,.3)");
      plume.addColorStop(1, "rgba(255,187,105,0)");
      context.fillStyle = plume;
      context.beginPath();
      context.moveTo(x - shipW * 0.13, y + shipH * 0.28);
      context.lineTo(x + shipW * 0.13, y + shipH * 0.28);
      context.lineTo(x + shipW * 0.34, padY);
      context.lineTo(x - shipW * 0.34, padY);
      context.closePath();
      context.fill();
    }

    const touchdown = Math.max(0, Math.min(1, (progress - landingEnd * 0.78) / (landingEnd * 0.22)));
    if (touchdown > 0) {
      context.globalAlpha = visible * touchdown;
      context.strokeStyle = "rgba(255,220,160,.76)";
      context.lineWidth = Math.max(1, w * 0.0012);
      for (let ring = 0; ring < 3; ring++) {
        const radius = w * (0.012 + ring * 0.022 + ((now * 0.000035) % 0.018));
        context.beginPath();
        context.ellipse(x, padY, radius, radius * 0.15, 0, 0, Math.PI * 2);
        context.stroke();
      }
      context.globalAlpha = visible;
    }

    // Faceted hull, cockpit, engine pods and articulated landing gear.
    context.fillStyle = "#aebfbd";
    context.strokeStyle = "#f0d9aa";
    context.lineWidth = Math.max(1, w * 0.0015);
    context.beginPath();
    context.moveTo(x, y - shipH * 0.58);
    context.lineTo(x + shipW * 0.16, y - shipH * 0.1);
    context.lineTo(x + shipW * 0.5, y + shipH * 0.13);
    context.lineTo(x + shipW * 0.42, y + shipH * 0.34);
    context.lineTo(x - shipW * 0.42, y + shipH * 0.34);
    context.lineTo(x - shipW * 0.5, y + shipH * 0.13);
    context.lineTo(x - shipW * 0.16, y - shipH * 0.1);
    context.closePath();
    context.fill();
    context.stroke();
    context.fillStyle = "#274f60";
    context.beginPath();
    context.ellipse(x, y - shipH * 0.14, shipW * 0.11, shipH * 0.14, 0, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#d8c394";
    context.lineWidth = Math.max(1.5, w * 0.0014);
    context.beginPath();
    for (const side of [-1, 1]) {
      context.moveTo(x + side * shipW * 0.29, y + shipH * 0.22);
      context.lineTo(x + side * shipW * 0.37, y + shipH * (0.55 + gear * 0.15));
      context.lineTo(x + side * shipW * 0.25, y + shipH * (0.55 + gear * 0.15));
    }
    context.stroke();

    context.fillStyle = "#ffe3a8";
    context.shadowColor = "#ffc36d";
    context.shadowBlur = 18;
    for (const side of [-1, 1]) {
      context.beginPath();
      context.arc(x + side * shipW * 0.29, y + shipH * 0.36, Math.max(2, shipW * 0.022), 0, Math.PI * 2);
      context.fill();
    }
    context.shadowBlur = 0;

    if (landed > 0.8 && departure < 0.02) {
      context.fillStyle = "rgba(246,215,157,.9)";
      context.font = "600 11px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText("FOUNDING SITE  /  YEAR ZERO", x, padY + h * 0.055);
    }
    context.restore();
  }

  function frame(now) {
    const w = layer.clientWidth;
    const h = layer.clientHeight;
    if (!w || !h) {
      frameId = requestAnimationFrame(frame);
      return;
    }
    if (layer.width !== Math.round(w * ratio) || layer.height !== Math.round(h * ratio)) resize();
    context.clearRect(0, 0, w, h);
    if (!active) return;
    const progress = Math.min(1, (now - started) / duration);
    drawLanding(w, h, progress, now);
    if (progress < 1) frameId = requestAnimationFrame(frame);
  }

  window.addEventListener("city:genesis-finish", () => {
    active = false;
    context.clearRect(0, 0, layer.clientWidth, layer.clientHeight);
    cancelAnimationFrame(frameId);
  });
  window.addEventListener("city:genesis-replay", () => {
    started = performance.now();
    active = true;
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(frame);
  });
  resize();
  window.addEventListener("resize", resize, { passive: true });
  frameId = requestAnimationFrame(frame);
}