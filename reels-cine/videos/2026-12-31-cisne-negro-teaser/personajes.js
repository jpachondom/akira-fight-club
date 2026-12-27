// Personajes propios de "El cisne negro". Se registran en KINDS y RASGOS sin tocar los archivos compartidos.
import { THREE, KINDS, mat, tex, persona, loft } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
const az = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const liso = (n, f) => { const t = tex(n, f); t.colorSpace = THREE.NoColorSpace; return t; };
const tinte = (c, o = {}) => mat(0xffffff, { map: liso(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 11; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.18)"; g.fillRect(az(i) * 32, 0, 2, 32); } }), vc: true, rim: .3, ...o });

// Nina: palida, cuello largo, moño tirante, cara fina y cejas preocupadas
const caraN = { ojo: 1.12, mandibula: .84, ancho: .92, boca: .86, gesto: -.6, ceja: 1.25, nariz: .8, sep: 10.4 }, cuerpoN = { ancho: .84, cintura: .9, piernas: 1.12, brazos: 1.06, brazo: .86, pierna: .84, hombros: .96, cabeza: 1.0, pie: .84, mano: .84 };
const pelN = { estilo: "estirado", mono: .088, g: .018, alto: .016 };
const nina = (k, o, r = {}) => { KINDS[k] = { h: 1, long: true, hair: "#4a3024", skin: "#f3d2be", eye: "#5a3a26", brow: "#3c281f", ...o }; RASGOS[k] = { ropa: "liso", tipo: "mujer", pelo: pelN, cara: caraN, cuerpo: cuerpoN, lip: "#c0686a", ...r }; };
nina("cn_nina", { coat: "#d9dbe2", pants: "#eec4c4" }, { manga: "#c9ccd6", zapato: "#e8a8a8", panuelo: null });
nina("cn_espalda", { coat: "#d9dbe2", pants: "#eec4c4" }, { manga: "#c9ccd6", zapato: "#e8a8a8", lip: "#f3d2be" }); // se ve solo por detrás: sin labios bajo el mentón
nina("cn_blanca", { coat: "#f6f3f4", pants: "#f0dcd8" }, { sinManga: true, zapato: "#f0c8c4", lip: "#c85a62", marca: g => ojera(g, "#8fa6c4", .55) });
nina("cn_negra", { coat: "#191820", pants: "#d8b4b0", eye: "#c01c22", skin: "#f8ebe6", brow: "#120e12", hair: "#231a1a" }, { sinManga: true, zapato: "#1a1820", lip: "#9a1a2c", cara: { ...caraN, gesto: 2.0, boca: 1.0 }, marca: g => alas(g) });
nina("cn_otra", { coat: "#25222b", pants: "#1d1b22", brow: "#1e1412" }, { manga: "#25222b", zapato: "#121015", pelo: { estilo: "largo", g: .038, alto: .04 }, lip: "#a03a44", capas: [{ color: "#2a2731", largo: .40, grosor: .026, cuello: "#3a3642", solapa: "#1d1b22" }], cara: { ...caraN, gesto: 2.2 } });
nina("cn_calle", { coat: "#e2b2b8", pants: "#cfd0d8" }, { manga: "#e2b2b8", zapato: "#6a5a5c", capas: [{ color: "#e6bac0", largo: .50, grosor: .03, cuello: "#f4eee8", solapa: "#d8a4ac" }], bufanda: "#f6f2ee" });
KINDS.cn_lily = { h: 1, long: true, coat: "#2c2934", pants: "#3a3642", hair: "#32201a", skin: "#dba27c", eye: "#4a5a34", brow: "#241814" };
RASGOS.cn_lily = { ropa: "liso", tipo: "mujer", sinManga: true, zapato: "#e2b09c", lip: "#b84a4c", aros: "#d8b050", pelo: { estilo: "largo", g: .062, alto: .055, onda: .02 }, cara: { ojo: 1.2, mandibula: 1.08, ancho: 1.06, boca: 1.2, gesto: 3, ceja: 1.5, oreja: .6 }, cuerpo: { ancho: 1.0, piernas: 1.0, hombros: 1.05, cabeza: 1.0 } };
KINDS.cn_ballet = { ...KINDS.cn_blanca, hair: "#6a4a34", skin: "#eec6a8" }; RASGOS.cn_ballet = { ...RASGOS.cn_blanca, cara: { ojo: .95, mandibula: 1.0, gesto: 1 } };

const EY = 32, EX = 10.4; // centro de los ojos en la cara de 64 px
function ojera(g, c, a) { g.globalAlpha = a; g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(32 + s * EX, EY - 1, 7.6, 9.4, 0, 0, 7); g.ellipse(32 + s * EX, EY, 5.4, 7.2, 0, 0, 7); g.fill("evenodd"); } g.globalAlpha = 1; }
// maquillaje de cisne negro: plumas pintadas que salen del ojo hacia la sien, con el ojo libre
function alas(g) { for (const s of [-1, 1]) { const x = v => 32 + s * v; g.fillStyle = "#15131c"; g.beginPath(); g.moveTo(x(3.2), 38); g.quadraticCurveTo(x(3.5), 25, x(10), 21.5); g.lineTo(x(28), 11); g.lineTo(x(24.5), 18); g.lineTo(x(30), 17); g.lineTo(x(25), 24); g.lineTo(x(30), 25); g.lineTo(x(23), 31); g.quadraticCurveTo(x(17), 41, x(10), 40.6); g.quadraticCurveTo(x(5), 40, x(3.2), 38); g.ellipse(x(EX), EY, 5.3, 7, 0, 0, 7); g.fill("evenodd");
    g.strokeStyle = "#aab4c8"; g.lineWidth = .8; for (const [a, b, c, d] of [[13, 23, 25, 14.5], [16, 26, 26.5, 19.5], [17, 30, 25, 26]]) { g.beginPath(); g.moveTo(x(a), b); g.lineTo(x(c), d); g.stroke(); } } }

// tutú de plato: tres capas de tul con borde ondulado
export function tutu(p, c1, c2, r = .50) {
  const g = p.children[0], s = p.userData.s, o = new THREE.Group(); g.add(o); o.position.y = .985 * s;
  const m1 = mat(0xffffff, { map: tulT(c1), side: THREE.DoubleSide }), m2 = mat(0xffffff, { map: tulT(c2), side: THREE.DoubleSide });
  [[r, .015, -.012, m1], [r * .94, -.02, -.055, m2], [r * .84, -.05, -.105, m1]].forEach(([R, y0, y1, m], k) => { const N = 44, pos = [], uv = [], idx = [], F = [[.10, y0 + .02], [R * .55, y0 + .018], [R, y1]];
    F.forEach(([q, y], f) => { for (let j = 0; j <= N; j++) { const a = j / N * Math.PI * 2, w = j % 2 ? 1 : -1; pos.push(Math.sin(a) * q * (1 + (f === 2 ? w * .03 : 0)), y + (f ? w * .014 * f : 0), Math.cos(a) * q); uv.push(j / N * 11, f / 2); } });
    for (let f = 0; f < 2; f++) for (let j = 0; j < N; j++) { const a = f * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx); G.computeVertexNormals(); const t = new THREE.Mesh(G, m); t.position.y = -k * .004; o.add(t); });
  p.userData.tutu = o; return o;
}
const tulT = c => liso(64, g => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,.13)" : "rgba(255,255,255,.22)"; g.fillRect(i * 4, 0, 2, 64); } g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0, 0, 64, 5); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 58, 64, 6); });
export const pluma = (padre, m, L = .16, w = .035) => loft(padre, [[0, .004, .004], [L * .25, w * .8, .007], [L * .6, w, .007], [L * .9, w * .55, .005], [L, .003, .003]], m, { lados: 4 });
// tocado de plumas a los lados de la cabeza
function plumas(p, c) { const h = p.userData.head, m = tinte(c); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const f = pluma(h, m, .17 - i * .008, .036); f.position.set(q * (.150 + (i % 2) * .008), .355 - i * .034, .055 - i * .022); f.rotation.set(-.55 - i * .10, 0, -q * (.10 + i * .04)); } }
function corona(p) { const h = p.userData.head, m = mat(0xb8bccb, { vc: true, emis: 0x20222c, rim: .8 }), g = mat(0xd22a3a, { emis: 0x400810 }); loft(h, [[.352, .182, .192, .186], [.385, .186, .196, .190]], m, { lados: 14, tapaA: false, tapaB: false });
  for (let i = 0; i < 11; i++) { const a = -1.75 + i * .35, L = .19 - Math.abs(a) * .055, c = loft(h, [[0, .024, .012], [L * .5, .014, .010], [L, .002, .002]], m, { lados: 4 }); c.position.set(Math.sin(a) * .185, .372, Math.cos(a) * .192); c.rotation.set(Math.cos(a) * .16, 0, -Math.sin(a) * .22); if (i % 2) { const b = new THREE.Mesh(new THREE.OctahedronGeometry(.018), g); b.position.set(Math.sin(a) * .197, .372, Math.cos(a) * .204); h.add(b); } } }
// cintas de las zapatillas de punta
function cintas(p, c) { const m = tinte(c), n = p.userData.ficha.cuerpo; for (const q of ["L", "R"]) for (const y of [-.30, -.235]) loft(p.userData["rodilla" + q], [[y * n.piernas - .009, .062 * n.pierna, .067 * n.pierna], [y * n.piernas + .009, .064 * n.pierna, .069 * n.pierna]], m, { lados: 8 }); }
// silueta: la misma figura toda negra (para "su doble")
export function silueta(p, on) { p.traverse(o => { if (!o.isMesh) return; o.userData.m0 ||= o.material; o.material = on ? (silueta.m ||= new THREE.MeshBasicMaterial({ color: 0x0c0a14, side: THREE.DoubleSide, fog: false })) : o.userData.m0; }); }
export const crear = {
  nina: () => { const p = persona("cn_nina"); cintas(p, "#f0b8b8"); tutu(p, "#f0ecee", "#dcd8e0", .40); return p; },
  blanca: () => { const p = persona("cn_blanca"); cintas(p, "#f4d0cc"); tutu(p, "#fbf8fa", "#e2e6f0"); plumas(p, "#f8f6f6"); return p; },
  negra: () => { const p = persona("cn_negra"); cintas(p, "#201d26"); tutu(p, "#1c1a24", "#0f0d14"); corona(p); const g = p.children[0], s = p.userData.s, m = tinte("#24222c"); for (let i = 0; i < 9; i++) { const f = pluma(g, m, .11, .030); f.position.set((-.13 + i * .0325) * s, 1.33 * s, .118 * s); f.rotation.set(.35, 0, -(i - 4) * .20); } return p; },
  // espalda descubierta con la herida; d.herida(k) la dibuja de 0 a 1
  espalda: () => { const p = persona("cn_espalda"), g = p.children[0], s = p.userData.s, B = p.userData.ficha.cuerpo; cintas(p, "#f0b8b8"); tutu(p, "#f0ecee", "#dcd8e0", .40); const piel = mat(0xffffff, { map: liso(4, q => { q.fillStyle = "#f3d2be"; q.fillRect(0, 0, 4, 4); }), vc: true, side: THREE.DoubleSide });
    loft(g, [[1.13, .178 * B.pecho, .12, .124, 0, 2.5], [1.27, .206 * B.pecho, .14, .133, 0, 2.5], [1.40, .218 * B.hombros, .11, .124, 0, 2.6]], piel, { lados: 12, k: s, tapaA: false, tapaB: false, salta: (i, j) => j < 4 || j > 7 });
    const h = new THREE.Group(); g.add(h); const r = mat(0xc22430, { emis: 0x300508 }), r2 = mat(0x8a1420, { emis: 0x200306 }); const L = [[.055, 1.31, .115, .42], [.078, 1.30, .10, .36], [.034, 1.30, .085, .5]].map(([x, y, l, a], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.009, l, .006), i % 2 ? r2 : r); m.position.set(x * s, y * s, -.140 * s); m.rotation.z = a; h.add(m); return m; });
    const f = pluma(h, tinte("#17151d"), .27, .030); f.position.set(.055 * s, 1.30 * s, -.14 * s); p.userData.pluma = f; p.userData.herida = (k, q) => { L.forEach((m, i) => { m.scale.y = Math.max(.01, Math.min(1, k * 1.6 - i * .3)); m.visible = k > i * .19; }); f.visible = q > 0; f.scale.setScalar(Math.max(.01, q)); f.rotation.set(-.55 - .35 * q, 0, .35); }; p.userData.herida(0, 0); return p; },
  calle: () => persona("cn_calle"),
  otra: () => persona("cn_otra"),
  lily: () => { const p = persona("cn_lily"); cintas(p, "#e8b8a4"); return p; },
  ballet: () => { const p = persona("cn_ballet"); tutu(p, "#f4f1f6", "#d8dcea", .46); plumas(p, "#f4f2f2"); return p; },
};
