// Premiere-Pro / After-Effects Style Multitrack Timeline Editor
// Edit Video Scenes, Captions, Props & Audio live right beneath the 9:16 Reel Studio!
// Supports: scrubbing, drag-to-move prop cues, left/right trim handles, inline caption edit,
// live 3D prop placement (X/Y/Z/Scale), prop type switching, +Add Prop, and Delete!
(() => {
  const PROP_LABELS = {
    phone_call: ["📱", "Phone Call"],
    signal_tower: ["📡", "Cell Tower"],
    back_marksheet: ["📄", "BACK Marksheet"],
    chai_stool: ["☕", "Chai Stool"],
    book_stack: ["📚", "Book Stack"],
    backpack_shaheed: ["🎒", "Shaheed Bag"],
    steam_pot: ["🍲", "Aloo Patila"],
    angry_steam: ["♨️", "Ear Steam"],
    banana_peel: ["🍌", "Banana Peel"],
    sad_cloud: ["🌧️", "Storm Cloud"],
    guru_halo: ["😇", "Guru Halo"],
    AWARD_trophy: ["🏆", "AWARD Trophy"],
    REELIFY_flag: ["🚩", "REELIFY Flag"],
    confetti: ["🎉", "Confetti"],
    studio_id_card: ["🪪", "Studio ID ID"],
    exam_form: ["📝", "Exam Form"],
    mic_stand: ["🎤", "Mic Stand"],
    heart_burst: ["✨", "Sparkles"],
  };

  const style = document.createElement("style");
  style.textContent = `
    #multitrackTimeline {
      position: fixed;
      left: 12px;
      right: 12px;
      bottom: 58px;
      height: 228px;
      z-index: 22;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, rgba(13, 18, 29, 0.96) 0%, rgba(8, 11, 18, 0.98) 100%);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(242, 201, 119, 0.32);
      border-radius: 14px;
      box-shadow: 0 -10px 44px rgba(0, 0, 0, 0.65);
      color: #f6f1e6;
      font-family: 'Inter', system-ui, sans-serif;
      overflow: hidden;
      user-select: none;
    }
    #multitrackTimeline[hidden] { display: none !important; }
    #multitrackTimeline.collapsed { height: 34px; }
    #multitrackTimeline.collapsed .mt-inspector,
    #multitrackTimeline.collapsed .mt-body { display: none !important; }

    /* Upper pane bottom clearance is driven cleanly by --nle-upper-bottom in studio-theme.css */

    .mt-bar {
      height: 34px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.025);
    }
    .mt-bar-l, .mt-bar-r { display: flex; align-items: center; gap: 6px; }
    .mt-brand {
      font: 800 10px/1 'Inter', sans-serif;
      letter-spacing: 0.14em;
      color: #f2c977;
      text-transform: uppercase;
    }
    .mt-tc {
      font: 700 10.5px/1 ui-monospace, monospace;
      color: #67e8f9;
      background: rgba(6, 182, 212, 0.12);
      border: 1px solid rgba(103, 232, 249, 0.28);
      padding: 3px 7px;
      border-radius: 6px;
    }
    .mt-btn {
      height: 22px;
      padding: 0 8px;
      border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.13);
      background: rgba(255, 255, 255, 0.06);
      color: #f6f1e6;
      font: 600 9.5px/1 'Inter', sans-serif;
      box-shadow: none;
      cursor: pointer;
    }
    .mt-btn:hover { background: rgba(242, 201, 119, 0.2); border-color: rgba(242, 201, 119, 0.45); color: #f2c977; }
    .mt-btn.gold { background: rgba(242, 201, 119, 0.18); border-color: rgba(242, 201, 119, 0.48); color: #f2c977; }
    .mt-btn.danger { background: rgba(239, 68, 68, 0.16); border-color: rgba(239, 68, 68, 0.45); color: #fca5a5; }
    .mt-btn.danger:hover { background: #dc2626; color: #fff; }

    /* Inline Selected-Clip Inspector Strip */
    .mt-inspector {
      min-height: 32px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      flex-wrap: nowrap;
      gap: 7px;
      padding: 4px 10px;
      overflow-x: auto;
      background: rgba(242, 201, 119, 0.055);
      border-bottom: 1px solid rgba(242, 201, 119, 0.16);
      font-size: 9.5px;
    }
    .mt-ins-tag {
      font: 800 9px/1 'Inter', sans-serif;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 3px 6px;
      border-radius: 5px;
      flex-shrink: 0;
    }
    .mt-inspector input[type="text"],
    .mt-inspector input[type="number"],
    .mt-inspector select {
      margin: 0 !important;
      padding: 3px 6px !important;
      height: 22px;
      border-radius: 5px !important;
      background: rgba(6, 9, 16, 0.85) !important;
      border: 1px solid rgba(255, 255, 255, 0.16) !important;
      color: #fff6e0 !important;
      font: 600 10px/1 'Inter', sans-serif !important;
    }
    .mt-inspector input[type="range"] {
      width: 58px;
      height: 12px;
      margin: 0;
      accent-color: #f2c977;
    }
    .mt-kv {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: rgba(246, 241, 230, 0.72);
      font: 600 9px/1 ui-monospace, monospace;
      flex-shrink: 0;
    }

    /* Main Multitrack Body */
    .mt-body {
      flex: 1;
      display: flex;
      min-height: 0;
      overflow: hidden;
    }
    .mt-headers {
      width: 96px;
      flex-shrink: 0;
      background: rgba(8, 12, 20, 0.96);
      border-right: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
    }
    .mt-ruler-stub {
      height: 22px;
      flex-shrink: 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      font: 700 8px/22px ui-monospace, monospace;
      color: rgba(246, 241, 230, 0.4);
      padding-left: 8px;
    }
    .mt-hdr {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 0 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font: 700 9.5px/1 'Inter', sans-serif;
      color: rgba(246, 241, 230, 0.85);
      box-sizing: border-box;
    }
    .mt-hdr-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }

    .mt-scroll {
      flex: 1;
      overflow-x: auto;
      overflow-y: auto;
      position: relative;
      background:
        repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 100px);
    }
    .mt-canvas {
      position: relative;
      min-width: 100%;
    }
    .mt-ruler {
      position: sticky;
      top: 0;
      z-index: 6;
      height: 22px;
      background: rgba(12, 16, 26, 0.96);
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      cursor: ew-resize;
    }
    .mt-tick {
      position: absolute;
      top: 0;
      height: 100%;
      border-left: 1px solid rgba(255, 255, 255, 0.16);
      font: 600 8.5px/12px ui-monospace, monospace;
      color: rgba(246, 241, 230, 0.55);
      padding-left: 3px;
      pointer-events: none;
    }
    .mt-lane {
      position: relative;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      box-sizing: border-box;
    }
    .mt-clip {
      position: absolute;
      border-radius: 5px;
      padding: 0 7px;
      display: flex;
      align-items: center;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font: 700 9.5px/1 'Inter', sans-serif;
      box-sizing: border-box;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: filter 0.12s ease, box-shadow 0.12s ease;
    }
    .mt-clip:hover { filter: brightness(1.16); }
    .mt-clip.sel {
      border-color: #ffe36b !important;
      box-shadow: 0 0 0 1.5px #ffe36b, 0 2px 10px rgba(242, 201, 119, 0.35);
      z-index: 4;
    }
    .mt-clip.v1 { background: linear-gradient(180deg, rgba(56,189,248,0.68), rgba(37,99,235,0.62)); color: #fff; }
    .mt-clip.c1 { background: linear-gradient(180deg, rgba(192,132,252,0.65), rgba(126,34,206,0.6)); color: #fff; }
    .mt-clip.p1 { background: linear-gradient(180deg, rgba(251,191,36,0.78), rgba(217,119,6,0.74)); color: #16100a; cursor: grab; }
    .mt-clip.p1:active { cursor: grabbing; }
    .mt-clip.a1 { background: linear-gradient(180deg, rgba(52,211,153,0.52), rgba(5,150,105,0.52)); color: #ecfdf5; }
    .mt-clip.a1.empty { background: rgba(255,255,255,0.05); color: rgba(246,241,230,0.4); border-style: dashed; }

    .mt-handle {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 6px;
      cursor: ew-resize;
      background: rgba(255, 255, 255, 0.14);
      opacity: 0;
      transition: opacity 0.12s;
    }
    .mt-clip:hover .mt-handle, .mt-clip.sel .mt-handle { opacity: 1; }
    .mt-handle.l { left: 0; border-right: 1px solid rgba(0,0,0,0.3); }
    .mt-handle.r { right: 0; border-left: 1px solid rgba(0,0,0,0.3); }

    .mt-wave {
      position: absolute;
      inset: 2px 4px;
      display: flex;
      align-items: center;
      gap: 2px;
      pointer-events: none;
      opacity: 0.72;
    }
    .mt-wave span {
      flex: 1;
      min-width: 2px;
      max-width: 3px;
      background: rgba(167, 243, 208, 0.9);
      border-radius: 1px;
    }

    .mt-playhead {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #22d3ee;
      box-shadow: 0 0 8px rgba(34, 211, 238, 0.85);
      pointer-events: none;
      z-index: 8;
    }
    .mt-playhead::before {
      content: "";
      position: absolute;
      top: 0;
      left: -5px;
      width: 12px;
      height: 11px;
      background: #22d3ee;
      clip-path: polygon(0 0, 100% 0, 100% 55%, 50% 100%, 0 55%);
    }
  `;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.id = "multitrackTimeline";
  el.hidden = true;
  el.innerHTML = `
    <div class="mt-bar">
      <div class="mt-bar-l">
        <span class="mt-brand">🎬 Multitrack Timeline</span>
        <span class="mt-tc" id="mtTC">00:00.0 / 00:00.0</span>
        <button type="button" class="mt-btn gold" id="mtAddProp" title="Add prop cue at playhead">+ Prop</button>
        <button type="button" class="mt-btn" id="mtAddScene" title="Add new scene">+ Scene</button>
      </div>
      <div class="mt-bar-r">
        <button type="button" class="mt-btn" id="mtZoomOut" title="Zoom out">−</button>
        <button type="button" class="mt-btn" id="mtZoomFit" title="Fit whole reel">Fit</button>
        <button type="button" class="mt-btn" id="mtZoomIn" title="Zoom in">+</button>
        <button type="button" class="mt-btn" id="mtCollapse" title="Collapse / expand timeline">▾</button>
      </div>
    </div>
    <div class="mt-inspector" id="mtInspector">
      <span style="color:rgba(246,241,230,0.5);">Click any Video, Caption, Prop, or Audio clip below to edit, trim, drag, move in 3D, or delete.</span>
    </div>
    <div class="mt-body">
      <div class="mt-headers" id="mtHeaders">
        <div class="mt-ruler-stub">TIME</div>
        <div class="mt-hdr" style="height:28px;"><span class="mt-hdr-dot" style="background:#38bdf8;"></span>V1 Video</div>
        <div class="mt-hdr" style="height:26px;"><span class="mt-hdr-dot" style="background:#c084fc;"></span>C1 Captions</div>
        <div class="mt-hdr" id="mtPropHdr" style="height:50px;"><span class="mt-hdr-dot" style="background:#fbbf24;"></span>P1 Props</div>
        <div class="mt-hdr" style="height:30px;"><span class="mt-hdr-dot" style="background:#34d399;"></span>A1 Audio</div>
      </div>
      <div class="mt-scroll" id="mtScroll">
        <div class="mt-canvas" id="mtCanvas">
          <div class="mt-ruler" id="mtRuler"></div>
          <div class="mt-lane" id="mtLaneV" style="height:28px;"></div>
          <div class="mt-lane" id="mtLaneC" style="height:26px;"></div>
          <div class="mt-lane" id="mtLaneP" style="height:50px;"></div>
          <div class="mt-lane" id="mtLaneA" style="height:30px;"></div>
          <div class="mt-playhead" id="mtPlayhead"></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(el);

  const mtTC = document.getElementById("mtTC");
  const mtInspector = document.getElementById("mtInspector");
  const mtScroll = document.getElementById("mtScroll");
  const mtCanvas = document.getElementById("mtCanvas");
  const mtRuler = document.getElementById("mtRuler");
  const mtLaneV = document.getElementById("mtLaneV");
  const mtLaneC = document.getElementById("mtLaneC");
  const mtLaneP = document.getElementById("mtLaneP");
  const mtPropHdr = document.getElementById("mtPropHdr");
  const mtLaneA = document.getElementById("mtLaneA");
  const mtPlayhead = document.getElementById("mtPlayhead");

  let pxPerSec = 32;
  let visible = false;
  let collapsed = false;
  let selected = null; // { track: 'v'|'c'|'p'|'a', sceneId, cueIdx? }
  let drag = null;
  let rafId = 0;

  const fmtTC = (sec) => {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const rem = (s - m * 60).toFixed(1).padStart(4, "0");
    return `${String(m).padStart(2, "0")}:${rem}`;
  };
  const plain = (t) => String(t || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const propLabel = (k) => {
    const p = PROP_LABELS[k];
    return p ? `${p[0]} ${p[1]}` : k;
  };

  function getScenes() {
    return window.comedyReel?.scenes || [];
  }
  function getTotal() {
    return Math.max(1, window.comedyReel?.getTotalDuration?.() || window.comedyReel?.duration || 10);
  }
  function syncBodyClass() {
    document.body.classList.toggle("reel-tl-open", visible && !collapsed);
    document.body.classList.toggle("reel-tl-collapsed", visible && collapsed);
    const btn = document.getElementById("rbTimeline");
    if (btn) btn.classList.toggle("active", visible);
    // Re-center Three.js camera viewport strictly inside the 9:16 preview box after CSS reflow!
    requestAnimationFrame(() => window.comedyReel?.syncLayout?.());
    setTimeout(() => window.comedyReel?.syncLayout?.(), 120);
  }

  function renderInspector() {
    if (!selected) {
      mtInspector.innerHTML = `<span style="color:rgba(246,241,230,0.5);">Click any Video, Caption, Prop, or Audio clip below to edit, trim, drag, move in 3D, or delete.</span>`;
      return;
    }
    const sc = getScenes().find((x) => x.id === selected.sceneId);
    if (!sc) {
      selected = null;
      renderInspector();
      return;
    }
    const sid = `S${String(sc.id).padStart(2, "0")}`;
    mtInspector.innerHTML = "";

    const tag = document.createElement("span");
    tag.className = "mt-ins-tag";

    if (selected.track === "v") {
      tag.textContent = `V1 · ${sid}`;
      tag.style.cssText = "background:rgba(56,189,248,0.22);color:#7dd3fc;";
      mtInspector.appendChild(tag);

      const locIn = document.createElement("input");
      locIn.type = "text";
      locIn.value = sc.name || "";
      locIn.style.width = "160px";
      locIn.title = "Scene location label";
      locIn.onchange = () => {
        window.comedyReel?.updateSceneMeta?.(sc.id, { name: locIn.value.trim() || sc.name });
        render();
      };
      mtInspector.appendChild(locIn);

      const durWrap = document.createElement("span");
      durWrap.className = "mt-kv";
      durWrap.innerHTML = `Dur:`;
      const durIn = document.createElement("input");
      durIn.type = "number";
      durIn.step = "0.5";
      durIn.min = "1";
      durIn.max = "60";
      durIn.value = Number(sc.dur || sc.end - sc.start).toFixed(1);
      durIn.style.width = "54px";
      durIn.onchange = () => {
        window.comedyReel?.setSceneDuration?.(sc.id, Number(durIn.value));
        render();
      };
      durWrap.appendChild(durIn);
      durWrap.appendChild(document.createTextNode("s"));
      mtInspector.appendChild(durWrap);

      const dupBtn = document.createElement("button");
      dupBtn.className = "mt-btn";
      dupBtn.textContent = "Duplicate";
      dupBtn.onclick = () => { window.comedyReel?.duplicateScene?.(sc.id); render(); };
      mtInspector.appendChild(dupBtn);

      const delBtn = document.createElement("button");
      delBtn.className = "mt-btn danger";
      delBtn.textContent = "🗑 Delete Scene";
      delBtn.onclick = () => {
        if (getScenes().length <= 1) return window.studioToast?.("Keep at least 1 scene!");
        window.comedyReel?.deleteScene?.(sc.id);
        selected = null;
        render();
      };
      mtInspector.appendChild(delBtn);
    } else if (selected.track === "c") {
      tag.textContent = `C1 · ${sid}`;
      tag.style.cssText = "background:rgba(192,132,252,0.22);color:#e9d5ff;";
      mtInspector.appendChild(tag);

      const capIn = document.createElement("input");
      capIn.type = "text";
      capIn.value = sc.line || "";
      capIn.style.width = "min(520px, 52vw)";
      capIn.placeholder = "Edit caption / script text...";
      const saveCap = () => {
        window.comedyReel?.updateSceneMeta?.(sc.id, { line: capIn.value });
        render();
      };
      capIn.onchange = saveCap;
      capIn.onkeydown = (e) => { if (e.key === "Enter") { saveCap(); capIn.blur(); } };
      mtInspector.appendChild(capIn);

      const saveBtn = document.createElement("button");
      saveBtn.className = "mt-btn gold";
      saveBtn.textContent = "Save Text";
      saveBtn.onclick = saveCap;
      mtInspector.appendChild(saveBtn);

      const clrBtn = document.createElement("button");
      clrBtn.className = "mt-btn danger";
      clrBtn.textContent = "🗑 Clear Caption";
      clrBtn.onclick = () => {
        window.comedyReel?.updateSceneMeta?.(sc.id, { line: "" });
        render();
      };
      mtInspector.appendChild(clrBtn);
    } else if (selected.track === "p") {
      const cues = window.comedyReel?.ensurePropCues?.(sc.id) || [];
      const cue = cues[selected.cueIdx];
      if (!cue) {
        selected = null;
        return renderInspector();
      }
      tag.textContent = `P1 · ${sid}`;
      tag.style.cssText = "background:rgba(251,191,36,0.24);color:#fde68a;";
      mtInspector.appendChild(tag);

      // Switch prop type dropdown
      const sel = document.createElement("select");
      Object.keys(PROP_LABELS).forEach((k) => {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = propLabel(k);
        if (k === cue.key) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.onchange = () => {
        window.comedyReel?.updatePropCue?.(sc.id, selected.cueIdx, { key: sel.value });
        window.comedyReel?.seekTo?.(sc.start + ((cue.startU + cue.endU) * 0.5) * (sc.end - sc.start));
        render();
      };
      mtInspector.appendChild(sel);

      // Start / End % timing
      const tWrap = document.createElement("span");
      tWrap.className = "mt-kv";
      tWrap.textContent = `${Math.round(cue.startU * 100)}–${Math.round(cue.endU * 100)}%`;
      mtInspector.appendChild(tWrap);

      // Clean hint replacing clunky X/Y/Z/Size sliders — drag & resize directly in 9:16 preview!
      const hint = document.createElement("span");
      hint.className = "mt-kv";
      hint.style.cssText = "color:#c8ff45;background:rgba(200,255,69,0.12);border:1px solid rgba(200,255,69,0.28);padding:3px 8px;border-radius:999px;";
      hint.textContent = "Drag prop directly in preview · Corners resize · Wheel depth";
      mtInspector.appendChild(hint);

      // Select this prop directly on the 9:16 preview gizmo!
      window.propGizmo?.select?.(sc.id, cue.key, selected.cueIdx);

      const rstBtn = document.createElement("button");
      rstBtn.className = "mt-btn";
      rstBtn.textContent = "Reset Pos";
      rstBtn.onclick = () => {
        window.comedyReel?.setPropOffset?.(sc.id, cue.key, null);
        renderInspector();
      };
      mtInspector.appendChild(rstBtn);

      const delBtn = document.createElement("button");
      delBtn.className = "mt-btn danger";
      delBtn.textContent = "🗑 Delete Prop";
      delBtn.onclick = () => {
        window.comedyReel?.removePropCue?.(sc.id, selected.cueIdx);
        window.propGizmo?.clear?.();
        selected = null;
        render();
      };
      mtInspector.appendChild(delBtn);
    } else if (selected.track === "a") {
      tag.textContent = `A1 · ${sid}`;
      tag.style.cssText = "background:rgba(52,211,153,0.22);color:#6ee7b7;";
      mtInspector.appendChild(tag);

      const info = document.createElement("span");
      info.className = "mt-kv";
      info.textContent = sc.audioUrl
        ? `Voiceover Ready (${Number(sc.audioDur || sc.dur).toFixed(1)}s)`
        : "No audio generated yet — click Generate Audio in Director Monitor";
      mtInspector.appendChild(info);

      if (sc.audioUrl) {
        const delA = document.createElement("button");
        delA.className = "mt-btn danger";
        delA.textContent = "🗑 Remove Audio";
        delA.onclick = () => {
          window.comedyReel?.clearSceneAudio?.(sc.id);
          render();
        };
        mtInspector.appendChild(delA);
      }
    }
  }

  function render() {
    if (!visible) return;
    const scenes = getScenes();
    const total = getTotal();
    const widthPx = Math.max(mtScroll.clientWidth || 720, Math.ceil(total * pxPerSec) + 40);
    mtCanvas.style.width = `${widthPx}px`;

    // Ruler ticks
    mtRuler.innerHTML = "";
    const step = pxPerSec >= 60 ? 1 : pxPerSec >= 26 ? 2 : 5;
    for (let t = 0; t <= Math.ceil(total); t += step) {
      const tk = document.createElement("div");
      tk.className = "mt-tick";
      tk.style.left = `${t * pxPerSec}px`;
      tk.textContent = fmtTC(t).slice(0, 5);
      mtRuler.appendChild(tk);
    }

    mtLaneV.innerHTML = "";
    mtLaneC.innerHTML = "";
    mtLaneP.innerHTML = "";
    mtLaneA.innerHTML = "";

    let maxPropRows = 1;

    scenes.forEach((sc) => {
      const dur = Math.max(0.4, sc.end - sc.start);
      const x = sc.start * pxPerSec;
      const w = Math.max(18, dur * pxPerSec);
      const sid = `S${String(sc.id).padStart(2, "0")}`;

      // ---- V1 VIDEO SCENE CLIP ----
      const vClip = document.createElement("div");
      vClip.className = "mt-clip v1" + (selected?.track === "v" && selected.sceneId === sc.id ? " sel" : "");
      vClip.style.cssText = `left:${x}px;width:${w}px;top:3px;height:22px;`;
      vClip.textContent = `${sid} · ${sc.name}`;
      vClip.title = `${sid}: ${sc.name} (${dur.toFixed(1)}s) — Drag right edge to trim`;
      const vTrim = document.createElement("div");
      vTrim.className = "mt-handle r";
      vTrim.onpointerdown = (e) => {
        e.stopPropagation();
        drag = { mode: "trimScene", sceneId: sc.id, startX: e.clientX, origDur: dur };
      };
      vClip.appendChild(vTrim);
      vClip.onclick = (e) => {
        e.stopPropagation();
        selected = { track: "v", sceneId: sc.id };
        window.comedyReel?.seekTo?.(sc.start + 0.05);
        window.directorMonitor?.syncScene?.(sc.id);
        render();
      };
      mtLaneV.appendChild(vClip);

      // ---- C1 CAPTION CLIP ----
      const cClip = document.createElement("div");
      cClip.className = "mt-clip c1" + (selected?.track === "c" && selected.sceneId === sc.id ? " sel" : "");
      cClip.style.cssText = `left:${x}px;width:${w}px;top:3px;height:20px;`;
      cClip.textContent = plain(sc.line) || "(empty caption)";
      cClip.onclick = (e) => {
        e.stopPropagation();
        selected = { track: "c", sceneId: sc.id };
        window.comedyReel?.seekTo?.(sc.start + 0.15);
        render();
      };
      mtLaneC.appendChild(cClip);

      // ---- P1 PROPS & CUES (Auto-stacked rows so overlapping props never hide!) ----
      const cues = (Array.isArray(sc.autoProps) && sc.autoProps.length)
        ? (window.comedyReel?.ensurePropCues?.(sc.id) || [])
        : [];
      const rowEnds = [];
      cues.forEach((cue, cueIdx) => {
        const px = (sc.start + cue.startU * dur) * pxPerSec;
        const pw = Math.max(24, (cue.endU - cue.startU) * dur * pxPerSec);
        let row = 0;
        while (row < rowEnds.length && rowEnds[row] > px + 2) row++;
        rowEnds[row] = px + pw;
        if (row + 1 > maxPropRows) maxPropRows = row + 1;

        const pClip = document.createElement("div");
        pClip.className = "mt-clip p1" + (selected?.track === "p" && selected.sceneId === sc.id && selected.cueIdx === cueIdx ? " sel" : "");
        pClip.style.cssText = `left:${px}px;width:${pw}px;top:${3 + row * 22}px;height:19px;`;
        pClip.textContent = propLabel(cue.key);
        pClip.title = `${propLabel(cue.key)} (${Math.round(cue.startU * 100)}–${Math.round(cue.endU * 100)}%) — Drag to move, edges to trim`;

        const hL = document.createElement("div");
        hL.className = "mt-handle l";
        hL.onpointerdown = (e) => {
          e.stopPropagation();
          selected = { track: "p", sceneId: sc.id, cueIdx };
          drag = { mode: "trimPropL", sceneId: sc.id, cueIdx, dur, startX: e.clientX, origS: cue.startU, origE: cue.endU };
        };
        const hR = document.createElement("div");
        hR.className = "mt-handle r";
        hR.onpointerdown = (e) => {
          e.stopPropagation();
          selected = { track: "p", sceneId: sc.id, cueIdx };
          drag = { mode: "trimPropR", sceneId: sc.id, cueIdx, dur, startX: e.clientX, origS: cue.startU, origE: cue.endU };
        };
        pClip.onpointerdown = (e) => {
          if (e.target === hL || e.target === hR) return;
          e.stopPropagation();
          selected = { track: "p", sceneId: sc.id, cueIdx };
          window.comedyReel?.seekTo?.(sc.start + ((cue.startU + cue.endU) * 0.5) * dur);
          drag = { mode: "moveProp", sceneId: sc.id, cueIdx, dur, startX: e.clientX, origS: cue.startU, origE: cue.endU };
          render();
        };
        pClip.append(hL, hR);
        mtLaneP.appendChild(pClip);
      });

      // ---- A1 AUDIO CLIP (Procedural Waveform Bars) ----
      const aClip = document.createElement("div");
      const hasAudio = Boolean(sc.audioUrl);
      aClip.className = "mt-clip a1" + (hasAudio ? "" : " empty") + (selected?.track === "a" && selected.sceneId === sc.id ? " sel" : "");
      aClip.style.cssText = `left:${x}px;width:${w}px;top:3px;height:24px;`;
      if (hasAudio) {
        const wave = document.createElement("div");
        wave.className = "mt-wave";
        const barCount = Math.min(70, Math.max(8, Math.floor(w / 5)));
        for (let i = 0; i < barCount; i++) {
          const b = document.createElement("span");
          const h = 22 + Math.abs(Math.sin(i * 0.9 + sc.id * 1.7) * Math.cos(i * 0.37)) * 72;
          b.style.height = `${Math.round(h)}%`;
          wave.appendChild(b);
        }
        aClip.appendChild(wave);
      } else {
        aClip.textContent = `${sid} no audio`;
      }
      aClip.onclick = (e) => {
        e.stopPropagation();
        selected = { track: "a", sceneId: sc.id };
        window.comedyReel?.seekTo?.(sc.start + 0.05);
        render();
      };
      mtLaneA.appendChild(aClip);
    });

    const pH = Math.max(44, Math.min(54, maxPropRows * 22 + 4));
    mtLaneP.style.height = `${pH}px`;
    mtPropHdr.style.height = `${pH}px`;
    renderInspector();
    syncPlayhead();
  }

  function syncPlayhead() {
    if (!visible) return;
    const t = window.comedyReel?.getCurrentTime?.() || 0;
    const tot = getTotal();
    mtPlayhead.style.left = `${t * pxPerSec}px`;
    mtTC.textContent = `${fmtTC(t)} / ${fmtTC(tot)}`;
  }

  function tick() {
    if (!visible) return;
    syncPlayhead();
    rafId = requestAnimationFrame(tick);
  }

  // Ruler click/drag scrubbing
  const scrubFromClientX = (clientX) => {
    const rect = mtCanvas.getBoundingClientRect();
    const x = Math.max(0, clientX - rect.left);
    window.comedyReel?.seekTo?.(x / pxPerSec);
    syncPlayhead();
  };
  mtRuler.onpointerdown = (e) => {
    drag = { mode: "scrub" };
    scrubFromClientX(e.clientX);
  };

  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (drag.mode === "scrub") {
      scrubFromClientX(e.clientX);
      return;
    }
    const dxSec = (e.clientX - drag.startX) / pxPerSec;
    if (drag.mode === "moveProp") {
      const span = drag.origE - drag.origS;
      const du = dxSec / Math.max(0.4, drag.dur);
      const ns = Math.max(0, Math.min(1 - span, drag.origS + du));
      window.comedyReel?.updatePropCue?.(drag.sceneId, drag.cueIdx, { startU: ns, endU: ns + span });
      render();
    } else if (drag.mode === "trimPropL") {
      const du = dxSec / Math.max(0.4, drag.dur);
      const ns = Math.max(0, Math.min(drag.origE - 0.06, drag.origS + du));
      window.comedyReel?.updatePropCue?.(drag.sceneId, drag.cueIdx, { startU: ns });
      render();
    } else if (drag.mode === "trimPropR") {
      const du = dxSec / Math.max(0.4, drag.dur);
      const ne = Math.max(drag.origS + 0.06, Math.min(1, drag.origE + du));
      window.comedyReel?.updatePropCue?.(drag.sceneId, drag.cueIdx, { endU: ne });
      render();
    } else if (drag.mode === "trimScene") {
      const nd = Math.max(1.0, Math.min(60, drag.origDur + dxSec));
      window.comedyReel?.setSceneDuration?.(drag.sceneId, Number(nd.toFixed(1)));
      render();
    }
  });
  window.addEventListener("pointerup", () => {
    drag = null;
  });

  // Keyboard shortcuts: Delete removes selected prop/scene; T toggles timeline in Reel Mode
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if ((e.key === "Delete" || e.key === "Backspace") && visible && selected) {
      if (selected.track === "p") {
        e.preventDefault();
        window.comedyReel?.removePropCue?.(selected.sceneId, selected.cueIdx);
        selected = null;
        render();
      } else if (selected.track === "v" && getScenes().length > 1) {
        e.preventDefault();
        window.comedyReel?.deleteScene?.(selected.sceneId);
        selected = null;
        render();
      }
    } else if ((e.key === "t" || e.key === "T") && window.comedyReel?.isReelActive?.()) {
      window.timelineEditor.toggle();
    }
  });

  // Toolbar actions
  document.getElementById("mtAddProp").onclick = () => {
    const sc = window.comedyReel?.getActiveScene?.() || getScenes()[0];
    if (!sc) return;
    const t = window.comedyReel?.getCurrentTime?.() || sc.start;
    const dur = Math.max(0.4, sc.end - sc.start);
    const sU = Math.max(0, Math.min(0.76, (t - sc.start) / dur));
    const idx = window.comedyReel?.addPropCue?.(sc.id, "phone_call", sU, Math.min(1, sU + 0.24));
    if (idx !== false) {
      selected = { track: "p", sceneId: sc.id, cueIdx: idx };
      render();
    }
  };
  document.getElementById("mtAddScene").onclick = () => {
    window.comedyReel?.addScene?.({ name: `Scene ${getScenes().length + 1}`, line: "New dialogue here..." });
    render();
  };
  document.getElementById("mtZoomOut").onclick = () => { pxPerSec = Math.max(10, Math.round(pxPerSec * 0.72)); render(); };
  document.getElementById("mtZoomIn").onclick = () => { pxPerSec = Math.min(120, Math.round(pxPerSec * 1.38)); render(); };
  document.getElementById("mtZoomFit").onclick = () => {
    pxPerSec = Math.max(10, Math.floor((mtScroll.clientWidth - 40) / getTotal()));
    render();
  };
  document.getElementById("mtCollapse").onclick = () => {
    collapsed = !collapsed;
    el.classList.toggle("collapsed", collapsed);
    document.getElementById("mtCollapse").textContent = collapsed ? "▴" : "▾";
    syncBodyClass();
  };

  function show() {
    visible = true;
    collapsed = false;
    el.hidden = false;
    el.classList.remove("collapsed");
    document.getElementById("mtCollapse").textContent = "▾";
    syncBodyClass();
    render();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }
  function hide() {
    visible = false;
    el.hidden = true;
    cancelAnimationFrame(rafId);
    syncBodyClass();
  }
  function toggle() {
    if (visible) hide();
    else show();
  }

  // Bind the Timeline toggle button in Reel Mode's bottom-right bar
  const bindBtn = () => {
    const b = document.getElementById("rbTimeline");
    if (b && !b.dataset.mtBound) {
      b.dataset.mtBound = "1";
      b.onclick = toggle;
    }
  };
  setTimeout(bindBtn, 400);
  window.addEventListener("reel:scenesChanged", () => { if (visible) render(); });

  window.timelineEditor = { show, hide, toggle, render, bindBtn };
})();
