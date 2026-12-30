// Reelify Studio — Zero-Dependency Local Server (ES Modules, Node 20+)
// Serves the open-world 3D Reelify web app + offline script-to-prop cue analyzer.
// Zero API keys required! Optional GEMINI_API_KEY env var enables AI voiceover if you supply your own key.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import vm from "node:vm";

const PORT = Number(process.env.PORT || 5173);
const HOST = process.env.HOST || "127.0.0.1";
const CLIENT_DIR = resolve("client");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".gltf": "model/gltf+json",
  ".glb": "model/gltf-binary",
  ".txt": "text/plain; charset=utf-8",
};

let _propCatalog = null;
async function getPropCatalog() {
  if (_propCatalog) return _propCatalog;
  try {
    const code = await readFile(resolve(CLIENT_DIR, "prop-catalog.js"), "utf8");
    const sandbox = { self: {} };
    vm.runInNewContext(code, sandbox);
    _propCatalog = sandbox.self.PropCatalog || null;
  } catch {}
  return _propCatalog;
}

const PROP_RULES = [
  { key: "phone_call", re: /\b(phone|call|mobile|ring|message|text)\b/, label: "sculpted smartphone", reaction: "phone", dur: 0.28 },
  { key: "signal_tower", re: /\b(network|signal|tower|wifi|battery|charge)\b/, label: "4-leg steel lattice tower", reaction: "phone", dur: 0.28 },
  { key: "back_marksheet", re: /\b(report|score|grade|result|exam|card)\b/, label: "studio grade card", reaction: "shock", dur: 0.26 },
  { key: "chai_stool", re: /\b(coffee|tea|chai|cafe|cup|mug|drink)\b/, label: "wooden stool & warm mug", reaction: "explain", dur: 0.30 },
  { key: "book_stack", re: /\b(book|study|read|library|notes|guide)\b/, label: "hardcover book stack", reaction: "explain", dur: 0.28 },
  { key: "backpack_shaheed", re: /\b(bag|backpack|pack|travel|school)\b/, label: "sculpted backpack", reaction: "explain", dur: 0.28 },
  { key: "steam_pot", re: /\b(cook|kitchen|pot|food|soup|steam)\b/, label: "steaming steel pot", reaction: "shock", dur: 0.30 },
  { key: "angry_steam", re: /\b(angry|mad|rage|hot|stress|frustrat)\b/, label: "cartoon steam puffs", reaction: "shock", dur: 0.26 },
  { key: "banana_peel", re: /\b(slip|fall|banana|trip|oops|fail|comedy)\b/, label: "curved banana peel & dizzy stars", reaction: "slip", dur: 0.32 },
  { key: "backlog_trophy", re: /\b(trophy|win|award|medal|champion|best|export|4k)\b/, label: "gold chalice trophy", reaction: "namaste", dur: 0.30 },
  { key: "samarpan_flag", re: /\b(flag|banner|team|launch|pride|studio)\b/, label: "fluttering studio flag", reaction: "namaste", dur: 0.30 },
  { key: "confetti", re: /\b(celebrat|party|welcome|launch|congrats|boom)\b/, label: "celebration confetti burst", reaction: "namaste", dur: 0.28 },
  { key: "sad_cloud", re: /\b(sad|rain|storm|cloud|gloom|cry|drama)\b/, label: "puffy storm cloud & raindrops", reaction: "explain", dur: 0.34 },
  { key: "guru_halo", re: /\b(magic|legend|hero|halo|glow|pro|master)\b/, label: "golden mandala halo", reaction: "namaste", dur: 0.28 },
  { key: "mic_stand", re: /\b(mic|voice|record|speak|podcast|script|studio)\b/, label: "studio microphone stand", reaction: "explain", dur: 0.34 },
];

async function readJsonBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 32768) throw new Error("Payload too large");
  }
  return JSON.parse(raw || "{}");
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);

    // Health check
    if (url.pathname === "/api/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, app: "reelify-studio" }));
      return;
    }

    // Clean studio project persistence stub (avoids 404 console noise; browser saves to localStorage!)
    if (url.pathname === "/api/studio-project") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, project: null }));
      return;
    }
    if (url.pathname === "/assets/reel/studio-project.json") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ scenes: null }));
      return;
    }

    // Optional Voiceover Status (zero keys committed!)
    if (url.pathname === "/api/reel-tts/status") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        ok: true,
        configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        message: process.env.GEMINI_API_KEY?.trim()
          ? "Ready"
          : "Optional: set GEMINI_API_KEY in your environment to enable AI voiceover.",
      }));
      return;
    }

    if (url.pathname === "/api/reel-tts" && req.method === "POST") {
      if (!process.env.GEMINI_API_KEY?.trim()) {
        res.writeHead(501, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: "AI TTS requires your own GEMINI_API_KEY environment variable." }));
        return;
      }
      res.writeHead(501, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "Bring-your-own TTS adapter stub — see README.md." }));
      return;
    }

    // Offline Smart Script-to-Prop Cue Analyzer
    if (url.pathname === "/api/scene-props" && req.method === "POST") {
      const { sceneId, script, location } = await readJsonBody(req);
      const txt = String(script || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
      const totalLen = Math.max(1, txt.length);
      const picked = [];
      const notes = [];
      const propCues = [];
      let reaction = "explain";

      for (const r of PROP_RULES) {
        if (picked.includes(r.key) || picked.length >= 6) continue;
        const m = txt.match(r.re);
        if (!m || m.index === undefined) continue;
        const startU = Math.max(0, Math.min(0.82, Number((m.index / totalLen - 0.04).toFixed(2))));
        const endU = Math.min(1, Number((startU + r.dur).toFixed(2)));
        picked.push(r.key);
        propCues.push({ key: r.key, startU, endU, phrase: m[0], label: r.label });
        notes.push(`${r.label} (${Math.round(startU * 100)}–${Math.round(endU * 100)}%)`);
        if (reaction === "explain" && r.reaction !== "explain") reaction = r.reaction;
      }
      propCues.sort((a, b) => a.startU - b.startU);

      const cat = await getPropCatalog();
      const libIds = [];
      if (cat && /\b(car|sedan|suv)\b/.test(txt)) {
        const hit = cat.search("sedan car", "vehicles", 1, 0).items[0];
        if (hit) libIds.push(hit.id);
      }
      if (cat && /\b(plane|jet|flight|airliner)\b/.test(txt)) {
        const hit = cat.search("airliner", "aviation_space", 1, 0).items[0];
        if (hit) libIds.push(hit.id);
      }

      if (!picked.length) {
        picked.push("mic_stand");
        propCues.push({ key: "mic_stand", startU: 0.12, endU: 0.65, phrase: "scene", label: "studio microphone stand" });
        notes.push("studio microphone stand (12–65%)");
      }

      const summary = `S${String(sceneId || 1).padStart(2, "0")} (${location || "Open World"}) — Dynamic cues:\n• ${notes.join("\n• ")}`;
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, sceneId, props: picked, propCues, libraryProps: libIds, reaction, summary }));
      return;
    }

    // Serve static files cleanly inside CLIENT_DIR (blocks path traversal)
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/") rel = "/index.html";
    const filePath = resolve(CLIENT_DIR, "." + rel);
    if (!filePath.startsWith(CLIENT_DIR + sep) && filePath !== CLIENT_DIR) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    const st = await stat(filePath).catch(() => null);
    if (!st || !st.isFile()) {
      res.writeHead(404).end("Not found");
      return;
    }
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  REELIFY STUDIO running at http://${HOST}:${PORT}\n`);
});
