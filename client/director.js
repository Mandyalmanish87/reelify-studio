// Director Monitor styled directly after reelify-studio:
// Obsidian glass, champagne-gold accents (#f2c977), 2x2 metric grid,
// Auto Cam / Free Orbit / Save / Reset strip, and scrollable 11-scene Storyboard.
(() => {
  const ORIGIN_LAT = 0.0;
  const ORIGIN_LON = 0.0;
  const toLat = (z) => ORIGIN_LAT - z / 111200;
  const toLon = (x) => ORIGIN_LON + x / 94700;
  const fmt = (n, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : "0.0");

  const style = document.createElement("style");
  style.textContent = `
    #directorBtn.on {
      background: rgba(242, 201, 119, 0.22);
      border: 1px solid rgba(242, 201, 119, 0.6);
      color: #f2c977;
    }
    #directorMonitor {
      position: fixed;
      top: 14px;
      right: 14px;
      z-index: 15;
      width: 286px;
      height: calc(100vh - 28px);
      display: flex;
      flex-direction: column;
      background: rgba(12, 16, 26, 0.90);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 224, 166, 0.18);
      border-radius: 18px;
      padding: 16px;
      color: #f6f1e6;
      font-family: 'Inter', system-ui, Arial, sans-serif;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.62);
      overflow: hidden;
    }
    #directorMonitor[hidden] { display: none; }
    .dm-kicker-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .dm-kicker {
      font-size: 9px;
      letter-spacing: 0.18em;
      color: #f2c977;
      font-weight: 700;
      text-transform: uppercase;
    }
    .dm-close {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12);
      color: #f6f1e6;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 7px;
      font-size: 11px;
      box-shadow: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .dm-close:hover {
      background: rgba(242, 201, 119, 0.2);
      border-color: rgba(242, 201, 119, 0.55);
      color: #f2c977;
    }
    .dm-header h2 {
      font-family: Georgia, 'Playfair Display', serif;
      font-size: 18px;
      font-weight: 700;
      margin: 4px 0 2px;
      color: #fff6e0;
    }
    .dm-header p {
      font-size: 10.5px;
      color: rgba(246, 241, 230, 0.58);
      margin: 0;
    }
    .dm-metrics {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
      margin: 12px 0 10px;
    }
    .dm-metric {
      padding: 7px 9px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.07);
    }
    .dm-metric.full { grid-column: span 2; }
    .dm-m-lbl {
      display: block;
      font-size: 8.5px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: rgba(246, 241, 230, 0.55);
    }
    .dm-m-val {
      display: block;
      font-size: 11.5px;
      font-weight: 600;
      color: #f2c977;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-variant-numeric: tabular-nums;
    }
    .dm-ctrl-row {
      display: flex;
      gap: 4px;
      margin-bottom: 10px;
    }
    .dm-ctrl-btn {
      flex: 1;
      min-width: 0;
      height: 28px;
      padding: 0 4px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.06);
      color: #f6f1e6;
      font-size: 9.5px;
      font-weight: 600;
      box-shadow: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .dm-ctrl-btn.slim { flex: 0 0 28px; padding: 0; }
    .dm-ctrl-btn:hover,
    .dm-ctrl-btn.active {
      background: rgba(242, 201, 119, 0.22);
      border-color: rgba(242, 201, 119, 0.6);
      color: #f2c977;
    }
    .dm-hint {
      font-size: 9px;
      color: rgba(246, 241, 230, 0.5);
      margin: -4px 0 10px;
      line-height: 1.35;
    }
    .dm-sec {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .dm-sec h3 {
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(246, 241, 230, 0.58);
      margin: 0 0 7px;
      font-weight: 600;
    }
    .dm-sb-list {
      flex: 1;
      overflow-y: auto;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
      gap: 6px;
      align-content: start;
      padding-right: 3px;
    }
    .dm-sb-item {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      min-height: 58px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 3px;
      text-align: left;
      padding: 8px 9px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.06);
      background: rgba(255, 255, 255, 0.03);
      color: #f6f1e6;
      box-shadow: none;
      overflow: hidden;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .dm-sb-item:hover {
      background: rgba(255, 255, 255, 0.08);
    }
    .dm-sb-item.active {
      border-color: rgba(242, 201, 119, 0.65);
      background: rgba(242, 201, 119, 0.12);
    }
    .dm-sb-top {
      display: flex;
      justify-content: space-between;
      width: 100%;
      font-size: 9px;
      line-height: 1.25;
      color: #f2c977;
      font-weight: 600;
      margin: 0;
    }
    .dm-sb-title {
      font-size: 11.5px;
      line-height: 1.25;
      font-weight: 600;
      color: #fff6e0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
    .dm-sb-shot {
      font-size: 9.5px;
      line-height: 1.2;
      color: rgba(246, 241, 230, 0.56);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
    .dm-footer {
      display: flex;
      gap: 6px;
      margin-top: 10px;
      padding-top: 9px;
      border-top: 1px solid rgba(255, 224, 166, 0.14);
    }
    .dm-footer button,
    .dm-footer a {
      flex: 1;
      text-align: center;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #f6f1e6;
      border-radius: 8px;
      padding: 6px 6px;
      font-size: 10px;
      font-weight: 600;
      box-shadow: none;
    }
    .dm-footer button:hover,
    .dm-footer a:hover {
      background: rgba(242, 201, 119, 0.22);
      border-color: rgba(242, 201, 119, 0.55);
      color: #f2c977;
    }
  `;
  document.head.appendChild(style);

  const panel = document.createElement("div");
  panel.id = "directorMonitor";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Director Monitor");
  panel.innerHTML = `
    <div class="dm-header">
      <div class="dm-kicker-row">
        <span class="dm-kicker" id="dmMode">DIRECTOR · MAP</span>
      </div>
      <h2>Reelify Studio Reel</h2>
      <p id="dmSubStatus" style="margin-top:2px;"><span id="dmSceneVal" style="color:#f2c977;font-weight:600;">S01 · 0.0s</span> · <span id="dmShotVal">pink_steps_in</span> · <span id="dmFovVal">66°</span></p>
    </div>

    <div class="dm-tabs dm-tabs-4" role="tablist">
      <button type="button" class="dm-tab active" data-tab="shoot" role="tab" aria-selected="true">Shoot</button>
      <button type="button" class="dm-tab" data-tab="captions" role="tab" aria-selected="false">Captions</button>
      <button type="button" class="dm-tab" data-tab="scenes" role="tab" aria-selected="false" id="dmScenesTab">Scenes (11)</button>
      <button type="button" class="dm-tab" data-tab="info" role="tab" aria-selected="false">Info</button>
    </div>

    <!-- TAB 1: SHOOT (Most-used camera, angles, 60-shot style & drop controls) -->
    <div class="dm-pane" data-pane="shoot">
      <div class="dm-group">
        <div class="dm-group-lbl"><span>Camera Mode</span><span style="color:#f2c977;">Drag / Scroll / WASD</span></div>
        <div class="dm-ctrl-row" style="margin-bottom:0;">
          <button type="button" id="dmAutoCam" class="dm-ctrl-btn active">🎥 Auto Cam</button>
          <button type="button" id="dmFreeCam" class="dm-ctrl-btn">🪽 Free Orbit</button>
          <button type="button" id="dmSaveShot" class="dm-ctrl-btn" title="Save custom camera angle for this scene">Save</button>
          <button type="button" id="dmResetCam" class="dm-ctrl-btn slim" title="Clear saved angle & return to Auto Cam">↺</button>
        </div>
      </div>

      <div class="dm-group">
        <div class="dm-group-lbl"><span>Timeline</span><span id="dmScrubLbl" style="color:#f2c977;">0.0s</span></div>
        <input type="range" id="dmScrub" min="0" max="50.2" step="0.1" value="0" style="width:100%;margin:0 0 10px;padding:0;" />
        <div class="dm-group-lbl"><span>Lens FOV</span><span id="dmFovLbl" style="color:#f2c977;">42°</span></div>
        <input type="range" id="dmFovSlide" min="24" max="75" step="1" value="42" style="width:100%;margin:0 0 10px;padding:0;" />
        <div class="dm-group-lbl" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <span id="dmMinDistTitle">Min Cam Distance</span>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <span id="dmMinDistLbl" style="color:#c8ff45;font-family:ui-monospace,monospace;">Off</span>
            <button type="button" id="dmMinDistAll" class="dm-ctrl-btn" style="height:18px;padding:0 6px;font-size:8.5px;" title="Apply this minimum camera distance lock to ALL scenes">All</button>
          </span>
        </div>
        <input type="range" id="dmMinDistSlide" min="0" max="12" step="0.2" value="0" style="width:100%;margin:0 0 10px;padding:0;" title="Slide camera back so it NEVER comes closer than this distance to the subject in this scene" />
        <div class="dm-group-lbl" style="margin-top:8px;"><span>Quick Framing</span></div>
        <div style="display:flex;gap:5px;" id="dmAngles">
          <button type="button" class="dm-ctrl-btn" data-d="9.5" data-h="3.2">Wide</button>
          <button type="button" class="dm-ctrl-btn" data-d="4.2" data-h="1.65">Med</button>
          <button type="button" class="dm-ctrl-btn" data-d="2.0" data-h="1.58">Close</button>
          <button type="button" class="dm-ctrl-btn" data-d="3.6" data-h="0.75">Low</button>
        </div>
        <label class="dm-switch-row" style="margin-top:9px;" title="Keep hero eyes & head locked onto the camera lens for THIS scene only">
          <span id="dmEyeLbl">👁 Eye Contact (This Scene)</span>
          <input type="checkbox" id="dmEyeContact" class="dm-pill-chk" />
        </label>
        <div class="dm-row-kv" style="margin-top:8px;">
          <span id="dmAnimLbl">🎭 Character Action</span>
          <select id="dmAnimAction" style="width:128px;height:26px;padding:0 6px;font-size:10px;font-weight:600;cursor:pointer;">
            <option value="">Auto (Scene Mood)</option>
            <option value="idle_breathe">Idle Breathe</option>
            <option value="walk_cycle">Walk Cycle</option>
            <option value="talk_gesture">Talk & Gesture</option>
            <option value="wave_hello">Wave Hello</option>
            <option value="hype_dance">Hype Dance</option>
            <option value="shrug_confused">Shrug Confused</option>
            <option value="point_punch">Point Punchline</option>
            <option value="namaste_bow">Namaste Bow</option>
          </select>
        </div>
      </div>

      <div class="dm-group">
        <div class="dm-group-lbl"><span id="dmCineTitle">Cinematography (150 Shots)</span><span id="dmCineCount" style="color:#f2c977;">Center-Lock</span></div>
        <div style="display:flex;gap:5px;align-items:center;">
          <select id="dmCineStyle" aria-label="Choose cinematography shot style" style="flex:1;min-width:0;height:30px;padding:0 8px;font-size:11px;font-weight:600;cursor:pointer;">
            <option value="">Default Scene Shot</option>
          </select>
          <button type="button" id="dmCineAll" class="dm-ctrl-btn slim" style="flex:0 0 36px;height:30px;font-size:10px;" title="Apply selected style to all 11 scenes">All</button>
          <button type="button" id="dmCineClr" class="dm-ctrl-btn slim" style="flex:0 0 30px;height:30px;font-size:11px;" title="Reset this scene to default camera">×</button>
        </div>
      </div>

      <div class="dm-group" style="margin-bottom:0;">
        <div class="dm-group-lbl"><span>Scene Studio Actions</span><span id="dmDropState" style="color:#f2c977;">Drop First</span></div>
        <div style="display:flex;gap:5px;margin-bottom:6px;">
          <button type="button" id="dmSaveScene" class="dm-ctrl-btn active" style="flex:1;height:30px;font-size:10.5px;" title="Save current scene script, camera angle & position">✓ Save Scene</button>
          <button type="button" id="dmNewScene" class="dm-ctrl-btn" style="flex:1;height:30px;font-size:10.5px;" title="Create a new scene at the dropped character position">+ New Scene</button>
          <button type="button" id="dmRecScene" class="dm-ctrl-btn" style="flex:0 0 64px;height:30px;font-size:10.5px;border-color:rgba(255,95,86,0.55);color:#ff8078;" title="Record ONLY this scene as WebM">● Rec</button>
        </div>
        <div style="display:flex;gap:5px;align-items:center;">
          <select id="dmDropTarget" aria-label="Target scene for dropped character" style="flex:0 0 120px;height:30px;padding:0 6px;font-size:10.5px;font-weight:600;cursor:pointer;"></select>
          <button type="button" id="dmSetDropped" class="dm-ctrl-btn" style="flex:1;height:30px;font-size:10px;" title="Move selected scene to dropped character position & current camera">Set Pos → Scene</button>
          <button type="button" id="dmResetPos" class="dm-ctrl-btn slim" style="flex:0 0 30px;height:30px;font-size:11px;" title="Reset scene back to original location">↺</button>
        </div>
      </div>

      <div class="dm-group" style="margin-top:10px;margin-bottom:0;">
        <div class="dm-group-lbl"><span>Gemini Voiceover · Creator Voice</span><span id="dmAudioState" style="color:#f2c977;">Ready</span></div>
        <div style="display:flex;gap:5px;align-items:center;">
          <select id="dmVoiceStyle" aria-label="Voiceover style" style="flex:0 0 118px;height:28px;padding:0 6px;font-size:10px;font-weight:600;cursor:pointer;">
            <option value="Creator Voice" selected>Creator Voice</option>
            <option value="Creator Voice_hype">Energetic</option>
            <option value="Creator Voice_deadpan">Deadpan</option>
            <option value="English">English Reel</option>
            <option value="documentary">Documentary</option>
          </select>
          <button type="button" id="dmGenAudio" class="dm-ctrl-btn" style="flex:1;height:28px;font-size:10px;" title="Generate Gemini TTS Creator Voice audio for all scenes and auto-time them">🎙 Generate Audio</button>
        </div>
        <div id="dmAudioProgWrap" hidden>
          <div class="dm-audio-track"><div id="dmAudioProgFill" class="dm-audio-fill"></div></div>
          <div id="dmAudioProgTxt" class="dm-audio-txt">Starting Gemini TTS…</div>
        </div>
      </div>

      <div class="dm-group" style="margin-top:10px;margin-bottom:0;">
        <div class="dm-group-lbl"><span>Export Video (9:16 Native)</span><span id="dmExportResLbl" style="color:#f2c977;">1080×1920</span></div>
        <div style="display:flex;gap:5px;align-items:center;">
          <select id="dmExportRes" aria-label="Export resolution" style="flex:0 0 112px;height:28px;padding:0 6px;font-size:10px;font-weight:700;cursor:pointer;">
            <option value="720p">720p HD</option>
            <option value="1080p" selected>1080p FHD</option>
            <option value="2k">2K QHD</option>
            <option value="4k">4K UHD</option>
          </select>
          <button type="button" id="dmExpScene" class="dm-ctrl-btn" style="flex:1;height:28px;font-size:10px;border-color:rgba(255,95,86,0.5);color:#ff8078;" title="Export ONLY the current scene at chosen resolution">● Scene</button>
          <button type="button" id="dmExpAll" class="dm-ctrl-btn active" style="flex:1;height:28px;font-size:10px;" title="Export FULL reel at chosen resolution">● Export All</button>
        </div>
      </div>
    </div>

    <!-- TAB 1.5: CAPTIONS (Visual Subtitle Styles Grid + Side Tool Rail) -->
    <div class="dm-pane dm-cap-pane" data-pane="captions" hidden>
      <div class="dm-cap-shell">
        <div class="dm-cap-main">
          <!-- SUB: STYLES -->
          <div class="dm-cap-view" data-cview="styles">
            <div class="dm-cap-head">
              <strong>Styles</strong>
              <button type="button" id="dmSubSaveStyle" class="dm-ctrl-btn slim" style="flex:0 0 auto;padding:0 10px;height:26px;font-size:10px;">+ Save Style ⚡</button>
            </div>
            <div class="dm-cap-cats" id="dmSubCats">
              <button type="button" class="active" data-cat="all">All</button>
              <button type="button" data-cat="business">Business</button>
              <button type="button" data-cat="emoji">Emoji</button>
              <button type="button" data-cat="custom">Custom</button>
            </div>
            <div class="dm-cap-grid" id="dmSubGrid"></div>
          </div>

          <!-- SUB: ANIMATE (10 Subtitle + 4 Word animations) -->
          <div class="dm-cap-view" data-cview="animate" hidden>
            <div class="dm-cap-head"><strong>Animation</strong></div>
            <div class="dm-cap-sublbl">Subtitle</div>
            <div class="dm-anim-grid" id="dmSubAnimGrid"></div>
            <div class="dm-cap-sublbl" style="margin-top:10px;">Word</div>
            <div class="dm-anim-grid" id="dmWordAnimGrid"></div>
          </div>

          <!-- SUB: FONT (Full pro typography, Outline & Shadow) -->
          <div class="dm-cap-view" data-cview="font" hidden>
            <div class="dm-cap-head"><strong>Font</strong></div>
            <div class="dm-group" style="margin-bottom:7px;">
              <select id="dmSubFont" style="width:100%;height:30px;padding:0 8px;font-size:11px;font-weight:600;margin-bottom:6px;"></select>
              <div style="display:flex;gap:4px;align-items:center;margin-bottom:6px;">
                <input type="number" id="dmSubSizeNum" min="24" max="110" step="1" value="53" title="Font size (px)" class="dm-num-in" />
                <button type="button" id="dmSubBold" class="dm-ico-btn" title="Bold"><b>B</b></button>
                <button type="button" id="dmSubItalic" class="dm-ico-btn" title="Italic"><i>I</i></button>
                <button type="button" data-align="left" class="dm-ico-btn dm-align-btn" title="Align Left">≡</button>
                <button type="button" data-align="center" class="dm-ico-btn dm-align-btn active" title="Align Center">☰</button>
                <button type="button" data-align="right" class="dm-ico-btn dm-align-btn" title="Align Right">≡</button>
                <button type="button" id="dmSubCaseBtn" class="dm-ico-btn" title="Cycle Case (Auto / UPPER / Normal)">AA</button>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <label class="dm-color-pill" title="Text color"><input type="color" id="dmSubColor" value="#ffffff" /><span id="dmSubColorTxt">#ffffff</span></label>
                <div class="dm-swatches" id="dmSubSwatches" style="flex:1;justify-content:flex-end;gap:4px;">
                  <button type="button" data-c="#ffe36b" style="background:#ffe36b;width:18px;height:18px;" title="Highlight Yellow"></button>
                  <button type="button" data-c="#ffffff" style="background:#ffffff;width:18px;height:18px;" title="Highlight White"></button>
                  <button type="button" data-c="#2df5c8" style="background:#2df5c8;width:18px;height:18px;" title="Neon Cyan"></button>
                  <button type="button" data-c="#ff5a36" style="background:#ff5a36;width:18px;height:18px;" title="Orange"></button>
                  <button type="button" data-c="#ff2e7a" style="background:#ff2e7a;width:18px;height:18px;" title="Pink"></button>
                </div>
              </div>
            </div>

            <div class="dm-group" style="margin-bottom:7px;">
              <div class="dm-group-lbl"><span>Line Spacing</span><span id="dmSubLineLbl" style="color:#f2c977;">1.2</span></div>
              <input type="range" id="dmSubLine" min="0.9" max="2.0" step="0.05" value="1.2" style="width:100%;margin:0 0 8px;" />
              <label class="dm-switch-row">
                <span>Show Punctuation</span>
                <input type="checkbox" id="dmSubPunct" class="dm-pill-chk" checked />
              </label>
            </div>

            <div class="dm-group" style="margin-bottom:7px;">
              <div class="dm-group-lbl" style="margin-bottom:6px;">
                <span>Outline</span>
                <span style="display:flex;align-items:center;gap:5px;">
                  <input type="color" id="dmSubOutCol" value="#000000" class="dm-mini-col" title="Outline color" />
                  <input type="checkbox" id="dmSubOutOn" class="dm-pill-chk" />
                </span>
              </div>
              <div class="dm-group-lbl"><span>Stroke Width</span><span id="dmSubOutWLbl" style="color:#f2c977;">8%</span></div>
              <input type="range" id="dmSubOutW" min="0" max="28" step="1" value="8" style="width:100%;margin:0;" />
            </div>

            <div class="dm-group" style="margin-bottom:0;">
              <div class="dm-group-lbl" style="margin-bottom:6px;">
                <span>Shadow</span>
                <span style="display:flex;align-items:center;gap:5px;">
                  <input type="color" id="dmSubShCol" value="#000000" class="dm-mini-col" title="Shadow color" />
                  <input type="checkbox" id="dmSubShOn" class="dm-pill-chk" checked />
                </span>
              </div>
              <div class="dm-group-lbl"><span>Distance</span><span id="dmSubShDLbl" style="color:#f2c977;">4%</span></div>
              <input type="range" id="dmSubShD" min="0" max="20" step="1" value="4" style="width:100%;margin:0 0 6px;" />
              <div class="dm-group-lbl"><span>Blur</span><span id="dmSubShBLbl" style="color:#f2c977;">12%</span></div>
              <input type="range" id="dmSubShB" min="0" max="40" step="1" value="12" style="width:100%;margin:0 0 6px;" />
              <div class="dm-group-lbl"><span>Angle</span><span id="dmSubShALbl" style="color:#f2c977;">135°</span></div>
              <input type="range" id="dmSubShA" min="0" max="360" step="5" value="135" style="width:100%;margin:0;" />
            </div>
          </div>

          <!-- SUB: LAYOUT -->
          <div class="dm-cap-view" data-cview="layout" hidden>
            <div class="dm-cap-head"><strong>Layout</strong></div>
            <div class="dm-group">
              <div class="dm-row-kv">
                <span>Max Lines</span>
                <select id="dmSubMaxLines" style="width:76px;height:26px;font-size:10.5px;">
                  <option value="1">1</option>
                  <option value="2" selected>2</option>
                  <option value="3">3</option>
                  <option value="0">Auto</option>
                </select>
              </div>
              <div class="dm-row-kv" style="margin-top:7px;">
                <span>Max Words / Line</span>
                <select id="dmSubWords" style="width:76px;height:26px;font-size:10.5px;">
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5" selected>5</option>
                  <option value="6">6</option>
                </select>
              </div>
              <label class="dm-switch-row" style="margin-top:9px;">
                <span>Random Rotate Lines</span>
                <input type="checkbox" id="dmSubRandRot" class="dm-pill-chk" />
              </label>
              <div class="dm-group-lbl" style="margin-top:10px;"><span>Position X</span><span id="dmSubPosXLbl" style="color:#f2c977;">50%</span></div>
              <input type="range" id="dmSubPosX" min="15" max="85" step="1" value="50" style="width:100%;margin:0 0 8px;" />
              <div class="dm-group-lbl"><span>Position Y</span><span id="dmSubPosYLbl" style="color:#f2c977;">82%</span></div>
              <input type="range" id="dmSubPosY" min="12" max="92" step="1" value="82" style="width:100%;margin:0 0 9px;" />
              <div style="display:flex;gap:5px;">
                <button type="button" class="dm-ctrl-btn" data-posy="24">Top</button>
                <button type="button" class="dm-ctrl-btn" data-posy="52">Center</button>
                <button type="button" class="dm-ctrl-btn active" data-posy="82">Bottom</button>
              </div>
            </div>
          </div>

          <!-- SUB: BACKGROUND -->
          <div class="dm-cap-view" data-cview="bg" hidden>
            <div class="dm-cap-head"><strong>Background</strong></div>
            <div class="dm-group">
              <div class="dm-group-lbl" style="margin-bottom:7px;">
                <span>Fill</span>
                <span style="display:flex;align-items:center;gap:5px;">
                  <input type="color" id="dmSubBgCol" value="#0a0a0a" class="dm-mini-col" title="Background color" />
                  <input type="checkbox" id="dmSubBgOn" class="dm-pill-chk" />
                </span>
              </div>
              <div class="dm-group-lbl"><span>Style</span></div>
              <select id="dmSubBgStyle" style="width:100%;height:28px;padding:0 8px;font-size:11px;margin-bottom:9px;">
                <option value="auto">Style Default</option>
                <option value="fit">Fit</option>
                <option value="full">Full Width</option>
                <option value="word">Per Active Word</option>
                <option value="none">None</option>
              </select>
              <div class="dm-group-lbl"><span>Radius</span><span id="dmSubBgRLbl" style="color:#f2c977;">10</span></div>
              <input type="range" id="dmSubBgR" min="0" max="32" step="1" value="10" style="width:100%;margin:0 0 7px;" />
              <div class="dm-group-lbl"><span>Opacity</span><span id="dmSubBgOpLbl" style="color:#f2c977;">88%</span></div>
              <input type="range" id="dmSubBgOp" min="0" max="1" step="0.02" value="0.88" style="width:100%;margin:0 0 7px;" />
              <div class="dm-group-lbl"><span>Padding X</span><span id="dmSubBgPXLbl" style="color:#f2c977;">16</span></div>
              <input type="range" id="dmSubBgPX" min="0" max="50" step="1" value="16" style="width:100%;margin:0 0 7px;" />
              <div class="dm-group-lbl"><span>Padding Y</span><span id="dmSubBgPYLbl" style="color:#f2c977;">8</span></div>
              <input type="range" id="dmSubBgPY" min="0" max="32" step="1" value="8" style="width:100%;margin:0;" />
            </div>
            <button type="button" id="dmSubReset" class="dm-ctrl-btn" style="width:100%;margin-top:4px;">↺ Reset Subtitle Style</button>
          </div>
        </div>

        <!-- Compact Right Vertical Tool Rail (matching reference editor UI) -->
        <nav class="dm-cap-rail" aria-label="Subtitle tools">
          <button type="button" class="active" data-crail="styles" title="Subtitle Styles"><span class="ico">🎨</span><span>Styles</span></button>
          <button type="button" data-crail="animate" title="Animations"><span class="ico">✨</span><span>Animate</span></button>
          <button type="button" data-crail="font" title="Font & Size"><span class="ico">Aa</span><span>Font</span></button>
          <button type="button" data-crail="layout" title="Position"><span class="ico">≡</span><span>Layout</span></button>
          <button type="button" data-crail="bg" title="Background Box"><span class="ico">▭</span><span>BG</span></button>
        </nav>
      </div>
    </div>

    <!-- TAB 2: SCENES (Roomy storyboard grid + Backend Script-to-Props Analyzer) -->
    <div class="dm-pane" data-pane="scenes" hidden>
      <div class="dm-group" style="margin-bottom:9px;padding:9px 10px;flex-shrink:0;">
        <div class="dm-group-lbl" style="margin-bottom:6px;">
          <span id="dmPropsLbl">✨ Auto Scene Props (9:16 Safe)</span>
          <span id="dmPropsCount" style="color:#f2c977;">Reelify Studio</span>
        </div>
        <div style="display:flex;gap:5px;">
          <button type="button" id="dmGenProps" class="dm-ctrl-btn active" style="flex:1;height:28px;font-size:10px;" title="Analyze active scene script in backend & spawn matching 9:16 props (skips if already up to date)">✨ Analyze &amp; Add Props</button>
          <button type="button" id="dmRefreshProps" class="dm-ctrl-btn slim" style="flex:0 0 30px;height:28px;font-size:11px;" title="Refresh props from the updated script">↻</button>
          <button type="button" id="dmClrProps" class="dm-ctrl-btn slim" style="flex:0 0 30px;height:28px;font-size:11px;" title="Clear auto props on this scene">✕</button>
        </div>
        <button type="button" id="dmOpenPropLib" class="dm-ctrl-btn" style="width:100%;height:28px;margin-top:6px;font-size:10px;border-color:rgba(242,201,119,0.48);color:#f2c977;" title="Search and spawn from 7,200+ daily life props, vehicles, aeroplanes, human models & VFX">🧰 Browse 7,200+ Prop Library</button>
        <div id="dmPropsDesc" style="margin-top:7px;font:500 10px/1.38 'Inter',sans-serif;color:rgba(246,241,230,0.82);white-space:pre-line;" hidden></div>
      </div>
      <div id="dmStoryboard" class="dm-sb-list" style="overflow-y:auto;"></div>
    </div>

    <!-- TAB 3: CAMERA INFO (Live telemetry, GPS, MSL, Copy & Google Maps) -->
    <div class="dm-pane" data-pane="info" hidden>
      <div class="dm-metrics" style="margin-top:0;">
        <div class="dm-metric full">
          <span class="dm-m-lbl">Camera Position (X, Y, Z)</span>
          <span id="dmCamXYZ" class="dm-m-val">0.0, 0.0, 0.0</span>
        </div>
        <div class="dm-metric full">
          <span class="dm-m-lbl">Elevation (Copernicus DEM)</span>
          <span id="dmMslVal" class="dm-m-val">904.0 m MSL</span>
        </div>
        <div class="dm-metric full">
          <span class="dm-m-lbl">GPS / Nearest Place</span>
          <span id="dmGpsPlace" class="dm-m-val">0.00, 0.0</span>
        </div>
      </div>
      <div class="dm-footer" style="margin-top:4px;border-top:0;padding-top:0;">
        <button type="button" id="dmCopyShot">Copy Shot JSON</button>
        <button type="button" id="dmCopyGps">Copy GPS</button>
        <a id="dmMapsLink" target="_blank" rel="noopener" href="https://www.google.com/maps/@0.0,0.0,18z">Maps ↗</a>
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  // Tab switching inside Director Monitor.
  panel.querySelectorAll(".dm-tab").forEach((tab) => {
    tab.onclick = () => {
      const target = tab.dataset.tab;
      panel.querySelectorAll(".dm-tab").forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });
      panel.querySelectorAll(".dm-pane").forEach((pane) => {
        pane.hidden = pane.dataset.pane !== target;
      });
      if (target === "captions") initCaptionsUI();
    };
  });

  // ---- Captions Studio UI (Styles grid + Category filter + Right Icon Rail) ----
  let captionsInitDone = false;
  let activeSubCat = "all";

  function renderSubGrid() {
    const grid = document.getElementById("dmSubGrid");
    if (!grid || !window.subtitleStyles) return;
    const st = window.subtitleStyles.getState();
    const list = window.subtitleStyles
      .allPresets()
      .filter((p) => activeSubCat === "all" || p.category === activeSubCat);

    grid.innerHTML = "";
    if (!list.length) {
      const empty = document.createElement("div");
      empty.className = "dm-cap-empty";
      empty.textContent = "No custom styles yet — tweak Font/BG and click + Save Style.";
      grid.appendChild(empty);
      return;
    }
    for (const p of list) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "dm-cap-card" + (p.id === st.presetId ? " active" : "");
      card.style.background = p.previewBg || "#1a1b1f";
      const sample = document.createElement("span");
      sample.textContent = p.emoji ? `${p.emoji} ${p.name}` : p.name;
      sample.style.fontFamily = p.font;
      sample.style.fontWeight = String(p.weight);
      sample.style.fontStyle = p.italic ? "italic" : "normal";
      sample.style.textTransform = p.upper ? "uppercase" : "none";
      sample.style.letterSpacing = p.letterSpacing || "0";
      sample.style.color = p.color;
      sample.style.fontSize = p.upper ? "15px" : "13px";
      if (p.rotate) sample.style.transform = `rotate(${p.rotate}deg)`;
      if (p.outlineOn && p.outlineW > 0) {
        sample.style.webkitTextStroke = `${Math.max(0.8, p.outlineW / 8)}px ${p.outlineColor}`;
        sample.style.paintOrder = "stroke fill";
      }
      if (p.shadowOn) {
        sample.style.textShadow = `0 2px ${Math.min(14, p.shadowBlur || 8)}px ${p.shadowColor}`;
      }
      if (p.bgOn && p.bgColor) {
        sample.style.background = p.bgColor;
        sample.style.padding = "3px 9px";
        sample.style.borderRadius = `${Math.min(10, p.bgRadius || 7)}px`;
      }
      card.appendChild(sample);
      card.onclick = () => {
        window.subtitleStyles.setPreset(p.id);
        renderSubGrid();
        syncCaptionControls();
        window.studioToast?.(`Caption style: ${p.name}`);
      };
      grid.appendChild(card);
    }
  }

  function renderAnimGrids() {
    const sg = document.getElementById("dmSubAnimGrid");
    const wg = document.getElementById("dmWordAnimGrid");
    if (!window.subtitleStyles) return;
    if (sg && !sg.children.length) {
      for (const a of window.subtitleStyles.SUB_ANIMS) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dm-anim-tile";
        b.dataset.sanim = a.id;
        b.innerHTML = `<span class="ai">${a.ico}</span><span>${a.label}</span>`;
        b.onclick = () => {
          window.subtitleStyles.update({ subAnim: a.id });
          syncCaptionControls();
        };
        sg.appendChild(b);
      }
    }
    if (wg && !wg.children.length) {
      for (const a of window.subtitleStyles.WORD_ANIMS) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dm-anim-tile";
        b.dataset.wanim = a.id;
        b.innerHTML = `<span class="ai">${a.ico}</span><span>${a.label}</span>`;
        b.onclick = () => {
          window.subtitleStyles.update({ wordAnim: a.id });
          syncCaptionControls();
        };
        wg.appendChild(b);
      }
    }
  }

  function syncCaptionControls() {
    if (!window.subtitleStyles) return;
    renderAnimGrids();
    const st = window.subtitleStyles.getState();
    const act = window.subtitleStyles.getActive();
    const $id = (id) => document.getElementById(id);

    const fontSel = $id("dmSubFont");
    if (fontSel && !fontSel.options.length) {
      fontSel.innerHTML = `<option value="">Style Default</option>`;
      for (const f of window.subtitleStyles.FONTS) {
        const o = document.createElement("option");
        o.value = f.value;
        o.textContent = f.label;
        fontSel.appendChild(o);
      }
    }
    if (fontSel) fontSel.value = st.font || "";
    if ($id("dmSubSizeNum")) $id("dmSubSizeNum").value = String(act.fontSize);
    $id("dmSubBold")?.classList.toggle("active", act.weight >= 700);
    $id("dmSubItalic")?.classList.toggle("active", act.italic);
    panel.querySelectorAll(".dm-align-btn").forEach((b) => b.classList.toggle("active", b.dataset.align === act.align));
    if ($id("dmSubCaseBtn")) $id("dmSubCaseBtn").textContent = st.upper === true ? "AA↑" : st.upper === false ? "aa" : "AA";
    if ($id("dmSubColor")) $id("dmSubColor").value = /^#/.test(act.color) ? act.color : "#ffffff";
    if ($id("dmSubColorTxt")) $id("dmSubColorTxt").textContent = act.color;

    if ($id("dmSubLine")) $id("dmSubLine").value = String(act.lineSpacing);
    if ($id("dmSubLineLbl")) $id("dmSubLineLbl").textContent = act.lineSpacing.toFixed(2);
    if ($id("dmSubPunct")) $id("dmSubPunct").checked = act.showPunct;

    if ($id("dmSubOutOn")) $id("dmSubOutOn").checked = act.outlineOn;
    if ($id("dmSubOutCol")) $id("dmSubOutCol").value = act.outlineColor || "#000000";
    if ($id("dmSubOutW")) $id("dmSubOutW").value = String(act.outlineW);
    if ($id("dmSubOutWLbl")) $id("dmSubOutWLbl").textContent = `${act.outlineW}%`;

    if ($id("dmSubShOn")) $id("dmSubShOn").checked = act.shadowOn;
    if ($id("dmSubShCol")) $id("dmSubShCol").value = act.shadowColor || "#000000";
    if ($id("dmSubShD")) $id("dmSubShD").value = String(act.shadowDist);
    if ($id("dmSubShDLbl")) $id("dmSubShDLbl").textContent = `${act.shadowDist}%`;
    if ($id("dmSubShB")) $id("dmSubShB").value = String(act.shadowBlur);
    if ($id("dmSubShBLbl")) $id("dmSubShBLbl").textContent = `${act.shadowBlur}%`;
    if ($id("dmSubShA")) $id("dmSubShA").value = String(act.shadowAngle);
    if ($id("dmSubShALbl")) $id("dmSubShALbl").textContent = `${act.shadowAngle}°`;

    if ($id("dmSubMaxLines")) $id("dmSubMaxLines").value = String(act.maxLines);
    if ($id("dmSubWords")) $id("dmSubWords").value = String(act.maxWords);
    if ($id("dmSubRandRot")) $id("dmSubRandRot").checked = act.randomRotate;
    if ($id("dmSubPosX")) $id("dmSubPosX").value = String(act.posX);
    if ($id("dmSubPosXLbl")) $id("dmSubPosXLbl").textContent = `${act.posX}%`;
    if ($id("dmSubPosY")) $id("dmSubPosY").value = String(act.posY);
    if ($id("dmSubPosYLbl")) $id("dmSubPosYLbl").textContent = `${act.posY}%`;

    if ($id("dmSubBgOn")) $id("dmSubBgOn").checked = act.bgOn;
    if ($id("dmSubBgCol")) $id("dmSubBgCol").value = /^#/.test(act.bgColor) ? act.bgColor : "#0a0a0a";
    if ($id("dmSubBgStyle")) $id("dmSubBgStyle").value = st.bgStyle || "auto";
    if ($id("dmSubBgR")) $id("dmSubBgR").value = String(act.bgRadius);
    if ($id("dmSubBgRLbl")) $id("dmSubBgRLbl").textContent = String(act.bgRadius);
    if ($id("dmSubBgOp")) $id("dmSubBgOp").value = String(act.bgOpacity);
    if ($id("dmSubBgOpLbl")) $id("dmSubBgOpLbl").textContent = `${Math.round(act.bgOpacity * 100)}%`;
    if ($id("dmSubBgPX")) $id("dmSubBgPX").value = String(act.bgPadX);
    if ($id("dmSubBgPXLbl")) $id("dmSubBgPXLbl").textContent = String(act.bgPadX);
    if ($id("dmSubBgPY")) $id("dmSubBgPY").value = String(act.bgPadY);
    if ($id("dmSubBgPYLbl")) $id("dmSubBgPYLbl").textContent = String(act.bgPadY);

    panel.querySelectorAll("[data-sanim]").forEach((b) => b.classList.toggle("active", b.dataset.sanim === act.subAnim));
    panel.querySelectorAll("[data-wanim]").forEach((b) => b.classList.toggle("active", b.dataset.wanim === act.wordAnim));
    panel.querySelectorAll("#dmSubSwatches button").forEach((b) => b.classList.toggle("active", b.dataset.c.toLowerCase() === act.markColor.toLowerCase()));
  }

  function initCaptionsUI() {
    if (!window.subtitleStyles) return;
    renderSubGrid();
    syncCaptionControls();
    if (captionsInitDone) return;
    captionsInitDone = true;
    const $id = (id) => document.getElementById(id);
    const upd = (p) => { window.subtitleStyles.update(p); syncCaptionControls(); };

    panel.querySelectorAll(".dm-cap-rail button").forEach((rb) => {
      rb.onclick = () => {
        const view = rb.dataset.crail;
        panel.querySelectorAll(".dm-cap-rail button").forEach((x) => x.classList.toggle("active", x === rb));
        panel.querySelectorAll(".dm-cap-view").forEach((v) => { v.hidden = v.dataset.cview !== view; });
      };
    });
    panel.querySelectorAll("#dmSubCats button").forEach((cb) => {
      cb.onclick = () => {
        activeSubCat = cb.dataset.cat;
        panel.querySelectorAll("#dmSubCats button").forEach((x) => x.classList.toggle("active", x === cb));
        renderSubGrid();
      };
    });
    $id("dmSubSaveStyle")?.addEventListener("click", () => {
      window.subtitleStyles.saveCustomPreset();
      activeSubCat = "custom";
      panel.querySelectorAll("#dmSubCats button").forEach((x) => x.classList.toggle("active", x.dataset.cat === "custom"));
      renderSubGrid();
    });

    // Font controls
    $id("dmSubFont")?.addEventListener("change", (e) => upd({ font: e.target.value }));
    $id("dmSubSizeNum")?.addEventListener("input", (e) => upd({ fontSize: Number(e.target.value) || 53 }));
    $id("dmSubBold")?.addEventListener("click", () => upd({ bold: !(window.subtitleStyles.getActive().weight >= 700) }));
    $id("dmSubItalic")?.addEventListener("click", () => upd({ italic: !window.subtitleStyles.getActive().italic }));
    panel.querySelectorAll(".dm-align-btn").forEach((b) => { b.onclick = () => upd({ align: b.dataset.align }); });
    $id("dmSubCaseBtn")?.addEventListener("click", () => {
      const cur = window.subtitleStyles.getState().upper;
      upd({ upper: cur === null ? true : cur === true ? false : null });
    });
    $id("dmSubColor")?.addEventListener("input", (e) => upd({ textColor: e.target.value }));
    panel.querySelectorAll("#dmSubSwatches button").forEach((b) => { b.onclick = () => upd({ markColor: b.dataset.c }); });
    $id("dmSubLine")?.addEventListener("input", (e) => upd({ lineSpacing: Number(e.target.value) }));
    $id("dmSubPunct")?.addEventListener("change", (e) => upd({ showPunct: e.target.checked }));

    // Outline & Shadow
    $id("dmSubOutOn")?.addEventListener("change", (e) => upd({ outlineOn: e.target.checked }));
    $id("dmSubOutCol")?.addEventListener("input", (e) => upd({ outlineColor: e.target.value, outlineOn: true }));
    $id("dmSubOutW")?.addEventListener("input", (e) => upd({ outlineW: Number(e.target.value), outlineOn: Number(e.target.value) > 0 }));
    $id("dmSubShOn")?.addEventListener("change", (e) => upd({ shadowOn: e.target.checked }));
    $id("dmSubShCol")?.addEventListener("input", (e) => upd({ shadowColor: e.target.value, shadowOn: true }));
    $id("dmSubShD")?.addEventListener("input", (e) => upd({ shadowDist: Number(e.target.value), shadowOn: true }));
    $id("dmSubShB")?.addEventListener("input", (e) => upd({ shadowBlur: Number(e.target.value), shadowOn: true }));
    $id("dmSubShA")?.addEventListener("input", (e) => upd({ shadowAngle: Number(e.target.value), shadowOn: true }));

    // Layout
    $id("dmSubMaxLines")?.addEventListener("change", (e) => upd({ maxLines: Number(e.target.value) }));
    $id("dmSubWords")?.addEventListener("change", (e) => upd({ maxWords: Number(e.target.value) }));
    $id("dmSubRandRot")?.addEventListener("change", (e) => upd({ randomRotate: e.target.checked }));
    $id("dmSubPosX")?.addEventListener("input", (e) => upd({ posX: Number(e.target.value) }));
    $id("dmSubPosY")?.addEventListener("input", (e) => upd({ posY: Number(e.target.value) }));
    panel.querySelectorAll("[data-cview='layout'] [data-posy]").forEach((b) => { b.onclick = () => upd({ posY: Number(b.dataset.posy) }); });

    // Background
    $id("dmSubBgOn")?.addEventListener("change", (e) => upd({ bgOn: e.target.checked }));
    $id("dmSubBgCol")?.addEventListener("input", (e) => upd({ bgColor: e.target.value, bgOn: true }));
    $id("dmSubBgStyle")?.addEventListener("change", (e) => upd({ bgStyle: e.target.value, bgOn: e.target.value !== "none" }));
    $id("dmSubBgR")?.addEventListener("input", (e) => upd({ bgRadius: Number(e.target.value) }));
    $id("dmSubBgOp")?.addEventListener("input", (e) => upd({ bgOpacity: Number(e.target.value) }));
    $id("dmSubBgPX")?.addEventListener("input", (e) => upd({ bgPadX: Number(e.target.value) }));
    $id("dmSubBgPY")?.addEventListener("input", (e) => upd({ bgPadY: Number(e.target.value) }));

    $id("dmSubReset")?.addEventListener("click", () => {
      window.subtitleStyles.reset();
      renderSubGrid();
      syncCaptionControls();
      window.studioToast?.("Subtitle style reset");
    });
  }

  const btn = document.getElementById("directorBtn");
  const el = {
    mode: document.getElementById("dmMode"),
    scene: document.getElementById("dmSceneVal"),
    shot: document.getElementById("dmShotVal"),
    fov: document.getElementById("dmFovVal"),
    msl: document.getElementById("dmMslVal"),
    camXYZ: document.getElementById("dmCamXYZ"),
    gpsPlace: document.getElementById("dmGpsPlace"),
    sb: document.getElementById("dmStoryboard"),
    maps: document.getElementById("dmMapsLink"),
    autoCam: document.getElementById("dmAutoCam"),
    freeCam: document.getElementById("dmFreeCam"),
    saveShot: document.getElementById("dmSaveShot"),
    resetCam: document.getElementById("dmResetCam"),
    copyShot: document.getElementById("dmCopyShot"),
    copyGps: document.getElementById("dmCopyGps"),
    close: document.getElementById("dmClose"),
  };

  let enabled = false;
  let rafId = 0;
  let lastSnapshot = null;
  let activeSceneId = -1;
  let sbButtons = [];
  let cinePopulated = false;

  const dmCineStyle = document.getElementById("dmCineStyle");
  const dmCineAll = document.getElementById("dmCineAll");
  const dmCineClr = document.getElementById("dmCineClr");
  const dmDropTarget = document.getElementById("dmDropTarget");
  const dmSetDropped = document.getElementById("dmSetDropped");
  const dmResetPos = document.getElementById("dmResetPos");
  const dmDropState = document.getElementById("dmDropState");
  const dmScenesTab = document.getElementById("dmScenesTab");
  const dmSaveScene = document.getElementById("dmSaveScene");
  const dmNewScene = document.getElementById("dmNewScene");
  const dmRecScene = document.getElementById("dmRecScene");
  const dmVoiceStyle = document.getElementById("dmVoiceStyle");
  const dmGenAudio = document.getElementById("dmGenAudio");
  const dmAudioState = document.getElementById("dmAudioState");
  const dmAudioProgWrap = document.getElementById("dmAudioProgWrap");
  const dmAudioProgFill = document.getElementById("dmAudioProgFill");
  const dmAudioProgTxt = document.getElementById("dmAudioProgTxt");
  const dmExportRes = document.getElementById("dmExportRes");
  const dmExportResLbl = document.getElementById("dmExportResLbl");
  const dmExpScene = document.getElementById("dmExpScene");
  const dmExpAll = document.getElementById("dmExpAll");
  const dmEyeContact = document.getElementById("dmEyeContact");
  const dmEyeLbl = document.getElementById("dmEyeLbl");
  const dmAnimAction = document.getElementById("dmAnimAction");
  const dmGenProps = document.getElementById("dmGenProps");
  const dmRefreshProps = document.getElementById("dmRefreshProps");
  const dmClrProps = document.getElementById("dmClrProps");
  const dmPropsLbl = document.getElementById("dmPropsLbl");
  const dmPropsCount = document.getElementById("dmPropsCount");
  const dmPropsDesc = document.getElementById("dmPropsDesc");
  let audioBusy = false;
  let propsBusy = false;

  const makePropsSig = (text) =>
    `p1::${String(text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}`;

  function syncPropsBox(sc) {
    if (!dmPropsLbl || !dmPropsDesc) return;
    if (!sc) {
      dmPropsDesc.hidden = true;
      if (dmPropsCount) dmPropsCount.textContent = "Reelify Studio";
      return;
    }
    dmPropsLbl.textContent = `✨ Auto Props · S${String(sc.id).padStart(2, "0")} (9:16 Safe)`;
    if (dmPropsCount && !propsBusy) {
      const hasProps = Array.isArray(sc.autoProps) && sc.autoProps.length > 0;
      const sig = makePropsSig(sc.line);
      if (!hasProps) {
        dmPropsCount.textContent = "Ready";
        dmPropsCount.style.color = "#f2c977";
      } else if (sc.propsSig === sig) {
        dmPropsCount.textContent = "Up to date ✓";
        dmPropsCount.style.color = "#9ff7c6";
      } else {
        dmPropsCount.textContent = "Script changed · ↻";
        dmPropsCount.style.color = "#ffb366";
      }
    }
    if (sc.propsSummary) {
      dmPropsDesc.hidden = false;
      dmPropsDesc.textContent = sc.propsSummary;
    } else {
      dmPropsDesc.hidden = true;
      dmPropsDesc.textContent = "";
    }
  }

  async function runSceneProps(forceRefresh = false) {
    if (propsBusy) return;
    const scenes = window.comedyReel?.scenes || [];
    const sc = scenes.find((x) => x.id === activeSceneId) || window.comedyReel?.getActiveScene?.() || scenes[0];
    if (!sc) return;
    const sig = makePropsSig(sc.line);
    const hasProps = Array.isArray(sc.autoProps) && sc.autoProps.length > 0;

    // Smart cache matching Gemini Audio: keep existing props intact if script hasn't changed!
    if (!forceRefresh && hasProps && sc.propsSig === sig) {
      syncPropsBox(sc);
      window.studioToast?.(`S${String(sc.id).padStart(2, "0")} props unchanged — click ↻ to force refresh`, 2200);
      return;
    }

    propsBusy = true;
    if (dmGenProps) {
      dmGenProps.disabled = true;
      dmGenProps.textContent = "Analyzing script…";
    }
    if (dmRefreshProps) dmRefreshProps.disabled = true;
    if (dmPropsCount) {
      dmPropsCount.textContent = "Analyzing…";
      dmPropsCount.style.color = "#f2c977";
    }
    try {
      const resp = await fetch("/api/scene-props", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneId: sc.id,
          script: String(sc.line || "").replace(/<[^>]+>/g, " ").trim(),
          location: sc.name,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || `HTTP ${resp.status}`);
      window.comedyReel?.setSceneProps?.(sc.id, data.props, data.reaction, data.summary, sig, data.propCues);
      if (forceRefresh) {
        window.comedyReel?.clearLibraryProps?.(sc.id);
      }
      if (Array.isArray(data.libraryProps) && data.libraryProps.length) {
        for (const lid of data.libraryProps) {
          window.comedyReel?.addLibraryProp?.(sc.id, lid);
        }
        window.propBrowser?.refresh?.();
      }
      window.studioToast?.(
        `${forceRefresh ? "Refreshed" : "Added"} ${data.props.length + (data.libraryProps?.length || 0)} props on S${String(sc.id).padStart(2, "0")} ✓`,
        2400,
      );
    } catch (err) {
      dmPropsDesc.hidden = false;
      dmPropsDesc.textContent = `Error: ${err?.message || err}`;
      if (dmPropsCount) {
        dmPropsCount.textContent = "Error";
        dmPropsCount.style.color = "#ff8078";
      }
    } finally {
      propsBusy = false;
      if (dmGenProps) {
        dmGenProps.disabled = false;
        dmGenProps.textContent = "✨ Analyze & Add Props";
      }
      if (dmRefreshProps) dmRefreshProps.disabled = false;
      syncPropsBox(sc);
    }
  }

  if (dmGenProps) dmGenProps.onclick = () => runSceneProps(false);
  if (dmRefreshProps) dmRefreshProps.onclick = () => runSceneProps(true);
  window.addEventListener("input", (e) => {
    if (!e.target?.closest?.("#scriptPanel")) return;
    const scenes = window.comedyReel?.scenes || [];
    const sc = scenes.find((x) => x.id === activeSceneId) || window.comedyReel?.getActiveScene?.();
    if (sc) syncPropsBox(sc);
  });
  if (dmClrProps) {
    dmClrProps.onclick = () => {
      const scenes = window.comedyReel?.scenes || [];
      const sc = scenes.find((x) => x.id === activeSceneId) || window.comedyReel?.getActiveScene?.();
      if (!sc) return;
      window.comedyReel?.clearSceneProps?.(sc.id);
      syncPropsBox(sc);
    };
  }
  const dmOpenPropLib = document.getElementById("dmOpenPropLib");
  if (dmOpenPropLib) {
    dmOpenPropLib.onclick = () => window.propBrowser?.toggle?.();
  }

  if (dmAnimAction) {
    dmAnimAction.onchange = () => {
      window.comedyReel?.setAnimAction?.(activeSceneId > 0 ? activeSceneId : undefined, dmAnimAction.value);
    };
  }

  if (dmEyeContact) {
    dmEyeContact.onchange = () => {
      window.comedyReel?.setEyeContact?.(activeSceneId > 0 ? activeSceneId : undefined, dmEyeContact.checked);
    };
  }

  const RES_SIZE_TEXT = { "720p": "720×1280", "1080p": "1080×1920", "2k": "1440×2560", "4k": "2160×3840" };
  if (dmExportRes) {
    const initRes = window.comedyReel?.getExportRes?.() || localStorage.getItem("reelifyExportRes") || "1080p";
    dmExportRes.value = RES_SIZE_TEXT[initRes] ? initRes : "1080p";
    if (dmExportResLbl) dmExportResLbl.textContent = RES_SIZE_TEXT[dmExportRes.value];
    dmExportRes.onchange = () => {
      const k = dmExportRes.value;
      window.comedyReel?.setExportRes?.(k);
      if (dmExportResLbl) dmExportResLbl.textContent = RES_SIZE_TEXT[k] || "1080×1920";
    };
  }
  if (dmExpScene) dmExpScene.onclick = () => window.comedyReel?.recordScene?.(activeSceneId > 0 ? activeSceneId : undefined);
  if (dmExpAll) dmExpAll.onclick = () => window.comedyReel?.recordAll?.();
  let dropTargetPopulated = false;

  if (dmGenAudio) {
    const makeAudioSig = (style, text) =>
      `v2::${style}::${String(text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}`;

    const syncAudioStatusHint = () => {
      if (audioBusy || !dmAudioState) return;
      const scenes = window.comedyReel?.scenes || [];
      if (!scenes.length) {
        dmAudioState.textContent = "No scenes";
        return;
      }
      const style = dmVoiceStyle?.value || "Creator Voice";
      let missing = 0;
      let styleMismatch = 0;
      let textChanged = 0;
      for (const sc of scenes) {
        const sig = makeAudioSig(style, sc.line);
        if (!sc.audioUrl || !sc.audioSig) missing++;
        else if (sc.audioSig !== sig) {
          const prevStyle = sc.audioSig.startsWith("v2::") ? sc.audioSig.split("::")[1] : "";
          if (prevStyle && prevStyle !== style) styleMismatch++;
          else textChanged++;
        }
      }
      if (missing === 0 && styleMismatch === 0 && textChanged === 0) {
        dmAudioState.textContent = "Up to date ✓";
      } else if (styleMismatch > 0 && styleMismatch >= textChanged) {
        dmAudioState.textContent = `Style → ${styleMismatch} to regen`;
      } else {
        dmAudioState.textContent = `${missing + textChanged} to gen`;
      }
    };
    if (dmVoiceStyle) dmVoiceStyle.onchange = syncAudioStatusHint;
    window.addEventListener("input", (e) => {
      if (e.target?.closest?.("#scriptPanel")) syncAudioStatusHint();
    });
    setTimeout(syncAudioStatusHint, 300);

    dmGenAudio.onclick = async () => {
      if (audioBusy) return;
      const scenes = window.comedyReel?.scenes || [];
      if (!scenes.length) {
        window.studioToast?.("Add at least 1 scene first");
        return;
      }
      const style = dmVoiceStyle?.value || "Creator Voice";
      const styleLabel = dmVoiceStyle?.options?.[dmVoiceStyle.selectedIndex]?.text || style;

      // Only regenerate scenes that are new, missing audio, or whose script/style changed!
      const stale = [];
      let keptCount = 0;
      for (const sc of scenes) {
        const sig = makeAudioSig(style, sc.line);
        if (sc.audioUrl && sc.audioSig === sig) keptCount++;
        else stale.push({ sc, sig });
      }

      if (!stale.length) {
        dmAudioProgWrap.hidden = false;
        dmAudioProgFill.style.width = "100%";
        dmAudioState.textContent = "Up to date ✓";
        dmAudioProgTxt.textContent = `✓ All ${scenes.length} ${styleLabel} clips already up to date (0 API calls)`;
        window.studioToast?.(`All ${scenes.length} scenes unchanged — no audio regenerated!`, 2400);
        return;
      }

      audioBusy = true;
      dmGenAudio.disabled = true;
      dmGenAudio.textContent = "Generating…";
      dmAudioProgWrap.hidden = false;
      dmAudioProgFill.style.width = "4%";
      dmAudioState.textContent = `0 / ${stale.length}`;
      let genCount = 0;
      let failMsg = "";

      for (let i = 0; i < stale.length; i++) {
        const { sc, sig } = stale[i];
        const plain = String(sc.line || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        const label = `S${String(sc.id).padStart(2, "0")}`;
        dmAudioProgTxt.textContent = `Generating ${label} (${i + 1}/${stale.length} changed · ${keptCount} kept)…`;
        dmAudioState.textContent = `${i}/${stale.length}`;
        dmAudioProgFill.style.width = `${Math.max(5, Math.round((i / stale.length) * 100))}%`;

        try {
          const resp = await fetch("/api/reel-tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sceneId: sc.id,
              text: plain,
              style,
              voice: "Puck",
            }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            throw new Error(data.error || `HTTP ${resp.status}`);
          }
          window.comedyReel?.setSceneAudio?.(sc.id, data.duration, data.url, sig);
          genCount++;
        } catch (err) {
          failMsg = `${label}: ${err?.message || err}`;
          dmAudioProgTxt.textContent = `Error on ${failMsg}`;
          break;
        }
        const pct = Math.round(((i + 1) / stale.length) * 100);
        dmAudioProgFill.style.width = `${pct}%`;
        dmAudioState.textContent = `${genCount}/${stale.length}`;
        // Gentle spacing between live API calls to stay comfortably under Gemini RPM limits.
        if (i < stale.length - 1) {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      audioBusy = false;
      dmGenAudio.disabled = false;
      dmGenAudio.textContent = "🎙 Generate Audio";
      if (failMsg) {
        dmAudioState.textContent = "Error";
        window.studioToast?.(`Audio error: ${failMsg}`, 3500);
      } else {
        dmAudioProgFill.style.width = "100%";
        dmAudioState.textContent = "Done ✓";
        const msg = keptCount > 0
          ? `✓ Updated ${genCount} · Kept ${keptCount} unchanged (${styleLabel})`
          : `✓ Generated ${genCount}/${scenes.length} ${styleLabel} clips · Auto-timed!`;
        dmAudioProgTxt.textContent = msg;
        window.studioToast?.(msg, 2600);
      }
    };
  }

  if (dmSaveScene) {
    dmSaveScene.onclick = () => {
      window.comedyReel?.saveScene?.(activeSceneId > 0 ? activeSceneId : undefined);
    };
  }
  if (dmNewScene) {
    dmNewScene.onclick = () => {
      window.comedyReel?.addScene?.();
    };
  }
  if (dmRecScene) {
    dmRecScene.onclick = () => {
      window.comedyReel?.recordScene?.(activeSceneId > 0 ? activeSceneId : undefined);
    };
  }

  function populateDropTargets(force = false) {
    if ((dropTargetPopulated && !force) || !dmDropTarget || !Array.isArray(window.comedyReel?.scenes)) return;
    dropTargetPopulated = true;
    const prevVal = dmDropTarget.value;
    dmDropTarget.innerHTML = "";
    for (const sc of window.comedyReel.scenes) {
      const opt = document.createElement("option");
      opt.value = String(sc.id);
      opt.textContent = `S${String(sc.id).padStart(2, "0")} · ${sc.name.slice(0, 14)}`;
      dmDropTarget.appendChild(opt);
    }
    if (prevVal && [...dmDropTarget.options].some((o) => o.value === prevVal)) {
      dmDropTarget.value = prevVal;
    }
  }

  if (dmSetDropped) {
    dmSetDropped.onclick = () => {
      const pose = window.game?.getPlayerPose?.() || (typeof game !== "undefined" && game.getPlayerPose?.());
      if (!pose) {
        const prev = dmSetDropped.textContent;
        dmSetDropped.textContent = "Drop First!";
        setTimeout(() => (dmSetDropped.textContent = prev), 1300);
        return;
      }
      const targetId = Number(dmDropTarget?.value || activeSceneId || 1);
      const dir = new THREE.Vector3();
      cam.getWorldDirection(dir);
      const look = cam.position.clone().addScaledVector(dir, 10);
      const camSnap = {
        pos: [cam.position.x, cam.position.y, cam.position.z],
        look: [look.x, look.y, look.z],
        fov: cam.fov,
      };
      const styleId = dmCineStyle?.value || "";
      window.comedyReel?.assignDroppedToScene?.(targetId, pose, styleId, camSnap);
      // Exit Walk mode & open Reel straight at the newly directed scene!
      if (typeof game !== "undefined" && game.on) {
        document.getElementById("play")?.click();
      }
      const sc = window.comedyReel?.scenes?.find((x) => x.id === targetId);
      if (sc) {
        if (!document.body.classList.contains("reel-active")) {
          window.comedyReel.play();
        }
        window.comedyReel.seek(sc.start + 0.05);
      }
      const prev = dmSetDropped.textContent;
      dmSetDropped.textContent = `Set → S${String(targetId).padStart(2, "0")}!`;
      setTimeout(() => (dmSetDropped.textContent = prev), 1400);
    };
  }
  if (dmResetPos) {
    dmResetPos.onclick = () => {
      const targetId = Number(dmDropTarget?.value || activeSceneId || 1);
      window.comedyReel?.resetScenePos?.(targetId);
      const prev = dmResetPos.textContent;
      dmResetPos.textContent = "OK";
      setTimeout(() => (dmResetPos.textContent = prev), 900);
    };
  }

  function populateCineStyles() {
    if (cinePopulated || !dmCineStyle || !Array.isArray(window.CINE_STYLES)) return;
    cinePopulated = true;
    const lbl = document.getElementById("dmCineTitle");
    if (lbl) lbl.textContent = `Cinematography (${window.CINE_STYLES.length} Shots)`;
    const groups = new Map();
    for (const st of window.CINE_STYLES) {
      if (!groups.has(st.group)) groups.set(st.group, []);
      groups.get(st.group).push(st);
    }
    for (const [grpName, items] of groups.entries()) {
      const og = document.createElement("optgroup");
      og.label = grpName;
      for (const st of items) {
        const opt = document.createElement("option");
        opt.value = st.id;
        opt.textContent = `${st.name} (${st.lens})`;
        og.appendChild(opt);
      }
      dmCineStyle.appendChild(og);
    }
  }

  if (dmCineStyle) {
    dmCineStyle.onchange = () => {
      const val = dmCineStyle.value;
      if (!document.body.classList.contains("reel-active")) {
        window.comedyReel?.play?.();
      }
      window.comedyReel?.setSceneStyle?.(val, activeSceneId > 0 ? activeSceneId : undefined);
      syncCamButtons(false);
    };
  }
  if (dmCineAll) {
    dmCineAll.onclick = () => {
      window.comedyReel?.applyStyleToAll?.(dmCineStyle?.value || "");
      syncCamButtons(false);
      const prev = dmCineAll.textContent;
      dmCineAll.textContent = "OK";
      setTimeout(() => (dmCineAll.textContent = prev), 900);
    };
  }
  if (dmCineClr) {
    dmCineClr.onclick = () => {
      if (dmCineStyle) dmCineStyle.value = "";
      window.comedyReel?.setSceneStyle?.("", activeSceneId > 0 ? activeSceneId : undefined);
      syncCamButtons(false);
    };
  }

  function buildStoryboard() {
    if (!window.comedyReel || !Array.isArray(window.comedyReel.scenes)) return;
    if (dmScenesTab) dmScenesTab.textContent = `Scenes (${window.comedyReel.scenes.length})`;
    el.sb.innerHTML = "";
    sbButtons = window.comedyReel.scenes.map((sc) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dm-sb-item" + (sc.id === activeSceneId ? " active" : "");
      const plain = sc.line.replace(/<\/?mark>/g, "");
      const badge = (sc.eyeContact ? "👁 " : "") + (sc.customCam ? "★ Custom" : sc.cineStyle ? "Cine" : sc.move);
      b.innerHTML = `
        <div class="dm-sb-top">
          <span>S${String(sc.id).padStart(2, "0")} · ${sc.start.toFixed(1)}–${sc.end.toFixed(1)}s</span>
          <span>${badge}</span>
        </div>
        <div class="dm-sb-title">${sc.name}</div>
        <div class="dm-sb-shot">${plain}</div>
      `;
      b.onclick = () => {
        if (!document.body.classList.contains("reel-active")) {
          window.comedyReel.play();
        }
        window.comedyReel.seek(sc.start + 0.05);
      };
      el.sb.appendChild(b);
      return { id: sc.id, el: b };
    });
  }

  function refreshScenes() {
    populateDropTargets(true);
    buildStoryboard();
    if (dmDropTarget && activeSceneId > 0 && [...dmDropTarget.options].some((o) => o.value === String(activeSceneId))) {
      dmDropTarget.value = String(activeSceneId);
    }
    activeSceneId = -1; // Force next frame to re-highlight & resync active scene ID cleanly
  }

  function syncCamButtons(free) {
    el.autoCam.classList.toggle("active", !free);
    el.freeCam.classList.toggle("active", free);
  }

  el.autoCam.onclick = () => {
    window.comedyReel?.setFreeCam?.(false);
    syncCamButtons(false);
    window.studioToast?.("Auto Cam enabled");
  };
  el.freeCam.onclick = () => {
    window.comedyReel?.setFreeCam?.(true);
    syncCamButtons(true);
    window.studioToast?.("Free Orbit: Drag · Scroll · WASD");
  };
  el.saveShot.onclick = () => {
    const ok = window.comedyReel?.saveCurrentShot?.();
    window.studioToast?.(ok ? "Custom camera saved for scene" : "Enter Reel mode first");
    const prev = el.saveShot.textContent;
    el.saveShot.textContent = ok ? "Saved!" : "—";
    setTimeout(() => (el.saveShot.textContent = prev), 1200);
  };
  el.resetCam.onclick = () => {
    const scenes = window.comedyReel?.scenes;
    if (scenes) {
      const sc = scenes.find((x) => x.id === activeSceneId);
      if (sc) {
        delete sc.customCam;
        delete sc.cineStyle;
      }
    }
    if (dmCineStyle) dmCineStyle.value = "";
    window.comedyReel?.setSceneStyle?.("", activeSceneId > 0 ? activeSceneId : undefined);
    window.comedyReel?.setFreeCam?.(false);
    syncCamButtons(false);
  };

  function update() {
    if (!enabled) return;
    if (!cinePopulated) populateCineStyles();
    if (!dropTargetPopulated) populateDropTargets();
    if (dmDropState) {
      const p = typeof game !== "undefined" && game.on && game.getPlayerPose?.();
      dmDropState.textContent = p
        ? `${p.x.toFixed(0)}, ${p.z.toFixed(0)} ${p.sitting ? "(Sit)" : "Ready"}`
        : "Drop First";
    }
    if (!sbButtons.length && window.comedyReel?.scenes) buildStoryboard();
    if (dmScrub && window.comedyReel?.duration) {
      dmScrub.max = String(window.comedyReel.duration);
    }

    const isReel = document.body.classList.contains("reel-active");
    const isFree =
      typeof window.comedyReel?.isFreeCam === "function" && window.comedyReel.isFreeCam();
    el.mode.textContent = isReel
      ? isFree
        ? "DIRECTOR · FREE ORBIT"
        : "DIRECTOR · AUTO CAM"
      : "DIRECTOR · MAP";
    syncCamButtons(isFree);

    const cp = cam.position;
    const gH = typeof H === "function" ? H(cp.x, cp.z) : 0;
    const msl = window.worldElevation ? window.worldElevation.toMSL(gH) : 904 + gH;
    const lat = toLat(cp.z);
    const lon = toLon(cp.x);

    el.camXYZ.textContent = `${fmt(cp.x)}, ${fmt(cp.y)}, ${fmt(cp.z)}`;
    el.fov.textContent = `${Math.round(cam.fov)}° FOV`;
    el.msl.textContent = `${fmt(msl)} m MSL`;
    el.maps.href = `https://www.google.com/maps/@?api=1&map_action=map&center=${lat.toFixed(6)},${lon.toFixed(6)}&zoom=18&basemap=satellite`;

    const timeText = document.getElementById("reelTime")?.textContent || "0.0 / 50s";
    const curSec = parseFloat(timeText) || 0;
    if (dmScrub && document.activeElement !== dmScrub) {
      dmScrub.value = curSec;
      dmScrubLbl.textContent = curSec.toFixed(1) + "s";
    }
    if (dmFovSlide && document.activeElement !== dmFovSlide) {
      dmFovSlide.value = Math.round(cam.fov);
      dmFovLbl.textContent = Math.round(cam.fov) + "°";
    }
    syncMinDistUI(window.comedyReel?.scenes?.find((x) => x.id === activeSceneId) || window.comedyReel?.getActiveScene?.());
    const scenesList = window.comedyReel?.scenes || [];
    const sc =
      scenesList.find((x) => curSec >= x.start && curSec < x.end) ||
      (scenesList.length && curSec >= scenesList[scenesList.length - 1].start
        ? scenesList[scenesList.length - 1]
        : scenesList[0]);
    if (sc) {
      el.scene.textContent = `S${String(sc.id).padStart(2, "0")} · ${curSec.toFixed(1)}s`;
      const activePreset = sc.cineStyle && window.getCineStyle ? window.getCineStyle(sc.cineStyle) : null;
      el.shot.textContent = sc.customCam
        ? "Custom Saved"
        : activePreset
          ? activePreset.name.replace(/^\d+\.\s*/, "")
          : sc.move;
      el.gpsPlace.textContent = `${lat.toFixed(5)}, ${lon.toFixed(5)} · ${sc.name}`;
      if (sc.id !== activeSceneId) {
        activeSceneId = sc.id;
        sbButtons.forEach((s) => s.el.classList.toggle("active", s.id === sc.id));
        if (dmCineStyle && document.activeElement !== dmCineStyle) {
          dmCineStyle.value = sc.cineStyle || "";
        }
        if (dmDropTarget && document.activeElement !== dmDropTarget) {
          dmDropTarget.value = String(sc.id);
        }
        if (dmEyeContact) {
          dmEyeContact.checked = Boolean(sc.eyeContact);
          if (dmEyeLbl) dmEyeLbl.textContent = `👁 Eye Contact (S${String(sc.id).padStart(2, "0")})`;
        }
        if (dmAnimAction && document.activeElement !== dmAnimAction) {
          dmAnimAction.value = sc.animAction || "";
        }
        syncPropsBox(sc);
      }
    } else {
      el.gpsPlace.textContent = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    }

    lastSnapshot = {
      mode: isReel ? (isFree ? "free" : "auto") : "map",
      scene: sc ? sc.id : null,
      camera: { x: +cp.x.toFixed(2), y: +cp.y.toFixed(2), z: +cp.z.toFixed(2), fov: cam.fov, msl: +msl.toFixed(1) },
      gps: { lat: +lat.toFixed(6), lon: +lon.toFixed(6) },
    };

    rafId = requestAnimationFrame(update);
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    panel.hidden = !enabled;
    if (btn) {
      btn.classList.toggle("on", enabled);
      btn.setAttribute("aria-pressed", String(enabled));
    }
    if (enabled) {
      localStorage.directorMonitor = "1";
      cancelAnimationFrame(rafId);
      update();
    } else {
      localStorage.directorMonitor = "0";
      cancelAnimationFrame(rafId);
    }
  }

  const dmScrub = document.getElementById("dmScrub");
  const dmScrubLbl = document.getElementById("dmScrubLbl");
  const dmFovSlide = document.getElementById("dmFovSlide");
  const dmFovLbl = document.getElementById("dmFovLbl");
  const dmMinDistSlide = document.getElementById("dmMinDistSlide");
  const dmMinDistLbl = document.getElementById("dmMinDistLbl");
  const dmMinDistTitle = document.getElementById("dmMinDistTitle");
  const dmMinDistAll = document.getElementById("dmMinDistAll");

  function syncMinDistUI(sc) {
    if (!dmMinDistSlide || !dmMinDistLbl) return;
    const v = Number.isFinite(sc?.minCamDist) ? Number(sc.minCamDist) : 0;
    if (document.activeElement !== dmMinDistSlide) dmMinDistSlide.value = v;
    dmMinDistLbl.textContent = v <= 0.05 ? "Off" : `${v.toFixed(1)}m`;
    if (dmMinDistTitle && sc) {
      dmMinDistTitle.textContent = `Min Cam Distance (S${String(sc.id).padStart(2, "0")})`;
    }
  }
  if (dmMinDistSlide) {
    dmMinDistSlide.oninput = () => {
      const v = Number(dmMinDistSlide.value);
      dmMinDistLbl.textContent = v <= 0.05 ? "Off" : `${v.toFixed(1)}m`;
      const scenes = window.comedyReel?.scenes || [];
      const sc = scenes.find((x) => x.id === activeSceneId) || window.comedyReel?.getActiveScene?.() || scenes[0];
      if (!sc) return;
      window.comedyReel?.setMinCamDist?.(sc.id, v);
    };
  }
  if (dmMinDistAll) {
    dmMinDistAll.onclick = () => {
      const v = Number(dmMinDistSlide?.value || 0);
      window.comedyReel?.applyMinCamDistAll?.(v);
    };
  }

  if (dmScrub) {
    dmScrub.oninput = () => {
      const t = Number(dmScrub.value);
      dmScrubLbl.textContent = t.toFixed(1) + "s";
      if (!document.body.classList.contains("reel-active")) {
        window.comedyReel?.play?.();
      }
      window.comedyReel?.seek?.(t);
    };
  }
  if (dmFovSlide) {
    dmFovSlide.oninput = () => {
      const f = Number(dmFovSlide.value);
      dmFovLbl.textContent = f + "°";
      cam.fov = f;
      cam.updateProjectionMatrix();
      if (typeof dirty !== "undefined") dirty = true;
    };
  }
  panel.querySelectorAll("#dmAngles button").forEach((ab) => {
    ab.onclick = () => {
      const scenes = window.comedyReel?.scenes;
      const sc = scenes?.find((x) => x.id === activeSceneId) || scenes?.[0];
      if (!sc) return;
      const d = Number(ab.dataset.d);
      const h = Number(ab.dataset.h);
      const by = typeof H === "function" ? H(sc.pos[0], sc.pos[1]) : 0;
      const fx = Math.sin(sc.face);
      const fz = Math.cos(sc.face);
      window.comedyReel?.setFreeCam?.(true);
      syncCamButtons(true);
      cam.position.set(sc.pos[0] + fx * d, by + h, sc.pos[1] + fz * d);
      cam.lookAt(sc.pos[0], by + 1.35, sc.pos[1]);
      cam.updateProjectionMatrix();
      if (typeof dirty !== "undefined") dirty = true;
    };
  });

  // Hide the bottom right button overflow when narrow by ensuring ? button stays crisp.
  el.copyShot.onclick = async () => {
    if (!lastSnapshot) return;
    await navigator.clipboard.writeText(JSON.stringify(lastSnapshot, null, 2)).catch(() => {});
    window.studioToast?.("Shot JSON copied to clipboard");
    const p = el.copyShot.textContent;
    el.copyShot.textContent = "Copied!";
    setTimeout(() => (el.copyShot.textContent = p), 1200);
  };
  el.copyGps.onclick = async () => {
    if (!lastSnapshot) return;
    await navigator.clipboard.writeText(`${lastSnapshot.gps.lat}, ${lastSnapshot.gps.lon}`).catch(() => {});
    window.studioToast?.("GPS coordinates copied");
    const p = el.copyGps.textContent;
    el.copyGps.textContent = "Copied!";
    setTimeout(() => (el.copyGps.textContent = p), 1200);
  };

  if (el.close) el.close.onclick = () => setEnabled(false);
  if (btn) btn.onclick = () => setEnabled(!enabled);

  addEventListener("keydown", (e) => {
    if (e.key === "F2") {
      e.preventDefault();
      setEnabled(!enabled);
    }
  });

  window.directorMonitor = {
    toggle: () => setEnabled(!enabled),
    show: () => setEnabled(true),
    hide: () => setEnabled(false),
    refreshScenes,
    snapshot: () => lastSnapshot,
  };

  addEventListener("load", () => {
    buildStoryboard();
    if (localStorage.directorMonitor === "1") setEnabled(true);
  });
})();
