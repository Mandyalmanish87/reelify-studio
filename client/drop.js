// Drag-and-drop character spawner for any point on the 3D world.
(() => {
  const ORIGIN_LAT = 0.0;
  const ORIGIN_LON = 0.0;
  const toLat = (z) => ORIGIN_LAT - z / 111200;
  const toLon = (x) => ORIGIN_LON + x / 94700;

  // Compact styles for the draggable button, floating ghost badge, and drop mode.
  const style = document.createElement("style");
  style.textContent = `
    #dropChar {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      cursor: grab;
    }
    #dropChar:active { cursor: grabbing; }
    #dropChar.armed {
      background: #134939;
      color: #dcffbe;
    }
    body.drop-aiming { cursor: crosshair !important; }
    body.drop-aiming * { cursor: crosshair !important; }
    #dropGhost {
      position: fixed;
      z-index: 9;
      pointer-events: none;
      transform: translate(-50%, -125%);
      background: rgba(12, 28, 25, 0.92);
      color: #f4fff9;
      border: 1.5px solid #4ef09c;
      border-radius: 12px;
      padding: 6px 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      font: 600 11px/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      white-space: nowrap;
      text-align: center;
    }
    #dropGhost b {
      display: block;
      font: 700 12px/1.2 Arial, sans-serif;
      color: #9ff7c6;
      margin-bottom: 2px;
    }
    #dropGhost[hidden] { display: none; }
    #dropHint {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 9;
      background: rgba(12, 28, 25, 0.92);
      color: #e8f7ef;
      border: 1px solid rgba(78, 240, 156, 0.45);
      border-radius: 999px;
      padding: 8px 16px;
      font: 600 12px/1.2 Arial, sans-serif;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
      pointer-events: none;
    }
    #dropHint[hidden] { display: none; }
  `;
  document.head.appendChild(style);

  // Floating ghost badge that follows the cursor while dragging / aiming.
  const ghost = document.createElement("div");
  ghost.id = "dropGhost";
  ghost.hidden = true;
  document.body.appendChild(ghost);

  const hint = document.createElement("div");
  hint.id = "dropHint";
  hint.hidden = true;
  hint.textContent = "Drop anywhere on the open world · Esc to cancel";
  document.body.appendChild(hint);

  // 3D beacon marker (glowing ground ring + vertical pole + floating orb).
  const marker = new THREE.Group();
  marker.visible = false;
  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.9, 32),
    new THREE.MeshBasicMaterial({
      color: 0x4ef09c,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
    }),
  );
  ringMesh.rotation.x = -Math.PI / 2;
  const poleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 10, 12),
    new THREE.MeshBasicMaterial({
      color: 0x4ef09c,
      transparent: true,
      opacity: 0.75,
      depthTest: false,
    }),
  );
  poleMesh.position.y = 5;
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0xdcffbe,
      depthTest: false,
    }),
  );
  headMesh.position.y = 10.2;
  marker.add(ringMesh, poleMesh, headMesh);
  marker.renderOrder = 999;
  if (typeof s !== "undefined" && s.add) s.add(marker);

  const btn = document.getElementById("dropChar");

  let dragging = false;
  let aiming = false;
  let startX = 0;
  let startY = 0;
  let moved = false;
  let activeHit = null;

  // Raycast the screen point to the 3D terrain (works in both MAP and WALK modes).
  function pickGround(clientX, clientY) {
    if (typeof ctrl !== "undefined" && !(typeof game !== "undefined" && game.on) && ctrl.pick) {
      const p = ctrl.pick(clientX, clientY);
      if (p) return p;
    }
    // Fallback raymarch directly from the active camera.
    const ndc = new THREE.Vector2(
      (clientX / innerWidth) * 2 - 1,
      -(clientY / innerHeight) * 2 + 1,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, cam);
    const o = ray.ray.origin;
    const d = ray.ray.direction;
    for (let t = 1; t < 2500; ) {
      const px = o.x + d.x * t;
      const py = o.y + d.y * t;
      const pz = o.z + d.z * t;
      const gh = typeof H === "function" ? H(px, pz) : 0;
      if (py <= gh + 0.15) return new THREE.Vector3(px, gh, pz);
      t += Math.max(0.45, (py - gh) * 0.45);
    }
    return null;
  }

  function updatePreview(clientX, clientY) {
    ghost.style.left = clientX + "px";
    ghost.style.top = clientY + "px";
    const hit = pickGround(clientX, clientY);
    activeHit = hit;
    if (hit) {
      const y = typeof floor === "function" ? floor(hit.x, hit.z) : hit.y;
      const msl = window.worldElevation ? window.worldElevation.toMSL(y) : 904 + y;
      marker.position.set(hit.x, y + 0.2, hit.z);
      marker.visible = true;
      ghost.innerHTML = `<b>Drop character here</b>${msl.toFixed(1)} m MSL (${(msl * 3.28084).toFixed(0)} ft)<br>${toLat(hit.z).toFixed(5)}, ${toLon(hit.x).toFixed(5)}`;
      dirty = true;
    } else {
      marker.visible = false;
      ghost.innerHTML = `<b>Move over open world ground</b>—`;
    }
  }

  function clearDropState() {
    dragging = false;
    aiming = false;
    moved = false;
    activeHit = null;
    marker.visible = false;
    ghost.hidden = true;
    hint.hidden = true;
    document.body.classList.remove("drop-aiming");
    if (btn) btn.classList.remove("armed");
    dirty = true;
  }

  function commitDrop(hit) {
    clearDropState();
    if (!hit) return;
    if (typeof game !== "undefined" && typeof game.dropAt === "function") {
      game.dropAt(hit.x, hit.z);
    }
  }

  if (btn) {
    btn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      e.stopPropagation();
      // If already in click-to-drop aiming mode, clicking the button again cancels it.
      if (aiming) {
        clearDropState();
        return;
      }
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      btn.classList.add("armed");
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {}
    });

    btn.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
        moved = true;
        ghost.hidden = false;
        hint.hidden = false;
        document.body.classList.add("drop-aiming");
      }
      if (moved) updatePreview(e.clientX, e.clientY);
    });

    btn.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        btn.releasePointerCapture(e.pointerId);
      } catch {}
      if (moved) {
        // Released after dragging across the map -> drop right here!
        const hit = pickGround(e.clientX, e.clientY) || activeHit;
        commitDrop(hit);
      } else {
        // Simple click -> toggle click-anywhere-to-drop aiming mode.
        dragging = false;
        aiming = true;
        ghost.hidden = false;
        hint.hidden = false;
        document.body.classList.add("drop-aiming");
        updatePreview(e.clientX, e.clientY);
      }
    });

    btn.addEventListener("pointercancel", () => clearDropState());
  }

  // Aiming mode (after clicking the Drop button once without dragging).
  addEventListener("pointermove", (e) => {
    if (!aiming) return;
    updatePreview(e.clientX, e.clientY);
  });

  addEventListener(
    "pointerdown",
    (e) => {
      if (!aiming) return;
      if (e.target === btn || btn?.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      const hit = pickGround(e.clientX, e.clientY) || activeHit;
      commitDrop(hit);
    },
    true,
  );

  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && (aiming || dragging)) clearDropState();
  });

  window.characterDrop = {
    arm: () => {
      aiming = true;
      ghost.hidden = false;
      hint.hidden = false;
      document.body.classList.add("drop-aiming");
      if (btn) btn.classList.add("armed");
    },
    dropAt: (x, z, yaw) => {
      if (typeof game !== "undefined" && game.dropAt) game.dropAt(x, z, yaw);
    },
    cancel: clearDropState,
  };
})();
