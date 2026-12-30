// Modular Script-Aware 9:16-Safe 3D Prop Engine for Reelify Studio Reel Studio
// Spawns any combination of 18 comedy props strictly inside the vertical 9:16 frame
// (x ∈ [-0.58, +0.56]) with dynamic character reactions & Reelify Studio branding only.
(() => {
  if (typeof T === "undefined" || typeof s === "undefined") return;

  const mkM = (c, r = 0.65, m = 0.0, extra = {}) =>
    new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const popScale = (t) => {
    if (t <= 0) return 0.001;
    if (t >= 1) return 1;
    const c1 = 1.70158;
    return 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const makeCardTex = (w, h, drawFn) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tx = new T.CanvasTexture(c);
    tx.encoding = T.sRGBEncoding;
    return tx;
  };
  const mkBoard = (w, h, tex, x, y, z, ry = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    g.userData.noGlow = true;
    const frameMat = mkM(0xe6dec8, 0.72, 0.08);
    const body = new T.Mesh(new T.BoxGeometry(w + 0.022, h + 0.022, 0.018), frameMat);
    body.castShadow = true;
    body.userData.noGlow = true;
    const faceMat = new T.MeshBasicMaterial({ map: tex });
    const faceF = new T.Mesh(new T.PlaneGeometry(w, h), faceMat);
    faceF.position.z = 0.011;
    faceF.userData.noGlow = true;
    const faceB = new T.Mesh(new T.PlaneGeometry(w, h), faceMat);
    faceB.rotation.y = Math.PI;
    faceB.position.z = -0.011;
    faceB.userData.noGlow = true;
    g.add(body, faceF, faceB);
    return g;
  };
  const mkRoundedShape = (w, h, r) => {
    const sh = new T.Shape();
    const hw = w / 2, hh = h / 2;
    const rr = Math.min(r, hw * 0.9, hh * 0.9);
    sh.moveTo(-hw + rr, -hh);
    sh.lineTo(hw - rr, -hh);
    sh.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    sh.lineTo(hw, hh - rr);
    sh.quadraticCurveTo(hw, hh, hw - rr, hh);
    sh.lineTo(-hw + rr, hh);
    sh.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    sh.lineTo(-hw, -hh + rr);
    sh.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    return sh;
  };
  const mkStrut = (p1, p2, rad, mat) => {
    const a = new T.Vector3(p1[0], p1[1], p1[2]);
    const b = new T.Vector3(p2[0], p2[1], p2[2]);
    const dir = new T.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.001) return null;
    const mesh = new T.Mesh(new T.CylinderGeometry(rad, rad, len, 6), mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    return mesh;
  };

  const root = new T.Group();
  root.name = "ReelifyAutoPropsRoot";
  root.visible = false;
  s.add(root);

  const P = {};

  // 1. chai_stool (sculpted turned wooden stool + revolved terracotta kulhad + steam!)
  {
    const g = window.propFactory?.buildPropMesh
      ? window.propFactory.buildPropMesh({ archetype: "chai_stool", color: 0xb85e38, accent: 0x7c4d2b, scale: 1.0 })
      : new T.Group();
    g.position.set(-0.56, 0, 0.24);
    g.userData.steam = g.userData.anim?.steam || [];
    P.chai_stool = g;
    root.add(g);
  }

  // 2. back_marksheet (Reelify Studio)
  {
    const tx = makeCardTex(512, 640, (ctx) => {
      ctx.fillStyle = "#fdf8ea"; ctx.fillRect(0, 0, 512, 640);
      ctx.strokeStyle = "#1d3557"; ctx.lineWidth = 14; ctx.strokeRect(14, 14, 484, 612);
      ctx.fillStyle = "#1d3557"; ctx.fillRect(28, 28, 456, 86);
      ctx.fillStyle = "#ffe36b"; ctx.font = "900 34px Arial"; ctx.textAlign = "center";
      ctx.fillText("Reelify Studio", 256, 68);
      ctx.fillStyle = "#fff"; ctx.font = "700 20px Arial"; ctx.fillText("SEMESTER GRADE CARD", 256, 98);
      ctx.textAlign = "left"; ctx.font = "800 22px monospace";
      [["MATHS - II", "F (11/100)"], ["THERMO", "F (08/100)"], ["DSA LAB", "ABSENT"], ["ENGG. DRAW", "F (04/100)"], ["ATTENDANCE", "17% LOW"]].forEach(([a, b], i) => {
        ctx.fillStyle = "#111827"; ctx.fillText(a, 44, 170 + i * 54);
        ctx.fillStyle = "#b91c1c"; ctx.fillText(b, 272, 170 + i * 54);
      });
      ctx.save(); ctx.translate(256, 505); ctx.rotate(-0.16);
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 12; ctx.strokeRect(-155, -52, 310, 104);
      ctx.fillStyle = "#dc2626"; ctx.font = "900 78px Impact, Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("PASS!", 0, 2); ctx.restore();
    });
    P.back_marksheet = mkBoard(0.72, 0.9, tx, 0.52, 1.56, 0.28, -0.22);
    root.add(P.back_marksheet);
  }

  // 3. book_stack (sculpted hardcover volumes with curved spines, gold bands, cream pages & ribbon!)
  {
    const g = window.propFactory?.buildPropMesh
      ? window.propFactory.buildPropMesh({ archetype: "book_stack", color: 0x1d3557, accent: 0xf2c977, scale: 1.0 })
      : new T.Group();
    g.position.set(-0.56, 0, -0.34);
    P.book_stack = g;
    root.add(g);
  }

  // 4. backpack_shaheed (sculpted curved backpack + straps + bottle + "R.I.P. KITAB" tag!)
  {
    const g = window.propFactory?.buildPropMesh
      ? window.propFactory.buildPropMesh({ archetype: "backpack", color: 0x3b4d63, accent: 0x2a3647, scale: 1.0 })
      : new T.Group();
    g.position.set(0.5, 0, 0.12);
    const ripTx = makeCardTex(256, 160, (ctx) => {
      ctx.fillStyle = "#1f2937"; ctx.fillRect(0, 0, 256, 160);
      ctx.strokeStyle = "#f2c977"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 240, 144);
      ctx.fillStyle = "#ffe36b"; ctx.font = "900 38px Impact, Arial"; ctx.textAlign = "center";
      ctx.fillText("R.I.P.", 128, 66);
      ctx.fillStyle = "#fff"; ctx.font = "700 28px Arial"; ctx.fillText("KITAB ✝", 128, 114);
    });
    g.add(mkBoard(0.36, 0.22, ripTx, 0, 0.84, 0.02, -0.1));
    P.backpack_shaheed = g;
    root.add(g);
  }

  // 5. guru_halo (delicate double-ring golden mandala halo with crisp rays — NOT a fat beige torus!)
  {
    const g = new T.Group();
    g.position.set(0, 2.0, -0.2);
    g.userData.noGlow = true;
    const goldRing = new T.MeshStandardMaterial({
      color: 0xffd66b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
    });
    const inner = new T.Mesh(new T.TorusGeometry(0.30, 0.011, 10, 48), goldRing);
    const outer = new T.Mesh(new T.TorusGeometry(0.365, 0.009, 10, 48), goldRing);
    g.add(inner, outer);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rLen = i % 2 === 0 ? 0.09 : 0.055;
      const ray = new T.Mesh(new T.ConeGeometry(0.012, rLen, 5), goldRing);
      const rMid = 0.365 + rLen * 0.5;
      ray.position.set(Math.cos(a) * rMid, Math.sin(a) * rMid, 0);
      ray.rotation.z = a - Math.PI / 2;
      g.add(ray);
    }
    P.guru_halo = g;
    root.add(g);
  }

  // 6. banana_peel (sculpted curved TubeGeometry peels + detached dizzy stars attached cleanly to root!)
  const dizzyStars = new T.Group();
  dizzyStars.name = "BananaDizzyStars";
  dizzyStars.visible = false;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const st = new T.Mesh(new T.OctahedronGeometry(0.068, 0), new T.MeshBasicMaterial({ color: 0xffe600 }));
    st.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42);
    dizzyStars.add(st);
  }
  root.add(dizzyStars);

  {
    const g = window.propFactory?.buildPropMesh
      ? window.propFactory.buildPropMesh({ archetype: "banana_peel", color: 0xfacc15, accent: 0x713f12, scale: 1.0 })
      : new T.Group();
    g.position.set(0.06, 0.03, 0.46);
    g.userData.stars = dizzyStars;
    P.banana_peel = g;
    root.add(g);
  }

  // 7. AWARD_trophy (revolved LatheGeometry gold chalice + handles + plaque!)
  {
    const g = window.propFactory?.buildPropMesh
      ? window.propFactory.buildPropMesh({ archetype: "trophy_award", color: 0xffcf33, accent: 0x1f2937, scale: 1.0 })
      : new T.Group();
    g.position.set(0.54, 0, 0.04);
    g.rotation.y = -0.2;
    const tx = makeCardTex(256, 128, (ctx) => {
      ctx.fillStyle = "#16100a"; ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = "#f2c977"; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 244, 116);
      ctx.fillStyle = "#ffe36b"; ctx.font = "900 30px Arial"; ctx.textAlign = "center"; ctx.fillText("CREATOR AWARD", 128, 56);
      ctx.fillStyle = "#fff"; ctx.font = "700 22px monospace"; ctx.fillText("6× STREAK 🏆", 128, 94);
    });
    const pl = new T.Mesh(new T.PlaneGeometry(0.36, 0.18), new T.MeshBasicMaterial({ map: tx }));
    pl.position.set(0, 0.3, 0.21);
    g.add(pl);
    P.AWARD_trophy = g;
    root.add(g);
  }

  // 8. REELIFY_flag
  {
    const g = new T.Group();
    g.position.set(-0.54, 0, -0.04);
    const pole = new T.Mesh(new T.CylinderGeometry(0.022, 0.028, 2.25, 8), mkM(0xe0c080, 0.4, 0.6));
    pole.position.y = 1.12;
    g.add(pole);
    const tx = makeCardTex(256, 128, (ctx) => {
      ctx.fillStyle = "#f97316"; ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 240, 112);
      ctx.fillStyle = "#fff"; ctx.font = "900 40px Impact, Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("REELIFY", 128, 66);
    });
    const banner = new T.Mesh(new T.PlaneGeometry(0.56, 0.28), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }));
    banner.position.set(0.28, 1.96, 0);
    g.add(banner);
    g.userData.banner = banner;
    P.REELIFY_flag = g;
    root.add(g);
  }

  // 9. confetti
  {
    const g = new T.Group();
    const cols = [0xffe36b, 0xff5a36, 0x2df5c8, 0xffffff, 0xf97316, 0xec4899];
    const bits = [];
    for (let i = 0; i < 30; i++) {
      const bit = new T.Mesh(new T.BoxGeometry(0.065, 0.02, 0.065), new T.MeshBasicMaterial({ color: cols[i % cols.length] }));
      g.add(bit);
      bits.push({ m: bit, x: Math.sin(i * 12.9) * 0.72, z: Math.cos(i * 7.3) * 0.68, sp: 0.7 + (i % 5) * 0.22, off: (i * 0.37) % 2.4 });
    }
    g.userData.bits = bits;
    P.confetti = g;
    root.add(g);
  }

  // 10. steam_pot (revolved steel cooking patila + ear handles + bouncing aloo!)
  {
    const g = window.propFactory?.buildPropMesh
      ? window.propFactory.buildPropMesh({ archetype: "cooking_pot", color: 0xd1d5db, accent: 0x374151, scale: 1.0 })
      : new T.Group();
    g.position.set(-0.5, 0, 0.22);
    const alos = [];
    for (let i = 0; i < 3; i++) {
      const a = new T.Mesh(new T.SphereGeometry(0.065, 14, 10), mkM(0xb8864b, 0.85));
      a.scale.set(1.2, 0.85, 0.9);
      g.add(a);
      alos.push(a);
    }
    g.userData.alos = alos;
    P.steam_pot = g;
    root.add(g);
  }

  // 11. angry_steam (cartoon steam puffs beside ears for "dimaag garam")
  {
    const g = new T.Group();
    g.position.set(0, 1.72, 0.05);
    const puffs = [];
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const p = new T.Mesh(
          new T.SphereGeometry(0.075, 8, 8),
          new T.MeshBasicMaterial({ color: i === 0 ? 0xff4d4d : 0xffffff, transparent: true, opacity: 0.72, depthWrite: false }),
        );
        g.add(p);
        puffs.push({ m: p, sx, i });
      }
    }
    g.userData.puffs = puffs;
    P.angry_steam = g;
    root.add(g);
  }

  // 12. phone_call (Sculpted beveled titanium smartphone with camera island, Dynamic Island & non-clipped 512x1024 OLED UI!)
  {
    const g = new T.Group();
    g.position.set(0.46, 1.48, 0.34);
    g.rotation.y = -0.22;
    g.userData.noGlow = true;

    const frameMat = mkM(0x272a33, 0.28, 0.88);
    const trimMat = mkM(0x6b7280, 0.22, 0.92);
    const lensMat = new T.MeshStandardMaterial({ color: 0x0b1020, roughness: 0.06, metalness: 0.95 });

    // Rounded beveled smartphone body
    const bodyGeo = new T.ExtrudeGeometry(mkRoundedShape(0.28, 0.56, 0.046), {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 4,
      curveSegments: 12,
    });
    bodyGeo.center();
    const chassis = new T.Mesh(bodyGeo, frameMat);
    chassis.castShadow = true;
    chassis.userData.noGlow = true;
    g.add(chassis);

    // Side power & volume buttons
    const pwr = box(0.008, 0.065, 0.01, trimMat, 0.147, 0.06, 0);
    const vol1 = box(0.008, 0.046, 0.01, trimMat, -0.147, 0.11, 0);
    const vol2 = box(0.008, 0.046, 0.01, trimMat, -0.147, 0.05, 0);
    g.add(pwr, vol1, vol2);

    // Rear triple-camera bump module (visible during orbits!)
    const camGeo = new T.ExtrudeGeometry(mkRoundedShape(0.11, 0.11, 0.022), {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    camGeo.center();
    const camBump = new T.Mesh(camGeo, mkM(0x181b22, 0.35, 0.8));
    camBump.position.set(-0.062, 0.185, -0.018);
    g.add(camBump);
    for (const [lx, ly] of [[-0.085, 0.21], [-0.085, 0.16], [-0.038, 0.185]]) {
      const ring = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.01, 16), trimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lx, ly, -0.024);
      const lens = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.011, 16), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, ly, -0.025);
      g.add(ring, lens);
    }

    // Crisp 512x1024 OLED Incoming Call UI (generous margins — zero clipping!)
    const tx = makeCardTex(512, 1024, (ctx, w, h) => {
      // Soft dark-navy OLED gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#101828");
      bg.addColorStop(0.5, "#191c2b");
      bg.addColorStop(1, "#0b0f18");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Rounded inner safe clip visual border
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      // Top status bar: time + 0/4 red signal bars
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 28px Arial";
      ctx.textAlign = "left";
      ctx.fillText("9:41", 40, 62);
      // 4 empty signal bars + tiny red X
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        const bh = 10 + i * 7;
        ctx.fillRect(360 + i * 15, 62 - bh, 10, bh);
      }
      ctx.fillStyle = "#ef4444";
      ctx.font = "900 30px Arial";
      ctx.textAlign = "right";
      ctx.fillText("✕", 472, 64);

      // Dynamic Island pill
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(176, 30, 160, 42, 21) : ctx.fillRect(176, 30, 160, 42);
      ctx.fill();

      // Incoming call label (centered, plenty of margin!)
      ctx.fillStyle = "#fca5a5";
      ctx.font = "800 32px Arial";
      ctx.textAlign = "center";
      ctx.fillText("INCOMING CALL", w / 2, 170);

      // Caller avatar circle with subtle glow rings
      ctx.strokeStyle = "rgba(239,68,68,0.32)";
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(w / 2, 340, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#2563eb";
      ctx.beginPath(); ctx.arc(w / 2, 340, 96, 0, Math.PI * 2); ctx.strokeStyle = "#93c5fd"; ctx.lineWidth = 5; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 92px Arial";
      ctx.textBaseline = "middle";
      ctx.fillText("P", w / 2, 344);
      ctx.textBaseline = "alphabetic";

      // Caller name + caption
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 84px Arial";
      ctx.fillText("PAPA", w / 2, 540);
      ctx.fillStyle = "#fde047";
      ctx.font = "700 36px Arial";
      ctx.fillText("“Incoming call...”", w / 2, 608);

      // Compact NO NETWORK badge
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(96, 668, 320, 68, 34) : ctx.fillRect(96, 668, 320, 68);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 30px Arial";
      ctx.fillText("NO NETWORK", w / 2, 712);

      // Decline (red) & Accept (green) circular buttons
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(146, 875, 58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(366, 875, 58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 44px Arial";
      ctx.fillText("✕", 146, 890);
      ctx.fillText("✆", 366, 890);
    });
    const scrGeo = new T.ShapeGeometry(mkRoundedShape(0.252, 0.528, 0.036));
    // Normalize ShapeGeometry UVs from [-w/2..w/2] to [0..1]
    const posA = scrGeo.attributes.position;
    const uvA = scrGeo.attributes.uv;
    for (let i = 0; i < posA.count; i++) {
      uvA.setXY(i, (posA.getX(i) + 0.126) / 0.252, (posA.getY(i) + 0.264) / 0.528);
    }
    const scr = new T.Mesh(scrGeo, new T.MeshBasicMaterial({ map: tx }));
    scr.position.z = 0.0175;
    scr.userData.noGlow = true;
    g.add(scr);

    P.phone_call = g;
    root.add(g);
  }

  // 13. signal_tower (Real 4-leg tapered galvanized steel lattice telecom tower with X-bracing, 3 sector antennas & microwave dish!)
  {
    const g = new T.Group();
    g.position.set(-0.62, 0, -0.44);
    g.userData.noGlow = true;
    const steel = mkM(0x94a3b8, 0.42, 0.78);
    const darkSteel = mkM(0x475569, 0.5, 0.72);
    const concrete = mkM(0x9ca3af, 0.9, 0.04);
    const radome = mkM(0xf1f5f9, 0.38, 0.12);

    // Concrete footing pad
    const pad = box(0.48, 0.08, 0.48, concrete, 0, 0.04, 0);
    g.add(pad);

    // Tapered 4-leg lattice geometry levels
    const levels = [
      { y: 0.08, r: 0.18 },
      { y: 0.44, r: 0.145 },
      { y: 0.80, r: 0.115 },
      { y: 1.14, r: 0.09 },
      { y: 1.46, r: 0.072 },
    ];
    const corner = (lv, i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      return [Math.cos(a) * lv.r, lv.y, Math.sin(a) * lv.r];
    };
    for (let li = 0; li < levels.length - 1; li++) {
      const lo = levels[li], hi = levels[li + 1];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const p0 = corner(lo, i), p1 = corner(lo, j);
        const q0 = corner(hi, i), q1 = corner(hi, j);
        const leg = mkStrut(p0, q0, 0.011, steel);
        const hBar = mkStrut(q0, q1, 0.007, darkSteel);
        const x1 = mkStrut(p0, q1, 0.005, darkSteel);
        const x2 = mkStrut(p1, q0, 0.005, darkSteel);
        if (leg) g.add(leg);
        if (hBar) g.add(hBar);
        if (x1) g.add(x1);
        if (x2) g.add(x2);
      }
    }

    // Circular service deck + safety guardrail near top
    const deck = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.022, 16), darkSteel);
    deck.position.y = 1.46;
    const rail = new T.Mesh(new T.TorusGeometry(0.155, 0.007, 6, 20), steel);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 1.54;
    g.add(deck, rail);

    // Central antenna mast spire
    const mast = new T.Mesh(new T.CylinderGeometry(0.018, 0.024, 0.42, 10), steel);
    mast.position.y = 1.67;
    g.add(mast);

    // 3 white 4G/5G sector antenna panels at 120°
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const arm = mkStrut([0, 1.68, 0], [Math.cos(a) * 0.11, 1.68, Math.sin(a) * 0.11], 0.008, darkSteel);
      if (arm) g.add(arm);
      const panel = box(0.068, 0.28, 0.028, radome, Math.cos(a) * 0.12, 1.68, Math.sin(a) * 0.12, 0, -a + Math.PI / 2, 0);
      g.add(panel);
    }

    // Round microwave drum dish
    const dish = new T.Mesh(new T.CylinderGeometry(0.082, 0.082, 0.04, 18), radome);
    dish.rotation.z = Math.PI / 2;
    dish.position.set(0.13, 1.32, 0.04);
    const dishRim = new T.Mesh(new T.TorusGeometry(0.082, 0.008, 6, 18), darkSteel);
    dishRim.rotation.y = Math.PI / 2;
    dishRim.position.set(0.152, 1.32, 0.04);
    g.add(dish, dishRim);

    // Tiny blinking red aviation warning light on spire tip (NO giant red blob!)
    const beacon = new T.Mesh(new T.SphereGeometry(0.026, 10, 8), new T.MeshBasicMaterial({ color: 0xff2222 }));
    beacon.position.set(0, 1.9, 0);
    beacon.userData.noGlow = true;
    g.add(beacon);

    // Compact NO SIGNAL pill floating cleanly above the mast
    const xTx = makeCardTex(256, 84, (ctx) => {
      ctx.fillStyle = "rgba(15,23,42,0.92)";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(6, 6, 244, 72, 18) : ctx.fillRect(6, 6, 244, 72);
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = "#fca5a5";
      ctx.font = "900 28px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✕ NO SIGNAL", 128, 43);
    });
    const badge = new T.Mesh(new T.PlaneGeometry(0.42, 0.14), new T.MeshBasicMaterial({ map: xTx, transparent: true }));
    badge.position.set(0, 2.08, 0.04);
    badge.userData.noGlow = true;
    g.add(badge);
    g.userData.badge = badge;
    g.userData.beacon = beacon;
    P.signal_tower = g;
    root.add(g);
  }

  // 14. studio_id_card (Reelify Studio style ID card)
  {
    const tx = makeCardTex(512, 320, (ctx) => {
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 512, 320);
      ctx.fillStyle = "#f97316"; ctx.fillRect(0, 0, 512, 54);
      ctx.fillStyle = "#16a34a"; ctx.fillRect(0, 266, 512, 54);
      ctx.fillStyle = "#fff"; ctx.font = "900 28px Arial"; ctx.textAlign = "center"; ctx.fillText("Reelify Studio · Studio ID", 256, 36);
      ctx.fillStyle = "#111"; ctx.font = "900 42px monospace"; ctx.fillText("XXXX XXXX 4200", 256, 152);
      ctx.fillStyle = "#dc2626"; ctx.font = "800 24px Arial"; ctx.fillText("MOBILE: UPDATE REQUIRED", 256, 212);
    });
    P.studio_id_card = mkBoard(0.76, 0.48, tx, 0.48, 1.56, 0.3, -0.18);
    root.add(P.studio_id_card);
  }

  // 15. exam_form (SUPPLEMENTARY EXAM FORM)
  {
    const tx = makeCardTex(512, 620, (ctx) => {
      ctx.fillStyle = "#fffdf5"; ctx.fillRect(0, 0, 512, 620);
      ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 12; ctx.strokeRect(12, 12, 488, 596);
      ctx.fillStyle = "#2563eb"; ctx.fillRect(24, 24, 464, 78);
      ctx.fillStyle = "#fff"; ctx.font = "900 28px Arial"; ctx.textAlign = "center"; ctx.fillText("Reelify Studio", 256, 58);
      ctx.fillStyle = "#ffe36b"; ctx.font = "800 20px Arial"; ctx.fillText("SUPPLEMENTARY FORM", 256, 88);
      ctx.textAlign = "left"; ctx.fillStyle = "#222"; ctx.font = "700 22px monospace";
      ["Name: Babua Ji", "Subjects: ALL BACK", "Fee: ₹ 5000 (Kidney)", "Status: PENDING..."].forEach((l, i) => ctx.fillText(l, 42, 180 + i * 68));
      ctx.fillStyle = "#16a34a"; ctx.font = "900 44px Impact, Arial"; ctx.textAlign = "center"; ctx.fillText("SUBMIT NOW!", 256, 505);
    });
    P.exam_form = mkBoard(0.68, 0.82, tx, 0.5, 1.52, 0.28, -0.2);
    root.add(P.exam_form);
  }

  // 16. sad_cloud (Multi-puff sculpted storm cloud + tapered translucent raindrops!)
  {
    const g = new T.Group();
    g.position.set(0, 2.52, -0.04);
    g.userData.noGlow = true;
    const darkBelly = mkM(0x475569, 0.92);
    const midCloud = mkM(0x94a3b8, 0.88);
    const topCloud = mkM(0xe2e8f0, 0.86);
    const puffs = [
      // Dark flat underside
      [-0.28, -0.07, 0.02, 0.14, 0.68, darkBelly],
      [-0.09, -0.08, 0.04, 0.16, 0.64, darkBelly],
      [0.11, -0.08, 0.03, 0.16, 0.64, darkBelly],
      [0.29, -0.07, 0.0, 0.13, 0.68, darkBelly],
      // Fluffy body
      [-0.33, 0.01, -0.02, 0.14, 0.88, midCloud],
      [0.32, 0.0, -0.02, 0.135, 0.88, midCloud],
      [-0.14, 0.02, -0.05, 0.19, 0.92, midCloud],
      [0.16, 0.02, -0.04, 0.18, 0.9, midCloud],
      // Bright sunlit top puffs
      [-0.18, 0.12, 0.01, 0.16, 0.92, topCloud],
      [0.02, 0.16, 0.02, 0.21, 0.95, topCloud],
      [0.2, 0.10, 0.02, 0.14, 0.92, topCloud],
    ];
    for (const [px, py, pz, rad, sy, mat] of puffs) {
      const m = new T.Mesh(new T.SphereGeometry(rad, 16, 12), mat);
      m.position.set(px, py, pz);
      m.scale.set(1.08, sy, 0.85);
      m.castShadow = true;
      g.add(m);
    }
    // Tapered teardrop raindrops via LatheGeometry
    const dropGeo = new T.LatheGeometry(
      [
        new T.Vector2(0, 0.055),
        new T.Vector2(0.012, 0.025),
        new T.Vector2(0.02, 0.0),
        new T.Vector2(0.014, -0.02),
        new T.Vector2(0, -0.026),
      ],
      10,
    );
    const dm = new T.MeshStandardMaterial({
      color: 0x60a5fa,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    });
    const drops = [];
    for (let i = 0; i < 9; i++) {
      const d = new T.Mesh(dropGeo, dm);
      d.position.set(-0.30 + i * 0.075, -0.22, (i % 3 - 1) * 0.06);
      d.userData.noGlow = true;
      g.add(d);
      drops.push(d);
    }
    g.userData.drops = drops;
    P.sad_cloud = g;
    root.add(g);
  }

  // 17. mic_stand
  {
    const g = new T.Group();
    g.position.set(-0.26, 0, 0.44);
    const metal = mkM(0x27272a, 0.35, 0.8);
    const mBase = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.04, 12), metal);
    mBase.position.set(0, 0.02, 0);
    const mPole = new T.Mesh(new T.CylinderGeometry(0.018, 0.02, 1.38, 8), metal);
    mPole.position.set(0, 0.71, 0);
    const mHead = new T.Mesh(new T.SphereGeometry(0.065, 10, 8), mkM(0xd4d4d8, 0.25, 0.9));
    mHead.position.set(0, 1.44, 0);
    g.add(mBase, mPole, mHead);
    P.mic_stand = g;
    root.add(g);
  }

  // 18. heart_burst
  {
    const g = new T.Group();
    g.position.set(0, 1.85, 0.1);
    const gems = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const gem = new T.Mesh(new T.OctahedronGeometry(0.065, 0), new T.MeshBasicMaterial({ color: i % 2 ? 0xffe36b : 0xff6b8a }));
      g.add(gem);
      gems.push({ m: gem, a });
    }
    g.userData.gems = gems;
    P.heart_burst = g;
    root.add(g);
  }

  function hideAllProps() {
    for (const key of Object.keys(P)) P[key].visible = false;
    dizzyStars.visible = false;
  }

  // Keyword rules for dynamic enter/exit cue windows (so props NEVER stay stuck persistently!)
  const CUE_RULES = {
    phone_call: { re: /\b(phone|papa|call|mobile|ring|poochhein)\b/, dur: 0.28 },
    signal_tower: { re: /\b(network|signal|tower|range|sim|wifi|charge|battery)\b/, dur: 0.28 },
    back_marksheet: { re: /\b(back|fail|AWARD|marksheet|grade\s*card|marks|zero|result|semester)\b/, dur: 0.24 },
    chai_stool: { re: /\b(chai|kulhad|tea|tapri)\b/, dur: 0.30 },
    book_stack: { re: /\b(kitab|book|copy|notes|syllabus)\b/, dur: 0.28 },
    backpack_shaheed: { re: /\b(bag|shaheed|basta|jhola)\b/, dur: 0.28 },
    steam_pot: { re: /\b(aloo|paka|patila|cook|khana|maggi|kadhai)\b/, dur: 0.30 },
    angry_steam: { re: /\b(dimaag|garam|gussa|angry|khoon|pareshaan)\b/, dur: 0.26 },
    studio_id_card: { re: /\b(Studio ID|aadhar|id\s*card|pan\s*card)\b/, dur: 0.28 },
    exam_form: { re: /\b(form|supplementary|exam|submit|bharwa|bharte|fee)\b/, dur: 0.28 },
    banana_peel: { re: /\b(girna|banana|slip|fisal)\b/, dur: 0.26 },
    AWARD_trophy: { re: /\b(trophy|award|medal|prize|champion)\b/, dur: 0.30 },
    REELIFY_flag: { re: /\b(REELIFY|university|welcome|jhanda|flag|proud)\b/, dur: 0.30 },
    confetti: { re: /\b(celebrat|party|welcome|mubarak|badhai|REELIFY)\b/, dur: 0.26 },
    sad_cloud: { re: /\b(tension|depression|sad|dukhi|rona|ghabra|ghabraaiha|chinta|aansoo)\b/, dur: 0.34 },
    guru_halo: { re: /\b(guru|baba|prabhu|bhagwan|gyan|gyani|maharaj|bhavishya)\b/, dur: 0.28 },
    mic_stand: { re: /\b(mic|news|anchor|reporter|stage)\b/, dur: 0.34 },
  };

  const CARD_KEYS = new Set(["back_marksheet", "phone_call", "studio_id_card", "exam_form"]);
  const LEFT_GROUND_KEYS = new Set(["signal_tower", "chai_stool", "book_stack", "steam_pot", "REELIFY_flag"]);

  function resolveCues(sc, list) {
    if (Array.isArray(sc.autoPropCues) && sc.autoPropCues.length) {
      return sc.autoPropCues.filter((c) => P[c.key] && list.includes(c.key));
    }
    // Live client-side cue computation for existing saved scenes without waiting for re-analysis!
    const txt = String(sc.line || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    const totalLen = Math.max(1, txt.length);
    const out = [];
    list.forEach((key, idx) => {
      const rule = CUE_RULES[key];
      const m = rule ? txt.match(rule.re) : null;
      if (m && m.index !== undefined) {
        const posU = m.index / totalLen;
        const startU = Math.max(0.0, Math.min(0.82, posU - 0.04));
        const endU = Math.min(1.0, startU + rule.dur);
        out.push({ key, startU, endU });
      } else if (key === "guru_halo" && !CUE_RULES.guru_halo.re.test(txt)) {
        // Hide stale auto-injected halo unless the script actually talks about guru/gyan!
      } else {
        // Even unmatched legacy props cycle sequentially instead of staying permanently stuck
        const span = Math.min(0.32, 0.9 / Math.max(1, list.length));
        const startU = Math.min(0.75, (idx / Math.max(1, list.length)) * 0.85);
        out.push({ key, startU, endU: Math.min(1.0, startU + span) });
      }
    });
    return out;
  }

  const smooth01 = (t) => {
    const x = clamp01(t);
    return x * x * (3 - 2 * x);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  // TweenService-style easing curves (mirrors Roblox TweenService / Animation Graph principles)
  const EASE = {
    linear: (t) => t,
    quadIn: (t) => t * t,
    quadOut: (t) => 1 - (1 - t) * (1 - t),
    cubicInOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    cubicOut: (t) => 1 - Math.pow(1 - t, 3),
    backOut: (t) => {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    sineInOut: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  };
  // Clean animator keyframe track evaluator: keys = [[t0, v0], [t1, v1, easeName], ...]
  const evalKeys = (t, keys) => {
    if (!keys || !keys.length) return 0;
    const ct = clamp01(t);
    if (ct <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const prev = keys[i - 1];
      const next = keys[i];
      if (ct <= next[0]) {
        const span = Math.max(0.0001, next[0] - prev[0]);
        const alpha = (ct - prev[0]) / span;
        const fn = EASE[next[2] || "cubicInOut"] || EASE.cubicInOut;
        return lerp(prev[1], next[1], fn(alpha));
      }
    }
    return keys[keys.length - 1][1];
  };
  const blendRot = (obj, tx, ty, tz, w) => {
    if (!obj) return;
    obj.rotation.x = lerp(obj.rotation.x, tx, w);
    obj.rotation.y = lerp(obj.rotation.y, ty, w);
    obj.rotation.z = lerp(obj.rotation.z, tz, w);
  };
  const blendPose = (target, x, y, z, w) => {
    if (!target) return;
    target.x = lerp(target.x, x, w);
    target.y = lerp(target.y, y, w);
    target.z = lerp(target.z, z, w);
  };

  // Studio-grade eased keyframe character choreography (ZERO high-frequency sine jitter!)
  // Priority layers mirror Core < Idle < Movement < Action with smooth crossfades.
  function applyPropInteraction(key, cueU, w, elapsed, hero, body, headGrp, armL, armR, legL, legR, activeObj, face) {
    if (!body?.visible || w <= 0.005) return;
    const calmBreath = Math.sin(elapsed * 2.1); // Natural ~0.33 Hz breathing
    const setFace = (bL, bR, bY, mX, mY) => {
      if (!face) return;
      if (face.browL) {
        face.browL.rotation.z = lerp(face.browL.rotation.z, bL, w);
        face.browL.position.y = lerp(face.browL.position.y, bY, w);
      }
      if (face.browR) {
        face.browR.rotation.z = lerp(face.browR.rotation.z, bR, w);
        face.browR.position.y = lerp(face.browR.position.y, bY, w);
      }
      if (face.mouth) {
        face.mouth.scale.x = lerp(face.mouth.scale.x, mX, w);
        face.mouth.scale.y = lerp(face.mouth.scale.y, mY, w);
      }
    };

    switch (key) {
      case "phone_call": {
        // Keyframed 3-beat phone answer: subtle startle -> inspect screen -> hold cleanly to ear & 2 calm nods
        const lift = evalKeys(cueU, [[0, 0], [0.34, 0], [0.56, 1, "cubicInOut"], [1, 1]]);
        const nod = evalKeys(cueU, [[0, 0], [0.62, 0], [0.7, 0.1, "sineInOut"], [0.78, 0, "sineInOut"], [0.86, 0.09, "sineInOut"], [0.95, 0, "sineInOut"]]);
        const reactY = evalKeys(cueU, [[0, 0], [0.09, 0.06, "backOut"], [0.22, 0, "cubicOut"], [1, 0]]);

        blendRot(armR, lerp(-1.26, -2.02, lift), lerp(-0.18, -0.32, lift), lerp(0.06, -0.34, lift), w);
        blendRot(armL, lerp(-0.22, -0.76, lift), 0.1, lerp(-0.12, -0.26, lift), w);
        blendRot(headGrp, lerp(0.22, 0.06 + nod, lift), lerp(0.3, 0.08, lift), lerp(0.04, -0.08, lift), w);
        blendRot(body, lerp(-0.04, 0.02, lift), lerp(0.1, -0.04, lift), 0, w);
        body.position.y = lerp(body.position.y, reactY + 0.012 * calmBreath, w);
        setFace(0.16, -0.16, 0.308, 1.05, 0.72 + Math.abs(Math.sin(elapsed * 7.5)) * 0.45);

        if (activeObj) {
          activeObj.position.set(
            lerp(0.42, 0.25, lift),
            lerp(1.42, 1.7, lift) + reactY + 0.008 * calmBreath,
            lerp(0.45, 0.16, lift),
          );
          activeObj.rotation.set(
            lerp(-0.16, 0.04, lift),
            lerp(-0.24, 1.24, lift),
            lerp(0.02 * Math.sin(elapsed * 6.5) * (1 - lift), -0.16, lift),
          );
        }
        break;
      }

      case "signal_tower": {
        // Reaches steadily toward -X cell tower with 2 calm looking-up beats (NO manic hopping!)
        const reach = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.84, 1], [1, 0, "cubicInOut"]]);
        const sway = Math.sin(cueU * Math.PI * 2) * 0.14 * reach;
        const tipToe = evalKeys(cueU, [[0, 0], [0.28, 0.05, "sineInOut"], [0.55, 0, "sineInOut"], [0.76, 0.05, "sineInOut"], [1, 0, "sineInOut"]]);
        blendRot(armL, lerp(-0.3, -2.26, reach), -0.14, lerp(-0.12, -0.4 + sway, reach), w);
        blendRot(armR, lerp(-0.25, -0.44, reach), -0.16, lerp(0.1, 0.28, reach), w);
        blendRot(headGrp, -0.24 * reach, -0.44 * reach + sway * 0.4, -0.05 * reach, w);
        blendRot(body, -0.05 * reach, -0.22 * reach, 0.04 * reach, w);
        body.position.y = lerp(body.position.y, tipToe, w);
        setFace(-0.12 * reach, 0.12 * reach, 0.302, 1.05, 0.85);
        break;
      }

      case "back_marksheet": {
        // Clean double-take hold: smooth step back -> 1 deliberate disappointed head shake -> steady hold
        const back = evalKeys(cueU, [[0, 0], [0.18, 1, "backOut"], [0.82, 1], [1, 0, "cubicInOut"]]);
        const headShake = evalKeys(cueU, [[0, 0], [0.24, 0], [0.36, -0.24, "sineInOut"], [0.52, 0.24, "sineInOut"], [0.68, -0.16, "sineInOut"], [0.82, 0, "sineInOut"]]);
        blendRot(armR, -1.32 * back, -0.16, -0.12, w);
        blendRot(armL, -0.96 * back, 0.22, 0.24, w);
        blendRot(headGrp, 0.08 * back, 0.3 * back + headShake, -0.04 * back, w);
        blendRot(body, -0.07 * back, 0.12 * back, 0, w);
        body.position.y = lerp(body.position.y, -0.03 * back + 0.012 * calmBreath, w);
        setFace(0.24 * back, -0.24 * back, 0.312, 1.25, 1.35 * back + 0.5);
        if (activeObj) {
          activeObj.position.set(0.42, 1.48 + 0.014 * calmBreath, 0.43);
          activeObj.rotation.set(-0.06, -0.22, 0.018 * Math.sin(cueU * Math.PI * 2));
        }
        break;
      }

      case "chai_stool": {
        // Calm weighted 4-beat chai sip: glance & reach -> lift to mouth -> slow sip tilt -> relaxed satisfied nod
        const reach = evalKeys(cueU, [[0, 0], [0.2, 1, "cubicOut"], [0.34, 0, "cubicInOut"], [1, 0]]);
        const sip = evalKeys(cueU, [[0, 0], [0.28, 0], [0.46, 1, "cubicInOut"], [0.7, 1], [0.86, 0, "cubicInOut"], [1, 0]]);
        const nod = evalKeys(cueU, [[0, 0], [0.76, 0], [0.85, 0.14, "sineInOut"], [0.95, 0, "sineInOut"]]);
        blendRot(armL, lerp(-0.32, -0.92, reach), 0.12, -0.2, w);
        blendRot(armR, lerp(-0.36, -1.94, sip), lerp(-0.1, -0.34, sip), lerp(0.08, -0.28, sip), w);
        blendRot(headGrp, lerp(0.18 * reach, -0.28, sip) + nod, lerp(-0.36 * reach, -0.04, sip), 0.04 * sip, w);
        blendRot(body, 0.14 * reach - 0.04 * sip, lerp(-0.22 * reach, -0.04, sip), 0, w);
        body.position.y = lerp(body.position.y, -0.04 * reach + 0.012 * calmBreath, w);
        setFace(0.08 * sip, -0.08 * sip, 0.302, 1.0, 0.65);
        break;
      }

      case "book_stack": {
        // Smooth bend toward books -> slow heavy lift hold -> gentle set down & upright sigh
        const bend = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.68, 1], [0.9, 0, "cubicInOut"], [1, 0]]);
        const lift = evalKeys(cueU, [[0, 0], [0.26, 0], [0.5, 1, "sineInOut"], [0.68, 0, "cubicInOut"], [1, 0]]);
        blendRot(armL, lerp(-0.4, -1.08, bend) - lift * 0.12, 0.14, -0.26, w);
        blendRot(armR, lerp(-0.4, -1.02, bend) - lift * 0.12, -0.14, 0.26, w);
        blendRot(headGrp, 0.24 * bend, -0.32 * bend, 0.04 * bend, w);
        blendRot(body, 0.2 * bend - 0.08 * lift, -0.2 * bend, 0, w);
        body.position.y = lerp(body.position.y, -0.08 * bend + 0.04 * lift, w);
        if (legL) blendRot(legL, -0.2 * bend, 0, -0.05 * bend, w);
        if (legR) blendRot(legR, -0.2 * bend, 0, 0.05 * bend, w);
        setFace(-0.18 * lift, 0.18 * lift, 0.296, 1.05, 0.72);
        break;
      }

      case "backpack_shaheed": {
        // Respectful slow Bollywood salute / hand-over-heart toward the fallen bag
        const hold = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.8, 1], [1, 0, "cubicInOut"]]);
        blendRot(armL, -1.28 * hold, 0.32 * hold, 0.38 * hold, w);
        blendRot(armR, -0.52 * hold, -0.14 * hold, 0.18 * hold, w);
        blendRot(headGrp, 0.2 * hold, 0.28 * hold, -0.06 * hold, w);
        blendRot(body, 0.1 * hold, 0.14 * hold, 0, w);
        setFace(0.22 * hold, -0.22 * hold, 0.294, 0.9, 0.48);
        break;
      }

      case "steam_pot": {
        // Smooth calm circular ladle stir (0.65 Hz) -> gentle lean-back reaction
        const stirPhase = cueU * Math.PI * 2 * 1.8;
        const back = evalKeys(cueU, [[0, 0], [0.68, 0], [0.82, 1, "backOut"], [1, 0, "cubicInOut"]]);
        blendRot(armL, lerp(-1.02 + Math.cos(stirPhase) * 0.16, -0.78, back), lerp(0.1 + Math.sin(stirPhase) * 0.18, 0.12, back), lerp(-0.28, -0.45, back), w);
        blendRot(armR, lerp(-0.45, -1.35, back), -0.14, 0.18, w);
        blendRot(headGrp, lerp(0.22, -0.12, back), lerp(-0.34, 0.04, back), 0, w);
        blendRot(body, lerp(0.12, -0.1, back), lerp(-0.22, 0, back), 0, w);
        setFace(-0.14 * back, 0.14 * back, 0.308, 1.18, 1.1 * back + 0.55);
        break;
      }

      case "angry_steam": {
        // Controlled comedic frustration: fists by head + 2 crisp deliberate stomps (NO 34Hz seizure!)
        const hold = evalKeys(cueU, [[0, 0], [0.16, 1, "backOut"], [0.84, 1], [1, 0, "cubicInOut"]]);
        const pulse = Math.sin(cueU * Math.PI * 4) * 0.06 * hold;
        const stompL = evalKeys(cueU, [[0, 0], [0.22, 0], [0.3, -0.32, "quadOut"], [0.4, 0, "quadIn"], [1, 0]]);
        const stompR = evalKeys(cueU, [[0, 0], [0.54, 0], [0.62, -0.32, "quadOut"], [0.72, 0, "quadIn"], [1, 0]]);
        blendRot(armL, -2.02 * hold, 0.38 * hold, -0.24 + pulse, w);
        blendRot(armR, -2.02 * hold, -0.38 * hold, 0.24 - pulse, w);
        blendRot(headGrp, -0.06 * hold, pulse * 0.8, 0, w);
        blendRot(body, 0.09 * hold, 0, 0, w);
        if (legL) blendRot(legL, stompL, 0, 0, w);
        if (legR) blendRot(legR, stompR, 0, 0, w);
        setFace(-0.38 * hold, 0.38 * hold, 0.282, 1.45, 1.85 * hold + 0.5);
        break;
      }

      case "banana_peel": {
        // STUDIO KEYFRAMED 4-BEAT SLAPSTICK SLIP (smooth eased curves, ZERO jitter, clean ground contact!)
        //   0.00..0.18: Anticipation — smooth step forward, glances down at yellow peel
        //   0.18..0.38: Action — peel shoots forward smoothly, body arcs back onto ground (easeOutCubic)
        //   0.38..0.72: Hold & soft settle — ONE soft ground bounce, calm dazed head turn, orbiting stars
        //   0.72..1.00: Recovery — smooth sit-up, stand, brush shoulders cleanly
        const bodyRx = evalKeys(cueU, [
          [0.0, 0],
          [0.16, 0.1, "sineInOut"],
          [0.36, -1.5, "cubicOut"],
          [0.72, -1.5],
          [0.88, 0, "cubicInOut"],
          [1.0, 0],
        ]);
        const bodyY = evalKeys(cueU, [
          [0.0, 0],
          [0.16, 0.03, "sineInOut"],
          [0.26, 0.52, "quadOut"],
          [0.36, 0.34, "quadIn"],
          [0.42, 0.41, "quadOut"], // Single soft realistic bounce cleanly ABOVE grass!
          [0.49, 0.34, "quadIn"],
          [0.72, 0.34],
          [0.88, 0, "cubicInOut"],
          [1.0, 0],
        ]);
        const bodyZ = evalKeys(cueU, [
          [0.0, 0],
          [0.16, 0.16, "cubicInOut"],
          [0.36, -0.04, "cubicOut"],
          [0.72, -0.04],
          [0.88, 0, "cubicInOut"],
          [1.0, 0],
        ]);
        const legRRx = evalKeys(cueU, [
          [0.0, 0],
          [0.16, -0.42, "sineInOut"],
          [0.3, -1.48, "backOut"],
          [0.4, -0.35, "quadInOut"],
          [0.54, -0.58, "sineInOut"],
          [0.68, -0.32, "sineInOut"],
          [0.88, 0, "cubicInOut"],
          [1.0, 0],
        ]);
        const legLRx = evalKeys(cueU, [
          [0.0, 0],
          [0.16, 0.18, "sineInOut"],
          [0.32, -0.98, "backOut"],
          [0.44, -0.25, "quadInOut"],
          [0.58, -0.48, "sineInOut"],
          [0.7, -0.22, "sineInOut"],
          [0.88, 0, "cubicInOut"],
          [1.0, 0],
        ]);
        const armRx = evalKeys(cueU, [
          [0.0, -0.2],
          [0.16, -0.4, "sineInOut"],
          [0.3, -1.45, "cubicOut"],
          [0.44, -0.32, "cubicInOut"],
          [0.72, -0.32],
          [0.86, -0.92, "cubicInOut"],
          [0.94, -0.45, "sineInOut"],
          [1.0, -0.2],
        ]);
        const armSpread = evalKeys(cueU, [
          [0.0, 0.15],
          [0.32, 1.38, "backOut"],
          [0.72, 1.15],
          [0.88, 0.25, "cubicInOut"],
          [1.0, 0.15],
        ]);
        const dazedYaw = evalKeys(cueU, [
          [0.0, 0],
          [0.42, 0],
          [0.52, -0.28, "sineInOut"],
          [0.64, 0.28, "sineInOut"],
          [0.74, 0, "sineInOut"],
          [1.0, 0],
        ]);
        const dust = evalKeys(cueU, [[0, 0], [0.86, 0], [0.9, 0.28, "sineInOut"], [0.94, -0.18, "sineInOut"], [0.98, 0, "sineInOut"]]);
        const headRx = evalKeys(cueU, [[0, 0], [0.16, 0.3, "sineInOut"], [0.36, -0.22, "cubicOut"], [0.72, -0.22], [0.88, 0.04, "cubicInOut"], [1, 0]]);
        const sq = evalKeys(cueU, [[0, 1], [0.34, 1], [0.38, 0.92, "quadOut"], [0.45, 1, "backOut"], [1, 1]]);

        blendRot(body, bodyRx, 0, 0, w);
        body.position.y = lerp(body.position.y, bodyY, w);
        body.position.z = lerp(body.position.z, bodyZ, w);
        body.scale.set(lerp(1, 2 - sq, w), lerp(1, sq, w), lerp(1, 2 - sq, w));
        if (legR) blendRot(legR, legRRx, 0, 0.08 * Math.abs(bodyRx) / 1.5, w);
        if (legL) blendRot(legL, legLRx, 0, -0.08 * Math.abs(bodyRx) / 1.5, w);
        blendRot(armL, armRx + dust, 0, -armSpread, w);
        blendRot(armR, armRx - dust, 0, armSpread, w);
        blendRot(headGrp, headRx, dazedYaw, 0, w);

        const surprise = evalKeys(cueU, [[0, 0], [0.18, 1, "cubicOut"], [0.68, 1], [0.86, 0, "cubicInOut"]]);
        setFace(0.28 * surprise, -0.28 * surprise, 0.298 + 0.025 * surprise, 1 + 0.42 * surprise, 0.6 + 1.6 * surprise);

        if (activeObj) {
          // Shoot peel LEFT-forward so it NEVER clips the CREATOR AWARD trophy on the right!
          const fly = evalKeys(cueU, [[0, 0], [0.16, 0], [0.46, 1, "cubicOut"], [1, 1]]);
          activeObj.position.set(
            -0.02 - fly * 0.48,
            0.03 + Math.sin(fly * Math.PI) * 0.72,
            0.34 + fly * 0.62,
          );
          activeObj.rotation.set(fly * Math.PI * 2.5, fly * Math.PI * 1.8, -fly * Math.PI * 1.2);
        }
        // Independent dizzy stars cleanly orbit right around the fallen hero's head!
        dizzyStars.visible = cueU >= 0.28 && cueU < 0.88;
        if (dizzyStars.visible) {
          const fallen = cueU >= 0.3 && cueU < 0.82;
          dizzyStars.position.set(0, fallen ? 0.72 : 2.1, fallen ? -1.42 : 0.0);
          dizzyStars.rotation.set(0, elapsed * 2.6, 0);
        }
        break;
      }

      case "sad_cloud": {
        // Calm slumped shelter pose + slow upward look at rain cloud (zero high-speed shiver!)
        const hold = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.8, 1], [1, 0, "cubicInOut"]]);
        const lookUp = evalKeys(cueU, [[0, 0], [0.36, 0], [0.55, 1, "sineInOut"], [0.76, 0, "sineInOut"]]);
        blendRot(body, 0.16 * hold, 0, 0.02 * calmBreath * hold, w);
        body.position.y = lerp(body.position.y, -0.04 * hold, w);
        blendRot(armL, -0.96 * hold, 0.52 * hold, 0.44 * hold, w);
        blendRot(armR, -0.96 * hold, -0.52 * hold, -0.44 * hold, w);
        blendRot(headGrp, lerp(0.28, -0.22, lookUp) * hold, 0, 0.06 * hold, w);
        setFace(0.28 * hold, -0.28 * hold, 0.292, 0.85, 0.45);
        break;
      }

      case "guru_halo": {
        // Calm serene Namaste palms together + graceful slow bow
        const bow = evalKeys(cueU, [[0, 0], [0.25, 1, "sineInOut"], [0.75, 1], [1, 0, "sineInOut"]]);
        blendRot(armL, -1.24 * bow, 0.4 * bow, 0.4 * bow, w);
        blendRot(armR, -1.24 * bow, -0.4 * bow, -0.4 * bow, w);
        blendRot(body, 0.14 * bow, 0, 0, w);
        blendRot(headGrp, 0.16 * bow, 0, 0, w);
        setFace(0, 0, 0.302, 1.0, 0.62);
        break;
      }

      case "AWARD_trophy": {
        // Confident proud hero pose next to trophy: ONE smooth celebratory arm raise + steady pride hold
        const raise = evalKeys(cueU, [[0, 0], [0.22, 1, "backOut"], [0.82, 1], [1, 0, "cubicInOut"]]);
        const pump = evalKeys(cueU, [[0, 0], [0.35, 0], [0.46, 0.08, "quadOut"], [0.58, 0, "quadIn"], [1, 0]]);
        blendRot(armR, -2.08 * raise - pump * 2.2, -0.1, 0.3 * raise, w);
        blendRot(armL, -0.4 * raise, 0.1, -0.26 * raise, w);
        blendRot(headGrp, -0.1 * raise, 0.28 * raise, -0.04 * raise, w);
        blendRot(body, -0.05 * raise, 0.16 * raise, 0, w);
        body.position.y = lerp(body.position.y, pump, w);
        setFace(0.1 * raise, -0.1 * raise, 0.308, 1.25, 1.05);
        break;
      }

      case "REELIFY_flag": {
        const hold = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.82, 1], [1, 0, "cubicInOut"]]);
        const sw = Math.sin(cueU * Math.PI * 2) * 0.08 * hold;
        blendRot(armL, -1.36 * hold + sw, -0.14, -0.44 * hold, w);
        blendRot(armR, -2.14 * hold, -0.3 * hold, -0.24 * hold, w);
        blendRot(headGrp, -0.06 * hold, -0.12 * hold, 0, w);
        blendRot(body, -0.02 * hold, -0.05 * hold, 0, w);
        setFace(0, 0, 0.304, 1.15, 0.85);
        break;
      }

      case "confetti": {
        const hold = evalKeys(cueU, [[0, 0], [0.2, 1, "backOut"], [0.82, 1], [1, 0, "cubicInOut"]]);
        const beat = Math.sin(cueU * Math.PI * 4) * 0.5 + 0.5;
        blendRot(armL, -2.28 * hold, 0, -0.52 * hold, w);
        blendRot(armR, -2.28 * hold, 0, 0.52 * hold, w);
        blendRot(headGrp, -0.12 * hold, Math.sin(cueU * Math.PI * 2) * 0.16 * hold, 0, w);
        body.position.y = lerp(body.position.y, beat * 0.07 * hold, w);
        setFace(0.12 * hold, -0.12 * hold, 0.31, 1.35, 1.35);
        break;
      }

      case "studio_id_card":
      case "exam_form": {
        const hold = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.82, 1], [1, 0, "cubicInOut"]]);
        const look = evalKeys(cueU, [[0, 0], [0.3, 1, "sineInOut"], [0.6, 0, "sineInOut"], [1, 0]]);
        blendRot(armR, -1.36 * hold, -0.2, -0.12, w);
        blendRot(armL, -0.58 * hold, 0.14, -0.18, w);
        blendRot(headGrp, 0.06 * look, 0.32 * look, 0, w);
        blendRot(body, 0, 0.08 * hold, 0, w);
        if (activeObj) {
          activeObj.position.set(0.45, 1.46 + 0.012 * calmBreath, 0.44);
          activeObj.rotation.set(-0.04, -0.22, 0);
        }
        break;
      }

      case "mic_stand": {
        const hold = evalKeys(cueU, [[0, 0], [0.22, 1, "cubicOut"], [0.84, 1], [1, 0, "cubicInOut"]]);
        blendRot(armL, -1.16 * hold, -0.16, 0.14, w);
        blendRot(armR, -0.82 * hold + Math.sin(elapsed * 2.8) * 0.12 * hold, -0.14, 0.2, w);
        blendRot(headGrp, 0.03 * hold, -0.14 * hold, 0, w);
        blendRot(body, 0.04 * hold, -0.08 * hold, 0, w);
        break;
      }

      default:
        break;
    }
  }

  // Interaction priority when two cue windows briefly overlap (never fight over arms!)
  const ACTION_PRIORITY = {
    banana_peel: 100,
    angry_steam: 95,
    phone_call: 90,
    back_marksheet: 85,
    signal_tower: 82,
    steam_pot: 80,
    sad_cloud: 78,
    REELIFY_flag: 76,
    AWARD_trophy: 74,
    backpack_shaheed: 72,
    book_stack: 70,
    chai_stool: 68,
    studio_id_card: 66,
    exam_form: 65,
    guru_halo: 62,
    confetti: 60,
    mic_stand: 58,
  };

  function update(sc, u, elapsed, hero, body, headGrp, armL, armR, legL, legR, face) {
    // Only take over for scenes that have an AI/auto-generated prop list!
    if (!sc || !Array.isArray(sc.autoProps) || !sc.autoProps.length || !hero || !hero.visible) {
      root.visible = false;
      hideAllProps();
      return false; // let legacy s01-props.js run if present
    }
    root.visible = true;
    root.position.copy(hero.position);
    root.rotation.set(0, hero.rotation.y, 0);
    root.scale.copy(hero.scale); // Exact 1:1 scale lock so hands grip props with zero gap!
    hideAllProps();

    const list = sc.autoProps.filter((k) => P[k]);
    const cues = resolveCues(sc, list);
    let activeCardCount = 0;
    let leadAction = null;

    // Evaluate ONLY props inside their spoken cue window [startU, endU]!
    cues.forEach(({ key, startU, endU }) => {
      if (u < startU || u > endU) return;
      const obj = P[key];
      const cueSpan = Math.max(0.06, endU - startU);
      const cueU = clamp01((u - startU) / cueSpan);
      const enterW = smooth01((u - startU) / 0.055);
      const exitW = smooth01((endU - u) / 0.055);
      const actW = Math.min(enterW, exitW);
      const scVal = popScale(clamp01((u - startU) / 0.048)) * Math.pow(clamp01((endU - u) / 0.048), 0.65);
      if (scVal <= 0.02) return;

      obj.visible = true;
      // ALWAYS restore original resting position BEFORE adding user's manual offset (prevents cumulative rocket drift!)
      if (!obj.userData.basePos) obj.userData.basePos = obj.position.clone();
      obj.position.copy(obj.userData.basePos);

      // Strict collision-free zone layout:
      //   - Cards & Smartphone -> RIGHT foreground (x = +0.46..+0.52, z = +0.34)
      //   - Tower & Ground Props -> LEFT rear (never stacked under phone/cards!)
      if (CARD_KEYS.has(key)) {
        const rightSlot = activeCardCount === 0
          ? { x: 0.46, z: 0.42, ry: -0.22 }
          : { x: -0.50, z: 0.36, ry: 0.22 };
        activeCardCount++;
        obj.position.x = rightSlot.x;
        obj.position.z = rightSlot.z;
        obj.rotation.y = rightSlot.ry;
      } else if (key === "signal_tower") {
        obj.position.set(-0.62, 0, -0.44);
      } else if (key === "sad_cloud") {
        obj.position.set(0, 2.54, -0.04);
      } else if (key === "guru_halo") {
        obj.position.set(0, 2.0, -0.2);
      }

      // Apply custom user 3D placement offsets from the Multitrack Timeline Inspector!
      const off = sc.propOffsets && sc.propOffsets[key];
      if (off) {
        obj.position.x += Number(off.dx) || 0;
        obj.position.y += Number(off.dy) || 0;
        obj.position.z += Number(off.dz) || 0;
      }

      const baseScale =
        (key === "phone_call" ? 0.96 :
        key === "signal_tower" ? 0.88 :
        key === "back_marksheet" || key === "exam_form" ? 0.78 :
        key === "studio_id_card" ? 0.78 :
        key === "sad_cloud" ? 0.96 : 0.9) * (off && Number(off.scale) > 0 ? Number(off.scale) : 1);
      obj.scale.setScalar(scVal * baseScale);

      // Track highest-priority active prop by FIXED priority (NO actW multiplication -> zero mid-scene snapping!)
      const prio = ACTION_PRIORITY[key] || 10;
      const softEnter = smooth01((u - startU) / 0.09);
      const softExit = smooth01((endU - u) / 0.09);
      const softW = Math.min(softEnter, softExit);
      if (!leadAction || prio > leadAction.prio) {
        leadAction = { key, cueU, w: softW, prio, obj };
      }

      if (key === "chai_stool") {
        obj.userData.steam.forEach((p, i) => {
          const c = (elapsed * 0.55 + i * 0.25) % 1;
          p.position.set(Math.sin(elapsed * 1.4 + i) * 0.03, 0.68 + c * 0.48, Math.cos(elapsed * 1.2 + i) * 0.025);
          p.scale.setScalar(0.7 + c * 1.2);
          p.material.opacity = (1 - c) * 0.36;
        });
      } else if (key === "banana_peel") {
        obj.userData.stars.rotation.y = elapsed * 2.0;
      } else if (key === "REELIFY_flag") {
        obj.userData.banner.rotation.y = Math.sin(elapsed * 2.4) * 0.12;
      } else if (key === "confetti") {
        obj.userData.bits.forEach((b) => {
          const drop = (elapsed * b.sp * 0.75 + b.off) % 2.4;
          b.m.position.set(b.x + Math.sin(elapsed * 1.3 + b.off) * 0.08, 2.75 - drop * 1.15, b.z);
          b.m.rotation.set(elapsed * 1.8, elapsed * 1.3, 0);
        });
      } else if (key === "steam_pot") {
        obj.userData.alos.forEach((a, i) => {
          const hop = Math.abs(Math.sin(elapsed * 1.9 + i * 2.1));
          a.position.set((i - 1) * 0.09, 0.58 + hop * 0.18, 0);
          a.rotation.set(elapsed * 1.1, i, 0);
        });
      } else if (key === "angry_steam") {
        obj.userData.puffs.forEach(({ m, sx, i }) => {
          const c = (elapsed * 0.9 + i * 0.33) % 1;
          m.position.set(sx * (0.28 + c * 0.3), c * 0.22, Math.sin(elapsed * 2.0 + i) * 0.03);
          m.scale.setScalar(0.6 + c * 1.0);
          m.material.opacity = (1 - c) * 0.65;
        });
      } else if (key === "phone_call") {
        obj.rotation.z = Math.sin(elapsed * 4.2) * 0.014;
        obj.position.y = 1.44 + Math.sin(elapsed * 1.8) * 0.012;
      } else if (key === "signal_tower") {
        obj.userData.badge.scale.setScalar(0.95 + Math.abs(Math.sin(elapsed * 2.4)) * 0.08);
        if (obj.userData.beacon) {
          obj.userData.beacon.visible = Math.sin(elapsed * 3.8) > -0.2;
        }
      } else if (key === "sad_cloud") {
        obj.position.y = 2.54 + Math.sin(elapsed * 1.2) * 0.025;
        obj.userData.drops.forEach((d, i) => {
          const c = (elapsed * 1.4 + i * 0.14) % 1;
          d.position.y = -0.14 - c * 1.25;
          d.material.opacity = (1 - c) * 0.72;
        });
      } else if (key === "heart_burst") {
        obj.userData.gems.forEach(({ m, a }) => {
          const r = 0.44 + Math.sin(elapsed * 1.6) * 0.05;
          m.position.set(Math.cos(a + elapsed * 0.9) * r, Math.sin(elapsed * 1.4 + a) * 0.12, Math.sin(a + elapsed * 0.9) * r);
          m.rotation.y = elapsed * 1.6;
        });
      } else if (key === "back_marksheet" || key === "studio_id_card" || key === "exam_form") {
        obj.position.y = 1.48 + Math.sin(elapsed * 1.6) * 0.015;
        obj.rotation.z = Math.sin(elapsed * 1.2) * 0.016;
      } else if (key === "guru_halo") {
        obj.rotation.z = elapsed * 0.25;
      }
    });

    // Smooth single-owner layered pose execution (ZERO fighting with AnimationMixer!)
    if (body?.visible) {
      if (leadAction && leadAction.w > 0.01) {
        const allowOverlay = !sc.animAction || (ACTION_PRIORITY[leadAction.key] || 0) >= 75;
        if (allowOverlay) {
          applyPropInteraction(
            leadAction.key,
            leadAction.cueU,
            leadAction.w,
            elapsed,
            hero,
            body,
            headGrp,
            armL,
            armR,
            legL,
            legR,
            leadAction.obj,
            face,
          );
        }
        const off = sc.propOffsets && sc.propOffsets[leadAction.key];
        if (off && leadAction.obj && (leadAction.key === "phone_call" || leadAction.key === "back_marksheet" || leadAction.key === "studio_id_card" || leadAction.key === "exam_form" || leadAction.key === "banana_peel")) {
          leadAction.obj.position.x += Number(off.dx) || 0;
          leadAction.obj.position.y += Number(off.dy) || 0;
          leadAction.obj.position.z += Number(off.dz) || 0;
        }
      } else if (!sc.animAction) {
        // Calm, poised storyteller breathing & natural cadence (zero jitter!)
        const br = Math.sin(elapsed * 1.9);
        const sw = Math.sin(elapsed * 1.05);
        body.position.y = lerp(body.position.y, 0.012 * (br * 0.5 + 0.5), 0.35);
        blendRot(body, 0.015 * br, sw * 0.04, 0, 0.35);
        blendRot(armR, -0.58 + br * 0.07, -0.1, -0.14, 0.35);
        blendRot(armL, -0.26 - br * 0.05, 0.06, -0.1, 0.35);
        blendRot(headGrp, 0.02 * br, sw * 0.07, 0, 0.35);
      }
    }
    return true;
  }

  function hide() {
    root.visible = false;
    hideAllProps();
  }

  // Apply full procedural PBR/Normal/Roughness/AO/Wear/Glow/Contact-Shadow stack to all 18 comedy props
  if (window.propPbr?.enhanceGroup) {
    Object.entries(P).forEach(([key, obj]) => {
      obj.userData.basePos = obj.position.clone();
      window.propPbr.enhanceGroup(obj, { archetype: key });
    });
  } else {
    Object.values(P).forEach((obj) => {
      obj.userData.basePos = obj.position.clone();
    });
  }

  // Upgrade key physical props with REAL 1K CC0 scanned Poly Haven .gltf models once loaded!
  function upgradeWithPolyHaven() {
    if (!window.polyHaven?.replaceGroupWithModel) return;
    if (P.book_stack && window.polyHaven.hasModel("book_encyclopedia_set_01")) {
      window.polyHaven.replaceGroupWithModel(P.book_stack, "book_encyclopedia_set_01", 0.36);
    }
    if (P.chai_stool && window.polyHaven.hasModel("folding_wooden_stool")) {
      const savedSteam = P.chai_stool.userData.steam || [];
      window.polyHaven.replaceGroupWithModel(P.chai_stool, "folding_wooden_stool", 0.56, (_h, grp) => {
        savedSteam.forEach((p) => grp.add(p));
        grp.userData.steam = savedSteam;
      });
    }
  }
  window.addEventListener("polyhaven:ready", upgradeWithPolyHaven);
  if (window.polyHaven?.state?.ready) upgradeWithPolyHaven();

  window.autoProps = {
    update,
    hide,
    resolveCues,
    available: Object.keys(P),
    root,
    getPropObject: (key) => P[key] || null,
    getVisibleProps: () =>
      Object.entries(P)
        .filter(([, obj]) => obj && obj.visible)
        .map(([key, obj]) => ({ key, obj })),
  };
})();
