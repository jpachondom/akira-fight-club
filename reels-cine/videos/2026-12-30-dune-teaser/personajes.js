// Personajes ORIGINALES (no son de ninguna película): Ilán, el viajero; Nur, la cartógrafa; la Manta de piedra.
import { THREE, KINDS, mat, tex, persona, loft } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
import { roca } from "/estilo3d/texturas.js";
export const pintado = (w, h, f) => { const t = tex(w, f, h); t.colorSpace = THREE.NoColorSpace; return t; };
const cara = { nariz: 1.2, ojo: 1.25, gesto: -.6 };
KINDS.v64_ilan = { h: 1, coat: "#2f7a78", pants: "#5a4030", hair: "#6a3418", skin: "#b87a50", eye: "#ffb81c", brow: "#4a2210" };
RASGOS.v64_ilan = { tipo: "hombre", ropa: "liso", manga: "#2f7a78", bota: true, zapato: "#3a241a", faja: "#c8402c", capas: [{ color: "#d8ac68", cuello: "#c8402c", largo: .40, grosor: .03, solapa: "#b88848" }], pelo: { estilo: "corto" }, cara };
KINDS.v64_nur = { h: .94, long: true, coat: "#8a3a5a", pants: "#4a3a5a", hair: "#2a1a14", skin: "#8a5638", eye: "#2a1a10", brow: "#1a100c" };
RASGOS.v64_nur = { tipo: "mujer", ropa: "liso", manga: "#8a3a5a", bota: true, zapato: "#3a241a", lip: "#a04848", pelo: { estilo: "melena" }, capas: [{ color: "#e8d4a8", cuello: "#3a8a8a", largo: .42, grosor: .028 }] };
const turbante = (p, c, c2) => { const h = p.userData.head, m = mat(new THREE.Color(c), { vc: true, rim: .3 }), m2 = mat(new THREE.Color(c2), { vc: true, rim: .3 }); [[.285, .215, 0, .10], [.345, .222, .012, -.12], [.40, .20, 0, .14]].forEach(([y, r, z, a], i) => { const o = loft(h, [[-.035, r * .9, r * .95], [0, r, r * 1.06], [.04, r * .97, r * 1.02], [.065, r * .8, r * .85]], i % 2 ? m2 : m, { lados: 12 }); o.position.set(0, y, z); o.rotation.z = a; }); loft(h, [[.42, .17, .18], [.49, .11, .12], [.52, .02, .02]], m, { lados: 12 }); const t = loft(h, [[-.42, .03, .012], [-.2, .06, .02], [0, .035, .02]], m2, { lados: 6 }); t.position.set(.17, .30, -.12); t.rotation.z = .12; };
// velo que cubre boca, mandíbula y cuello, unido al turbante por los lados
const velo = (p, c, c2) => { const h = p.userData.head, m = mat(new THREE.Color(c), { vc: true, rim: .3, side: THREE.DoubleSide }), m2 = mat(new THREE.Color(c2), { vc: true, rim: .3 }); loft(h, [[-.10, .15, .15], [-.03, .19, .20], [.05, .212, .228], [.12, .216, .236], [.150, .208, .226]], m, { lados: 14, tapaA: false, tapaB: false }); loft(h, [[-.13, .17, .17], [-.09, .20, .20], [-.04, .19, .195]], m2, { lados: 12 }); loft(h, [[.14, .205, .06, .225], [.22, .212, .02, .23], [.30, .214, .02, .23]], m2, { lados: 14, tapaA: false, tapaB: false, salta: (i, j) => j < 3 || j > 10 }); };
// Manta de piedra: raya gigante que nada bajo la arena. aleteo(f) mueve las alas; abre(k) enciende los ojos.
export function manta(padre, k = 1) {
  const g = new THREE.Group(); padre.add(g); g.scale.setScalar(k); const NU = 18, NV = 7, P = [], U = [], I = [], W = 2 * (NV + 1);
  for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, a = Math.abs(u), fr = 2.0 * (1 - a ** 2.2) - .5 * a, at = -2.1 * (1 - a) ** .8 - .5 * a; for (const s of [1, -1]) for (let j = 0; j <= NV; j++) { const v = j / NV; P.push(u * 5, s * (s > 0 ? .85 : .5) * (1 - a) ** .7 * Math.sin(Math.PI * Math.min(1, v * .9 + .05)) + .02 * s, fr + (at - fr) * v); U.push(u * 2.5, v * 1.5); } }
  for (let i = 0; i < NU; i++) for (const s of [0, 1]) for (let j = 0; j < NV; j++) { const a = i * W + s * (NV + 1) + j, b = a + W; s ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); const pi = mat(0xffffff, { map: roca("#a89078", "#5a4a50"), side: THREE.DoubleSide, rim: .4 }); g.add(new THREE.Mesh(G, pi));
  const cola = new THREE.Mesh(new THREE.ConeGeometry(.22, 4.5, 6), pi); cola.rotation.x = -Math.PI / 2; cola.position.set(0, 0, -4); g.add(cola);
  const luzM = new THREE.MeshBasicMaterial({ color: 0x5ff0d8, fog: false }), ojos = [-1, 1].map(s => { const o = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), luzM); o.position.set(s * 1.05, .30, 1.72); g.add(o); const c = new THREE.Mesh(new THREE.ConeGeometry(.2, 1.1, 6), pi); c.rotation.x = Math.PI / 2; c.position.set(s * .7, -.05, 2.3); g.add(c); return o; });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.SphereGeometry(.13 - i * .015, 6, 5), luzM); r.position.set(s * (.5 + i * .55), .86 - i * .10, .2 - i * .15); r.scale.y = .5; g.add(r); }
  const y0 = P.filter((_, i) => i % 3 === 1);
  g.userData = { abre: q => ojos.forEach(o => o.scale.set(1, Math.max(.05, q), 1)), aleteo: f => { const p = G.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.abs(p.getX(i)) / 5; p.setY(i, y0[i] + 1.5 * a * a * Math.sin(f - a * 1.2)); } p.needsUpdate = true; G.computeVertexNormals(); } }; return g;
}
export const crear = { ilan: () => { const p = persona("v64_ilan"); turbante(p, "#c8402c", "#a83224"); velo(p, "#c8402c", "#a83224"); return p; }, nur: () => { const p = persona("v64_nur"); turbante(p, "#3a8a8a", "#2c7072"); return p; } };
