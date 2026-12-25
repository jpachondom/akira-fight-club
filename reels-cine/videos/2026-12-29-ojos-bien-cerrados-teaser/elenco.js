// Elenco de "Ojos bien cerrados" (familia actores, N64/PS1). Agrega fichas propias a KINDS/RASGOS sin tocar los archivos compartidos.
// crear(tipo) devuelve una persona() con capa, capucha y máscara ya puestas si corresponde. Referencias de ropa y silueta, no caras de actores.
import { THREE, mat, tex, persona, loft, KINDS } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";

const abrigo = { color: "#343a4c", largo: .36, grosor: .034, cuello: "#3e4559", solapa: "#454d63" };
const caraBill = { mandibula: 1.02, ceja: 2.1, menton: .5 };
const peloBill = { estilo: "lado", alto: .05, g: .026, ruido: .006 };
Object.assign(KINDS, {
  ewsMedico: { coat: "#262a38", lap: "#1c202c", shirt: "#f0ece2", tie: "#6a2a34", pants: "#262a38", hair: "#33221a", hl: "side", h: 1, eye: "#3a4a3a" },
  ewsMedicoCasa: { coat: "#e6e6ea", shirt: "#e6e6ea", pants: "#3a4058", hair: "#33221a", hl: "side", h: 1, eye: "#3a4a3a" },
  ewsMedicoFrac: { coat: "#20222c", lap: "#15161e", shirt: "#f4f0e8", pants: "#20222c", hair: "#33221a", hl: "side", h: 1, eye: "#3a4a3a" },
  ewsEsposa: { coat: "#7a94c0", shirt: "#7a94c0", pants: "#6c86b4", hair: "#b8875a", hl: "part", h: 1.0, long: true, skin: "#efcdb6", eye: "#3a6a8a", lip: "#b05048" },
  ewsPianista: { coat: "#e8dfca", lap: "#d6cbb0", shirt: "#ffffff", pants: "#23232c", hair: "#5a3a22", hl: "side", h: 1.03, eye: "#3a2a1e" },
  ewsTendero: { coat: "#7a3038", lap: "#c0954a", shirt: "#d8cdb4", pants: "#4a4658", hair: "#8a857c", hl: "receding", h: 1.02, eye: "#2a2018", brow: "#5a544c" },
  ewsGuardia: { coat: "#2c303a", lap: "#22252e", shirt: "#f0ece4", tie: "#14141a", pants: "#2c303a", hair: "#1c1816", hl: "side", h: 1.08 },
  ewsCapa: { coat: "#1e2028", pants: "#1e2028", hair: "#1a1614", hl: "side", h: 1 },
});
// Moldes de la caricatura de Up (GUIA_3D sección 2): cada quien con silueta distinta en su escena.
Object.assign(RASGOS, {
  ewsMedico: { tipo: "hombre", ropa: "traje", capas: [abrigo], manga: "#343a4c", pelo: peloBill, cara: caraBill, cuerpo: { piernas: 1.1 } },
  ewsMedicoCasa: { tipo: "hombre", ropa: "camisa", pelo: peloBill, cara: caraBill, cuerpo: { piernas: 1.1 } },
  ewsMedicoFrac: { tipo: "hombre", ropa: "traje", moñito: true, tie: null, pelo: { estilo: "calvo" }, guante: "#e9e6de", cara: { ...caraBill, bulbo: .02 }, cuerpo: { piernas: 1.1 } },
  ewsEsposa: { tipo: "mujer", ropa: "liso", capas: [{ color: "#a83e4c", largo: .34, grosor: .026, cuello: "#8e2f3e", solapa: "#c05a62" }], manga: "#a83e4c", glasses: "redondo", montura: "#6a4a2a", lente: .05, lenteX: .06, grosorLente: .009, pelo: { estilo: "melena", ruido: .03, g: .06, alto: .07, raya: .06, borde: [[0, .37], [22, .33], [44, .25], [60, .02], [75, -.14], [180, -.18]] }, cuerpo: { piernas: 1.05 } },
  ewsPianista: { tipo: "ancho", ropa: "traje", moñito: true, manga: "#e8dfca", pelo: { estilo: "revuelto", ruido: .012, alto: .05 }, cara: { sombraBarba: .35, gesto: 2 }, cuerpo: { panza: .8, piernas: 1.08 } },
  ewsTendero: { tipo: "viejo", ropa: "traje", tie: null, manga: "#7a3038", capas: [{ color: "#7a3038", largo: .30, grosor: .03, cuello: "#c0954a", solapa: "#c0954a" }], barba: "#8a857c", barbaLargo: .06, bigote: "#7c766c", bigoteTam: 1.6, pelo: { estilo: "selva", ruido: .024, g: .045, alto: .03, borde: [[0, .375], [30, .37], [50, .28], [66, .1], [90, .0], [180, -.05]] }, cara: { gesto: 1 } },
  ewsGuardia: { tipo: "fuerte", ropa: "traje" },
  ewsCapa: { tipo: "hombre", ropa: "liso", pelo: { estilo: "calvo" }, guante: "#14141a", cara: { bulbo: .02 }, cuerpo: { piernas: 1.1 } },
});

const T = (map, o = {}) => mat(0xffffff, { map, ...o });
const sinColor = t => { t.colorSpace = THREE.NoColorSpace; return t; };
const memo = {}, una = (k, f) => memo[k] ||= f();

// ---------- máscaras venecianas: cáscara curva con ojos calados (se ve parpadear a quien la lleva) ----------
const DIS = {
  bill:  { base: "#efe4cc", luz: "#fff8e6", linea: "#b8893a", labio: "#b4574c", filigrana: true },
  oro:   { base: "#cf9c3e", luz: "#f6d788", linea: "#74481a", labio: "#8a5a20", filigrana: true },
  plata: { base: "#a9b4c4", luz: "#eef4fb", linea: "#4a5872", labio: "#5a6884", filigrana: true },
  blanca:{ base: "#ece8e0", luz: "#ffffff", linea: "#8c8a94", labio: "#8a3a40", lagrima: "#3a5a9a" },
  roja:  { base: "#b8342e", luz: "#e87058", linea: "#e0b050", labio: "#5a1414", filigrana: true },
  mitad: { base: "#efe6d2", luz: "#fff8e8", linea: "#2a2430", labio: "#2a2430", mitad: "#3b3550" },
  azul:  { base: "#3f62a0", luz: "#88aee0", linea: "#e6c468", labio: "#e6c468", filigrana: true },
  dama:  { base: "#f4ead8", luz: "#ffffff", linea: "#c8983c", labio: "#b02c3a", filigrana: true, rubor: true },
};
const pintaMascara = d => una("m" + d, () => sinColor(tex(128, g => { const D = DIS[d], W = 128, el = (c, x, y, a, b, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }, cu = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(...p.slice(2)); g.stroke(); };
  g.fillStyle = D.base; g.fillRect(0, 0, W, W); if (D.mitad) { g.fillStyle = D.mitad; g.fillRect(64, 0, 64, W); }
  const gr = g.createRadialGradient(58, 40, 4, 64, 60, 76); gr.addColorStop(0, D.luz + "cc"); gr.addColorStop(.5, D.luz + "22"); gr.addColorStop(1, "rgba(30,14,10,.5)"); g.fillStyle = gr; g.fillRect(0, 0, W, W);
  if (D.rubor) for (const s of [-1, 1]) { g.globalAlpha = .28; el("#d8504a", 64 + s * 32, 80, 11, 7); g.globalAlpha = 1; }
  for (const s of [-1, 1]) { const x = 64 + s * 19.5; el(D.linea, x, 53, 14.5, 15);
    if (D.filigrana) { cu(D.linea, 3, 64 + s * 6, 34, 64 + s * 20, 6, 64 + s * 48, 12, 64 + s * 44, 30); cu(D.linea, 2.4, 64 + s * 44, 30, 64 + s * 40, 38, 64 + s * 30, 32, 64 + s * 36, 25); cu(D.linea, 2.4, 64 + s * 44, 66, 64 + s * 56, 78, 64 + s * 40, 98, 64 + s * 30, 90); el(D.linea, 64 + s * 28, 21, 2.6, 2.6); } }
  if (D.filigrana) { g.fillStyle = D.linea; g.beginPath(); g.moveTo(64, 12); g.lineTo(71, 24); g.lineTo(64, 38); g.lineTo(57, 24); g.fill(); el(D.luz, 64, 24, 2.6, 4); }
  if (D.lagrima) { g.fillStyle = D.lagrima; g.beginPath(); g.moveTo(85, 66); g.quadraticCurveTo(93, 82, 85, 87); g.quadraticCurveTo(77, 82, 85, 66); g.fill(); }
  g.fillStyle = D.labio; g.beginPath(); g.moveTo(47, 101); g.quadraticCurveTo(58, 94, 64, 98); g.quadraticCurveTo(70, 94, 81, 101); g.quadraticCurveTo(64, 114, 47, 101); g.fill(); cu("rgba(30,8,8,.7)", 1.8, 49, 101, 58, 103, 70, 103, 79, 101);
  g.globalCompositeOperation = "destination-out"; for (const s of [-1, 1]) el("#000", 64 + s * 19.5, 53, 10.5, 11.5, 0);
})));
// F = userData.ficha.cara de quien la lleva; sin F (objeto suelto) usa la cabeza del molde "hombre".
const F0 = { ancho: 1.09, mandibula: 1.24, cuadro: 3.1, techo: 1.1 };
export function mascara(hd, d = "bill", { pico = false, F = F0 } = {}) {
  const g = new THREE.Group(), D = DIS[d], A = F.ancho, J = F.mandibula, Q = F.cuadro || 2.3, W = .17 * A + .02; if (hd) hd.add(g); const m = T(pintaMascara(d), { side: THREE.DoubleSide, vc: true, emis: 0x1c1a18, rim: .15 }), N = 28;
  // v = 0..1 entre el mentón (-.045) y la frente (.375); los ojos de la cara están en y = .21
  loft(g, [[-.05, .075 * J, .150, .15, 0, Q], [.0, .108 * J, .186, .18, 0, Q], [.05, .142 * J, .200, .18, 0, Q], [.11, Math.max(W, .155 * (J * .4 + .6) + .02), .204, .18, 0, Q], [.2, W, .206, .18, 0, Q], [.28, W, .206, .18, 0, Q], [.335, W * .98, .196, .18, 0, Q], [.385, .14 * (F.techo || 1), .168, .16, 0, Q]], m, { lados: N, tapaA: false, tapaB: false, salta: (i, j) => j > 7 && j < N - 8, uv: p => [p[0] / (W * 2.04) + .5, (p[1] + .05) / .435] });
  const nm = mat(new THREE.Color(D.mitad && 0 ? D.mitad : D.base), { vc: true, emis: 0x141210 });
  if (pico) { const b = loft(g, [[0, .052, .05], [.12, .040, .036], [.24, .022, .020], [.34, .006, .006]], nm, { lados: 8 }); b.position.set(0, .15, .19); b.rotation.x = Math.PI / 2 + .35; }
  else loft(g, [[.118, .026, .215], [.138, .042, .248], [.160, .032, .240], [.24, .015, .210]], m, { lados: 8, uv: () => [.5, .32] });
  return g;
}
// ---------- capa larga con pliegues y capucha ----------
const telaCapa = (c, borde) => una("c" + c + borde, () => sinColor(tex(128, g => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) { const x = i * 16, gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "rgba(0,0,0,.5)"); gr.addColorStop(.35, "rgba(255,255,255,.13)"); gr.addColorStop(.6, "rgba(255,255,255,.03)"); gr.addColorStop(1, "rgba(0,0,0,.5)"); g.fillStyle = gr; g.fillRect(x, 0, 16, 128); } if (borde) { g.fillStyle = borde; g.fillRect(0, 116, 128, 7); } })));
export function vestirCapa(p, { color = "#2c2e3c", borde = null, abierta = false, capucha = true } = {}) {
  const d = p.userData, m = T(telaCapa(color, borde), { side: THREE.DoubleSide, vc: true, rim: .55, emis: 0x0c0c12 }), N = 24, k = d.s, y = d.head.position.y / 1.48;
  const hb = p.userData.ficha.cuerpo, an = Math.max(1, hb.ancho * hb.hombros * .98), fo = Math.max(1, hb.fondo * .92);
  const R = [[.02, .44, .40], [.35, .42, .36], [.75, .385, .29], [1.08, .35, .235], [1.28, .325, .195], [1.38, .28, .165], [1.44, .19, .14], [1.50, .13, .125]].map(r => [r[0] * y / k, r[1] * an, r[2] * fo]);
  const c = loft(p, R, m, { lados: N, k, tapaA: false, tapaB: false, salta: (i, j) => abierta && i < 5 && (j < 3 || j >= N - 3), uv: (q, i, j) => [Math.min(j, N - j) / 8, i / 7], ao: q => .7 + .35 * Math.min(1, q[1] / 1.3) }); d.capa = c;
  loft(p, [[1.38 * y / k, .22 * an, .17 * fo], [1.47 * y / k, .17 * an, .16 * fo], [1.51 * y / k, .15 * an, .15 * fo]], m, { lados: 12, k, tapaA: false, tapaB: false });
  const F = d.ficha.cara, W = .17 * Math.max(F.ancho, (F.mandibula + 1.2) / 2.2), Q = Math.min(F.cuadro || 2.3, 2.8);
  if (capucha) loft(d.head, [[-.04, W * .96, .15, .16, 0, Q], [.12, W + .014, .18, .18, 0, Q], [.3, W + .016, .184, .186, 0, Q], [.41, W * .86, .15, .16, 0, Q]], mat(0x4a4458, { vc: true, emis: 0x100e16 }), { lados: N, salta: (i, j) => j < 5 || j >= N - 5 });
  if (capucha) loft(d.head, [[-.10, W + .035, .16, .20, 0, Q], [.04, W + .052, .195, .235, 0, Q], [.2, W + .056, .205, .25, 0, Q], [.35, W + .044, .222, .245, 0, Q], [.45, W * .88, .185, .20, 0, 2.3], [.525, .06, .09, .09]], m, { lados: N, tapaA: false, salta: (i, j) => i < 3 && (j < 5 || j >= N - 5), uv: (q, i, j) => [Math.min(j, N - j) / 8, i / 5] });
  if (!abierta) { d.armL.visible = d.armR.visible = false; } return p;
}
const plumas = (hd, c, n = 9) => { const m = T(sinColor(tex(32, g => { g.clearRect(0, 0, 32, 64); g.fillStyle = c; g.beginPath(); g.moveTo(16, 64); g.quadraticCurveTo(0, 26, 15, 0); g.quadraticCurveTo(32, 22, 16, 64); g.fill(); g.strokeStyle = "rgba(60,40,30,.7)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, 64); g.lineTo(15, 4); g.stroke(); g.strokeStyle = "rgba(90,70,60,.35)"; for (let y = 10; y < 54; y += 5) { g.beginPath(); g.moveTo(15, y + 5); g.lineTo(6, y); g.moveTo(15, y + 5); g.lineTo(25, y); g.stroke(); } }, 64)), { side: THREE.DoubleSide, emis: 0x24201c });
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.9, q = new THREE.Mesh(new THREE.PlaneGeometry(.15, .44).translate(0, .22, 0), m); q.position.set(Math.sin(a) * .15, .33 + Math.cos(a) * .07, .10 + (i % 2) * .012); q.rotation.z = -a; hd.add(q); } };
const tricornio = hd => { const m = mat(0x2a2a38, { vc: true, rim: .5, side: THREE.DoubleSide }), b = mat(0xc89a40, { vc: true }); loft(hd, [[.40, .31, .27, .27, 0, 1.5], [.425, .31, .27, .27, 0, 1.5], [.47, .24, .22, .22, 0, 1.7]], m, { lados: 12 }); loft(hd, [[.42, .185, .19, .2], [.56, .15, .15, .16]], m, { lados: 12 }); loft(hd, [[.425, .318, .278, .278, 0, 1.5], [.442, .318, .278, .278, 0, 1.5]], b, { lados: 12, tapaA: false, tapaB: false }); };
const rayos = hd => { const m = mat(0xe0b050, { vc: false, emis: 0x2a1c08 }); for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 3.6, c = new THREE.Mesh(new THREE.ConeGeometry(.035, .17, 4), m); c.position.set(Math.sin(a) * .235, .20 + Math.cos(a) * .25, .11); c.rotation.z = -a; hd.add(c); } };
const venda = (hd, W) => loft(hd, [[.155, W, .190, .186, 0, 3], [.215, W + .003, .194, .190, 0, 3], [.272, W, .190, .188, 0, 3]], mat(0x4a4560, { vc: true, rim: .6 }), { lados: 16, tapaA: false, tapaB: false });

export function crear(tipo) {
  const [k, xx] = tipo.split(":"), x = xx && xx.replace(/[~*^]$/, ""); let p;
  if (k === "bill") return persona("ewsMedico"); if (k === "billCasa") return persona("ewsMedicoCasa");
  if (k === "billM") { p = persona("ewsMedicoFrac"); vestirCapa(p, { abierta: true, color: "#2f3346" }); p.userData.masc = mascara(p.userData.head, "bill", { F: p.userData.ficha.cara }); return p; }
  if (k === "carl" || k === "ellie") return persona(k);
  if (k === "esposa") return persona("ewsEsposa"); if (k === "tendero") return persona("ewsTendero"); if (k === "guardia") return persona("ewsGuardia");
  if (k === "nick") return persona("ewsPianista"); if (k === "nickV") { p = persona("ewsPianista"); venda(p.userData.head, .17 * p.userData.ficha.cara.ancho + .012); return p; }
  if (k === "maestro") { p = persona("ewsCapa", { guante: "#8a1c24", manga: "#b3262e" }); vestirCapa(p, { color: "#c02a30", borde: "#d8a848" }); mascara(p.userData.head, "oro", { F: p.userData.ficha.cara }); return p; }
  if (k === "dama") { p = persona("ewsCapa", { guante: "#e9e2d2", manga: "#3a4a86", skin: "#efcdb6", tipo: "mujer", fem: true, cara: { bulbo: .018 }, cuerpo: { piernas: 1.15 } }); vestirCapa(p, { color: "#3f5196", borde: "#d8b058", capucha: true }); mascara(p.userData.head, "dama", { F: p.userData.ficha.cara }); plumas(p.userData.head, "#f0ead8"); return p; }
  p = persona("ewsCapa", { tipo: { roja: "ancho", plata: "flaco", blanca: "flaco", mitad: "viejo" }[x] || "hombre" }); vestirCapa(p, { color: x === "roja" ? "#3a2630" : x === "azul" ? "#26304a" : "#2c2e3c" }); mascara(p.userData.head, x || "blanca", { pico: tipo.endsWith("~"), F: p.userData.ficha.cara });
  if (tipo.endsWith("*")) tricornio(p.userData.head); if (tipo.endsWith("^")) rayos(p.userData.head); return p;
}
