// Uso: node render.mjs <ruta-escena.js relativa a reels-cine> <salida.mp4> [hook] [--stills=0,1,2] [--look=n64|ps1|vapor|clasico] [--personajes=v1]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const [scenePath, outPath, hook = "H1", ...rest] = process.argv.slice(2);
const engine = (rest.find(a => a.startsWith("--engine=")) || "--engine=n64").slice(9);
const stills = (rest.find(a => a.startsWith("--stills=")) || "").slice(9);
const extra = ["look", "personajes"].map(k => { const a = rest.find(a => a.startsWith(`--${k}=`)); return a ? `&${k}=${a.split("=")[1]}` : ""; }).join("");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".otf": "font/otf", ".ttf": "font/ttf" };
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
}).listen(0);
const port = srv.address().port;
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on("console", m => { if (m.type() === "error") console.error("[page]", m.text()); });
page.on("pageerror", e => { console.error("[pageerror]", e.stack); process.exit(1); });
await page.goto(`http://127.0.0.1:${port}/estilo3d/stage.html?scene=/${scenePath}&hook=${hook}&engine=${engine}${extra}`);
await page.waitForFunction("window.READY === true", null, { timeout: 60000 });
const dur = await page.evaluate("window.DUR");
const grab = async t => Buffer.from((await page.evaluate(t => window.frame(t), t)).split(",")[1], "base64");
if (stills) {
  fs.mkdirSync(outPath, { recursive: true });
  for (const s of stills.split(",")) fs.writeFileSync(path.join(outPath, `${hook}_${(+s).toFixed(1).padStart(5, "0")}.jpg`), await grab(+s));
} else {
  const sfx = await page.evaluate("window.SFX");
  const voice = await page.evaluate("window.VOICE");
  const voiceArg = voice ? `'${path.join(ROOT, voice)}'` : "None";
  const wav = outPath.replace(/\.mp4$/, ".wav");
  execFileSync("python3", ["-c", `import sys,json;sys.path.insert(0,'${ROOT}/estilo');from kit import write_audio;write_audio('${wav}',${dur},json.loads(sys.argv[1]),${voiceArg})`, JSON.stringify(sfx)]);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", "30", "-i", "-", "-i", wav,
    "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-ar", "48000", "-b:a", "192k", "-shortest", "-movflags", "+faststart", outPath], { stdio: ["pipe", "inherit", "inherit"] });
  const n = Math.round(dur * 30);
  for (let i = 0; i < n; i++) { const b = await grab(i / 30); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise(r => ff.on("close", r)); fs.unlinkSync(wav);
  console.log("ok", outPath);
}
await browser.close(); srv.close();
