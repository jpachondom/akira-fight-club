// Capa 2D a 1080x1920 sobre el render PS1: titulares (protagonistas) y subtítulos (discretos, abajo).
import { clamp, prog, easeOutBack } from "./n64.js";

export const W = 1080, H = 1920;
export const SAFE = { top: 250, bottom: 420, right: 120, left: 60 };
const ACCENT = "#FFD400";

export async function loadFonts(base) {
  const fonts = [["Titular", "InterDisplay-Black.otf"], ["Sub", "InterDisplay-Bold.otf"], ["Mono", "JetBrainsMono-ExtraBold.ttf"]];
  for (const [fam, file] of fonts) {
    const f = new FontFace(fam, `url(${base}/${file})`); await f.load(); document.fonts.add(f);
  }
}

function fitFont(ctx, txt, family, size, maxW) {
  ctx.font = `${size}px ${family}`;
  while (ctx.measureText(txt).width > maxW && size > 30) { size -= 4; ctx.font = `${size}px ${family}`; }
  return size;
}

// titulares: [{t0, t1, lines:[...], accent:bool, sello:"..."}]
export function titulares(ctx, t, items) {
  for (const it of items) {
    if (t < it.t0 || t >= it.t1) continue;
    const M = Math.max(SAFE.left, SAFE.right);   // márgenes iguales: el texto queda al centro exacto
    const maxW = W - 2 * M - 60;
    const cx = W / 2;
    let y = it.center ? 760 - (it.lines.length - 1) * 70 : SAFE.top + 60;
    it.lines.forEach((ln, i) => {
      const ti = it.t0 + (it.stagger ? i * it.stagger : i * .07);
      if (t < ti) { y += (it.size || 112) * 1.02; return; }
      const k = it.t0 < 0 ? 1 : easeOutBack(prog(t, ti, .32));
      const size = fitFont(ctx, ln, "Titular", it.size || 112, maxW);
      ctx.save(); ctx.translate(cx, y + size * .8); ctx.scale(k, k);
      ctx.textAlign = "center"; ctx.lineJoin = "round";
      if (it.accent) {
        const w = ctx.measureText(ln).width;
        ctx.fillStyle = ACCENT; ctx.fillRect(-w / 2 - 18, -size * .82, w + 36, size * 1.0);
        ctx.fillStyle = "#111"; ctx.fillText(ln, 0, 0);
      } else {
        ctx.lineWidth = 16; ctx.strokeStyle = "#0b0b0b"; ctx.strokeText(ln, 0, 0);
        ctx.fillStyle = "#fff"; ctx.fillText(ln, 0, 0);
      }
      ctx.restore();
      y += size * 1.02;
    });
    if (it.sello && t >= (it.selloT ?? it.t0 + .3)) {
      const k = easeOutBack(prog(t, it.selloT ?? it.t0 + .3, .3), 2.2);
      ctx.save(); ctx.font = `44px Mono`; ctx.textAlign = "center";
      const w = ctx.measureText(it.sello).width;
      ctx.translate(cx, y + 50); ctx.scale(k, k); ctx.rotate(-0.02);
      ctx.fillStyle = ACCENT; ctx.fillRect(-w / 2 - 20, -44, w + 40, 66);
      ctx.fillStyle = "#111"; ctx.fillText(it.sello, 0, 6); ctx.restore();
    }
  }
}

// subtítulos: palabras con tiempos -> bloques de máx 4 palabras, una línea, abajo y chicos.
export function buildWords(rows) {
  const out = [];
  for (const [t0, t1, txt] of rows) {
    const ws = txt.split(/\s+/).filter(Boolean); const wt = ws.map(w => w.length + 3); const sum = wt.reduce((a, b) => a + b, 0);
    let acc = t0 + .05; const span = (t1 - .15) - (t0 + .05);
    ws.forEach((w, i) => { const d = span * wt[i] / sum; out.push({ a: acc, b: acc + d, w, end: /[.,:?!…"]$/.test(w) }); acc += d; });
  }
  const chunks = []; let cur = [];
  for (const w of out) { cur.push(w); if (cur.length === 4 || w.end) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  return chunks;
}

export function subtitulos(ctx, t, chunks, y = H - SAFE.bottom - 70) {
  const ch = chunks.find(c => t >= c[0].a && t < c[c.length - 1].b + .1);
  if (!ch) return;
  ctx.save(); ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
  const txt = ch.map(w => w.w).join(" ");
  const M = Math.max(SAFE.left, SAFE.right);
  const size = fitFont(ctx, txt, "Sub", 64, W - 2 * M - 80);
  const sp = ctx.measureText(" ").width;
  let x = (W - ctx.measureText(txt).width) / 2;
  for (const w of ch) {
    const active = t >= w.a && t < w.b + .05;
    ctx.lineWidth = 10; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(w.w, x, y);
    ctx.fillStyle = active ? ACCENT : "rgba(255,255,255,.92)"; ctx.fillText(w.w, x, y);
    x += ctx.measureText(w.w).width + sp;
  }
  ctx.restore();
}
