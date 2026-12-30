// Reelify Studio Prop Realism & Shader Engine (three@0.128.0 WebGL)
// Applies a complete step-by-step realism stack to every prop in prop-factory.js & auto-props.js:
//   1. Procedural Noise / FBM Heightfield
//   2. Procedural Albedo Texture + Edge Wear + Cavity Masking
//   3. Normal Map (Sobel height-to-normal) + Bump Map + Displacement Map
//   4. Roughness Map + AO Map (contact darkening) + Planar Contact Shadow Disc
//   5. Animated Normal UV Scrolling (liquid/glass/energy sheen)
//   6. Alpha-Cut Foliage Texture (alphaTest: 0.45) + Subsurface Scattering tint
//   7. PBR Materials (MeshStandardMaterial + MeshPhysicalMaterial clearcoat/refraction glass)
//   8. Emissive + Additive Bloom Halo Sprites + Practical Local Lights
//   9. InstancedMesh Flow-Map Particle System (1 draw call)
//  10. Subtle Volumetric God-Ray / Height-Fog Cone & Planar Reflection Pedestal Sheen
(() => {
  if (typeof T === "undefined" || typeof s === "undefined") return;

  const TEX_SIZE = 128;
  const cache = new Map();
  const animNormals = [];
  const windMeshes = [];
  const enhancedMats = []; // Tracks every prop material so Poly Haven 1K maps retrofit live!

  const settings = {
    pbr: true,
    sssGlow: false,
    particles: false,
    volumetric: false,
    reflection: true,
    contactAO: true,
  };

  // ---- 1. Deterministic Seamless Value Noise / FBM ----
  function hash2(x, y, seed = 13) {
    let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }
  function tileNoise(u, v, freq, seed) {
    const x = u * freq;
    const y = v * freq;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const sx = xf * xf * (3 - 2 * xf);
    const sy = yf * yf * (3 - 2 * yf);
    const wrap = (n) => ((n % freq) + freq) % freq;
    const n00 = hash2(wrap(xi), wrap(yi), seed);
    const n10 = hash2(wrap(xi + 1), wrap(yi), seed);
    const n01 = hash2(wrap(xi), wrap(yi + 1), seed);
    const n11 = hash2(wrap(xi + 1), wrap(yi + 1), seed);
    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  }
  function fbm(u, v, seed) {
    return (
      tileNoise(u, v, 4, seed) * 0.5 +
      tileNoise(u, v, 8, seed + 17) * 0.28 +
      tileNoise(u, v, 16, seed + 41) * 0.14 +
      tileNoise(u, v, 32, seed + 83) * 0.08
    );
  }

  function makeCanvas(w = TEX_SIZE, h = TEX_SIZE) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  // ---- 2–4. Full Procedural PBR Texture Pack (Albedo/Wear/Cavity, Normal, Roughness, AO, Disp) ----
  function buildPbrPack(kind = "paint") {
    if (cache.has(kind)) return cache.get(kind);
    const seed = kind === "metal" ? 7 : kind === "wood" ? 29 : kind === "stone" ? 53 : kind === "fabric" ? 71 : 19;

    const heights = new Float32Array(TEX_SIZE * TEX_SIZE);
    const cAlb = makeCanvas();
    const cRough = makeCanvas();
    const cAO = makeCanvas();
    const cDisp = makeCanvas();
    const cNorm = makeCanvas();

    const gAlb = cAlb.getContext("2d");
    const gRough = cRough.getContext("2d");
    const gAO = cAO.getContext("2d");
    const gDisp = cDisp.getContext("2d");
    const gNorm = cNorm.getContext("2d");

    const imgAlb = gAlb.createImageData(TEX_SIZE, TEX_SIZE);
    const imgRough = gRough.createImageData(TEX_SIZE, TEX_SIZE);
    const imgAO = gAO.createImageData(TEX_SIZE, TEX_SIZE);
    const imgDisp = gDisp.createImageData(TEX_SIZE, TEX_SIZE);
    const imgNorm = gNorm.createImageData(TEX_SIZE, TEX_SIZE);

    for (let y = 0; y < TEX_SIZE; y++) {
      for (let x = 0; x < TEX_SIZE; x++) {
        const u = x / TEX_SIZE;
        const v = y / TEX_SIZE;
        const idx = y * TEX_SIZE + x;
        let h = fbm(u, v, seed);
        if (kind === "wood") {
          h = 0.5 + 0.35 * Math.sin(v * 26 + h * 5.2) + (h - 0.5) * 0.3;
        } else if (kind === "metal") {
          // Brushed anisotropic metal grain
          h = tileNoise(u, v * 0.12, 24, seed) * 0.65 + h * 0.35;
        } else if (kind === "fabric") {
          const weave = (Math.sin(u * Math.PI * 32) * Math.sin(v * Math.PI * 32)) * 0.5 + 0.5;
          h = weave * 0.6 + h * 0.4;
        }
        h = Math.max(0, Math.min(1, h));
        heights[idx] = h;

        // Edge wear (subtle bright worn border) + cavity darkening (recessed noise valleys)
        const edgeDist = Math.min(u, 1 - u, v, 1 - v);
        const edgeWear = Math.max(0, 1 - edgeDist * 14) * (0.4 + 0.6 * h);
        const cavity = Math.max(0.68, 0.72 + h * 0.32);
        const wearVal = Math.min(255, Math.round((cavity + edgeWear * 0.18) * 255));

        // Roughness breakup
        const baseR = kind === "metal" ? 0.24 : kind === "paint" ? 0.42 : kind === "wood" ? 0.76 : kind === "fabric" ? 0.88 : 0.82;
        const rVal = Math.max(20, Math.min(250, Math.round((baseR + (0.5 - h) * 0.28 - edgeWear * 0.16) * 255)));

        // AO cavity mask
        const aoVal = Math.max(125, Math.min(255, Math.round((0.68 + h * 0.32) * (1 - edgeWear * 0.12) * 255)));
        const dVal = Math.round(h * 255);

        const p = idx * 4;
        imgAlb.data[p] = imgAlb.data[p + 1] = imgAlb.data[p + 2] = wearVal;
        imgAlb.data[p + 3] = 255;
        imgRough.data[p] = imgRough.data[p + 1] = imgRough.data[p + 2] = rVal;
        imgRough.data[p + 3] = 255;
        imgAO.data[p] = imgAO.data[p + 1] = imgAO.data[p + 2] = aoVal;
        imgAO.data[p + 3] = 255;
        imgDisp.data[p] = imgDisp.data[p + 1] = imgDisp.data[p + 2] = dVal;
        imgDisp.data[p + 3] = 255;
      }
    }

    // Sobel height-to-normal conversion
    const strength = kind === "metal" ? 1.8 : kind === "wood" ? 2.6 : kind === "fabric" ? 3.0 : 2.2;
    const hAt = (x, y) => heights[((y + TEX_SIZE) % TEX_SIZE) * TEX_SIZE + ((x + TEX_SIZE) % TEX_SIZE)];
    for (let y = 0; y < TEX_SIZE; y++) {
      for (let x = 0; x < TEX_SIZE; x++) {
        const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * strength;
        const dy = (hAt(x, y + 1) - hAt(x, y - 1)) * strength;
        const len = Math.hypot(dx, dy, 1);
        const p = (y * TEX_SIZE + x) * 4;
        imgNorm.data[p] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
        imgNorm.data[p + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
        imgNorm.data[p + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
        imgNorm.data[p + 3] = 255;
      }
    }

    gAlb.putImageData(imgAlb, 0, 0);
    gRough.putImageData(imgRough, 0, 0);
    gAO.putImageData(imgAO, 0, 0);
    gDisp.putImageData(imgDisp, 0, 0);
    gNorm.putImageData(imgNorm, 0, 0);

    const wrapTex = (canvas, isColor = false) => {
      const tx = new T.CanvasTexture(canvas);
      tx.wrapS = tx.wrapT = T.RepeatWrapping;
      tx.repeat.set(1.5, 1.5);
      if (isColor) tx.encoding = T.sRGBEncoding;
      return tx;
    };

    const pack = {
      map: wrapTex(cAlb, true),
      normalMap: wrapTex(cNorm),
      roughnessMap: wrapTex(cRough),
      aoMap: wrapTex(cAO),
      bumpMap: wrapTex(cDisp),
      displacementMap: wrapTex(cDisp),
    };
    cache.set(kind, pack);
    return pack;
  }

  // ---- 6. Alpha-Cut Foliage Frond Texture (Pine/Broadleaf clusters) ----
  let _foliageTex = null;
  function getFoliageAlphaTex() {
    if (_foliageTex) return _foliageTex;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const r = 16 + (i % 5) * 9;
      const x = 64 + Math.cos(a) * r * 0.85;
      const y = 64 + Math.sin(a) * r * 0.85;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = i % 3 === 0 ? "#86efac" : i % 2 === 0 ? "#4ade80" : "#22c55e";
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    _foliageTex = new T.CanvasTexture(c);
    _foliageTex.encoding = T.sRGBEncoding;
    return _foliageTex;
  }

  // ---- 4b. Soft Radial Contact AO Shadow Disc ----
  let _aoDiscTex = null;
  function getContactAOTex() {
    if (_aoDiscTex) return _aoDiscTex;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    g.addColorStop(0, "rgba(0,0,0,0.48)");
    g.addColorStop(0.55, "rgba(0,0,0,0.18)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _aoDiscTex = new T.CanvasTexture(c);
    return _aoDiscTex;
  }

  // ---- 8. Additive Emissive Bloom Halo Sprite Texture ----
  let _glowTex = null;
  function getGlowTex() {
    if (_glowTex) return _glowTex;
    const c = makeCanvas(64, 64);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.35, "rgba(255,244,200,0.48)");
    g.addColorStop(1, "rgba(255,220,140,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    _glowTex = new T.CanvasTexture(c);
    return _glowTex;
  }

  function addGlowSprite(parent, x, y, z, colorHex = 0xffe36b, size = 0.36, opacity = 0.72) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: getGlowTex(),
        color: colorHex,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    sp.position.set(x, y, z);
    sp.scale.set(size, size, 1);
    sp.userData.isPbrGlow = true;
    parent.add(sp);
    return sp;
  }

  // ---- L-System Fractal Tree Builder (Recursive branches + Alpha-Cut SSS Foliage Cards) ----
  function buildLSystemTree(colorHex = 0x2c6e49, seed = 1) {
    const grp = new T.Group();
    grp.name = "LSystemPropTree";
    const woodPack = buildPbrPack("wood");
    const barkMat = new T.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.92,
      map: woodPack.map,
      normalMap: woodPack.normalMap,
      normalScale: new T.Vector2(0.85, 0.85),
    });
    const leafMat = new T.MeshStandardMaterial({
      color: colorHex,
      map: getFoliageAlphaTex(),
      alphaTest: 0.42,
      side: T.DoubleSide,
      roughness: 0.65,
      emissive: new T.Color(colorHex).multiplyScalar(0.14), // Subtle backlit SSS approximation
    });
    const segGeo = new T.CylinderGeometry(0.62, 1.0, 1.0, 7);
    const cardGeo = new T.PlaneGeometry(0.46, 0.46);

    function branch(pos, dir, len, rad, depth) {
      const end = pos.clone().addScaledVector(dir, len);
      const mid = pos.clone().addScaledVector(dir, len * 0.5);
      const seg = new T.Mesh(segGeo, barkMat);
      seg.position.copy(mid);
      seg.scale.set(rad, len, rad);
      seg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
      seg.castShadow = true;
      grp.add(seg);

      if (depth <= 0) {
        // Crossed alpha-cut leaf cards at every terminal branch tip!
        for (let k = 0; k < 2; k++) {
          const card = new T.Mesh(cardGeo, leafMat);
          card.position.copy(end);
          card.rotation.set(0.25 * (k ? -1 : 1), k * Math.PI * 0.5 + seed, 0.15);
          card.castShadow = true;
          card.userData.windBaseRotZ = card.rotation.z;
          windMeshes.push(card);
          grp.add(card);
        }
        return;
      }
      const children = depth === 2 ? 3 : 2;
      for (let i = 0; i < children; i++) {
        const ang = (i / children) * Math.PI * 2 + depth * 1.1 + seed;
        const spread = 0.48 + (i % 2) * 0.14;
        const nd = dir
          .clone()
          .add(new T.Vector3(Math.cos(ang) * spread, 0.28, Math.sin(ang) * spread))
          .normalize();
        branch(end, nd, len * 0.72, rad * 0.65, depth - 1);
      }
    }

    branch(new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0), 0.62, 0.085, 2);
    return grp;
  }

  // ---- Upgrade ANY Prop Group with full PBR, AO, Wear, Displacement, Glass, Glow & Contact Shadow ----
  function enhanceGroup(group, entry = {}) {
    if (!group || group.userData.pbrEnhanced) return group;
    group.userData.pbrEnhanced = true;

    const arch = entry.archetype || "";
    const defaultKind = /car|bus|auto|bike|aeroplane|helicopter|rocket|ufo|drone|trophy|lamp|signal/.test(arch)
      ? "metal"
      : /chair|bed|chai|book|flag/.test(arch)
        ? "wood"
        : /human|backpack/.test(arch)
          ? "fabric"
          : /boulder|building/.test(arch)
            ? "stone"
            : "paint";
    const pack = buildPbrPack(defaultKind);

    const isNoGlow = Boolean(group.userData.noGlow || /phone|signal_tower|marksheet|Studio ID|exam_form|sad_cloud|guru_halo/.test(arch));
    let glowAdded = 0;
    const isReflective = /car|bus|auto|bike|aeroplane|helicopter|trophy|ufo|rocket/.test(arch);

    group.traverse((obj) => {
      if (!obj.isMesh) return;
      const mat = obj.material;
      if (!mat || Array.isArray(mat)) return;

      // Upgrade tiny emissive indicator bulbs ONLY (never spawn big blurry blobs over cards/hero!)
      if (!isNoGlow && !obj.userData.noGlow && mat.isMeshBasicMaterial && !mat.map && glowAdded < 2) {
        const lum = mat.color ? (mat.color.r + mat.color.g + mat.color.b) / 3 : 0;
        if (lum > 0.55 && obj.position) {
          addGlowSprite(obj.parent || group, obj.position.x, obj.position.y, obj.position.z, mat.color.getHex(), 0.14, 0.34);
          glowAdded++;
        }
        return;
      }

      if (mat.isMeshStandardMaterial) {
        const isGlass = mat.transparent && mat.opacity < 0.92;
        if (isGlass) {
          // Physical clearcoat / refractive glass upgrade
          obj.material = new T.MeshPhysicalMaterial({
            color: mat.color,
            roughness: 0.08,
            metalness: 0.15,
            transparent: true,
            opacity: 0.62,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            reflectivity: 0.95,
            envMap: s.environment || null,
            normalMap: pack.normalMap,
            normalScale: new T.Vector2(0.18, 0.18),
          });
          animNormals.push(obj.material.normalMap);
          return;
        }
        // Full procedural PBR stack: Albedo Wear/Cavity + Normal + Bump + Roughness + AO + Env Reflection
        const cloned = mat.clone();
        if (settings.pbr) {
          cloned.map = cloned.map || pack.map;
          cloned.normalMap = pack.normalMap;
          cloned.normalScale = new T.Vector2(defaultKind === "metal" ? 0.32 : 0.45, defaultKind === "metal" ? 0.32 : 0.45);
          cloned.roughnessMap = pack.roughnessMap;
          cloned.aoMap = pack.aoMap;
          cloned.aoMapIntensity = 0.48;
          cloned.bumpMap = pack.bumpMap;
          cloned.bumpScale = 0.008;
          if (obj.geometry && obj.geometry.attributes && obj.geometry.attributes.uv && !obj.geometry.attributes.uv2) {
            obj.geometry.setAttribute("uv2", obj.geometry.attributes.uv);
          }
          // Safe subtle displacement on higher-vertex spheres/cylinders (keeps box edges watertight!)
          if (obj.geometry && obj.geometry.type === "SphereGeometry") {
            cloned.displacementMap = pack.displacementMap;
            cloned.displacementScale = 0.012;
          }
        }
        if (settings.reflection && s.environment) {
          cloned.envMap = s.environment;
          cloned.envMapIntensity = isReflective ? 1.15 : 0.45;
        }
        if (settings.sssGlow && /human|cloud|food|chai|cooking/.test(arch)) {
          cloned.emissive = cloned.color.clone().multiplyScalar(0.08); // Subtle SSS warmth bounce
        }
        obj.material = cloned;
        obj.castShadow = true;
        obj.receiveShadow = true;
        enhancedMats.push({ mat: cloned, kind: defaultKind, isMetal: defaultKind === "metal" });
      }
    });

    // Contact AO radial shadow disc directly under grounded props
    if (settings.contactAO && !/aeroplane|helicopter|balloon|ufo|drone|cloud|halo/.test(arch)) {
      const aoDisc = new T.Mesh(
        new T.PlaneGeometry(0.95, 0.95),
        new T.MeshBasicMaterial({ map: getContactAOTex(), transparent: true, depthWrite: false, opacity: 0.78 }),
      );
      aoDisc.rotation.x = -Math.PI / 2;
      aoDisc.position.y = 0.012;
      aoDisc.userData.isContactAO = true;
      group.add(aoDisc);
    }

    // Subtle planar glossy reflection pad under hero vehicles & trophies
    if (settings.reflection && /car|bus|auto|bike|trophy/.test(arch)) {
      const refPad = new T.Mesh(
        new T.CircleGeometry(0.56, 20),
        new T.MeshStandardMaterial({
          color: 0xffffff,
          metalness: 0.9,
          roughness: 0.14,
          transparent: true,
          opacity: 0.18,
          envMap: s.environment || null,
          depthWrite: false,
        }),
      );
      refPad.rotation.x = -Math.PI / 2;
      refPad.position.y = 0.016;
      refPad.userData.isPlanarRef = true;
      group.add(refPad);
    }

    return group;
  }

  // ---- 9. InstancedMesh Flow-Map Particles (1 draw call!) + Volumetric Shaft + Practical Light ----
  const P_COUNT = 120;
  const instGeo = new T.OctahedronGeometry(0.022, 0);
  const instMat = new T.MeshBasicMaterial({
    color: 0xfff0b8,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const instParticles = new T.InstancedMesh(instGeo, instMat, P_COUNT);
  instParticles.name = "PropInstancedFlowParticles";
  instParticles.visible = false;
  instParticles.frustumCulled = false;
  const pSeeds = Array.from({ length: P_COUNT }, (_, i) => ({
    a: (i / P_COUNT) * Math.PI * 2 * 3.1,
    r: 0.35 + ((i * 37) % 100) / 110,
    y: ((i * 53) % 100) / 42,
    sp: 0.45 + ((i * 19) % 10) * 0.08,
  }));
  const dummy = new T.Object3D();
  s.add(instParticles);

  // Volumetric God-Ray / Height-Fog cone around active hero props (subtle when toggled ON)
  const volShaft = new T.Mesh(
    new T.ConeGeometry(1.05, 3.2, 22, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffe4ad,
      transparent: true,
      opacity: 0.032,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  volShaft.position.set(0, 1.8, 0);
  volShaft.rotation.z = -0.22;
  volShaft.visible = false;
  s.add(volShaft);

  // Practical warm bounce light for props
  const propPractical = new T.PointLight(0xffcf7d, 0.48, 4.5);
  propPractical.visible = false;
  s.add(propPractical);

  function update(elapsed, hero) {
    const show = Boolean(hero && hero.visible);

    // Animated normal UV flow (liquid / glass / energy shimmer)
    const nOff = (elapsed * 0.03) % 1;
    for (let i = 0; i < animNormals.length; i++) {
      const tx = animNormals[i];
      if (tx && tx.offset) tx.offset.set(nOff, nOff * 0.6);
    }

    // Subtle vertex-like wind sway on alpha-cut L-system foliage cards
    for (let i = windMeshes.length - 1; i >= 0; i--) {
      const m = windMeshes[i];
      if (!m.parent) { windMeshes.splice(i, 1); continue; }
      m.rotation.z = (m.userData.windBaseRotZ || 0) + Math.sin(elapsed * 2.4 + i) * 0.09;
    }

    // InstancedMesh flow-map dust/spark particles (1 draw call)
    instParticles.visible = show && settings.particles;
    if (instParticles.visible) {
      for (let i = 0; i < P_COUNT; i++) {
        const ps = pSeeds[i];
        const ang = ps.a + elapsed * ps.sp * 0.5;
        const rad = ps.r + Math.sin(elapsed * 1.3 + i) * 0.08;
        const py = (ps.y + elapsed * ps.sp * 0.22) % 2.55;
        dummy.position.set(
          hero.position.x + Math.cos(ang) * rad,
          hero.position.y + py,
          hero.position.z + Math.sin(ang) * rad,
        );
        dummy.rotation.set(elapsed * 2 + i, elapsed * 1.4, 0);
        const sc = 0.55 + Math.sin(elapsed * 3.5 + i) * 0.4;
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        instParticles.setMatrixAt(i, dummy.matrix);
      }
      instParticles.instanceMatrix.needsUpdate = true;
    }

    // Volumetric shaft + practical glow
    volShaft.visible = show && settings.volumetric;
    if (volShaft.visible) {
      volShaft.position.set(hero.position.x - 0.25, hero.position.y + 1.8, hero.position.z - 0.15);
      volShaft.material.opacity = 0.055 + Math.sin(elapsed * 1.2) * 0.015;
    }
    propPractical.visible = show && settings.sssGlow;
    if (propPractical.visible) {
      propPractical.position.set(hero.position.x + 0.5, hero.position.y + 1.35, hero.position.z + 0.85);
      propPractical.intensity = 0.46 + Math.sin(elapsed * 3.4) * 0.06;
    }
  }

  function hide() {
    instParticles.visible = false;
    volShaft.visible = false;
    propPractical.visible = false;
  }

  function overridePack(kind, pack) {
    if (!kind || !pack) return;
    const base = buildPbrPack(kind);
    const merged = {
      map: base.map, // Keep original natural prop colors intact (never overwrite with mismatched brown/tan Diffuse!)
      normalMap: pack.normalMap || base.normalMap,
      roughnessMap: pack.roughnessMap || base.roughnessMap,
      aoMap: pack.aoMap || base.aoMap,
      bumpMap: pack.aoMap || base.bumpMap,
      displacementMap: base.displacementMap,
    };
    cache.set(kind, merged);

    // Upgrade normal/roughness/AO only (preserves exact authored prop colors & saturation!)
    for (let i = 0; i < enhancedMats.length; i++) {
      const rec = enhancedMats[i];
      if (rec.kind !== kind || !rec.mat || !settings.pbr) continue;
      rec.mat.normalMap = merged.normalMap;
      rec.mat.normalScale.set(rec.isMetal ? 0.3 : 0.42, rec.isMetal ? 0.3 : 0.42);
      rec.mat.roughnessMap = merged.roughnessMap;
      rec.mat.aoMap = merged.aoMap;
      rec.mat.aoMapIntensity = 0.48;
      rec.mat.needsUpdate = true;
    }
  }

  window.propPbr = {
    settings,
    buildPbrPack,
    overridePack,
    buildLSystemTree,
    enhanceGroup,
    addGlowSprite,
    getFoliageAlphaTex,
    update,
    hide,
    setSetting: (k, v) => {
      if (k in settings) settings[k] = Boolean(v);
    },
  };
})();
