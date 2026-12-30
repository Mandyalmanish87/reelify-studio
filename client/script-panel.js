// Editable By-Scene Script Studio Panel (left column of the 3-column Reel workspace).
// Syncs live with the playing scene, lets you edit English dialogue (*word* = yellow highlight),
// persists edits to localStorage (reelifyCustomScript), and supports instant Export .txt / Reset.
(() => {
  const STORAGE_KEY = "reelifyCustomScript";

  const htmlToEdit = (line) =>
    String(line || "")
      .replace(/<mark>([\s\S]*?)<\/mark>/gi, "*$1*")
      .replace(/<[^>]+>/g, "");

  const editToHtml = (text) => {
    const escaped = String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return escaped.replace(/\*([^*]+)\*/g, "<mark>$1</mark>");
  };

  const style = document.createElement("style");
  style.textContent = `
    #scriptPanel {
      position: fixed;
      top: 12px;
      left: 12px;
      bottom: 64px;
      width: var(--script-w, 290px);
      z-index: 15;
      display: flex;
      flex-direction: column;
      background: rgba(12, 16, 26, 0.92);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 224, 166, 0.18);
      border-radius: 16px;
      padding: 14px 12px 10px;
      color: #f6f1e6;
      font-family: 'Inter', system-ui, Arial, sans-serif;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.62);
      overflow: hidden;
    }
    #scriptPanel[hidden] { display: none; }
    .sp-head {
      padding-bottom: 9px;
      margin-bottom: 9px;
      border-bottom: 1px solid rgba(255, 224, 166, 0.14);
      flex-shrink: 0;
    }
    .sp-kicker-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }
    .sp-kicker {
      font-size: 9px;
      letter-spacing: 0.18em;
      color: #f2c977;
      font-weight: 700;
      text-transform: uppercase;
    }
    .sp-tip {
      font-size: 9px;
      color: rgba(246, 241, 230, 0.55);
      margin-top: 3px;
    }
    .sp-list {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-right: 3px;
    }
    .sp-card {
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.03);
      padding: 8px 9px;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .sp-card.active {
      border-color: rgba(242, 201, 119, 0.72);
      background: rgba(242, 201, 119, 0.10);
      box-shadow: 0 0 18px rgba(242, 201, 119, 0.12);
    }
    .sp-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 5px;
      cursor: pointer;
    }
    .sp-sc-lbl {
      font-size: 9.5px;
      font-weight: 700;
      color: #f2c977;
      letter-spacing: 0.04em;
    }
    .sp-live {
      display: none;
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 2px 6px;
      border-radius: 999px;
      background: #f2c977;
      color: #16100a;
    }
    .sp-card.active .sp-live { display: inline-block; }
    .sp-loc {
      font-size: 10px;
      color: rgba(246, 241, 230, 0.65);
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sp-card textarea {
      width: 100%;
      min-height: 46px;
      resize: vertical;
      margin: 0;
      padding: 6px 7px;
      border-radius: 7px;
      border: 1px solid rgba(255, 255, 255, 0.10);
      background: rgba(8, 12, 20, 0.72);
      color: #fff6e0;
      font: 500 11px/1.38 'Inter', system-ui, Arial, sans-serif;
      outline: none;
    }
    .sp-card textarea:focus {
      border-color: rgba(242, 201, 119, 0.65);
      background: rgba(8, 12, 20, 0.92);
    }
    #scriptBar {
      position: fixed;
      bottom: 12px;
      left: 12px;
      width: var(--script-w, 290px);
      height: 48px;
      z-index: 16;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0 9px;
      border-radius: 12px;
      background: rgba(12, 16, 26, 0.94);
      border: 1px solid rgba(255, 224, 166, 0.24);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.52);
    }
    #scriptBar[hidden] { display: none; }
    #scriptBar button {
      flex: 1;
      height: 30px;
      padding: 0 8px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.08);
      color: #f6f1e6;
      font: 700 10.5px/1 Arial, sans-serif;
      box-shadow: none;
      white-space: nowrap;
    }
    #scriptBar button.primary {
      background: rgba(242, 201, 119, 0.22);
      border-color: rgba(242, 201, 119, 0.6);
      color: #f2c977;
    }
    #scriptBar button:hover {
      background: rgba(242, 201, 119, 0.28);
      border-color: rgba(242, 201, 119, 0.7);
      color: #fff6e0;
    }
    @media (max-width: 960px) {
      #scriptPanel, #scriptBar { display: none !important; }
    }
  `;
  document.head.appendChild(style);

  const panel = document.createElement("div");
  panel.id = "scriptPanel";
  panel.hidden = true;
  panel.innerHTML = `
    <div class="sp-head">
      <div class="sp-kicker-row">
        <span class="sp-kicker">SCRIPT · EDITABLE BY SCENE</span>
        <div style="display:flex;gap:4px;">
          <button type="button" id="spAutoTime" class="sp-add-mini" title="Auto-set every scene's duration from its script length or attached audio">Auto Time</button>
          <button type="button" id="spAddTop" class="sp-add-mini" title="Add a new scene at the dropped character position">+ Scene</button>
        </div>
      </div>
      <div class="sp-tip" style="display:flex;justify-content:space-between;align-items:center;">
        <span>*words* = yellow · max 5 words on screen</span>
        <span id="spStatus" style="font-size:9px;color:#9ff7c6;font-weight:700;"></span>
      </div>
    </div>
    <div class="sp-list" id="spList"></div>
  `;
  document.body.appendChild(panel);

  const bar = document.createElement("div");
  bar.id = "scriptBar";
  bar.hidden = true;
  bar.innerHTML = `
    <button type="button" id="spAddBar" class="primary" title="Add a new scene right where your character is">+ New</button>
    <button type="button" id="spSave" title="Save all scenes, script & camera angles">Save</button>
    <button type="button" id="spExport" title="Export full script as .txt">Export</button>
    <button type="button" id="spReset" title="Restore original 11 Reelify Studio scenes">Reset</button>
  `;
  document.body.appendChild(bar);

  const spList = document.getElementById("spList");
  const spStatus = document.getElementById("spStatus");
  let cards = [];
  let originalLines = new Map();
  let built = false;
  let lastActiveId = -1;
  let rafId = 0;
  let open = false;

  function flash(msg) {
    spStatus.textContent = msg;
    window.studioToast?.(`Script: ${msg}`);
    setTimeout(() => {
      if (spStatus.textContent === msg) spStatus.textContent = "";
    }, 1500);
  }

  function loadSavedEdits() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveEdits() {
    window.comedyReel?.saveAllScenes?.();
    flash("Saved ✓");
  }

  function buildCards(force = false) {
    const scenes = window.comedyReel?.scenes;
    if (!scenes || !scenes.length) return;
    if (built && !force) return;
    built = true;
    spList.innerHTML = "";
    cards = scenes.map((sc) => {
      const dur = Math.max(0.5, Number((sc.dur ?? (sc.end - sc.start)).toFixed(1)));
      const card = document.createElement("div");
      card.className = "sp-card" + (sc.id === lastActiveId ? " active" : "");
      card.innerHTML = `
        <div class="sp-card-top" title="Jump to Scene ${sc.id}">
          <span class="sp-sc-lbl">S${String(sc.id).padStart(2, "0")} · ${sc.start.toFixed(1)}–${sc.end.toFixed(1)}s</span>
          <div class="sp-card-acts">
            <span class="sp-live">LIVE</span>
            <button type="button" class="sp-act-btn sp-rec-btn" title="Record ONLY Scene S${String(sc.id).padStart(2, "0")}">●</button>
            <button type="button" class="sp-act-btn sp-del-btn" title="Delete Scene S${String(sc.id).padStart(2, "0")}">×</button>
          </div>
        </div>
        <div class="sp-meta-row">
          <input type="text" class="sp-loc-in" value="${String(sc.name || "").replace(/"/g, "&quot;")}" aria-label="Scene ${sc.id} location name" title="Edit scene location name" />
          <label class="sp-dur-wrap" title="Scene duration in seconds">
            <input type="number" class="sp-dur-in" min="0.5" max="60" step="0.5" value="${dur.toFixed(1)}" aria-label="Scene ${sc.id} duration" />s
          </label>
        </div>
        <textarea rows="2" spellcheck="false" aria-label="Scene ${sc.id} script"></textarea>
      `;
      const ta = card.querySelector("textarea");
      const locIn = card.querySelector(".sp-loc-in");
      const durIn = card.querySelector(".sp-dur-in");
      const recBtn = card.querySelector(".sp-rec-btn");
      const delBtn = card.querySelector(".sp-del-btn");

      ta.value = htmlToEdit(sc.line);
      const autoSize = () => {
        ta.style.height = "auto";
        ta.style.height = Math.max(40, ta.scrollHeight + 2) + "px";
      };
      setTimeout(autoSize, 0);

      ta.oninput = () => {
        autoSize();
        sc.line = editToHtml(ta.value);
        window.comedyReel?.updateSceneMeta?.(sc.id, { line: sc.line });
        if (sc.id === lastActiveId) {
          const sub = document.getElementById("reelSub");
          const curT = window.comedyReel?.getCurrentTime?.() ?? sc.start;
          const u = Math.max(0, Math.min(1, (curT - sc.start) / Math.max(0.1, sc.end - sc.start)));
          if (sub) {
            sub.innerHTML = window.comedyReel?.formatSubChunk
              ? window.comedyReel.formatSubChunk(sc.line, u)
              : sc.line;
          }
        }
      };
      locIn.onchange = () => {
        window.comedyReel?.updateSceneMeta?.(sc.id, { name: locIn.value });
        window.directorMonitor?.refreshScenes?.();
      };
      durIn.onchange = () => {
        const nextDur = parseFloat(durIn.value);
        if (Number.isFinite(nextDur)) {
          window.comedyReel?.setSceneDuration?.(sc.id, nextDur, true);
          flash(`${nextDur.toFixed(1)}s ✓`);
        }
      };
      recBtn.onclick = (e) => {
        e.stopPropagation();
        window.comedyReel?.recordScene?.(sc.id);
      };
      delBtn.onclick = (e) => {
        e.stopPropagation();
        window.comedyReel?.deleteScene?.(sc.id);
      };
      card.querySelector(".sp-sc-lbl").onclick = () => {
        window.comedyReel?.seek?.(sc.start + 0.05);
      };
      spList.appendChild(card);
      return { id: sc.id, el: card, ta, durIn, lbl: card.querySelector(".sp-sc-lbl") };
    });
  }

  function refreshLabels() {
    const scenes = window.comedyReel?.scenes;
    if (!scenes) return;
    for (const c of cards) {
      const sc = scenes.find((x) => x.id === c.id);
      if (!sc) continue;
      if (c.lbl) {
        c.lbl.textContent = `S${String(sc.id).padStart(2, "0")} · ${sc.start.toFixed(1)}–${sc.end.toFixed(1)}s`;
      }
      if (c.durIn && document.activeElement !== c.durIn) {
        c.durIn.value = Number(sc.dur ?? (sc.end - sc.start)).toFixed(1);
      }
    }
  }

  function syncActive() {
    if (!open) return;
    if (!built) buildCards();
    const scenes = window.comedyReel?.scenes;
    if (scenes?.length) {
      const timeText = document.getElementById("reelTime")?.textContent || "0";
      const curSec = parseFloat(timeText) || 0;
      const sc =
        scenes.find((x) => curSec >= x.start && curSec < x.end) ||
        (curSec >= scenes[scenes.length - 1].start ? scenes[scenes.length - 1] : scenes[0]);
      if (sc && sc.id !== lastActiveId) {
        lastActiveId = sc.id;
        for (const c of cards) {
          const isAct = c.id === sc.id;
          c.el.classList.toggle("active", isAct);
          if (isAct && document.activeElement?.tagName !== "TEXTAREA") {
            c.el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
      }
    }
    rafId = requestAnimationFrame(syncActive);
  }

  function setOpen(next) {
    open = Boolean(next);
    panel.hidden = !open;
    bar.hidden = !open;
    cancelAnimationFrame(rafId);
    if (open) {
      buildCards();
      syncActive();
    }
  }

  const triggerAdd = () => {
    window.comedyReel?.addScene?.();
  };
  document.getElementById("spAddTop").onclick = triggerAdd;
  document.getElementById("spAutoTime").onclick = () => {
    window.comedyReel?.autoTimeAllScenes?.();
    flash("Auto-timed ✓");
  };
  document.getElementById("spAddBar").onclick = triggerAdd;
  document.getElementById("spSave").onclick = saveEdits;
  document.getElementById("spReset").onclick = () => {
    window.comedyReel?.resetAllScenes?.();
    flash("Reset ✓");
  };
  document.getElementById("spExport").onclick = () => {
    const scenes = window.comedyReel?.scenes;
    if (!scenes) return;
    const out = scenes
      .map(
        (sc) =>
          `[S${String(sc.id).padStart(2, "0")} | ${sc.start.toFixed(1)}–${sc.end.toFixed(1)}s | ${sc.name}]\n${htmlToEdit(sc.line)}`,
      )
      .join("\n\n");
    const blob = new Blob([out], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reelify_studio_script.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    flash("Exported");
  };

  window.scriptPanel = {
    show: () => setOpen(true),
    hide: () => setOpen(false),
    toggle: () => setOpen(!open),
    rebuild: () => buildCards(true),
    refreshLabels,
    isOpen: () => open,
  };
})();
