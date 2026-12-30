// REELIFY — Premium Studio Shell (DaVinci / Blackmagic Design Aesthetic)
// Identity: #080B0C / #101516 / #171D1E + Electric Lime #C8FF45
// Rules:
//   1. ZERO bottom toolbar (#scriptPanelBar, #reelBar, #reelBarRight completely hidden, 0px space).
//   2. EXACTLY ONE primary Play/Pause control group — integrated directly inside the 9:16 preview.
//   3. Save, Export, Project Menu, GPU Status, Fullscreen & Window Controls in the 38px Top Header.
//   4. Compact 58px Left Navigation Rail (Edit, FX, Assets, Export, Settings).
//   5. Multitrack Timeline sits flush to bottom: 6px with generous vertical breathing room.
(() => {
  const PROJ_KEY = "reelifyProjectName";
  const getProjName = () => localStorage.getItem(PROJ_KEY) || "Reelify Studio Reel";

  const style = document.createElement("style");
  style.textContent = `
    :root {
      --rf-bg: #080b0c;
      --rf-s1: #101516;
      --rf-s2: #171d1e;
      --rf-s3: #1e2526;
      --rf-line: rgba(242, 244, 238, 0.09);
      --rf-line-strong: rgba(200, 255, 69, 0.42);
      --rf-lime: #c8ff45;
      --rf-lime-dim: rgba(200, 255, 69, 0.14);
      --rf-txt: #f2f4ee;
      --rf-muted: #929b96;
      --rf-header-h: 38px;
      --rf-rail-w: 58px;
    }

    body.reel-active {
      background: var(--rf-bg) !important;
      color: var(--rf-txt) !important;
      --nle-gap: 6px;
      --nle-bar-h: 0px;
      --nle-sp-w: clamp(238px, 19.5vw, 296px);
      --nle-dm-w: clamp(336px, 28.5vw, 430px);
      --nle-tl-h: 238px;
      --nle-upper-bottom: calc(6px + var(--nle-tl-h) + 6px);
    }
    body.reel-active.reel-tl-collapsed {
      --nle-tl-h: 34px;
    }
    body.reel-active:not(.reel-split) {
      --nle-dm-w: 0px;
    }

    /* ---------- 1. COMPLETELY REMOVE ALL OLD BOTTOM TOOLBARS (0px reserved!) ---------- */
    body.reel-active #reelBar,
    body.reel-active #reelBarRight,
    body.reel-active #scriptPanelBar,
    #reelifyTitleBar {
      display: none !important;
      height: 0 !important;
      padding: 0 !important;
      margin: 0 !important;
      border: none !important;
    }

    /* ---------- 2. COMPACT TOP APPLICATION HEADER (38px) ---------- */
    #rfHeader {
      position: fixed;
      top: 0; left: 0; right: 0;
      height: var(--rf-header-h);
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 0 6px 0 12px;
      background: var(--rf-s1);
      border-bottom: 1px solid var(--rf-line);
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      color: var(--rf-txt);
      -webkit-app-region: drag;
      user-select: none;
    }
    #rfHeader button, #rfHeader input, #rfHeader select, .rf-no-drag {
      -webkit-app-region: no-drag;
    }
    .rf-hl, .rf-hr {
      display: flex; align-items: center; gap: 8px; min-width: 0;
    }
    .rf-brand {
      display: flex; align-items: center; gap: 7px;
      font: 800 12px/1 'Inter', sans-serif;
      letter-spacing: 0.14em;
      color: var(--rf-txt);
      flex-shrink: 0;
    }
    .rf-brand-mark {
      width: 22px; height: 22px; border-radius: 6px;
      background: var(--rf-lime);
      color: #080b0c;
      display: grid; place-items: center;
      font-weight: 900; font-size: 11px;
    }
    .rf-sep {
      width: 1px; height: 16px; background: var(--rf-line); flex-shrink: 0;
    }
    #rfProjName {
      background: transparent !important;
      border: 1px solid transparent !important;
      color: var(--rf-txt) !important;
      font: 600 11.5px/1 'Inter', sans-serif !important;
      padding: 4px 6px !important;
      margin: 0 !important;
      border-radius: 6px !important;
      width: 165px;
      outline: none;
    }
    #rfProjName:hover, #rfProjName:focus {
      background: var(--rf-s2) !important;
      border-color: var(--rf-line) !important;
    }
    #rfSaveState {
      display: inline-flex; align-items: center; gap: 5px;
      font: 600 10px/1 'Inter', sans-serif;
      color: var(--rf-muted);
      white-space: nowrap;
    }
    #rfSaveState .dot {
      width: 6px; height: 6px; border-radius: 50%; background: var(--rf-lime);
    }
    .rf-hw-pill {
      display: inline-flex; align-items: center; gap: 5px;
      height: 23px; padding: 0 9px; border-radius: 999px;
      background: var(--rf-s2); border: 1px solid var(--rf-line);
      font: 600 9.5px/1 ui-monospace, monospace;
      color: var(--rf-muted); white-space: nowrap;
    }
    .rf-hw-pill i {
      width: 6px; height: 6px; border-radius: 50%; background: var(--rf-lime); display: inline-block;
    }
    .rf-hbtn {
      height: 26px; padding: 0 10px; border-radius: 7px;
      border: 1px solid var(--rf-line);
      background: var(--rf-s2);
      color: var(--rf-txt);
      font: 600 10.5px/1 'Inter', sans-serif;
      display: inline-flex; align-items: center; gap: 5px;
      cursor: pointer; box-shadow: none; white-space: nowrap;
    }
    .rf-hbtn:hover { background: var(--rf-s3); border-color: rgba(242,244,238,0.22); }
    .rf-hbtn.lime {
      background: var(--rf-lime); color: #080b0c; border-color: var(--rf-lime); font-weight: 800;
    }
    .rf-hbtn.lime:hover { filter: brightness(1.06); }
    .rf-wbtn {
      width: 28px; height: 24px; padding: 0; border-radius: 5px;
      border: none; background: transparent; color: var(--rf-muted);
      font-size: 12px; cursor: pointer; box-shadow: none;
    }
    .rf-wbtn:hover { background: var(--rf-s3); color: var(--rf-txt); }
    .rf-wbtn.close:hover { background: #dc2626; color: #fff; }

    /* When outside Reel Mode (Map/Scout), keep header sleek & non-blocking */
    body:not(.reel-active) #rfRail { display: none !important; }
    body:not(.reel-active) aside { top: 48px !important; }

    /* ---------- 3. COMPACT LEFT NAVIGATION RAIL (58px) ---------- */
    #rfRail {
      position: fixed;
      top: var(--rf-header-h);
      left: 0;
      bottom: 0;
      width: var(--rf-rail-w);
      z-index: 30;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 10px 0;
      background: var(--rf-s1);
      border-right: 1px solid var(--rf-line);
      font-family: 'Inter', sans-serif;
    }
    .rf-nav {
      width: 46px; height: 48px; padding: 0; border-radius: 9px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--rf-muted);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      font: 600 8.5px/1 'Inter', sans-serif;
      cursor: pointer; box-shadow: none;
      transition: background 0.14s, color 0.14s, border-color 0.14s;
    }
    .rf-nav svg { width: 17px; height: 17px; stroke: currentColor; fill: none; stroke-width: 1.8; }
    .rf-nav:hover { background: var(--rf-s2); color: var(--rf-txt); }
    .rf-nav.active {
      background: var(--rf-lime-dim);
      border-color: var(--rf-line-strong);
      color: var(--rf-lime);
    }
    .rf-nav-spacer { flex: 1; }

    /* ---------- 4. POPOVER MENUS (Project / Export / Preview Settings) ---------- */
    .rf-menu {
      position: fixed;
      z-index: 120;
      min-width: 215px;
      padding: 6px;
      border-radius: 10px;
      background: var(--rf-s1);
      border: 1px solid rgba(242, 244, 238, 0.14);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.72);
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-family: 'Inter', sans-serif;
    }
    .rf-menu[hidden] { display: none !important; }
    .rf-mi {
      width: 100%; height: 30px; padding: 0 9px; border-radius: 6px;
      border: none; background: transparent; color: var(--rf-txt);
      font: 500 11px/1 'Inter', sans-serif;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      cursor: pointer; box-shadow: none; text-align: left;
    }
    .rf-mi:hover { background: var(--rf-s2); color: var(--rf-lime); }
    .rf-mi.danger { color: #fca5a5; }
    .rf-mi.danger:hover { background: rgba(220,38,38,0.2); color: #fff; }
    .rf-mdiv { height: 1px; background: var(--rf-line); margin: 4px 2px; }
    .rf-mrow {
      padding: 5px 9px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font: 600 10px/1 'Inter', sans-serif; color: var(--rf-muted);
    }
    .rf-mrow select {
      margin: 0 !important; padding: 3px 6px !important; height: 24px;
      border-radius: 5px !important; background: var(--rf-s2) !important;
      border: 1px solid var(--rf-line) !important; color: var(--rf-txt) !important;
      font: 600 10px/1 'Inter', sans-serif !important;
    }

    /* ---------- 5. UNIFIED RIGHT PANE (Director / FX / Assets NEVER stack or overlap!) ---------- */
    body.reel-active #scriptPanel {
      top: calc(var(--rf-header-h) + 6px) !important;
      left: calc(var(--rf-rail-w) + 6px) !important;
      bottom: var(--nle-upper-bottom) !important;
      width: var(--nle-sp-w) !important;
      height: auto !important;
      background: var(--rf-s1) !important;
      border: 1px solid var(--rf-line) !important;
      border-radius: 10px !important;
      box-shadow: 0 0 0 10px var(--rf-bg) !important;
      z-index: 16 !important;
    }
    body.reel-active #directorMonitor,
    body.reel-active #fxPanel,
    body.reel-active #propBrowser {
      top: calc(var(--rf-header-h) + 6px) !important;
      right: 6px !important;
      left: auto !important;
      bottom: var(--nle-upper-bottom) !important;
      width: clamp(336px, 28.5vw, 430px) !important;
      height: auto !important;
      max-height: none !important;
      background: var(--rf-s1) !important;
      border: 1px solid var(--rf-line) !important;
      border-radius: 10px !important;
      box-shadow: 0 0 0 12px var(--rf-bg) !important;
      z-index: 18 !important;
    }
    body.reel-active #propBrowser {
      z-index: 20 !important;
      padding: 12px !important;
      box-sizing: border-box !important;
    }
    body.reel-active #directorMonitor {
      scroll-behavior: auto !important;
      padding-top: 12px !important;
    }
    body.reel-active #reelMask {
      top: calc(var(--rf-header-h) + 6px) !important;
      left: calc(var(--rf-rail-w) + 6px + var(--nle-sp-w) + 6px) !important;
      right: calc(6px + var(--nle-dm-w) + 6px) !important;
      bottom: var(--nle-upper-bottom) !important;
      border: 1px solid var(--rf-line) !important;
      border-radius: 10px !important;
      background: transparent !important;
      z-index: 8 !important;
    }
    /* Solid matte frame behind outer shell gaps so 3D map NEVER leaks between panels! */
    body.reel-active #rfHeader { box-shadow: 0 0 0 8px var(--rf-bg) !important; }
    body.reel-active #rfRail {
      padding: 10px 0 12px !important;
      box-shadow: 0 0 0 8px var(--rf-bg) !important;
    }
    body.reel-active:not(.reel-split) #reelMask { right: 6px !important; }
    body.reel-active #reelFrame {
      --stage-h: calc(100vh - var(--rf-header-h) - var(--nle-upper-bottom) - 24px);
      --stage-w: calc(100vw - var(--rf-rail-w) - var(--nle-sp-w) - var(--nle-dm-w) - 96px);
      --rf-h: min(var(--stage-h), calc(var(--stage-w) * 16 / 9));
      height: max(200px, var(--rf-h)) !important;
      width: calc(max(200px, var(--rf-h)) * 9 / 16) !important;
      border: 1.5px solid rgba(200, 255, 69, 0.55) !important;
      border-radius: 11px !important;
      box-shadow:
        0 0 0 9999px var(--rf-bg),
        0 18px 46px rgba(0, 0, 0, 0.6) !important;
    }

    /* Multitrack Timeline docks flush to bottom: 6px — ZERO empty gap below! */
    body.reel-active #multitrackTimeline {
      left: calc(var(--rf-rail-w) + 6px) !important;
      right: 6px !important;
      bottom: 6px !important;
      height: var(--nle-tl-h) !important;
      background: var(--rf-s1) !important;
      border: 1px solid var(--rf-line) !important;
      border-radius: 10px !important;
      box-shadow: 0 0 0 10px var(--rf-bg) !important;
      z-index: 22 !important;
    }
    body.reel-active.reel-tl-collapsed #multitrackTimeline {
      height: 34px !important;
    }

    /* Unified Lime Theme inside Prop Browser (kill old gold/brown clash!) */
    body.reel-active #propBrowser .pb-kicker,
    body.reel-active #propBrowser #pbSceneLbl,
    body.reel-active #propBrowser .pb-chip { color: var(--rf-lime) !important; }
    body.reel-active #propBrowser .pb-title {
      font-family: 'Inter', sans-serif !important;
      font-size: 14px !important;
      color: var(--rf-txt) !important;
    }
    body.reel-active #propBrowser .pb-search {
      background: var(--rf-s2) !important;
      border-color: var(--rf-line) !important;
      color: var(--rf-txt) !important;
    }
    body.reel-active #propBrowser .pb-search:focus {
      border-color: var(--rf-lime) !important;
      box-shadow: 0 0 0 2px var(--rf-lime-dim) !important;
    }
    body.reel-active #propBrowser .pb-cat {
      background: var(--rf-s2) !important;
      border-color: var(--rf-line) !important;
      color: var(--rf-muted) !important;
    }
    body.reel-active #propBrowser .pb-cat.active {
      background: var(--rf-lime) !important;
      border-color: var(--rf-lime) !important;
      color: #080b0c !important;
    }
    body.reel-active #propBrowser .pb-card {
      background: var(--rf-s2) !important;
      border-color: var(--rf-line) !important;
    }
    body.reel-active #propBrowser .pb-card:hover {
      border-color: var(--rf-line-strong) !important;
      background: var(--rf-s3) !important;
    }
    body.reel-active #propBrowser .pb-add {
      background: var(--rf-lime-dim) !important;
      border-color: var(--rf-line-strong) !important;
      color: var(--rf-lime) !important;
    }
    body.reel-active #propBrowser .pb-add:hover {
      background: var(--rf-lime) !important;
      color: #080b0c !important;
    }
    body.reel-active #propBrowser .pb-more {
      background: var(--rf-s2) !important;
      border-color: var(--rf-line) !important;
      color: var(--rf-txt) !important;
    }
    body.reel-active #propBrowser .pb-active-strip {
      background: var(--rf-lime-dim) !important;
      border-color: var(--rf-line-strong) !important;
    }

    /* Subtle flanking Prev / Next scene chevrons inside the center preview bay */
    .rf-side-nav {
      pointer-events: auto;
      width: 30px; height: 30px; border-radius: 50%;
      border: 1px solid var(--rf-line);
      background: rgba(16, 21, 22, 0.85);
      color: var(--rf-txt);
      font-size: 16px; line-height: 1;
      display: grid; place-items: center;
      cursor: pointer; box-shadow: none;
      margin: 0 12px;
      z-index: 10;
      flex-shrink: 0;
    }
    .rf-side-nav:hover { border-color: var(--rf-lime); color: var(--rf-lime); background: var(--rf-s2); }

    /* ---------- 6. SINGLE PRIMARY PLAYBACK CONTROL OVERLAY (INSIDE 9:16 PREVIEW) ---------- */
    #rfPreviewControls {
      position: absolute;
      left: 8px;
      right: 8px;
      bottom: 8px;
      height: 38px;
      padding: 0 7px;
      border-radius: 9px;
      background: rgba(8, 11, 12, 0.82);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(242, 244, 238, 0.14);
      display: flex;
      align-items: center;
      gap: 5px;
      pointer-events: auto;
      z-index: 14;
      font-family: 'Inter', sans-serif;
    }
    #rfPreviewControls button {
      border: none; background: transparent; color: var(--rf-txt);
      width: 26px; height: 26px; padding: 0; border-radius: 6px;
      display: grid; place-items: center; cursor: pointer; box-shadow: none; flex-shrink: 0;
    }
    #rfPreviewControls button:hover { background: rgba(242,244,238,0.12); color: var(--rf-lime); }
    #rfPreviewControls button svg { width: 14px; height: 14px; fill: currentColor; }
    #rfPreviewControls #rfPlayBtn {
      width: 28px; height: 28px; border-radius: 50%;
      background: var(--rf-lime); color: #080b0c;
    }
    #rfPreviewControls #rfPlayBtn:hover { filter: brightness(1.08); color: #080b0c; }
    #rfPreviewTime {
      font: 600 9.5px/1 ui-monospace, monospace;
      color: var(--rf-txt);
      margin-left: 2px;
      margin-right: auto;
      white-space: nowrap;
      opacity: 0.9;
    }
    /* Keep outer app matte solid #080B0C behind subtle panel gaps (never hides #reelFrame WebGL!) */
    body.reel-active #reelBadge {
      gap: 6px;
      font-size: 9.5px !important;
      white-space: nowrap;
    }
    body.reel-active #reelSceneLbl {
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 72%;
    }
    body.reel-active .mt-bar { height: 30px !important; }
    body.reel-active .mt-inspector { min-height: 26px !important; padding: 2px 10px !important; }
    body.reel-active .mt-ruler-stub,
    body.reel-active .mt-ruler { height: 20px !important; line-height: 20px !important; }
    body.reel-active #mtLaneV,
    body.reel-active .mt-hdr:nth-child(2) { height: 24px !important; }
    body.reel-active #mtLaneC,
    body.reel-active .mt-hdr:nth-child(3) { height: 22px !important; }
    body.reel-active #mtLaneA,
    body.reel-active .mt-hdr:nth-child(5) { height: 26px !important; }
    body.reel-active #mtLaneP .mt-clip { font-size: 8.5px !important; }
    body.reel-active #reelSub {
      bottom: 13.5% !important;
    }

    /* ---------- 7. UNIFIED ELECTRIC-LIME ACCENT RESTYLE ACROSS ALL PANELS ---------- */
    body.reel-active .mt-brand,
    body.reel-active .dm-kicker,
    body.reel-active .sp-kicker { color: var(--rf-lime) !important; }
    body.reel-active .mt-tc {
      color: var(--rf-lime) !important;
      background: var(--rf-lime-dim) !important;
      border-color: var(--rf-line-strong) !important;
    }
    body.reel-active .mt-playhead {
      background: var(--rf-lime) !important;
      box-shadow: 0 0 8px rgba(200, 255, 69, 0.75) !important;
    }
    body.reel-active .mt-playhead::before { background: var(--rf-lime) !important; }
    body.reel-active .sp-card.active,
    body.reel-active .dm-tab.active {
      border-color: var(--rf-line-strong) !important;
      background: var(--rf-lime-dim) !important;
      color: var(--rf-lime) !important;
    }
    body.reel-active .dm-tab.active { background: var(--rf-lime) !important; color: #080b0c !important; }
    body.reel-active input[type="range"] { accent-color: var(--rf-lime) !important; }
    body.reel-active .mt-btn.gold,
    body.reel-active .sp-add-mini {
      background: var(--rf-lime-dim) !important;
      border-color: var(--rf-line-strong) !important;
      color: var(--rf-lime) !important;
    }
    body.reel-active .mt-clip.sel {
      border-color: var(--rf-lime) !important;
      box-shadow: 0 0 0 1.5px var(--rf-lime) !important;
    }
    body.reel-active .dm-pill-chk:checked {
      background: var(--rf-lime) !important;
      border-color: var(--rf-lime) !important;
    }
    body.reel-active .dm-pill-chk:checked::before { background: #080b0c !important; }

    /* Unified Electric-Lime palette for Script + Director + Timeline + Inspector */
    body.reel-active #scriptPanel,
    body.reel-active #directorMonitor,
    body.reel-active #multitrackTimeline {
      border-color: rgba(242, 244, 238, 0.1) !important;
    }
    body.reel-active .sp-card.live,
    body.reel-active .sp-card.sel,
    body.reel-active .sp-card.active {
      border-color: var(--rf-line-strong) !important;
      background: var(--rf-s2) !important;
    }
    body.reel-active .sp-live-dot,
    body.reel-active .sp-badge.live,
    body.reel-active .sp-pill-live {
      background: var(--rf-lime) !important;
      color: #080b0c !important;
    }
    body.reel-active #directorMonitor button.active,
    body.reel-active #directorMonitor .dm-btn.primary,
    body.reel-active #directorMonitor .dm-btn-gold {
      background: var(--rf-lime-dim) !important;
      border-color: var(--rf-line-strong) !important;
      color: var(--rf-lime) !important;
    }
    body.reel-active #directorMonitor .dm-btn,
    body.reel-active #directorMonitor select,
    body.reel-active #directorMonitor input {
      border-color: var(--rf-line) !important;
    }
    body.reel-active .mt-inspector {
      background: var(--rf-s2) !important;
      border-bottom-color: var(--rf-line) !important;
    }
    body.reel-active .mt-clip.p1 {
      background: linear-gradient(180deg, rgba(245,158,11,0.82), rgba(180,83,9,0.82)) !important;
      color: #fff !important;
      border-color: rgba(251,191,36,0.5) !important;
    }
    body.reel-active .mt-clip.v1 { background: linear-gradient(180deg, rgba(56,189,248,0.58), rgba(30,64,175,0.58)) !important; }
    body.reel-active .mt-clip.c1 { background: linear-gradient(180deg, rgba(168,85,247,0.58), rgba(88,28,135,0.58)) !important; }
    body.reel-active .mt-clip.a1:not(.empty) { background: linear-gradient(180deg, rgba(132,204,22,0.42), rgba(77,124,15,0.45)) !important; border-color: rgba(200,255,69,0.45) !important; }
    body.reel-active .mt-wave span { background: rgba(200, 255, 69, 0.88) !important; }
    body.reel-active #mtLaneV .mt-clip { height: 19px !important; top: 2px !important; }
    body.reel-active #mtLaneC .mt-clip { height: 18px !important; top: 2px !important; }
    body.reel-active #mtLaneA .mt-clip { height: 21px !important; top: 2px !important; }

    /* Restrained dark scrollbars matching #080B0C */
    body.reel-active *::-webkit-scrollbar-thumb { background: rgba(200, 255, 69, 0.22) !important; }
    body.reel-active *::-webkit-scrollbar-thumb:hover { background: rgba(200, 255, 69, 0.45) !important; }
    body.reel-active * { scrollbar-color: rgba(200, 255, 69, 0.22) transparent !important; }

    @media (max-width: 1120px) {
      body.reel-active {
        --nle-sp-w: 224px;
        --nle-dm-w: 320px;
      }
      .rf-side-nav { display: none; }
    }
  `;
  document.head.appendChild(style);

  // ---- Build Compact Top Application Header ----
  const header = document.createElement("div");
  header.id = "rfHeader";
  header.innerHTML = `
    <div class="rf-hl">
      <div class="rf-brand"><span class="rf-brand-mark">▶</span>REELIFY</div>
      <span class="rf-sep"></span>
      <input type="text" id="rfProjName" value="${getProjName().replace(/"/g, "&quot;")}" title="Rename project" />
      <button type="button" class="rf-hbtn" id="rfProjMenuBtn" title="Project menu (New / Reset / Map)">Project ▾</button>
      <span id="rfSaveState"><span class="dot"></span><span id="rfSaveTxt">Saved</span></span>
    </div>
    <div class="rf-hr">
      <span class="rf-hw-pill" id="rfHwPill"><i></i><span id="rfHwTxt">GPU · Ready</span></span>
      <button type="button" class="rf-hbtn" id="rfSaveBtn" title="Save project to disk (Ctrl+S)">Save</button>
      <button type="button" class="rf-hbtn lime" id="rfExportBtn" title="Export video / script (Ctrl+E)">Export ▾</button>
      <button type="button" class="rf-wbtn" id="rfFsBtn" title="Toggle Fullscreen (F11)">⛶</button>
      <span class="rf-sep" id="rfWinSep" style="display:none;"></span>
      <button type="button" class="rf-wbtn" id="rfMinBtn" title="Minimize" style="display:none;">─</button>
      <button type="button" class="rf-wbtn" id="rfMaxBtn" title="Maximize" style="display:none;">▢</button>
      <button type="button" class="rf-wbtn close" id="rfClsBtn" title="Close" style="display:none;">✕</button>
    </div>
  `;
  document.body.appendChild(header);

  // ---- Build Compact Left Navigation Rail ----
  const rail = document.createElement("nav");
  rail.id = "rfRail";
  rail.innerHTML = `
    <button type="button" class="rf-nav active" data-nav="edit" title="Edit Studio">
      <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M3 10h6"/></svg>Edit
    </button>
    <button type="button" class="rf-nav" data-nav="fx" title="Graphics & FX Studio">
      <svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>FX
    </button>
    <button type="button" class="rf-nav" data-nav="assets" title="7,200+ & Poly Haven 1K Assets">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>Assets
    </button>
    <button type="button" class="rf-nav" data-nav="export" title="Export Video / MP4">
      <svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>Export
    </button>
    <div class="rf-nav-spacer"></div>
    <button type="button" class="rf-nav" data-nav="settings" title="Preview & Project Settings">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>Settings
    </button>
  `;
  document.body.appendChild(rail);

  // ---- Shared Popover Menu Helper ----
  const menu = document.createElement("div");
  menu.className = "rf-menu";
  menu.hidden = true;
  document.body.appendChild(menu);

  let openMenuKey = "";
  const closeMenu = () => { menu.hidden = true; openMenuKey = ""; };
  document.addEventListener("pointerdown", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !e.target.closest("#rfProjMenuBtn,#rfExportBtn,#rfPrevSetBtn,[data-nav='settings']")) {
      closeMenu();
    }
  });
  function showMenuAt(key, anchor, html) {
    if (openMenuKey === key && !menu.hidden) { closeMenu(); return; }
    openMenuKey = key;
    menu.innerHTML = html;
    menu.hidden = false;
    const r = anchor.getBoundingClientRect();
    const mw = 225;
    let left = Math.min(window.innerWidth - mw - 10, Math.max(10, r.left));
    let top = r.bottom + 6;
    if (top + menu.offsetHeight > window.innerHeight - 10) {
      top = Math.max(44, r.top - menu.offsetHeight - 6);
    }
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function markSaved() {
    const t = new Date();
    const hh = String(t.getHours()).padStart(2, "0");
    const mm = String(t.getMinutes()).padStart(2, "0");
    const el = document.getElementById("rfSaveTxt");
    if (el) el.textContent = `Saved ${hh}:${mm}`;
  }

  // ---- Wire Top Header Buttons ----
  document.getElementById("rfProjName").onchange = (e) => {
    localStorage.setItem(PROJ_KEY, e.target.value.trim() || "Reelify Studio Reel");
    markSaved();
  };
  document.getElementById("rfSaveBtn").onclick = () => {
    window.comedyReel?.saveAllScenes?.();
    markSaved();
  };
  document.getElementById("rfProjMenuBtn").onclick = (e) => {
    showMenuAt("proj", e.currentTarget, `
      <button class="rf-mi" data-act="new"><span>+ New Scene</span><span style="color:var(--rf-muted)">S+1</span></button>
      <button class="rf-mi" data-act="map"><span>Back to Map / Scout</span></button>
      <button class="rf-mi" data-act="tl"><span>Toggle Timeline</span><span style="color:var(--rf-muted)">T</span></button>
      ${window.reelifyDesktop?.isDesktop ? `<button class="rf-mi" data-act="exports"><span>Open Exports Folder</span></button>` : ""}
      <div class="rf-mdiv"></div>
      <button class="rf-mi danger" data-act="reset"><span>Reset Project Scenes</span></button>
    `);
    menu.querySelector("[data-act='new']").onclick = () => { window.comedyReel?.addScene?.({ name: "New Scene", line: "Write your dialogue..." }); closeMenu(); };
    menu.querySelector("[data-act='map']").onclick = () => { document.getElementById("rbExit")?.click(); closeMenu(); };
    menu.querySelector("[data-act='tl']").onclick = () => { window.timelineEditor?.toggle?.(); closeMenu(); };
    const ex = menu.querySelector("[data-act='exports']");
    if (ex) ex.onclick = () => { window.reelifyDesktop?.openExports?.(); closeMenu(); };
    menu.querySelector("[data-act='reset']").onclick = () => {
      if (confirm("Reset all scenes back to default templates?")) window.comedyReel?.resetAllScenes?.();
      closeMenu();
    };
  };
  document.getElementById("rfExportBtn").onclick = (e) => {
    const curRes = window.comedyReel?.getExportRes?.() || "1080p";
    showMenuAt("export", e.currentTarget, `
      <div class="rf-mrow"><span>Resolution</span>
        <select id="rfExpRes">
          <option value="720p" ${curRes === "720p" ? "selected" : ""}>720p HD</option>
          <option value="1080p" ${curRes === "1080p" ? "selected" : ""}>1080p FHD</option>
          <option value="2k" ${curRes === "2k" ? "selected" : ""}>2K QHD</option>
          <option value="4k" ${curRes === "4k" ? "selected" : ""}>4K UHD</option>
        </select>
      </div>
      <div class="rf-mdiv"></div>
      <button class="rf-mi" data-act="recAll"><span>● Export Full Reel (9:16)</span><span style="color:var(--rf-lime)">MP4</span></button>
      <button class="rf-mi" data-act="recSc"><span>● Export Current Scene</span></button>
      <button class="rf-mi" data-act="txt"><span>Export Script (.txt)</span></button>
      ${window.reelifyDesktop?.isDesktop ? `<button class="rf-mi" data-act="folder"><span>Open Exports Folder</span></button>` : ""}
    `);
    menu.querySelector("#rfExpRes").onchange = (ev) => window.comedyReel?.setExportRes?.(ev.target.value);
    menu.querySelector("[data-act='recAll']").onclick = () => { window.comedyReel?.recordAll?.(); closeMenu(); };
    menu.querySelector("[data-act='recSc']").onclick = () => { window.comedyReel?.recordScene?.(); closeMenu(); };
    menu.querySelector("[data-act='txt']").onclick = () => { document.getElementById("spExport")?.click(); closeMenu(); };
    const fld = menu.querySelector("[data-act='folder']");
    if (fld) fld.onclick = () => { window.reelifyDesktop?.openExports?.(); closeMenu(); };
  };

  function toggleFullscreen() {
    if (window.reelifyDesktop?.toggleFullscreen) {
      window.reelifyDesktop.toggleFullscreen();
    } else if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  document.getElementById("rfFsBtn").onclick = toggleFullscreen;

  // Wire Electron native window controls when running inside Reelify.exe
  if (window.reelifyDesktop?.isDesktop) {
    ["rfWinSep", "rfMinBtn", "rfMaxBtn", "rfClsBtn"].forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.style.display = "";
    });
    document.getElementById("rfMinBtn").onclick = () => window.reelifyDesktop.minimize();
    document.getElementById("rfMaxBtn").onclick = () => window.reelifyDesktop.maximize();
    document.getElementById("rfClsBtn").onclick = () => window.reelifyDesktop.close();
    window.reelifyDesktop.getHwInfo?.().then((hw) => {
      if (!hw) return;
      // Show real dedicated GPU label (NVIDIA vendorId 0x10de)
      let g = String(hw.gpuName || "").replace(/Laptop GPU/i, "").replace(/NVIDIA GeForce /i, "").trim();
      if (!g || /^hardware gpu$/i.test(g)) g = "D3D11 GPU";
      document.getElementById("rfHwTxt").textContent = `${g} · ${hw.threads}T CPU`;
    }).catch(() => {});
    window.reelifyDesktop.onFullscreenChange?.((isFs) => {
      document.getElementById("rfFsBtn").title = isFs ? "Exit Fullscreen (Esc / F11)" : "Fullscreen (F11)";
      setTimeout(() => window.comedyReel?.syncLayout?.(), 100);
    });
  } else {
    document.getElementById("rfHwTxt").textContent = "WebGL2 · GPU";
  }

  // ---- Wire Compact Left Navigation Rail (Mutually Exclusive Right Pane!) ----
  const setNavActive = (key) => {
    rail.querySelectorAll(".rf-nav").forEach((b) => b.classList.toggle("active", b.dataset.nav === key));
  };
  const showRightPane = (which) => {
    closeMenu();
    if (which === "edit") {
      window.propBrowser?.close?.();
      window.fxStudio?.close?.();
      window.directorMonitor?.show?.();
      setNavActive("edit");
    } else if (which === "fx") {
      window.propBrowser?.close?.();
      window.directorMonitor?.hide?.();
      window.fxStudio?.open?.();
      setNavActive("fx");
    } else if (which === "assets") {
      window.fxStudio?.close?.();
      window.directorMonitor?.hide?.();
      window.propBrowser?.open?.();
      setNavActive("assets");
    }
    document.body.classList.add("reel-split");
    requestAnimationFrame(() => window.comedyReel?.syncLayout?.());
    setTimeout(() => window.comedyReel?.syncLayout?.(), 80);
  };
  rail.querySelectorAll(".rf-nav").forEach((btn) => {
    btn.onclick = () => {
      const k = btn.dataset.nav;
      if (k === "edit") {
        showRightPane("edit");
      } else if (k === "fx") {
        showRightPane("fx");
      } else if (k === "assets") {
        showRightPane("assets");
      } else if (k === "export") {
        closeMenu();
        document.getElementById("rfExportBtn").click();
      } else if (k === "settings") {
        openPreviewSettings(btn, "settings");
      }
    };
  });
  // Clicking the close "×" on Prop Browser cleanly returns to Edit (Director) pane!
  setTimeout(() => {
    const pbClose = document.getElementById("pbClose");
    if (pbClose) {
      pbClose.onclick = () => showRightPane("edit");
    }
  }, 400);

  function openPreviewSettings(anchor, key) {
    const curRes = window.comedyReel?.getExportRes?.() || "1080p";
    const speedTxt = document.getElementById("rbSpeed")?.textContent || "1.0× Speed";
    const audioTxt = document.getElementById("rbMute")?.textContent || "Audio On";
    showMenuAt(key, anchor, `
      <div class="rf-mrow"><span>Resolution</span>
        <select id="rfSetRes">
          <option value="720p" ${curRes === "720p" ? "selected" : ""}>720p HD</option>
          <option value="1080p" ${curRes === "1080p" ? "selected" : ""}>1080p FHD</option>
          <option value="2k" ${curRes === "2k" ? "selected" : ""}>2K QHD</option>
          <option value="4k" ${curRes === "4k" ? "selected" : ""}>4K UHD</option>
        </select>
      </div>
      <button class="rf-mi" data-act="speed"><span>Playback Speed</span><span style="color:var(--rf-lime)">${speedTxt.replace(" Speed","")}</span></button>
      <button class="rf-mi" data-act="audio"><span>Audio</span><span style="color:var(--rf-lime)">${audioTxt}</span></button>
      <button class="rf-mi" data-act="day"><span>Toggle Night / Day</span></button>
      <button class="rf-mi" data-act="restart"><span>Restart Reel</span><span style="color:var(--rf-muted)">R</span></button>
      <div class="rf-mdiv"></div>
      <button class="rf-mi" data-act="map"><span>Back to Map / Scout</span></button>
    `);
    menu.querySelector("#rfSetRes").onchange = (ev) => window.comedyReel?.setExportRes?.(ev.target.value);
    menu.querySelector("[data-act='speed']").onclick = () => {
      document.getElementById("rbSpeed")?.click();
      openPreviewSettings(anchor, key);
    };
    menu.querySelector("[data-act='audio']").onclick = () => {
      document.getElementById("rbMute")?.click();
      openPreviewSettings(anchor, key);
    };
    menu.querySelector("[data-act='day']").onclick = () => { document.getElementById("rbDay")?.click(); closeMenu(); };
    menu.querySelector("[data-act='restart']").onclick = () => { document.getElementById("rbRestart")?.click(); closeMenu(); };
    menu.querySelector("[data-act='map']").onclick = () => { document.getElementById("rbExit")?.click(); closeMenu(); };
  }

  // ---- Mount EXACTLY ONE Primary Playback Control Overlay Inside #reelFrame ----
  const ICON_PREV = `<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>`;
  const ICON_NEXT = `<svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 6v12l8.5-6z"/></svg>`;
  const ICON_PLAY = `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`;
  const ICON_PAUSE = `<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`;
  const ICON_GEAR = `<svg viewBox="0 0 24 24"><path d="M19.14 12.94a7.43 7.43 0 000-1.88l2.03-1.58a.5.5 0 00.12-.64l-1.92-3.32a.5.5 0 00-.6-.22l-2.39.96a7.2 7.2 0 00-1.62-.94l-.36-2.54a.49.49 0 00-.49-.42h-3.84a.49.49 0 00-.49.42l-.36 2.54a7.2 7.2 0 00-1.62.94l-2.39-.96a.5.5 0 00-.6.22L2.71 8.84a.5.5 0 00.12.64l2.03 1.58a7.43 7.43 0 000 1.88l-2.03 1.58a.5.5 0 00-.12.64l1.92 3.32a.5.5 0 00.6.22l2.39-.96c.5.39 1.04.71 1.62.94l.36 2.54c.05.24.25.42.49.42h3.84c.24 0 .44-.18.49-.42l.36-2.54c.58-.23 1.12-.55 1.62-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 00-.12-.64zM12 15.6A3.6 3.6 0 1112 8.4a3.6 3.6 0 010 7.2z"/></svg>`;
  const ICON_FS = `<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>`;

  const fmtTime = (sec) => {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${(s - m * 60).toFixed(1).padStart(4, "0")}`;
  };

  function mountPreviewControls() {
    const rf = document.getElementById("reelFrame");
    const mask = document.getElementById("reelMask");
    if (!rf || !mask || document.getElementById("rfPreviewControls")) return;

    const ctrl = document.createElement("div");
    ctrl.id = "rfPreviewControls";
    ctrl.innerHTML = `
      <button type="button" id="rfPrevBtn" title="Previous scene">${ICON_PREV}</button>
      <button type="button" id="rfPlayBtn" title="Play / Pause (Space)" aria-label="Play / Pause">${ICON_PLAY}</button>
      <button type="button" id="rfNextBtn" title="Next scene">${ICON_NEXT}</button>
      <span id="rfPreviewTime">00:00.0 / 00:00.0</span>
      <button type="button" id="rfPrevSetBtn" title="Preview settings (Resolution / Speed / Audio)">${ICON_GEAR}</button>
      <button type="button" id="rfPrevFsBtn" title="Fullscreen Preview (F11)">${ICON_FS}</button>
    `;
    rf.appendChild(ctrl);

    // Subtle flanking Prev / Next chevrons in the center bay
    const prevSide = document.createElement("button");
    prevSide.type = "button"; prevSide.className = "rf-side-nav"; prevSide.textContent = "‹"; prevSide.title = "Previous scene";
    prevSide.onclick = () => document.getElementById("rbPrev")?.click();
    const nextSide = document.createElement("button");
    nextSide.type = "button"; nextSide.className = "rf-side-nav"; nextSide.textContent = "›"; nextSide.title = "Next scene";
    nextSide.onclick = () => document.getElementById("rbNext")?.click();
    mask.insertBefore(prevSide, rf);
    mask.appendChild(nextSide);

    document.getElementById("rfPrevBtn").onclick = () => document.getElementById("rbPrev")?.click();
    document.getElementById("rfPlayBtn").onclick = () => document.getElementById("rbPlay")?.click();
    document.getElementById("rfNextBtn").onclick = () => document.getElementById("rbNext")?.click();
    document.getElementById("rfPrevSetBtn").onclick = (e) => openPreviewSettings(e.currentTarget, "prevset");
    document.getElementById("rfPrevFsBtn").onclick = toggleFullscreen;

    // Live sync timestamp & play/pause icon from single source of truth (#rbPlay)
    const syncOverlay = () => {
      const t = window.comedyReel?.getCurrentTime?.() || 0;
      const tot = window.comedyReel?.getTotalDuration?.() || 0;
      const tEl = document.getElementById("rfPreviewTime");
      if (tEl) tEl.textContent = `${fmtTime(t)} / ${fmtTime(tot)}`;
      const rb = document.getElementById("rbPlay");
      const pb = document.getElementById("rfPlayBtn");
      if (rb && pb) {
        const isPause = /pause/i.test(rb.title || "");
        pb.innerHTML = isPause ? ICON_PAUSE : ICON_PLAY;
        pb.title = isPause ? "Pause (Space)" : "Play (Space)";
      }
      requestAnimationFrame(syncOverlay);
    };
    requestAnimationFrame(syncOverlay);
  }
  setTimeout(mountPreviewControls, 300);

  // ---- Global Desktop Keyboard Shortcuts (F11, Esc, Ctrl+S, Ctrl+E) ----
  window.addEventListener("keydown", (e) => {
    if (e.key === "F11") {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === "Escape") {
      if (!menu.hidden) { closeMenu(); return; }
      if (window.reelifyDesktop?.isFullscreen) {
        window.reelifyDesktop.isFullscreen().then((isFs) => {
          if (isFs) window.reelifyDesktop.exitFullscreen();
        });
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      window.comedyReel?.saveAllScenes?.();
      markSaved();
      window.studioToast?.("Project saved to disk ✓", 1400);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e") {
      e.preventDefault();
      document.getElementById("rfExportBtn")?.click();
    }
  });

  window.reelifyShell = {
    markSaved,
    toggleFullscreen,
    mountPreviewControls,
    isMenuOpen: () => !menu.hidden,
  };
})();
