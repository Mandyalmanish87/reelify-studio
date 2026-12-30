// Searchable 7,200+ Prop Library Browser Drawer (Obsidian & Champagne-Gold)
// Spawns daily-life items, vehicles, aeroplanes, helicopters, rockets, human models,
// hostel furniture, electronics, open world buildings, sports gear, and comedy VFX straight into any scene!
(() => {
  const style = document.createElement("style");
  style.textContent = `
    #propBrowser {
      position: fixed;
      top: 12px;
      right: 12px;
      bottom: 64px;
      width: min(390px, calc(100vw - 24px));
      z-index: 28;
      display: flex;
      flex-direction: column;
      background: linear-gradient(168deg, rgba(16, 22, 36, 0.96) 0%, rgba(9, 13, 22, 0.98) 100%);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(242, 201, 119, 0.34);
      border-radius: 16px;
      padding: 14px;
      color: #f6f1e6;
      font-family: 'Inter', system-ui, sans-serif;
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72);
      overflow: hidden;
    }
    #propBrowser[hidden] { display: none !important; }
    .pb-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .pb-kicker {
      font: 700 9px/1 'Inter', sans-serif;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #f2c977;
    }
    .pb-title {
      font: 700 16px/1.2 'Playfair Display', Georgia, serif;
      color: #fff6e0;
      margin-top: 2px;
    }
    .pb-close {
      width: 28px;
      height: 28px;
      padding: 0;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.06);
      color: #f6f1e6;
      font-size: 12px;
      box-shadow: none;
    }
    .pb-close:hover {
      background: rgba(242, 201, 119, 0.22);
      color: #f2c977;
    }
    .pb-search {
      width: 100%;
      margin: 0 0 8px !important;
      padding: 8px 11px !important;
      border-radius: 10px !important;
      background: rgba(6, 9, 16, 0.78) !important;
      border: 1px solid rgba(242, 201, 119, 0.3) !important;
      color: #fff6e0 !important;
      font: 500 11.5px/1.2 'Inter', sans-serif !important;
      outline: none;
    }
    .pb-search:focus {
      border-color: #f2c977 !important;
      box-shadow: 0 0 0 2px rgba(242, 201, 119, 0.16);
    }
    .pb-cats {
      display: flex;
      gap: 5px;
      overflow-x: auto;
      padding-bottom: 6px;
      margin-bottom: 6px;
      flex-shrink: 0;
      scrollbar-width: thin;
    }
    .pb-cat {
      flex-shrink: 0;
      height: 25px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.04);
      color: rgba(246, 241, 230, 0.76);
      font: 600 9.5px/1 'Inter', sans-serif;
      box-shadow: none;
      white-space: nowrap;
    }
    .pb-cat.active {
      background: linear-gradient(135deg, #f2c977, #d69848);
      border-color: #ffe8b2;
      color: #16100a;
      font-weight: 700;
    }
    .pb-active-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 7px;
      padding: 6px;
      border-radius: 9px;
      background: rgba(242, 201, 119, 0.07);
      border: 1px solid rgba(242, 201, 119, 0.2);
      max-height: 62px;
      overflow-y: auto;
      flex-shrink: 0;
    }
    .pb-active-strip[hidden] { display: none !important; }
    .pb-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 7px;
      border-radius: 999px;
      background: rgba(12, 16, 26, 0.9);
      border: 1px solid rgba(242, 201, 119, 0.45);
      color: #f2c977;
      font: 600 9px/1 'Inter', sans-serif;
    }
    .pb-chip button {
      width: 14px;
      height: 14px;
      padding: 0;
      border-radius: 50%;
      background: transparent;
      color: #ff8078;
      font-size: 11px;
      line-height: 1;
      box-shadow: none;
    }
    .pb-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font: 600 9.5px/1.2 'Inter', sans-serif;
      color: rgba(246, 241, 230, 0.6);
      margin-bottom: 6px;
      flex-shrink: 0;
    }
    .pb-grid {
      flex: 1;
      overflow-y: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      align-content: start;
      padding-right: 3px;
    }
    .pb-card {
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.032);
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .pb-card:hover {
      border-color: rgba(242, 201, 119, 0.55);
      background: rgba(242, 201, 119, 0.08);
    }
    .pb-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 16px;
    }
    .pb-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.35);
    }
    .pb-name {
      font: 600 10px/1.25 'Inter', sans-serif;
      color: #fff6e0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 25px;
    }
    .pb-sub {
      font: 500 8.5px/1 ui-monospace, monospace;
      color: rgba(246, 241, 230, 0.52);
    }
    .pb-add {
      margin-top: 2px;
      height: 24px;
      padding: 0 6px;
      border-radius: 7px;
      border: 1px solid rgba(242, 201, 119, 0.4);
      background: rgba(242, 201, 119, 0.14);
      color: #f2c977;
      font: 700 9.5px/1 'Inter', sans-serif;
      box-shadow: none;
    }
    .pb-add:hover {
      background: linear-gradient(135deg, #f2c977, #d69848);
      color: #16100a;
    }
    .pb-more {
      margin-top: 8px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.06);
      color: #fff6e0;
      font: 600 10px/1 'Inter', sans-serif;
      box-shadow: none;
      flex-shrink: 0;
    }
    .pb-more[hidden] { display: none !important; }
  `;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.id = "propBrowser";
  el.hidden = true;
  el.innerHTML = `
    <div class="pb-head">
      <div>
        <div class="pb-kicker">Reelify Studio · 3D ASSET LIBRARY</div>
        <div class="pb-title" id="pbTitle">7,200+ Props &amp; Models</div>
      </div>
      <button type="button" class="pb-close" id="pbClose" aria-label="Close">✕</button>
    </div>
    <input type="search" id="pbSearch" class="pb-search" placeholder="Search aeroplane, car, auto, papa, laptop, chai, tree…" autocomplete="off" />
    <div id="pbRealismBar" style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px;flex-shrink:0;"></div>
    <div class="pb-cats" id="pbCats"></div>
    <div class="pb-active-strip" id="pbActiveStrip" hidden></div>
    <div class="pb-meta">
      <span id="pbCount">7,200 items</span>
      <span id="pbSceneLbl" style="color:#f2c977;">S01 · Max 6 / scene</span>
    </div>
    <div class="pb-grid" id="pbGrid"></div>
    <button type="button" class="pb-more" id="pbMore" hidden>Load more props</button>
  `;
  document.body.appendChild(el);

  const pbSearch = document.getElementById("pbSearch");
  const pbCats = document.getElementById("pbCats");
  const pbGrid = document.getElementById("pbGrid");
  const pbCount = document.getElementById("pbCount");
  const pbSceneLbl = document.getElementById("pbSceneLbl");
  const pbActiveStrip = document.getElementById("pbActiveStrip");
  const pbMore = document.getElementById("pbMore");

  let activeCat = "all";
  let shownLimit = 40;
  let builtCats = false;
  let builtRealism = false;

  function renderRealismBar() {
    const bar = document.getElementById("pbRealismBar");
    if (builtRealism || !bar || !window.propPbr) return;
    builtRealism = true;
    const toggles = [
      ["pbr", "PBR+Disp"],
      ["sssGlow", "SSS+Glow"],
      ["particles", "Particles"],
      ["volumetric", "God Rays"],
      ["reflection", "Reflect"],
      ["contactAO", "AO"],
    ];
    for (const [k, label] of toggles) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pb-cat" + (window.propPbr.settings[k] ? " active" : "");
      b.style.height = "21px";
      b.style.fontSize = "8.5px";
      b.textContent = label;
      b.onclick = () => {
        const next = !window.propPbr.settings[k];
        window.propPbr.setSetting(k, next);
        b.classList.toggle("active", next);
        window.propFactory?.rebuild?.();
        window.studioToast?.(`Prop ${label}: ${next ? "ON" : "OFF"}`, 1500);
      };
      bar.appendChild(b);
    }
    const vb = document.createElement("button");
    vb.type = "button";
    vb.className = "pb-cat";
    vb.style.height = "21px";
    vb.style.fontSize = "8.5px";
    vb.textContent = "Verdant 1K";
    vb.onclick = () => {
      const next = !(window.polyHaven?.state?.verdantEnabled);
      window.polyHaven?.applyVerdantTerrain?.(next);
      vb.classList.toggle("active", next);
      window.studioToast?.(`Poly Haven Verdant 1K subtle detail: ${next ? "ON" : "OFF (Natural)"}`, 1800);
    };
    bar.appendChild(vb);
  }

  function currentScene() {
    return window.comedyReel?.getActiveScene?.() || window.comedyReel?.scenes?.[0] || null;
  }

  function renderCats() {
    if (builtCats || !window.PropCatalog) return;
    builtCats = true;
    pbCats.innerHTML = "";
    const all = [
      { id: "polyhaven", label: "🌿 Poly Haven 1K", icon: "" },
      { id: "all", label: `All (${window.PropCatalog.COUNT})`, icon: "✨" },
      ...window.PropCatalog.CATEGORIES,
    ];
    for (const c of all) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pb-cat" + (c.id === activeCat ? " active" : "");
      b.textContent = c.icon ? `${c.icon} ${c.label}` : c.label;
      b.onclick = () => {
        activeCat = c.id;
        shownLimit = 40;
        pbCats.querySelectorAll(".pb-cat").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        renderResults();
      };
      pbCats.appendChild(b);
    }
  }

  function renderActiveChips() {
    const sc = currentScene();
    if (!sc || !window.PropCatalog) {
      pbActiveStrip.hidden = true;
      return;
    }
    pbSceneLbl.textContent = `S${String(sc.id).padStart(2, "0")} · ${(sc.libraryProps || []).length}/6 spawned`;
    const ids = Array.isArray(sc.libraryProps) ? sc.libraryProps : [];
    const phIds = Array.isArray(sc.polyHavenProps) ? sc.polyHavenProps : [];
    if (!ids.length && !phIds.length) {
      pbActiveStrip.hidden = true;
      return;
    }
    pbActiveStrip.hidden = false;
    pbActiveStrip.innerHTML = "";
    for (const pid of phIds) {
      const chip = document.createElement("span");
      chip.className = "pb-chip";
      chip.style.borderColor = "#4ade80";
      chip.style.color = "#86efac";
      chip.textContent = `🌿 ${pid}`;
      const x = document.createElement("button");
      x.type = "button";
      x.textContent = "×";
      x.onclick = () => {
        window.comedyReel?.removePolyHavenProp?.(sc.id, pid);
        renderActiveChips();
      };
      chip.appendChild(x);
      pbActiveStrip.appendChild(chip);
    }
    for (const id of ids) {
      const item = window.PropCatalog.getById(id);
      if (!item) continue;
      const chip = document.createElement("span");
      chip.className = "pb-chip";
      chip.textContent = `${item.icon} ${item.shortName}`;
      const x = document.createElement("button");
      x.type = "button";
      x.textContent = "×";
      x.title = "Remove from scene";
      x.onclick = () => {
        window.comedyReel?.removeLibraryProp?.(sc.id, id);
        renderActiveChips();
      };
      chip.appendChild(x);
      pbActiveStrip.appendChild(chip);
    }
  }

  function renderResults() {
    if (!window.PropCatalog) return;
    renderRealismBar();
    renderCats();
    renderActiveChips();
    if (activeCat === "polyhaven") {
      const models = window.polyHaven?.listModels?.() || [];
      const q = pbSearch.value.trim().toLowerCase();
      const filtered = q ? models.filter((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)) : models;
      pbCount.textContent = `${filtered.length} real CC0 1K GLTF scans (Verdant Trail + open world)`;
      pbGrid.innerHTML = "";
      for (const m of filtered) {
        const card = document.createElement("div");
        card.className = "pb-card";
        card.style.borderColor = "rgba(74, 222, 128, 0.35)";
        card.innerHTML = `
          <div class="pb-card-top"><span>${m.icon}</span><span style="font:700 8px monospace;color:#86efac;">1K GLTF</span></div>
          <div class="pb-name" title="${m.name}">${m.name}</div>
          <div class="pb-sub">Poly Haven CC0 · ${m.height}m</div>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pb-add";
        btn.textContent = "+ Add 1K Scan";
        btn.onclick = () => {
          const sc = currentScene();
          if (!sc) return;
          if (window.comedyReel?.addPolyHavenProp?.(sc.id, m.id)) {
            renderActiveChips();
            window.studioToast?.(`Added 1K scan ${m.name} → S${String(sc.id).padStart(2, "0")}`, 1800);
          }
        };
        card.appendChild(btn);
        pbGrid.appendChild(card);
      }
      pbMore.hidden = true;
      return;
    }
    const res = window.PropCatalog.search(pbSearch.value, activeCat, shownLimit, 0);
    pbCount.textContent = `${res.total.toLocaleString()} items (showing ${res.items.length})`;
    pbGrid.innerHTML = "";
    for (const item of res.items) {
      const card = document.createElement("div");
      card.className = "pb-card";
      card.innerHTML = `
        <div class="pb-card-top">
          <span>${item.icon}</span>
          <span class="pb-dot" style="background:${item.css};"></span>
        </div>
        <div class="pb-name" title="${item.name}">${item.name}</div>
        <div class="pb-sub">${item.archetype} · ${item.scale}×</div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pb-add";
      btn.textContent = "+ Add to Scene";
      btn.onclick = () => {
        const sc = currentScene();
        if (!sc) return;
        const ok = window.comedyReel?.addLibraryProp?.(sc.id, item.id);
        if (ok) {
          renderActiveChips();
          window.studioToast?.(`Added ${item.icon} ${item.shortName} → S${String(sc.id).padStart(2, "0")}`, 1800);
        }
      };
      card.appendChild(btn);
      pbGrid.appendChild(card);
    }
    pbMore.hidden = res.items.length >= res.total;
  }

  pbSearch.oninput = () => {
    shownLimit = 40;
    renderResults();
  };
  pbMore.onclick = () => {
    shownLimit += 60;
    renderResults();
  };
  document.getElementById("pbClose").onclick = () => {
    el.hidden = true;
  };

  window.propBrowser = {
    open: () => {
      el.hidden = false;
      renderResults();
      pbSearch.focus();
    },
    close: () => {
      el.hidden = true;
    },
    toggle: () => {
      el.hidden = !el.hidden;
      if (!el.hidden) {
        renderResults();
        pbSearch.focus();
      }
    },
    refresh: renderActiveChips,
  };
})();
