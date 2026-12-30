// Sculpted Multi-Part Procedural 3D Prop Factory (three@0.128.0)
// ZERO bare-cube fallbacks: uses LatheGeometry, beveled ExtrudeGeometry, TubeGeometry
// along CatmullRomCurve3, sculpted profiles, realistic CanvasTextures (book pages/covers,
// backpack seams/zippers, keyboards, grilles, windows, alloy rims, labels).
(() => {
  if (typeof T === "undefined" || typeof s === "undefined") return;

  const mkM = (c, r = 0.5, m = 0.08, extra = {}) =>
    new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });

  const makeCardTex = (w, h, fn) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fn(c.getContext("2d"), w, h);
    const tx = new T.CanvasTexture(c);
    tx.encoding = T.sRGBEncoding;
    return tx;
  };

  function roundedRectShape(w, h, r) {
    const sh = new T.Shape();
    const x = -w / 2;
    const y = -h / 2;
    const rad = Math.min(r, w / 2, h / 2);
    sh.moveTo(x + rad, y);
    sh.lineTo(x + w - rad, y);
    sh.quadraticCurveTo(x + w, y, x + w, y + rad);
    sh.lineTo(x + w, y + h - rad);
    sh.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    sh.lineTo(x + rad, y + h);
    sh.quadraticCurveTo(x, y + h, x, y + h - rad);
    sh.lineTo(x, y + rad);
    sh.quadraticCurveTo(x, y, x + rad, y);
    return sh;
  }

  function makeRoundedBox(w, h, d, r, mat, bevel = 0.014) {
    const sh = roundedRectShape(w, h, r);
    const geo = new T.ExtrudeGeometry(sh, {
      depth: Math.max(0.005, d - bevel * 2),
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 8,
    });
    geo.center();
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeTube(pts, radius, mat, segs = 20, radialSegs = 8) {
    const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2])));
    const mesh = new T.Mesh(new T.TubeGeometry(curve, segs, radius, radialSegs, false), mat);
    mesh.castShadow = true;
    return mesh;
  }

  function makeLathe(pts, mat, segs = 24) {
    const v2 = pts.map(([x, y]) => new T.Vector2(Math.max(0.002, x), y));
    const mesh = new T.Mesh(new T.LatheGeometry(v2, segs), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeStrut(p1, p2, rad, mat) {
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
  }

  function cyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function sph(r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 16) {
    const m = new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    return m;
  }

  // Reusable high-detail CanvasTextures
  const pageTex = makeCardTex(256, 128, (ctx) => {
    ctx.fillStyle = "#f7f1de";
    ctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "rgba(130,115,88,0.28)" : "rgba(180,165,135,0.16)";
      ctx.fillRect(0, y, 256, 1.5);
    }
  });
  const keyboardTex = makeCardTex(256, 128, (ctx) => {
    ctx.fillStyle = "#27272a";
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#18181b";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 13; c++) {
        ctx.fillRect(10 + c * 18.2, 10 + r * 14.5, 14.5, 11);
      }
    }
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(82, 86, 92, 34); // trackpad
  });
  const backpackPatchTex = makeCardTex(256, 128, (ctx) => {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#f2c977";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = "#ffe36b";
    ctx.font = "900 28px Arial";
    ctx.textAlign = "center";
    ctx.fillText("REELIFY", 128, 56);
    ctx.fillStyle = "#fff";
    ctx.font = "700 22px monospace";
    ctx.fillText("UNI · 2026", 128, 92);
  });

  function buildSingleBook(w, h, d, coverHex, titleTxt = "Reelify Studio") {
    const b = new T.Group();
    const coverMat = mkM(coverHex, 0.72, 0.05);
    const goldMat = mkM(0xf2c977, 0.35, 0.65);
    const pMat = new T.MeshStandardMaterial({ map: pageTex, roughness: 0.9 });
    // Bottom & top hardcover boards (extending slightly past pages!)
    const bot = makeRoundedBox(w + 0.02, 0.014, d + 0.016, 0.006, coverMat, 0.004);
    bot.position.set(0.005, -h / 2 + 0.007, 0);
    const top = makeRoundedBox(w + 0.02, 0.014, d + 0.016, 0.006, coverMat, 0.004);
    top.position.set(0.005, h / 2 - 0.007, 0);
    b.add(bot, top);

    // Cream textured paper page block recessed cleanly inside covers
    const pages = new T.Mesh(new T.BoxGeometry(w - 0.012, h - 0.022, d - 0.014), pMat);
    pages.position.set(0.008, 0, 0);
    pages.castShadow = true;
    b.add(pages);

    // Rounded curved book spine on the left edge
    const spine = cyl(h * 0.52, h * 0.52, d + 0.016, 14, coverMat, -w / 2, 0, 0, Math.PI / 2);
    spine.scale.set(0.45, 1, 1);
    b.add(spine);

    // Raised gold spine bands
    for (const bz of [-d * 0.32, 0, d * 0.32]) {
      const band = cyl(h * 0.54, h * 0.54, 0.012, 12, goldMat, -w / 2 - 0.001, 0, bz, Math.PI / 2);
      band.scale.set(0.46, 1, 1);
      b.add(band);
    }

    // Printed front cover title plate
    const cTx = makeCardTex(256, 320, (ctx) => {
      ctx.fillStyle = "#" + new T.Color(coverHex).getHexString();
      ctx.fillRect(0, 0, 256, 320);
      ctx.strokeStyle = "#f2c977";
      ctx.lineWidth = 10;
      ctx.strokeRect(18, 18, 220, 284);
      ctx.fillStyle = "#ffe36b";
      ctx.font = "900 28px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(titleTxt.slice(0, 14), 128, 108);
      ctx.fillStyle = "#fff";
      ctx.font = "700 18px Arial";
      ctx.fillText("SEMESTER VOL.", 128, 152);
      ctx.fillStyle = "rgba(255,227,107,0.45)";
      ctx.fillRect(54, 210, 148, 8);
      ctx.fillRect(74, 232, 108, 6);
    });
    const covPlate = new T.Mesh(new T.PlaneGeometry(w - 0.03, d - 0.04), new T.MeshBasicMaterial({ map: cTx }));
    covPlate.rotation.x = -Math.PI / 2;
    covPlate.position.set(0.006, h / 2 + 0.001, 0);
    b.add(covPlate);

    // Silk ribbon bookmark peeking out
    const rib = makeTube([[0.02, 0, d * 0.45], [0.04, -0.008, d * 0.56], [0.02, -0.03, d * 0.62]], 0.008, mkM(0xdc2626, 0.7), 10, 6);
    b.add(rib);
    return b;
  }

  function buildWheel(r, w, x, y, z) {
    const g = new T.Group();
    g.position.set(x, y, z);
    const tire = new T.Mesh(new T.TorusGeometry(r * 0.74, r * 0.26, 12, 20), mkM(0x18181b, 0.88, 0.05));
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const rim = cyl(r * 0.56, r * 0.56, w * 0.82, 14, mkM(0xe4e4e7, 0.22, 0.9), 0, 0, 0, 0, 0, Math.PI / 2);
    const hub = cyl(r * 0.2, r * 0.2, w * 0.95, 10, mkM(0x3f3f46, 0.3, 0.8), 0, 0, 0, 0, 0, Math.PI / 2);
    g.add(tire, rim, hub);
    return g;
  }

  function buildPropMesh(entry) {
    const g = new T.Group();
    const c = entry.color ?? 0x2563eb;
    const ac = entry.accent ?? 0xffe36b;
    const mainMat = mkM(c, 0.44, 0.16);
    const accentMat = mkM(ac, 0.38, 0.32);
    const darkMat = mkM(0x18181b, 0.72, 0.18);
    const metalMat = mkM(0xd4d4d8, 0.24, 0.9);
    const woodMat = mkM(0x7c4a26, 0.78, 0.02);
    const leatherMat = mkM(0x3b2618, 0.62, 0.05);
    const glassMat = mkM(0x93c5fd, 0.1, 0.5, { transparent: true, opacity: 0.72 });
    const glowMat = new T.MeshBasicMaterial({ color: ac });
    const anim = {};

    switch (entry.archetype) {
      case "book_stack": {
        const vols = [
          [0.44, 0.088, 0.33, c, "MATHS - II", 0.0, 0.0],
          [0.41, 0.082, 0.31, 0xb91c1c, "THERMO", 0.015, 0.22],
          [0.39, 0.078, 0.29, 0x15803d, "DSA NOTES", -0.015, -0.18],
          [0.36, 0.074, 0.27, 0x1d3557, "REELIFY", 0.01, 0.35],
        ];
        let yCur = 0;
        vols.forEach(([w, h, d, col, ttl, ox, ry]) => {
          const bk = buildSingleBook(w, h, d, col, ttl);
          bk.position.set(ox, yCur + h / 2, 0);
          bk.rotation.y = ry;
          g.add(bk);
          yCur += h + 0.002;
        });
        break;
      }

      case "backpack": {
        const pack = new T.Group();
        // Rounded tapered sculpted fabric body
        const body = makeRoundedBox(0.38, 0.5, 0.2, 0.09, mainMat, 0.045);
        body.position.set(0, 0.29, 0);
        pack.add(body);
        // Sculpted upper rain flap curving over the top
        const flap = makeRoundedBox(0.39, 0.18, 0.22, 0.08, mainMat, 0.035);
        flap.position.set(0, 0.48, 0.02);
        flap.rotation.x = 0.18;
        pack.add(flap);
        // Zippered rounded front pouch
        const pouch = makeRoundedBox(0.28, 0.21, 0.08, 0.05, accentMat, 0.024);
        pouch.position.set(0, 0.2, 0.125);
        pack.add(pouch);
        // Metallic zipper track + pull tab
        pack.add(makeTube([[-0.11, 0.29, 0.165], [0, 0.305, 0.17], [0.11, 0.29, 0.165]], 0.009, metalMat, 14, 6));
        pack.add(cyl(0.012, 0.012, 0.035, 8, metalMat, 0.06, 0.275, 0.175));
        // Twin front buckle straps
        for (const sx of [-0.1, 0.1]) {
          const strap = makeRoundedBox(0.036, 0.22, 0.02, 0.008, leatherMat, 0.005);
          strap.position.set(sx, 0.38, 0.132);
          const buckle = makeRoundedBox(0.048, 0.04, 0.028, 0.006, metalMat, 0.004);
          buckle.position.set(sx, 0.31, 0.14);
          pack.add(strap, buckle);
        }
        // Reelify Studio stitched front patch
        const patch = new T.Mesh(new T.PlaneGeometry(0.16, 0.08), new T.MeshBasicMaterial({ map: backpackPatchTex }));
        patch.position.set(0, 0.2, 0.168);
        pack.add(patch);
        // Side mesh pocket + peeking water bottle
        pack.add(cyl(0.058, 0.054, 0.18, 12, darkMat, 0.21, 0.18, 0.0));
        pack.add(cyl(0.042, 0.042, 0.2, 12, glassMat, 0.21, 0.26, 0.0));
        pack.add(cyl(0.026, 0.026, 0.038, 10, accentMat, 0.21, 0.38, 0.0));
        // Top curved carry loop handle
        pack.add(makeTube([[-0.075, 0.56, -0.02], [-0.05, 0.65, -0.02], [0.05, 0.65, -0.02], [0.075, 0.56, -0.02]], 0.017, leatherMat, 14, 8));
        // Curved padded shoulder straps wrapping down the back
        for (const sx of [-0.1, 0.1]) {
          pack.add(
            makeTube(
              [
                [sx, 0.52, -0.09],
                [sx * 1.12, 0.48, -0.17],
                [sx * 1.18, 0.26, -0.2],
                [sx * 1.05, 0.1, -0.14],
              ],
              0.026,
              darkMat,
              16,
              8,
            ),
          );
        }
        pack.rotation.y = 0.28;
        g.add(pack);
        break;
      }

      case "bottle_cup": {
        // Revolved LatheGeometry Thermos / Bottle / Coffee Mug
        const isMug = /mug|cup/i.test(entry.name || "");
        const body = makeLathe(
          isMug
            ? [[0.0, 0], [0.11, 0], [0.12, 0.03], [0.125, 0.22], [0.132, 0.25], [0.118, 0.255], [0.11, 0.23]]
            : [[0.0, 0], [0.085, 0], [0.095, 0.03], [0.095, 0.3], [0.068, 0.38], [0.048, 0.42], [0.052, 0.45]],
          mainMat,
          28,
        );
        g.add(body);
        if (isMug) {
          g.add(makeTube([[0.12, 0.21, 0], [0.2, 0.19, 0], [0.2, 0.08, 0], [0.12, 0.06, 0]], 0.018, mainMat, 14, 8));
          g.add(cyl(0.112, 0.112, 0.015, 20, mkM(0x4b2a14, 0.25), 0, 0.225, 0));
        } else {
          g.add(cyl(0.054, 0.054, 0.065, 20, metalMat, 0, 0.46, 0));
          g.add(cyl(0.097, 0.097, 0.07, 24, accentMat, 0, 0.21, 0));
        }
        break;
      }

      case "chai_stool":
      case "cooking_pot": {
        const isChai = entry.archetype === "chai_stool";
        // Turned wooden stool with cross-braces
        const seat = cyl(0.22, 0.21, 0.05, 22, woodMat, 0, 0.34, 0);
        g.add(seat);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.78;
          g.add(cyl(0.024, 0.03, 0.36, 10, woodMat, Math.cos(a) * 0.145, 0.17, Math.sin(a) * 0.145, Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14));
        }
        if (isChai) {
          // Revolved terracotta kulhad cup!
          const cup = makeLathe([[0, 0], [0.055, 0], [0.085, 0.14], [0.094, 0.17], [0.082, 0.172], [0.068, 0.14]], mkM(0xc2653a, 0.9), 24);
          cup.position.set(0, 0.365, 0);
          g.add(cup);
          g.add(cyl(0.078, 0.078, 0.01, 18, mkM(0xd49a64, 0.22), 0, 0.51, 0));
        } else {
          // Revolved steel cooking patila + flared rim + curved ear handles!
          const pot = makeLathe([[0, 0], [0.14, 0], [0.18, 0.04], [0.185, 0.19], [0.21, 0.215], [0.19, 0.22]], metalMat, 26);
          pot.position.set(0, 0.365, 0);
          g.add(pot);
          for (const sx of [-1, 1]) {
            g.add(makeTube([[sx * 0.18, 0.5, -0.05], [sx * 0.24, 0.51, 0], [sx * 0.18, 0.5, 0.05]], 0.012, metalMat, 10, 6));
          }
          g.add(sph(0.05, mkM(0xb8864b, 0.85), -0.05, 0.54, 0, 1.2, 0.85, 0.9));
          g.add(sph(0.045, mkM(0xb8864b, 0.85), 0.05, 0.56, 0.03, 1.1, 0.82, 0.95));
        }
        const puffs = [];
        for (let i = 0; i < 3; i++) {
          const p = sph(0.045, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false }), 0, 0.62, 0, 1, 1, 1, 10);
          g.add(p);
          puffs.push(p);
        }
        anim.steam = puffs;
        break;
      }

      case "chair_stool": {
        const seat = makeRoundedBox(0.46, 0.065, 0.44, 0.05, mainMat, 0.02);
        seat.position.set(0, 0.44, 0);
        const back = makeRoundedBox(0.46, 0.44, 0.06, 0.06, mainMat, 0.02);
        back.position.set(0, 0.72, -0.2);
        back.rotation.x = -0.1;
        g.add(seat, back);
        for (const [lx, lz] of [[-0.19, 0.17], [0.19, 0.17], [-0.19, -0.17], [0.19, -0.17]]) {
          g.add(cyl(0.02, 0.026, 0.44, 10, metalMat, lx, 0.22, lz));
        }
        // Curved armrests
        for (const sx of [-1, 1]) {
          g.add(makeTube([[sx * 0.22, 0.46, 0.15], [sx * 0.22, 0.64, 0.12], [sx * 0.22, 0.64, -0.16]], 0.018, darkMat, 12, 8));
        }
        break;
      }

      case "bed_desk": {
        const top = makeRoundedBox(0.86, 0.045, 0.48, 0.04, woodMat, 0.014);
        top.position.set(0, 0.62, 0);
        g.add(top);
        // Sculpted drawer cabinet under right side
        const cab = makeRoundedBox(0.28, 0.36, 0.42, 0.02, mainMat, 0.012);
        cab.position.set(0.24, 0.42, 0);
        g.add(cab);
        for (const dy of [0.34, 0.48]) {
          g.add(sph(0.018, metalMat, 0.24, dy, 0.225));
        }
        for (const [lx, lz] of [[-0.36, 0.19], [-0.36, -0.19], [0.36, 0.19], [0.36, -0.19]]) {
          g.add(cyl(0.022, 0.022, 0.62, 10, darkMat, lx, 0.31, lz));
        }
        break;
      }

      case "umbrella": {
        const canopy = makeLathe(
          [[0, 0.32], [0.12, 0.3], [0.28, 0.24], [0.42, 0.14], [0.48, 0.06], [0.46, 0.04]],
          mkM(c, 0.55, 0.05, { side: T.DoubleSide }),
          12,
        );
        canopy.position.set(0, 1.38, 0);
        g.add(canopy);
        g.add(cyl(0.016, 0.018, 1.25, 8, metalMat, 0, 1.08, 0));
        // Classic J-shaped wooden handle
        g.add(makeTube([[0, 0.48, 0], [0, 0.34, 0], [0.06, 0.28, 0], [0.13, 0.34, 0]], 0.02, woodMat, 14, 8));
        break;
      }

      case "fan_unit": {
        const base = makeLathe([[0, 0], [0.2, 0], [0.18, 0.04], [0.07, 0.08]], darkMat, 24);
        g.add(base);
        g.add(cyl(0.026, 0.032, 0.72, 12, metalMat, 0, 0.42, 0));
        const head = new T.Group();
        head.position.set(0, 0.82, 0);
        head.add(cyl(0.08, 0.09, 0.14, 16, mainMat, 0, 0, -0.05, Math.PI / 2));
        const cage = new T.Mesh(new T.TorusGeometry(0.26, 0.012, 8, 28), metalMat);
        cage.position.z = 0.06;
        head.add(cage);
        const blades = new T.Group();
        blades.position.z = 0.06;
        for (let i = 0; i < 4; i++) {
          const bl = makeRoundedBox(0.09, 0.22, 0.012, 0.03, accentMat, 0.004);
          const wrap = new T.Group();
          wrap.rotation.z = (i / 4) * Math.PI * 2;
          bl.position.set(0, 0.12, 0);
          bl.rotation.y = 0.32;
          wrap.add(bl);
          blades.add(wrap);
        }
        blades.add(sph(0.042, metalMat, 0, 0, 0.015));
        head.add(blades);
        g.add(head);
        anim.spinZ = blades;
        break;
      }

      case "helmet_hat": {
        const dome = sph(0.24, mainMat, 0, 0.24, 0, 1.0, 0.96, 1.12, 24);
        g.add(dome);
        const visor = sph(0.22, glassMat, 0, 0.22, 0.075, 0.95, 0.56, 0.88, 20);
        g.add(visor);
        const stripe = makeTube([[0, 0.45, -0.14], [0, 0.48, 0], [0, 0.45, 0.14]], 0.025, accentMat, 12, 8);
        g.add(stripe);
        break;
      }

      case "aeroplane": {
        const pl = new T.Group();
        pl.position.set(0, 1.85, 0);
        pl.rotation.y = 0.42;
        // Streamlined LatheGeometry fuselage (smooth nose cone -> cabin -> tapered tail!)
        const fuse = makeLathe(
          [[0, 0.68], [0.06, 0.58], [0.115, 0.4], [0.12, -0.3], [0.075, -0.58], [0.02, -0.68]],
          mainMat,
          24,
        );
        fuse.rotation.x = Math.PI / 2;
        pl.add(fuse);
        // Wrap-around dark cockpit windshield
        const cock = sph(0.09, glassMat, 0, 0.075, 0.4, 1.05, 0.6, 1.25);
        pl.add(cock);
        // Swept beveled airfoil wings
        const wingShape = new T.Shape();
        wingShape.moveTo(0, 0.14);
        wingShape.lineTo(0.68, -0.16);
        wingShape.lineTo(0.68, -0.26);
        wingShape.lineTo(0, -0.12);
        wingShape.lineTo(-0.68, -0.26);
        wingShape.lineTo(-0.68, -0.16);
        wingShape.closePath();
        const wingGeo = new T.ExtrudeGeometry(wingShape, { depth: 0.026, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
        wingGeo.rotateX(Math.PI / 2);
        const wings = new T.Mesh(wingGeo, mainMat);
        wings.position.set(0, -0.015, 0.06);
        wings.castShadow = true;
        pl.add(wings);
        // Vertical swept tail fin
        const finSh = new T.Shape();
        finSh.moveTo(0, 0);
        finSh.lineTo(0.22, 0);
        finSh.lineTo(0.08, 0.3);
        finSh.lineTo(-0.04, 0.3);
        finSh.closePath();
        const finGeo = new T.ExtrudeGeometry(finSh, { depth: 0.022, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 });
        finGeo.center();
        finGeo.rotateY(Math.PI / 2);
        const fin = new T.Mesh(finGeo, accentMat);
        fin.position.set(0, 0.18, -0.48);
        pl.add(fin);
        // Horizontal tailplane
        const tailP = makeRoundedBox(0.46, 0.022, 0.12, 0.02, accentMat, 0.006);
        tailP.position.set(0, 0.02, -0.5);
        pl.add(tailP);
        // Sculpted twin turbofan jet engines
        for (const sx of [-0.3, 0.3]) {
          const eng = makeLathe([[0.048, -0.12], [0.062, -0.04], [0.062, 0.08], [0.052, 0.12], [0.04, 0.11]], metalMat, 16);
          eng.rotation.x = Math.PI / 2;
          eng.position.set(sx, -0.08, 0.02);
          pl.add(eng);
          pl.add(cyl(0.038, 0.038, 0.02, 12, darkMat, sx, -0.08, 0.125, Math.PI / 2));
        }
        pl.add(sph(0.028, new T.MeshBasicMaterial({ color: 0xff3b30 }), -0.68, 0.0, -0.16));
        pl.add(sph(0.028, new T.MeshBasicMaterial({ color: 0x22c55e }), 0.68, 0.0, -0.16));
        g.add(pl);
        anim.fly = pl;
        break;
      }

      case "helicopter": {
        const heli = new T.Group();
        heli.position.set(0, 1.9, 0);
        heli.rotation.y = 0.55;
        heli.add(sph(0.24, mainMat, 0, 0, 0.06, 0.92, 0.82, 1.48, 22));
        heli.add(sph(0.2, glassMat, 0, 0.045, 0.24, 0.86, 0.58, 0.92, 18));
        heli.add(cyl(0.035, 0.085, 0.72, 14, mainMat, 0, 0.04, -0.45, Math.PI / 2));
        const tFin = makeRoundedBox(0.032, 0.26, 0.14, 0.03, accentMat, 0.008);
        tFin.position.set(0, 0.1, -0.78);
        heli.add(tFin);
        for (const sx of [-0.19, 0.19]) {
          heli.add(makeTube([[sx, -0.25, 0.34], [sx, -0.25, -0.22]], 0.018, darkMat, 10, 8));
          heli.add(makeTube([[sx * 0.65, -0.12, 0.14], [sx, -0.25, 0.18]], 0.014, metalMat, 6, 6));
          heli.add(makeTube([[sx * 0.65, -0.12, -0.06], [sx, -0.25, -0.08]], 0.014, metalMat, 6, 6));
        }
        const rotor = new T.Group();
        rotor.position.set(0, 0.26, 0.02);
        rotor.add(cyl(0.035, 0.045, 0.1, 10, metalMat, 0, -0.04, 0));
        rotor.add(makeRoundedBox(1.22, 0.016, 0.065, 0.01, darkMat, 0.004));
        rotor.add(makeRoundedBox(0.065, 0.016, 1.22, 0.01, darkMat, 0.004));
        heli.add(rotor);
        const tRot = makeRoundedBox(0.02, 0.24, 0.04, 0.008, accentMat, 0.004);
        tRot.position.set(0.045, 0.1, -0.78);
        heli.add(tRot);
        g.add(heli);
        anim.fly = heli;
        anim.rotor = rotor;
        anim.tailRotor = tRot;
        break;
      }

      case "rocket": {
        const rk = new T.Group();
        rk.position.set(0, 0.9, 0);
        rk.add(makeLathe([[0, 1.28], [0.09, 1.12], [0.16, 0.85], [0.18, 0.25], [0.14, -0.1], [0.08, -0.12]], mainMat, 26));
        rk.add(cyl(0.172, 0.175, 0.12, 22, accentMat, 0, 0.68, 0));
        rk.add(cyl(0.07, 0.12, 0.18, 16, darkMat, 0, -0.2, 0));
        rk.add(sph(0.075, glassMat, 0, 0.56, 0.145, 1, 1, 0.35));
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          const fin = makeRoundedBox(0.032, 0.34, 0.2, 0.03, accentMat, 0.008);
          fin.position.set(Math.cos(a) * 0.2, -0.02, Math.sin(a) * 0.2);
          fin.rotation.y = -a + Math.PI / 2;
          rk.add(fin);
        }
        const flame = makeLathe([[0, -0.52], [0.09, -0.34], [0.1, -0.24], [0, -0.24]], new T.MeshBasicMaterial({ color: 0xff7b21 }), 14);
        rk.add(flame);
        g.add(rk);
        anim.bob = rk;
        anim.flame = flame;
        break;
      }

      case "car": {
        const car = new T.Group();
        // Authentic sculpted side-profile car ExtrudeGeometry!
        const sh = new T.Shape();
        sh.moveTo(-0.56, 0.14);
        sh.lineTo(0.56, 0.14);
        sh.quadraticCurveTo(0.6, 0.24, 0.54, 0.3);
        sh.lineTo(0.28, 0.34);
        sh.lineTo(0.12, 0.52);
        sh.lineTo(-0.28, 0.52);
        sh.lineTo(-0.46, 0.34);
        sh.quadraticCurveTo(-0.58, 0.3, -0.56, 0.14);
        const bodyGeo = new T.ExtrudeGeometry(sh, { depth: 0.54, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
        bodyGeo.center();
        bodyGeo.rotateY(Math.PI / 2);
        const bodyMesh = new T.Mesh(bodyGeo, mainMat);
        bodyMesh.position.y = 0.31;
        bodyMesh.castShadow = true;
        car.add(bodyMesh);
        // Wrap-around glass cabin greenhouse
        const glassMesh = makeRoundedBox(0.56, 0.15, 0.48, 0.04, glassMat, 0.014);
        glassMesh.position.set(0, 0.44, -0.05);
        car.add(glassMesh);
        // Headlights + taillights + chrome grille
        const grille = makeRoundedBox(0.24, 0.07, 0.03, 0.015, metalMat, 0.004);
        grille.position.set(0, 0.24, 0.59);
        car.add(grille);
        for (const sx of [-0.2, 0.2]) {
          car.add(sph(0.048, new T.MeshBasicMaterial({ color: 0xfef08a }), sx, 0.26, 0.59, 1.2, 0.7, 0.5));
          car.add(sph(0.045, new T.MeshBasicMaterial({ color: 0xff3b30 }), sx, 0.27, -0.58, 1.3, 0.65, 0.5));
        }
        for (const [wx, wz] of [[-0.31, 0.34], [0.31, 0.34], [-0.31, -0.34], [0.31, -0.34]]) {
          car.add(buildWheel(0.135, 0.085, wx, 0.135, wz));
        }
        car.rotation.y = 0.45;
        g.add(car);
        break;
      }

      case "auto_rickshaw": {
        const au = new T.Group();
        const green = mkM(0x15803d, 0.44, 0.18);
        const yellow = mkM(0xfacc15, 0.45, 0.1);
        const base = makeRoundedBox(0.52, 0.26, 0.86, 0.09, green, 0.025);
        base.position.set(0, 0.28, 0);
        const hood = makeRoundedBox(0.54, 0.09, 0.84, 0.05, yellow, 0.025);
        hood.position.set(0, 0.69, -0.02);
        au.add(base, hood);
        for (const [px, pz] of [[-0.23, 0.26], [0.23, 0.26], [-0.23, -0.36], [0.23, -0.36]]) {
          au.add(cyl(0.016, 0.016, 0.34, 8, darkMat, px, 0.52, pz));
        }
        const wind = makeRoundedBox(0.44, 0.22, 0.025, 0.03, glassMat, 0.008);
        wind.position.set(0, 0.52, 0.34);
        wind.rotation.x = -0.14;
        au.add(wind);
        au.add(sph(0.06, new T.MeshBasicMaterial({ color: 0xfef08a }), 0, 0.3, 0.45, 1, 1, 0.6));
        au.add(buildWheel(0.115, 0.075, 0, 0.115, 0.38));
        au.add(buildWheel(0.115, 0.075, -0.27, 0.115, -0.28));
        au.add(buildWheel(0.115, 0.075, 0.27, 0.115, -0.28));
        au.rotation.y = 0.42;
        g.add(au);
        break;
      }

      case "bus": {
        const bus = new T.Group();
        const body = makeRoundedBox(0.66, 0.56, 1.36, 0.09, mainMat, 0.03);
        body.position.set(0, 0.45, 0);
        bus.add(body);
        const stripe = makeRoundedBox(0.68, 0.09, 1.38, 0.02, accentMat, 0.008);
        stripe.position.set(0, 0.33, 0);
        const glassBand = makeRoundedBox(0.68, 0.2, 1.18, 0.03, glassMat, 0.01);
        glassBand.position.set(0, 0.57, 0.02);
        bus.add(stripe, glassBand);
        for (const [wx, wz] of [[-0.33, 0.44], [0.33, 0.44], [-0.33, -0.44], [0.33, -0.44]]) {
          bus.add(buildWheel(0.15, 0.095, wx, 0.15, wz));
        }
        bus.rotation.y = 0.45;
        g.add(bus);
        break;
      }

      case "bike": {
        const bk = new T.Group();
        bk.add(buildWheel(0.18, 0.065, 0, 0.18, 0.34));
        bk.add(buildWheel(0.18, 0.065, 0, 0.18, -0.34));
        bk.add(makeTube([[0, 0.18, -0.34], [0, 0.36, -0.14], [0, 0.42, 0.22], [0, 0.18, 0.34]], 0.022, darkMat, 18, 8));
        bk.add(sph(0.13, mainMat, 0, 0.44, 0.08, 0.85, 0.72, 1.45)); // sculpted fuel tank
        const saddle = makeRoundedBox(0.16, 0.075, 0.3, 0.035, leatherMat, 0.018);
        saddle.position.set(0, 0.42, -0.16);
        bk.add(saddle);
        bk.add(makeTube([[-0.22, 0.55, 0.18], [-0.08, 0.52, 0.22], [0.08, 0.52, 0.22], [0.22, 0.55, 0.18]], 0.016, metalMat, 12, 8));
        bk.add(sph(0.055, new T.MeshBasicMaterial({ color: 0xfef08a }), 0, 0.47, 0.32));
        bk.rotation.y = 0.55;
        g.add(bk);
        break;
      }

      case "drone": {
        const dr = new T.Group();
        dr.position.set(0, 1.85, 0);
        dr.add(makeRoundedBox(0.24, 0.085, 0.28, 0.05, mainMat, 0.02));
        dr.add(sph(0.052, darkMat, 0, -0.06, 0.12));
        const rotors = [];
        for (const [rx, rz] of [[-0.25, 0.22], [0.25, 0.22], [-0.25, -0.22], [0.25, -0.22]]) {
          dr.add(makeTube([[0, 0, 0], [rx, 0.03, rz]], 0.018, darkMat, 6, 6));
          dr.add(cyl(0.032, 0.032, 0.04, 12, metalMat, rx, 0.04, rz));
          const rM = makeRoundedBox(0.24, 0.01, 0.028, 0.008, accentMat, 0.003);
          rM.position.set(rx, 0.068, rz);
          dr.add(rM);
          rotors.push(rM);
        }
        g.add(dr);
        anim.bob = dr;
        anim.rotors = rotors;
        break;
      }

      case "human": {
        // Smooth sculpted articulated human companion (NOT Minecraft cubes!)
        const hu = new T.Group();
        const skin = mkM(0xdc9a62, 0.68);
        const pants = mkM(0x1f2937, 0.78);
        const shoe = mkM(0x111827, 0.55);
        for (const sx of [-0.09, 0.09]) {
          hu.add(cyl(0.064, 0.052, 0.44, 14, pants, sx, 0.26, 0));
          const sh = sph(0.068, shoe, sx, 0.045, 0.04, 0.9, 0.55, 1.45);
          hu.add(sh);
        }
        // Sculpted rounded jacket torso + collar
        const torso = makeRoundedBox(0.36, 0.46, 0.21, 0.09, mainMat, 0.035);
        torso.position.set(0, 0.72, 0);
        hu.add(torso);
        hu.add(cyl(0.062, 0.068, 0.1, 14, skin, 0, 0.99, 0));
        // Smooth head + ears + nose + eyes + hair/cap
        const hd = new T.Group();
        hd.position.set(0, 1.15, 0);
        hd.add(sph(0.145, skin, 0, 0, 0, 0.95, 1.05, 0.96, 20));
        hd.add(sph(0.15, accentMat, 0, 0.05, -0.015, 0.98, 0.78, 1.0, 20)); // cap/hair
        hd.add(sph(0.022, darkMat, -0.048, 0.015, 0.128));
        hd.add(sph(0.022, darkMat, 0.048, 0.015, 0.128));
        hd.add(sph(0.018, skin, 0, -0.015, 0.142));
        hu.add(hd);
        // Smooth cylindrical arms with shoulder spheres & hands
        for (const sx of [-1, 1]) {
          const armGrp = new T.Group();
          armGrp.position.set(sx * 0.22, 0.89, 0);
          armGrp.add(sph(0.062, mainMat, 0, 0, 0));
          armGrp.add(cyl(0.052, 0.044, 0.36, 12, mainMat, 0, -0.18, 0));
          armGrp.add(sph(0.046, skin, 0, -0.37, 0));
          hu.add(armGrp);
          if (sx === 1) anim.waveArm = armGrp;
        }
        // Floating Reelify nameplate
        const tx = makeCardTex(256, 64, (ctx) => {
          ctx.fillStyle = "rgba(12,16,26,0.88)";
          ctx.fillRect(4, 6, 248, 52);
          ctx.strokeStyle = "#f2c977";
          ctx.lineWidth = 4;
          ctx.strokeRect(4, 6, 248, 52);
          ctx.fillStyle = "#ffe36b";
          ctx.font = "800 26px Arial";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(entry.shortName.slice(0, 16), 128, 33);
        });
        const tag = new T.Mesh(new T.PlaneGeometry(0.52, 0.13), new T.MeshBasicMaterial({ map: tx, transparent: true }));
        tag.position.set(0, 1.46, 0);
        hu.add(tag);
        g.add(hu);
        anim.bob = hu;
        break;
      }

      case "laptop": {
        const lp = new T.Group();
        lp.position.set(0, 0.78, 0);
        const base = makeRoundedBox(0.52, 0.028, 0.36, 0.025, metalMat, 0.008);
        lp.add(base);
        const kb = new T.Mesh(new T.PlaneGeometry(0.46, 0.28), new T.MeshBasicMaterial({ map: keyboardTex }));
        kb.rotation.x = -Math.PI / 2;
        kb.position.y = 0.015;
        lp.add(kb);
        const lid = makeRoundedBox(0.5, 0.32, 0.02, 0.022, mainMat, 0.007);
        lid.position.set(0, 0.16, -0.17);
        lid.rotation.x = -0.18;
        lp.add(lid);
        const scrTx = makeCardTex(256, 160, (ctx) => {
          ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, 256, 160);
          ctx.fillStyle = "#38bdf8"; ctx.font = "900 24px monospace"; ctx.fillText("Reelify Studio", 22, 48);
          ctx.fillStyle = "#4ade80"; ctx.font = "700 18px monospace"; ctx.fillText("> status: BACK...", 22, 92);
          ctx.fillStyle = "#ffe36b"; ctx.fillText("> ctrl+z life()", 22, 128);
        });
        const scr = new T.Mesh(new T.PlaneGeometry(0.45, 0.27), new T.MeshBasicMaterial({ map: scrTx }));
        scr.position.set(0, 0.16, -0.156);
        scr.rotation.x = -0.18;
        lp.add(scr);
        g.add(lp);
        anim.bob = lp;
        break;
      }

      case "phone_card": {
        const ph = new T.Group();
        ph.position.set(0, 1.48, 0);
        ph.userData.noGlow = true;
        ph.add(makeRoundedBox(0.32, 0.62, 0.036, 0.052, darkMat, 0.01));
        const camIsland = makeRoundedBox(0.11, 0.11, 0.014, 0.02, darkMat, 0.003);
        camIsland.position.set(-0.068, 0.19, -0.02);
        ph.add(camIsland);
        const tx = makeCardTex(512, 1024, (ctx, w, h) => {
          const bg = ctx.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, "#101828"); bg.addColorStop(1, "#0b0f18");
          ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#000"; ctx.fillRect(176, 30, 160, 42);
          ctx.fillStyle = "#fca5a5"; ctx.font = "800 32px Arial"; ctx.textAlign = "center";
          ctx.fillText("INCOMING CALL", w / 2, 170);
          ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(w / 2, 340, 96, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "900 92px Arial"; ctx.textBaseline = "middle"; ctx.fillText("P", w / 2, 344); ctx.textBaseline = "alphabetic";
          ctx.font = "900 80px Arial"; ctx.fillText("PAPA", w / 2, 540);
          ctx.fillStyle = "#fde047"; ctx.font = "700 34px Arial"; ctx.fillText("“Incoming call...”", w / 2, 608);
          ctx.fillStyle = "#dc2626"; ctx.fillRect(96, 668, 320, 68);
          ctx.fillStyle = "#fff"; ctx.font = "800 30px Arial"; ctx.fillText("NO NETWORK", w / 2, 712);
          ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(146, 875, 56, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(366, 875, 56, 0, Math.PI * 2); ctx.fill();
        });
        const scrGeo = new T.ShapeGeometry(roundedRectShape(0.282, 0.578, 0.038));
        const pA = scrGeo.attributes.position, uA = scrGeo.attributes.uv;
        for (let i = 0; i < pA.count; i++) uA.setXY(i, (pA.getX(i) + 0.141) / 0.282, (pA.getY(i) + 0.289) / 0.578);
        const scr = new T.Mesh(scrGeo, new T.MeshBasicMaterial({ map: tx }));
        scr.position.z = 0.019;
        scr.userData.noGlow = true;
        ph.add(scr);
        g.add(ph);
        g.userData.noGlow = true;
        anim.shake = ph;
        break;
      }

      case "doc_card":
      case "studio_id_card":
      case "tv_board": {
        const isWide = entry.archetype === "studio_id_card" || entry.archetype === "tv_board";
        const w = isWide ? 0.74 : 0.62;
        const h = isWide ? 0.46 : 0.78;
        const bg = new T.Group();
        bg.position.set(0, 1.5, 0);
        bg.add(makeRoundedBox(w + 0.03, h + 0.03, 0.03, 0.035, darkMat, 0.01));
        const tx = makeCardTex(512, isWide ? 320 : 620, (ctx, cw, ch) => {
          ctx.fillStyle = "#fdf8ea"; ctx.fillRect(0, 0, cw, ch);
          ctx.fillStyle = entry.css || "#1d3557"; ctx.fillRect(0, 0, cw, 74);
          ctx.fillStyle = "#ffe36b"; ctx.font = "900 30px Arial"; ctx.textAlign = "center";
          ctx.fillText("Reelify Studio", cw / 2, 48);
          ctx.fillStyle = "#111"; ctx.font = "900 34px Impact, Arial";
          ctx.fillText(entry.shortName.slice(0, 18).toUpperCase(), cw / 2, ch * 0.48);
          ctx.fillStyle = "#dc2626"; ctx.font = "800 30px Arial";
          ctx.fillText(entry.archetype === "studio_id_card" ? "ID: XXXX-4200" : "BACK / VERIFIED!", cw / 2, ch * 0.74);
        });
        const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx }));
        face.position.z = 0.018;
        bg.add(face);
        g.add(bg);
        anim.bob = bg;
        break;
      }

      case "trophy_award": {
        const ped = makeRoundedBox(0.42, 0.56, 0.36, 0.04, darkMat, 0.018);
        ped.position.y = 0.28;
        g.add(ped);
        const gold = mkM(0xffcf33, 0.2, 0.92);
        // Sculpted revolved chalice cup!
        const cup = makeLathe(
          [[0, 0], [0.1, 0], [0.09, 0.04], [0.032, 0.09], [0.032, 0.2], [0.11, 0.26], [0.165, 0.42], [0.18, 0.46], [0.155, 0.46], [0.14, 0.41]],
          gold,
          28,
        );
        cup.position.y = 0.56;
        g.add(cup);
        for (const sx of [-1, 1]) {
          g.add(makeTube([[sx * 0.13, 0.86, 0], [sx * 0.23, 0.92, 0], [sx * 0.22, 0.78, 0], [sx * 0.11, 0.76, 0]], 0.016, gold, 14, 8));
        }
        break;
      }

      case "balloon": {
        const bl = new T.Group();
        bl.position.set(0, 1.85, 0);
        bl.add(makeLathe([[0, -0.2], [0.08, -0.18], [0.24, 0.05], [0.34, 0.3], [0.28, 0.52], [0.12, 0.64], [0, 0.66]], mainMat, 24));
        bl.add(cyl(0.342, 0.34, 0.09, 24, accentMat, 0, 0.3, 0));
        const basket = makeRoundedBox(0.22, 0.18, 0.22, 0.03, woodMat, 0.014);
        basket.position.set(0, -0.45, 0);
        bl.add(basket);
        for (const [rx, rz] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) {
          bl.add(makeTube([[rx, -0.16, rz], [rx, -0.36, rz]], 0.008, darkMat, 6, 6));
        }
        g.add(bl);
        anim.bob = bl;
        break;
      }

      case "ufo": {
        const uf = new T.Group();
        uf.position.set(0, 2.0, 0);
        uf.add(makeLathe([[0, -0.1], [0.28, -0.08], [0.46, 0], [0.26, 0.1], [0, 0.12]], metalMat, 28));
        uf.add(sph(0.19, glassMat, 0, 0.12, 0, 1, 0.72, 1, 20));
        const ring = new T.Group();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ring.add(sph(0.036, glowMat, Math.cos(a) * 0.34, -0.04, Math.sin(a) * 0.34));
        }
        uf.add(ring);
        g.add(uf);
        anim.bob = uf;
        anim.spin = ring;
        break;
      }

      case "tree_nature": {
        if (window.propPbr?.buildLSystemTree) {
          g.add(window.propPbr.buildLSystemTree(c, (entry.name?.length || 3) * 0.7));
        } else {
          g.add(cyl(0.06, 0.11, 0.72, 12, woodMat, 0, 0.36, 0));
          g.add(sph(0.38, mainMat, 0, 0.98, 0, 1, 1.1, 1, 16));
        }
        break;
      }

      case "boulder": {
        const rock = new T.Mesh(new T.IcosahedronGeometry(0.42, 2), mkM(c, 0.92, 0.02));
        rock.scale.set(1.25, 0.78, 0.95);
        rock.position.y = 0.28;
        rock.castShadow = true;
        g.add(rock);
        break;
      }

      case "campfire": {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.add(sph(0.08, mkM(0x57534e, 0.92), Math.cos(a) * 0.28, 0.06, Math.sin(a) * 0.28, 1.2, 0.75, 1.0, 10));
        }
        for (let i = 0; i < 3; i++) {
          g.add(cyl(0.04, 0.045, 0.44, 10, woodMat, 0, 0.12, 0, 1.1, (i / 3) * Math.PI * 2, 0));
        }
        const flame = makeLathe([[0, 0.42], [0.09, 0.22], [0.13, 0.06], [0, 0]], new T.MeshBasicMaterial({ color: 0xff6b21 }), 14);
        flame.position.y = 0.12;
        g.add(flame);
        anim.flame = flame;
        break;
      }

      case "building_arch": {
        const b = makeRoundedBox(0.84, 0.9, 0.52, 0.03, mainMat, 0.016);
        b.position.y = 0.45;
        g.add(b);
        const roof = new T.Mesh(new T.ConeGeometry(0.68, 0.34, 4), accentMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 1.07;
        g.add(roof);
        for (const r of [0.35, 0.65]) {
          for (const cx of [-0.22, 0, 0.22]) {
            const win = makeRoundedBox(0.12, 0.15, 0.03, 0.015, glassMat, 0.005);
            win.position.set(cx, r, 0.268);
            g.add(win);
          }
        }
        break;
      }

      case "flag_pole": {
        g.add(cyl(0.018, 0.025, 2.2, 12, metalMat, 0, 1.1, 0));
        g.add(sph(0.045, mkM(0xffcf33, 0.22, 0.9), 0, 2.22, 0));
        const banner = makeRoundedBox(0.56, 0.28, 0.016, 0.02, mainMat, 0.005);
        banner.position.set(0.28, 1.92, 0);
        g.add(banner);
        anim.flag = banner;
        break;
      }

      case "lamp_tower":
      case "signal_tower": {
        g.userData.noGlow = true;
        const steel = mkM(0x94a3b8, 0.42, 0.78);
        const darkSteel = mkM(0x475569, 0.5, 0.72);
        const radome = mkM(0xf1f5f9, 0.36, 0.12);
        const pad = makeRoundedBox(0.46, 0.08, 0.46, 0.04, mkM(0x9ca3af, 0.9, 0.04), 0.01);
        pad.position.y = 0.04;
        g.add(pad);
        const levels = [
          { y: 0.08, r: 0.18 }, { y: 0.44, r: 0.145 }, { y: 0.80, r: 0.115 }, { y: 1.14, r: 0.09 }, { y: 1.46, r: 0.072 },
        ];
        const cr = (lv, i) => {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          return [Math.cos(a) * lv.r, lv.y, Math.sin(a) * lv.r];
        };
        for (let li = 0; li < levels.length - 1; li++) {
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            const p0 = cr(levels[li], i), p1 = cr(levels[li], j), q0 = cr(levels[li + 1], i), q1 = cr(levels[li + 1], j);
            [makeStrut(p0, q0, 0.011, steel), makeStrut(q0, q1, 0.007, darkSteel), makeStrut(p0, q1, 0.005, darkSteel), makeStrut(p1, q0, 0.005, darkSteel)].forEach((st) => st && g.add(st));
          }
        }
        g.add(cyl(0.16, 0.16, 0.022, 16, darkSteel, 0, 1.46, 0));
        const rail = new T.Mesh(new T.TorusGeometry(0.155, 0.007, 6, 20), steel);
        rail.rotation.x = Math.PI / 2; rail.position.y = 1.54; g.add(rail);
        g.add(cyl(0.018, 0.024, 0.42, 10, steel, 0, 1.67, 0));
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          const pnl = makeRoundedBox(0.068, 0.28, 0.028, 0.012, radome, 0.005);
          pnl.position.set(Math.cos(a) * 0.12, 1.68, Math.sin(a) * 0.12);
          pnl.rotation.y = -a + Math.PI / 2;
          g.add(pnl);
        }
        const orb = sph(0.032, new T.MeshBasicMaterial({ color: 0xff2222 }), 0, 1.9, 0);
        orb.userData.noGlow = true;
        g.add(orb);
        anim.pulse = orb;
        break;
      }

      case "cloud_fx": {
        g.userData.noGlow = true;
        const cl = new T.Group();
        cl.position.set(0, 2.52, 0);
        const darkB = mkM(0x475569, 0.92), midC = mkM(0x94a3b8, 0.88), topC = mkM(0xe2e8f0, 0.85);
        [
          [-0.28, -0.07, 0.02, 0.14, 0.68, darkB], [-0.09, -0.08, 0.04, 0.16, 0.64, darkB], [0.11, -0.08, 0.03, 0.16, 0.64, darkB],
          [-0.33, 0.01, -0.02, 0.14, 0.88, midC], [0.32, 0.0, -0.02, 0.135, 0.88, midC], [-0.14, 0.02, -0.05, 0.19, 0.92, midC], [0.16, 0.02, -0.04, 0.18, 0.9, midC],
          [-0.18, 0.12, 0.01, 0.16, 0.92, topC], [0.02, 0.16, 0.02, 0.21, 0.95, topC], [0.2, 0.10, 0.02, 0.14, 0.92, topC],
        ].forEach(([px, py, pz, r, sy, m]) => cl.add(sph(r, m, px, py, pz, 1.08, sy, 0.85, 16)));
        g.add(cl);
        anim.bob = cl;
        break;
      }

      case "banana_peel": {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.3;
          g.add(
            makeTube(
              [[0, 0.1, 0], [Math.sin(a) * 0.1, 0.08, Math.cos(a) * 0.1], [Math.sin(a) * 0.22, 0.025, Math.cos(a) * 0.22]],
              0.032,
              mkM(0xfacc15, 0.4),
              10,
              8,
            ),
          );
        }
        g.add(cyl(0.022, 0.032, 0.08, 8, mkM(0x713f12, 0.8), 0, 0.12, 0));
        break;
      }

      case "guru_halo": {
        g.userData.noGlow = true;
        const hg = new T.Group();
        hg.position.set(0, 2.0, -0.18);
        const gm = new T.MeshStandardMaterial({ color: 0xffd66b, emissive: 0xf59e0b, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.22 });
        hg.add(new T.Mesh(new T.TorusGeometry(0.30, 0.011, 10, 48), gm));
        hg.add(new T.Mesh(new T.TorusGeometry(0.365, 0.009, 10, 48), gm));
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const rl = i % 2 === 0 ? 0.09 : 0.055;
          const ray = new T.Mesh(new T.ConeGeometry(0.012, rl, 5), gm);
          ray.position.set(Math.cos(a) * (0.365 + rl * 0.5), Math.sin(a) * (0.365 + rl * 0.5), 0);
          ray.rotation.z = a - Math.PI / 2;
          hg.add(ray);
        }
        g.add(hg);
        anim.spinZ = hg;
        break;
      }

      case "dino_mini": {
        const d = new T.Group();
        d.add(sph(0.24, mainMat, 0, 0.56, 0, 0.9, 0.85, 1.45, 18));
        d.add(sph(0.2, mainMat, 0, 0.92, 0.34, 0.88, 0.78, 1.18, 18));
        d.add(cyl(0.065, 0.09, 0.4, 12, mainMat, -0.14, 0.22, -0.05));
        d.add(cyl(0.065, 0.09, 0.4, 12, mainMat, 0.14, 0.22, -0.05));
        d.add(makeTube([[0, 0.52, -0.22], [0, 0.48, -0.52], [0, 0.44, -0.78]], 0.08, accentMat, 12, 10));
        g.add(d);
        anim.bob = d;
        break;
      }

      default: {
        // Sculpted beveled suitcase / gadget / trunk (NO flat bare cubes!)
        const body = makeRoundedBox(0.46, 0.38, 0.26, 0.06, mainMat, 0.025);
        body.position.y = 0.22;
        g.add(body);
        g.add(makeTube([[-0.09, 0.42, 0], [-0.08, 0.5, 0], [0.08, 0.5, 0], [0.09, 0.42, 0]], 0.018, leatherMat, 12, 8));
        for (const sx of [-0.14, 0.14]) {
          const clasp = makeRoundedBox(0.045, 0.06, 0.025, 0.008, metalMat, 0.004);
          clasp.position.set(sx, 0.3, 0.14);
          g.add(clasp);
        }
        const trimBand = makeRoundedBox(0.32, 0.05, 0.02, 0.01, accentMat, 0.005);
        trimBand.position.set(0, 0.16, 0.135);
        g.add(trimBand);
        break;
      }
    }

    g.scale.setScalar(entry.scale || 1.0);
    g.userData.anim = anim;
    window.propPbr?.enhanceGroup?.(g, entry);

    // Upgrade matching catalog archetypes with REAL 1K CC0 scanned Poly Haven .gltf models!
    if (window.polyHaven?.state?.ready && window.polyHaven?.replaceGroupWithModel) {
      const phMap = {
        book_stack: ["book_encyclopedia_set_01", 0.36],
        chai_stool: ["folding_wooden_stool", 0.56],
        chair_stool: ["SchoolChair_01", 0.88],
        bed_desk: ["WoodenTable_01", 0.78],
        boulder: ["boulder_01", 0.72],
        tree_nature: /fern/i.test(entry.name || "")
          ? ["fern_02", 0.62]
          : /grass|lawn/i.test(entry.name || "")
            ? ["grass_medium_02", 0.52]
            : /pot|plant/i.test(entry.name || "")
              ? ["potted_plant_02", 0.84]
              : ["shrub_02", 0.88],
      };
      const match = phMap[entry.archetype];
      if (match && window.polyHaven.hasModel(match[0])) {
        const keepSteam = anim.steam || [];
        window.polyHaven.replaceGroupWithModel(g, match[0], match[1], (_h, grp) => {
          keepSteam.forEach((p) => grp.add(p));
        });
      }
    }
    return g;
  }

  // Manager for custom props spawned per scene from the 7,200+ library
  const customRoot = new T.Group();
  customRoot.name = "ReelifyLibraryProps";
  customRoot.visible = false;
  s.add(customRoot);

  let builtKey = "";
  const SLOT_OFFSETS = [
    [-0.56, 0.0, 0.22],
    [0.56, 0.0, 0.22],
    [-0.52, 0.0, -0.35],
    [0.52, 0.0, -0.35],
    [0.0, 0.0, -0.62],
    [0.0, 0.0, 0.56],
  ];

  function update(sc, u, elapsed, hero) {
    const ids = Array.isArray(sc?.libraryProps) ? sc.libraryProps : [];
    if (!ids.length || !hero || !hero.visible || !window.PropCatalog) {
      customRoot.visible = false;
      return;
    }
    const key = `${sc.id}:${ids.join(",")}`;
    if (key !== builtKey) {
      builtKey = key;
      while (customRoot.children.length) customRoot.remove(customRoot.children[0]);
      ids.slice(0, 6).forEach((id, idx) => {
        const entry = window.PropCatalog.getById(id);
        if (!entry) return;
        const m = buildPropMesh(entry);
        const [ox, oy, oz] = SLOT_OFFSETS[idx % SLOT_OFFSETS.length];
        m.position.set(ox, oy, oz);
        customRoot.add(m);
      });
    }
    customRoot.visible = true;
    customRoot.position.copy(hero.position);
    customRoot.rotation.set(0, hero.rotation.y, 0);

    customRoot.children.forEach((child, idx) => {
      const a = child.userData.anim || {};
      if (a.fly) {
        a.fly.position.y = 1.85 + Math.sin(elapsed * 2.2 + idx) * 0.14;
        a.fly.position.x = Math.sin(elapsed * 1.1 + idx) * 0.22;
      }
      if (a.rotor) a.rotor.rotation.y = elapsed * 24;
      if (a.tailRotor) a.tailRotor.rotation.x = elapsed * 28;
      if (a.rotors) a.rotors.forEach((r) => (r.rotation.y = elapsed * 32));
      if (a.bob) {
        if (a.bobBaseY === undefined) a.bobBaseY = a.bob.position.y;
        a.bob.position.y = a.bobBaseY + Math.sin(elapsed * 2.5 + idx) * 0.08;
      }
      if (a.spin) a.spin.rotation.y = elapsed * 2.6;
      if (a.spinZ) a.spinZ.rotation.z = elapsed * 1.4;
      if (a.flame) a.flame.scale.y = 0.8 + Math.abs(Math.sin(elapsed * 18)) * 0.5;
      if (a.flag) a.flag.rotation.y = Math.sin(elapsed * 5 + idx) * 0.18;
      if (a.shake) a.shake.rotation.z = Math.sin(elapsed * 24) * 0.05;
      if (a.pulse) a.pulse.scale.setScalar(0.88 + Math.abs(Math.sin(elapsed * 4.5)) * 0.24);
      if (a.waveArm) a.waveArm.rotation.z = -0.3 + Math.sin(elapsed * 5) * 0.35;
      if (a.steam) {
        a.steam.forEach((p, i) => {
          const cyc = (elapsed * 0.75 + i * 0.33) % 1;
          p.position.y = 0.62 + cyc * 0.45;
          p.scale.setScalar(0.7 + cyc * 1.2);
          p.material.opacity = (1 - cyc) * 0.42;
        });
      }
    });
  }

  function hide() {
    customRoot.visible = false;
  }

  function rebuild() {
    builtKey = "";
  }

  window.propFactory = { buildPropMesh, update, hide, rebuild, customRoot };
})();
