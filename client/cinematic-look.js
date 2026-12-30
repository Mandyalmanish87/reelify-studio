// Cinema Look-Dev Layer for Reelify Open World Reel Studio (three@0.128.0)
// Implements core principles from installed skills:
//   - threejs-cinematic-scenes: warm key / cool sky fill, opposite rim light,
//     subtle handheld operator micro-breath, warm-highlight / cool-shadow grade (no sepia!)
//   - threejs-exposure-color-grading: single ACESFilmicToneMapping pass, anchored exposure,
//     restrained saturation & zero muddy veil stacking
//   - threejs-lighting-and-gi: hemisphere sky/ground bounce separation
(() => {
  if (typeof T === "undefined" || typeof s === "undefined" || typeof gl === "undefined" || !gl) return;

  const STORE_KEY = "ReelifyCinemaLook";

  // 1. Subtle Alpine sky/ground hemisphere bounce (cool sky fill vs warm terrain bounce)
  const hemiFill = new T.HemisphereLight(0xaad0f5, 0x6e5f47, 0.26);
  hemiFill.name = "CinematicHemiFill";
  s.add(hemiFill);

  // 2. Opposite-sun rim / backlight so hero & open world silhouettes pop cleanly
  const sunDir = typeof look !== "undefined" && look.SUN ? look.SUN.clone().normalize() : new T.Vector3(-0.46, 0.76, 0.46).normalize();
  const rimLight = new T.DirectionalLight(0xffe1b0, 0.34);
  rimLight.name = "CinematicRimLight";
  rimLight.position.copy(sunDir).multiplyScalar(-500);
  rimLight.position.y = Math.max(120, Math.abs(rimLight.position.y) * 0.55);
  rimLight.castShadow = false;
  s.add(rimLight);

  // 3. Subtle warm-highlight / cool-shadow film grade overlay (applied ONLY gently — never hides detail!)
  const gradeOverlay = document.createElement("div");
  gradeOverlay.id = "cinemaGradeOverlay";
  gradeOverlay.style.cssText = [
    "position:fixed",
    "inset:0",
    "pointer-events:none",
    "z-index:1",
    "mix-blend-mode:soft-light",
    "opacity:0.14",
    "background:linear-gradient(180deg, rgba(168,205,245,0.22) 0%, rgba(255,244,218,0.10) 48%, rgba(255,204,132,0.22) 100%)",
    "transition:opacity 0.25s ease, background 0.25s ease",
  ].join(";");
  document.body.appendChild(gradeOverlay);

  const LOOKS = {
    film: {
      label: "Film",
      exposure: 1.14,
      filter: "contrast(1.04) saturate(1.08)",
      hemiInt: 0.26,
      hemiSky: 0xaad0f5,
      hemiGnd: 0x6e5f47,
      rimInt: 0.34,
      rimCol: 0xffe1b0,
      fogScale: 0.92,
      overlayOp: 0.14,
      overlayBg: "linear-gradient(180deg, rgba(168,205,245,0.22) 0%, rgba(255,244,218,0.10) 48%, rgba(255,204,132,0.22) 100%)",
    },
    golden: {
      label: "Golden Hr",
      exposure: 1.18,
      filter: "contrast(1.06) saturate(1.12)",
      hemiInt: 0.24,
      hemiSky: 0x99b8e6,
      hemiGnd: 0x8c5b32,
      rimInt: 0.56,
      rimCol: 0xffb366,
      fogScale: 1.05,
      overlayOp: 0.24,
      overlayBg: "linear-gradient(180deg, rgba(145,172,225,0.16) 0%, rgba(255,200,128,0.22) 55%, rgba(255,152,72,0.34) 100%)",
    },
    Alpine: {
      label: "Alpine",
      exposure: 1.11,
      filter: "contrast(1.03) saturate(1.05)",
      hemiInt: 0.32,
      hemiSky: 0xbce2ff,
      hemiGnd: 0x5c6a58,
      rimInt: 0.36,
      rimCol: 0xd8f0ff,
      fogScale: 0.72,
      overlayOp: 0.12,
      overlayBg: "linear-gradient(180deg, rgba(120,190,255,0.26) 0%, rgba(220,242,255,0.08) 55%, rgba(160,210,195,0.18) 100%)",
    },
    doc: {
      label: "Crisp Doc",
      exposure: 1.12,
      filter: "none",
      hemiInt: 0.18,
      hemiSky: 0xffffff,
      hemiGnd: 0x6b6b6b,
      rimInt: 0.16,
      rimCol: 0xffffff,
      fogScale: 1.0,
      overlayOp: 0.0,
      overlayBg: "none",
    },
  };

  let activeLook = localStorage.getItem(STORE_KEY) || "film";
  if (!LOOKS[activeLook]) activeLook = "film";
  let handheldOn = true;
  const baseFog = s.fog ? s.fog.density : 0.00045;

  function applyLook(key) {
    const L = LOOKS[key] || LOOKS.film;
    activeLook = LOOKS[key] ? key : "film";
    try { localStorage.setItem(STORE_KEY, activeLook); } catch {}
    gl.toneMappingExposure = L.exposure;
    if (gl.domElement) gl.domElement.style.filter = L.filter;
    hemiFill.intensity = L.hemiInt;
    hemiFill.color.setHex(L.hemiSky);
    hemiFill.groundColor.setHex(L.hemiGnd);
    rimLight.intensity = L.rimInt;
    rimLight.color.setHex(L.rimCol);
    if (s.fog && !(typeof night !== "undefined" && night.uniforms?.night?.value)) {
      s.fog.density = baseFog * L.fogScale;
    }
    gradeOverlay.style.opacity = String(L.overlayOp);
    gradeOverlay.style.background = L.overlayBg;
    document.querySelectorAll("#cinemaLookRow button").forEach((b) => {
      b.classList.toggle("active", b.dataset.look === activeLook);
    });
    if (typeof dirty !== "undefined") dirty = true;
  }

  // 4. Slow, organic camera operator handheld breath (unrelated sines, never jittery shake)
  function applyHandheld(camera, elapsed, weight = 0.25) {
    if (!handheldOn || !camera || weight <= 0) return;
    const t = elapsed;
    const w = weight;
    camera.position.x += (Math.sin(t * 0.71) * 0.032 + Math.sin(t * 1.93) * 0.012) * w;
    camera.position.y += (Math.sin(t * 0.53 + 1.4) * 0.024 + Math.cos(t * 1.61) * 0.01) * w;
    camera.rotation.z += (Math.sin(t * 0.41 + 0.7) * 0.0028) * w; // ~0.16° subtle operator roll
  }

  // 5. Inject a compact "Cinema Look" strip cleanly at the top of FX Studio (#fxPanel)
  function mountUi() {
    const fx = document.getElementById("fxPanel");
    if (!fx || document.getElementById("cinemaLookBox")) return;
    const box = document.createElement("div");
    box.id = "cinemaLookBox";
    box.style.cssText = "margin:8px 0 10px;padding:8px 9px;border-radius:11px;background:rgba(242,201,119,0.06);border:1px solid rgba(242,201,119,0.24);";
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font:700 9px/1.2 'Inter',sans-serif;letter-spacing:0.12em;text-transform:uppercase;color:#f2c977;margin-bottom:6px;">
        <span>Cinema Look · Skills</span>
        <label style="display:inline-flex;align-items:center;gap:4px;font-size:8.5px;color:rgba(246,241,230,0.72);cursor:pointer;">
          <input type="checkbox" id="clHandheld" checked /> Handheld
        </label>
      </div>
      <div id="cinemaLookRow" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;"></div>
    `;
    const row = box.querySelector("#cinemaLookRow");
    for (const [key, cfg] of Object.entries(LOOKS)) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.look = key;
      b.textContent = cfg.label;
      b.className = "dm-ctrl-btn" + (key === activeLook ? " active" : "");
      b.style.cssText = "height:26px;font-size:9px;padding:0 3px;";
      b.onclick = () => {
        applyLook(key);
        window.studioToast?.(`Cinema look: ${cfg.label}`);
      };
      row.appendChild(b);
    }
    const hh = box.querySelector("#clHandheld");
    hh.onchange = () => {
      handheldOn = hh.checked;
      window.studioToast?.(`Operator handheld: ${handheldOn ? "ON" : "OFF"}`);
    };
    const header = fx.querySelector("h2, .fx-head, header");
    if (header && header.parentElement) header.insertAdjacentElement("afterend", box);
    else fx.prepend(box);
  }

  applyLook(activeLook);
  addEventListener("load", () => {
    setTimeout(mountUi, 200);
    applyLook(activeLook);
  });

  window.cinematicLook = {
    applyLook,
    getLook: () => activeLook,
    applyHandheld,
    setHandheld: (on) => { handheldOn = Boolean(on); },
    LOOKS,
  };
})();
