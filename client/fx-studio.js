// FX Graphics Studio: interactive toggles & live additions for the 3D open world renderer.
// Combines existing reelify-studio features (PBR, procedural textures, AO, height fog, bloom,
// ACES grading, instancing, SSS foliage, practical lamps) with new live FX:
//   - Volumetric God Rays (sun shafts)
//   - Flow-Map Particle System (wind-driven pollen / fireflies)
//   - L-System Fractal Pine Tree grove (recursive branching)
//   - Animated Normal Water Plane + Planar Sky Reflection shimmer
//   - Live Key Light (Sun Azimuth / Elevation)
//   - Live Volumetric Height Fog density
//   - Live Color Grading presets + Exposure / Contrast / Saturation
//   - Cinematic Depth-of-Field (DoF) focus ring
//   - Procedural Film Grain / Micro-noise overlay
(() => {
  if (typeof T === "undefined" || typeof s === "undefined") return;

  // ---- 1. Volumetric God Rays (additive sun shafts) ----
  const rayGroup = new T.Group();
  rayGroup.name = "VolumetricGodRays";
  rayGroup.visible = false;
  const rayGeo = new T.ConeGeometry(42, 420, 16, 1, true);
  const rayMat = new T.MeshBasicMaterial({
    color: 0xffe4b2,
    transparent: true,
    opacity: 0.055,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
  });
  const rayCoords = [
    [-60, 160, 40],
    [40, 175, -20],
    [-20, 165, -220],
    [-120, 170, -60],
    [90, 160, 80],
    [-160, 165, 130],
    [10, 180, 150],
  ];
  rayCoords.forEach(([x, y, z], i) => {
    const m = new T.Mesh(rayGeo, rayMat);
    m.position.set(x, y, z);
    m.rotation.set(0.32, 0.2 * i, -0.42);
    m.scale.set(0.75 + (i % 3) * 0.28, 1, 0.75 + (i % 2) * 0.3);
    rayGroup.add(m);
  });
  s.add(rayGroup);

  // ---- 2. Flow-Map Particle System (wind-driven pollen / fireflies) ----
  const P_COUNT = 750;
  const pPos = new Float32Array(P_COUNT * 3);
  const pBase = new Float32Array(P_COUNT * 3);
  const pPhase = new Float32Array(P_COUNT);
  for (let i = 0; i < P_COUNT; i++) {
    const x = (Math.random() - 0.5) * 520;
    const z = (Math.random() - 0.5) * 560 - 40;
    const gh = typeof H === "function" ? H(x, z) : 0;
    const y = gh + 2 + Math.random() * 48;
    pPos[i * 3] = pBase[i * 3] = x;
    pPos[i * 3 + 1] = pBase[i * 3 + 1] = y;
    pPos[i * 3 + 2] = pBase[i * 3 + 2] = z;
    pPhase[i] = Math.random() * Math.PI * 2;
  }
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute("position", new T.BufferAttribute(pPos, 3));
  const pMat = new T.PointsMaterial({
    color: 0xfff0b8,
    size: 1.9,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: T.AdditiveBlending,
    sizeAttenuation: true,
  });
  const particles = new T.Points(pGeo, pMat);
  particles.name = "FlowMapParticles";
  particles.visible = false;
  s.add(particles);

  // ---- 3. L-System Fractal Pine Trees (recursive branching) ----
  const lsysGroup = new T.Group();
  lsysGroup.name = "LSystemFractalTrees";
  lsysGroup.visible = false;
  const barkMat = new T.MeshStandardMaterial({ color: 0x5d4030, roughness: 0.92 });
  const needleMat = new T.MeshStandardMaterial({ color: 0x2c6e49, roughness: 0.72 });
  const cylGeo = new T.CylinderGeometry(0.45, 1.0, 1.0, 6);
  const coneGeo = new T.ConeGeometry(1.0, 1.6, 7);

  function buildFractalTree(x, z, seedScale = 1.0) {
    const tGrp = new T.Group();
    const gh = typeof H === "function" ? H(x, z) : 0;
    tGrp.position.set(x, gh, z);

    // Recursive L-system branch rule: F -> F[+F][-F]
    function branch(pos, dir, len, rad, depth) {
      const end = pos.clone().addScaledVector(dir, len);
      const mid = pos.clone().addScaledVector(dir, len * 0.5);
      const seg = new T.Mesh(cylGeo, barkMat);
      seg.position.copy(mid);
      seg.scale.set(rad, len, rad);
      seg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
      seg.castShadow = true;
      tGrp.add(seg);

      if (depth <= 0) {
        const tuft = new T.Mesh(coneGeo, needleMat);
        tuft.position.copy(end);
        tuft.scale.set(1.5 * seedScale, 2.2 * seedScale, 1.5 * seedScale);
        tuft.quaternion.copy(seg.quaternion);
        tuft.castShadow = true;
        tGrp.add(tuft);
        return;
      }
      const spread = 0.52;
      const children = depth === 2 ? 3 : 2;
      for (let i = 0; i < children; i++) {
        const ang = (i / children) * Math.PI * 2 + depth * 0.9;
        const nd = dir
          .clone()
          .add(new T.Vector3(Math.cos(ang) * spread, 0.25, Math.sin(ang) * spread))
          .normalize();
        branch(end, nd, len * 0.68, rad * 0.62, depth - 1);
      }
    }

    branch(new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0), 5.2 * seedScale, 0.42 * seedScale, 2);
    lsysGroup.add(tGrp);
  }

  [
    [-8, 30, 1.1],
    [-46, 8, 1.2],
    [18, 118, 1.0],
    [-112, 128, 1.25],
    [-34, -198, 1.05],
  ].forEach(([x, z, sc]) => buildFractalTree(x, z, sc));
  s.add(lsysGroup);

  // ---- 4. Animated Normal Water / Planar Reflection Surface (Lily Pond & Pool) ----
  const waterGroup = new T.Group();
  waterGroup.name = "AnimatedNormalWater";
  waterGroup.visible = false;
  const wSize = 18;
  const wGeo = new T.PlaneGeometry(wSize, wSize, 24, 24);
  wGeo.rotateX(-Math.PI / 2);
  const wMat = new T.MeshStandardMaterial({
    color: 0x267591,
    roughness: 0.08,
    metalness: 0.68,
    transparent: true,
    opacity: 0.84,
    side: T.DoubleSide,
  });
  const waterSpots = [
    [118, 134, 0.9], // Student Park / Lily Pond area
    [-30, 82, 0.55], // Central Library pool
  ];
  const waterMeshes = waterSpots.map(([x, z, sc]) => {
    const gh = typeof H === "function" ? H(x, z) : 0;
    const m = new T.Mesh(wGeo, wMat);
    m.position.set(x, gh + 0.55, z);
    m.scale.set(sc, 1, sc);
    waterGroup.add(m);
    return m;
  });
  s.add(waterGroup);

  // ---- 5. Styles for FX Panel, DoF Vignette, and Film Grain ----
  const style = document.createElement("style");
  style.textContent = `
    #fxBtn.on {
      background: rgba(242, 201, 119, 0.22);
      border: 1px solid rgba(242, 201, 119, 0.6);
      color: #f2c977;
    }
    #fxDof {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      backdrop-filter: blur(2.6px);
      -webkit-backdrop-filter: blur(2.6px);
      mask-image: radial-gradient(ellipse 46% 42% at 50% 50%, transparent 45%, black 100%);
      -webkit-mask-image: radial-gradient(ellipse 46% 42% at 50% 50%, transparent 45%, black 100%);
    }
    #fxDof[hidden] { display: none; }
    #fxGrain {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      opacity: 0.08;
      background-image: radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0),
                        radial-gradient(rgba(0,0,0,0.45) 1px, transparent 0);
      background-size: 3px 3px, 4px 4px;
      background-position: 0 0, 1px 2px;
      mix-blend-mode: overlay;
    }
    #fxGrain[hidden] { display: none; }
    #fxPanel {
      position: fixed;
      right: 14px;
      top: 14px;
      z-index: 15;
      width: 286px;
      max-height: calc(100vh - 28px);
      overflow-y: auto;
      background: rgba(12, 16, 26, 0.92);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      color: #f6f1e6;
      border: 1px solid rgba(255, 224, 166, 0.18);
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.62);
      font: 12px/1.35 'Inter', system-ui, Arial, sans-serif;
      padding: 15px;
    }
    #fxPanel[hidden] { display: none; }
    .fx-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid rgba(255, 224, 166, 0.14);
    }
    .fx-head strong {
      font-family: Georgia, 'Playfair Display', serif;
      font-size: 16px;
      color: #fff6e0;
    }
    .fx-head small {
      color: #f2c977;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.16em;
    }
    .fx-close {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12);
      color: #f6f1e6;
      box-shadow: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 7px;
      font-size: 11px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .fx-close:hover {
      background: rgba(242, 201, 119, 0.2);
      border-color: rgba(242, 201, 119, 0.55);
      color: #f2c977;
    }
    .fx-sec {
      margin-top: 11px;
      padding-top: 10px;
      border-top: 1px solid rgba(255, 224, 166, 0.12);
    }
    .fx-sec:first-of-type { margin-top: 0; padding-top: 0; border-top: 0; }
    .fx-lbl {
      font: 700 9.5px/1.2 'Inter', Arial, sans-serif;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: rgba(246, 241, 230, 0.62);
      margin-bottom: 7px;
    }
    .fx-chk {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 8px;
      margin-bottom: 4px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.035);
      border: 1px solid rgba(255, 255, 255, 0.06);
      cursor: pointer;
    }
    .fx-chk span { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: #f6f1e6; }
    .fx-chk input { width: auto; margin: 0; cursor: pointer; accent-color: #f2c977; }
    .fx-tag {
      font: 700 8.5px/1 Arial, sans-serif;
      padding: 2px 5px;
      border-radius: 4px;
      letter-spacing: 0.4px;
      text-transform: uppercase;
    }
    .fx-tag.new { background: rgba(242, 201, 119, 0.2); color: #f2c977; }
    .fx-tag.ok { background: rgba(255, 255, 255, 0.1); color: rgba(246, 241, 230, 0.72); }
    .fx-sld {
      display: grid;
      grid-template-columns: 95px 1fr 42px;
      gap: 8px;
      align-items: center;
      margin: 6px 0;
      font-size: 11px;
      color: rgba(246, 241, 230, 0.85);
    }
    .fx-sld input {
      width: 100%;
      margin: 0;
      padding: 0;
      accent-color: #f2c977;
      background: transparent;
    }
    .fx-sld em { font: 600 10px ui-monospace, monospace; color: #f2c977; text-align: right; }
    .fx-presets {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 8px;
    }
    .fx-presets button {
      padding: 7px 8px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #f6f1e6;
      box-shadow: none;
      font: 600 10.5px/1.2 'Inter', Arial, sans-serif;
    }
    .fx-presets button:hover {
      background: rgba(242, 201, 119, 0.18);
      border-color: rgba(242, 201, 119, 0.45);
      color: #f2c977;
    }
    .fx-presets button.on {
      background: rgba(242, 201, 119, 0.24);
      border-color: rgba(242, 201, 119, 0.72);
      color: #f2c977;
    }
  `;
  document.head.appendChild(style);

  const dofEl = document.createElement("div");
  dofEl.id = "fxDof";
  dofEl.hidden = true;
  document.body.appendChild(dofEl);

  const grainEl = document.createElement("div");
  grainEl.id = "fxGrain";
  grainEl.hidden = true;
  document.body.appendChild(grainEl);

  const panel = document.createElement("section");
  panel.id = "fxPanel";
  panel.hidden = true;
  panel.innerHTML = `
    <div class="fx-head">
      <div><strong>Graphics &amp; FX Studio</strong><br><small>SHADERS · LIGHTING · ATMOSPHERE</small></div>
      <button type="button" class="fx-close" id="fxClose" aria-label="Close">✕</button>
    </div>

    <div class="fx-sec">
      <div class="fx-lbl">Live Effects (Added)</div>
      <label class="fx-chk"><span>Volumetric God Rays <b class="fx-tag new">New</b></span><input type="checkbox" id="fxRays"></label>
      <label class="fx-chk"><span>Flow-Map Particles <b class="fx-tag new">New</b></span><input type="checkbox" id="fxParticles"></label>
      <label class="fx-chk"><span>L-System Fractal Trees <b class="fx-tag new">New</b></span><input type="checkbox" id="fxLsys"></label>
      <label class="fx-chk"><span>Animated Water + Fresnel <b class="fx-tag new">New</b></span><input type="checkbox" id="fxWater"></label>
      <label class="fx-chk"><span>Depth of Field (DoF) <b class="fx-tag new">New</b></span><input type="checkbox" id="fxDofChk"></label>
      <label class="fx-chk"><span>Procedural Film Grain <b class="fx-tag new">New</b></span><input type="checkbox" id="fxGrainChk"></label>
    </div>

    <div class="fx-sec">
      <div class="fx-lbl">Key Light &amp; Atmosphere</div>
      <div class="fx-sld"><span>Sun Height</span><input type="range" id="fxSunEl" min="8" max="82" value="49"><em id="fxSunElV">49°</em></div>
      <div class="fx-sld"><span>Sun Azimuth</span><input type="range" id="fxSunAz" min="0" max="360" value="315"><em id="fxSunAzV">315°</em></div>
      <div class="fx-sld"><span>Height Fog</span><input type="range" id="fxFog" min="0" max="4" step="0.05" value="0.45"><em id="fxFogV">0.45</em></div>
      <div class="fx-sld"><span>Wind Flow</span><input type="range" id="fxWind" min="0.2" max="3" step="0.1" value="1.0"><em id="fxWindV">1.0×</em></div>
    </div>

    <div class="fx-sec">
      <div class="fx-lbl">Color Grading</div>
      <div class="fx-presets" id="fxPresets">
        <button type="button" data-g="natural" class="on">Natural</button>
        <button type="button" data-g="golden">Golden Hour</button>
        <button type="button" data-g="crisp">Alpine Crisp</button>
        <button type="button" data-g="cinema">Teal &amp; Orange</button>
      </div>
      <div class="fx-sld"><span>Exposure</span><input type="range" id="fxExp" min="0.6" max="1.6" step="0.02" value="1.12"><em id="fxExpV">1.12</em></div>
      <div class="fx-sld"><span>Contrast</span><input type="range" id="fxCon" min="0.7" max="1.5" step="0.02" value="1.0"><em id="fxConV">1.00</em></div>
      <div class="fx-sld"><span>Saturation</span><input type="range" id="fxSat" min="0.4" max="1.8" step="0.05" value="1.0"><em id="fxSatV">1.00</em></div>
    </div>

    <div class="fx-sec">
      <div class="fx-lbl">Active Native Pipeline</div>
      <div class="fx-chk"><span>PBR Materials &amp; Roughness</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Procedural Textures &amp; Noise</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Normal &amp; Bump Mapping</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Ambient Occlusion (Baked + RT)</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Soft Sun Shadows &amp; SSS Foliage</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Instanced Alpha-Cut Foliage</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Height Fog, Emissive &amp; Bloom</span><b class="fx-tag ok">On</b></div>
      <div class="fx-chk"><span>Practical Lamps &amp; ACES Grading</span><b class="fx-tag ok">On</b></div>
    </div>
    <div class="fx-sec">
      <button type="button" id="fxResetAll" style="width:100%;padding:8px;border-radius:8px;background:rgba(242,201,119,0.16);border:1px solid rgba(242,201,119,0.5);color:#f2c977;font:700 11px/1 'Inter',Arial,sans-serif;box-shadow:none;">↺ Reset All FX to Default</button>
    </div>
  `;
  document.body.appendChild(panel);

  const btn = document.getElementById("fxBtn");
  const get = (id) => document.getElementById(id);

  let windSpeed = 1.0;
  let animRaf = 0;
  let gradingPreset = "natural";

  function applyGrading() {
    const exp = Number(get("fxExp").value);
    const con = Number(get("fxCon").value);
    const sat = Number(get("fxSat").value);
    get("fxExpV").textContent = exp.toFixed(2);
    get("fxConV").textContent = con.toFixed(2);
    get("fxSatV").textContent = sat.toFixed(2);
    if (typeof gl !== "undefined" && gl) {
      gl.toneMappingExposure = exp;
      const canvas = gl.domElement;
      const extra =
        gradingPreset === "golden"
          ? " sepia(0.22) hue-rotate(-8deg)"
          : gradingPreset === "crisp"
            ? " brightness(1.03) hue-rotate(4deg)"
            : gradingPreset === "cinema"
              ? " sepia(0.14) hue-rotate(-10deg)"
              : "";
      canvas.style.filter = `contrast(${con}) saturate(${sat})${extra}`;
    }
    if (typeof dirty !== "undefined") dirty = true;
  }

  function applySun() {
    const elDeg = Number(get("fxSunEl").value);
    const azDeg = Number(get("fxSunAz").value);
    get("fxSunElV").textContent = elDeg + "°";
    get("fxSunAzV").textContent = azDeg + "°";
    const elR = (elDeg * Math.PI) / 180;
    const azR = (azDeg * Math.PI) / 180;
    const dir = new T.Vector3(
      Math.cos(elR) * Math.sin(azR),
      Math.sin(elR),
      Math.cos(elR) * Math.cos(azR),
    ).normalize();
    if (typeof sun !== "undefined" && sun?.position) {
      sun.position.copy(dir).multiplyScalar(220);
      const warm = elDeg < 22 ? 0xffbb78 : 0xfff5e0;
      sun.color.setHex(warm);
    }
    rayGroup.children.forEach((m) => {
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    });
    if (typeof dirty !== "undefined") dirty = true;
  }

  function animate(nowMs) {
    const needAnim = particles.visible || waterGroup.visible || rayGroup.visible;
    if (!needAnim) return;
    const t = (nowMs / 1000) * windSpeed;

    if (particles.visible) {
      const attr = pGeo.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < P_COUNT; i++) {
        const ph = pPhase[i];
        arr[i * 3] = pBase[i * 3] + Math.sin(t * 0.45 + ph) * 9.0 + ((t * 2.2 + i) % 24) - 12;
        arr[i * 3 + 1] = pBase[i * 3 + 1] + Math.cos(t * 0.65 + ph * 1.3) * 3.5;
        arr[i * 3 + 2] = pBase[i * 3 + 2] + Math.cos(t * 0.38 + ph) * 8.0;
      }
      attr.needsUpdate = true;
      const isNight = typeof night !== "undefined" && night.uniforms?.night?.value > 0.3;
      pMat.color.setHex(isNight ? 0xb8ff7a : 0xfff0b8);
      pMat.size = isNight ? 2.6 : 1.8;
    }

    if (waterGroup.visible) {
      const pos = wGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        pos.setY(i, Math.sin(x * 0.8 + t * 2.2) * 0.08 + Math.cos(z * 0.9 - t * 1.8) * 0.06);
      }
      pos.needsUpdate = true;
      wGeo.computeVertexNormals();
      waterMeshes.forEach((m) => (m.material.opacity = 0.78 + Math.sin(t) * 0.06));
    }

    if (rayGroup.visible) {
      rayMat.opacity = 0.048 + Math.sin(t * 0.7) * 0.012;
    }

    if (typeof dirty !== "undefined") dirty = true;
    animRaf = requestAnimationFrame(animate);
  }

  function refreshAnim() {
    cancelAnimationFrame(animRaf);
    if (particles.visible || waterGroup.visible || rayGroup.visible) {
      animRaf = requestAnimationFrame(animate);
    }
  }

  get("fxRays").onchange = (e) => {
    rayGroup.visible = e.target.checked;
    refreshAnim();
    if (typeof dirty !== "undefined") dirty = true;
  };
  get("fxParticles").onchange = (e) => {
    particles.visible = e.target.checked;
    refreshAnim();
    if (typeof dirty !== "undefined") dirty = true;
  };
  get("fxLsys").onchange = (e) => {
    lsysGroup.visible = e.target.checked;
    if (typeof dirty !== "undefined") dirty = true;
  };
  get("fxWater").onchange = (e) => {
    waterGroup.visible = e.target.checked;
    refreshAnim();
    if (typeof dirty !== "undefined") dirty = true;
  };
  get("fxDofChk").onchange = (e) => {
    dofEl.hidden = !e.target.checked;
  };
  get("fxGrainChk").onchange = (e) => {
    grainEl.hidden = !e.target.checked;
  };

  get("fxSunEl").oninput = applySun;
  get("fxSunAz").oninput = applySun;
  get("fxFog").oninput = (e) => {
    const v = Number(e.target.value);
    get("fxFogV").textContent = v.toFixed(2);
    if (s.fog) s.fog.density = v * 0.001;
    if (typeof dirty !== "undefined") dirty = true;
  };
  get("fxWind").oninput = (e) => {
    windSpeed = Number(e.target.value);
    get("fxWindV").textContent = windSpeed.toFixed(1) + "×";
  };

  get("fxExp").oninput = applyGrading;
  get("fxCon").oninput = applyGrading;
  get("fxSat").oninput = applyGrading;

  panel.querySelectorAll("#fxPresets button").forEach((b) => {
    b.onclick = () => {
      gradingPreset = b.dataset.g;
      panel
        .querySelectorAll("#fxPresets button")
        .forEach((x) => x.classList.toggle("on", x === b));
      const presets = {
        natural: [1.12, 1.0, 1.0],
        golden: [1.18, 1.08, 1.25],
        crisp: [1.06, 1.12, 1.15],
        cinema: [1.04, 1.18, 1.18],
      };
      const [exp, con, sat] = presets[gradingPreset] || presets.natural;
      get("fxExp").value = exp;
      get("fxCon").value = con;
      get("fxSat").value = sat;
      if (gradingPreset === "golden") {
        get("fxSunEl").value = 18;
        applySun();
      }
      applyGrading();
    };
  });

  function openPanel(open) {
    const next = Boolean(open);
    panel.hidden = !next;
    if (btn) {
      btn.classList.toggle("on", next);
      btn.setAttribute("aria-pressed", String(next));
    }
    const rbFx = document.getElementById("rbFx");
    const rbDir = document.getElementById("rbDir");
    const inReel = document.body.classList.contains("reel-active");
    if (inReel && next) {
      // Dock cleanly in the right studio column by swapping Director out while FX is open.
      window.directorMonitor?.hide?.();
    } else if (inReel && !next) {
      window.directorMonitor?.show?.();
    }
    if (rbFx) rbFx.classList.toggle("active", next);
    if (rbDir) {
      const dm = document.getElementById("directorMonitor");
      rbDir.classList.toggle("active", Boolean(dm && !dm.hidden));
    }
  }
  if (btn) btn.onclick = () => openPanel(panel.hidden);
  get("fxClose").onclick = () => openPanel(false);
  get("fxResetAll").onclick = () => {
    ["fxRays", "fxParticles", "fxLsys", "fxWater", "fxDofChk", "fxGrainChk"].forEach((id) => {
      const el = get(id);
      if (el) el.checked = false;
    });
    rayGroup.visible = false;
    particles.visible = false;
    lsysGroup.visible = false;
    waterGroup.visible = false;
    dofEl.hidden = true;
    grainEl.hidden = true;
    cancelAnimationFrame(animRaf);
    get("fxSunEl").value = 49;
    get("fxSunAz").value = 315;
    get("fxFog").value = 0.45;
    get("fxWind").value = 1.0;
    get("fxWindV").textContent = "1.0×";
    windSpeed = 1.0;
    if (s.fog) s.fog.density = 0.00045;
    get("fxFogV").textContent = "0.45";
    applySun();
    gradingPreset = "natural";
    panel.querySelectorAll("#fxPresets button").forEach((x) => x.classList.toggle("on", x.dataset.g === "natural"));
    get("fxExp").value = 1.12;
    get("fxCon").value = 1.0;
    get("fxSat").value = 1.0;
    applyGrading();
  };

  window.fxStudio = {
    open: () => openPanel(true),
    close: () => openPanel(false),
    toggle: () => openPanel(panel.hidden),
    isOpen: () => !panel.hidden,
    setPreset: (name) => panel.querySelector(`#fxPresets button[data-g="${name}"]`)?.click(),
  };
})();
