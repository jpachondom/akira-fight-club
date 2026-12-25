// Personajes v2: figuras low-poly esculpidas (época N64/PS1), no cajas.
// Cada parte es un "loft": anillos de 8 o 12 lados con radio propio a cada altura. La cara y la ropa van pintadas en texturas chicas.
// Interfaz igual a la v1: userData.{armL, armR, head, face(expr), visor}. Nuevo: codoL/R, piernaL/R, rodillaL/R (ver GUIA_3D.md).
import { THREE, mat, tex } from "./n64.js";
import { RASGOS } from "./rasgos.js";

const TAU = Math.PI * 2, { sin, cos, abs, max, min, sign, pow, PI } = Math;
const mix = (a, b, x) => a + (b - a) * x;
const azar = i => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- geometría ----------
// anillos: [y, ancho, prof. adelante, prof. atrás, desplazamiento z, cuadratura]
const anillo = r => ({ y: r[0], w: r[1], f: r[2], b: r[3] ?? r[2], z: r[4] ?? 0, n: r[5] ?? 2 });
const punto = (R, a) => { const s = sin(a), c = cos(a), e = 2 / R.n;
  return [sign(s) * pow(abs(s), e) * R.w, R.y, sign(c) * pow(abs(c), e) * (c >= 0 ? R.f : R.b) + R.z]; };

// malla desde una grilla de puntos [fila][columna]; normales suaves; uv(p, fila, col, frente) → [u,v]; ao(p, fila) → brillo de vértice
function malla(G, uv, { ao = null, cerrada = true, tapaA = false, tapaB = false, salta = null, k = 1 } = {}) {
  const F = G.length, C = G[0].length, nc = cerrada ? C : C - 1, N = G.map(f => f.map(() => new THREE.Vector3()));
  const V = p => new THREE.Vector3(p[0], p[1], p[2]), P = [], NN = [], U = [], K = [];
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let i = 0; i < F - 1; i++) for (let j = 0; j < nc; j++) { const q = (j + 1) % C, a = V(G[i][j]), b = V(G[i][q]), c = V(G[i + 1][q]), d = V(G[i + 1][j]);
    const n = e1.subVectors(c, a).cross(e2.subVectors(d, b)).clone(); for (const [r, s] of [[i, j], [i, q], [i + 1, q], [i + 1, j]]) N[r][s].add(n); }
  const pon = (i, j, frente, n = null) => { const p = G[i][j], m = n || N[i][j].clone().normalize(); P.push(p[0] * k, p[1] * k, p[2] * k); NN.push(m.x, m.y, m.z); U.push(...uv(p, i, j, frente)); const o = ao ? ao(p, i) : 1; K.push(o, o, o); };
  for (let i = 0; i < F - 1; i++) for (let j = 0; j < nc; j++) { if (salta && salta(i, j)) continue; const q = (j + 1) % C, fr = (G[i][j][2] + G[i][q][2] + G[i + 1][j][2] + G[i + 1][q][2]) >= 0;
    pon(i, j, fr); pon(i, q, fr); pon(i + 1, q, fr); pon(i, j, fr); pon(i + 1, q, fr); pon(i + 1, j, fr); }
  const tapa = (i, dir) => { const n = new THREE.Vector3(0, dir, 0); for (let j = 1; j < C - 1; j++) for (const x of dir > 0 ? [0, j, j + 1] : [0, j + 1, j]) pon(i, x, true, n); };
  if (tapaA) tapa(0, -1); if (tapaB) tapa(F - 1, 1);
  const g = new THREE.BufferGeometry();
  for (const [n, a, s] of [["position", P, 3], ["normal", NN, 3], ["uv", U, 2], ["color", K, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
  return g;
}
const uvLibre = (p, i, j) => [j / 6, i / 3];
export function loft(padre, anillos, material, o = {}) {
  const N = o.lados || 8, R = anillos.map(anillo), G = R.map(r => Array.from({ length: N }, (_, j) => punto(r, j / N * TAU)));
  const m = new THREE.Mesh(malla(G, o.uv || uvLibre, { tapaA: true, tapaB: true, ...o }), material); if (padre) padre.add(m); return m;
}

// ---------- pintura: se dibuja en grande y se reduce, como una foto pasada a textura de 64 px ----------
function pinta(w, h, dibuja) {
  const S = 6, big = document.createElement("canvas"); big.width = w * S; big.height = h * S; const G = big.getContext("2d"); G.scale(S, S); G.lineCap = "round"; G.lineJoin = "round"; dibuja(G, w, h);
  const t = tex(w, g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(big, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const m = max(d[i], d[i + 1], d[i + 2], 1), k = max(1, Math.round(m / 20)) * 20 / m; for (let c = 0; c < 3; c++) d[i + c] = min(255, d[i + c] * k); } /* escalones de brillo, sin cambiar el tono */ g.putImageData(im, 0, 0); }, h); t.colorSpace = THREE.NoColorSpace; return t;
}
export const tono = (hex, k) => { const n = parseInt(hex.slice(1).length === 3 ? [...hex.slice(1)].map(c => c + c).join("") : hex.slice(1), 16);
  const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)); return "#" + c.map(v => max(0, min(255, v)).toString(16).padStart(2, "0")).join(""); };
const poli = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const linea = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const curva = (g, c, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
const mancha = (g, x, y, rx, ry, rgb, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${rgb},${a})`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };

// ---------- cara: pixel art de 48×48, sin degradados, proyectada de frente ----------
export const TC = 48;
function cara(P, expr) {
  const t = tex(TC, g => {
    const F = P.cara, px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const piel = P.skin, som = frio(piel, -.16), som2 = frio(piel, -.32), luz = tono(piel, .22), rub = mezcla(piel, "#f0605a", .38), tinta = "#2b1a22";
    px(piel, 0, 0, TC, TC);
    // volumen en dos tonos con borde escalonado
    for (let y = 0; y < TC; y++) { const b = 3 + (y > 28 ? (y - 28) * .30 : 0) + (y < 8 ? (8 - y) * .3 : 0); px(som, 0, y, b, 1); px(som, TC - b, y, b, 1); }
    px(som, 14, 44, 20, 4); px(luz, 19, 10, 10, 2); px(luz, 17, 12, 14, 1);
    if (P.barba) { for (let y = 27; y < TC; y++) { const b = y < 34 ? 5 + (y - 27) * .5 : 9 + (y - 34) * 1.6; px(P.barba, 0, y, b, 1); px(P.barba, TC - b, y, b, 1); } px(P.barba, 14, 33, 20, 2); px(P.barba, 13, 34, 3, 9); px(P.barba, 32, 34, 3, 9); px(P.barba, 14, 41, 20, 7); }
    else if (F.sombraBarba) { const c = mezcla(piel, "#5a4a55", .2 + F.sombraBarba * .28); for (let y = 33; y < TC; y++) px(c, 9 + (y - 33) * .5, y, 30 - (y - 33), 1); px(piel, 17, 36, 14, 4); }
    const enojo = expr === "rabia" || expr === "grita" || (P.angry && !["shock", "love", "smile", "grin"].includes(expr)), triste = expr === "triste", sorp = expr === "shock", cerr = expr === "closed" || expr === "love";
    // mejillas
    const cg = P.blush || P.fem || P.nino; for (const s of [-1, 1]) if (cg) px(rub, 24 + s * 12 - 2, 30, 4, 2);
    if (F.pecas) for (const s of [-1, 1]) for (const [a, b] of [[9, 28], [12, 29], [10, 31]]) px(som2, 24 + s * a, b);
    if (F.edad > .3) { for (const s of [-1, 1]) { px(som, 24 + s * 8 - 2, 28, 5, 1); if (F.edad > .6) { px(som, 24 + s * 7, 33, 1, 2); px(som, 24 + s * 8, 35, 1, 2); } } if (F.edad > .6) px(som, 18, 13, 12, 1); }
    if (F.pomulos > .9) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) px(som, 24 + s * (15 - i) - 1, 32 + i, 3, 1);
    // ojos: bloque alto con párpado, iris de color y un brillo
    const K = F.ojo, ew = K > 1.25 ? 7 : 6, eh = sorp ? 8 : enojo ? 4 : K > 1.25 ? 8 : K > 1.05 ? 7 : 6, ex = Math.round(F.sep * .75), cy = 24;
    for (const s of [-1, 1]) { const cx = 24 + s * ex, x0 = Math.round(cx - ew / 2), y0 = Math.round(cy - eh / 2), dentro = s < 0 ? x0 + ew - 1 : x0, fuera = s < 0 ? x0 : x0 + ew - 1;
      if (cerr) { const a = expr === "love" ? 1 : 0; px(tinta, x0 + 1, cy + 1 - a, ew - 2, 1); px(tinta, x0, cy + a, 1, 1); px(tinta, x0 + ew - 1, cy + a, 1, 1); }
      else { px("#fbf4ea", x0, y0 + 1, ew, eh - 1); px("#d5cfdf", x0, y0 + 1, ew, 1); px(tinta, x0, y0, ew, 1); if (P.fem) { px(tinta, fuera - s * 0 + s, y0, 1, 2); px(tinta, x0, y0 - 1, ew, 1); }
        const iw = sorp ? 3 : 4, ih = sorp ? 4 : eh - 1, ix = Math.round(cx - iw / 2 + F.mirada - s * .4), iy = sorp ? y0 + 3 : y0 + 1; px(tono(P.eye, -.2), ix, iy, iw, ih); px(mezcla(P.eye, "#c08a60", .3), ix, iy + ih - 2, iw, sorp ? 1 : 2); px("#140c14", ix + 1, iy + 1, iw - 2, max(1, ih - 3)); px("#ffffff", ix, iy, 2, sorp ? 1 : 2);
        if (enojo) { px(piel, dentro, y0, 1, 1); px(tinta, dentro - (s > 0 ? 0 : 1), y0 + 1, 2, 1); } if (triste) { px(piel, fuera, y0, 1, 1); px(tinta, fuera - (s < 0 ? 0 : 1), y0 + 1, 2, 1); } px(som, x0 + 1, y0 + eh, ew - 2, 1); }
      // cejas: 2 o 3 tramos escalonados
      const h = F.ceja > 2.2 ? 3 : F.ceja > 1.1 ? 2 : 1, by = y0 - 3 - h - (sorp ? 2 : 0) + (enojo ? 2 : 0) - (P.fem ? 1 : 0), d = enojo ? 1 : triste ? -1 : 0, in_ = cx - s * 4, mid = cx, out = cx + s * 3;
      const xs = Math.round(cx) - 4; for (let i = 0; i < 8; i++) { const q = s < 0 ? 7 - i : i, dy = q < 3 ? d : q < 6 ? 0 : (d ? -d : 1); px(P.brow, xs + i, by + dy, 1, q > 5 && !d ? max(1, h - 1) : h); } }
    // nariz mínima
    px(som, 22, 32, 4, 1); if (F.nariz > 1.2) { px(som, 21, 31, 1, 1); px(som, 26, 31, 1, 1); }
    // boca
    const my = 38, bw = Math.round(5 * F.boca), L = P.fem ? P.lip : mezcla(piel, "#7a2a34", .62), abre = (h, dientes, lengua) => { px("#5a1420", 24 - bw, my - 1, bw * 2, h); px("#5a1420", 24 - bw + 1, my - 1 + h, bw * 2 - 2, 1); if (dientes) px("#fff6ea", 24 - bw + 1, my - 1, bw * 2 - 2, 2); if (lengua) px("#d8606a", 24 - bw + 3, my - 1 + h, bw * 2 - 6, 1); };
    if (sorp) { px("#5a1420", 21, my - 1, 6, 6); px("#5a1420", 22, my - 2, 4, 8); px("#d8606a", 22, my + 4, 4, 1); }
    else if (expr === "grin") { px("#5a1420", 24 - bw, my - 1, bw * 2, 2); px("#5a1420", 24 - bw + 1, my + 1, bw * 2 - 2, 1); px("#5a1420", 24 - bw + 2, my + 2, bw * 2 - 4, 1); px("#fff6ea", 24 - bw + 1, my - 1, bw * 2 - 2, 2); px(som, 23 - bw, my - 2, 1, 2); px(som, 24 + bw, my - 2, 1, 2); } else if (expr === "habla") abre(3, true, true); else if (expr === "grita") abre(5, true, true);
    else if (expr === "rabia") { px("#5a1420", 24 - bw, my - 1, bw * 2, 4); px("#fff6ea", 24 - bw + 1, my, bw * 2 - 2, 2); }
    else { const u = expr === "smile" || expr === "love" || (P.nino && expr === "neutral") ? 1 : triste || enojo ? -1 : 0; px(L, 24 - bw + 1, my, bw * 2 - 2, 1); if (u) { px(L, 24 - bw, my - u, 1, 1); px(L, 23 + bw, my - u, 1, 1); } if (P.fem) px(L, 22, my + 1, 4, 1); else px(som, 22, my + 2, 4, 1); }
    if (P.marca) P.marca(g, px);
  });
  t.colorSpace = THREE.NoColorSpace; return t;
}
const mezcla = (a, b, x) => { const p = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, A = p(tono(a, 0)), B = p(tono(b, 0)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * x).toString(16).padStart(2, "0")).join(""); };
const frio = (c, k) => mezcla(tono(c, k), "#8a4a8a", abs(k) * .55); // sombra con tinte violeta, como en pixel art
const rgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };

// ---------- ropa: lámina de 128×64 (izquierda = frente, derecha = espalda) ----------
function tela(P, dibujo) {
  return pinta(128, 64, g => {
    const c = P.coat; g.fillStyle = c; g.fillRect(0, 0, 128, 64);
    for (const o of [0, 64]) { mancha(g, o, 32, 14, 44, "0,0,0", .45); mancha(g, o + 64, 32, 14, 44, "0,0,0", .45); mancha(g, o + 32, 8, 30, 12, "255,255,255", .07); mancha(g, o + 32, 66, 40, 16, "0,0,0", .35);
      for (const s of [-1, 1]) { curva(g, "rgba(0,0,0,.22)", 1.4, o + 32 + s * 22, 14, o + 32 + s * 16, 24, o + 32 + s * 20, 36); curva(g, "rgba(0,0,0,.16)", 1.2, o + 32 + s * 20, 42, o + 32 + s * 10, 46, o + 32 + s * 4, 44); curva(g, "rgba(255,255,255,.10)", 1, o + 32 + s * 21, 40, o + 32 + s * 11, 44, o + 32 + s * 5, 42); } }
    linea(g, "rgba(0,0,0,.2)", 1, [96, 6], [96, 58]);
    dibujo(g);
  });
}
const ROPA = {
  liso: P => g => { curva(g, tono(P.coat, -.35), 2, 25, 1, 32, 9, 39, 1); },
  camisa: P => g => { linea(g, tono(P.coat, -.3), 1, [32, 4], [32, 58]); g.fillStyle = tono(P.coat, -.5); for (let y = 12; y < 56; y += 9) g.fillRect(31.2, y, 1.7, 1.7); poli(g, tono(P.coat, .2), [23, 0], [32, 8], [28, 12], [20, 3]); poli(g, tono(P.coat, .2), [41, 0], [32, 8], [36, 12], [44, 3]); linea(g, tono(P.coat, -.25), 1, [38, 20], [46, 20], [46, 28], [38, 28], [38, 20]); if (P.tie) corbata(g, P.tie); },
  sueter: P => g => { g.fillStyle = tono(P.coat, -.22); for (let x = 1; x < 128; x += 3) g.fillRect(x, 56, 1.2, 8); curva(g, tono(P.coat, -.35), 3, 24, 0, 32, 10, 40, 0); g.fillStyle = "rgba(0,0,0,.09)"; for (let y = 2; y < 56; y += 3) g.fillRect(0, y, 128, 1); if (P.sweater) { poli(g, "#f2f2f2", [32, 12], [27, 22], [27, 38], [37, 38], [37, 22]); poli(g, "#d83030", [27, 34], [21, 42], [27, 40]); poli(g, "#d83030", [37, 34], [43, 42], [37, 40]); } },
  traje: P => g => { const l = P.lap, d = tono(l, -.35); poli(g, P.shirt, [22, 0], [42, 0], [32, 34]); if (P.tie) corbata(g, P.tie); else linea(g, tono(P.shirt, -.25), 1, [32, 4], [32, 30]);
    for (const s of [-1, 1]) { const x = v => 32 + s * v; poli(g, d, [x(13), 0], [x(17), 9], [x(12), 12], [x(14), 15], [x(0), 36], [x(-1), 32], [x(8), 0]); poli(g, tono(l, .1), [x(12), 0], [x(15.5), 9], [x(11), 11.5], [x(12.5), 14], [x(.6), 34], [x(8.5), 0]); linea(g, "rgba(0,0,0,.35)", 1.2, [x(12), 46], [x(22), 45]); }
    linea(g, "rgba(0,0,0,.4)", 1.1, [32, 34], [33, 64]); g.fillStyle = tono(l, -.6); for (const y of [38, 47]) g.fillRect(33.5, y, 2.2, 2.2); poli(g, P.shirt, [41, 20], [47, 19], [47, 21.5], [41, 22]); },
  uniforme: P => g => { linea(g, "rgba(0,0,0,.35)", 1.1, [32, 3], [32, 62]); g.fillStyle = P.boton || "#c8b060"; for (let y = 9; y < 56; y += 10) { g.beginPath(); g.arc(32, y, 1.6, 0, 7); g.fill(); } for (const s of [-1, 1]) { g.fillStyle = tono(P.coat, -.2); g.fillRect(32 + s * 13 - 5, 17, 10, 10); poli(g, tono(P.coat, -.35), [32 + s * 13 - 5.5, 16], [32 + s * 13 + 5.5, 16], [32 + s * 13, 21]); poli(g, tono(P.lap || P.coat, -.15), [32, 6], [32 + s * 10, 0], [32 + s * 13, 6], [32 + s * 4, 11]); } g.fillStyle = "#2a2018"; g.fillRect(0, 48, 128, 4); g.fillStyle = "#c8b060"; g.fillRect(29, 47.5, 6, 5); },
  overol: P => g => { const j = P.pants; g.fillStyle = j; g.fillRect(16, 24, 32, 40); g.fillRect(64, 34, 64, 30); for (const s of [-1, 1]) { linea(g, j, 5, [32 + s * 12, 0], [32 + s * 12, 26]); linea(g, j, 5, [96 + s * 12, 0], [96 + s * 6, 36]); g.fillStyle = "#d8b850"; g.fillRect(32 + s * 12 - 1.5, 24, 3, 3); } linea(g, tono(j, -.35), 1, [24, 32], [40, 32], [40, 44], [24, 44], [24, 32]); },
  mono: P => g => { linea(g, tono(P.coat, -.45), 1.4, [32, 2], [32, 60]); for (const s of [-1, 1]) { g.fillStyle = tono(P.coat, -.2); g.fillRect(32 + s * 13 - 5, 16, 10, 9); poli(g, tono(P.coat, -.3), [32, 9], [32 + s * 11, 0], [32 + s * 5, 0]); } g.fillStyle = tono(P.coat, -.4); g.fillRect(0, 46, 128, 3); g.fillStyle = P.parche || "#d8d0b0"; g.fillRect(41, 12, 7, 3); },
};
const corbata = (g, c) => { poli(g, c, [29.5, 2], [34.5, 2], [33.5, 7], [30.5, 7]); poli(g, tono(c, -.12), [30.6, 7], [33.4, 7], [35.5, 27], [32, 32], [28.5, 27]); };

// ---------- cráneo y pelo ----------
function craneo(F) { const j = F.mandibula, a = F.ancho, m = F.menton, n = 2.25;
  return [[-.03, .066, .08, .08, 0], [.0 - m * .012, .092 * j, .138 + m * .01, .105, 0], [.045, .130 * j, .160 + m * .004, .13, 0, 2.35], [.10, .150 * mix(j, 1, .4), .168, .15, 0, n], [.16, .160 * a, .169, .162, 0, n], [.225, .164 * a, .168, .170, 0, n], [.275, .164 * a, .168 + F.cejon * .004, .174, 0, n], [.335, .157, .160, .172, 0, n], [.385, .126, .125, .145, 0], [.42, .072, .068, .085, 0]].map(anillo); }
const enCraneo = (R, a, y) => { let i = 0; while (i < R.length - 2 && y > R[i + 1].y) i++; const A = R[i], B = R[i + 1], u = max(0, min(1, (y - A.y) / (B.y - A.y))); return punto({ y, w: mix(A.w, B.w, u), f: mix(A.f, B.f, u), b: mix(A.b, B.b, u), z: 0, n: mix(A.n, B.n, u) }, a); };
const interp = (T, x) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return mix(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
// borde: altura donde termina el pelo según el ángulo desde el frente (0 = frente, 90 = oreja, 180 = nuca). g = grosor, alto = volumen arriba
export const PELOS = {
  corto: { borde: [[0, .345], [35, .35], [58, .30], [74, .205], [88, .255], [105, .25], [125, .14], [180, .09]], g: .02, alto: .025 },
  lado: { borde: [[0, .345], [35, .35], [58, .30], [74, .195], [88, .25], [105, .245], [125, .13], [180, .08]], g: .024, alto: .05, raya: .5 },
  tupe: { borde: [[0, .35], [35, .345], [58, .29], [74, .185], [88, .245], [105, .235], [125, .12], [180, .06]], g: .028, alto: .085, delante: .055 },
  entradas: { borde: [[0, .365], [22, .372], [40, .41], [60, .35], [74, .205], [88, .255], [105, .25], [125, .14], [180, .09]], g: .016, alto: .018 },
  corona: { borde: [[0, .30], [62, .30], [75, .18], [95, .2], [115, .09], [180, .04]], g: .022, techo: [[0, .3], [62, .3], [80, .32], [110, .34], [180, .33]] },
  raya: { borde: [[0, .385], [20, .345], [45, .30], [65, .235], [80, .17], [100, .12], [180, .02]], g: .026, alto: .03, raya: .06 },
  tazon: { borde: [[0, .292], [40, .285], [60, .235], [80, .15], [110, .11], [180, .04]], g: .034, alto: .03 },
  flequillo: { borde: [[0, .295], [38, .288], [52, .20], [66, -.03], [110, -.08], [180, -.1]], g: .034, alto: .025 },
  largo: { borde: [[0, .385], [22, .345], [44, .27], [58, .10], [72, -.14], [110, -.24], [180, -.28]], g: .032, alto: .035, raya: .06 },
  melena: { borde: [[0, .36], [22, .325], [44, .25], [60, .06], [75, -.04], [180, -.06]], g: .045, alto: .05, onda: .012 },
  rizos: { borde: [[0, .335], [30, .33], [50, .26], [66, .08], [90, .0], [180, -.03]], g: .07, alto: .05, ruido: .034 },
  revuelto: { borde: [[0, .325], [30, .335], [52, .27], [75, .16], [95, .17], [115, .06], [180, .02]], g: .034, alto: .055, ruido: .03 },
  selva: { borde: [[0, .345], [30, .32], [50, .22], [66, .02], [90, -.14], [180, -.2]], g: .06, alto: .05, ruido: .036 },
  estirado: { borde: [[0, .355], [35, .345], [60, .28], [78, .2], [100, .16], [130, .1], [180, .06]], g: .014, alto: .014 },
};
function pelo(hd, P, R, M, hs) {
  const E = { ...PELOS[P.pelo.estilo], ...P.pelo }; if (!E.borde) return;
  if (P.cap || P.hat || P.chef) Object.assign(E, { alto: 0, delante: 0, g: min(E.g, P.capTipo ? .012 : .016), ruido: min(E.ruido || 0, .008) || undefined, borde: E.borde.map(([a, y]) => [a, a < 50 ? .33 : max(y, a < 80 ? .16 : -1)]) });
  const N = 20, FI = 6, G = [], top = .425;
  for (let i = -1; i <= FI; i++) G.push(Array.from({ length: N }, (_, j) => { const a = j / N * TAU, an = a > PI ? a - TAU : a, gr = abs(an) * 180 / PI, y0 = interp(E.borde, gr), y1 = E.techo ? interp(E.techo, gr) : top, u = max(0, i) / FI, y = mix(y0, y1, pow(u, .85));
    const yc = max(y, .13), p = enCraneo(R, a, min(yc, top)), sub = max(0, (y - .24) / .18), cae = max(0, .12 - y);
    const ru = E.ruido ? (azar(i * 17 + j * 5) - .35) * E.ruido * (i >= 0 ? 1 : .3) : 0, g = i < 0 ? -.004 : (E.g + ru) * (u >= 1 ? .85 : 1), l = Math.hypot(p[0], p[2]) || 1;
    const k = 1 + g / l, lad = E.raya !== undefined ? 1 + .35 * sign(an - E.raya * .6 || 1) * (E.raya > .2 ? -1 : 0) : 1;
    let z = p[2] * k - cae * .12 * (abs(gr) > 60 ? 1 : 0); if (E.delante && gr < 60) z += E.delante * sub * (1 - gr / 70);
    const x = p[0] * k * (1 + cae * .35 + (E.onda ? sin(y * 60) * .06 : 0));
    return [x, y + (E.techo ? 0 : (E.alto || 0) * sub * sub * lad) + (i < 0 ? .004 : 0) + ru * sub, z]; }));
  const m = new THREE.Mesh(malla(G, (p, i, j) => [j / 4, i / FI], { tapaB: !E.techo, k: hs, ao: (p, i) => i < 0 ? .5 : mix(.72, 1.12, max(0, i) / FI) }), M); hd.add(m);
  const bola = (r, x, y, z, e = [1, 1, 1]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r * hs, 8, 6), M); b.position.set(x * hs, y * hs, z * hs); b.scale.set(...e); conColor(b); hd.add(b); return b; };
  if (E.mono) bola(E.mono, 0, .44 + E.mono * .55, -.05, [1.05, .85, 1]);
  if (E.cola) { const c = loft(hd, [[0, .03, .03], [-.05, .055, .05], [-.2, .05, .045], [-E.cola, .012, .012]], M, { lados: 8, k: hs, uv: (p, i, j) => [j / 4, i / 3] }); c.position.set(0, .3 * hs, -.2 * hs); c.rotation.x = .35; const l = new THREE.Mesh(new THREE.TorusGeometry(.03 * hs, .014 * hs, 4, 8), mat(new THREE.Color(E.liga || "#a040a0"))); l.position.set(0, .3 * hs, -.19 * hs); hd.add(l); }
  if (E.mechones) for (let i = 0; i < E.mechones; i++) { const an = mix(-2.7, 2.7, (i + .5) / E.mechones), y = .21 + azar(i + 3) * .17 + (abs(an) < .9 ? .16 : 0), q = enCraneo(R, an, min(y, .40)), l = (E.punta || .1) * (.7 + azar(i) * .6), c = conColor(new THREE.Mesh(new THREE.ConeGeometry(.062 * hs, l * hs, 4), M)), d = new THREE.Vector3(q[0], .06 + max(0, y - .2) * .5, q[2]).normalize();
    c.position.set((q[0] + d.x * l * .4) * hs, (min(y, .40) + d.y * l * .4) * hs, (q[2] + d.z * l * .4) * hs); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); hd.add(c); }
  if (E.trenzas) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bola(.042 - i * .005, s * (.17 + i * .006), .1 - i * .065, .02);
}
const conColor = m => { const n = m.geometry.attributes.position.count; if (!m.geometry.attributes.color) m.geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return m; };

// ---------- preparación de la ficha ----------
const PELO_V1 = { receding: "entradas", part: "raya", side: "lado", bangs: "flequillo", bowl: "tazon", none: "calvo" };
export function ficha(base, extra = {}) {
  const b = { ...base, ...extra }, fem = b.fem ?? !!((b.long && !b.beard) || b.dress), nino = b.h < .8 && !b.dress;
  const estilo = b.curly ? "rizos" : b.long && b.hl === "part" ? "largo" : PELO_V1[b.hl] || "corto";
  return { shirt: "#e8e1cf", ...b, fem, nino, skin: b.skin || "#dcaa84", eye: b.eye || "#3b2a1e", brow: b.brow || tono(b.hair, -.25), lip: b.lip || (fem ? "#b05850" : "#9a5a48"), barba: b.barba || (typeof b.beard === "string" ? b.beard : null),
    lap: b.lap || tono(b.coat, -.12), pelo: { estilo, ...(b.pelo || {}) }, ropa: b.ropa || (b.lap ? "traje" : b.sweater ? "sueter" : b.shirt && !b.dress ? "camisa" : "liso"),
    cara: { mandibula: fem ? .86 : nino ? .92 : 1, ancho: nino ? 1.1 : 1, menton: fem || nino ? 0 : .5, nariz: fem ? .75 : nino ? .55 : 1, cejon: fem || nino ? 0 : .6, pomulos: 0, ojo: nino ? 1.42 : fem ? 1.12 : 1, sep: nino ? 11.4 : 10.6, ceja: fem ? 1 : nino ? 1.2 : 1.7, boca: nino ? .85 : 1, edad: 0, mirada: 0, sombraBarba: 0, ...(b.cara || {}) },
    cuerpo: { hombros: fem ? .87 : 1, pecho: 1, cintura: fem ? .84 : 1, cadera: fem ? 1.06 : 1, panza: 0, brazo: fem ? .86 : 1, pierna: fem ? .95 : 1, ...(b.cuerpo || {}) } };
}

export function persona(kind, base, opciones = {}) {
  const P = ficha(base, { ...(RASGOS[kind] || {}), ...opciones }), F = P.cara, B = P.cuerpo, s = P.dress ? 1.02 : P.h, g = new THREE.Group();
  const luzP = new THREE.Color().setRGB(.86, .86, .86), T = (map, o = {}) => mat(luzP, { map, vc: true, rim: .2, emis: 0x181616, ...o }), solido = (c, o) => T(plano(c), o);
  const pielM = solido(P.skin), peloM = T(pinta(32, 32, G => { G.fillStyle = P.hair; G.fillRect(0, 0, 32, 32); for (let i = 0; i < 12; i++) { const x = azar(i) * 32; linea(G, i % 2 ? tono(P.hair, -.22) : tono(P.hair, .12), 1.6, [x, 0], [x + 1.5, 32]); } G.fillStyle = tono(P.hair, .28); for (let i = 0; i < 6; i++) G.fillRect(i * 5.5, 8 + (i % 2) * 2, 4, 3); }));
  const caras = {}, dame = e => caras[e] ||= cara(P, e), caraM = T(dame("neutral")), telaM = T(tela(P, (ROPA[P.ropa] || ROPA.liso)(P)));
  const manga = T(pinta(16, 32, G => { G.fillStyle = P.manga || P.coat; G.fillRect(0, 0, 16, 32); for (const y of [13, 16, 19]) linea(G, "rgba(0,0,0,.2)", 1, [0, y], [16, y + 1.5]); mancha(G, 5, 8, 6, 10, "255,255,255", .13); }));
  const pantM = T(pinta(16, 32, G => { G.fillStyle = P.pants; G.fillRect(0, 0, 16, 32); linea(G, tono(P.pants, -.25), 1, [8, 0], [8, 32]); for (const y of [15, 18, 29]) linea(G, "rgba(0,0,0,.22)", 1, [0, y], [16, y + 1]); })), zapM = solido(P.zapato || "#1c1614"), sueM = solido("#0e0c0c");
  // --- torso: frente y espalda proyectados sobre la lámina de ropa ---
  const uvT = (p, i, j, fr) => [(max(.02, min(.98, p[0] / .52 + .5)) + (fr ? 0 : 1)) / 2, max(.01, min(.99, (p[1] - .70) / .80))], aoT = p => mix(.72, 1.06, max(0, min(1, (p[1] - .7) / .6))) * (p[1] > 1.485 ? .8 : 1);
  const pz = B.panza, H = B.hombros, Q = 2.5, bajo = P.nino ? .9 : 1, bu = P.fem && !P.nino && P.h > .8 ? .022 : 0;
  const cuerpo = [[.76, .165 * B.cadera, .11 + pz * .05, .115, 0, Q], [.86, .168 * B.cadera, .115 + pz * .1, .118, 0, Q], [1.0, .150 * B.cintura + pz * .05, .112 + pz * .12, .105, 0, Q], [1.17, .182 * B.pecho * mix(1, H, .5), .128 + pz * .07 + bu * .8, .118, 0, Q], [1.27, .202 * B.pecho * mix(1, H, .7), .132 + pz * .02 + bu, .124, 0, Q], [1.40, .216 * H, .108, .115, 0, 2.6], [1.462, .165 * H * bajo, .086, .096, -.004, 2.3], [1.50, .092, .07, .078, -.004], [1.525, .064, .062, .066, -.004]];
  if (P.dress) {
    loft(g, cuerpo.slice(2), telaM, { lados: 12, k: s, uv: uvT, ao: aoT });
    const v = P.vuelo ?? 1, dM = T(pinta(64, 32, G => { G.fillStyle = P.coat; G.fillRect(0, 0, 64, 32); for (let x = 0; x < 64; x += 8) { mancha(G, x, 20, 3.5, 22, "0,0,0", .3); mancha(G, x + 4, 20, 2.5, 22, "255,255,255", .14); } G.fillStyle = P.ruedo || tono(P.coat, -.3); G.fillRect(0, 29, 64, 3); }));
    loft(g, [[.40, .34 * v, .32 * v, .32 * v], [.62, .285 * v, .26 * v, .27 * v], [.82, .215, .18, .19], [.96, .150, .118, .115], [1.01, .148 * B.cintura, .113, .106]], dM, { lados: 12, k: s, uv: (p, i, j) => [j / 6, i / 4], ao: p => mix(.7, 1.05, (p[1] - .4) / .6) });
    if (P.faja) loft(g, [[.96, .158, .126, .122], [1.03, .156, .122, .114]], solido(P.faja), { lados: 12, k: s });
    if (P.lazo) for (const q of [-1, 1]) { const l = loft(g, [[0, .012, .014], [.05, .034, .02], [.09, .03, .014]], solido(P.lazo), { k: s }); l.position.set(0, 1.0 * s, .135 * s); l.rotation.z = q * 1.75; }
    if (P.cuelloBlanco !== false) loft(g, [[1.462, .135, .10, .10], [1.49, .095, .085, .085], [1.52, .062, .066, .066]], solido(P.cuelloBlanco || "#f0ece4"), { lados: 12, k: s });
  } else loft(g, cuerpo, telaM, { lados: 12, k: s, uv: uvT, ao: aoT });
  // chaqueta, chaleco o abrigo abierto: segunda capa sin los gajos del frente
  const capa = (c, { largo = .70, grosor = .02, solapa = null, cuello = null, acolchado = false } = {}) => {
    const cap = cuerpo.slice(largo < .8 ? 2 : 1, 7).map((r, i) => [r[0], r[1] + grosor, r[2] + grosor, r[3] + grosor, r[4], r[5]]); const h0 = cuerpo[1]; if (largo < .8) for (const y of largo < .55 ? [.86, .68, largo] : [.86, largo]) cap.unshift([y, h0[1] + grosor + (.86 - y) * .16, h0[2] + grosor + (.86 - y) * .12, h0[3] + grosor + (.86 - y) * .14, 0, Q]);
    const m = T(pinta(64, 64, G => { G.fillStyle = c; G.fillRect(0, 0, 64, 64); if (acolchado) for (let y = 4; y < 64; y += 10) { mancha(G, 32, y, 40, 3, "0,0,0", .4); mancha(G, 32, y + 5, 40, 3, "255,255,255", .2); } mancha(G, 32, 60, 44, 10, "0,0,0", .25); if (solapa) { G.fillStyle = solapa; G.fillRect(0, 0, 9, 64); G.fillRect(55, 0, 9, 64); } linea(G, "rgba(0,0,0,.35)", 1.5, [14, 42], [22, 41]); linea(G, "rgba(0,0,0,.35)", 1.5, [42, 41], [50, 42]); }), { side: THREE.DoubleSide });
    loft(g, cap, m, { lados: 12, k: s, tapaA: false, tapaB: false, salta: (i, j) => j === 0 || j === 11, uv: (p, i, j, fr) => [((j || 12) - 1) / 10, i / (cap.length - 1)], ao: aoT });
    if (cuello) { const q = loft(g, [[1.452, .15 * H, .098, .112], [1.515, .10, .088, .10], [1.535, .096, .084, .098]], solido(cuello, { side: THREE.DoubleSide }), { lados: 12, k: s, tapaA: false, tapaB: false, salta: (i, j) => j === 0 || j === 11 }); q.position.z = -.004; }
  };
  for (const c of P.capas || []) capa(c.color, c);
  // cuello
  const headY = P.dress ? 1.58 : 1.55 * s, hs = P.dress || s < .8 ? .9 : 1;
  loft(g, [[1.45 * s, .062 * mix(s, 1, .4), .06 * mix(s, 1, .4)], [headY + .06 * hs, .058 * mix(s, 1, .4), .056 * mix(s, 1, .4)]], pielM, { ao: () => .72 });
  // --- piernas articuladas ---
  const pierna = q => { const c = new THREE.Group(); c.position.set(q * .088 * s * B.cadera, .82 * s, 0); g.add(c); const r = new THREE.Group(); r.position.y = -.38 * s; const an = B.pierna, sk = P.dress || P.short, m1 = P.dress ? pielM : pantM, m2 = sk ? pielM : pantM;
    loft(c, [[-.40, .068 * an, .072 * an, .07 * an], [-.2, .080 * an, .086 * an, .084 * an], [.0, .092 * an, .098 * an, .105 * an], [.05, .08 * an, .085 * an, .09 * an]], m1, { k: s, uv: (p, i, j) => [j / 8, .5 + i / 6], ao: p => mix(.86, .98, (p[1] + .4) / .4) });
    const pn = sk ? .8 : 1; loft(r, [[-.385, (sk ? .038 : .058) * an, (sk ? .04 : .064) * an], [-.18, .062 * an * pn, .064 * an * pn, .074 * an * pn], [0, .068 * an * pn, .072 * an * pn, .07 * an * pn], [.03, .064 * an * pn, .068 * an * pn]], m2, { k: s, uv: (p, i, j) => [j / 8, i / 6], ao: p => mix(.72, .9, (p[1] + .385) / .385) });
    if (P.calceta) loft(r, [[-.385, .043, .045], [-.2, .055, .06], [-.19, .056, .061]], solido(P.calceta), { k: s });
    if (P.bota) loft(r, [[-.385, .066, .07], [-.18, .078, .082], [-.17, .078, .082]], zapM, { k: s });
    const z = new THREE.Group(); z.position.set(0, -.44 * s, .035 * s); r.add(z); const zp = loft(z, [[-.10, .046, .04], [-.02, .055, .05], [.08, .058, .042], [.15, .046, .026], [.175, .03, .014]], zapM, { k: s }); zp.rotation.x = PI / 2; zp.position.y = .045 * s; const su = loft(z, [[-.105, .054, .012], [.09, .064, .012], [.18, .038, .012]], sueM, { k: s }); su.rotation.x = PI / 2; su.position.y = .012 * s;
    c.add(r); c.userData.rodilla = r; return c; };
  const pL = pierna(-1), pR = pierna(1);
  if (P.short) for (const c of [pL, pR]) loft(c, [[-.36, .098, .1], [.03, .1, .106]], pantM, { k: s });
  // --- brazos: hombro + codo; la mano queda en y = -.64·s, igual que en la v1 ---
  const armY = 1.46 * s, sh = (.212 * H + .012) * s;
  const brazo = q => { const a = new THREE.Group(); a.position.set(q * sh, P.dress ? 1.60 * .905 : armY, 0); a.rotation.z = 0; g.add(a); const c = new THREE.Group(); c.position.y = -.30 * s; a.add(c); const n = B.brazo, corta = P.mangaCorta, aoB = p => .95 + p[1] * .15;
    const mU = P.sinManga ? pielM : manga, mD = P.sinManga || corta ? pielM : manga, u = (p, i, j) => [j / 8, 1 - i / 5];
    loft(a, [[-.325, .050 * n, .052 * n], [-.22, .058 * n, .060 * n], [-.12, .064 * n, .070 * n], [-.065, .060 * n, .066 * n], [-.028, .044 * n, .052 * n], [-.008, .018 * n, .026 * n]], mU, { k: s, uv: u, ao: aoB }); if (corta) loft(a, [[-.21, .074 * n, .078 * n], [-.12, .070 * n, .076 * n], [-.062, .065 * n, .071 * n], [-.022, .049 * n, .057 * n], [-.002, .02, .028]], manga, { k: s, uv: u });
    const pu = mD === pielM ? .8 : 1; loft(c, [[-.275, .040 * pu, .044 * pu], [-.12, .050 * n * pu, .054 * n * pu], [0, .050 * n, .054 * n], [.03, .045 * n, .048 * n]], mD, { k: s, uv: u, ao: aoB }); if (P.puno) loft(c, [[-.285, .046, .05], [-.235, .048, .052]], solido(P.puno), { k: s });
    const mano = new THREE.Group(); mano.position.y = -.27 * s; c.add(mano); const gM = P.guante ? solido(P.guante) : pielM; loft(mano, [[-.135, .014, .034, .03, .012], [-.10, .021, .046, .036, .008], [-.045, .024, .048, .038], [.01, .024, .03, .03]], gM, { k: s * (P.nino ? 1.15 : 1), ao: p => p[1] < -.09 ? .82 : 1 });
    const d = loft(mano, [[-.075, .011, .013], [-.03, .015, .017], [.0, .012, .014]], gM, { k: s }); d.position.set(-q * .012 * s, -.012 * s, .046 * s); d.rotation.x = -.5;
    a.userData = { codo: c, mano }; return a; };
  const aL = brazo(-1), aR = brazo(1);
  // --- cabeza ---
  const hd = new THREE.Group(); hd.scale.set(...(P.nino ? [1.2, 1.08, 1.18] : [1.1, 1.04, 1.1])); hd.position.y = headY; g.add(hd); const R = craneo(F);
  const uvC = (p, i, j, fr) => [fr ? max(.03, min(.97, p[0] / .345 + .5)) : (p[0] < 0 ? .03 : .97), max(.02, min(.98, (p[1] + .02) / .46))];
  const G = R.map(r => Array.from({ length: 12 }, (_, j) => punto(r, j / 12 * TAU)));
  hd.add(new THREE.Mesh(malla(G, uvC, { tapaB: true, k: hs, ao: p => p[1] < 0 ? .7 : 1 }), caraM));
  { const n = F.nariz <= 1 ? F.nariz * .42 : .42 + (F.nariz - 1) * .62, zf = y => enCraneo(R, 0, y)[2], w = .019 + .010 * n, L = [[0, .232, zf(.232) - .004], [0, .172 - n * .006, zf(.17) + .040 * n], [w, .150, zf(.15) - .006], [-w, .150, zf(.15) - .006], [0, .140, zf(.14) + .008 * n]], pos = [], col = [], uvs = [];
    for (const t of [[0, 1, 2], [0, 3, 1], [1, 4, 2], [1, 3, 4]]) for (const i of t) { const p = L[i]; pos.push(p[0] * hs, p[1] * hs, p[2] * hs); uvs.push(...uvC(p, 0, 0, true)); const o = i === 1 ? 1.08 : i === 4 ? .9 : 1.03; col.push(o, o, o); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); q.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); q.computeVertexNormals(); hd.add(new THREE.Mesh(q, caraM)); }
  for (const q of [-1, 1]) { const o = loft(hd, [[-.032, .008, .013], [-.005, .014, .02], [.03, .016, .026], [.042, .008, .014]], pielM, { k: hs * (F.oreja || 1), ao: p => p[1] < 0 ? .78 : 1 }); o.position.set(q * (.157 * F.ancho + .004) * hs, .205 * hs, -.012 * hs); o.rotation.z = -q * .22; o.rotation.y = q * .35; }
  pelo(hd, P, R, peloM, hs);
  const bigM = c => solido(c);
  if (P.barba) { const bM = T(pinta(32, 32, G => { G.fillStyle = P.barba; G.fillRect(0, 0, 32, 32); for (let i = 0; i < 30; i++) linea(G, tono(P.barba, i % 2 ? -.3 : .15), 1, [azar(i) * 32, 0], [azar(i + 9) * 32, 32]); })), lb = P.barbaLargo || .03, C = 9, GG = [];
    for (const [u, gr] of [[0, .0], [0, .02], [.45, .03], [1, .014]]) GG.push(Array.from({ length: C }, (_, j) => { const an = mix(-1.55, 1.55, j / (C - 1)), y = mix(-.035 - lb * cos(an), mix(.045, .19, pow(abs(an) / 1.55, 1.6)), u), p = enCraneo(R, an, max(.0, y)), l = Math.hypot(p[0], p[2]), k = 1 + (gr + (azar(j * 3 + u * 9) - .5) * .01) / l; return [p[0] * k * (y < 0 ? 1 + y * 1.5 : 1), y, p[2] * k]; }));
    hd.add(new THREE.Mesh(malla(GG, (p, i, j) => [j / 4, i / 3], { cerrada: false, k: hs, ao: (p, i) => i < 2 ? .7 : 1 }), bM)); }
  if (P.mustache || P.bigote) { const c = typeof P.mustache === "string" ? P.mustache : P.bigote || P.hair, t = P.bigoteTam || 1, z = enCraneo(R, 0, .125)[2]; for (const q of [-1, 1]) { const b = loft(hd, [[0, .013 * t, .016], [.035 * t, .015 * t, .015], [.066 * t, .006, .008]], bigM(c), { k: hs }); b.position.set(0, .132 * hs, (z + .006) * hs); b.rotation.z = -q * 1.85; b.rotation.y = 0; } }
  if (P.glasses) { const c = bigM(P.montura || "#15130f"), y = .213, z = enCraneo(R, 0, .22)[2] + .022, r = P.lente || .038, cuad = P.glasses !== "redondo", x = .0585;
    for (const q of [-1, 1]) { const t = conColor(new THREE.Mesh(new THREE.TorusGeometry(r * hs * (cuad ? 1.22 : 1), (P.grosorLente || .0065) * hs, 4, cuad ? 4 : 10), c)); if (cuad) { t.geometry.rotateZ(PI / 4); t.scale.set(1.12, .86, 1); } t.position.set(q * x * hs, y * hs, z * hs); hd.add(t);
      const p = conColor(new THREE.Mesh(new THREE.BoxGeometry(.008 * hs, .010 * hs, .17 * hs), c)); p.position.set(q * .158 * F.ancho * hs, (y + .012) * hs, (z - .09) * hs); hd.add(p); const e = conColor(new THREE.Mesh(new THREE.BoxGeometry(.06 * hs, .009 * hs, .008 * hs), c)); e.position.set(q * .125 * hs, (y + .012) * hs, (z - .006) * hs); hd.add(e); }
    const p = conColor(new THREE.Mesh(new THREE.BoxGeometry(.034 * hs, .008 * hs, .008 * hs), c)); p.position.set(0, (y + .006) * hs, z * hs); hd.add(p); }
  // --- sombreros ---
  const domo = (c, y0, alto, ex = .03, caja = 1) => loft(hd, [[y0, .160 + ex, .172 + ex, .178 + ex], [y0 + alto * .55, .158 + ex, .165 + ex, .172 + ex], [y0 + alto * .9, .12 * caja + ex, .125 * caja + ex, .13 * caja + ex], [y0 + alto, .06 * caja, .06 * caja]], bigM(c), { lados: 12, k: hs });
  const visera = (c, y, l = .12, inc = .28) => { const v = loft(hd, [[0, .15, .09, .02], [.014, .15, .09, .02]].map(r => [r[0], r[1], l + .02, .02, 0, 2.4]), bigM(c), { lados: 12, k: hs }); v.position.set(0, y * hs, .155 * hs); v.rotation.x = inc; };
  if (P.cap) { if (P.capTipo === "militar") { loft(hd, [[.31, .176, .19, .19], [.37, .178, .19, .19], [.45, .225, .235, .215], [.485, .20, .21, .19]], bigM(P.cap), { lados: 12, k: hs }); loft(hd, [[.315, .18, .194, .194], [.36, .181, .195, .194]], bigM(tono(P.cap, -.45)), { lados: 12, k: hs }); visera("#121212", .315, .08, .45); const e = conColor(new THREE.Mesh(new THREE.OctahedronGeometry(.024 * hs, 0), bigM(P.insignia || "#d8b850"))); e.position.set(0, .41 * hs, .215 * hs); hd.add(e); }
    else if (P.capTipo === "piloto") { loft(hd, [[.06, .168, .02, .182], [.2, .18, .04, .194], [.31, .182, .19, .196], [.4, .145, .15, .165], [.455, .06, .06, .07]], bigM(P.cap), { lados: 12, k: hs }); for (const q of [-1, 1]) { const t = conColor(new THREE.Mesh(new THREE.TorusGeometry(.042 * hs, .013 * hs, 4, 10), bigM("#c8a050"))); t.position.set(q * .056 * hs, .372 * hs, .168 * hs); t.rotation.x = -.45; hd.add(t); } }
    else { domo(P.cap, .305, .17, .022); visera(P.capVisera || tono(P.cap, -.25), .315); if (P.insignia) { const e = conColor(new THREE.Mesh(new THREE.CircleGeometry(.034 * hs, 8), bigM(P.insignia))); e.position.set(0, .385 * hs, .198 * hs); e.rotation.x = -.12; hd.add(e); } } }
  if (P.hat) { loft(hd, [[.335, .29, .31, .31], [.352, .30, .32, .32], [.36, .19, .205, .205]], bigM(P.hat), { lados: 12, k: hs }); loft(hd, [[.355, .184, .198, .198], [.45, .172, .188, .188], [.52, .125, .165, .165], [.50, .04, .12, .12]], bigM(P.hat), { lados: 12, k: hs }); loft(hd, [[.358, .189, .203, .203], [.395, .186, .20, .20]], bigM(P.cinta || "#5a3a24"), { lados: 12, k: hs }); }
  if (P.chef) { loft(hd, [[.31, .176, .19, .19], [.40, .178, .19, .19]], bigM("#f4f2ec"), { lados: 12, k: hs }); loft(hd, [[.40, .18, .19, .19], [.52, .23, .24, .24], [.60, .22, .23, .23], [.65, .12, .12, .12]], bigM("#fbfaf6"), { lados: 12, k: hs }); }
  if (P.moño) for (const q of [-1, 1]) { const m = loft(hd, [[0, .014, .016], [.06, .05, .024], [.10, .044, .016]], bigM(P.moño), { k: hs }); m.position.set(P.moñoX || 0, (P.moñoY || .455) * hs, (P.moñoZ ?? .06) * hs); m.rotation.z = q * 1.45; }
  if (P.aros) for (const q of [-1, 1]) { const a = conColor(new THREE.Mesh(new THREE.OctahedronGeometry(.024 * hs, 0), bigM(P.aros))); a.position.set(q * .176 * hs, .145 * hs, 0); hd.add(a); }
  // --- extras del cuerpo ---
  let visor = null;
  if (P.suit) { const t = solido(P.coat), gris = solido("#7c7c74"); loft(g, [[.84, .20, .16, .15, 0, 2.6], [1.1, .225, .17, .15, 0, 2.6], [1.36, .235, .15, .14, 0, 2.6], [1.47, .15, .12, .12]], t, { lados: 12, k: s, ao: aoT }); loft(g, [[.95, .19, .05, .12, 0, 5], [1.42, .19, .05, .12, 0, 5]], gris, { k: s }).position.z = -.23 * s; loft(g, [[1.08, .11, .04, .03, 0, 5], [1.24, .11, .04, .03, 0, 5]], gris, { k: s }).position.z = .165 * s;
    for (const [x, c] of [[-.05, 0xff4020], [.0, 0xffc040], [.05, 0x40ff60]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .02), mat(0x000000, { emis: c })); b.position.set(x * s, 1.18 * s, .21 * s); g.add(b); } loft(g, [[1.47, .19, .19, .19], [1.52, .185, .185, .185]], gris, { lados: 12, k: s });
    const c = conColor(new THREE.Mesh(new THREE.SphereGeometry(.30, 14, 10), solido("#e4e2d8"))); c.position.y = .215; hd.add(c); visor = conColor(new THREE.Mesh(new THREE.SphereGeometry(.285, 12, 8, PI / 2 - 1.05, 2.1, .95, 1.15), mat(0x101820, { emis: 0x16222c }))); visor.position.set(0, .215, .035); hd.add(visor);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .08), mat(0x000000, { emis: 0xfff4c0 })); l.position.set(.27, .36, .08); hd.add(l); }
  if (P.banda) { const b = loft(g, [[-.42, .034, .008], [.42, .034, .008]], solido(P.banda), { k: s }); b.position.set(0, 1.15 * s, .158 * s); b.rotation.z = .62; for (let i = 0; i < 6; i++) { const m = conColor(new THREE.Mesh(new THREE.CircleGeometry(.024 * s, 7), solido(["#c83030", "#e8c840", "#4080c0", "#e8e0d0"][i % 4]))); const u = -.22 + i * .085; m.position.set(-sin(.62) * u * s, (1.15 + cos(.62) * u) * s, .171 * s); g.add(m); } }
  if (P.panuelo) { loft(g, [[1.45, .10, .092, .09], [1.51, .078, .08, .078]], solido(P.panuelo), { lados: 12, k: s }); const n = loft(g, [[-.13, .008, .01], [-.04, .042, .014], [0, .02, .02]], solido(tono(P.panuelo, -.1)), { k: s }); n.position.set(0, 1.46 * s, .10 * s); }
  if (P.mochila) { loft(g, [[.86, .16, .03, .11, 0, 3.5], [1.05, .175, .03, .13, 0, 3.5], [1.38, .15, .03, .09, 0, 3.5]], solido(P.mochila), { k: s }).position.z = -.12 * s; if (P.rollo) { const r = loft(g, [[-.24, .055, .055], [.24, .055, .055]], solido(P.rollo), { k: s }); r.rotation.z = PI / 2; r.position.set(0, 1.47 * s, -.19 * s); } for (const q of [-1, 1]) loft(g, [[.98, .018, .012], [1.44, .018, .012]], solido(tono(P.mochila, -.25)), { k: s }).position.set(q * .115 * s, 0, .137 * s); }
  if (P.bufanda) { loft(g, [[1.44, .125, .115, .115], [1.5, .118, .115, .11], [1.55, .09, .095, .09]], solido(P.bufanda), { lados: 12, k: s }); const n = loft(g, [[-.36, .04, .012], [0, .035, .018]], solido(tono(P.bufanda, -.1)), { k: s }); n.position.set(.05 * s, 1.47 * s, .125 * s); }
  if (P.delantal) loft(g, [[.60, .15, .02, .0], [.95, .15, .02, .0], [1.32, .10, .02, .0]], solido(P.delantal), { k: s }).position.z = .125 * s;
  g.userData = { visor, armL: aL, armR: aR, codoL: aL.userData.codo, codoR: aR.userData.codo, manoL: aL.userData.mano, manoR: aR.userData.mano, piernaL: pL, piernaR: pR, rodillaL: pL.userData.rodilla, rodillaR: pR.userData.rodilla, head: hd, s, ficha: P, face: e => { if (g.userData.expr === e) return; g.userData.expr = e; caraM.uniforms.map.value = dame(e); } };
  return g;
}
const planos = {}; const plano = c => { if (planos[c]) return planos[c]; const t = tex(4, G => { G.fillStyle = c; G.fillRect(0, 0, 4, 4); }); t.colorSpace = THREE.NoColorSpace; return planos[c] = t; };

// sombra redonda tramada bajo los pies (agregar a la escena, no al personaje que vuela): const s = sombra(escena); s.position.x = p.position.x …
export function sombra(padre, r = .34) { const t = tex(32, G => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 15.5) / 16; if (d < .62 || (d < .95 && (x + y) % 2)) { G.fillStyle = "#000"; G.fillRect(x, y, 1, 1); } } });
  t.magFilter = THREE.NearestFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 1.7), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .55, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .015; padre.add(m); return m; }
// ---------- actuación ----------
export function sentar(p, u = 1) { const d = p.userData; for (const l of ["L", "R"]) { d["pierna" + l].rotation.x = -1.5 * u; d["rodilla" + l].rotation.x = 1.5 * u; } }
export function caminar(p, t, vel = 6, amp = .5) { const d = p.userData, a = sin(t * vel); d.piernaL.rotation.x = a * amp; d.piernaR.rotation.x = -a * amp; d.rodillaL.rotation.x = max(0, cos(t * vel)) * amp * 1.3; d.rodillaR.rotation.x = max(0, -cos(t * vel)) * amp * 1.3; d.armL.rotation.x = -a * amp * .8; d.armR.rotation.x = a * amp * .8; d.codoL.rotation.x = d.codoR.rotation.x = -.35; }
// respiración, micro-movimiento de cabeza y parpadeo; llamar después de fijar la pose. expr = cara de base; hablando = mueve la boca
export function vida(p, t, { expr = "neutral", hablando = false, fase = 0 } = {}) { const d = p.userData, q = t + fase * 1.7; d.head.rotation.z += sin(q * .9) * .018; d.head.rotation.x += sin(q * 1.7) * .012; p.scale.y = 1 + sin(q * 1.9) * .003;
  const c = (q % 3.1) < .11 && expr !== "shock"; d.face(c ? "closed" : hablando && (Math.floor(q * 9) % 3) ? (expr === "rabia" ? "grita" : "habla") : expr); }
