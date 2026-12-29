// Personajes ORIGINALES de Videoclub64 (no son de ninguna película): Beto, el dependiente; Lila, la clienta; Don Carrete, el casete gigante.
import { THREE, KINDS, mat, tex, persona, box } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
import { bloque, hormigon } from "/estilo3d/texturas.js";
export const pintado = (w, h, f) => { const t = tex(w, f, h); t.colorSpace = THREE.NoColorSpace; return t; };
KINDS.v64_beto = { h: 1, coat: "#f0c02c", pants: "#3c4a72", hair: "#7a3a1c", skin: "#d99a70", eye: "#3a2a1e", brow: "#5a2812" };
RASGOS.v64_beto = { tipo: "flaco", ropa: "camisa", capas: [{ color: "#6a3aa0", cuello: "#6a3aa0", largo: .78, solapa: "#55298a" }], manga: "#f0c02c", zapato: "#e8e2d6", glasses: "redondo", pelo: { estilo: "rizos", g: .075, alto: .07, ruido: .034 }, bigoteTam: 1.1, mustache: "#7a3a1c", cara: { nariz: 1.3, ojo: 1.1, gesto: 1 } };
KINDS.v64_lila = { h: .93, long: true, coat: "#e8648c", pants: "#2e6a70", hair: "#1e2a4a", skin: "#a86c4a", eye: "#2a1a10", brow: "#161c30" };
RASGOS.v64_lila = { tipo: "mujer", ropa: "liso", manga: "#e8648c", zapato: "#f0c02c", lip: "#b04050", pelo: { estilo: "flequillo", g: .05 }, capas: [{ color: "#e8648c", cuello: "#f6e4d0", largo: .6 }] };
// casete gigante con carretes de ojos: abre(k) = párpados 0..1, gira(t)
export function carrete(padre, k = 1) {
  const g = new THREE.Group(); padre.add(g); g.scale.setScalar(k); const negro = mat(0xffffff, { map: hormigon("#5a5470") }), osc = mat(0x2a2636);
  bloque(g, 6, 3.7, 1, negro, 0, 1.85, 0, 2); bloque(g, 5.2, 2.7, .12, osc, 0, 2.05, .5, 1);
  const et = pintado(256, 64, c => { c.fillStyle = "#f7d22c"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#6a3aa0"; c.fillRect(0, 50, 256, 14); c.font = "900 38px Titular"; c.textAlign = "center"; c.fillStyle = "#1a1620"; c.fillText("VIDEOCLUB 64", 128, 41, 240); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .85), new THREE.MeshBasicMaterial({ map: et, fog: false })); p.position.set(0, 2.88, .58); g.add(p);
  const ojos = [-1, 1].map(s => { const o = new THREE.Group(); o.position.set(s * 1.25, 1.65, .58); g.add(o); const d = (r, m, z) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .08, 16), m); x.rotation.x = Math.PI / 2; x.position.z = z; o.add(x); return x; };
    const bl = new THREE.MeshBasicMaterial({ color: 0xfdf6e0, fog: false }), rueda = new THREE.Group(); d(.78, bl, 0); o.add(rueda); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; box(rueda, .16, .24, .1, osc, Math.sin(a) * .62, Math.cos(a) * .62, .05).rotation.z = -a; } d(.30, new THREE.MeshBasicMaterial({ color: 0xc02434, fog: false }), .07); d(.15, new THREE.MeshBasicMaterial({ color: 0x140a10, fog: false }), .1); return { o, rueda }; });
  const boca = new THREE.Group(); boca.position.set(0, .62, .6); g.add(boca); bloque(boca, 4.6, .5, .14, mat(0x8a82a4), 0, -.2, 0, 1); for (let i = 0; i < 9; i++) box(boca, .2, .2, .1, mat(0xf4eee0), -1.8 + i * .45, -.52, 0);
  g.userData = { abre: q => ojos.forEach(e => { e.o.scale.y = Math.max(.04, q); }), gira: t => ojos.forEach((e, i) => { e.rueda.rotation.z = t * (i ? 2 : -2); }), boca: q => { boca.rotation.x = -q * .9; boca.position.y = .62 + q * .2; } }; return g;
}
export const crear = { beto: () => persona("v64_beto"), lila: () => persona("v64_lila") };
