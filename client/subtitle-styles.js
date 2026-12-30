// Full Pro Subtitle Style Studio — 28 Instagram Reel presets, 10 subtitle animations,
// 4 word animations, Font/Outline/Shadow, Layout/Random Rotate, and Background controls.
// Shared 1:1 between live #reelSub preview AND native 720p/1080p/2K/4K WebM export.
(() => {
  const STORE_KEY = "reelifySubStyleV2";
  const CUSTOM_KEY = "reelifySubCustomPresetsV2";

  const PRESETS = [
    { id: "simple", name: "Simple", category: "business", font: "'Inter', Arial, sans-serif", weight: 800, italic: false, upper: false, sizeMul: 1.0, color: "#ffffff", markColor: "#ffe36b", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#000000", shadowDist: 3, shadowBlur: 14, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0.85, bgRadius: 10, bgPadX: 14, bgPadY: 6, previewBg: "#1b1c1f", subAnim: "pop", wordAnim: "highlight", letterSpacing: "-0.01em", rotate: 0, emoji: "" },
    { id: "classic", name: "Classic", category: "business", font: "'Inter', Arial, sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.94, color: "#ffffff", markColor: "#ffe36b", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0.92, bgRadius: 10, bgPadX: 16, bgPadY: 8, previewBg: "#1b1c1f", subAnim: "fade", wordAnim: "highlight", letterSpacing: "-0.01em", rotate: 0, emoji: "" },
    { id: "bangers", name: "BANGERS", category: "emoji", font: "'Bangers', Impact, sans-serif", weight: 400, italic: true, upper: true, sizeMul: 1.2, color: "#ffde21", markColor: "#ffffff", outlineOn: true, outlineColor: "#000000", outlineW: 12, shadowOn: true, shadowColor: "#000000", shadowDist: 5, shadowBlur: 10, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#1b1c1f", subAnim: "stomp", wordAnim: "scale", letterSpacing: "0.04em", rotate: 0, emoji: "" },
    { id: "street", name: "STREET", category: "emoji", font: "'Anton', Impact, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.12, color: "#ffffff", markColor: "#ffe36b", outlineOn: true, outlineColor: "#000000", outlineW: 14, shadowOn: true, shadowColor: "#000000", shadowDist: 5, shadowBlur: 10, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#1b1c1f", subAnim: "pop", wordAnim: "scale", letterSpacing: "0.02em", rotate: 0, emoji: "" },
    { id: "beast", name: "BEAST", category: "emoji", font: "'Bangers', Impact, sans-serif", weight: 400, italic: true, upper: true, sizeMul: 1.26, color: "#ffe600", markColor: "#ff5a36", outlineOn: true, outlineColor: "#000000", outlineW: 15, shadowOn: true, shadowColor: "#000000", shadowDist: 6, shadowBlur: 14, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#16171a", subAnim: "stomp", wordAnim: "scale", letterSpacing: "0.05em", rotate: 0, emoji: "" },
    { id: "clean", name: "Clean", category: "business", font: "'Inter', Arial, sans-serif", weight: 700, italic: false, upper: false, sizeMul: 0.96, color: "#ffffff", markColor: "#ffe36b", outlineOn: true, outlineColor: "#000000", outlineW: 5, shadowOn: true, shadowColor: "#000000", shadowDist: 2, shadowBlur: 8, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#1b1c1f", subAnim: "fade", wordAnim: "highlight", letterSpacing: "-0.015em", rotate: 0, emoji: "" },
    { id: "highlight", name: "Highlight", category: "business", font: "'Inter', Arial, sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.94, color: "#ffffff", markColor: "#141414", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#f26a2e", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#1b1c1f", subAnim: "pop", wordAnim: "highlight", letterSpacing: "-0.01em", rotate: 0, emoji: "" },
    { id: "fire", name: "FIRE", category: "emoji", font: "'Anton', Impact, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.12, color: "#ff3b30", markColor: "#ffe36b", outlineOn: true, outlineColor: "#000000", outlineW: 12, shadowOn: true, shadowColor: "#ff3b30", shadowDist: 3, shadowBlur: 22, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#1b1c1f", subAnim: "stomp", wordAnim: "scale", letterSpacing: "0.03em", rotate: 0, emoji: "" },
    { id: "neon", name: "NEON", category: "emoji", font: "'Oswald', 'Inter', sans-serif", weight: 700, italic: false, upper: true, sizeMul: 1.06, color: "#2df5c8", markColor: "#ffffff", outlineOn: true, outlineColor: "#000000", outlineW: 4, shadowOn: true, shadowColor: "#2df5c8", shadowDist: 0, shadowBlur: 26, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#04261f", subAnim: "fade", wordAnim: "reveal", letterSpacing: "0.05em", rotate: 0, emoji: "" },
    { id: "hype", name: "HYPE", category: "emoji", font: "'Anton', Impact, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.04, color: "#ffffff", markColor: "#ffe36b", outlineOn: true, outlineColor: "#000000", outlineW: 6, shadowOn: true, shadowColor: "#ff2e7a", shadowDist: 2, shadowBlur: 16, shadowAngle: 135, bgOn: true, bgColor: "#ff2e7a", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#1b1c1f", subAnim: "pop", wordAnim: "scale", letterSpacing: "0.03em", rotate: 0, emoji: "" },
    { id: "corporate", name: "Corporate", category: "business", font: "'Inter', Arial, sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.94, color: "#ffffff", markColor: "#ffe36b", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#2563eb", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#091733", subAnim: "fade", wordAnim: "highlight", letterSpacing: "-0.01em", rotate: 0, emoji: "" },
    { id: "karaoke", name: "Karaoke", category: "emoji", font: "'Inter', Arial, sans-serif", weight: 900, italic: false, upper: false, sizeMul: 1.0, color: "#ffffff", markColor: "#ffe36b", outlineOn: true, outlineColor: "#000000", outlineW: 6, shadowOn: true, shadowColor: "#000000", shadowDist: 3, shadowBlur: 12, shadowAngle: 135, bgOn: true, bgColor: "#0a0c12", bgStyle: "fit", bgOpacity: 0.86, bgRadius: 10, bgPadX: 16, bgPadY: 8, previewBg: "#16171a", subAnim: "fade", wordAnim: "karaoke", letterSpacing: "0em", rotate: 0, emoji: "" },
    { id: "sunshine", name: "Sunshine", category: "emoji", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.96, color: "#151208", markColor: "#c2410c", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#facc15", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#26200b", subAnim: "pop", wordAnim: "highlight", letterSpacing: "-0.01em", rotate: 0, emoji: "🔥" },
    { id: "branded", name: "Branded", category: "business", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.94, color: "#1d4ed8", markColor: "#ea580c", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#000000", shadowDist: 3, shadowBlur: 10, shadowAngle: 135, bgOn: true, bgColor: "#ffffff", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#18191d", subAnim: "slide", wordAnim: "highlight", letterSpacing: "-0.01em", rotate: 0, emoji: "" },
    { id: "rotate", name: "Rotate", category: "emoji", font: "'Montserrat', 'Inter', sans-serif", weight: 900, italic: true, upper: false, sizeMul: 0.98, color: "#ffffff", markColor: "#ffe36b", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#4c1d95", shadowDist: 4, shadowBlur: 12, shadowAngle: 135, bgOn: true, bgColor: "#7c3aed", bgStyle: "fit", bgOpacity: 1, bgRadius: 9, bgPadX: 16, bgPadY: 7, previewBg: "#140e24", subAnim: "rotate_flip", wordAnim: "scale", letterSpacing: "-0.01em", rotate: -3, emoji: "" },
    { id: "slide", name: "SLIDE", category: "business", font: "'Anton', Impact, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.0, color: "#121212", markColor: "#b91c1c", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#facc15", bgStyle: "fit", bgOpacity: 1, bgRadius: 6, bgPadX: 16, bgPadY: 6, previewBg: "#211d08", subAnim: "slide", wordAnim: "reveal", letterSpacing: "0.02em", rotate: 0, emoji: "" },
    { id: "electric", name: "ELECTRIC", category: "emoji", font: "'Bebas Neue', Impact, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.24, color: "#f0abfc", markColor: "#67e8f9", outlineOn: true, outlineColor: "#000000", outlineW: 8, shadowOn: true, shadowColor: "#c026d3", shadowDist: 0, shadowBlur: 22, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#16171a", subAnim: "stomp", wordAnim: "scale", letterSpacing: "0.06em", rotate: 0, emoji: "" },
    { id: "vibes", name: "Vibes", category: "emoji", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.96, color: "#ffffff", markColor: "#facc15", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#141418", bgStyle: "fit", bgOpacity: 0.92, bgRadius: 12, bgPadX: 16, bgPadY: 7, previewBg: "#1b1c1f", subAnim: "float_up", wordAnim: "karaoke", letterSpacing: "0em", rotate: 0, emoji: "🔥" },
    { id: "marker", name: "MARKER", category: "emoji", font: "'Permanent Marker', cursive, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.05, color: "#ffffff", markColor: "#ffe36b", outlineOn: true, outlineColor: "#000000", outlineW: 12, shadowOn: true, shadowColor: "#000000", shadowDist: 4, shadowBlur: 10, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#1b1c1f", subAnim: "drop_in", wordAnim: "highlight", letterSpacing: "0.02em", rotate: -2, emoji: "" },
    { id: "bubblegum", name: "Bubblegum", category: "emoji", font: "'Montserrat', 'Inter', sans-serif", weight: 900, italic: true, upper: false, sizeMul: 0.98, color: "#ffffff", markColor: "#fde047", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#581c87", shadowDist: 4, shadowBlur: 12, shadowAngle: 135, bgOn: true, bgColor: "#a855f7", bgStyle: "fit", bgOpacity: 1, bgRadius: 16, bgPadX: 18, bgPadY: 8, previewBg: "#1b0e24", subAnim: "pop", wordAnim: "scale", letterSpacing: "0em", rotate: -2, emoji: "🔥" },
    { id: "drop", name: "Drop", category: "business", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.96, color: "#ffffff", markColor: "#a5f3fc", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#1e1b4b", shadowDist: 4, shadowBlur: 12, shadowAngle: 135, bgOn: true, bgColor: "#4f46e5", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#100c24", subAnim: "drop_in", wordAnim: "reveal", letterSpacing: "0em", rotate: 0, emoji: "" },
    { id: "kawaii", name: "Kawaii", category: "emoji", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.96, color: "#ffffff", markColor: "#fef08a", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#831843", shadowDist: 3, shadowBlur: 12, shadowAngle: 135, bgOn: true, bgColor: "#ec4899", bgStyle: "fit", bgOpacity: 1, bgRadius: 16, bgPadX: 16, bgPadY: 7, previewBg: "#220c18", subAnim: "wave", wordAnim: "scale", letterSpacing: "0.01em", rotate: 0, emoji: "🔥" },
    { id: "reveal", name: "Reveal", category: "business", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.95, color: "#ffffff", markColor: "#fef08a", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#16a34a", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#051d0e", subAnim: "flip", wordAnim: "reveal", letterSpacing: "0em", rotate: 0, emoji: "" },
    { id: "float", name: "Float", category: "business", font: "'Montserrat', 'Inter', sans-serif", weight: 800, italic: false, upper: false, sizeMul: 0.95, color: "#ffffff", markColor: "#fde047", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#8b5cf6", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 7, previewBg: "#120c24", subAnim: "float_up", wordAnim: "highlight", letterSpacing: "0em", rotate: 0, emoji: "" },
    { id: "editorial", name: "Editorial", category: "business", font: "'Playfair Display', Georgia, serif", weight: 700, italic: false, upper: false, sizeMul: 1.0, color: "#141c09", markColor: "#b91c1c", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: false, shadowColor: "#000000", shadowDist: 0, shadowBlur: 0, shadowAngle: 135, bgOn: true, bgColor: "#d9f95a", bgStyle: "fit", bgOpacity: 1, bgRadius: 4, bgPadX: 16, bgPadY: 6, previewBg: "#1a1b1f", subAnim: "fade", wordAnim: "highlight", letterSpacing: "0em", rotate: 0, emoji: "" },
    { id: "cinematic", name: "Cinematic", category: "business", font: "'Playfair Display', Georgia, serif", weight: 600, italic: false, upper: false, sizeMul: 1.0, color: "#f6f1e6", markColor: "#f2c977", outlineOn: false, outlineColor: "#000000", outlineW: 0, shadowOn: true, shadowColor: "#000000", shadowDist: 3, shadowBlur: 14, shadowAngle: 135, bgOn: true, bgColor: "#080b10", bgStyle: "fit", bgOpacity: 0.72, bgRadius: 6, bgPadX: 18, bgPadY: 7, previewBg: "#141518", subAnim: "fade", wordAnim: "reveal", letterSpacing: "0.02em", rotate: 0, emoji: "" },
    { id: "neon_glow", name: "NEON GLOW", category: "emoji", font: "'Bangers', Impact, sans-serif", weight: 400, italic: true, upper: true, sizeMul: 1.18, color: "#00d8ff", markColor: "#ffffff", outlineOn: true, outlineColor: "#003049", outlineW: 8, shadowOn: true, shadowColor: "#00d8ff", shadowDist: 0, shadowBlur: 28, shadowAngle: 135, bgOn: false, bgColor: "#000000", bgStyle: "fit", bgOpacity: 0, bgRadius: 0, bgPadX: 0, bgPadY: 0, previewBg: "#041628", subAnim: "pop", wordAnim: "scale", letterSpacing: "0.05em", rotate: 0, emoji: "" },
    { id: "comic_pop", name: "COMIC POP", category: "emoji", font: "'Bangers', Impact, sans-serif", weight: 400, italic: false, upper: true, sizeMul: 1.18, color: "#ffea00", markColor: "#ffffff", outlineOn: true, outlineColor: "#000000", outlineW: 10, shadowOn: true, shadowColor: "#000000", shadowDist: 4, shadowBlur: 6, shadowAngle: 135, bgOn: true, bgColor: "#e11d48", bgStyle: "fit", bgOpacity: 1, bgRadius: 8, bgPadX: 16, bgPadY: 6, previewBg: "#22060c", subAnim: "stomp", wordAnim: "scale", letterSpacing: "0.05em", rotate: -1, emoji: "" },
  ];

  const FONTS = [
    { label: "Inter", value: "'Inter', Arial, sans-serif" },
    { label: "Playfair Display", value: "'Playfair Display', Georgia, serif" },
    { label: "Montserrat", value: "'Montserrat', 'Inter', sans-serif" },
    { label: "Bangers", value: "'Bangers', Impact, sans-serif" },
    { label: "Anton", value: "'Anton', Impact, sans-serif" },
    { label: "Oswald", value: "'Oswald', 'Inter', sans-serif" },
    { label: "Bebas Neue", value: "'Bebas Neue', Impact, sans-serif" },
    { label: "Permanent Marker", value: "'Permanent Marker', cursive, sans-serif" },
  ];

  const SUB_ANIMS = [
    { id: "fade", label: "Fade", ico: "◌" },
    { id: "pop", label: "Pop", ico: "⊕" },
    { id: "slide", label: "Slide", ico: "↑" },
    { id: "float_up", label: "Float Up", ico: "⇡" },
    { id: "float_down", label: "Float Down", ico: "⇣" },
    { id: "drop_in", label: "Drop In", ico: "↓" },
    { id: "flip", label: "Flip", ico: "⤢" },
    { id: "rotate_flip", label: "Rotate & Flip", ico: "↻" },
    { id: "stomp", label: "Stomp", ico: "⚡" },
    { id: "wave", label: "Wave", ico: "≈" },
    { id: "none", label: "None", ico: "—" },
  ];

  const WORD_ANIMS = [
    { id: "reveal", label: "Reveal", ico: "◉" },
    { id: "karaoke", label: "Karaoke", ico: "♪" },
    { id: "highlight", label: "Highlight", ico: "✎" },
    { id: "scale", label: "Scale", ico: "Aa" },
    { id: "none", label: "None", ico: "—" },
  ];

  let customPresets = [];
  try {
    const savedC = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]");
    if (Array.isArray(savedC)) customPresets = savedC;
  } catch {}

  const DEFAULTS = {
    presetId: "classic",
    subAnim: null,
    wordAnim: null,
    font: "",
    fontSize: 53,
    bold: null,
    italic: null,
    align: "center", // left | center | right
    upper: null,
    textColor: "",
    markColor: "",
    lineSpacing: 1.2,
    showPunct: true,
    outlineOn: null,
    outlineColor: "",
    outlineW: null,
    shadowOn: null,
    shadowColor: "",
    shadowDist: null,
    shadowBlur: null,
    shadowAngle: 135,
    maxLines: 2, // 1 | 2 | 3 | 0 (Auto)
    maxWords: 5, // 0 (Auto) | 2..6
    randomRotate: false,
    posX: 50,
    posY: 82, // % from top (so bottom = 18%)
    bgOn: null,
    bgColor: "",
    bgStyle: "auto", // auto | fit | full | word | none
    bgRadius: null,
    bgOpacity: null,
    bgPadX: null,
    bgPadY: null,
  };

  let state = { ...DEFAULTS };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (raw && typeof raw === "object") state = { ...DEFAULTS, ...raw };
  } catch {}

  function hexToRgba(hex, alpha = 1) {
    const h = String(hex || "#000000").replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0");
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
    applyLiveDom();
    window.dispatchEvent(new CustomEvent("subtitleStyleChanged"));
  }

  function allPresets() {
    return [...PRESETS, ...customPresets];
  }

  function getPreset(id) {
    return allPresets().find((p) => p.id === id) || PRESETS[0];
  }

  function getActive() {
    const p = getPreset(state.presetId);
    const bgOn = state.bgStyle === "none" ? false : state.bgOn === null ? p.bgOn : Boolean(state.bgOn);
    const bgColor = state.bgColor || p.bgColor || "#0a0a0a";
    const bgOpacity = state.bgOpacity === null ? (p.bgOpacity ?? 0.88) : Number(state.bgOpacity);
    const bgStyle = state.bgStyle === "auto" ? (p.bgStyle || "fit") : state.bgStyle;
    const outlineOn = state.outlineOn === null ? Boolean(p.outlineOn) : Boolean(state.outlineOn);
    const shadowOn = state.shadowOn === null ? Boolean(p.shadowOn) : Boolean(state.shadowOn);
    const angleRad = ((Number(state.shadowAngle) || 135) * Math.PI) / 180;
    const shadowDist = state.shadowDist === null ? (p.shadowDist ?? 4) : Number(state.shadowDist);
    const shadowBlur = state.shadowBlur === null ? (p.shadowBlur ?? 12) : Number(state.shadowBlur);
    const shX = Math.round(Math.cos(angleRad) * shadowDist);
    const shY = Math.round(Math.sin(angleRad) * shadowDist);

    return {
      ...p,
      subAnim: state.subAnim || p.subAnim || "pop",
      wordAnim: state.wordAnim || p.wordAnim || "highlight",
      font: state.font || p.font,
      fontSize: Number(state.fontSize) || 53,
      weight: state.bold === null ? p.weight : state.bold ? 900 : 500,
      italic: state.italic === null ? Boolean(p.italic) : Boolean(state.italic),
      align: state.align || "center",
      upper: state.upper === null ? Boolean(p.upper) : Boolean(state.upper),
      color: state.textColor || p.color || "#ffffff",
      markColor: state.markColor || p.markColor || "#ffe36b",
      lineSpacing: Number(state.lineSpacing) || 1.2,
      showPunct: state.showPunct !== false,
      outlineOn,
      outlineColor: state.outlineColor || p.outlineColor || "#000000",
      outlineW: state.outlineW === null ? (p.outlineW ?? 8) : Number(state.outlineW),
      shadowOn,
      shadowColor: state.shadowColor || p.shadowColor || "#000000",
      shadowDist,
      shadowBlur,
      shadowAngle: Number(state.shadowAngle) || 135,
      shX,
      shY,
      maxLines: Number(state.maxLines ?? 2),
      maxWords: Number(state.maxWords ?? 5) || 5,
      randomRotate: Boolean(state.randomRotate),
      posX: Math.max(10, Math.min(90, Number(state.posX ?? 50))),
      posY: Math.max(10, Math.min(92, Number(state.posY ?? 82))),
      bgOn,
      bgColor,
      bgRgba: bgOn ? hexToRgba(bgColor, bgOpacity) : "",
      bgStyle,
      bgRadius: state.bgRadius === null ? (p.bgRadius ?? 10) : Number(state.bgRadius),
      bgOpacity,
      bgPadX: state.bgPadX === null ? (p.bgPadX ?? 16) : Number(state.bgPadX),
      bgPadY: state.bgPadY === null ? (p.bgPadY ?? 8) : Number(state.bgPadY),
      rotate: Number(p.rotate) || 0,
      emoji: p.emoji || "",
    };
  }

  function applyLiveDom() {
    const el = document.getElementById("reelSub");
    if (!el) return;
    const st = getActive();
    const scale = st.fontSize / 53;

    el.dataset.styleId = st.id;
    el.dataset.subAnim = st.subAnim;
    el.dataset.wordAnim = st.wordAnim;
    el.style.fontFamily = st.font;
    el.style.fontWeight = String(st.weight);
    el.style.fontStyle = st.italic ? "italic" : "normal";
    el.style.textTransform = st.upper ? "uppercase" : "none";
    el.style.letterSpacing = st.letterSpacing || "0";
    el.style.lineHeight = String(st.lineSpacing);
    el.style.color = st.color;
    el.style.textAlign = st.align;

    // Position X / Y (posY = % from top!)
    el.style.left = `${st.posX}%`;
    el.style.right = "auto";
    el.style.top = `${st.posY}%`;
    el.style.bottom = "auto";
    el.style.width = st.bgStyle === "full" ? "92%" : "86%";
    el.style.setProperty("--sub-base-rot", `${st.rotate}deg`);
    el.style.transform = `translate(-50%, -50%) rotate(${st.rotate}deg)`;

    const basePx = (14.5 * st.sizeMul * scale).toFixed(1);
    const maxPx = (24 * st.sizeMul * scale).toFixed(1);
    el.style.fontSize = `clamp(${basePx}px, ${(2.25 * st.sizeMul * scale).toFixed(2)}vh, ${maxPx}px)`;

    const pxStroke = st.outlineOn && st.outlineW > 0
      ? Math.max(0.8, Math.round((st.outlineW / 6) * scale * 10) / 10)
      : 0;
    el.style.webkitTextStroke = pxStroke > 0 ? `${pxStroke}px ${st.outlineColor}` : "0px transparent";
    el.style.paintOrder = "stroke fill";
    el.style.textShadow = st.shadowOn
      ? `${(st.shX * 0.6).toFixed(1)}px ${(st.shY * 0.6).toFixed(1)}px ${(st.shadowBlur * 0.7).toFixed(1)}px ${st.shadowColor}`
      : "none";

    el.style.setProperty("--sub-mark-color", st.markColor);
    if (st.bgOn && st.bgRgba) {
      el.style.setProperty("--sub-bg", st.bgRgba);
      el.style.setProperty("--sub-pad-x", `${Math.max(2, Math.round(st.bgPadX * 0.52))}px`);
      el.style.setProperty("--sub-pad-y", `${Math.max(1, Math.round(st.bgPadY * 0.48))}px`);
      el.style.setProperty("--sub-radius", `${Math.round(st.bgRadius * 0.7)}px`);
      el.classList.add("has-pill");
      el.classList.toggle("bg-full", st.bgStyle === "full");
      el.classList.toggle("bg-word", st.bgStyle === "word");
    } else {
      el.style.removeProperty("--sub-bg");
      el.classList.remove("has-pill", "bg-full", "bg-word");
    }
  }

  function saveCustomPreset() {
    const a = getActive();
    const item = {
      ...a,
      id: `custom_${Date.now()}`,
      name: `Custom ${customPresets.length + 1}`,
      category: "custom",
      previewBg: a.previewBg || "#1b1c1f",
    };
    customPresets.unshift(item);
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(customPresets)); } catch {}
    state.presetId = item.id;
    saveState();
    window.studioToast?.(`Saved "${item.name}" to Custom ✓`);
    return item;
  }

  const css = document.createElement("style");
  css.textContent = `
    #reelSub {
      --sub-mark-color: #ffe36b;
      --sub-base-rot: 0deg;
      position: absolute;
      pointer-events: none;
    }
    #reelSub.has-pill > span.sub-inner {
      display: inline-block;
      background: var(--sub-bg);
      padding: var(--sub-pad-y, 4px) var(--sub-pad-x, 10px);
      border-radius: var(--sub-radius, 8px);
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
    }
    #reelSub.has-pill.bg-full > span.sub-inner {
      display: block;
      width: 100%;
    }
    #reelSub.has-pill.bg-word > span.sub-inner {
      background: transparent !important;
      padding: 0 !important;
    }
    #reelSub.has-pill.bg-word .kw-active {
      background: var(--sub-bg);
      padding: 1px 6px;
      border-radius: 6px;
    }
    #reelSub mark {
      color: var(--sub-mark-color, #ffe36b) !important;
      background: transparent !important;
    }
    #reelSub .kw-active {
      color: var(--sub-mark-color, #ffe36b) !important;
      display: inline-block;
      transition: transform 0.08s ease, color 0.08s ease, opacity 0.08s ease;
    }
    #reelSub[data-word-anim="scale"] .kw-active { transform: scale(1.14); }
    #reelSub .kw-hidden { opacity: 0.22; }
    @keyframes sub_fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes sub_pop { from { opacity: 0.25; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(0.8); } to { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(1); } }
    @keyframes sub_slide { from { opacity: 0; transform: translate(-65%,-50%) rotate(var(--sub-base-rot)); } to { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)); } }
    @keyframes sub_float_up { from { opacity: 0; transform: translate(-50%,-22%) rotate(var(--sub-base-rot)); } to { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)); } }
    @keyframes sub_float_down { from { opacity: 0; transform: translate(-50%,-78%) rotate(var(--sub-base-rot)); } to { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)); } }
    @keyframes sub_drop_in { 0% { opacity: 0; transform: translate(-50%,-105%) rotate(var(--sub-base-rot)) scale(1.12); } 70% { opacity: 1; transform: translate(-50%,-46%) rotate(var(--sub-base-rot)) scale(0.97); } 100% { transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(1); } }
    @keyframes sub_flip { from { opacity: 0; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) perspective(400px) rotateX(75deg); } to { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) perspective(400px) rotateX(0deg); } }
    @keyframes sub_rotate_flip { from { opacity: 0; transform: translate(-50%,-50%) rotate(calc(var(--sub-base-rot) - 18deg)) scale(0.75); } to { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(1); } }
    @keyframes sub_stomp { 0% { opacity: 0.4; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(1.55); } 65% { opacity: 1; transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(0.93); } 100% { transform: translate(-50%,-50%) rotate(var(--sub-base-rot)) scale(1); } }
    @keyframes sub_wave { 0% { opacity: 0.4; transform: translate(-50%,-50%) rotate(calc(var(--sub-base-rot) - 4deg)); } 50% { opacity: 1; transform: translate(-50%,-56%) rotate(calc(var(--sub-base-rot) + 4deg)); } 100% { transform: translate(-50%,-50%) rotate(var(--sub-base-rot)); } }
    #reelSub.anim-fade { animation: sub_fade 0.22s ease; }
    #reelSub.anim-pop { animation: sub_pop 0.19s cubic-bezier(0.22,1,0.36,1); }
    #reelSub.anim-slide { animation: sub_slide 0.22s cubic-bezier(0.22,1,0.36,1); }
    #reelSub.anim-float_up { animation: sub_float_up 0.26s ease-out; }
    #reelSub.anim-float_down { animation: sub_float_down 0.26s ease-out; }
    #reelSub.anim-drop_in { animation: sub_drop_in 0.28s cubic-bezier(0.22,1,0.36,1); }
    #reelSub.anim-flip { animation: sub_flip 0.28s cubic-bezier(0.22,1,0.36,1); }
    #reelSub.anim-rotate_flip { animation: sub_rotate_flip 0.28s cubic-bezier(0.22,1,0.36,1); }
    #reelSub.anim-stomp { animation: sub_stomp 0.24s cubic-bezier(0.22,1,0.36,1); }
    #reelSub.anim-wave { animation: sub_wave 0.36s ease-in-out; }
  `;
  document.head.appendChild(css);

  window.subtitleStyles = {
    PRESETS,
    FONTS,
    SUB_ANIMS,
    WORD_ANIMS,
    allPresets,
    getPreset,
    getActive,
    getState: () => ({ ...state }),
    setPreset: (id) => {
      state = {
        ...DEFAULTS,
        presetId: id,
        posX: state.posX,
        posY: state.posY,
        maxLines: state.maxLines,
        maxWords: state.maxWords,
        showPunct: state.showPunct,
        randomRotate: state.randomRotate,
      };
      saveState();
    },
    update: (patch = {}) => {
      state = { ...state, ...patch };
      saveState();
    },
    saveCustomPreset,
    reset: () => {
      state = { ...DEFAULTS };
      saveState();
    },
    applyLiveDom,
  };

  addEventListener("load", () => setTimeout(applyLiveDom, 150));
})();
