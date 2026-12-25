// Personajes propios de "El joven manos de tijera". Se registran en KINDS y RASGOS sin tocar los archivos compartidos.
import { THREE, KINDS, mat, tex, persona, loft } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
const liso = f => { const t = tex(32, f); t.colorSpace = THREE.NoColorSpace; return t; };
const cinta = c => mat(0xffffff, { map: liso(g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(0, 0, 32, 5); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 26, 32, 6); }), vc: true, rim: .3 });
let M = null; const mats = () => M ||= {
  acero: mat(0xffffff, { map: liso(g => { const d = g.createLinearGradient(0, 0, 32, 0); d.addColorStop(0, "#8d98a8"); d.addColorStop(.35, "#eef3f8"); d.addColorStop(.55, "#b4bfcc"); d.addColorStop(1, "#dfe6ee"); g.fillStyle = d; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(9, 0, 2, 32); }), vc: true, rim: .5, emis: 0x20242a }),
  plata: mat(0xc4cad2, { emis: 0x202226 }), negro: cinta("#26242c"), cuero: cinta("#3a363f") };

KINDS.mdt_edward = { coat: "#1d1b23", pants: "#1b1a21", hair: "#15121b", h: 1.0, skin: "#eee4e0", eye: "#2c211e", brow: "#1c161c" };
RASGOS.mdt_edward = { ropa: "liso", manga: "#211f28", zapato: "#121116", bota: true, lip: "#8c5a62",
  pelo: { estilo: "revuelto", g: .035, alto: .05, ruido: .03, borde: [[0, .345], [28, .34], [50, .27], [70, .17], [90, .15], [120, .07], [180, .02]] },
  tipo: "flaco", cara: { mandibula: .98, menton: 1.0, nariz: .8, ojo: 1.12, ceja: 1.3, boca: .82, gesto: -1.6, parpado: 0, sep: 10.8 },
  cuerpo: { piernas: 1.05, hombros: .97, mano: .88 },
  // ojeras violeta y cicatrices finas
  marca: (g) => { const l = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    for (const s of [-1, 1]) { g.strokeStyle = "rgba(96,66,92,.55)"; g.lineWidth = 2; g.beginPath(); g.arc(32 + s * 10.8, 32.5, 7.2, .3, 2.84); g.stroke(); }
    const k = "#a8676c"; l(k, 1.1, [12, 41], [18, 46]); l(k, 1.1, [47, 39], [52, 44]); l(k, 1, [38, 55], [42, 58]); l(k, 1, [21, 20], [24, 25]); } };
KINDS.mdt_inventor = { coat: "#6a3a34", lap: "#4e2a28", shirt: "#efe6d2", pants: "#4a4038", hair: "#eceae4", h: 1.0, skin: "#e6bd9c", brow: "#dcd8d0" };
RASGOS.mdt_inventor = { ropa: "traje", tie: "#3f5a4c", manga: "#8a6a4c", capas: [{ color: "#8a6a4c", largo: .42, grosor: .026, cuello: "#7a5a40", solapa: "#7a5a40" }], bigote: "#eceae4", bigoteTam: .9,
  pelo: { estilo: "entradas", g: .055, alto: .07, ruido: .04 }, tipo: "viejo", cara: { ancho: .95, mandibula: .9, gesto: 1.6 }, cuerpo: { piernas: 1.18, ancho: .94, panza: .15 } };
KINDS.mdt_peg = { coat: "#b79bc6", pants: "#b79bc6", hair: "#a05a3c", h: .95, dress: true, long: true, skin: "#f0c6a8", eye: "#4a6a5a" };
RASGOS.mdt_peg = { vuelo: .72, faja: "#8f74a4", ruedo: "#a489b4", manga: "#b79bc6", aros: "#f0ece0", calceta: "#e8cdb8", zapato: "#8f74a4", pelo: { estilo: "melena", g: .05, alto: .06 }, tipo: "mujer", cara: { ancho: 1.05, mandibula: 1.12, gesto: 2.4 }, cuerpo: { ancho: 1.1, cadera: 1.06, piernas: .92 } };
KINDS.mdt_kim = { coat: "#f0ece6", pants: "#f0ece6", hair: "#dba868", h: .95, dress: true, long: true, skin: "#f2cbb0", eye: "#5a3c28" };
RASGOS.mdt_kim = { vuelo: 1.12, faja: "#d8d2dc", ruedo: "#dcd6e0", cuelloBlanco: false, zapato: "#e8e2dc", pelo: { estilo: "largo", g: .042, alto: .05 }, tipo: "mujer", cara: { ojo: 1.1, mandibula: .9, ancho: .96 }, cuerpo: { ancho: .9, piernas: 1.12, cabeza: .97 } };
KINDS.mdt_nina = { coat: "#e6c4cc", pants: "#e6c4cc", hair: "#a8683c", h: .64, dress: true, long: true, skin: "#f2c8a8", eye: "#4a3a2c" };
RASGOS.mdt_nina = { vuelo: .95, cuelloBlanco: "#f6f0ea", ruedo: "#f6f0ea", zapato: "#c87a84", moño: "#c87a84", moñoY: .42, pelo: { estilo: "melena", g: .04 }, tipo: "nino" };
const vecina = (n, coat, hair, extra = {}) => { KINDS["mdt_" + n] = { coat, pants: coat, hair, h: .94, dress: true, long: true, skin: extra.skin || "#efc3a2" }; RASGOS["mdt_" + n] = { vuelo: .95, sinManga: true, faja: extra.faja || "#f0ece0", aros: extra.aros || "#e8c050", pelo: { estilo: "estirado", g: .022, alto: .03 }, tipo: "mujer", cara: { ...(extra.cara || {}) }, cuerpo: extra.cuerpo || {} }; };
vecina("vecA", "#d98a5a", "#b8482c", { cara: { boca: 1.2, ancho: .94, mandibula: .9 }, cuerpo: { ancho: .9, piernas: 1.14 } });
vecina("vecB", "#8fb8a4", "#e2c478", { cuerpo: { ancho: 1.24, fondo: 1.24, piernas: .82, brazo: 1.25 }, cara: { ancho: 1.1, mandibula: 1.2 } });
vecina("vecC", "#d8899a", "#4a3430", { faja: "#8a4a5a", cara: { nariz: 1.8 }, cuerpo: { hombros: .95, piernas: 1.0 } });

// ---------- tijeras: cinco hojas largas en abanico. abre = 0 cerradas .. 1 abiertas ----------
const HOJAS = [[.25, .050, .62, .024], [.47, .030, .20, .030], [.53, .004, .02, .030], [.45, -.024, -.18, .027], [.33, -.046, -.40, .023]];
function tijeras(mano, q) {
  const m = mats(); mano.children.forEach(c => c.visible = false);
  const g = new THREE.Group(); mano.add(g); loft(g, [[-.07, .036, .062], [-.02, .044, .066], [.05, .046, .054]], m.negro, { lados: 8 });
  const hojas = HOJAS.map(([L, z, a, w], i) => { const h = new THREE.Group(); h.position.set((i % 2 - .5) * .018, -.05, z); g.add(h);
    const b = loft(h, [[-L, .002, .002], [-L * .62, .0045, w * .72], [-L * .16, .008, w], [0, .009, w * .6]], m.acero, { lados: 4, uv: (p, j, k) => [k / 4, j / 3] });
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .03, 6), m.plata); t.rotation.z = Math.PI / 2; t.position.y = -L * .13; h.add(t);
    if (i === 1 || i === 3) { const o = new THREE.Mesh(new THREE.TorusGeometry(.034, .010, 5, 10), m.plata); o.rotation.y = Math.PI / 2; o.position.set(-q * .012, .02, Math.sign(a) * .032); h.add(o); }
    return [h, a, i]; });
  const pon = (abre = .6, vibra = 0) => hojas.forEach(([h, a, i]) => { h.rotation.x = -a * (.35 + abre * .9) + (i % 2 ? 1 : -1) * vibra; });
  pon(); return pon;
}
// pelo disparado: mechones curvos y gruesos que nacen del cráneo en capas (corona, costados, nuca y chasquilla)
const az = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function melenaDisparada(hd) {
  const peloM = mat(0xffffff, { map: liso(g => { g.fillStyle = "#19171d"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 12; i++) { g.fillStyle = i % 3 ? "#0e0d11" : "#38343f"; g.fillRect(az(i) * 32, 0, 2, 32); } }), vc: true, rim: .5 });
  const up = new THREE.Vector3(0, 1, 0); let n = 0;
  const mechon = (an, y, elev, L, r, curva = .05) => { n++; const s = Math.sin(an), c = Math.cos(an), ry = Math.sqrt(Math.max(.02, 1 - ((y - .2) / .27) ** 2)), e = elev + (az(n) - .5) * .35, a = an + (az(n + 50) - .5) * .4; L *= .82 + az(n + 9) * .4;
    const o = loft(hd, [[-.03, r, r * .8], [L * .3, r * .95, r * .75, r * .75, curva * .25], [L * .65, r * .6, r * .5, r * .5, curva * .6], [L, .003, .003, .003, curva * 1.5]], peloM, { lados: 5, ao: q => .72 + .5 * Math.max(0, q[1]) / L });
    o.position.set(s * .145 * ry, y, c * .15 * ry - .005); const dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); o.quaternion.setFromUnitVectors(up, dir); o.rotateY(az(n + 3) * 6.28); };
  const anillo = (N, a0, a1, y, elev, L, r) => { for (let i = 0; i < N; i++) mechon(a0 + (a1 - a0) * (i + .5) / N, y, elev, L, r); };
  anillo(6, 0, 6.28, .41, 1.3, .24, .050); anillo(12, 0, 6.28, .385, .95, .25, .050); anillo(15, .5, 5.78, .325, .48, .24, .048);
  anillo(14, .95, 5.33, .25, .05, .22, .046); anillo(12, 1.3, 4.98, .16, -.4, .21, .043); anillo(10, 1.65, 4.63, .07, -.95, .20, .040);
  // chasquilla: puntas cortas que caen sobre la frente sin tapar los ojos
  [[-.62, .16], [-.28, .10], [.10, .13], [.45, .15], [.74, .17]].forEach(([a, L], i) => { const o = loft(hd, [[-.02, .030, .018], [L * .5, .022, .013], [L, .002, .002]], peloM, { lados: 5 }); o.position.set(Math.sin(a) * .165, .375, Math.cos(a) * .165); o.quaternion.setFromUnitVectors(up, new THREE.Vector3(Math.sin(a) * .35 + (i % 2 ? .25 : -.2), -.9, Math.cos(a) * .32).normalize()); });
}
export function edward() {
  const p = persona("mdt_edward"), d = p.userData, m = mats(), g = p.children[0], B = d.ficha.cuerpo, H = B.hombros, mx = (a, b, u) => a + (b - a) * u;
  // mismas medidas del torso que usa el motor, para que las correas queden pegadas al cuerpo con cualquier molde
  const R = [[.76, .165 * B.cadera, .11, .115], [.86, .168 * B.cadera, .115, .118], [1.0, .150 * B.cintura, .112, .105], [1.17, .182 * B.pecho * mx(1, H, .5), .128, .118], [1.27, .202 * B.pecho * mx(1, H, .7), .132, .124], [1.40, .216 * H, .108, .115]];
  const en = y => { let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++; const u = (y - R[i][0]) / (R[i + 1][0] - R[i][0]); return [1, 2, 3].map(k => R[i][k] + (R[i + 1][k] - R[i][k]) * u + .008); };
  // correas del traje con hebillas
  [[.80, 0], [.92, .03], [1.02, -.035], [1.12, .035], [1.22, -.03], [1.33, 0]].forEach(([y, x], i) => { const h = i === 1 ? .022 : .014; loft(g, [[y - h, ...en(y - h), 0, 2.5], [y + h, ...en(y + h), 0, 2.5]], m.cuero, { lados: 12 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(.036, .034, .014), m.plata); b.position.set(x, y, en(y)[1] + .003); g.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(.018, .016, .016), m.negro); c.position.copy(b.position); c.position.z += .001; g.add(c); });
  loft(g, [[1.40, .10, .10, .11], [1.47, .088, .09, .10], [1.55, .078, .08, .088]], m.cuero, { lados: 12, tapaB: false }); // cuello alto
  const n = B.brazo, an = B.pierna;
  for (const q of ["L", "R"]) { for (const y of [-.10, -.19, -.27]) loft(d["arm" + q], [[y * B.brazos - .012, .064 * n + .006, .070 * n + .006], [y * B.brazos + .012, .064 * n + .006, .070 * n + .006]], m.cuero, { lados: 8 }); for (const y of [-.08, -.17, -.25]) loft(d["codo" + q], [[y * B.brazos - .012, .050 * n + .007, .054 * n + .007], [y * B.brazos + .012, .050 * n + .007, .054 * n + .007]], m.cuero, { lados: 8 });
    for (const y of [-.10, -.26]) loft(d["pierna" + q], [[y * B.piernas - .014, .086 * an + .007, .093 * an + .007], [y * B.piernas + .014, .087 * an + .007, .094 * an + .007]], m.cuero, { lados: 8 }); }
  melenaDisparada(d.head);
  const a = tijeras(d.manoL, -1), b = tijeras(d.manoR, 1); d.tijeras = (x, v = 0) => { a(x, v); b(x, -v); }; d.tijeraL = a; d.tijeraR = b; d.manoBase = B.mano;
  return p;
}
// peinados exagerados de las vecinas: antes (pelo inflado común) y después (escultura)
export function vecinaCon(n) {
  const p = persona("mdt_" + n), hd = p.userData.head, c = KINDS["mdt_" + n].hair, m = mat(0xffffff, { map: liso(g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,.22)" : "rgba(255,255,255,.2)"; g.fillRect(0, i * 3.6, 32, 1.5); } }), vc: true, rim: .2 });
  const antes = new THREE.Group(), des = new THREE.Group(); hd.add(antes, des);
  loft(antes, [[.10, .17, .02, .19], [.2, .215, .03, .23], [.32, .215, .17, .23], [.42, .18, .17, .19], [.5, .09, .09, .1]], m, { lados: 10 });
  const base = () => loft(des, [[.12, .165, .02, .185], [.24, .182, .05, .20], [.34, .178, .185, .195], [.42, .14, .15, .16]], m, { lados: 10 });
  base();
  if (n === "vecA") { const pts = 5; for (let i = 0; i < pts; i++) { const o = loft(des, [[0, .15 - i * .022, .15 - i * .022], [.05, .17 - i * .024, .17 - i * .024], [.10, .13 - i * .022, .13 - i * .022]], m, { lados: 8 }); o.position.set(Math.sin(i * 1.3) * .035, .38 + i * .085, Math.cos(i * 1.3) * .02); o.rotation.z = .16 * (i % 2 ? 1 : -1); } }
  if (n === "vecB") { for (const q of [-1, 1]) { const o = loft(des, [[0, .09, .09], [.14, .12, .10], [.30, .07, .07], [.42, .015, .015]], m, { lados: 7 }); o.position.set(q * .09, .34, 0); o.rotation.z = -q * .62; } }
  if (n === "vecC") { const o = loft(des, [[0, .16, .16], [.12, .19, .14], [.24, .23, .11], [.32, .25, .06]], m, { lados: 8 }); o.position.set(.03, .34, -.01); o.rotation.z = -.30; }
  p.userData.peinado = k => { antes.visible = !k; des.visible = !!k; }; p.userData.peinado(1); return p;
}
export const crear = { edward, inventor: () => persona("mdt_inventor"), peg: () => { const p = persona("mdt_peg"), hd = p.userData.head, m = mat(0xffffff, { map: liso(g => { g.fillStyle = "#a489b4"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#8f74a4"; g.fillRect(0, 22, 32, 10); }), vc: true }); const h = loft(hd, [[0, .135, .135], [.085, .125, .125], [.10, .10, .10]], m, { lados: 10 }); h.position.set(0, .43, -.03); h.rotation.x = -.12;
    const b = loft(p.userData.manoL, [[-.42, .05, .15], [-.22, .06, .16], [-.18, .03, .10], [-.10, .012, .03]], m, { lados: 6 }); return p; },
  kim: () => persona("mdt_kim"), nina: () => persona("mdt_nina"), vecA: () => vecinaCon("vecA"), vecB: () => vecinaCon("vecB"), vecC: () => vecinaCon("vecC") };
