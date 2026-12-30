// REELIFY STUDIO — Original Open-World 3D Sandbox Engine (Three.js r128)
// 100% procedural, zero external map assets, zero personal data, zero API keys.
// Exposes compatible globals: T, s, cam, gl, H, floor, night, game, sun, view, dirty.

const T = THREE;
window.T = T;

const gl = new T.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
});
gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
gl.setSize(window.innerWidth, window.innerHeight);
gl.outputEncoding = T.sRGBEncoding;
gl.toneMapping = T.ACESFilmicToneMapping;
gl.toneMappingExposure = 1.08;
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
document.body.appendChild(gl.domElement);

const s = new T.Scene();
s.background = new T.Color(0x9bd0f5);
const haze = new T.FogExp2(0xcbe2f0, 0.0022);
s.fog = haze;

const cam = new T.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.15, 1600);
cam.position.set(16, 11, 24);

// ---- Analytic Open-World Heightfield ----
// Flat central Town Plaza (r < 24) blending smoothly into rolling emerald valley hills & distant peaks.
function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function H(x, z) {
  const r = Math.hypot(x, z);
  const plazaFlat = smoothstep(22, 52, r);
  const gentle =
    Math.sin(x * 0.032) * Math.cos(z * 0.028) * 3.4 +
    Math.sin((x + z) * 0.019) * 2.2 +
    Math.cos(x * 0.065 - z * 0.04) * 0.65;
  const ridge = smoothstep(78, 220, r);
  const peaks =
    ridge *
    (22 +
      Math.abs(Math.sin(Math.atan2(z, x) * 5 + 0.6)) * 28 +
      Math.abs(Math.cos(Math.atan2(z, x) * 9 - 1.1)) * 14);
  return (gentle + 0.5) * plazaFlat + peaks;
}

// Raised amphitheatre / fountain terrace steps check so characters ground cleanly
function floor(x, z) {
  const base = H(x, z);
  // Amphitheatre stage deck at (0, -20)
  if (Math.abs(x) < 9 && z > -26 && z < -15) {
    const t = Math.max(0, Math.min(1, (-15 - z) / 6));
    return base + Math.min(1.05, Math.floor(t * 4) * 0.26);
  }
  return base;
}

// ---- Lights & Sky Dome ----
const hemi = new T.HemisphereLight(0xd9f0ff, 0x567a46, 0.78);
s.add(hemi);

const sun = new T.DirectionalLight(0xfff1d6, 1.35);
sun.position.set(48, 72, 38);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 10;
sun.shadow.camera.far = 220;
sun.shadow.camera.left = -58;
sun.shadow.camera.right = 58;
sun.shadow.camera.top = 58;
sun.shadow.camera.bottom = -58;
sun.shadow.bias = -0.00035;
s.add(sun);

const rim = new T.DirectionalLight(0xa4d2ff, 0.35);
rim.position.set(-40, 26, -45);
s.add(rim);

// Gradient Sky Dome + Sun + Moon + Stars
const skyMat = new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  uniforms: {
    uTop: { value: new T.Color(0x286ec7) },
    uHorizon: { value: new T.Color(0xd2e9fb) },
    uSunDir: { value: new T.Vector3(0.48, 0.68, 0.38).normalize() },
    uNight: { value: 0.0 },
  },
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    varying vec3 vDir;
    uniform vec3 uTop, uHorizon, uSunDir;
    uniform float uNight;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    void main() {
      float h = clamp(vDir.y, 0.0, 1.0);
      vec3 col = mix(uHorizon, uTop, pow(h, 0.55));
      float sd = max(dot(normalize(vDir), uSunDir), 0.0);
      vec3 sunCol = mix(vec3(1.0, 0.92, 0.72), vec3(0.85, 0.9, 1.0), uNight);
      col += sunCol * (pow(sd, 12.0) * 0.22 + smoothstep(0.997, 0.9992, sd) * 1.4);
      if (uNight > 0.05 && vDir.y > 0.05) {
        vec2 sc = floor(vDir.xz / max(0.08, vDir.y) * 90.0);
        float st = step(0.992, hash(sc));
        col += vec3(0.9, 0.94, 1.0) * st * uNight * smoothstep(0.05, 0.35, vDir.y);
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const skyDome = new T.Mesh(new T.SphereGeometry(620, 32, 20), skyMat);
s.add(skyDome);

// Procedural puffy clouds
const clouds = new T.Group();
const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0.0 });
for (let i = 0; i < 20; i++) {
  const cg = new T.Group();
  const a = (i / 20) * Math.PI * 2 + (i % 3) * 0.25;
  const dist = 70 + (i % 4) * 38;
  cg.position.set(Math.cos(a) * dist, 42 + (i % 3) * 10, Math.sin(a) * dist);
  for (let p = 0; p < 4; p++) {
    const sph = new T.Mesh(new T.SphereGeometry(4 + (p % 2) * 2.5, 10, 8), cloudMat);
    sph.position.set((p - 1.5) * 4.2, p % 2 ? 1.4 : 0, (p % 2 - 0.5) * 2.2);
    sph.scale.set(1.3, 0.65, 1.0);
    cg.add(sph);
  }
  clouds.add(cg);
}
s.add(clouds);

// ---- Rolling Open-World Terrain Mesh with Rich Vertex Colors ----
const terrainGeo = new T.PlaneGeometry(460, 460, 128, 128);
terrainGeo.rotateX(-Math.PI / 2);
const posA = terrainGeo.attributes.position;
const colArr = new Float32Array(posA.count * 3);
const cLow = new T.Color(0x5f9d4a);
const cMid = new T.Color(0x4b8742);
const cHigh = new T.Color(0x6c7d78);
const cSnow = new T.Color(0xeaf2f7);
const cTmp = new T.Color();

for (let i = 0; i < posA.count; i++) {
  const x = posA.getX(i);
  const z = posA.getZ(i);
  const y = H(x, z);
  posA.setY(i, y);
  const patch = Math.sin(x * 0.11) * Math.cos(z * 0.09) * 0.08;
  if (y < 6) {
    cTmp.copy(cLow).lerp(cMid, smoothstep(0, 6, y) * 0.55 + 0.1 + patch);
  } else if (y < 24) {
    cTmp.copy(cMid).lerp(cHigh, smoothstep(8, 24, y));
  } else {
    cTmp.copy(cHigh).lerp(cSnow, smoothstep(26, 40, y));
  }
  colArr[i * 3] = cTmp.r;
  colArr[i * 3 + 1] = cTmp.g;
  colArr[i * 3 + 2] = cTmp.b;
}
terrainGeo.setAttribute("color", new T.BufferAttribute(colArr, 3));
terrainGeo.computeVertexNormals();

const terrain = new T.Mesh(
  terrainGeo,
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.0 }),
);
terrain.receiveShadow = true;
terrain.name = "OpenWorldTerrain";
s.add(terrain);

// ---- Central Town Plaza, Paved Ring Road & Amphitheatre ----
const mkStd = (c, r = 0.72, m = 0.06, extra = {}) =>
  new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });

// Circular plaza deck
const plaza = new T.Mesh(new T.CylinderGeometry(16, 16.6, 0.22, 48), mkStd(0xdad4c8, 0.85));
plaza.position.set(0, 0.06, 0);
plaza.receiveShadow = true;
s.add(plaza);

// Decorative inner mosaic ring
const ringDeco = new T.Mesh(new T.RingGeometry(7.2, 8.1, 48), mkStd(0x8e9d82, 0.82));
ringDeco.rotation.x = -Math.PI / 2;
ringDeco.position.y = 0.185;
ringDeco.receiveShadow = true;
s.add(ringDeco);

// Cross walkways
for (const rot of [0, Math.PI / 2]) {
  const path = new T.Mesh(new T.BoxGeometry(5.2, 0.14, 58), mkStd(0xd4b6a6, 0.88));
  path.position.set(0, 0.04, 0);
  path.rotation.y = rot;
  path.receiveShadow = true;
  s.add(path);
}

// Ring road around plaza with dashed lane markings
const roadRing = new T.Mesh(new T.RingGeometry(20.5, 26.8, 64), mkStd(0x3f454c, 0.88));
roadRing.rotation.x = -Math.PI / 2;
roadRing.position.y = 0.12;
roadRing.receiveShadow = true;
s.add(roadRing);

const dashMat = new T.MeshBasicMaterial({ color: 0xf4f4ec });
for (let i = 0; i < 36; i++) {
  const a = (i / 36) * Math.PI * 2;
  const dash = new T.Mesh(new T.PlaneGeometry(0.28, 2.2), dashMat);
  dash.rotation.x = -Math.PI / 2;
  dash.rotation.z = -a;
  dash.position.set(Math.sin(a) * 23.65, 0.145, Math.cos(a) * 23.65);
  s.add(dash);
}

// Centerpiece Fountain
const fountain = new T.Group();
const fBasin = new T.Mesh(new T.CylinderGeometry(3.4, 3.7, 0.65, 28), mkStd(0xe4e0d6, 0.72));
fBasin.position.y = 0.45;
fBasin.castShadow = true;
fBasin.receiveShadow = true;
const fWater = new T.Mesh(
  new T.CylinderGeometry(3.05, 3.05, 0.18, 28),
  new T.MeshStandardMaterial({ color: 0x3ba9d6, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.86 }),
);
fWater.position.y = 0.66;
const fSpire = new T.Mesh(new T.CylinderGeometry(0.32, 0.52, 2.1, 16), mkStd(0xf0ece2, 0.65));
fSpire.position.y = 1.45;
fSpire.castShadow = true;
const fTopBowl = new T.Mesh(new T.CylinderGeometry(1.15, 0.45, 0.42, 20), mkStd(0xf0ece2, 0.65));
fTopBowl.position.y = 1.9;
const fJet = new T.Mesh(
  new T.ConeGeometry(0.28, 1.1, 12),
  new T.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.72 }),
);
fJet.position.y = 2.65;
fountain.add(fBasin, fWater, fSpire, fTopBowl, fJet);
s.add(fountain);

// Stepped Amphitheatre Stage (north side of plaza)
const amphi = new T.Group();
amphi.position.set(0, 0, -20.5);
for (let i = 0; i < 4; i++) {
  const step = new T.Mesh(new T.BoxGeometry(18 - i * 1.4, 0.28, 11 - i * 1.8), mkStd(i % 2 ? 0xc8a99a : 0xdcc5b7, 0.82));
  step.position.set(0, 0.14 + i * 0.26, -i * 0.9);
  step.receiveShadow = true;
  step.castShadow = true;
  amphi.add(step);
}
// Colorful backdrop mural arch
const mural = new T.Mesh(
  new T.BoxGeometry(10.5, 3.2, 0.45),
  mkStd(0x1f2933, 0.6),
);
mural.position.set(0, 2.65, -4.6);
mural.castShadow = true;
const neonTrim = new T.Mesh(
  new T.BoxGeometry(10.7, 0.18, 0.52),
  new T.MeshBasicMaterial({ color: 0xc8ff45 }),
);
neonTrim.position.set(0, 4.3, -4.6);
const muralCanvas = document.createElement("canvas");
muralCanvas.width = 512;
muralCanvas.height = 160;
const mctx = muralCanvas.getContext("2d");
const grad = mctx.createLinearGradient(0, 0, 512, 0);
grad.addColorStop(0, "#101618");
grad.addColorStop(0.5, "#192622");
grad.addColorStop(1, "#101618");
mctx.fillStyle = grad;
mctx.fillRect(0, 0, 512, 160);
mctx.fillStyle = "#c8ff45";
mctx.font = "900 54px Arial";
mctx.textAlign = "center";
mctx.textBaseline = "middle";
mctx.fillText("REELIFY STUDIO", 256, 70);
mctx.fillStyle = "#e6eee9";
mctx.font = "700 22px Arial";
mctx.fillText("OPEN-WORLD 3D SANDBOX", 256, 118);
const muralTex = new T.CanvasTexture(muralCanvas);
muralTex.encoding = T.sRGBEncoding;
const muralFace = new T.Mesh(new T.PlaneGeometry(10.1, 2.9), new T.MeshBasicMaterial({ map: muralTex }));
muralFace.position.set(0, 2.65, -4.36);
amphi.add(mural, neonTrim, muralFace);
s.add(amphi);

// ---- Stylized Open-World Buildings (Warm windows glow at night!) ----
const winDayMat = new T.MeshStandardMaterial({ color: 0x3b6482, roughness: 0.18, metalness: 0.55 });
const winNightMat = new T.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 1.5, roughness: 0.25 });
const buildingWindows = [];
const lampBulbs = [];
const lampLights = [];

function addBuilding(x, z, w, h, d, wallColor, roofColor, rotY = 0) {
  const g = new T.Group();
  const gy = H(x, z);
  g.position.set(x, gy, z);
  g.rotation.y = rotY;
  const body = new T.Mesh(new T.BoxGeometry(w, h, d), mkStd(wallColor, 0.82));
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Accent band & modern pitched/overhang roof
  const band = new T.Mesh(new T.BoxGeometry(w + 0.3, 0.55, d + 0.3), mkStd(roofColor, 0.65));
  band.position.y = h + 0.22;
  band.castShadow = true;
  g.add(band);

  const roof = new T.Mesh(new T.ConeGeometry(Math.max(w, d) * 0.72, 2.8, 4), mkStd(roofColor, 0.6));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roof.position.y = h + 1.85;
  roof.castShadow = true;
  g.add(roof);

  // Window rows
  const floors = Math.max(1, Math.floor(h / 3.4));
  const cols = Math.max(2, Math.floor(w / 3.2));
  for (let fy = 0; fy < floors; fy++) {
    for (let cx = 0; cx < cols; cx++) {
      const wx = -w * 0.36 + (cols > 1 ? (cx / (cols - 1)) * w * 0.72 : 0);
      const wy = 2.0 + fy * 3.2;
      const winF = new T.Mesh(new T.BoxGeometry(1.4, 1.5, 0.14), winDayMat);
      winF.position.set(wx, wy, d / 2 + 0.04);
      const winB = winF.clone();
      winB.position.z = -d / 2 - 0.04;
      g.add(winF, winB);
      buildingWindows.push(winF, winB);
    }
  }
  s.add(g);
}

addBuilding(-34, -10, 14, 9.5, 10, 0xede6da, 0x3b6e65, 0.3);
addBuilding(34, -12, 16, 11, 10, 0xe8d9c8, 0xc25c39, -0.35);
addBuilding(-32, 22, 13, 8, 9, 0xdbe3e6, 0x385770, 1.1);
addBuilding(33, 20, 11, 6.5, 9, 0xf2e5d0, 0xb84a3e, -1.15);
addBuilding(0, -44, 20, 12, 11, 0xe6e8e4, 0x2f5a55, 0);
addBuilding(-48, -32, 12, 15, 12, 0xdcd7cf, 0x43515c, 0.4);
addBuilding(48, -36, 13, 10, 11, 0xefe2d0, 0x3b7a5a, -0.5);

// Modern Creator Café kiosk right beside the plaza
const cafe = new T.Group();
cafe.position.set(-14, 0, 11);
cafe.rotation.y = 0.6;
const cafeBox = new T.Mesh(new T.BoxGeometry(6.2, 3.2, 4.4), mkStd(0xf6f3ee, 0.72));
cafeBox.position.y = 1.6;
cafeBox.castShadow = true;
const cafeAwning = new T.Mesh(new T.BoxGeometry(6.8, 0.45, 5.4), mkStd(0xc8453c, 0.55));
cafeAwning.position.set(0, 3.35, 0.35);
cafeAwning.castShadow = true;
const cafeGlass = new T.Mesh(new T.BoxGeometry(4.8, 1.6, 0.14), winDayMat);
cafeGlass.position.set(0, 1.65, 2.22);
buildingWindows.push(cafeGlass);
cafe.add(cafeBox, cafeAwning, cafeGlass);
s.add(cafe);

// ---- Park Benches & Glowing Streetlamps ----
function addBench(x, z, rotY) {
  const g = new T.Group();
  g.position.set(x, H(x, z), z);
  g.rotation.y = rotY;
  const wood = mkStd(0x8a5a36, 0.78);
  const iron = mkStd(0x283034, 0.45, 0.7);
  const seat = new T.Mesh(new T.BoxGeometry(2.1, 0.1, 0.58), wood);
  seat.position.y = 0.48;
  seat.castShadow = true;
  const back = new T.Mesh(new T.BoxGeometry(2.1, 0.48, 0.08), wood);
  back.position.set(0, 0.78, -0.25);
  back.rotation.x = -0.15;
  const legL = new T.Mesh(new T.BoxGeometry(0.1, 0.48, 0.5), iron);
  legL.position.set(-0.85, 0.24, 0);
  const legR = legL.clone();
  legR.position.x = 0.85;
  g.add(seat, back, legL, legR);
  s.add(g);
}
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2 + 0.52;
  addBench(Math.sin(a) * 11.2, Math.cos(a) * 11.2, a + Math.PI);
}

const lampPoleMat = mkStd(0x232a2e, 0.42, 0.78);
const bulbDayMat = new T.MeshBasicMaterial({ color: 0xf4f6f0 });
const bulbNightMat = new T.MeshBasicMaterial({ color: 0xffe08a });
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.2;
  const lx = Math.sin(a) * 18.2;
  const lz = Math.cos(a) * 18.2;
  const lg = new T.Group();
  lg.position.set(lx, H(lx, lz), lz);
  const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.14, 4.4, 8), lampPoleMat);
  pole.position.y = 2.2;
  pole.castShadow = true;
  const bulb = new T.Mesh(new T.SphereGeometry(0.24, 10, 8), bulbDayMat);
  bulb.position.y = 4.55;
  lg.add(pole, bulb);
  lampBulbs.push(bulb);
  if (i % 2 === 0) {
    const pt = new T.PointLight(0xffcb74, 0, 22);
    pt.position.y = 4.3;
    lg.add(pt);
    lampLights.push(pt);
  }
  s.add(lg);
}

// ---- Stylized Pine & Broadleaf Trees (Scattered naturally outside roads & plaza) ----
const trunkMat = mkStd(0x63442d, 0.92);
const pineMats = [mkStd(0x2d6b3c, 0.78), mkStd(0x3a7d44, 0.78), mkStd(0x255732, 0.82)];
const leafMats = [mkStd(0x4ea33e, 0.75), mkStd(0x62b045, 0.75), mkStd(0x3f8f3b, 0.78)];

let seed = 42;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
for (let i = 0; i < 92; i++) {
  const ang = rand() * Math.PI * 2;
  const dist = 29 + rand() * 88;
  const x = Math.cos(ang) * dist;
  const z = Math.sin(ang) * dist;
  // Keep clear of main building pads
  if (Math.hypot(x + 34, z + 10) < 12 || Math.hypot(x - 34, z + 12) < 13 || Math.hypot(x, z + 44) < 14) continue;
  if (Math.hypot(x + 32, z - 22) < 11 || Math.hypot(x - 33, z - 20) < 10) continue;

  const tg = new T.Group();
  const sc = 0.85 + rand() * 0.95;
  tg.position.set(x, H(x, z), z);
  tg.scale.setScalar(sc);
  const isPine = rand() > 0.42;
  const trunk = new T.Mesh(new T.CylinderGeometry(0.22, 0.34, 2.8, 7), trunkMat);
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  tg.add(trunk);

  if (isPine) {
    const pm = pineMats[i % pineMats.length];
    for (let t = 0; t < 3; t++) {
      const cone = new T.Mesh(new T.ConeGeometry(2.1 - t * 0.45, 3.0 - t * 0.35, 8), pm);
      cone.position.y = 3.0 + t * 1.45;
      cone.castShadow = true;
      tg.add(cone);
    }
  } else {
    const lm = leafMats[i % leafMats.length];
    const crown = new T.Mesh(new T.IcosahedronGeometry(2.05, 1), lm);
    crown.position.y = 3.85;
    crown.scale.set(1.1, 0.92, 1.05);
    crown.castShadow = true;
    tg.add(crown);
  }
  s.add(tg);
}

// Vibrant accent shrubs around the plaza
const shrubCols = [0x4c9a3b, 0xd83f87, 0xf28d35, 0x3b8c52];
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const r = i % 3 === 0 ? 15.2 : 17.5;
  const x = Math.sin(a) * r;
  const z = Math.cos(a) * r;
  if (Math.abs(x) < 4 || Math.abs(z) < 4) continue;
  const bush = new T.Mesh(new T.SphereGeometry(0.72, 10, 8), mkStd(shrubCols[i % shrubCols.length], 0.8));
  bush.position.set(x, H(x, z) + 0.42, z);
  bush.scale.set(1.25, 0.82, 1.1);
  bush.castShadow = true;
  s.add(bush);
}

// ---- Day / Night Controller ----
let isNight = false;
const night = {
  isOn: () => isNight,
  set(on) {
    isNight = Boolean(on);
    skyMat.uniforms.uNight.value = isNight ? 1.0 : 0.0;
    if (isNight) {
      skyMat.uniforms.uTop.value.set(0x050b1c);
      skyMat.uniforms.uHorizon.value.set(0x16243d);
      sun.color.set(0x88a8ff);
      sun.intensity = 0.42;
      hemi.color.set(0x28406b);
      hemi.groundColor.set(0x0d141a);
      hemi.intensity = 0.45;
      haze.color.set(0x0d1729);
      haze.density = 0.0032;
      s.background.set(0x091122);
      gl.toneMappingExposure = 0.96;
      buildingWindows.forEach((w) => (w.material = winNightMat));
      lampBulbs.forEach((b) => (b.material = bulbNightMat));
      lampLights.forEach((l) => (l.intensity = 1.6));
    } else {
      skyMat.uniforms.uTop.value.set(0x286ec7);
      skyMat.uniforms.uHorizon.value.set(0xd2e9fb);
      sun.color.set(0xfff1d6);
      sun.intensity = 1.35;
      hemi.color.set(0xd9f0ff);
      hemi.groundColor.set(0x567a46);
      hemi.intensity = 0.78;
      haze.color.set(0xcbe2f0);
      haze.density = 0.0022;
      s.background.set(0x9bd0f5);
      gl.toneMappingExposure = 1.08;
      buildingWindows.forEach((w) => (w.material = winDayMat));
      lampBulbs.forEach((b) => (b.material = bulbDayMat));
      lampLights.forEach((l) => (l.intensity = 0));
    }
    const dayBtn = document.getElementById("day");
    if (dayBtn) dayBtn.textContent = isNight ? "Day" : "Night";
    dirty = true;
  },
};
window.night = night;

// ---- Interactive Orbit / Zoom / WASD Scout Camera ----
const view = {
  target: new T.Vector3(0, 1.5, 4),
  yaw: 0.48,
  pitch: 0.28,
  dist: 24,
};
let dirty = true;
const keys = new Set();

function applyOrbit() {
  if (document.body.classList.contains("reel-active")) return;
  const cx = view.target.x + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist;
  const cz = view.target.z + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist;
  const cy = Math.max(H(cx, cz) + 0.9, view.target.y + Math.sin(view.pitch) * view.dist);
  cam.position.set(cx, cy, cz);
  cam.lookAt(view.target);
}

let isDragging = false;
let prevX = 0;
let prevY = 0;
gl.domElement.addEventListener("pointerdown", (e) => {
  if (document.body.classList.contains("reel-active") || document.body.classList.contains("drop-aiming")) return;
  isDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
});
addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  prevX = e.clientX;
  prevY = e.clientY;
  view.yaw -= dx * 0.006;
  view.pitch = Math.max(0.06, Math.min(1.25, view.pitch + dy * 0.005));
  applyOrbit();
});
addEventListener("pointerup", () => { isDragging = false; });
gl.domElement.addEventListener("wheel", (e) => {
  if (document.body.classList.contains("reel-active")) return;
  view.dist = Math.max(5, Math.min(110, view.dist + e.deltaY * 0.03));
  applyOrbit();
}, { passive: true });
addEventListener("keydown", (e) => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || "")) return;
  keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));

// ---- Lightweight Scout Avatar for Drop Mode ----
let droppedPose = { x: 0, z: 7.5, yaw: 0 };
const scoutPin = new T.Group();
const pinMat = mkStd(0xc8ff45, 0.35, 0.2, { emissive: 0x456600, emissiveIntensity: 0.6 });
const pinBase = new T.Mesh(new T.RingGeometry(0.45, 0.72, 24), pinMat);
pinBase.rotation.x = -Math.PI / 2;
pinBase.position.y = 0.06;
const pinBody = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 1.35, 12), mkStd(0x2d6be4, 0.6));
pinBody.position.y = 0.75;
pinBody.castShadow = true;
const pinHead = new T.Mesh(new T.SphereGeometry(0.28, 12, 10), mkStd(0xe8b892, 0.68));
pinHead.position.y = 1.65;
pinHead.castShadow = true;
scoutPin.add(pinBase, pinBody, pinHead);
scoutPin.position.set(0, floor(0, 7.5), 7.5);
s.add(scoutPin);

const game = {
  on: false,
  dropAt(x, z, yaw = 0) {
    droppedPose = { x, z, yaw };
    const gy = floor(x, z);
    scoutPin.position.set(x, gy, z);
    scoutPin.visible = !document.body.classList.contains("reel-active");
    view.target.set(x, gy + 1.4, z);
    applyOrbit();
    window.studioToast?.(`Dropped at (${x.toFixed(1)}, ${z.toFixed(1)}) — ready to shoot!`, 1800);
  },
  getPlayerPose() {
    return { x: droppedPose.x, y: floor(droppedPose.x, droppedPose.z), z: droppedPose.z, yaw: droppedPose.yaw };
  },
};
window.game = game;

// Wire Day/Night button if present
document.getElementById("day")?.addEventListener("click", () => night.set(!isNight));

// Expose scene helpers for drop.js, director.js, fx-studio.js & comedy-reel.js
window.s = s;
window.cam = cam;
window.gl = gl;
window.H = H;
window.floor = floor;
window.sun = sun;
window.groundMeshes = [terrain, plaza, roadRing, amphi];

// Resize & Render Loop
addEventListener("resize", () => {
  cam.aspect = window.innerWidth / window.innerHeight;
  cam.updateProjectionMatrix();
  gl.setSize(window.innerWidth, window.innerHeight);
});

const clock = new T.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;

  // Drift clouds gently & animate fountain water
  clouds.rotation.y = t * 0.008;
  fJet.scale.set(1, 0.9 + Math.sin(t * 7.5) * 0.14, 1);

  if (!document.body.classList.contains("reel-active")) {
    scoutPin.visible = true;
    // WASD scout camera movement
    const spd = (keys.has("ShiftLeft") ? 36 : 16) * dt;
    const fx = -Math.sin(view.yaw);
    const fz = -Math.cos(view.yaw);
    const rx = Math.cos(view.yaw);
    const rz = -Math.sin(view.yaw);
    if (keys.has("KeyW")) { view.target.x += fx * spd; view.target.z += fz * spd; }
    if (keys.has("KeyS")) { view.target.x -= fx * spd; view.target.z -= fz * spd; }
    if (keys.has("KeyA")) { view.target.x -= rx * spd; view.target.z -= rz * spd; }
    if (keys.has("KeyD")) { view.target.x += rx * spd; view.target.z += rz * spd; }
    applyOrbit();
  } else {
    scoutPin.visible = false;
  }

  gl.render(s, cam);
}
applyOrbit();
frame();
