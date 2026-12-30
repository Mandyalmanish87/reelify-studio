// REELIFY STUDIO — Open-World 9:16 Vertical 3D Reel Engine (Three.js r128)
// Clean standalone demo using the procedural Open-World Sandbox (zero external assets).
(() => {
  if (typeof T === "undefined" || typeof s === "undefined" || typeof cam === "undefined") return;

  const lblEl = document.getElementById("labels");
  if (lblEl) lblEl.hidden = true;
  if (typeof visible !== "undefined") visible = false;

  let TOTAL = 30.0;

  // Clean, original 6-scene Open-World demo reel (fully editable in Studio)
  const SCENES = [
    {
      id: 1,
      name: "Central Plaza",
      start: 0.0,
      end: 5.0,
      pos: [0.0, 7.5],
      face: 0.0,
      mood: "reporter",
      line: "Welcome to <mark>Reelify Studio</mark>, your browser-based 3D reel maker!",
      sfx: "doc",
      move: "maggi_push",
    },
    {
      id: 2,
      name: "Fountain Terrace",
      start: 5.0,
      end: 10.0,
      pos: [0.0, -5.8],
      face: 0.25,
      mood: "sky",
      line: "Drop your character anywhere and choose from <mark>150 camera moves</mark>.",
      sfx: "comedy",
      move: "orbit180",
    },
    {
      id: 3,
      name: "Café Corner",
      start: 10.0,
      end: 15.0,
      pos: [-9.2, 8.8],
      face: 0.65,
      mood: "maggi",
      line: "Grab a coffee, write your script, and trigger <mark>dynamic props</mark> on cue.",
      sfx: "science",
      move: "maggi_push",
    },
    {
      id: 4,
      name: "Overlook Road",
      start: 15.0,
      end: 20.0,
      pos: [21.2, 4.5],
      face: -0.9,
      mood: "confused",
      line: "Even when life drops a <mark>banana peel</mark>, your animations stay smooth.",
      sfx: "impact",
      move: "zoom_out",
    },
    {
      id: 5,
      name: "Amphitheatre Stage",
      start: 20.0,
      end: 25.0,
      pos: [0.0, -19.2],
      face: 0.0,
      mood: "motivational",
      line: "Style <mark>28 animated captions</mark> and switch seamlessly between day and night.",
      sfx: "orch",
      move: "track_back",
    },
    {
      id: 6,
      name: "Plaza Finale",
      start: 25.0,
      end: 30.0,
      pos: [0.0, 9.2],
      face: 0.0,
      mood: "reporter",
      line: "Export crisp vertical video up to <mark>4K 9:16</mark> — right from your browser!",
      sfx: "doc",
      move: "maggi_push",
    },
  ];

  // ---- Original Procedural 3D Creator Avatar (Zero personal textures / models) ----
  const hero = new T.Group();
  hero.name = "reelify_creator_avatar";
  hero.visible = false;
  s.add(hero);

  const mkM = (c, r = 0.72, m = 0.0) =>
    new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

  function mkBoyBox(w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Procedural stylized face canvas texture
  const faceCv = document.createElement("canvas");
  faceCv.width = 128;
  faceCv.height = 128;
  const fctx = faceCv.getContext("2d");
  fctx.fillStyle = "#f2c6a0";
  fctx.fillRect(0, 0, 128, 128);
  // Subtle warm cheeks
  fctx.fillStyle = "rgba(235, 130, 110, 0.35)";
  fctx.beginPath(); fctx.arc(28, 78, 12, 0, Math.PI * 2); fctx.fill();
  fctx.beginPath(); fctx.arc(100, 78, 12, 0, Math.PI * 2); fctx.fill();
  // Crisp cartoon eyes
  fctx.fillStyle = "#16181c";
  fctx.beginPath(); fctx.ellipse(42, 54, 7, 10, 0, 0, Math.PI * 2); fctx.fill();
  fctx.beginPath(); fctx.ellipse(86, 54, 7, 10, 0, 0, Math.PI * 2); fctx.fill();
  fctx.fillStyle = "#ffffff";
  fctx.beginPath(); fctx.arc(44, 50, 2.8, 0, Math.PI * 2); fctx.fill();
  fctx.beginPath(); fctx.arc(88, 50, 2.8, 0, Math.PI * 2); fctx.fill();
  const faceTex = new T.CanvasTexture(faceCv);
  faceTex.encoding = T.sRGBEncoding;

  const mSuit = mkM(0x1f2b3a, 0.82);     // Slate hoodie jacket
  const mPants = mkM(0x283546, 0.88);    // Indigo denim jeans
  const mShoe = mkM(0xf2f4ee, 0.6);      // Clean white sneakers
  const mAccent = mkM(0xc8ff45, 0.48);   // Reelify electric-lime stripe
  const skinMat = mkM(0xf2c6a0, 0.72);
  const mHair = mkM(0x241d18, 0.85);
  const mFaceSide = new T.MeshStandardMaterial({ map: faceTex, roughness: 0.66 });
  const mFaceArr = [skinMat, skinMat, mHair, skinMat, mFaceSide, mHair];
  const mSilver = mkM(0xe0e5eb, 0.22, 0.9);
  const mGold = mkM(0xf2c94c, 0.55);
  const mRed = mkM(0xe05246, 0.68);
  const mGreen = mkM(0x3ba56c, 0.68);

  const body = new T.Group();
  body.name = "boy_body";
  hero.add(body);

  // Articulated legs & sneakers (standing cleanly on y = 0)
  const makeLeg = (sx) => {
    const g = new T.Group();
    g.name = sx < 0 ? "boy_leg_L" : "boy_leg_R";
    g.position.set(sx * 0.13, 0.78, 0);
    g.add(mkBoyBox(0.21, 0.39, 0.22, mPants, 0, -0.195, 0));
    g.add(mkBoyBox(0.20, 0.34, 0.20, mPants, 0, -0.55, 0));
    g.add(mkBoyBox(0.22, 0.10, 0.28, mShoe, 0, -0.73, 0.04));
    body.add(g);
    return g;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // Torso (modern hoodie + lime accent lanyard + scarf/collar)
  const torso = new T.Group();
  torso.name = "boy_torso";
  torso.position.set(0, 0.95, 0);
  body.add(torso);

  torso.add(mkBoyBox(0.50, 0.64, 0.26, mSuit, 0, 0.17, 0));
  torso.add(mkBoyBox(0.19, 0.14, 0.17, skinMat, 0, 0.51, 0.01));
  torso.add(mkBoyBox(0.46, 0.06, 0.28, mAccent, 0, -0.12, 0)); // Hoodie hem trim
  torso.add(mkBoyBox(0.08, 0.24, 0.03, mAccent, 0, 0.22, 0.14)); // Zip stripe

  // Hoodie drawstring collar (replaces stole ref cleanly so animations stay compatible)
  const stole = new T.Group();
  stole.name = "boy_stole";
  stole.add(mkBoyBox(0.025, 0.22, 0.025, mSilver, -0.08, 0.33, 0.145));
  stole.add(mkBoyBox(0.025, 0.22, 0.025, mSilver, 0.08, 0.33, 0.145));
  torso.add(stole);

  // Head + modern stylized hair & headphones
  const headGrp = new T.Group();
  headGrp.name = "boy_head";
  headGrp.position.set(0, 0.56, 0);
  headGrp.add(mkBoyBox(0.41, 0.41, 0.39, mFaceArr, 0, 0.21, 0));
  headGrp.add(mkBoyBox(0.05, 0.11, 0.08, skinMat, -0.22, 0.19, -0.02));
  headGrp.add(mkBoyBox(0.05, 0.11, 0.08, skinMat, 0.22, 0.19, -0.02));
  // Hair cap
  headGrp.add(mkBoyBox(0.45, 0.15, 0.43, mHair, 0, 0.44, -0.01));
  headGrp.add(mkBoyBox(0.44, 0.07, 0.18, mHair, 0, 0.39, 0.14));
  // Studio headphones around ears
  headGrp.add(mkBoyBox(0.49, 0.04, 0.07, mSilver, 0, 0.525, 0));
  headGrp.add(mkBoyBox(0.06, 0.14, 0.12, mAccent, -0.25, 0.24, 0));
  headGrp.add(mkBoyBox(0.06, 0.14, 0.12, mAccent, 0.25, 0.24, 0));
  torso.add(headGrp);

  const browL = mkBoyBox(0.085, 0.022, 0.022, mHair, -0.085, 0.298, 0.201);
  const browR = mkBoyBox(0.085, 0.022, 0.022, mHair, 0.085, 0.298, 0.201);
  headGrp.add(browL, browR);

  const mouth = mkBoyBox(0.11, 0.042, 0.024, mkM(0x7a2b2b, 0.65), 0, 0.092, 0.201);
  mouth.name = "boy_singing_mouth";
  headGrp.add(mouth);

  const heroFill = new T.PointLight(0xfff5e4, 0.72, 9);
  heroFill.position.set(0, 2.2, 2.8);
  hero.add(heroFill);

  const makeArm = (sx) => {
    const sh = new T.Group();
    sh.name = sx < 0 ? "boy_arm_L" : "boy_arm_R";
    sh.position.set(sx * 0.34, 0.42, 0);
    sh.add(mkBoyBox(0.18, 0.56, 0.20, mSuit, 0, -0.26, 0));
    sh.add(mkBoyBox(0.14, 0.12, 0.14, skinMat, 0, -0.58, 0.02));
    torso.add(sh);
    return sh;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  hero.scale.setScalar(0.95);

  // ---- Real THREE.AnimationMixer + Keyframe AnimationClip Library (CloudAI-X threejs-animation skill) ----
  const nk = (prop, times, vals) => new T.NumberKeyframeTrack(prop, times, vals);
  const ANIM_CLIPS = {
    idle_breathe: new T.AnimationClip("idle_breathe", 2.4, [
      nk("boy_body.position[y]", [0, 1.2, 2.4], [0, 0.035, 0]),
      nk("boy_torso.rotation[x]", [0, 1.2, 2.4], [0, 0.03, 0]),
      nk("boy_arm_L.rotation[z]", [0, 1.2, 2.4], [-0.04, -0.1, -0.04]),
      nk("boy_arm_R.rotation[z]", [0, 1.2, 2.4], [0.04, 0.1, 0.04]),
      nk("boy_head.rotation[y]", [0, 0.8, 1.6, 2.4], [0, 0.09, -0.09, 0]),
      nk("boy_stole.rotation[x]", [0, 1.2, 2.4], [0.02, 0.08, 0.02]),
    ]),
    walk_cycle: new T.AnimationClip("walk_cycle", 0.9, [
      nk("boy_body.position[y]", [0, 0.225, 0.45, 0.675, 0.9], [0, 0.06, 0, 0.06, 0]),
      nk("boy_leg_L.rotation[x]", [0, 0.225, 0.45, 0.675, 0.9], [0, 0.56, 0, -0.56, 0]),
      nk("boy_leg_R.rotation[x]", [0, 0.225, 0.45, 0.675, 0.9], [0, -0.56, 0, 0.56, 0]),
      nk("boy_arm_L.rotation[x]", [0, 0.225, 0.45, 0.675, 0.9], [0, -0.48, 0, 0.48, 0]),
      nk("boy_arm_R.rotation[x]", [0, 0.225, 0.45, 0.675, 0.9], [0, 0.48, 0, -0.48, 0]),
      nk("boy_torso.rotation[y]", [0, 0.225, 0.45, 0.675, 0.9], [0, 0.08, 0, -0.08, 0]),
      nk("boy_stole.rotation[x]", [0, 0.45, 0.9], [0.06, 0.14, 0.06]),
    ]),
    talk_gesture: new T.AnimationClip("talk_gesture", 2.8, [
      nk("boy_body.position[y]", [0, 1.4, 2.8], [0, 0.018, 0]),
      nk("boy_arm_R.rotation[x]", [0, 0.7, 1.4, 2.1, 2.8], [-0.45, -0.78, -0.58, -0.82, -0.45]),
      nk("boy_arm_R.rotation[z]", [0, 0.7, 1.4, 2.1, 2.8], [0.08, 0.18, 0.06, 0.16, 0.08]),
      nk("boy_arm_L.rotation[x]", [0, 0.9, 1.9, 2.8], [-0.28, -0.56, -0.34, -0.28]),
      nk("boy_arm_L.rotation[z]", [0, 0.9, 1.9, 2.8], [-0.08, -0.16, -0.07, -0.08]),
      nk("boy_head.rotation[x]", [0, 0.7, 1.4, 2.1, 2.8], [0, 0.05, -0.03, 0.04, 0]),
      nk("boy_torso.rotation[z]", [0, 1.4, 2.8], [-0.015, 0.015, -0.015]),
    ]),
    wave_hello: new T.AnimationClip("wave_hello", 1.2, [
      nk("boy_arm_R.rotation[x]", [0, 0.6, 1.2], [-0.15, -0.15, -0.15]),
      nk("boy_arm_R.rotation[z]", [0, 0.3, 0.6, 0.9, 1.2], [2.45, 2.85, 2.3, 2.85, 2.45]),
      nk("boy_arm_L.rotation[z]", [0, 0.6, 1.2], [-0.15, -0.22, -0.15]),
      nk("boy_torso.rotation[z]", [0, 0.6, 1.2], [0.05, -0.03, 0.05]),
      nk("boy_head.rotation[z]", [0, 0.6, 1.2], [-0.08, 0.06, -0.08]),
    ]),
    hype_dance: new T.AnimationClip("hype_dance", 1.0, [
      nk("boy_body.position[y]", [0, 0.25, 0.5, 0.75, 1.0], [0, 0.14, 0, 0.14, 0]),
      nk("boy_torso.rotation[z]", [0, 0.25, 0.5, 0.75, 1.0], [-0.12, 0.12, -0.12, 0.12, -0.12]),
      nk("boy_torso.rotation[y]", [0, 0.25, 0.5, 0.75, 1.0], [-0.18, 0.18, -0.18, 0.18, -0.18]),
      nk("boy_arm_L.rotation[x]", [0, 0.25, 0.5, 0.75, 1.0], [-1.35, -0.5, -1.35, -0.5, -1.35]),
      nk("boy_arm_R.rotation[x]", [0, 0.25, 0.5, 0.75, 1.0], [-0.5, -1.35, -0.5, -1.35, -0.5]),
      nk("boy_arm_L.rotation[z]", [0, 0.5, 1.0], [-0.4, -0.65, -0.4]),
      nk("boy_arm_R.rotation[z]", [0, 0.5, 1.0], [0.4, 0.65, 0.4]),
      nk("boy_leg_L.rotation[x]", [0, 0.25, 0.5, 0.75, 1.0], [0.22, -0.22, 0.22, -0.22, 0.22]),
      nk("boy_leg_R.rotation[x]", [0, 0.25, 0.5, 0.75, 1.0], [-0.22, 0.22, -0.22, 0.22, -0.22]),
      nk("boy_head.rotation[z]", [0, 0.25, 0.5, 0.75, 1.0], [0.1, -0.1, 0.1, -0.1, 0.1]),
    ]),
    shrug_confused: new T.AnimationClip("shrug_confused", 1.8, [
      nk("boy_arm_L.rotation[x]", [0, 0.5, 1.3, 1.8], [-0.4, -0.7, -0.7, -0.4]),
      nk("boy_arm_L.rotation[z]", [0, 0.5, 1.3, 1.8], [-0.45, -1.1, -1.1, -0.45]),
      nk("boy_arm_R.rotation[x]", [0, 0.5, 1.3, 1.8], [-0.4, -0.7, -0.7, -0.4]),
      nk("boy_arm_R.rotation[z]", [0, 0.5, 1.3, 1.8], [0.45, 1.1, 1.1, 0.45]),
      nk("boy_head.rotation[z]", [0, 0.5, 1.3, 1.8], [0, 0.22, -0.18, 0]),
      nk("boy_body.position[y]", [0, 0.5, 1.3, 1.8], [0, 0.05, 0.05, 0]),
    ]),
    point_punch: new T.AnimationClip("point_punch", 1.4, [
      nk("boy_arm_R.rotation[x]", [0, 0.25, 0.9, 1.4], [-0.3, -1.58, -1.52, -0.3]),
      nk("boy_arm_R.rotation[z]", [0, 0.25, 0.9, 1.4], [0.1, -0.04, -0.04, 0.1]),
      nk("boy_arm_L.rotation[z]", [0, 0.25, 0.9, 1.4], [-0.15, -0.42, -0.42, -0.15]),
      nk("boy_torso.rotation[x]", [0, 0.25, 0.9, 1.4], [0, 0.14, 0.1, 0]),
      nk("boy_body.position[y]", [0, 0.25, 0.9, 1.4], [0, -0.03, -0.01, 0]),
    ]),
    namaste_bow: new T.AnimationClip("namaste_bow", 2.0, [
      nk("boy_arm_L.rotation[x]", [0, 0.5, 1.4, 2.0], [0, -1.18, -1.18, 0]),
      nk("boy_arm_L.rotation[z]", [0, 0.5, 1.4, 2.0], [0, 0.42, 0.42, 0]),
      nk("boy_arm_R.rotation[x]", [0, 0.5, 1.4, 2.0], [0, -1.18, -1.18, 0]),
      nk("boy_arm_R.rotation[z]", [0, 0.5, 1.4, 2.0], [0, -0.42, -0.42, 0]),
      nk("boy_torso.rotation[x]", [0, 0.7, 1.4, 2.0], [0, 0.22, 0.22, 0]),
      nk("boy_head.rotation[x]", [0, 0.7, 1.4, 2.0], [0, 0.18, 0.18, 0]),
    ]),
  };

  const heroMixer = new T.AnimationMixer(hero);
  const heroActions = new Map();
  for (const [k, clip] of Object.entries(ANIM_CLIPS)) {
    clip.optimize();
    heroActions.set(k, heroMixer.clipAction(clip));
  }
  let activeActionKey = "";
  function sampleHeroAction(key, elapsed) {
    const action = heroActions.get(key);
    if (!action) return false;
    if (activeActionKey !== key) {
      for (const act of heroActions.values()) act.stop();
      action.reset().setEffectiveWeight(1).play();
      activeActionKey = key;
    }
    heroMixer.setTime(Math.max(0, elapsed));
    return true;
  }
  window.heroAnimator = {
    actions: Object.keys(ANIM_CLIPS),
    sample: sampleHeroAction,
    mixer: heroMixer,
  };

  // Prop 1: Maggi Cup (Scene 05)
  const maggiCup = new T.Group();
  const cupBody = new T.Mesh(
    new T.CylinderGeometry(0.075, 0.055, 0.14, 12),
    mkM(0xf5c828, 0.45),
  );
  const cupBand = new T.Mesh(
    new T.CylinderGeometry(0.077, 0.068, 0.045, 12),
    mkM(0xd42c20, 0.5),
  );
  cupBand.position.y = 0.015;
  maggiCup.add(cupBody, cupBand);
  maggiCup.position.set(0, -0.56, 0.08);
  maggiCup.visible = false;
  armR.add(maggiCup);

  // Prop 2: Smartphone with 1% Battery Screen (Scene 08)
  const phoneCanvas = document.createElement("canvas");
  phoneCanvas.width = 64;
  phoneCanvas.height = 128;
  const pCtx = phoneCanvas.getContext("2d");
  pCtx.fillStyle = "#08080a";
  pCtx.fillRect(0, 0, 64, 128);
  pCtx.strokeStyle = "#ff2e2e";
  pCtx.lineWidth = 4;
  pCtx.strokeRect(14, 38, 36, 54);
  pCtx.fillStyle = "#ff2e2e";
  pCtx.fillRect(24, 31, 16, 7);
  pCtx.fillRect(18, 80, 28, 8);
  pCtx.fillStyle = "#ffffff";
  pCtx.font = "bold 20px Arial";
  pCtx.textAlign = "center";
  pCtx.fillText("1%", 32, 70);
  const phoneScreenTex = new T.CanvasTexture(phoneCanvas);

  const phoneProp = new T.Group();
  const phoneBody = new T.Mesh(new T.BoxGeometry(0.105, 0.2, 0.016), mkM(0x16181c, 0.3));
  const phoneScreen = new T.Mesh(
    new T.PlaneGeometry(0.092, 0.176),
    new T.MeshBasicMaterial({ map: phoneScreenTex, side: T.DoubleSide }),
  );
  phoneScreen.position.z = 0.009;
  phoneProp.add(phoneBody, phoneScreen);
  phoneProp.position.set(0, -0.56, 0.11);
  phoneProp.rotation.set(1.05, 0.0, 0.0); // Faces outward toward camera when arm is raised
  phoneProp.visible = false;
  armR.add(phoneProp);

  // Park Bench Prop for Scene 04
  const reelBench = new T.Group();
  const rbSeat = new T.Mesh(new T.BoxGeometry(1.8, 0.09, 0.52), mkM(0x8a5b35, 0.78));
  rbSeat.position.y = 0.44;
  const rbBack = new T.Mesh(new T.BoxGeometry(1.8, 0.42, 0.08), mkM(0x8a5b35, 0.78));
  rbBack.position.set(0, 0.72, -0.22);
  reelBench.add(rbSeat, rbBack);
  reelBench.visible = false;
  s.add(reelBench);

  // Camera Operator entering frame in Scene 11
  const camOp = new T.Group();
  camOp.visible = false;

  // ---- Scene 02 Comedic Prop: FULL Voxel T-Rex Dinosaur (with Studio Topi!) ----
  const dinoKnee = new T.Group();
  dinoKnee.name = "HeroFullDino";
  dinoKnee.visible = false;
  hero.add(dinoKnee);
  // Heroic 3/4 view so head, roaring jaw, tiny arms, body, legs, knees & tail all read clearly!
  dinoKnee.rotation.y = 0.62;
  dinoKnee.position.y = 0.0;

  const dGreen = mkM(0x2e7d32, 0.76);
  const dGreenDark = mkM(0x1e5622, 0.8);
  const dBelly = mkM(0x9ac662, 0.72);
  const dClaw = mkM(0xf4efe0, 0.42);
  const dSpike = mkM(0xf2a93b, 0.55);
  const dMouth = mkM(0x6e1f22, 0.72);
  const dEyeW = mkM(0xffea75, 0.25);
  const dPupil = mkM(0x121212, 0.2);

  // Two muscular articulated dinosaur legs with prominent knees & 3-toed clawed feet on y = 0
  const makeDinoLeg = (sx) => {
    const leg = new T.Group();
    leg.position.set(sx * 0.42, 0.0, -0.05);
    // 3-toed foot planted cleanly at y = 0
    leg.add(mkBoyBox(0.36, 0.14, 0.52, dGreenDark, 0, 0.07, 0.08));
    for (const tx of [-0.13, 0, 0.13]) {
      leg.add(mkBoyBox(0.11, 0.1, 0.2, dGreen, tx, 0.05, 0.36));
      leg.add(mkBoyBox(0.07, 0.07, 0.12, dClaw, tx, 0.035, 0.49, 0.15, 0, 0));
    }
    // Lower shin
    leg.add(mkBoyBox(0.28, 0.52, 0.3, dGreen, 0, 0.34, 0.02, 0.16, 0, 0));
    // Prominent bulging dinosaur kneecap (ghutna!)
    leg.add(mkBoyBox(0.34, 0.24, 0.24, dGreen, 0, 0.62, 0.14));
    leg.add(mkBoyBox(0.22, 0.18, 0.08, dBelly, 0, 0.62, 0.27));
    // Chunky muscular upper thigh
    leg.add(mkBoyBox(0.38, 0.58, 0.46, dGreenDark, 0, 0.86, -0.06, -0.32, 0, 0));
    dinoKnee.add(leg);
    return leg;
  };
  const dLegL = makeDinoLeg(-1);
  const dLegR = makeDinoLeg(1);

  // Body / Torso pivot
  const dJoint = new T.Group();
  dJoint.position.set(0, 1.08, 0.05);
  dinoKnee.add(dJoint);

  // Chunky tilted T-Rex torso + olive-cream belly armor
  const dBody = new T.Group();
  dBody.rotation.x = 0.28;
  dJoint.add(dBody);
  dBody.add(mkBoyBox(0.76, 0.72, 1.18, dGreen, 0, 0.16, 0.0));
  dBody.add(mkBoyBox(0.56, 0.18, 0.96, dBelly, 0, -0.18, 0.08));
  dBody.add(mkBoyBox(0.58, 0.52, 0.16, dBelly, 0, 0.14, 0.58)); // chest plate

  // Dorsal spikes running down the back
  for (const [sz, sy, sc] of [[-0.45, 0.58, 0.95], [-0.15, 0.6, 1.1], [0.15, 0.58, 1.0], [0.42, 0.54, 0.85]]) {
    dBody.add(mkBoyBox(0.14, 0.22 * sc, 0.16, dSpike, 0, sy, sz, -0.25, 0, 0));
  }

  // Tiny hilarious stubby T-Rex arms with 2 tiny white claws each!
  const makeDinoArm = (sx) => {
    const a = new T.Group();
    a.position.set(sx * 0.42, 0.18, 0.48);
    a.rotation.x = -0.35;
    a.add(mkBoyBox(0.13, 0.13, 0.34, dGreenDark, 0, 0, 0.14));
    a.add(mkBoyBox(0.06, 0.07, 0.12, dClaw, -0.04, -0.03, 0.33));
    a.add(mkBoyBox(0.06, 0.07, 0.12, dClaw, 0.04, -0.03, 0.33));
    dBody.add(a);
    return a;
  };
  const dArmL = makeDinoArm(-1);
  const dArmR = makeDinoArm(1);

  // Articulated tapering segmented tail with spikes!
  const dTail = new T.Group();
  dTail.position.set(0, 0.18, -0.58);
  dBody.add(dTail);
  dTail.add(mkBoyBox(0.56, 0.5, 0.62, dGreen, 0, 0.0, -0.26));
  dTail.add(mkBoyBox(0.12, 0.18, 0.14, dSpike, 0, 0.32, -0.22));
  const dTailTip = new T.Group();
  dTailTip.position.set(0, 0.0, -0.54);
  dTail.add(dTailTip);
  dTailTip.add(mkBoyBox(0.38, 0.34, 0.56, dGreenDark, 0, 0.02, -0.26));
  dTailTip.add(mkBoyBox(0.1, 0.14, 0.12, dSpike, 0, 0.24, -0.24));
  dTailTip.add(mkBoyBox(0.22, 0.2, 0.48, dGreen, 0, 0.03, -0.7));
  dTailTip.add(mkBoyBox(0.08, 0.11, 0.1, dSpike, 0, 0.18, -0.68));

  // Thick neck + Massive Iconic Voxel T-Rex Head
  const dHeadGrp = new T.Group();
  dHeadGrp.position.set(0, 0.5, 0.46);
  dJoint.add(dHeadGrp);
  // Neck column
  dHeadGrp.add(mkBoyBox(0.52, 0.56, 0.52, dGreen, 0, 0.16, 0.06, 0.18, 0, 0));
  dHeadGrp.add(mkBoyBox(0.36, 0.48, 0.1, dBelly, 0, 0.14, 0.32, 0.18, 0, 0));

  // Upper skull & snout
  const dSkull = new T.Group();
  dSkull.position.set(0, 0.56, 0.14);
  dHeadGrp.add(dSkull);
  dSkull.add(mkBoyBox(0.68, 0.48, 0.72, dGreen, 0, 0.16, 0.12)); // cranium
  dSkull.add(mkBoyBox(0.56, 0.34, 0.56, dGreen, 0, 0.08, 0.62)); // snout
  // Nostrils
  dSkull.add(mkBoyBox(0.07, 0.07, 0.06, dGreenDark, -0.14, 0.19, 0.88));
  dSkull.add(mkBoyBox(0.07, 0.07, 0.06, dGreenDark, 0.14, 0.19, 0.88));
  // Bright fierce eyes + brow ridges
  for (const sx of [-1, 1]) {
    dSkull.add(mkBoyBox(0.06, 0.13, 0.15, dEyeW, sx * 0.34, 0.24, 0.28));
    dSkull.add(mkBoyBox(0.07, 0.08, 0.06, dPupil, sx * 0.35, 0.23, 0.32));
    dSkull.add(mkBoyBox(0.12, 0.07, 0.22, dGreenDark, sx * 0.31, 0.36, 0.28, 0, 0, sx * -0.18));
  }
  // Upper white teeth
  for (const tx of [-0.21, -0.07, 0.07, 0.21]) {
    dSkull.add(mkBoyBox(0.08, 0.1, 0.07, dClaw, tx, -0.11, 0.84));
  }
  for (const tz of [0.46, 0.66]) {
    dSkull.add(mkBoyBox(0.07, 0.09, 0.08, dClaw, -0.24, -0.1, tz));
    dSkull.add(mkBoyBox(0.07, 0.09, 0.08, dClaw, 0.24, -0.1, tz));
  }
  // Dark mouth roof
  dSkull.add(mkBoyBox(0.46, 0.05, 0.68, dMouth, 0, -0.08, 0.5));

  // Articulated lower roaring jaw
  const dJaw = new T.Group();
  dJaw.position.set(0, -0.08, 0.12);
  dSkull.add(dJaw);
  dJaw.add(mkBoyBox(0.54, 0.18, 0.72, dGreenDark, 0, -0.08, 0.38));
  dJaw.add(mkBoyBox(0.44, 0.06, 0.62, dMouth, 0, 0.02, 0.38));
  // Lower teeth
  for (const tx of [-0.18, 0, 0.18]) {
    dJaw.add(mkBoyBox(0.07, 0.09, 0.06, dClaw, tx, 0.07, 0.68));
  }

  // Exact Studio Topi cap perched proudly on top of the T-Rex skull!
  const dinoCap = new T.Group();
  dinoCap.position.set(0, 0.41, 0.08);
  dinoCap.rotation.set(-0.08, -0.18, 0.1);
  dinoCap.add(mkBoyBox(0.56, 0.22, 0.52, mAccent, 0, 0.11, 0));
  dinoCap.add(mkBoyBox(0.54, 0.032, 0.5, mHair, 0, 0.23, 0));
  dinoCap.add(mkBoyBox(0.11, 0.12, 0.12, mGold, -0.32, 0.11, 0, 0.2, 0, 0.22));
  dinoCap.add(mkBoyBox(0.095, 0.09, 0.1, mRed, -0.34, 0.05, -0.03, -0.2, 0, 0.15));
  dinoCap.add(mkBoyBox(0.085, 0.08, 0.09, mGreen, -0.32, -0.02, -0.06, 0.1, 0, -0.2));
  dSkull.add(dinoCap);

  // Golden Transformation Shockwave Ring + Pop Voxels
  const dinoBurst = new T.Group();
  dinoBurst.visible = false;
  hero.add(dinoBurst);
  const burstRing = new T.Mesh(
    new T.TorusGeometry(1.15, 0.09, 8, 28),
    new T.MeshBasicMaterial({ color: 0xffe46b, transparent: true, opacity: 0.9 }),
  );
  burstRing.rotation.x = Math.PI / 2;
  burstRing.position.y = 1.1;
  dinoBurst.add(burstRing);
  const burstChunks = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const ch = mkBoyBox(0.16, 0.16, 0.16, i % 2 === 0 ? dSpike : dBelly);
    dinoBurst.add(ch);
    burstChunks.push({ m: ch, a, y: 0.7 + (i % 3) * 0.45 });
  }
  let dinoPopPlayed = false;
  const opBody = new T.Mesh(new T.BoxGeometry(0.42, 1.35, 0.25), mkM(0x28323c, 0.85));
  opBody.position.y = 0.9;
  const opHead = new T.Mesh(new T.SphereGeometry(0.15, 12, 10), skinMat);
  opHead.position.y = 1.72;
  const opCam = new T.Mesh(new T.BoxGeometry(0.28, 0.22, 0.36), mkM(0x111111, 0.35));
  opCam.position.set(0.22, 1.48, 0.26);
  const opLens = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.16, 10), mkM(0x334455, 0.25));
  opLens.rotation.x = Math.PI / 2;
  opLens.position.set(0.22, 1.48, 0.46);
  camOp.add(opBody, opHead, opCam, opLens);
  s.add(camOp);

  // ---- Web Audio API SFX & Generated Gemini Voiceover Engine ----
  let audioCtx = null;
  let audioDest = null;
  let lastSfxScene = -1;
  let voiceMuted = false;
  let activeVoiceEl = null;
  const voiceElCache = new Map();

  function ensureAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioDest = audioCtx.createMediaStreamDestination();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function getOrCreateVoiceEl(sc) {
    if (!sc?.audioUrl) return null;
    const key = sc.audioUrl;
    if (voiceElCache.has(key)) return voiceElCache.get(key);
    const el = new Audio(sc.audioUrl);
    el.preload = "auto";
    el.crossOrigin = "anonymous";
    try {
      const ctx = ensureAudio();
      const src = ctx.createMediaElementSource(el);
      src.connect(ctx.destination);
      if (audioDest) src.connect(audioDest);
    } catch {}
    voiceElCache.set(key, el);
    return el;
  }

  // Built-in hook wired to local Gemini Creator Voice TTS clips (swappable for any future provider).
  window.reelVoiceHook = {
    play(sc, offsetSec = 0) {
      this.stop();
      if (voiceMuted || !sc?.audioUrl) return;
      const el = getOrCreateVoiceEl(sc);
      if (!el) return;
      activeVoiceEl = el;
      try {
        el.currentTime = Math.max(0, offsetSec);
        el.playbackRate = playbackSpeed || 1.0;
        el.volume = 1.0;
        el.play().catch(() => {});
      } catch {}
    },
    pause() {
      if (activeVoiceEl) {
        try { activeVoiceEl.pause(); } catch {}
      }
    },
    stop() {
      if (activeVoiceEl) {
        try {
          activeVoiceEl.pause();
          activeVoiceEl.currentTime = 0;
        } catch {}
        activeVoiceEl = null;
      }
    },
    setRate(rate) {
      if (activeVoiceEl) {
        try { activeVoiceEl.playbackRate = rate; } catch {}
      }
    },
  };

  function stopVoice() {
    try { window.reelVoiceHook?.stop?.(); } catch {}
  }

  function playVoiceForScene(sc, offsetSec = 0) {
    stopVoice();
    if (voiceMuted || !sc) return;
    try { window.reelVoiceHook?.play?.(sc, offsetSec); } catch {}
  }

  function playTone(freq, dur, type = "sine", vol = 0.08, endFreq = null) {
    try {
      const ctx = ensureAudio();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (audioDest) gain.connect(audioDest);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {}
  }

  function triggerSfx(kind) {
    if (kind === "doc") {
      playTone(98, 2.2, "triangle", 0.07, 92);
      playTone(147, 2.0, "sine", 0.04);
    } else if (kind === "suspense") {
      playTone(130, 1.5, "sawtooth", 0.03, 195);
    } else if (kind === "impact" || kind === "boom") {
      playTone(kind === "boom" ? 110 : 140, 0.55, "sawtooth", 0.16, 32);
    } else if (kind === "comedy") {
      playTone(420, 0.18, "sine", 0.08, 660);
      setTimeout(() => playTone(660, 0.2, "sine", 0.07, 320), 160);
    } else if (kind === "science") {
      playTone(523, 0.4, "sine", 0.06);
      setTimeout(() => playTone(659, 0.4, "sine", 0.06), 140);
      setTimeout(() => playTone(784, 0.8, "sine", 0.06), 280);
    } else if (kind === "orch") {
      playTone(196, 1.4, "triangle", 0.06, 261);
    } else if (kind === "sad_piano") {
      [293, 261, 220].forEach((f, i) => setTimeout(() => playTone(f, 0.9, "triangle", 0.06), i * 480));
    } else if (kind === "bollywood") {
      [261, 329, 392, 523].forEach((f, i) => setTimeout(() => playTone(f, 0.7, "sine", 0.055), i * 260));
    } else if (kind === "rec_stop") {
      playTone(880, 0.09, "square", 0.07, 220);
    }
  }

  // ---- UI Overlay: 9:16 Vertical Frame + English Subtitles + Director Bar ----
  const style = document.createElement("style");
  style.textContent = `
    #reelBtn.on { background: #d4382c; color: #fff; }
    body.reel-active #labels,
    body.reel-active .panel,
    body.reel-active .tools,
    body.reel-active .status,
    body.reel-active #atlas,
    body.reel-active #stick,
    body.reel-active #credit,
    body.reel-active aside { display: none !important; }
    #reelMask {
      position: fixed; inset: 0; z-index: 8; pointer-events: none;
      display: flex; align-items: flex-start; justify-content: center;
      padding: 12px;
      gap: 12px;
    }
    #reelMask.split {
      justify-content: flex-start;
      padding-left: calc(12px + var(--script-w, 290px) + 12px);
    }
    @media (max-width: 960px) {
      #reelMask.split { padding-left: 12px; }
    }
    #reelMask[hidden] { display: none; }
    #reelFrame {
      position: relative;
      width: min(calc((100vh - 76px) * 9 / 16), calc(36vw - 16px));
      height: auto;
      max-height: calc(100vh - 76px);
      aspect-ratio: 9 / 16;
      flex-shrink: 0;
      border: 2px solid rgba(242, 201, 119, 0.34);
      border-radius: 16px;
      box-shadow: 0 0 0 9999px rgba(6, 9, 14, 0.88);
      overflow: hidden;
    }
    #reelBadge {
      position: absolute; top: 14px; left: 14px; right: 14px;
      display: flex; justify-content: space-between; align-items: center;
      font: 700 11px/1.2 ui-monospace, monospace; color: #fff;
      text-shadow: 0 2px 6px rgba(0,0,0,0.8);
    }
    #reelRecDot {
      display: inline-block; width: 8px; height: 8px; border-radius: 50%;
      background: #ff3838; margin-right: 6px; box-shadow: 0 0 8px #ff3838;
    }
    #reelSub {
      position: absolute; bottom: 13%; left: 7%; right: 7%;
      text-align: center;
      font: 800 clamp(15px, 2.5vh, 24px)/1.28 Arial, sans-serif;
      color: #fff;
      text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 12px rgba(0,0,0,0.9);
      letter-spacing: -0.2px;
    }
    #reelSub mark {
      background: transparent; color: #ffe44d; font-weight: 900;
    }
    #reelBlack {
      position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity 0.04s;
    }
    #reelRecStopped {
      position: absolute; inset: 0; background: rgba(0,0,0,0.72);
      display: flex; align-items: center; justify-content: center;
      color: #ff4f4f; font: 900 22px/1.2 ui-monospace, monospace; letter-spacing: 2px;
    }
    #reelRecStopped[hidden] { display: none; }
    #reelBar {
      position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
      z-index: 16; display: flex; flex-direction: column; gap: 0; align-items: stretch;
      background: rgba(12, 16, 26, 0.94); border: 1px solid rgba(255, 224, 166, 0.24);
      padding: 0; border-radius: 12px; overflow: hidden; height: 48px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.52);
    }
    body.reel-split #reelBar {
      left: calc(12px + var(--script-w, 290px) + 12px);
      transform: none;
      width: var(--reel-frame-w, calc((100vh - 76px) * 9 / 16));
      max-width: calc(36vw - 16px);
    }
    @media (max-width: 960px) {
      body.reel-split #reelBar { left: 12px; max-width: calc(48vw - 16px); }
    }
    #reelProgressWrap {
      width: 100%; height: 6px; background: rgba(255,255,255,0.08);
      cursor: pointer; position: relative; flex-shrink: 0;
    }
    #reelProgressWrap:hover { height: 8px; }
    #reelProgressFill {
      height: 100%; width: 0%; background: linear-gradient(90deg, #e0a94c, #f2c977);
      transition: width 0.05s linear;
    }
    #reelTransportRow {
      flex: 1; display: flex; align-items: center; justify-content: center;
      gap: 4px; padding: 0 6px; white-space: nowrap; flex-wrap: nowrap;
    }
    #reelBar[hidden] { display: none; }
    #reelBar button {
      background: transparent; color: #f6f1e6; box-shadow: none;
      border: 1px solid transparent; padding: 0; width: 30px; height: 30px;
      border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
      font: 700 10.5px/1 ui-monospace, monospace; flex-shrink: 0;
      transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
    }
    #reelBar button svg { width: 15px; height: 15px; fill: currentColor; stroke: none; }
    #reelBar button:hover {
      background: rgba(242, 201, 119, 0.18); border-color: rgba(242, 201, 119, 0.45); color: #f2c977;
    }
    #reelBar button#rbPlay {
      width: 34px; height: 34px; border-radius: 50%;
      background: linear-gradient(135deg, #f2c977, #d69848); color: #16100a;
      box-shadow: 0 3px 12px rgba(242, 201, 119, 0.32);
    }
    #reelBar button#rbPlay:hover {
      filter: brightness(1.08); transform: scale(1.05); color: #16100a;
    }
    #reelBar button.rec {
      background: rgba(212, 56, 44, 0.16); border-color: rgba(239, 83, 71, 0.55); color: #ff6b61;
    }
    #reelBar button.rec.recording {
      background: #d4382c; color: #fff; animation: reelRecPulse 1s infinite ease-in-out;
    }
    @keyframes reelRecPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.65; } }
    #reelBar button.skipLbl { width: auto; padding: 0 6px; font-size: 9.5px; color: rgba(246,241,230,0.78); }
    #reelBarRight {
      position: fixed; bottom: 12px; right: 12px;
      left: calc(12px + var(--script-w, 290px) + 12px + var(--reel-frame-w, calc((100vh - 76px) * 9 / 16)) + 12px);
      z-index: 16; display: flex; gap: 4px; align-items: center; justify-content: flex-start;
      flex-wrap: nowrap; white-space: nowrap; height: 48px; overflow: hidden;
      background: rgba(12, 16, 26, 0.94); border: 1px solid rgba(255, 224, 166, 0.24);
      padding: 0 7px; border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.52);
    }
    #reelBarRight button {
      background: rgba(255,255,255,0.08); color: #f6f1e6; box-shadow: none;
      border: 1px solid rgba(255,255,255,0.12);
      padding: 6px 6px; border-radius: 7px; font: 700 9.5px/1 Arial, sans-serif;
      white-space: nowrap; flex-shrink: 0;
    }
    #reelBarRight button:hover {
      background: rgba(242, 201, 119, 0.22); border-color: rgba(242, 201, 119, 0.55); color: #f2c977;
    }
    #reelBarRight[hidden] { display: none; }
    #reelBarRight button.active {
      background: rgba(242, 201, 119, 0.22); border-color: rgba(242, 201, 119, 0.6); color: #f2c977;
    }
    #reelTime {
      color: #f2c977; font: 700 9.5px ui-monospace, monospace; padding: 0 2px;
      white-space: nowrap; flex-shrink: 0; text-align: right; margin-left: auto;
    }
    body.reel-split #directorMonitor,
    body.reel-split #fxPanel {
      left: calc(12px + var(--script-w, 290px) + 12px + var(--reel-frame-w, calc((100vh - 76px) * 9 / 16)) + 12px) !important;
      right: 12px !important;
      top: 12px !important;
      bottom: 64px !important;
      width: auto !important;
      height: auto !important;
      max-height: none !important;
      z-index: 15 !important;
    }
    @media (max-width: 960px) {
      #reelBarRight, body.reel-split #directorMonitor, body.reel-split #fxPanel {
        left: calc(12px + var(--reel-frame-w, calc((100vh - 76px) * 9 / 16)) + 12px) !important;
      }
    }
  `;
  document.head.appendChild(style);

  const mask = document.createElement("div");
  mask.id = "reelMask";
  mask.hidden = true;
  mask.innerHTML = `
    <div id="reelFrame">
      <div id="reelBadge"><span id="reelSceneLbl">S01 · TRI-JUNCTION</span><span><i id="reelRecDot"></i><span id="reelRecText">REC 9:16</span></span></div>
      <div id="reelSub"></div>
      <div id="reelBlack"></div>
      <div id="reelRecStopped" hidden>■ REC STOPPED</div>
    </div>
  `;
  document.body.appendChild(mask);

  const ICON_PLAY = `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`;
  const ICON_PAUSE = `<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`;
  const ICON_PREV = `<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>`;
  const ICON_NEXT = `<svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6h2v12h-2z"/></svg>`;
  const ICON_RESTART = `<svg viewBox="0 0 24 24"><path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>`;
  const ICON_REC = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>`;
  const ICON_STOP = `<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
  const ICON_EXIT = `<svg viewBox="0 0 24 24"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3z"/></svg>`;

  const bar = document.createElement("div");
  bar.id = "reelBar";
  bar.hidden = true;
  bar.innerHTML = `
    <div id="reelProgressWrap" title="Click or drag to seek"><div id="reelProgressFill"></div></div>
    <div id="reelTransportRow">
      <button type="button" id="rbPrev" title="Previous scene (Shift+←)">${ICON_PREV}</button>
      <button type="button" id="rbBack" class="skipLbl" title="Back 2s (← / J)">−2s</button>
      <button type="button" id="rbPlay" title="Play / Pause (Space / K)">${ICON_PAUSE}</button>
      <button type="button" id="rbFwd" class="skipLbl" title="Forward 2s (→ / L)">+2s</button>
      <button type="button" id="rbNext" title="Next scene (Shift+→)">${ICON_NEXT}</button>
      <button type="button" id="rbRestart" title="Restart (R)">${ICON_RESTART}</button>
      <button type="button" id="rbRecScene" class="rec recTxt" title="Record ONLY the current scene as WebM">● Sc</button>
      <button type="button" id="rbRec" class="rec recTxt" title="Record FULL reel as WebM">● All</button>
      <button type="button" id="rbExit" title="Back to Map / Scout Mode (Esc)">${ICON_EXIT}</button>
    </div>
  `;
  document.body.appendChild(bar);
  const progressWrap = document.getElementById("reelProgressWrap");
  const progressFill = document.getElementById("reelProgressFill");

  // Floating studio toast notification helper.
  const toastEl = document.createElement("div");
  toastEl.id = "studioToast";
  document.body.appendChild(toastEl);
  let toastTimer = 0;
  window.studioToast = (msg, ms = 1800) => {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
  };

  const barRight = document.createElement("div");
  barRight.id = "reelBarRight";
  barRight.hidden = true;
  barRight.innerHTML = `
    <select id="rbRes" title="Export recording resolution (native Three.js render quality)" aria-label="Export resolution">
      <option value="720p">720p</option>
      <option value="1080p">1080p</option>
      <option value="2k">2K</option>
      <option value="4k">4K</option>
    </select>
    <button type="button" id="rbSpeed" title="Cycle playback speed">1.0× Speed</button>
    <button type="button" id="rbMute" title="Mute / Unmute SFX audio (M)">Audio On</button>
    <button type="button" id="rbFx" title="Open Graphics & FX Studio">FX</button>
    <button type="button" id="rbDay" title="Toggle Day / Night lighting">Night/Day</button>
    <button type="button" id="rbDir" class="active" title="Open Director Monitor (F2)">Director</button>
    <button type="button" id="rbTimeline" title="Toggle Multitrack Timeline Editor (T)">Timeline</button>
    <button type="button" id="rbKeys" title="Keyboard shortcuts">?</button>
    <span id="reelTime">0.0 / 50.2s</span>
  `;
  document.body.appendChild(barRight);

  const EXPORT_PRESETS = {
    "720p": { label: "720p HD", w: 720, h: 1280, bps: 10000000 },
    "1080p": { label: "1080p FHD", w: 1080, h: 1920, bps: 18000000 },
    "2k": { label: "2K QHD", w: 1440, h: 2560, bps: 28000000 },
    "4k": { label: "4K UHD", w: 2160, h: 3840, bps: 45000000 },
  };
  let exportResKey = localStorage.getItem("reelifyExportRes") || "1080p";
  if (!EXPORT_PRESETS[exportResKey]) exportResKey = "1080p";
  const rbResEl = document.getElementById("rbRes");
  if (rbResEl) {
    rbResEl.value = exportResKey;
    rbResEl.onchange = () => {
      exportResKey = EXPORT_PRESETS[rbResEl.value] ? rbResEl.value : "1080p";
      localStorage.setItem("reelifyExportRes", exportResKey);
      const dmSel = document.getElementById("dmExportRes");
      const dmLbl = document.getElementById("dmExportResLbl");
      const p = EXPORT_PRESETS[exportResKey];
      if (dmSel) dmSel.value = exportResKey;
      if (dmLbl) dmLbl.textContent = `${p.w}×${p.h}`;
      window.studioToast?.(`Export quality: ${p.label} (${p.w}×${p.h})`, 2000);
    };
  }

  // Floating "Shoot Here" CTA shown in Mode 1 (Map / Walk) right after dropping the character.
  const shootHereBtn = document.createElement("button");
  shootHereBtn.type = "button";
  shootHereBtn.id = "shootHereBtn";
  shootHereBtn.hidden = true;
  shootHereBtn.innerHTML = `🎬 Shoot Scene Here`;
  shootHereBtn.title = "Open Reel Studio right at this character position to write script, frame camera & record";
  document.body.appendChild(shootHereBtn);

  function syncShootHereBtn() {
    const inWalk = typeof game !== "undefined" && game.on;
    const hasPose = Boolean(inWalk && game.getPlayerPose?.());
    shootHereBtn.hidden = active || !hasPose;
  }
  setInterval(syncShootHereBtn, 250);

  const reelFrameEl = document.getElementById("reelFrame");
  let playbackSpeed = 1.0;
  let splitDirty = true;

  addEventListener("resize", () => {
    splitDirty = true;
    if (active) syncSplitLayout(true);
  });

  function syncSplitLayout(force = false) {
    const dm = document.getElementById("directorMonitor");
    const fx = document.getElementById("fxPanel");
    const pb = document.getElementById("propBrowser");
    const splitOn = active && ((dm && !dm.hidden) || (fx && !fx.hidden) || (pb && !pb.hidden));
    document.body.classList.toggle("reel-split", Boolean(splitOn));
    mask.classList.toggle("split", Boolean(splitOn));
    barRight.hidden = !active;
    if (!force && !splitDirty) return;
    splitDirty = false;
    if (!splitOn && active) {
      barRight.style.left = "auto";
      barRight.style.right = "12px";
    } else {
      barRight.style.left = "";
      barRight.style.right = "";
    }
    const scriptW = innerWidth > 960 ? Math.max(220, Math.min(290, Math.round(innerWidth * 0.22))) : 0;
    document.documentElement.style.setProperty("--script-w", scriptW + "px");
    // When recording at native export resolution, avoid setViewOffset overriding the locked 9:16 export camera!
    if (window.__reelExportLock) return;
    if (reelFrameEl && active) {
      const r = reelFrameEl.getBoundingClientRect();
      document.documentElement.style.setProperty("--reel-frame-w", Math.round(r.width) + "px");
      const W = innerWidth;
      const Hpx = innerHeight;
      if (r.width > 10 && r.height > 10) {
        const offX = W / 2 - (r.left + r.width / 2);
        const offY = Hpx / 2 - (r.top + r.height / 2);
        if (Math.abs(offX) > 1 || Math.abs(offY) > 1) {
          cam.setViewOffset(W, Hpx, offX, offY, W, Hpx);
        } else {
          cam.clearViewOffset();
        }
      }
    }
  }

  const subEl = document.getElementById("reelSub");
  const sceneLbl = document.getElementById("reelSceneLbl");
  const blackEl = document.getElementById("reelBlack");
  const stoppedEl = document.getElementById("reelRecStopped");
  const timeEl = document.getElementById("reelTime");
  const btnPlay = document.getElementById("rbPlay");
  const btnRec = document.getElementById("rbRec");
  const btnRecScene = document.getElementById("rbRecScene");

  let active = false;
  let playing = false;
  let freeCam = false;
  let tSec = 0;
  let lastMs = 0;
  let rafId = 0;
  let recorder = null;
  let recChunks = [];
  let recEndSec = null;
  let recFilename = "reelify_studio.webm";
  let recMode = null; // "scene" | "all" | null
  let savedFov = 44;

  const gY = (x, z) =>
    typeof floor === "function" ? floor(x, z) : typeof H === "function" ? H(x, z) : 0;

  function applyPose(sc, u, elapsed) {
    const [bx, bz] = sc.pos;
    const by = gY(bx, bz);
    hero.visible = true;
    hero.position.set(bx, by, bz);
    hero.rotation.set(0, sc.face, 0);
    body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0);
    headGrp.rotation.set(0, 0, 0);
    armL.rotation.set(0, 0, 0);
    armR.rotation.set(0, 0, 0);
    legL.rotation.set(0, 0, 0);
    legR.rotation.set(0, 0, 0);
    browL.rotation.z = browR.rotation.z = 0;
    browL.position.y = browR.position.y = 0.295;
    stole.rotation.x = Math.sin(elapsed * 2.0) * 0.035; // Gentle calm Studio stole breeze sway
    mouth.scale.set(1, 0.52 + Math.abs(Math.sin(elapsed * 8.0)) * 0.58, 1); // Smooth syllable lip-sync pulse
    body.visible = true;
    body.scale.set(1, 1, 1);
    dinoKnee.visible = false;
    dinoBurst.visible = false;
    maggiCup.visible = false;
    phoneProp.visible = false;
    reelBench.visible = false;
    camOp.visible = false;

    if (sc.animAction && sampleHeroAction(sc.animAction, elapsed)) {
      // Action driven directly by THREE.AnimationMixer keyframe AnimationClip!
    } else {
      const swing = Math.sin(elapsed * 7.5);
      switch (sc.mood) {
      case "reporter":
        body.position.y = Math.abs(Math.sin(elapsed * 1.6)) * 0.014;
        armR.rotation.set(-0.58 + Math.sin(elapsed * 1.9) * 0.1, -0.12, -0.16);
        armL.rotation.set(-0.24 - Math.sin(elapsed * 1.7) * 0.07, 0.06, -0.1);
        headGrp.rotation.set(Math.sin(elapsed * 1.4) * 0.025, Math.sin(elapsed * 1.0) * 0.055, 0);
        browL.position.y = browR.position.y = 0.298;
        break;
      case "reporter_sit":
        // Seated confidently on the Student Park pink steps with calm poised anchor gestures!
        body.position.y = -0.34;
        legL.rotation.x = -1.35;
        legR.rotation.x = -1.35;
        armL.rotation.set(-0.26 + Math.sin(elapsed * 1.6) * 0.08, 0.06, -0.1);
        armR.rotation.set(-0.36 - Math.sin(elapsed * 1.8) * 0.09, -0.08, 0.1);
        browL.position.y = browR.position.y = 0.298;
        headGrp.rotation.set(Math.sin(elapsed * 1.4) * 0.025, Math.sin(elapsed * 1.0) * 0.06, 0);
        break;
      case "sky": {
        // S02: "Toh bohot se log soch rahe honge ki main chup-chaap jaake *dinosaur ka ghutna* ban jaata hoon..."
        // At u >= 0.52 ("dinosaur ka ghutna"), transform hero with pop burst into a flexing voxel dinosaur knee!
        const popStart = 0.52;
        if (u < popStart) {
          dinoPopPlayed = false;
          const walking = u < 0.3;
          if (walking) {
            hero.position.z += (u - 0.15) * 2.2;
            legL.rotation.x = swing * 0.45;
            legR.rotation.x = -swing * 0.45;
            armL.rotation.x = -swing * 0.35;
            armR.rotation.x = swing * 0.35;
          } else {
            headGrp.rotation.x = -0.45;
            armR.rotation.set(-0.9, 0, -0.35);
          }
        } else {
          if (!dinoPopPlayed && playing) {
            dinoPopPlayed = true;
            triggerSfx("comedy");
            triggerSfx("impact");
            window.studioToast?.("🦖 Full Dinosaur Mode Activated!", 1700);
          }
          const t = Math.min(1, (u - popStart) / 0.12);
          // Hero squashes & spins away
          if (t < 1) {
            const shrink = Math.max(0.01, 1 - t);
            body.visible = true;
            body.scale.set(shrink, 1 + t * 0.4, shrink);
            body.rotation.y = t * Math.PI * 2;
          } else {
            body.visible = false;
          }
          // Full T-Rex Dinosaur pops up with juicy overshoot bounce & roaring animation!
          const bounce = t < 1 ? Math.min(1.16, t * 1.38) : 0.94 + Math.max(0, 0.18 * Math.exp(-(u - popStart - 0.12) * 16));
          dinoKnee.visible = true;
          dinoKnee.scale.setScalar(bounce);
          const rt = (u - popStart) * Math.PI;
          dJoint.position.y = 1.08 + Math.sin(rt * 4) * 0.05;
          dJoint.rotation.x = Math.sin(rt * 3) * 0.08;
          dHeadGrp.rotation.x = Math.sin(rt * 4) * 0.1;
          dJaw.rotation.x = 0.12 + Math.abs(Math.sin(rt * 6.5)) * 0.36; // Chomping roar!
          dTail.rotation.y = Math.sin(rt * 4.5) * 0.24;
          dTailTip.rotation.y = Math.sin(rt * 4.5 - 0.6) * 0.28;
          dArmL.rotation.x = -0.35 + Math.sin(rt * 8) * 0.3;
          dArmR.rotation.x = -0.35 - Math.sin(rt * 8) * 0.3;
          dLegL.rotation.x = Math.sin(rt * 3) * 0.08;
          dLegR.rotation.x = -Math.sin(rt * 3) * 0.08;
          dinoCap.rotation.z = 0.1 + Math.sin(rt * 4) * 0.08;

          // Golden shockwave ring + voxel dust burst during transition window
          const bt = (u - popStart) / 0.2;
          if (bt >= 0 && bt <= 1) {
            dinoBurst.visible = true;
            burstRing.scale.setScalar(0.5 + bt * 2.4);
            burstRing.material.opacity = Math.max(0, 0.9 * (1 - bt));
            burstChunks.forEach((c) => {
              const dist = 0.4 + bt * 1.9;
              c.m.position.set(Math.cos(c.a) * dist, c.y + bt * 0.9 - bt * bt * 0.7, Math.sin(c.a) * dist);
              c.m.rotation.set(bt * 6, bt * 4, 0);
              c.m.scale.setScalar(Math.max(0.01, 1 - bt * 0.9));
            });
          }
        }
        break;
      }
      case "angry_point":
        browL.rotation.z = -0.35;
        browR.rotation.z = 0.35;
        armR.rotation.set(-1.5, 0, -0.1);
        mouth.scale.set(1.5, 2.2, 1);
        break;
      case "bench_eyes":
        reelBench.visible = true;
        reelBench.position.set(bx, by, bz - 0.1);
        reelBench.rotation.y = sc.face;
        if (u < 0.65) {
          body.position.y = -0.28;
          legL.rotation.x = -1.35;
          legR.rotation.x = -1.35;
          armR.rotation.set(-1.35, 0.2, 0.2);
          headGrp.rotation.y = Math.sin(u * 9) * 0.22;
        } else {
          body.position.set(0, 0.56, 0);
          body.rotation.z = Math.PI / 2;
        }
        break;
      case "maggi":
        maggiCup.visible = true;
        armR.rotation.set(-1.15, 0.25, -0.1);
        headGrp.rotation.x = u < 0.55 ? 0.32 : 0.05;
        break;
      case "judge":
        if (u < 0.55) {
          hero.position.x += (u - 0.25) * 4.5;
          legL.rotation.x = swing * 0.45;
          legR.rotation.x = -swing * 0.45;
        } else {
          headGrp.rotation.y = Math.min(0.65, (u - 0.55) * 2.2);
          browL.rotation.z = -0.2;
          browR.rotation.z = 0.2;
        }
        break;
      case "shout":
        browL.rotation.z = -0.45;
        browR.rotation.z = 0.45;
        mouth.scale.set(1.8, 3.0, 1);
        armL.rotation.set(-1.0, 0, 0.55);
        armR.rotation.set(-1.0, 0, -0.55);
        break;
      case "phone_sad":
        phoneProp.visible = true;
        armR.rotation.set(-1.1, 0.2, -0.15);
        headGrp.rotation.x = u < 0.7 ? 0.4 : 0.05;
        browL.rotation.z = 0.28;
        browR.rotation.z = -0.28;
        break;
      case "confused":
        headGrp.rotation.y = Math.sin(u * Math.PI * 2.5) * 0.45;
        armL.rotation.set(-0.55, 0, -0.78); // Outward shrug!
        armR.rotation.set(-0.55, 0, 0.78);
        browL.position.y = 0.068;
        browR.position.y = 0.044;
        break;
      case "motivational":
        hero.position.x += (u - 0.5) * 5.0 * Math.sin(sc.face);
        hero.position.z += (u - 0.5) * 5.0 * Math.cos(sc.face);
        legL.rotation.x = swing * 0.45;
        legR.rotation.x = -swing * 0.45;
        armL.rotation.set(-0.6, 0, -1.05); // Wide open welcoming arms!
        armR.rotation.set(-0.6, 0, 1.05);
        break;
      case "blank_end":
        hero.position.y = by + 1.05; // Stand cleanly ON TOP of the OAT stage deck!
        mouth.scale.set(0.8, 0.45, 1);
        camOp.visible = true;
        {
          const slide = u > 0.35 ? Math.min(1, (u - 0.35) / 0.3) : 0;
          const sideX = 1.65 - slide * 0.7;
          camOp.position.set(
            bx + Math.cos(sc.face) * sideX + Math.sin(sc.face) * 0.55,
            by + 1.05,
            bz - Math.sin(sc.face) * sideX + Math.cos(sc.face) * 0.55,
          );
          camOp.rotation.y = sc.face - 0.6;
          if (u > 0.4) headGrp.rotation.y = 0.55;
        }
        break;
    }
    } // end mood/action block
    const fx = Math.sin(sc.face);
    const fz = Math.cos(sc.face);
    const rx = Math.cos(sc.face);
    const rz = -Math.sin(sc.face);
    let cx = bx + fx * 3.8;
    let cy = by + 1.75;
    let cz = bz + fz * 3.8;
    let tx = bx;
    let ty = by + 1.35;
    let tz = bz;
    let fov = 42;
    let shake = 0;
    let roll = 0;

    if (sc.move === "pink_steps_in") {
      // Exact camera position from user's Director Monitor screenshot (133.9, -4.6, 134.5, 66° FOV)
      // with a subtle documentary push-in toward the seated hero on the pink steps.
      const k = u * u * (3 - 2 * u);
      cx = 133.9 - k * 0.3;
      cy = -4.6 - k * 0.15;
      cz = 134.5 - k * 1.4;
      tx = bx - 0.1;
      ty = Math.max(by + 1.05, -5.6);
      tz = bz - 0.3;
      fov = 66 - k * 4;
    } else if (sc.move === "aerial_in") {
      const k = Math.min(1, u * 1.15);
      cx = bx + fx * (28 - 23.8 * k) + rx * (8 * (1 - k));
      cy = by + (18 - 16.1 * k);
      cz = bz + fz * (28 - 23.8 * k) + rz * (8 * (1 - k));
      ty = by + 1.35;
    } else if (sc.move === "s02_custom_in") {
      // Exact camera position from user's Director Monitor screenshot (-184.2, -14.7, 268.0, 66° FOV)
      // Pulls smoothly back slightly when the full T-Rex pops in so head-to-tail + Topi fit cleanly!
      const k = u * u * (3 - 2 * u);
      const isDino = u >= 0.52 ? Math.min(1, (u - 0.52) / 0.16) : 0;
      const lowY = -14.7;
      cx = -184.2 + k * 0.45 - isDino * 1.1;
      cy = lowY + k * 0.5 + isDino * 0.4;
      cz = 268.0 + k * 0.25 - isDino * 0.65;
      tx = hero.position.x;
      ty = by + 1.28 + isDino * 0.12;
      tz = hero.position.z;
      fov = 66 - k * 8 + isDino * 6;
    } else if (sc.move === "orbit180") {
      const a = sc.face + Math.PI * u;
      const dist = u > 0.65 ? 3.2 - (u - 0.65) * 1.2 : 4.6;
      cx = hero.position.x + Math.sin(a) * dist;
      cy = by + 1.8;
      cz = hero.position.z + Math.cos(a) * dist;
      tx = hero.position.x;
      tz = hero.position.z;
    } else if (sc.move === "smash_shake") {
      const d = 4.6 - u * 2.0;
      cx = bx + fx * d;
      cz = bz + fz * d;
      shake = u > 0.55 ? 0.16 : 0;
    } else if (sc.move === "bench_flip") {
      const d = u < 0.65 ? 3.3 : 3.8;
      cx = bx + fx * d;
      cy = by + (u < 0.65 ? 1.5 : 1.15);
      cz = bz + fz * d;
      roll = u > 0.65 ? Math.sin(Math.min(1, (u - 0.65) * 4) * Math.PI) * 2.4 : 0;
    } else if (sc.move === "maggi_push") {
      const d = 2.8 - u * 1.0;
      cx = bx + fx * d + rx * 0.25;
      cy = by + 1.38;
      cz = bz + fz * d + rz * 0.25;
      ty = by + 1.2;
    } else if (sc.move === "side_track") {
      cx = hero.position.x + rx * 4.4 + fx * 1.8;
      cy = by + 1.65;
      cz = hero.position.z + rz * 4.4 + fz * 1.8;
      tx = hero.position.x;
      tz = hero.position.z;
    } else if (sc.move === "ecu_cut") {
      cx = bx + fx * 1.65;
      cy = by + 1.62;
      cz = bz + fz * 1.65;
      ty = by + 1.52;
      fov = 38;
      shake = 0.22;
      blackEl.style.opacity = u > 0.88 ? "1" : "0";
    } else if (sc.move === "sad_cu") {
      cx = bx + fx * (2.6 - u * 0.7);
      cy = by + 1.48;
      cz = bz + fz * (2.6 - u * 0.7);
      ty = by + 1.38;
    } else if (sc.move === "zoom_out") {
      const d = 2.9 + u * 4.8;
      cx = bx + fx * d;
      cy = by + 1.6 + u * 1.0;
      cz = bz + fz * d;
    } else if (sc.move === "track_back") {
      cx = hero.position.x + fx * (5.2 + u * 2.0);
      cy = by + 1.45 + u * 0.6;
      cz = hero.position.z + fz * (5.2 + u * 2.0);
      tx = hero.position.x;
      ty = by + 1.25;
      tz = hero.position.z;
      fov = 48;
    } else if (sc.move === "oat_end") {
      const d = 6.8 - u * 2.8;
      cx = bx + fx * d;
      cy = by + 2.8 - u * 0.3;
      cz = bz + fz * d;
      ty = by + 2.1;
    }

    // Clamp camera to at least sc.minCamDist from the subject (slides straight back along camera vector!)
    const applyMinCamDist = (pcx, pcy, pcz, ptx, pty, ptz) => {
      const minD = Number.isFinite(sc.minCamDist) ? Number(sc.minCamDist) : 0;
      if (minD <= 0.1) return [pcx, pcy, pcz];
      const hx = hero.position.x, hy = hero.position.y + 1.25, hz = hero.position.z;
      const dx = pcx - hx, dy = pcy - hy, dz = pcz - hz;
      const dist = Math.hypot(dx, dy, dz);
      if (dist >= minD) return [pcx, pcy, pcz];
      const ux = dist > 0.001 ? dx / dist : Math.sin(sc.face);
      const uy = dist > 0.001 ? dy / dist : 0.12;
      const uz = dist > 0.001 ? dz / dist : Math.cos(sc.face);
      const nx = hx + ux * minD;
      const nz = hz + uz * minD;
      const floorY = (typeof gY === "function" ? gY(nx, nz) : hero.position.y) + 0.35;
      return [nx, Math.max(floorY, hy + uy * minD), nz];
    };

    if (freeCam) return; // Let user freely orbit/pan/zoom the camera!
    if (sc.customCam) {
      cam.fov = sc.customCam.fov;
      const [ccx, ccy, ccz] = applyMinCamDist(
        sc.customCam.pos[0], sc.customCam.pos[1], sc.customCam.pos[2],
        sc.customCam.look[0], sc.customCam.look[1], sc.customCam.look[2],
      );
      cam.position.set(ccx, ccy, ccz);
      cam.lookAt(...sc.customCam.look);
      cam.updateProjectionMatrix();
      return;
    }
    const cinePreset =
      sc.cineStyle && typeof window.getCineStyle === "function"
        ? window.getCineStyle(sc.cineStyle)
        : null;
    if (cinePreset) {
      const res = cinePreset.fn({
        sx: hero.position.x,
        sy: hero.position.y,
        sz: hero.position.z,
        face: sc.face,
        u,
        elapsed,
      });
      cx = res.cx;
      cy = res.cy;
      cz = res.cz;
      tx = res.tx;
      ty = res.ty;
      tz = res.tz;
      fov = res.fov;
      roll = res.roll || 0;
      shake = res.shake || 0;
    }
    if (sc.move !== "ecu_cut") blackEl.style.opacity = "0";
    if (shake) {
      cx += (Math.random() - 0.5) * shake;
      cy += (Math.random() - 0.5) * shake;
    }
    [cx, cy, cz] = applyMinCamDist(cx, cy, cz, tx, ty, tz);
    cam.fov = fov;
    cam.position.set(cx, cy, cz);
    cam.lookAt(tx, ty, tz);
    if (roll) cam.rotation.z += roll;
    if (playing && window.cinematicLook?.applyHandheld) {
      window.cinematicLook.applyHandheld(cam, elapsed, sc.move === "ecu_cut" ? 0.12 : 0.35);
    }
    cam.updateProjectionMatrix();
  }

  // ---- Dynamic 4–5 Word Subtitle Chunker (Instagram Reel Style) ----
  const MAX_SUB_WORDS = 5;

  function stripTags(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function tokenizeSubWords(html) {
    const tokens = [];
    const re = /<mark>([\s\S]*?)<\/mark>|([^<\s]+)/gi;
    let m;
    while ((m = re.exec(String(html || ""))) !== null) {
      if (m[1] !== undefined) {
        const inner = m[1].trim().split(/\s+/).filter(Boolean);
        for (const w of inner) tokens.push({ w, mark: true });
      } else if (m[2]) {
        const cleaned = m[2].trim();
        if (cleaned) tokens.push({ w: cleaned, mark: false });
      }
    }
    return tokens;
  }

  function getMaxSubWords() {
    return window.subtitleStyles?.getActive?.().maxWords || MAX_SUB_WORDS;
  }

  function chunkSubTokens(tokens) {
    if (!tokens.length) return [];
    const maxW = getMaxSubWords();
    const chunks = [];
    let cur = [];
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      cur.push(tk);
      const endsPhrase = /[.!?,;…]+["')]*$/.test(tk.w);
      if (cur.length >= maxW || (endsPhrase && cur.length >= Math.min(3, maxW) && i < tokens.length - 1)) {
        chunks.push(cur);
        cur = [];
      }
    }
    if (cur.length) chunks.push(cur);
    if (chunks.length >= 2) {
      const last = chunks[chunks.length - 1];
      const prev = chunks[chunks.length - 2];
      if (last.length === 1 && prev.length >= 4) {
        const move = prev.splice(prev.length - 2, 2);
        last.unshift(...move);
      }
    }
    return chunks;
  }

  function getActiveSubChunkData(htmlLine, u = 0) {
    const tokens = tokenizeSubWords(htmlLine);
    if (!tokens.length) return { chunk: [], activeWordIdx: -1, chunkKey: "" };
    const chunks = chunkSubTokens(tokens);
    const totalWords = tokens.length;
    const clampedU = Math.max(0, Math.min(0.9999, u));
    const targetWord = clampedU * totalWords;
    let acc = 0;
    for (let ci = 0; ci < chunks.length; ci++) {
      const ch = chunks[ci];
      if (targetWord < acc + ch.length || ci === chunks.length - 1) {
        const localIdx = Math.max(0, Math.min(ch.length - 1, Math.floor(targetWord - acc)));
        return { chunk: ch, activeWordIdx: localIdx, chunkKey: `${ci}:${ch.length}` };
      }
      acc += ch.length;
    }
    const last = chunks[chunks.length - 1];
    return { chunk: last, activeWordIdx: last.length - 1, chunkKey: `${chunks.length - 1}:${last.length}` };
  }

  function renderChunkHtml(chunk, activeWordIdx = -1, wordAnim = "highlight", showPunct = true) {
    const cleanW = (w) => (showPunct ? w : w.replace(/[.,!?;:"'()…]+/g, ""));
    const parts = [];
    let inMark = false;
    for (let i = 0; i < chunk.length; i++) {
      const tk = chunk[i];
      const wTxt = cleanW(tk.w);
      if (!wTxt) continue;
      if (wordAnim === "reveal" && i > activeWordIdx) {
        if (inMark) { parts[parts.length - 1] += "</mark>"; inMark = false; }
        parts.push(`<span class="kw-hidden">${wTxt}</span>`);
      } else if ((wordAnim === "karaoke" || wordAnim === "scale") && i === activeWordIdx) {
        if (inMark) { parts[parts.length - 1] += "</mark>"; inMark = false; }
        parts.push(`<span class="kw-active">${wTxt}</span>`);
      } else if (tk.mark && !inMark) {
        parts.push(`<mark>${wTxt}`);
        inMark = true;
      } else if (tk.mark && inMark) {
        parts.push(wTxt);
      } else {
        if (inMark) { parts[parts.length - 1] += "</mark>"; inMark = false; }
        parts.push(wTxt);
      }
    }
    if (inMark && parts.length) parts[parts.length - 1] += "</mark>";
    return parts.join(" ");
  }

  function formatSubChunk(htmlLine, u = 0) {
    const st = window.subtitleStyles?.getActive?.();
    const { chunk, activeWordIdx } = getActiveSubChunkData(htmlLine, u);
    if (!chunk.length) return "";
    return renderChunkHtml(chunk, activeWordIdx, st?.wordAnim || "highlight", st?.showPunct !== false);
  }

  let lastSubChunkSig = "";
  window.addEventListener("subtitleStyleChanged", () => {
    lastSubChunkSig = "";
    if (active) renderAt(tSec);
  });

  // ---- Auto Scene Duration from Audio Length or Script Word Count ----
  function estimateSceneDuration(sc) {
    if (sc && Number.isFinite(sc.audioDur) && sc.audioDur > 0.2) {
      return Math.max(1.5, Math.min(60, Number((sc.audioDur + 0.35).toFixed(1))));
    }
    const text = stripTags(sc?.line || "");
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    if (words === 0) return 2.5;
    // Natural English reel speaking pace (~2.6 words/sec) + beat pause
    return Math.max(2.0, Math.min(60, Number((words / 2.6 + 0.65).toFixed(1))));
  }

  // Smoothly align hero's head & eyes along the exact camera line-of-sight when sc.eyeContact is ON.
  function applyEyeContact(sc) {
    if (!sc || !hero.visible) return;
    hero.updateMatrixWorld(true);
    const headWorld = new T.Vector3();
    headGrp.getWorldPosition(headWorld);
    const dx = cam.position.x - headWorld.x;
    const dy = cam.position.y - headWorld.y;
    const dz = cam.position.z - headWorld.z;
    const hDist = Math.hypot(dx, dz);
    if (hDist < 0.05) return;

    const worldYaw = Math.atan2(dx, dz);
    // Shortest signed angle difference relative to hero body facing (sc.face)
    let relYaw = worldYaw - sc.face;
    while (relYaw > Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    // Natural human neck limits: ±68° yaw, ±28° pitch
    const maxYaw = 1.18;
    const maxPitch = 0.49;
    const clampedYaw = Math.max(-maxYaw, Math.min(maxYaw, relYaw));
    // Negative X rotation looks UP toward a higher camera in Three.js (+Z forward)
    const targetPitch = -Math.atan2(dy, hDist);
    const clampedPitch = Math.max(-maxPitch, Math.min(maxPitch, targetPitch));

    if (body.visible) {
      headGrp.rotation.y = clampedYaw;
      headGrp.rotation.x = clampedPitch;
    }
    if (dinoKnee.visible && dHeadGrp) {
      let dRel = worldYaw - (sc.face + dinoKnee.rotation.y);
      while (dRel > Math.PI) dRel -= Math.PI * 2;
      while (dRel < -Math.PI) dRel += Math.PI * 2;
      dHeadGrp.rotation.y = Math.max(-0.85, Math.min(0.85, dRel));
      dHeadGrp.rotation.x = Math.max(-0.35, Math.min(0.35, targetPitch));
    }
  }

  function renderAt(sec) {
    if (!SCENES.length) return;
    const clamped = Math.max(0, Math.min(TOTAL, sec));
    const sc = SCENES.find((x) => clamped >= x.start && clamped < x.end) || SCENES[SCENES.length - 1];
    const dur = Math.max(0.1, sc.end - sc.start);
    const u = Math.max(0, Math.min(1, (clamped - sc.start) / dur));

    if (sc.id !== lastSfxScene && playing) {
      lastSfxScene = sc.id;
      triggerSfx(sc.sfx);
      playVoiceForScene(sc, Math.max(0, clamped - sc.start));
    }

    applyPose(sc, u, clamped);
    const usedAuto = window.autoProps?.update?.(sc, u, clamped, hero, body, headGrp, armL, armR, legL, legR, { browL, browR, mouth }) || false;
    if (!usedAuto) {
      window.sceneProps?.update?.(sc, u, clamped, hero, body, headGrp, armL, armR, legL, legR);
    } else {
      window.sceneProps?.hide?.();
    }
    window.propFactory?.update?.(sc, u, clamped, hero);
    window.polyHaven?.updateSceneModels?.(sc, hero);
    window.propPbr?.update?.(clamped, hero);
    if (sc.eyeContact) applyEyeContact(sc);
    const recTag = document.getElementById("reelRecText");
    if (recTag) {
      recTag.textContent = recorder?.state === "recording"
        ? (recMode === "scene" ? `REC S${String(sc.id).padStart(2, "0")}` : "REC ALL")
        : "REC 9:16";
    }
    sceneLbl.textContent = `S${String(sc.id).padStart(2, "0")} · ${sc.name.toUpperCase()}`;
    {
      const st = window.subtitleStyles?.getActive?.();
      const { chunk, activeWordIdx, chunkKey } = getActiveSubChunkData(sc.line, u);
      const inner = chunk.length
        ? renderChunkHtml(chunk, activeWordIdx, st?.wordAnim || "highlight", st?.showPunct !== false)
        : "";
      const prefix = st?.emoji ? `${st.emoji} ` : "";
      const nextSig = `${sc.id}|${chunkKey}|${activeWordIdx}|${st?.id || ""}|${st?.subAnim || ""}|${st?.wordAnim || ""}`;
      if (nextSig !== lastSubChunkSig) {
        const chunkChanged = nextSig.split("|").slice(0, 2).join("|") !== lastSubChunkSig.split("|").slice(0, 2).join("|");
        lastSubChunkSig = nextSig;
        subEl.innerHTML = st?.bgOn ? `<span class="sub-inner">${prefix}${inner}</span>` : `${prefix}${inner}`;
        if (chunkChanged && st && st.subAnim && st.subAnim !== "none") {
          subEl.classList.remove(
            "anim-fade", "anim-pop", "anim-slide", "anim-float_up",
            "anim-float_down", "anim-drop_in", "anim-flip", "anim-rotate_flip",
            "anim-stomp", "anim-wave",
          );
          void subEl.offsetWidth;
          subEl.classList.add(`anim-${st.subAnim}`);
        }
        if (chunkChanged && st?.randomRotate) {
          const randDeg = ((chunkKey.charCodeAt(0) * 13 + sc.id * 7) % 9) - 4;
          subEl.style.setProperty("--sub-base-rot", `${randDeg}deg`);
        }
      }
      window.subtitleStyles?.applyLiveDom?.();
    }
    timeEl.textContent = `${clamped.toFixed(1)} / ${TOTAL.toFixed(1)}s`;
    stoppedEl.hidden = clamped < TOTAL - 0.65;
    if (progressFill) progressFill.style.width = `${TOTAL > 0 ? (clamped / TOTAL) * 100 : 0}%`;

    if (typeof dirty !== "undefined") dirty = true;
    cam.updateMatrixWorld();
    if (typeof stage === "function") stage(performance.now());
    if (typeof draw === "function" && typeof gl !== "undefined" && gl) draw();
    if (recorder && recorder.state === "recording") {
      drawRecordFrame(sc, u, clamped);
    }
  }

  function tick(now) {
    if (!active) return;
    const dt = Math.min(0.1, (now - lastMs) / 1000);
    lastMs = now;
    if (playing) {
      tSec += dt * playbackSpeed;
      try { window.reelVoiceHook?.setRate?.(playbackSpeed); } catch {}
      if (recorder && recorder.state === "recording" && recEndSec !== null && tSec >= recEndSec) {
        tSec = recEndSec;
        playing = false;
        setPlayUI(false);
        recorder.stop();
      } else if (tSec >= TOTAL) {
        tSec = TOTAL;
        playing = false;
        setPlayUI(false);
        if (recorder && recorder.state === "recording") recorder.stop();
      }
    }
    syncSplitLayout();
    renderAt(tSec);
    rafId = requestAnimationFrame(tick);
  }

  function startReel(seekToSec = null, autoPause = false) {
    if (typeof game !== "undefined" && game.on) document.getElementById("play")?.click();
    active = true;
    playing = !autoPause;
    tSec = Number.isFinite(seekToSec) ? Math.max(0, Math.min(TOTAL, seekToSec)) : 0;
    lastSfxScene = -1;
    savedFov = cam.fov;
    if (typeof ctrl !== "undefined") ctrl.enabled = false;
    document.body.classList.add("reel-active");
    shootHereBtn.hidden = true;
    mask.hidden = false;
    bar.hidden = false;
    // Open the 3-column workspace (Script | 9:16 Reel | Director Monitor) automatically.
    window.scriptPanel?.show?.();
    window.directorMonitor?.show?.();
    window.timelineEditor?.show?.();
    window.reelifyShell?.mountPreviewControls?.();
    syncSplitLayout(true);
    requestAnimationFrame(() => syncSplitLayout(true));
    setTimeout(() => syncSplitLayout(true), 120);
    setPlayUI(playing);
    window.studioToast?.(autoPause ? "Ready to frame camera & write script!" : "Space: Play/Pause · Drag gold bar to scrub");
    lastMs = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function stopReel() {
    if (recorder && recorder.state === "recording") {
      try { recorder.stop(); } catch {}
    }
    active = false;
    playing = false;
    stopVoice();
    cancelAnimationFrame(rafId);
    hero.visible = false;
    reelBench.visible = false;
    camOp.visible = false;
    window.autoProps?.hide?.();
    window.propFactory?.hide?.();
    window.polyHaven?.hideSceneModels?.();
    window.propPbr?.hide?.();
    window.sceneProps?.hide?.();
    window.scriptPanel?.hide?.();
    window.fxStudio?.close?.();
    window.timelineEditor?.hide?.();
    document.body.classList.remove("reel-active", "reel-split", "reel-tl-open");
    mask.hidden = true;
    bar.hidden = true;
    barRight.hidden = true;
    cam.clearViewOffset();
    if (typeof ctrl !== "undefined") ctrl.enabled = true;
    cam.fov = savedFov;
    cam.updateProjectionMatrix();
    if (typeof dirty !== "undefined") dirty = true;
  }

  function setPlayUI(isPlaying) {
    btnPlay.innerHTML = isPlaying ? ICON_PAUSE : ICON_PLAY;
    btnPlay.title = isPlaying ? "Pause (Space / K)" : "Play (Space / K)";
    btnPlay.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  }

  function togglePlay() {
    playing = !playing;
    setPlayUI(playing);
    if (!playing) {
      try { window.reelVoiceHook?.pause?.(); } catch {}
    } else if (tSec >= TOTAL) {
      tSec = 0;
      lastSfxScene = -1;
    } else {
      lastSfxScene = -1;
    }
    lastMs = performance.now();
  }

  function prevScene() {
    const cur = SCENES.findIndex((x) => tSec < x.end);
    const activeIdx = cur === -1 ? SCENES.length - 1 : cur;
    const idx = Math.max(0, activeIdx - 1);
    tSec = SCENES[idx].start;
    lastSfxScene = -1;
    renderAt(tSec);
  }

  function nextScene() {
    const cur = SCENES.findIndex((x) => tSec < x.end);
    const activeIdx = cur === -1 ? SCENES.length - 1 : cur;
    const idx = Math.min(SCENES.length - 1, activeIdx + 1);
    tSec = SCENES[idx].start;
    lastSfxScene = -1;
    renderAt(tSec);
  }

  function seekDelta(delta) {
    tSec = Math.max(0, Math.min(TOTAL, tSec + delta));
    lastSfxScene = -1;
    renderAt(tSec);
  }

  if (progressWrap) {
    let scrubbing = false;
    const scrubTo = (clientX) => {
      const rect = progressWrap.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      tSec = frac * TOTAL;
      lastSfxScene = -1;
      renderAt(tSec);
    };
    progressWrap.addEventListener("pointerdown", (e) => {
      scrubbing = true;
      if (progressFill) progressFill.style.transition = "none";
      try { progressWrap.setPointerCapture(e.pointerId); } catch {}
      scrubTo(e.clientX);
    });
    progressWrap.addEventListener("pointermove", (e) => {
      if (scrubbing) scrubTo(e.clientX);
    });
    progressWrap.addEventListener("pointerup", (e) => {
      scrubbing = false;
      if (progressFill) progressFill.style.transition = "";
      try { progressWrap.releasePointerCapture(e.pointerId); } catch {}
    });
  }

  // Video keyboard shortcuts inside Reel mode (Space/K play/pause, ←/→/J/L seek, Shift+←/→ scenes, R restart, M mute, Esc exit).
  addEventListener("keydown", (e) => {
    if (!active) return;
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) {
      return;
    }
    if (e.code === "Space" || e.key === " " || e.key === "k" || e.key === "K") {
      e.preventDefault();
      e.stopPropagation();
      togglePlay();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (e.shiftKey) prevScene();
      else seekDelta(-2);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (e.shiftKey) nextScene();
      else seekDelta(2);
    } else if (e.key === "j" || e.key === "J") {
      e.preventDefault();
      seekDelta(-2);
    } else if (e.key === "l" || e.key === "L") {
      e.preventDefault();
      seekDelta(2);
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      tSec = 0;
      lastSfxScene = -1;
      playing = true;
      setPlayUI(true);
    } else if (e.key === "m" || e.key === "M") {
      e.preventDefault();
      document.getElementById("rbMute")?.click();
    } else if (e.key === "Escape") {
      // Do NOT kick user out of Reel Mode if they're exiting Fullscreen or closing a popover menu!
      if (document.fullscreenElement || window.reelifyShell?.isMenuOpen?.()) return;
      if (window.reelifyDesktop?.isFullscreen) {
        window.reelifyDesktop.isFullscreen().then((isFs) => {
          if (isFs) window.reelifyDesktop.exitFullscreen();
          else stopReel();
        });
        return;
      }
      e.preventDefault();
      stopReel();
    }
  }, true);

  btnPlay.onclick = togglePlay;
  document.getElementById("rbBack").onclick = () => seekDelta(-2);
  document.getElementById("rbFwd").onclick = () => seekDelta(2);
  document.getElementById("rbMute").onclick = (e) => {
    voiceMuted = !voiceMuted;
    e.currentTarget.textContent = voiceMuted ? "Muted" : "Audio On";
    if (voiceMuted) stopVoice();
    else if (playing) lastSfxScene = -1;
  };
  document.getElementById("rbRestart").onclick = () => {
    tSec = 0;
    lastSfxScene = -1;
    playing = true;
    setPlayUI(true);
  };
  document.getElementById("rbPrev").onclick = prevScene;
  document.getElementById("rbNext").onclick = nextScene;
  document.getElementById("rbSpeed").onclick = (e) => {
    const speeds = [0.5, 1.0, 1.5, 2.0];
    playbackSpeed = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
    e.currentTarget.textContent = `${playbackSpeed.toFixed(1)}× Speed`;
    try { window.reelVoiceHook?.setRate?.(playbackSpeed); } catch {}
    window.studioToast?.(`Speed: ${playbackSpeed.toFixed(1)}×`);
  };
  document.getElementById("rbKeys").onclick = () => {
    window.studioToast?.("Space: Play/Pause · ←/→: ±2s · Shift+←/→: Scene · R: Restart · M: Mute · Esc: Exit", 3800);
  };
  document.getElementById("rbDir").onclick = (e) => {
    const fx = document.getElementById("fxPanel");
    if (fx && !fx.hidden) {
      window.fxStudio?.close?.();
      window.directorMonitor?.show?.();
    } else {
      window.directorMonitor?.toggle();
    }
    const dm = document.getElementById("directorMonitor");
    e.currentTarget.classList.toggle("active", Boolean(dm && !dm.hidden));
    document.getElementById("rbFx")?.classList.remove("active");
    syncSplitLayout(true);
  };
  document.getElementById("rbFx").onclick = (e) => {
    const p = document.getElementById("fxPanel");
    const opening = Boolean(p && p.hidden);
    if (opening) window.fxStudio?.open();
    else window.fxStudio?.close();
    e.currentTarget.classList.toggle("active", opening);
    const dm = document.getElementById("directorMonitor");
    document.getElementById("rbDir")?.classList.toggle("active", Boolean(dm && !dm.hidden));
    syncSplitLayout(true);
  };
  document.getElementById("rbDay").onclick = () => {
    document.getElementById("dusk")?.click();
  };
  document.getElementById("rbExit").onclick = stopReel;

  function resetRecButtons() {
    recMode = null;
    recEndSec = null;
    if (btnRec) {
      btnRec.innerHTML = "● All";
      btnRec.classList.remove("recording");
    }
    if (btnRecScene) {
      btnRecScene.innerHTML = "● Sc";
      btnRecScene.classList.remove("recording");
    }
  }

  // ---- True Native-Resolution 9:16 Export Compositor (720p / 1080p / 2K / 4K) ----
  // While recording, temporarily renders Three.js natively at targetW×targetH (ZERO crop upscaling!)
  // and burns in vector-crisp 4–5 word subtitles (with yellow *word* highlights) + black flash + end card.
  let REC_W = 1080;
  let REC_H = 1920;
  let recCanvas = null;
  let recCtx = null;
  let savedGlState = null;

  function ensureRecCanvas(w = 1080, h = 1920) {
    REC_W = w;
    REC_H = h;
    if (!recCanvas) {
      recCanvas = document.createElement("canvas");
      recCtx = recCanvas.getContext("2d", { alpha: false });
    }
    if (recCanvas.width !== w || recCanvas.height !== h) {
      recCanvas.width = w;
      recCanvas.height = h;
    }
    return recCanvas;
  }

  function enterNativeExportMode(w, h) {
    if (!gl || savedGlState) return;
    savedGlState = {
      pixelRatio: gl.getPixelRatio(),
      size: gl.getSize(new T.Vector2()),
      aspect: cam.aspect,
      view: cam.view ? { ...cam.view } : null,
    };
    window.__reelExportLock = true;
    cam.clearViewOffset();
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    gl.setPixelRatio(1);
    gl.setSize(w, h, false);
    if (typeof night !== "undefined" && night.fit) night.fit(h);
  }

  function exitNativeExportMode() {
    window.__reelExportLock = false;
    if (!gl || !savedGlState) return;
    const st = savedGlState;
    savedGlState = null;
    gl.setPixelRatio(st.pixelRatio);
    gl.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    splitDirty = true;
    if (active) syncSplitLayout(true);
    if (typeof dirty !== "undefined") dirty = true;
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawBurnedSubtitles(ctx, sc, u) {
    const st = window.subtitleStyles?.getActive?.() || {
      font: "'Inter', Arial, sans-serif",
      fontSize: 53,
      weight: 800,
      italic: false,
      align: "center",
      upper: false,
      sizeMul: 1,
      lineSpacing: 1.2,
      showPunct: true,
      color: "#ffffff",
      markColor: "#ffe36b",
      outlineOn: true,
      outlineColor: "#000000",
      outlineW: 10,
      shadowOn: true,
      shadowColor: "#000000",
      shadowBlur: 14,
      shX: 3,
      shY: 3,
      bgOn: false,
      bgRgba: "",
      bgStyle: "fit",
      bgPadX: 16,
      bgPadY: 8,
      bgRadius: 10,
      wordAnim: "highlight",
      posX: 50,
      posY: 82,
      rotate: 0,
      randomRotate: false,
      emoji: "",
    };
    const { chunk, activeWordIdx, chunkKey } = getActiveSubChunkData(sc.line, u);
    if (!chunk.length) return;

    const cleanW = (w) => (st.showPunct !== false ? w : w.replace(/[.,!?;:"'()…]+/g, ""));
    const words = chunk
      .map((tk, i) => {
        let w = cleanW(tk.w);
        if (st.upper) w = w.toUpperCase();
        return {
          w,
          hidden: st.wordAnim === "reveal" && i > activeWordIdx,
          active: (st.wordAnim === "karaoke" || st.wordAnim === "scale") && i === activeWordIdx,
          mark: (st.wordAnim === "karaoke" || st.wordAnim === "scale") ? i === activeWordIdx : tk.mark,
        };
      })
      .filter((x) => x.w);
    if (!words.length) return;
    if (st.emoji) words.unshift({ w: st.emoji, hidden: false, active: false, mark: false });

    const s = REC_H / 1920;
    const fontScale = (st.fontSize || 53) / 53;
    const fontSize = Math.round(58 * (st.sizeMul || 1) * fontScale * s);
    ctx.save();
    ctx.font = `${st.italic ? "italic " : ""}${st.weight || 800} ${fontSize}px ${st.font}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;

    const maxLineW = REC_W * 0.86;
    const spaceW = ctx.measureText(" ").width;
    const lines = [];
    let curLine = [];
    let curW = 0;
    for (const tk of words) {
      const wWidth = ctx.measureText(tk.w).width;
      const needed = curLine.length ? spaceW + wWidth : wWidth;
      if (curLine.length && curW + needed > maxLineW) {
        lines.push({ words: curLine, width: curW });
        curLine = [{ ...tk, wWidth }];
        curW = wWidth;
      } else {
        curLine.push({ ...tk, wWidth });
        curW += needed;
      }
    }
    if (curLine.length) lines.push({ words: curLine, width: curW });

    const lineH = fontSize * (st.lineSpacing || 1.2);
    const blockH = lines.length * lineH;
    const anchorX = REC_W * ((st.posX ?? 50) / 100);
    const anchorY = REC_H * ((st.posY ?? 82) / 100);
    const rotDeg = st.randomRotate
      ? ((chunkKey.charCodeAt(0) * 13 + sc.id * 7) % 9) - 4
      : (st.rotate || 0);

    ctx.translate(anchorX, anchorY);
    if (rotDeg) ctx.rotate((rotDeg * Math.PI) / 180);

    let y = -blockH / 2 + lineH / 2;
    const padX = Math.round((st.bgPadX || 16) * 1.45 * s);
    const padY = Math.round((st.bgPadY || 8) * 1.35 * s);
    const rad = Math.round((st.bgRadius || 10) * 1.5 * s);

    if (st.bgOn && st.bgRgba && st.bgStyle === "full") {
      ctx.save();
      ctx.fillStyle = st.bgRgba;
      drawRoundRect(ctx, -REC_W * 0.46, -blockH / 2 - padY, REC_W * 0.92, blockH + padY * 2, rad);
      ctx.fill();
      ctx.restore();
    }

    for (const ln of lines) {
      let x = st.align === "left" ? -REC_W * 0.42 : st.align === "right" ? REC_W * 0.42 - ln.width : -ln.width / 2;
      if (st.bgOn && st.bgRgba && st.bgStyle === "fit") {
        ctx.save();
        ctx.fillStyle = st.bgRgba;
        drawRoundRect(ctx, x - padX, y - fontSize * 0.58 - padY * 0.4, ln.width + padX * 2, fontSize * 1.16 + padY * 0.8, rad);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < ln.words.length; i++) {
        const tk = ln.words[i];
        if (st.bgOn && st.bgRgba && st.bgStyle === "word" && tk.active) {
          ctx.save();
          ctx.fillStyle = st.bgRgba;
          drawRoundRect(ctx, x - padX * 0.5, y - fontSize * 0.58, tk.wWidth + padX, fontSize * 1.16, rad * 0.8);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = tk.hidden ? 0.22 : 1;
        if (st.outlineOn && st.outlineW > 0) {
          ctx.lineWidth = Math.max(2, Math.round(st.outlineW * s));
          ctx.strokeStyle = st.outlineColor || "#000000";
          if (st.shadowOn) {
            ctx.shadowColor = st.shadowColor || "#000000";
            ctx.shadowBlur = Math.round((st.shadowBlur || 10) * s);
            ctx.shadowOffsetX = Math.round((st.shX || 0) * s);
            ctx.shadowOffsetY = Math.round((st.shY || 0) * s);
          }
          ctx.strokeText(tk.w, x, y);
        } else if (st.shadowOn) {
          ctx.shadowColor = st.shadowColor || "#000000";
          ctx.shadowBlur = Math.round((st.shadowBlur || 10) * s);
          ctx.shadowOffsetX = Math.round((st.shX || 0) * s);
          ctx.shadowOffsetY = Math.round((st.shY || 0) * s);
        }
        ctx.fillStyle = tk.mark ? (st.markColor || "#ffe36b") : (st.color || "#ffffff");
        ctx.fillText(tk.w, x, y);
        ctx.restore();
        x += tk.wWidth + (i < ln.words.length - 1 ? spaceW : 0);
      }
      y += lineH;
    }
    ctx.restore();
  }

  function drawRecordFrame(sc, u, clamped) {
    const glCanvas = gl?.domElement;
    if (!glCanvas || !recCtx) return;

    recCtx.save();
    recCtx.filter = "none";
    recCtx.fillStyle = "#000000";
    recCtx.fillRect(0, 0, REC_W, REC_H);
    // Preserve live FX Studio color-grading CSS filter (contrast, saturate, etc.)!
    const liveFilter = getComputedStyle(glCanvas).filter;
    if (liveFilter && liveFilter !== "none") recCtx.filter = liveFilter;

    if (window.__reelExportLock) {
      // Native 1:1 full-resolution 9:16 WebGL buffer — ZERO crop upscaling!
      recCtx.drawImage(glCanvas, 0, 0, glCanvas.width, glCanvas.height, 0, 0, REC_W, REC_H);
    } else if (reelFrameEl) {
      const r = reelFrameEl.getBoundingClientRect();
      const gRect = glCanvas.getBoundingClientRect();
      const scaleX = glCanvas.width / Math.max(1, gRect.width);
      const scaleY = glCanvas.height / Math.max(1, gRect.height);
      const sx = Math.max(0, (r.left - gRect.left) * scaleX);
      const sy = Math.max(0, (r.top - gRect.top) * scaleY);
      const sw = Math.min(glCanvas.width - sx, r.width * scaleX);
      const sh = Math.min(glCanvas.height - sy, r.height * scaleY);
      recCtx.drawImage(glCanvas, sx, sy, sw, sh, 0, 0, REC_W, REC_H);
    }
    recCtx.restore();

    // Exact match to #reelFrame::after cinematic scrim + vignette
    const grad = recCtx.createLinearGradient(0, 0, 0, REC_H);
    grad.addColorStop(0, "rgba(5, 8, 15, 0.42)");
    grad.addColorStop(0.16, "rgba(5, 8, 15, 0)");
    grad.addColorStop(0.66, "rgba(5, 8, 15, 0)");
    grad.addColorStop(1, "rgba(5, 8, 15, 0.62)");
    recCtx.fillStyle = grad;
    recCtx.fillRect(0, 0, REC_W, REC_H);

    // Burn in active 4–5 word subtitles (matching live preview)
    if (sc) drawBurnedSubtitles(recCtx, sc, u);

    // Punchline black flash (e.g., S07 smash cut)
    const blkOp = parseFloat(blackEl?.style?.opacity || "0") || 0;
    if (blkOp > 0.01) {
      recCtx.fillStyle = `rgba(0,0,0,${Math.min(1, blkOp)})`;
      recCtx.fillRect(0, 0, REC_W, REC_H);
    }

    // Final REC STOPPED card
    if (clamped >= TOTAL - 0.65) {
      const s = REC_H / 1920;
      recCtx.fillStyle = "rgba(0,0,0,0.72)";
      recCtx.fillRect(0, 0, REC_W, REC_H);
      recCtx.font = `900 ${Math.round(66 * s)}px ui-monospace, monospace`;
      recCtx.fillStyle = "#ff4f4f";
      recCtx.textAlign = "center";
      recCtx.textBaseline = "middle";
      recCtx.fillText("■ REC STOPPED", REC_W / 2, REC_H / 2);
    }
  }

  function startRecording(mode = "all", targetSceneId = null) {
    if (recorder && recorder.state === "recording") {
      recorder.stop();
      return;
    }
    const glCanvas = gl?.domElement;
    if (!glCanvas) {
      window.studioToast?.("Canvas recording is not supported in this browser", 2600);
      return;
    }
    const preset = EXPORT_PRESETS[exportResKey] || EXPORT_PRESETS["1080p"];
    const outCanvas = ensureRecCanvas(preset.w, preset.h);
    if (!outCanvas.captureStream) {
      window.studioToast?.("Canvas recording is not supported in this browser", 2600);
      return;
    }
    if (!SCENES.length) return;
    const sc =
      mode === "scene"
        ? (targetSceneId ? SCENES.find((x) => x.id === targetSceneId) : getActiveScene()) || SCENES[0]
        : null;
    recMode = mode;
    recEndSec = sc ? sc.end : TOTAL;
    recFilename = sc
      ? `reelify_scene_${String(sc.id).padStart(2, "0")}_${exportResKey}.webm`
      : `reelify_studio_${exportResKey}.webm`;
    recChunks = [];
    ensureAudio();

    const startAt = sc ? sc.start : 0;
    if (!active) startReel(startAt, false);
    tSec = startAt;
    lastSfxScene = -1;
    playing = true;
    freeCam = false;
    if (typeof ctrl !== "undefined") ctrl.enabled = false;
    setPlayUI(true);

    // Switch Three.js renderer to true native targetW×targetH (e.g., 2160×3840 for 4K)!
    enterNativeExportMode(preset.w, preset.h);
    renderAt(startAt);
    drawRecordFrame(sc || SCENES[0], 0, startAt);

    const videoStream = outCanvas.captureStream(30);
    const tracks = [...videoStream.getVideoTracks()];
    if (audioDest?.stream) {
      tracks.push(...audioDest.stream.getAudioTracks());
    }
    const stream = new MediaStream(tracks);
    const mimeCandidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp9",
      "video/webm;codecs=av1,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
    try {
      recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: preset.bps,
        audioBitsPerSecond: 192000,
      });
    } catch (err) {
      exitNativeExportMode();
      resetRecButtons();
      playing = false;
      setPlayUI(false);
      window.studioToast?.(`Recorder error: ${err?.message || err}`, 3200);
      return;
    }
    recorder.ondataavailable = (e) => e.data.size && recChunks.push(e.data);
    recorder.onstop = async () => {
      exitNativeExportMode();
      const savedName = recFilename;
      const blob = new Blob(recChunks, { type: mime });
      resetRecButtons();
      playing = false;
      setPlayUI(false);

      // Inside native Reelify.exe: transcode straight to H.264 MP4 using RTX GPU (NVENC) / multi-core CPU FFmpeg!
      if (window.reelifyDesktop?.transcodeToMp4) {
        window.studioToast?.(`Encoding ${preset.label} MP4 on GPU/CPU…`, 6000);
        try {
          const ab = await blob.arrayBuffer();
          const res = await window.reelifyDesktop.transcodeToMp4(ab, savedName);
          if (res?.ok) {
            window.studioToast?.(`Exported MP4 (${res.encoder}) → ${res.path} ✓`, 4500);
            return;
          }
          window.studioToast?.(`MP4 fallback (${res?.error || "error"}), saving WebM…`, 2500);
        } catch (err) {
          window.studioToast?.(`MP4 encode error, saving WebM…`, 2500);
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = savedName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      window.studioToast?.(`Saved ${preset.label} (${preset.w}×${preset.h}) ${savedName} ✓`, 3000);
    };

    if (mode === "scene" && btnRecScene) {
      btnRecScene.innerHTML = "■ Stop";
      btnRecScene.classList.add("recording");
    } else if (btnRec) {
      btnRec.innerHTML = "■ Stop";
      btnRec.classList.add("recording");
    }
    window.studioToast?.(
      sc
        ? `Recording ${preset.label} S${String(sc.id).padStart(2, "0")} (${(sc.end - sc.start).toFixed(1)}s)...`
        : `Recording ${preset.label} full reel (${TOTAL.toFixed(1)}s)...`,
      2400,
    );
    recorder.start();
  }

  btnRec.onclick = () => startRecording("all");
  if (btnRecScene) btnRecScene.onclick = () => startRecording("scene");

  const launchBtn = document.getElementById("reelBtn");
  if (launchBtn) launchBtn.onclick = () => startReel();

  function setFreeCam(on) {
    freeCam = Boolean(on);
    if (typeof ctrl !== "undefined") {
      ctrl.enabled = freeCam;
      if (freeCam) {
        const sc = SCENES.find((x) => tSec >= x.start && tSec < x.end) || SCENES[0];
        const by = gY(sc.pos[0], sc.pos[1]);
        const d = cam.position.distanceTo(new T.Vector3(sc.pos[0], by + 1.35, sc.pos[1]));
        const yaw = Math.atan2(cam.position.x - sc.pos[0], cam.position.z - sc.pos[1]);
        ctrl.go({ x: sc.pos[0], z: sc.pos[1], yaw, tilt: 1.25, dist: Math.max(2.5, Math.min(40, d)) }, true);
      }
    }
    if (typeof dirty !== "undefined") dirty = true;
  }

  // ---- Real-Time Reel Studio Scene Store (Disk-Synced across Reelify.exe & Browser!) ----
  const STUDIO_KEY = "reelifyReelStudioScenes_v2";
  const DEFAULT_SCENES = SCENES.map((sc) => ({
    ...sc,
    pos: [...sc.pos],
  }));

  function recalcTimeline() {
    let cursor = 0;
    for (let i = 0; i < SCENES.length; i++) {
      const sc = SCENES[i];
      const oldId = sc.id;
      const newId = i + 1;
      sc.id = newId;
      // Keep auto-generated names & placeholder lines in sync when scenes are renumbered
      if (oldId !== newId) {
        if (/^Custom Location S\d+$/i.test(sc.name)) {
          sc.name = `Custom Location S${String(newId).padStart(2, "0")}`;
        }
        if (/^Scene \d+ dialogue — click here to write your \*script\*!$/i.test(sc.line)) {
          sc.line = `Scene ${newId} dialogue — click here to write your *script*!`;
        }
      }
      const dur = Math.max(0.5, Number((sc.dur ?? (sc.end - sc.start) ?? 4.0).toFixed(1)));
      sc.dur = dur;
      sc.start = Number(cursor.toFixed(1));
      cursor += dur;
      sc.end = Number(cursor.toFixed(1));
    }
    TOTAL = Number(cursor.toFixed(1));
    if (window.comedyReel) window.comedyReel.duration = TOTAL;
    if (tSec > TOTAL) tSec = TOTAL;
  }

  function getActiveScene() {
    return (
      SCENES.find((x) => tSec >= x.start && tSec < x.end) ||
      SCENES[SCENES.length - 1] ||
      SCENES[0]
    );
  }

  let _diskSaveTimer = null;
  function persistStudioScenes() {
    try {
      localStorage.setItem(STUDIO_KEY, JSON.stringify(SCENES));
    } catch {}
    // Mirror every edit directly to disk (studio-project.json) so Reelify.exe & browsers stay 100% synced!
    clearTimeout(_diskSaveTimer);
    _diskSaveTimer = setTimeout(() => {
      fetch("/api/studio-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenes: SCENES }),
      }).catch(() => {});
    }, 280);
  }

  function applyLoadedScenes(list) {
    if (!Array.isArray(list) || !list.length) return false;
    SCENES.splice(
      0,
      SCENES.length,
      ...list.map((d, idx) => ({
        id: Number(d.id) || idx + 1,
        name: String(d.name || `Scene ${idx + 1}`),
        start: Number(d.start) || 0,
        end: Number(d.end) || 4,
        dur: Number(d.dur) || Math.max(0.5, (Number(d.end) || 4) - (Number(d.start) || 0)),
        pos: Array.isArray(d.pos) ? [Number(d.pos[0]) || 0, Number(d.pos[1]) || 0] : [0, 0],
        face: Number.isFinite(d.face) ? d.face : 0,
        mood: d.mood || "reporter",
        line: String(d.line ?? ""),
        sfx: d.sfx || "doc",
        move: d.move || "aerial_in",
        ...(d.audioDur ? { audioDur: Number(d.audioDur) } : {}),
        ...(d.audioUrl ? { audioUrl: String(d.audioUrl) } : {}),
        ...(d.audioSig ? { audioSig: String(d.audioSig) } : {}),
        ...(d.eyeContact ? { eyeContact: true } : {}),
        ...(Number.isFinite(d.minCamDist) ? { minCamDist: Number(d.minCamDist) } : {}),
        ...(d.animAction ? { animAction: String(d.animAction) } : {}),
        ...(Array.isArray(d.autoProps) ? { autoProps: d.autoProps } : {}),
        ...(Array.isArray(d.autoPropCues) ? { autoPropCues: d.autoPropCues } : {}),
        ...(d.propOffsets && typeof d.propOffsets === "object" ? { propOffsets: d.propOffsets } : {}),
        ...(Array.isArray(d.libraryProps) ? { libraryProps: d.libraryProps } : {}),
        ...(Array.isArray(d.polyHavenProps) ? { polyHavenProps: d.polyHavenProps } : {}),
        ...(d.propsReaction ? { propsReaction: String(d.propsReaction) } : {}),
        ...(d.propsSummary ? { propsSummary: String(d.propsSummary) } : {}),
        ...(d.propsSig ? { propsSig: String(d.propsSig) } : {}),
        ...(d.autoDur === false ? { autoDur: false } : { autoDur: true }),
        ...(d.cineStyle ? { cineStyle: d.cineStyle } : {}),
        ...(d.customCam ? { customCam: d.customCam } : {}),
        ...(d.isCustomPlaced ? { isCustomPlaced: true } : {}),
      })),
    );
    recalcTimeline();
    try { localStorage.setItem(STUDIO_KEY, JSON.stringify(SCENES)); } catch {}
    window.scriptPanel?.rebuild?.();
    window.directorMonitor?.refreshScenes?.();
    window.timelineEditor?.render?.();
    if (active) renderAt(tSec);
    return true;
  }

  // Always hydrate from disk studio-project.json so Reelify.exe loads TODAY's exact Creator Voice project!
  fetch("/api/studio-project", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : fetch("assets/reel/studio-project.json?v=" + Date.now()).then((x) => (x.ok ? x.json() : null))))
    .then((data) => {
      if (data && Array.isArray(data.scenes) && data.scenes.length) {
        applyLoadedScenes(data.scenes);
        console.log(`[Reelify] Loaded ${data.scenes.length} latest scenes from studio-project.json`);
      }
    })
    .catch(() => {});

  function notifyScenesChanged() {
    recalcTimeline();
    persistStudioScenes();
    window.scriptPanel?.rebuild?.();
    window.directorMonitor?.refreshScenes?.();
    window.timelineEditor?.render?.();
    if (active) renderAt(tSec);
  }

  // Load saved full studio scenes list (or migrate older per-field storage keys once).
  try {
    const savedStudio = JSON.parse(localStorage.getItem(STUDIO_KEY) || "null");
    if (Array.isArray(savedStudio) && savedStudio.length > 0) {
      SCENES.splice(
        0,
        SCENES.length,
        ...savedStudio.map((d, idx) => ({
          id: Number(d.id) || idx + 1,
          name: String(d.name || `Scene ${idx + 1}`),
          start: Number(d.start) || 0,
          end: Number(d.end) || 4,
          dur: Number(d.dur) || Math.max(0.5, (Number(d.end) || 4) - (Number(d.start) || 0)),
          pos: Array.isArray(d.pos) ? [Number(d.pos[0]) || 0, Number(d.pos[1]) || 0] : [0, 0],
          face: Number.isFinite(d.face) ? d.face : 0,
          mood: d.mood || "reporter",
          line: String(d.line ?? ""),
          sfx: d.sfx || "doc",
          move: d.move || "aerial_in",
          ...(d.audioDur ? { audioDur: Number(d.audioDur) } : {}),
          ...(d.audioUrl ? { audioUrl: String(d.audioUrl) } : {}),
          ...(d.audioSig ? { audioSig: String(d.audioSig) } : {}),
          ...(d.eyeContact ? { eyeContact: true } : {}),
        ...(Number.isFinite(d.minCamDist) ? { minCamDist: Number(d.minCamDist) } : {}),
          ...(d.animAction ? { animAction: String(d.animAction) } : {}),
          ...(Array.isArray(d.autoProps) ? { autoProps: d.autoProps } : {}),
          ...(Array.isArray(d.autoPropCues) ? { autoPropCues: d.autoPropCues } : {}),
          ...(d.propOffsets && typeof d.propOffsets === "object" ? { propOffsets: d.propOffsets } : {}),
          ...(Array.isArray(d.libraryProps) ? { libraryProps: d.libraryProps } : {}),
          ...(Array.isArray(d.polyHavenProps) ? { polyHavenProps: d.polyHavenProps } : {}),
          ...(d.propsReaction ? { propsReaction: String(d.propsReaction) } : {}),
          ...(d.propsSummary ? { propsSummary: String(d.propsSummary) } : {}),
          ...(d.propsSig ? { propsSig: String(d.propsSig) } : {}),
          ...(d.autoDur === false ? { autoDur: false } : { autoDur: true }),
          ...(d.cineStyle ? { cineStyle: d.cineStyle } : {}),
          ...(d.customCam ? { customCam: d.customCam } : {}),
          ...(d.isCustomPlaced ? { isCustomPlaced: true } : {}),
        })),
      );
    } else {
      const savedStyles = JSON.parse(localStorage.getItem("reelifyCineStyles") || "{}");
      const savedPos = JSON.parse(localStorage.getItem("reelifyCustomScenes") || "{}");
      const savedScript = JSON.parse(localStorage.getItem("reelifyCustomScript") || "{}");
      for (const sc of SCENES) {
        if (savedStyles[sc.id]) sc.cineStyle = savedStyles[sc.id];
        if (savedScript[sc.id]) sc.line = savedScript[sc.id];
        const d = savedPos[sc.id];
        if (d && Array.isArray(d.pos)) {
          sc.pos = d.pos;
          if (Number.isFinite(d.face)) sc.face = d.face;
          if (d.mood) sc.mood = d.mood;
          if (d.cineStyle) sc.cineStyle = d.cineStyle;
          if (d.customCam) sc.customCam = d.customCam;
          sc.isCustomPlaced = true;
        }
      }
    }
  } catch {}
  recalcTimeline();

  function captureCamSnap() {
    const dir = new T.Vector3();
    cam.getWorldDirection(dir);
    const look = cam.position.clone().addScaledVector(dir, 10);
    return {
      pos: [
        Number(cam.position.x.toFixed(2)),
        Number(cam.position.y.toFixed(2)),
        Number(cam.position.z.toFixed(2)),
      ],
      look: [
        Number(look.x.toFixed(2)),
        Number(look.y.toFixed(2)),
        Number(look.z.toFixed(2)),
      ],
      fov: Math.round(cam.fov),
    };
  }

  function addScene(opts = {}) {
    const pose =
      opts.pose ||
      (typeof game !== "undefined" && game.getPlayerPose?.()) ||
      null;
    const baseSc = getActiveScene();
    const pos = pose
      ? [Number(pose.x.toFixed(2)), Number(pose.z.toFixed(2))]
      : baseSc
        ? [Number(baseSc.pos[0].toFixed(2)), Number(baseSc.pos[1].toFixed(2))]
        : [0, 0];
    const face = pose ? Number(pose.face.toFixed(3)) : baseSc?.face || 0;
    const nextId = SCENES.length + 1;
    const initLine = opts.line || `Scene ${nextId} dialogue — click here to write your *script*!`;
    const autoDurSec = Number.isFinite(opts.dur)
      ? Number(opts.dur)
      : estimateSceneDuration({ line: initLine, audioDur: opts.audioDur });
    const newSc = {
      id: nextId,
      name: opts.name || `Custom Location S${String(nextId).padStart(2, "0")}`,
      start: TOTAL,
      end: TOTAL + autoDurSec,
      dur: autoDurSec,
      autoDur: true,
      ...(Number.isFinite(opts.audioDur) ? { audioDur: Number(opts.audioDur) } : {}),
      pos,
      face,
      mood: pose?.sitting ? "reporter_sit" : opts.mood || "reporter",
      line: initLine,
      sfx: opts.sfx || "comedy",
      move: "custom_cam",
      isCustomPlaced: true,
      ...(opts.cineStyle ? { cineStyle: opts.cineStyle } : {}),
      ...(opts.customCam ? { customCam: opts.customCam } : {}),
    };
    SCENES.push(newSc);
    notifyScenesChanged();
    if (!active) {
      startReel(newSc.start + 0.05, true);
    } else {
      tSec = newSc.start + 0.05;
      playing = false;
      setPlayUI(false);
      lastSfxScene = -1;
      renderAt(tSec);
    }
    window.studioToast?.(`Added S${String(newSc.id).padStart(2, "0")} at dropped location ✓`, 2200);
    return newSc;
  }

  function deleteScene(sceneId) {
    if (SCENES.length <= 1) {
      window.studioToast?.("Keep at least 1 scene in the studio", 1800);
      return false;
    }
    const idx = SCENES.findIndex((x) => x.id === sceneId);
    if (idx === -1) return false;
    SCENES.splice(idx, 1);
    notifyScenesChanged();
    const target = SCENES[Math.min(idx, SCENES.length - 1)];
    if (target) {
      tSec = target.start + 0.05;
      lastSfxScene = -1;
      if (active) renderAt(tSec);
    }
    window.studioToast?.(`Deleted S${String(sceneId).padStart(2, "0")} · Renumbered 1–${SCENES.length}`);
    return true;
  }

  function setSceneDuration(sceneId, dur, isManual = true) {
    const sc = SCENES.find((x) => x.id === sceneId);
    if (!sc) return false;
    const clampedDur = Math.max(0.5, Math.min(60, Number(dur) || sc.dur || 4.0));
    sc.dur = Number(clampedDur.toFixed(1));
    sc.autoDur = !isManual;
    notifyScenesChanged();
    return true;
  }

  function setSceneAudio(sceneId, audioDurSec, audioUrl = "", audioSig = "") {
    const sc = SCENES.find((x) => x.id === sceneId);
    if (!sc || !Number.isFinite(audioDurSec) || audioDurSec <= 0) return false;
    sc.audioDur = Number(audioDurSec.toFixed(2));
    if (audioUrl) {
      sc.audioUrl = String(audioUrl);
      voiceElCache.delete(sc.audioUrl);
    }
    if (audioSig) sc.audioSig = String(audioSig);
    sc.autoDur = true;
    sc.dur = estimateSceneDuration(sc);
    notifyScenesChanged();
    return true;
  }

  function autoTimeAllScenes() {
    for (const sc of SCENES) {
      sc.autoDur = true;
      sc.dur = estimateSceneDuration(sc);
    }
    notifyScenesChanged();
    window.studioToast?.(`Auto-timed ${SCENES.length} scenes · ${TOTAL.toFixed(1)}s total ✓`);
  }

  function updateSceneMeta(sceneId, patch = {}) {
    const sc = SCENES.find((x) => x.id === sceneId);
    if (!sc) return false;
    if (typeof patch.name === "string") sc.name = patch.name.trim() || sc.name;
    let durChanged = false;
    if (typeof patch.line === "string") {
      sc.line = patch.line;
      if (sc.autoDur !== false) {
        const est = estimateSceneDuration(sc);
        if (Math.abs(est - sc.dur) >= 0.05) {
          sc.dur = est;
          durChanged = true;
        }
      }
    }
    if (typeof patch.mood === "string") sc.mood = patch.mood;
    if (Number.isFinite(patch.audioDur) && patch.audioDur > 0) {
      sc.audioDur = Number(patch.audioDur.toFixed(2));
      sc.dur = estimateSceneDuration(sc);
      sc.autoDur = true;
      durChanged = true;
    }
    if (Number.isFinite(patch.dur)) {
      sc.dur = Math.max(0.5, Math.min(60, Number(patch.dur.toFixed(1))));
      sc.autoDur = false;
      durChanged = true;
    }
    if (durChanged) {
      recalcTimeline();
      window.scriptPanel?.refreshLabels?.();
      window.directorMonitor?.refreshScenes?.();
      if (active) renderAt(tSec);
    }
    persistStudioScenes();
    return true;
  }

  function saveCurrentShot() {
    const sc = getActiveScene();
    if (!sc) return false;
    sc.customCam = captureCamSnap();
    persistStudioScenes();
    return true;
  }

  function saveScene(sceneId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    if (freeCam) {
      sc.customCam = captureCamSnap();
    }
    persistStudioScenes();
    window.scriptPanel?.refreshLabels?.();
    window.directorMonitor?.refreshScenes?.();
    window.studioToast?.(`Saved S${String(sc.id).padStart(2, "0")} — ready for next scene!`, 2000);
    return true;
  }

  function resetAllScenes() {
    localStorage.removeItem(STUDIO_KEY);
    localStorage.removeItem("reelifyCineStyles");
    localStorage.removeItem("reelifyCustomScenes");
    localStorage.removeItem("reelifyCustomScript");
    SCENES.splice(
      0,
      SCENES.length,
      ...DEFAULT_SCENES.map((sc) => ({ ...sc, pos: [...sc.pos] })),
    );
    notifyScenesChanged();
    tSec = 0;
    lastSfxScene = -1;
    if (active) renderAt(0);
    window.studioToast?.("Restored default 11 Reelify Studio scenes");
  }

  function addLibraryProp(sceneId, propId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc || !propId) return false;
    if (!Array.isArray(sc.libraryProps)) sc.libraryProps = [];
    if (sc.libraryProps.length >= 6) {
      window.studioToast?.("Max 6 library props per scene (keeps 9:16 clean!)", 2200);
      return false;
    }
    if (!sc.libraryProps.includes(propId)) sc.libraryProps.push(propId);
    persistStudioScenes();
    if (active) renderAt(tSec);
    return true;
  }

  function removeLibraryProp(sceneId, propId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc || !Array.isArray(sc.libraryProps)) return false;
    sc.libraryProps = sc.libraryProps.filter((id) => id !== propId);
    persistStudioScenes();
    if (active) renderAt(tSec);
    return true;
  }

  function clearLibraryProps(sceneId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    delete sc.libraryProps;
    persistStudioScenes();
    window.propFactory?.hide?.();
    if (active) renderAt(tSec);
    return true;
  }

  function addPolyHavenProp(sceneId, modelId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc || !modelId) return false;
    if (!Array.isArray(sc.polyHavenProps)) sc.polyHavenProps = [];
    if (sc.polyHavenProps.length >= 4) {
      window.studioToast?.("Max 4 scanned Poly Haven models per scene!", 2000);
      return false;
    }
    if (!sc.polyHavenProps.includes(modelId)) sc.polyHavenProps.push(modelId);
    persistStudioScenes();
    if (active) renderAt(tSec);
    return true;
  }

  function removePolyHavenProp(sceneId, modelId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc || !Array.isArray(sc.polyHavenProps)) return false;
    sc.polyHavenProps = sc.polyHavenProps.filter((id) => id !== modelId);
    persistStudioScenes();
    if (active) renderAt(tSec);
    return true;
  }

  function setSceneProps(sceneId, props, reaction, summary, propsSig = "", propCues = null) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    sc.autoProps = Array.isArray(props) ? props : [];
    if (Array.isArray(propCues) && propCues.length) sc.autoPropCues = propCues;
    else delete sc.autoPropCues;
    sc.propsReaction = reaction || "explain";
    sc.propsSummary = String(summary || "");
    if (propsSig) sc.propsSig = String(propsSig);
    persistStudioScenes();
    if (active) renderAt(tSec);
    return true;
  }

  function clearSceneProps(sceneId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    delete sc.autoProps;
    delete sc.autoPropCues;
    delete sc.propOffsets;
    delete sc.propsReaction;
    delete sc.propsSummary;
    delete sc.propsSig;
    persistStudioScenes();
    window.autoProps?.hide?.();
    if (active) renderAt(tSec);
    window.studioToast?.(`Cleared props on S${String(sc.id).padStart(2, "0")}`);
    return true;
  }

  function setAnimAction(sceneId, actionKey) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    if (actionKey && heroActions.has(actionKey)) sc.animAction = actionKey;
    else delete sc.animAction;
    persistStudioScenes();
    if (active) renderAt(tSec);
    window.studioToast?.(
      `S${String(sc.id).padStart(2, "0")} action: ${sc.animAction ? sc.animAction.replace("_", " ") : "Auto (Mood)"}`,
      1600,
    );
    return true;
  }

  function setEyeContact(sceneId, on) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    sc.eyeContact = Boolean(on);
    persistStudioScenes();
    window.directorMonitor?.refreshScenes?.();
    if (active) renderAt(tSec);
    window.studioToast?.(
      `S${String(sc.id).padStart(2, "0")} eye contact: ${sc.eyeContact ? "ON 👁" : "OFF"}`,
      1600,
    );
    return true;
  }

  function setSceneStyle(styleId, sceneId) {
    const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
    if (!sc) return false;
    if (styleId) {
      sc.cineStyle = styleId;
      delete sc.customCam;
    } else {
      delete sc.cineStyle;
    }
    persistStudioScenes();
    freeCam = false;
    if (typeof ctrl !== "undefined") ctrl.enabled = false;
    if (active) renderAt(tSec);
    return true;
  }

  function applyStyleToAll(styleId) {
    for (const sc of SCENES) {
      if (styleId) {
        sc.cineStyle = styleId;
        delete sc.customCam;
      } else {
        delete sc.cineStyle;
      }
    }
    persistStudioScenes();
    freeCam = false;
    if (typeof ctrl !== "undefined") ctrl.enabled = false;
    if (active) renderAt(tSec);
  }

  function assignDroppedToScene(sceneId, pose, styleId, camSnap) {
    const sc = SCENES.find((x) => x.id === sceneId);
    if (!sc || !pose) return false;
    sc.pos = [Number(pose.x.toFixed(2)), Number(pose.z.toFixed(2))];
    sc.face = Number(pose.face.toFixed(3));
    if (pose.sitting) sc.mood = "reporter_sit";
    sc.isCustomPlaced = true;
    if (styleId) {
      sc.cineStyle = styleId;
      delete sc.customCam;
    } else if (camSnap) {
      sc.customCam = camSnap;
      delete sc.cineStyle;
    }
    notifyScenesChanged();
    freeCam = false;
    if (typeof ctrl !== "undefined") ctrl.enabled = false;
    if (active) renderAt(tSec);
    return true;
  }

  function resetScenePos(sceneId) {
    const sc = SCENES.find((x) => x.id === sceneId);
    const def = DEFAULT_SCENES.find((x) => x.id === sceneId);
    if (!sc || !def) return false;
    sc.pos = [...def.pos];
    sc.face = def.face;
    sc.mood = def.mood;
    sc.move = def.move;
    delete sc.customCam;
    delete sc.cineStyle;
    delete sc.isCustomPlaced;
    notifyScenesChanged();
    freeCam = false;
    if (typeof ctrl !== "undefined") ctrl.enabled = false;
    if (active) renderAt(tSec);
    return true;
  }

  // Scout Mode floating "Shoot Scene Here" button → opens Studio straight at the dropped character!
  shootHereBtn.onclick = () => {
    const pose = typeof game !== "undefined" && game.getPlayerPose?.();
    if (!pose) {
      startReel();
      return;
    }
    const camSnap = captureCamSnap();
    addScene({
      pose,
      customCam: camSnap,
      name: `Scouted Spot (${pose.x.toFixed(0)}, ${pose.z.toFixed(0)})`,
      line: "Write your *scene dialogue* here...",
    });
  };

  window.comedyReel = {
    play: startReel,
    stop: stopReel,
    seek: (sec) => {
      tSec = Math.max(0, Math.min(TOTAL, sec));
      lastSfxScene = -1;
      renderAt(tSec);
    },
    setFreeCam,
    isFreeCam: () => freeCam,
    saveCurrentShot,
    saveScene,
    saveAllScenes: () => {
      persistStudioScenes();
      window.studioToast?.(`All ${SCENES.length} scenes saved ✓`);
    },
    addScene,
    deleteScene,
    setSceneDuration,
    setSceneAudio,
    autoTimeAllScenes,
    estimateSceneDuration,
    formatSubChunk,
    updateSceneMeta,
    resetAllScenes,
    recordScene: (sceneId) => startRecording("scene", sceneId),
    recordAll: () => startRecording("all"),
    getActiveScene,
    getCurrentTime: () => tSec,
    setSceneStyle,
    setEyeContact,
    setMinCamDist: (sceneId, dist) => {
      const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
      if (!sc) return false;
      const v = Math.max(0, Math.min(14, Number(dist) || 0));
      sc.minCamDist = Number(v.toFixed(1));
      // Immediately slide camera back live if user is currently in Free Orbit too!
      if (freeCam && v > 0.1 && hero) {
        const hx = hero.position.x, hy = hero.position.y + 1.25, hz = hero.position.z;
        const dx = cam.position.x - hx, dy = cam.position.y - hy, dz = cam.position.z - hz;
        const d = Math.hypot(dx, dy, dz);
        if (d < v) {
          const s = d > 0.001 ? v / d : 1;
          const nx = hx + (d > 0.001 ? dx * s : Math.sin(sc.face) * v);
          const nz = hz + (d > 0.001 ? dz * s : Math.cos(sc.face) * v);
          const ny = Math.max(gY(nx, nz) + 0.35, hy + (d > 0.001 ? dy * s : 0.35));
          cam.position.set(nx, ny, nz);
          cam.lookAt(hx, hy, hz);
        }
      }
      persistStudioScenes();
      if (active) renderAt(tSec);
      return true;
    },
    applyMinCamDistAll: (dist) => {
      const v = Number(Math.max(0, Math.min(14, Number(dist) || 0)).toFixed(1));
      for (const sc of SCENES) sc.minCamDist = v;
      persistStudioScenes();
      if (active) renderAt(tSec);
      window.studioToast?.(v > 0 ? `Min camera distance ${v.toFixed(1)}m locked on all ${SCENES.length} scenes ✓` : "Min camera lock cleared on all scenes", 2000);
      return true;
    },
    getMinCamDist: (sceneId) => {
      const sc = (sceneId ? SCENES.find((x) => x.id === sceneId) : null) || getActiveScene();
      return Number.isFinite(sc?.minCamDist) ? Number(sc.minCamDist) : 0;
    },
    setAnimAction,
    setSceneProps,
    clearSceneProps,
    addLibraryProp,
    removeLibraryProp,
    clearLibraryProps,
    addPolyHavenProp,
    removePolyHavenProp,
    seekTo: (sec) => {
      tSec = Math.max(0, Math.min(TOTAL, Number(sec) || 0));
      lastSfxScene = -1;
      if (active) renderAt(tSec);
    },
    getTotalDuration: () => TOTAL,
    ensurePropCues: (sceneId) => {
      const sc = SCENES.find((x) => x.id === sceneId);
      if (!sc) return [];
      if (!Array.isArray(sc.autoProps)) sc.autoProps = [];
      if (Array.isArray(sc.autoPropCues) && sc.autoPropCues.length) return sc.autoPropCues;
      const list = sc.autoProps.slice();
      const cues = window.autoProps?.resolveCues
        ? window.autoProps.resolveCues(sc, list)
        : list.map((key, idx) => {
            const startU = Math.min(0.75, (idx / Math.max(1, list.length)) * 0.72);
            return { key, startU: Number(startU.toFixed(2)), endU: Number(Math.min(1, startU + 0.28).toFixed(2)) };
          });
      sc.autoPropCues = cues.map((c) => ({ key: c.key, startU: Number(c.startU.toFixed(2)), endU: Number(c.endU.toFixed(2)) }));
      return sc.autoPropCues;
    },
    addPropCue: (sceneId, key, startU = 0.1, endU = 0.4) => {
      const sc = SCENES.find((x) => x.id === sceneId);
      if (!sc || !key) return false;
      if (!Array.isArray(sc.autoProps)) sc.autoProps = [];
      if (!sc.autoProps.includes(key)) sc.autoProps.push(key);
      if (!Array.isArray(sc.autoPropCues)) sc.autoPropCues = [];
      const sU = Math.max(0, Math.min(0.92, Number(startU) || 0));
      const eU = Math.max(sU + 0.06, Math.min(1, Number(endU) || sU + 0.28));
      sc.autoPropCues.push({ key, startU: Number(sU.toFixed(2)), endU: Number(eU.toFixed(2)) });
      persistStudioScenes();
      if (active) renderAt(tSec);
      return sc.autoPropCues.length - 1;
    },
    updatePropCue: (sceneId, cueIdx, patch) => {
      const sc = SCENES.find((x) => x.id === sceneId);
      if (!sc || !Array.isArray(sc.autoPropCues) || !sc.autoPropCues[cueIdx]) return false;
      const cue = sc.autoPropCues[cueIdx];
      const oldKey = cue.key;
      if (patch.key && patch.key !== oldKey) {
        cue.key = patch.key;
        if (!Array.isArray(sc.autoProps)) sc.autoProps = [];
        const i = sc.autoProps.indexOf(oldKey);
        if (i >= 0) sc.autoProps[i] = patch.key;
        else sc.autoProps.push(patch.key);
      }
      if (patch.startU !== undefined) cue.startU = Math.max(0, Math.min(0.94, Number(patch.startU)));
      if (patch.endU !== undefined) cue.endU = Math.max(cue.startU + 0.05, Math.min(1, Number(patch.endU)));
      persistStudioScenes();
      if (active) renderAt(tSec);
      return true;
    },
    removePropCue: (sceneId, cueIdx) => {
      const sc = SCENES.find((x) => x.id === sceneId);
      if (!sc || !Array.isArray(sc.autoPropCues) || !sc.autoPropCues[cueIdx]) return false;
      const [removed] = sc.autoPropCues.splice(cueIdx, 1);
      if (removed && !sc.autoPropCues.some((c) => c.key === removed.key)) {
        sc.autoProps = (sc.autoProps || []).filter((k) => k !== removed.key);
      }
      persistStudioScenes();
      if (active) renderAt(tSec);
      return true;
    },
    setPropOffset: (sceneId, key, patch) => {
      const sc = SCENES.find((x) => x.id === sceneId);
      if (!sc || !key) return false;
      if (!patch) {
        if (sc.propOffsets) delete sc.propOffsets[key];
      } else {
        if (!sc.propOffsets) sc.propOffsets = {};
        sc.propOffsets[key] = { ...(sc.propOffsets[key] || { dx: 0, dy: 0, dz: 0, scale: 1 }), ...patch };
      }
      persistStudioScenes();
      if (active) renderAt(tSec);
      return true;
    },
    clearSceneAudio: (sceneId) => {
      const sc = SCENES.find((x) => x.id === sceneId);
      if (!sc) return false;
      delete sc.audioUrl;
      delete sc.audioDur;
      delete sc.audioSig;
      persistStudioScenes();
      notifyScenesChanged();
      return true;
    },
    duplicateScene: (sceneId) => {
      const src = SCENES.find((x) => x.id === sceneId);
      if (!src) return false;
      addScene({
        pose: { x: src.pos[0], z: src.pos[1], ry: src.face },
        name: `${src.name} (Copy)`,
        line: src.line,
        styleId: src.cineStyle,
        customCam: src.customCam ? JSON.parse(JSON.stringify(src.customCam)) : undefined,
      });
      return true;
    },
    isReelActive: () => active,
    syncLayout: () => {
      splitDirty = true;
      if (active) syncSplitLayout(true);
      if (active) renderAt(tSec);
    },
    getAnimAction: (sceneId) => SCENES.find((x) => x.id === sceneId)?.animAction || "",
    getAnimActions: () => Object.keys(ANIM_CLIPS),
    getEyeContact: (sceneId) => Boolean(SCENES.find((x) => x.id === sceneId)?.eyeContact),
    getSceneStyle: (sceneId) => SCENES.find((x) => x.id === sceneId)?.cineStyle || "",
    setExportRes: (key) => {
      if (!EXPORT_PRESETS[key]) return false;
      exportResKey = key;
      localStorage.setItem("reelifyExportRes", key);
      if (rbResEl) rbResEl.value = key;
      const p = EXPORT_PRESETS[key];
      window.studioToast?.(`Export quality: ${p.label} (${p.w}×${p.h})`, 2000);
      return true;
    },
    getExportRes: () => exportResKey,
    applyStyleToAll,
    assignDroppedToScene,
    resetScenePos,
    duration: TOTAL,
    scenes: SCENES,
  };
})();
