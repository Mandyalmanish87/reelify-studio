// Direct On-Canvas 3D Prop Transform Gizmo (Canva / CapCut / Blender-style!)
// Click ANY prop directly in the 9:16 preview to select it:
//   • Drag inside the box to move left / right / up / down anywhere in 3D space
//   • Drag any of the 4 corner handles to resize smoothly
//   • Mouse wheel over selected prop to push closer / farther (depth Z)
//   • Quick Reset (↺) & Delete (🗑) buttons right on the box
// Saves straight to sc.propOffsets -> studio-project.json & automatically hides during export!
(() => {
  if (typeof T === "undefined" || typeof cam === "undefined") return;

  const NAMES = {
    phone_call: "Phone Call",
    signal_tower: "Cell Tower",
    back_marksheet: "BACK Marksheet",
    chai_stool: "Chai Stool",
    book_stack: "Book Stack",
    backpack_shaheed: "Shaheed Bag",
    steam_pot: "Aloo Patila",
    angry_steam: "Ear Steam",
    banana_peel: "Banana Peel",
    sad_cloud: "Storm Cloud",
    guru_halo: "Guru Halo",
    AWARD_trophy: "AWARD Trophy",
    REELIFY_flag: "REELIFY Flag",
    confetti: "Confetti",
    studio_id_card: "Studio ID ID",
    exam_form: "Exam Form",
    mic_stand: "Mic Stand",
    heart_burst: "Sparkles",
  };

  const style = document.createElement("style");
  style.textContent = `
    #propGizmoLayer {
      position: absolute;
      inset: 0;
      z-index: 12;
      pointer-events: none;
      overflow: hidden;
    }
    #propGizmoLayer[hidden] { display: none !important; }
    #propGizmoHit {
      position: absolute;
      inset: 0;
      z-index: 11;
      pointer-events: auto;
      background: transparent;
      cursor: default;
    }
    #propGizmoHit[hidden] { display: none !important; }
    #pgBox {
      position: absolute;
      border: 1.5px solid #c8ff45;
      border-radius: 5px;
      box-shadow: 0 0 0 1px rgba(8,11,12,0.75), inset 0 0 0 1px rgba(8,11,12,0.35);
      pointer-events: auto;
      cursor: move;
      box-sizing: border-box;
    }
    #pgBox:active { cursor: grabbing; }
    #pgBox[hidden] { display: none !important; }
    .pg-handle {
      position: absolute;
      width: 11px;
      height: 11px;
      border-radius: 3px;
      background: #c8ff45;
      border: 1.5px solid #080b0c;
      box-shadow: 0 1px 4px rgba(0,0,0,0.65);
      pointer-events: auto;
    }
    .pg-handle.nw { left: -6px; top: -6px; cursor: nwse-resize; }
    .pg-handle.ne { right: -6px; top: -6px; cursor: nesw-resize; }
    .pg-handle.sw { left: -6px; bottom: -6px; cursor: nesw-resize; }
    .pg-handle.se { right: -6px; bottom: -6px; cursor: nwse-resize; }
    #pgTag {
      position: absolute;
      left: 0;
      top: -26px;
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 6px;
      border-radius: 6px;
      background: rgba(8, 11, 12, 0.9);
      border: 1px solid rgba(200, 255, 69, 0.55);
      color: #f2f4ee;
      font: 700 9.5px/1.2 'Inter', system-ui, sans-serif;
      white-space: nowrap;
      pointer-events: auto;
    }
    #pgTag button {
      border: none;
      background: transparent;
      color: #c8ff45;
      font-size: 11px;
      line-height: 1;
      padding: 1px 3px;
      border-radius: 4px;
      cursor: pointer;
      box-shadow: none;
    }
    #pgTag button:hover { background: rgba(255,255,255,0.14); }
    #pgTag button.del { color: #fca5a5; }
    #pgTag button.del:hover { background: #dc2626; color: #fff; }
    #pgCenterDot {
      position: absolute;
      left: 50%; top: 50%;
      width: 6px; height: 6px;
      margin: -3px 0 0 -3px;
      border-radius: 50%;
      background: rgba(200,255,69,0.9);
      border: 1px solid #080b0c;
      pointer-events: none;
    }
  `;
  document.head.appendChild(style);

  let hitLayer = null;
  let layer = null;
  let boxEl = null;
  let tagLbl = null;
  let mounted = false;

  let sel = null; // { sceneId, key, cueIdx }
  let drag = null;

  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const box3 = new T.Box3();
  const v3 = new T.Vector3();
  const corners = Array.from({ length: 8 }, () => new T.Vector3());
  const plane = new T.Plane();
  const hitPt = new T.Vector3();
  const camDir = new T.Vector3();
  const invRootQuat = new T.Quaternion();

  function getActiveScene() {
    return window.comedyReel?.getActiveScene?.() || null;
  }

  function getOffset(sc, key) {
    const o = sc?.propOffsets && sc.propOffsets[key];
    return {
      dx: Number(o?.dx) || 0,
      dy: Number(o?.dy) || 0,
      dz: Number(o?.dz) || 0,
      scale: o && Number(o.scale) > 0 ? Number(o.scale) : 1,
    };
  }

  function screenToWorldOnPlane(clientX, clientY, targetPlane) {
    // Map pointer against full WebGL viewport coordinates (exact match to cam.setViewOffset!)
    const x = (clientX / window.innerWidth) * 2 - 1;
    const y = -(clientY / window.innerHeight) * 2 + 1;
    ndc.set(x, y);
    raycaster.setFromCamera(ndc, cam);
    return raycaster.ray.intersectPlane(targetPlane, hitPt) ? hitPt.clone() : null;
  }

  function projectToFrameRect(worldPt, rfRect) {
    v3.copy(worldPt).project(cam);
    if (v3.z < -1 || v3.z > 1) return null;
    const winX = (v3.x * 0.5 + 0.5) * window.innerWidth;
    const winY = (-v3.y * 0.5 + 0.5) * window.innerHeight;
    return { x: winX - rfRect.left, y: winY - rfRect.top };
  }

  function pickPropAt(clientX, clientY) {
    const list = window.autoProps?.getVisibleProps?.() || [];
    if (!list.length) return null;
    const x = (clientX / window.innerWidth) * 2 - 1;
    const y = -(clientY / window.innerHeight) * 2 + 1;
    ndc.set(x, y);
    raycaster.setFromCamera(ndc, cam);
    // Test exact meshes first, fallback to loose bounding box so thin poles/flags are easy to click!
    const allMeshes = [];
    for (const item of list) {
      item.obj.updateMatrixWorld(true);
      item.obj.traverse((ch) => {
        if (ch.isMesh && !ch.userData.isContactAO && !ch.userData.isPlanarRef) {
          ch.userData.__pgKey = item.key;
          allMeshes.push(ch);
        }
      });
    }
    const hits = raycaster.intersectObjects(allMeshes, false);
    if (hits.length) return hits[0].object.userData.__pgKey || null;

    // Fallback: pick by 2D projected bounding box inside #reelFrame
    const rf = document.getElementById("reelFrame");
    if (!rf) return null;
    const r = rf.getBoundingClientRect();
    const px = clientX - r.left;
    const py = clientY - r.top;
    for (const item of list) {
      const bb = computeScreenBounds(item.obj, r);
      if (bb && px >= bb.x - 8 && px <= bb.x + bb.w + 8 && py >= bb.y - 8 && py <= bb.y + bb.h + 8) {
        return item.key;
      }
    }
    return null;
  }

  function computeScreenBounds(obj, rfRect) {
    obj.updateMatrixWorld(true);
    box3.setFromObject(obj);
    if (box3.isEmpty()) return null;
    const mn = box3.min, mx = box3.max;
    const xs = [mn.x, mx.x], ys = [mn.y, mx.y], zs = [mn.z, mx.z];
    let idx = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k < 2; k++) {
          corners[idx].set(xs[i], ys[j], zs[k]);
          const pt = projectToFrameRect(corners[idx], rfRect);
          idx++;
          if (!pt) continue;
          if (pt.x < minX) minX = pt.x;
          if (pt.x > maxX) maxX = pt.x;
          if (pt.y < minY) minY = pt.y;
          if (pt.y > maxY) maxY = pt.y;
        }
      }
    }
    if (!Number.isFinite(minX)) return null;
    const pad = 6;
    const x = minX - pad, y = minY - pad;
    const w = Math.max(28, maxX - minX + pad * 2);
    const h = Math.max(28, maxY - minY + pad * 2);
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  }

  function mount() {
    if (mounted) return;
    const rf = document.getElementById("reelFrame");
    if (!rf) return;
    mounted = true;

    hitLayer = document.createElement("div");
    hitLayer.id = "propGizmoHit";
    hitLayer.hidden = true;
    rf.appendChild(hitLayer);

    layer = document.createElement("div");
    layer.id = "propGizmoLayer";
    layer.hidden = true;
    layer.innerHTML = `
      <div id="pgBox" hidden>
        <div id="pgCenterDot"></div>
        <div id="pgTag">
          <span id="pgTagLbl">Prop</span>
          <button type="button" id="pgReset" title="Reset prop position & size">↺</button>
          <button type="button" id="pgDel" class="del" title="Delete prop from scene">🗑</button>
        </div>
        <div class="pg-handle nw" data-h="nw"></div>
        <div class="pg-handle ne" data-h="ne"></div>
        <div class="pg-handle sw" data-h="sw"></div>
        <div class="pg-handle se" data-h="se"></div>
      </div>
    `;
    rf.appendChild(layer);

    boxEl = document.getElementById("pgBox");
    tagLbl = document.getElementById("pgTagLbl");

    // Click inside 9:16 preview to select ANY visible prop (click empty sky/ground to deselect!)
    hitLayer.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || window.__reelExportLock) return;
      const picked = pickPropAt(e.clientX, e.clientY);
      if (picked) {
        const sc = getActiveScene();
        if (!sc) return;
        const cues = window.comedyReel?.ensurePropCues?.(sc.id) || [];
        const cueIdx = cues.findIndex((c) => c.key === picked);
        sel = { sceneId: sc.id, key: picked, cueIdx };
        startMoveDrag(e);
        e.stopPropagation();
      } else {
        sel = null;
        boxEl.hidden = true;
      }
    });

    // Drag inside selection box to move prop freely anywhere in 3D space!
    boxEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("#pgTag") || e.target.closest(".pg-handle")) return;
      if (e.button !== 0 || !sel) return;
      e.stopPropagation();
      startMoveDrag(e);
    });

    // Drag any corner handle to resize smoothly!
    boxEl.querySelectorAll(".pg-handle").forEach((hd) => {
      hd.addEventListener("pointerdown", (e) => {
        if (!sel || e.button !== 0) return;
        e.stopPropagation();
        const sc = getActiveScene();
        if (!sc) return;
        const off = getOffset(sc, sel.key);
        const r = boxEl.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const startDist = Math.max(18, Math.hypot(e.clientX - cx, e.clientY - cy));
        drag = {
          mode: "scale",
          sceneId: sc.id,
          key: sel.key,
          cx,
          cy,
          startDist,
          origScale: off.scale,
        };
      });
    });

    // Mouse wheel over selected prop nudges depth (dz: closer / farther from camera)
    boxEl.addEventListener("wheel", (e) => {
      if (!sel) return;
      e.preventDefault();
      e.stopPropagation();
      const sc = getActiveScene();
      if (!sc) return;
      const off = getOffset(sc, sel.key);
      const dz = off.dz + (e.deltaY > 0 ? -0.08 : 0.08);
      window.comedyReel?.setPropOffset?.(sc.id, sel.key, { dz: Number(Math.max(-2.5, Math.min(2.5, dz)).toFixed(2)) });
    }, { passive: false });

    document.getElementById("pgReset").onclick = (e) => {
      e.stopPropagation();
      if (!sel) return;
      window.comedyReel?.setPropOffset?.(sel.sceneId, sel.key, null);
    };
    document.getElementById("pgDel").onclick = (e) => {
      e.stopPropagation();
      if (!sel) return;
      const sc = getActiveScene();
      if (sc) {
        const cues = window.comedyReel?.ensurePropCues?.(sc.id) || [];
        const ci = sel.cueIdx >= 0 ? sel.cueIdx : cues.findIndex((c) => c.key === sel.key);
        if (ci >= 0) window.comedyReel?.removePropCue?.(sc.id, ci);
      }
      sel = null;
      boxEl.hidden = true;
      window.timelineEditor?.render?.();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", () => { drag = null; });
    requestAnimationFrame(loop);
  }

  const camRight = new T.Vector3();
  const camUp = new T.Vector3();

  function startMoveDrag(e) {
    if (!sel) return;
    const sc = getActiveScene();
    const obj = window.autoProps?.getPropObject?.(sel.key);
    if (!sc || !obj || !obj.visible) return;

    // Exact 1:1 pixel-locked sensitivity using camera frustum height at the prop's exact depth!
    // 10px dragged right = EXACTLY 10px moved right (zero ray-plane runaway!)
    const worldCenter = new T.Vector3();
    obj.getWorldPosition(worldCenter);
    const camDist = Math.max(0.5, cam.position.distanceTo(worldCenter));
    const frustumH = 2 * Math.tan((cam.fov * Math.PI) / 360) * camDist;
    const metersPerPx = frustumH / Math.max(200, window.innerHeight);

    cam.updateMatrixWorld(true);
    camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    camUp.setFromMatrixColumn(cam.matrixWorld, 1).normalize();

    const off = getOffset(sc, sel.key);
    const rootObj = window.autoProps.root;
    const rootScale = Math.max(0.1, rootObj?.scale?.x || 1);
    invRootQuat.copy(rootObj.quaternion).invert();

    drag = {
      mode: "move",
      sceneId: sc.id,
      key: sel.key,
      startX: e.clientX,
      startY: e.clientY,
      metersPerPx,
      right: camRight.clone(),
      up: camUp.clone(),
      origOff: off,
      rootScale,
    };
  }

  function onMove(e) {
    if (!drag) return;
    if (drag.mode === "move") {
      const dxPx = e.clientX - drag.startX;
      const dyPx = -(e.clientY - drag.startY);
      const deltaW = new T.Vector3()
        .addScaledVector(drag.right, dxPx * drag.metersPerPx)
        .addScaledVector(drag.up, dyPx * drag.metersPerPx);
      // Transform camera-aligned world movement cleanly into hero-local (dx, dy, dz)
      deltaW.applyQuaternion(invRootQuat).divideScalar(drag.rootScale);
      window.comedyReel?.setPropOffset?.(drag.sceneId, drag.key, {
        dx: Number(Math.max(-1.8, Math.min(1.8, drag.origOff.dx + deltaW.x)).toFixed(3)),
        dy: Number(Math.max(-1.2, Math.min(2.0, drag.origOff.dy + deltaW.y)).toFixed(3)),
        dz: Number(Math.max(-1.8, Math.min(1.8, drag.origOff.dz + deltaW.z)).toFixed(3)),
      });
    } else if (drag.mode === "scale") {
      const dist = Math.max(12, Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy));
      const nextScale = Math.max(0.3, Math.min(2.8, drag.origScale * (dist / drag.startDist)));
      window.comedyReel?.setPropOffset?.(drag.sceneId, drag.key, {
        scale: Number(nextScale.toFixed(2)),
      });
    }
  }

  function loop() {
    if (!mounted) return;
    const reelOn = document.body.classList.contains("reel-active") && !window.__reelExportLock;
    if (hitLayer) hitLayer.hidden = !reelOn;
    if (layer) layer.hidden = !reelOn;

    if (!reelOn || !sel) {
      if (boxEl) boxEl.hidden = true;
      requestAnimationFrame(loop);
      return;
    }

    const sc = getActiveScene();
    const obj = window.autoProps?.getPropObject?.(sel.key);
    const rf = document.getElementById("reelFrame");
    if (!sc || sc.id !== sel.sceneId || !obj || !obj.visible || !rf) {
      boxEl.hidden = true;
      requestAnimationFrame(loop);
      return;
    }

    const bb = computeScreenBounds(obj, rf.getBoundingClientRect());
    if (!bb) {
      boxEl.hidden = true;
    } else {
      const off = getOffset(sc, sel.key);
      boxEl.hidden = false;
      boxEl.style.left = `${bb.x}px`;
      boxEl.style.top = `${bb.y}px`;
      boxEl.style.width = `${bb.w}px`;
      boxEl.style.height = `${bb.h}px`;
      if (tagLbl) tagLbl.textContent = `${NAMES[sel.key] || sel.key} · ${off.scale.toFixed(2)}×`;
    }
    requestAnimationFrame(loop);
  }

  setTimeout(mount, 450);

  window.propGizmo = {
    select: (sceneId, key, cueIdx = -1) => {
      mount();
      sel = key ? { sceneId, key, cueIdx } : null;
    },
    clear: () => {
      sel = null;
      if (boxEl) boxEl.hidden = true;
    },
    getSelected: () => sel,
  };
})();
