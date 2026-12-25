// Videoclub64 · "Sonríe. El pueblo te mira" — Calibre (2018) · look N64/PS1, caricatura estándar de Up
// SIN VOZ: los tiempos de VOZ son estimados. Cuando llegue el audio de ElevenLabs, se cambian aquí y se vuelve a renderizar.
// El sonido no sale de aquí: lo arma audio/mezcla.py (ver storyboard.md).
import "./personajes_calibre.js";
import { mat, setWorld, tex, box, prism, persona, prog, easeInOut, easeOut, lerp, clamp, loft, vida, caminar, sentar, sombra } from "/estilo3d/n64.js";
import { tablas, tejas, madera, pasto, tierra, roca, piedra, hormigon, papelMural, tela, alfombra, cielo, bloque, suelo, cruz } from "/estilo3d/texturas.js";

export const HOOKS = {
  H1: [["SONRÍE.", "EL PUEBLO TE MIRA"], "Sonríe. Todo el *pueblo* te está mirando."],
  H2: [["1 DISPARO", "1 SECRETO"], "Un disparo. Dos amigos. Y un *secreto*."],
  H3: [["TE INVITAN", "A CAZAR"], "Te invitan a *cazar* un fin de semana. No vayas."],
  H4: [["¿GUARDARÍAS", "ESTE SECRETO?"], "Tu mejor amigo te pide guardar un *secreto*."],
};
export const VOZ = [
  [0.1, 2.5, "Sonríe. Todo el *pueblo* te está mirando."],
  [2.75, 5.3, "Nadie puede notar lo que pasó en el *bosque*."],
  [5.6, 8.6, "Dos amigos llegan a cazar a un pueblo perdido de *Escocia*."],
  [9.0, 10.1, "Pero *un disparo*…"],
  [10.6, 12.8, "y tienen que *mentirles* a todos."],
  [13.15, 15.2, "Una noche antes, todo era *brindis*."],
  [15.5, 16.8, "Uno va a ser *papá*."],
  [17.1, 19.3, "El otro lo invita a cazar *ciervos*."],
  [19.75, 21.2, "Esto es *Videoclub64*:"],
  [21.2, 22.2, "joyitas del cine."],
  [22.3, 22.9, "*Sígueme*."],
  [23.3, 25.5, "Esa noche, el pub entero los *conoce*."],
  [25.8, 28.2, "Y ese es el problema: ya saben *quiénes son*."],
  [28.6, 31.2, "Al amanecer: *resaca*, niebla y dos rifles."],
  [31.5, 32.8, "Aparece un *ciervo*."],
  [33.1, 34.3, "Uno *apunta*…"],
  [35.1, 36.6, "Hasta ahí *te cuento*."],
  [36.9, 40.1, "Porque después tienen que volver al pueblo… como si *nada*."],
  [40.4, 43.1, "*Stephen King* dijo que es para comerse las *uñas*."],
  [43.4, 45.3, "Se llama *Calibre* y está en *Netflix*."],
  [45.6, 47.0, "¿Tú dirías la *verdad*…"],
  [47.1, 48.1, "o *sonreirías*?"],
];
const PL = 48.2, DUR = 49.0;

export function build(THREE, hookRaw = "H1") {
  const corto = hookRaw.endsWith("c"), hook = hookRaw.replace("c", ""); // "H2c" = solo los primeros segundos (variantes)
  const cam = new THREE.PerspectiveCamera(50, 360 / 640, .05, 900);
  const R = (i, m = 1) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const T = (map, o = {}) => mat(0xffffff, { map, ...o }), PI = Math.PI;
  const fiel = t => { t.colorSpace = THREE.NoColorSpace; return t; };
  const plane = (p, w, h, m, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; p.add(q); return q; };
  const cil = (p, r0, r1, h, m, x, y, z, n = 8) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m); q.position.set(x, y, z); p.add(q); return q; };
  const cuarto = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const mira = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const cero = p => { const d = p.userData; for (const q of ["L", "R"]) { d["arm" + q].rotation.x = 0; d["arm" + q].rotation.z = (q === "L" ? -1 : 1) * .15; d["arm" + q].rotation.y = 0; d["codo" + q].rotation.set(-.18, 0, 0); d["pierna" + q].rotation.x = 0; d["rodilla" + q].rotation.x = 0; } d.head.rotation.set(0, 0, 0); };
  const brazo = (p, q, a, c, z = .15) => { const d = p.userData, s = q === "L" ? -1 : 1; d["arm" + q].rotation.x = a; d["arm" + q].rotation.z = s * z; d["codo" + q].rotation.x = c; const v = d["cosa" + q]; if (v) v.rotation.x = -(a + c); };
  const ver = (px, py, pz, tx, ty, tz) => { cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); };

  // ---------- utilería ----------
  const cerveza = fiel(tex(32, g => { const d = g.createLinearGradient(0, 0, 0, 32); d.addColorStop(0, "#f4e8cc"); d.addColorStop(.2, "#f0e0b8"); d.addColorStop(.24, "#d08a2c"); d.addColorStop(1, "#8a4c18"); g.fillStyle = d; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(5, 0, 3, 32); g.fillRect(20, 0, 1, 32); }));
  const espuma = mat(0xf6ecd4);
  const pinta = (padre, k = 1) => { const g = new THREE.Group(); cil(g, .042, .032, .15, T(cerveza, { emis: 0x282018 }), 0, .075, 0, 10); cil(g, .043, .042, .012, espuma, 0, .152, 0, 10); g.scale.setScalar(k); padre.add(g); return g; };
  const conPinta = (p, q) => { const v = new THREE.Group(); v.position.set(0, -.07, .035); p.userData["mano" + q].add(v); const g = pinta(v, 1.15); g.position.set(0, -.07, .085); p.userData["cosa" + q] = v; return v; };
  const maderaR = T(madera("#7a4626", 2)), acero = mat(0x3c4046, { rim: .5 }), negro = mat(0x17181c);
  // rifle a lo largo de +z; el origen queda en la empuñadura
  const rifle = padre => { const g = new THREE.Group(); padre.add(g); const l = (r, m, o) => { const q = loft(g, r, m, { lados: 8, ...o }); q.rotation.x = PI / 2; return q; };
    const mv = mat(0xffffff, { map: madera("#8a5230", 2), vc: true }), av = mat(0x454a52, { vc: true, rim: .4 }), nv = mat(0x1c1e24, { vc: true, rim: .4 });
    l([[-.40, .020, .055, .085], [-.36, .022, .055, .080], [-.18, .020, .030, .050], [-.05, .018, .022, .040], [.05, .024, .028, .034], [.42, .020, .022, .026], [.46, .010, .012, .014]], mv);
    l([[-.02, .015, .017, .017, -.014], [.18, .015, .017, .017, -.014], [.80, .010, .010, .010, -.016]], av); l([[-.09, .021, .021, .021, -.064], [-.02, .021, .021, .021, -.064], [.02, .014, .014, .014, -.064], [.17, .014, .014, .014, -.064], [.22, .025, .025, .025, -.064], [.29, .025, .025, .025, -.064]], nv); for (const z of [.04, .15]) box(g, .02, .04, .02, negro, 0, .035, z);
    box(g, .012, .05, .03, acero, 0, -.045, .03); box(g, .045, .012, .014, acero, .03, .03, .0); return g; };
  const alHombro = (p, s = 1) => { const g = rifle(p); g.position.set(.27 * s, 1.26, -.24); g.rotation.order = "ZXY"; g.rotation.set(-PI / 2, 0, s * -.16); const c = loft(p, [[-.25, .016, .008], [.0, .016, .010, .008, .012], [.2, .016, .008, .008, -.03]], mat(0x4a3420, { vc: true })); c.position.set(.165 * s, 1.24, .178); c.rotation.z = s * -.10; g.userData.correa = c; return g; };
  const ventT = (a, b) => fiel(tex(64, g => { const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(255,250,230,.35)"; g.fillRect(0, 0, 14, 64); g.fillRect(50, 0, 14, 64); g.fillStyle = "#e4ddcc"; g.fillRect(30, 0, 4, 64); g.fillRect(0, 30, 64, 4); }));
  const niebT = tex(128, g => { for (let i = 0; i < 26; i++) { const x = 18 + R(i, 92), y = 22 + R(i + 40, 22), r = 9 + R(i + 80, 12), d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, "rgba(255,255,255,.20)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 64); } }, 64);
  const banco = (p, w, h, x, y, z, op = .8, c = 0xe2e8e6) => { const q = plane(p, w, h, new THREE.MeshBasicMaterial({ map: niebT, color: c, transparent: true, opacity: op, depthWrite: false, fog: false }), x, y, z); q.userData.x0 = x; return q; };

  // ---------- PUB ----------
  const pub = new THREE.Scene(); pub.background = new THREE.Color(0x3a241a);
  const tartan = fiel(tex(64, g => { g.fillStyle = "#6a2a2a"; g.fillRect(0, 0, 64, 64); for (const [x, w, c] of [[4, 14, "rgba(28,58,44,.75)"], [36, 14, "rgba(28,58,44,.75)"], [26, 2, "rgba(230,190,90,.8)"], [58, 2, "rgba(230,190,90,.8)"], [10, 2, "rgba(16,24,34,.8)"], [42, 2, "rgba(16,24,34,.8)"]]) { g.fillStyle = c; g.fillRect(x, 0, w, 64); g.fillRect(0, x, 64, w); } }));
  { const mur = new THREE.Mesh(cuarto(7, 3, 8.4), [0, 1, 2, 3, 4, 5].map(i => i === 2 || i === 3 ? T(madera("#7c5534", 6), { repeat: 3 }) : T(papelMural("#4c6a54", "#405c4a", "#c8a058"), { repeat: 2.4 }))); mur.position.set(0, 1.5, -.6); pub.add(mur); }
  suelo(pub, 7, 8.4, T(madera("#8e6038", 5)), 0, .01, -.6, 1.6); suelo(pub, 3, 3.6, T(tartan, { repeat: 1 }), 0, .02, .6, 1);
  const panel = T(madera("#74492a", 6, true)), osc = T(madera("#523018", 2)), claro = T(madera("#a87444", 2));
  bloque(pub, 7, 1.05, .08, panel, 0, .52, -4.72, 1.2); bloque(pub, 7, .08, .14, claro, 0, 1.08, -4.7, 1);
  for (const q of [-1, 1]) { bloque(pub, .08, 1.05, 8.4, panel, q * 3.44, .52, -.6, 1.2); bloque(pub, .14, .08, 8.4, claro, q * 3.42, 1.08, -.6, 1); }
  for (let i = 0; i < 5; i++) bloque(pub, 7, .2, .2, osc, 0, 2.9, -4.2 + i * 1.8, 1);
  // barra con grifos y repisa de botellas
  bloque(pub, 4.6, 1.02, .6, T(madera("#6e3c20", 5, true)), -.6, .51, -3.3, 1.2); bloque(pub, 4.8, .08, .8, claro, -.6, 1.06, -3.26, 1.4);
  for (let i = 0; i < 4; i++) bloque(pub, .04, .8, .03, claro, -2.6 + i * 1.3, .52, -2.98, 1);
  for (let i = 0; i < 3; i++) { bloque(pub, .07, .3, .07, osc, -1.5 + i * .22, 1.25, -3.3, 1); cil(pub, .022, .03, .2, mat([0xb83a30, 0x2e6a48, 0xd8a030][i]), -1.5 + i * .22, 1.5, -3.3); }
  bloque(pub, 3.6, 1.7, .05, T(madera("#4e2e1a", 4)), -.6, 1.95, -4.66, 1.2);
  const VID = [0x7a9a4a, 0xb87a30, 0x8a3a28, 0x4a7a8a, 0xd8b868].map(c => mat(c, { emis: new THREE.Color(c).multiplyScalar(.22).getHex(), rim: .5 }));
  for (let r = 0; r < 3; r++) { const y = 1.24 + r * .5; bloque(pub, 3.6, .05, .26, claro, -.6, y, -4.54, 1); for (let i = 0; i < 17; i++) { const b = VID[Math.floor(R(i + r * 31, 5))], x = -2.3 + i * .212, h = .19 + R(i * 3 + r, .07); cil(pub, .034, .034, h, b, x, y + .025 + h / 2, -4.52, 6); cil(pub, .012, .024, .09, b, x, y + .07 + h, -4.52, 6); } }
  // chimenea de piedra con fuego y cabeza de ciervo
  const chim = new THREE.Group(); pub.add(chim); chim.position.set(3.2, 0, -1.7); chim.rotation.y = -PI / 2;
  const pied = T(piedra("#9a9286", 4)); bloque(chim, .42, 1.3, .5, pied, -.66, .65, 0, 1.1); bloque(chim, .42, 1.3, .5, pied, .66, .65, 0, 1.1); bloque(chim, 1.74, .3, .5, pied, 0, 1.2, 0, 1.1); bloque(chim, 1.3, 1.7, .4, pied, 0, 2.2, -.05, 1.1); bloque(chim, 1.95, .1, .66, claro, 0, 1.4, .04, 1); bloque(chim, .9, 1.06, .05, mat(0x1c1210), 0, .53, -.2);
  const fuegoT = fiel(tex(32, g => { g.clearRect(0, 0, 32, 32); for (const [c, k] of [["#d8481c", 1], ["#f08c28", .72], ["#ffd870", .42]]) { g.fillStyle = c; g.beginPath(); g.moveTo(16 - 13 * k, 32); g.quadraticCurveTo(16 - 13 * k, 16, 16 - 4 * k, 32 - 28 * k); g.quadraticCurveTo(16, 20, 16 + 6 * k, 32 - 22 * k); g.quadraticCurveTo(16 + 14 * k, 20, 16 + 13 * k, 32); g.fill(); } }));
  const fuego = [0, 1, 2].map(i => plane(chim, .5, .6, mat(0, { map: fuegoT, emis: 0xffffff, side: THREE.DoubleSide }), -.2 + i * .2, .34, .02 + i * .03)); for (let i = 0; i < 3; i++) { const l = cil(chim, .05, .05, .6, osc, -.1 + i * .1, .07, .1, 6); l.rotation.z = PI / 2; }
  const pelaje = fiel(tex(32, g => { g.fillStyle = "#94582e"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? "rgba(80,44,20,.28)" : "rgba(236,196,140,.25)"; g.fillRect(R(i, 32), R(i + 50, 32), 1.5, 4); } }));
  const pelM = mat(0xffffff, { map: pelaje, vc: true, rim: .3 }), astaM = mat(0xd8c4a0, { vc: true }), crema = mat(0xe4d0ac, { vc: true });
  const cabezaCiervo = padre => { const h = new THREE.Group(); padre.add(h); const c = loft(h, [[-.10, .085, .09, .09], [.0, .10, .105, .10], [.12, .078, .085, .085], [.24, .052, .05, .055], [.33, .042, .038, .04], [.36, .02, .02, .02]], pelM, { lados: 8 }); c.rotation.x = PI / 2 + .22;
    const n = loft(h, [[-.01, .034, .03], [.02, .02, .02]], mat(0x1c1412, { vc: true })); n.rotation.x = PI / 2; n.position.set(0, -.065, .345);
    for (const q of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.017, 6, 5), mat(0x100a08, { rim: 1 })); o.position.set(q * .082, .035, .11); h.add(o); const e = loft(h, [[0, .018, .012], [.09, .042, .014], [.19, .006, .006]], pelM); e.position.set(q * .08, .06, -.03); e.rotation.set(-.2, 0, -q * 1.15);
      const r = (x, y, z, l, rx, rz, g = .016) => { const a = loft(h, [[0, g, g], [l, g * .45, g * .45]], astaM); a.position.set(x, y, z); a.rotation.set(rx, 0, rz); };
      r(q * .045, .08, -.02, .30, -.35, -q * .75, .02); r(q * .24, .28, -.12, .34, -.1, -q * .12, .017); r(q * .06, .11, -.01, .20, .9, -q * .35); r(q * .17, .22, -.09, .18, .8, -q * .2); r(q * .26, .42, -.13, .16, .7, -q * .1, .012); r(q * .27, .52, -.15, .18, -.3, -q * .7, .012); } return h; };
  { const t = new THREE.Group(); chim.add(t); t.position.set(0, 2.05, .3); bloque(t, .42, .5, .05, claro, 0, -.02, -.12, 1); cabezaCiervo(t).scale.setScalar(1.05); }
  { const t = new THREE.Group(); pub.add(t); t.position.set(2.05, 2.05, -4.45); bloque(t, .42, .52, .05, claro, 0, -.02, -.14, 1); cabezaCiervo(t).scale.setScalar(1.15); }
  // cuadros, ventana, lámparas, mesas
  const cuadroT = k => fiel(tex(32, g => { const d = g.createLinearGradient(0, 0, 0, 32); d.addColorStop(0, ["#c8b898", "#8aa8b8", "#d0a878"][k % 3]); d.addColorStop(1, "#5a6a4a"); g.fillStyle = d; g.fillRect(0, 0, 32, 32); g.fillStyle = "#4a5444"; g.beginPath(); g.moveTo(0, 24); g.lineTo(9, 11); g.lineTo(16, 19); g.lineTo(24, 8); g.lineTo(32, 20); g.lineTo(32, 32); g.lineTo(0, 32); g.fill(); }));
  [[-3.4, 2.0, -1.4, PI / 2, .6], [-3.4, 1.75, .1, PI / 2, .45], [-3.4, 2.1, 1.2, PI / 2, .5], [3.0, 1.7, -4.72, 0, .5]].forEach(([x, y, z, ry, w], i) => { const g = new THREE.Group(); pub.add(g); g.position.set(x, y, z); g.rotation.y = ry; box(g, w + .1, w * .8 + .1, .05, mat(0x9a7838), 0, 0, 0); plane(g, w, w * .8, T(cuadroT(i)), 0, 0, .03); });
  { const g = new THREE.Group(); pub.add(g); g.position.set(-3.38, 1.85, -2.7); g.rotation.y = PI / 2; plane(g, .9, 1.0, mat(0x202020, { map: ventT("#5a78a0", "#8aa0b8"), emis: 0x909090 }), 0, 0, .02); for (const q of [-1, 1]) bloque(g, .22, 1.2, .08, T(tartan), q * .52, 0, .05, .6); }
  const lampM = mat(0, { emis: 0xffdca0 }); const lampara = (x, y, z) => { box(pub, .02, 3 - y, .02, negro, x, (3 + y) / 2, z); cil(pub, .06, .19, .15, mat(0x2e5a44, { side: THREE.DoubleSide }), x, y, z, 10); const b = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), lampM); b.position.set(x, y - .07, z); pub.add(b); };
  lampara(-1.9, 2.3, -3.1); lampara(-.3, 2.3, -3.1); lampara(-2.2, 2.35, .2); lampara(1.7, 2.35, -.6);
  const mesa = (x, z, r = .52) => { cil(pub, r, r, .06, claro, x, .76, z, 12); cil(pub, .06, .08, .74, osc, x, .38, z, 8); cil(pub, .28, .32, .05, osc, x, .03, z, 8); }; mesa(-2.3, -1.4); mesa(2.0, .6);
  const mesaF = new THREE.Group(); pub.add(mesaF); cil(mesaF, .62, .62, .07, claro, 0, .76, 0, 14); cil(mesaF, .07, .09, .74, osc, 0, .38, 0, 8); cil(mesaF, .3, .36, .05, osc, 0, .03, 0, 8); const pMesa = [[-.25, -.1], [.28, -.15], [.05, .28]].map(([x, z]) => { const g = pinta(mesaF); g.position.set(x, .795, z); return g; });
  const taburete = (x, z) => { cil(pub, .19, .19, .06, T(tartan), x, .5, z, 10); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(pub, .04, .48, .04, osc, x + a * .12, .24, z + b * .12); }; [[-2.9, -1.0], [-1.75, -1.7], [2.5, 1.0]].forEach(p => taburete(...p));
  const P = (k, esc) => { const p = persona(k); esc.add(p); return p; };
  const pV = P("vaughn", pub), pM = P("marcus", pub), GENTE = ["jefe", "tabernera", "bruto", "abuelo", "joven", "vecina"], pueb = GENTE.map(k => P(k, pub));
  const pintaL = conPinta(pV, "L"), pintaR = conPinta(pV, "R"); pintaL.visible = false; conPinta(pM, "R"); [0, 2, 3].forEach(i => conPinta(pueb[i], "R"));
  const eco = (() => { const g = new THREE.Group(); pV.userData.manoL.add(g); const t = fiel(tex(64, k => { k.fillStyle = "#f2eee4"; k.fillRect(0, 0, 64, 64); k.fillStyle = "#14161c"; k.fillRect(5, 5, 54, 46); k.save(); k.beginPath(); k.moveTo(32, 5); k.lineTo(58, 44); k.quadraticCurveTo(32, 56, 6, 44); k.closePath(); k.clip(); k.fillStyle = "#4c5260"; k.fillRect(0, 0, 64, 64); for (let i = 0; i < 240; i++) { k.fillStyle = i % 2 ? "rgba(190,200,215,.35)" : "rgba(10,12,18,.4)"; k.fillRect(R(i, 64), R(i + 9, 55), 2, 1); } k.fillStyle = "#0c0e14"; k.beginPath(); k.ellipse(32, 33, 17, 11, 0, 0, 7); k.fill(); k.fillStyle = "#e4e8f0"; k.beginPath(); k.ellipse(25, 31, 5.5, 5, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(35, 35, 8, 4.6, .35, 0, 7); k.fill(); k.fillRect(38, 28, 3, 6); k.restore(); }));
    const m = plane(g, .25, .25, mat(0xb0b0b0, { map: t, emis: 0x505050, side: THREE.DoubleSide }), 0, 0, 0); g.visible = false; return g; })();
  const luzPub = (t, frio = 0) => { const f = 1 + Math.sin(t * 11) * .05 + Math.sin(t * 17) * .04; fuego.forEach((q, i) => { q.scale.set(1 + Math.sin(t * 13 + i * 2) * .12, 1 + Math.sin(t * 9 + i * 3) * .16, 1); });
    setWorld({ amb: frio ? 0x9c94a0 : 0xa89c90, sunDir: [-.35, -.6, -1], sunCol: frio ? 0xb8a898 : 0xd0b894, ptPos: [2.3, 1.2, -1.2], ptCol: new THREE.Color(.85 * f, .46 * f, .2 * f), ptFall: .3, fogNear: 7, fogFar: 26, fogCol: 0x3a241a }); };
  const LUG = [[.62, -1.15], [-1.05, -2.35], [-.62, -1.25], [1.12, -2.1], [-1.35, -.95], [.1, -2.2]]; // jefe, tabernera, bruto, abuelo, joven, vecina
  const gentePub = (t, { expr = "neutral", tx = 0, tz = 2, giro = 1, lug = LUG } = {}) => pueb.forEach((p, i) => { p.visible = true; cero(p); p.position.set(lug[i][0], 0, lug[i][1]); mira(p, tx, tz); p.rotation.y *= giro; if (p.userData.cosaR) brazo(p, "R", -.55, -1.25, .1); vida(p, t, { expr, fase: i + 2 }); });
  const solo = (...v) => { [pV, pM, ...pueb].forEach(p => p.visible = v.includes(p)); };

  // plano del gancho y del loop: Vaughn sonríe a la fuerza y el pueblo entero lo mira por detrás
  const gancho = lt => { luzPub(lt); mesaF.visible = false; eco.visible = false; gentePub(lt, { tx: 0, tz: 1.1 }); pM.visible = false; pV.visible = true; cero(pV); pV.position.set(0, 0, .75); pV.rotation.y = 0;
    brazo(pV, "R", -.95 + Math.sin(lt * 30) * .012, -1.05, .28); pV.userData.head.rotation.set(.02, Math.sin(lt * 1.6 + .4) * .10, .02); vida(pV, lt + 1, { expr: "grin" }); pV.userData.face("grin"); pintaL.visible = false; pintaR.visible = true;
    const k = easeOut(clamp(lt / 2.6)); ver(lerp(.16, .02, k), lerp(1.72, 1.74, k), lerp(2.85, 2.58, k), 0, lerp(1.67, 1.71, k), 0); return pub; };

  // ---------- BOSQUE ----------
  const bos = new THREE.Scene(); const cieloN = new THREE.Color(0xb4c0be); bos.background = cieloN;
  const altB = (x, z) => Math.sin(x * .5 + 1) * Math.cos(z * .33) * .22 + Math.max(0, Math.abs(x) - 2.2) * .16 + Math.sin(z * .9 + x) * .05 - .05 * Math.exp(-x * x);
  const relieve = (esc, w, d, nx, nz, f, mA, mB, tam, corte = .72, cx = 0, cz = 0) => { const g0 = new THREE.PlaneGeometry(w, d, nx, nz); g0.rotateX(-PI / 2); const q = g0.attributes.position, u = g0.attributes.uv; for (let i = 0; i < q.count; i++) { const x = q.getX(i) + cx, z = q.getZ(i) + cz; q.setXYZ(i, x, f(x, z), z); u.setXY(i, x / tam, -z / tam); } const g = g0.toNonIndexed(), p = g.attributes.position, uu = g.attributes.uv; g0.computeVertexNormals(); const idx = g0.index, N0 = g0.attributes.normal, n = new Float32Array(p.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const m = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), ro = mB && m.y < corte; g.addGroup(i, 3, ro ? 1 : 0); for (let k = 0; k < 3; k++) { const j = idx.getX(i + k); n[(i + k) * 3] = m.x * .5 + N0.getX(j) * .5; n[(i + k) * 3 + 1] = m.y * .5 + N0.getY(j) * .5; n[(i + k) * 3 + 2] = m.z * .5 + N0.getZ(j) * .5; if (ro) uu.setXY(i + k, (p.getX(i + k) + p.getZ(i + k)) / tam, p.getY(i + k) / tam); } }
    g.setAttribute("normal", new THREE.BufferAttribute(n, 3)); const m = new THREE.Mesh(g, mB ? [mA, mB] : mA); esc.add(m); return m; };
  relieve(bos, 50, 70, 40, 56, altB, T(pasto("#5f7440", "#8a7444")), null, 2.4, .7, 0, -20);
  { const s = suelo(bos, 1.7, 60, T(tierra("#8a7050")), 0, .0, -20, 1.6); s.geometry = new THREE.PlaneGeometry(1.5, 60, 2, 60); s.geometry.rotateX(-PI / 2); s.rotation.set(0, 0, 0); const q = s.geometry.attributes.position, u = s.geometry.attributes.uv; for (let i = 0; i < q.count; i++) { const z = q.getZ(i) - 20, x = q.getX(i) * (1 + Math.sin(z * 2.1) * .14) + Math.sin(z * .25) * .25; q.setXYZ(i, x, altB(x, z) + .03, z); u.setXY(i, x / 1.6, z / 1.6); } s.position.set(0, 0, 0); s.geometry.computeVertexNormals(); }
  const corteza = roca("#a07a5c", "#4c3a30"), cortM = T(corteza, { side: THREE.FrontSide }), musgo = T(pasto("#6a8040", "#4c6434"));
  const tronco = (esc, x, z, r, h, y = altB(x, z), inc = 0) => { const g = new THREE.CylinderGeometry(r * .62, r, h, 9, 5), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) { const v = (q.getY(i) + h / 2) / h, a = Math.atan2(q.getZ(i), q.getX(i)), k = 1 + (v < .02 ? .55 + Math.sin(a * 4 + x) * .25 : Math.sin(a * 3 + v * 9 + x) * .06); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); u.setXY(i, u.getX(i) * 2, u.getY(i) * h / 2.2); } g.computeVertexNormals(); const m = new THREE.Mesh(g, cortM); m.position.set(x, y + h / 2 - .12, z); m.rotation.z = inc; esc.add(m); for (let i = 0; i < 5; i++) { const b = loft(esc, [[0, r * .2, r * .2], [.5 + R(i + x, .7), r * .05, r * .05]], mat(0x6a5444, { vc: true })); b.position.set(x, y + 2 + i * .55 + R(i + z, .4), z); b.rotation.set(R(i + x * 3, 6), 0, 1.2 + R(i, .4)); } return m; };
  const abetoT = fiel(tex(128, g => { g.clearRect(0, 0, 128, 256); g.fillStyle = "#5a4636"; g.fillRect(60, 180, 8, 76); for (let i = 0; i < 15; i++) { const y = 8 + i * 14.5, w = 6 + i * 3.9; for (let k = 0; k < 10; k++) { const x = 64 + (k / 9 - .5) * 2 * w, c = [["#2f4c38", "#3e6044", "#527450"], ["#294434", "#38583e", "#486a48"]][i % 2][k % 3]; g.fillStyle = c; g.beginPath(); g.moveTo(64 + (x - 64) * .3, y - 6); g.lineTo(x + 7, y + 17 + R(i * 11 + k, 9)); g.lineTo(x - 7, y + 15 + R(i * 7 + k, 9)); g.fill(); } } }, 256));
  const abetoM = T(abetoT, { side: THREE.DoubleSide });
  const helT = fiel(tex(64, g => { g.clearRect(0, 0, 64, 64); for (let i = 0; i < 9; i++) { const a = -PI + .25 + i * (PI - .5) / 8, l = 26 + R(i, 7); for (let k = 2; k < 12; k++) { const u = k / 12, x = 32 + Math.cos(a) * l * u, y = 62 + Math.sin(a) * l * u * 1.7 + u * u * 16; g.strokeStyle = ["#7a8a3c", "#a87a38", "#5a7a38"][(i + (k > 8 ? 1 : 0)) % 3]; g.lineWidth = 2.6; const s = 6.5 * (1 - u) + 1.5; g.beginPath(); g.moveTo(x - s * .8, y - s * .5); g.lineTo(x, y); g.lineTo(x + s * .8, y - s * .5); g.stroke(); } } })), helM = T(helT, { side: THREE.DoubleSide });
  const TRON = [[-1.75, -1.4, .2], [1.95, -2.6, .24], [-2.6, -4.2, .26], [2.9, -5.3, .22], [-1.9, -7.2, .21], [2.0, -8.6, .25], [-3.6, -9.6, .28], [-1.75, -12.5, .2], [2.6, -12.6, .24], [3.9, -8.8, .26], [-4.6, -6.0, .26], [4.6, -2.8, .28], [-3.9, -1.0, .3], [1.9, -16, .22], [-2.8, -16.8, .24]];
  TRON.forEach(([x, z, r], i) => tronco(bos, x, z, r, 9 + R(i, 3), altB(x, z), (R(i + 8) - .5) * .08));
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, z = -5 - R(i, 34), x = s * (3.4 + R(i + 60, 13)); cruz(bos, abetoM, 3.4 + R(i + 5, 1.6), 7.5 + R(i + 9, 4), x, altB(x, z) - .3, z); }
  for (let i = 0; i < 12; i++) cruz(bos, abetoM, 4.4, 10 + R(i, 4), -11 + i * 2, -.4, -31 - R(i + 3, 5));
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, z = 2 - R(i, 22), x = s * (1.15 + R(i + 30, 4.4)); cruz(bos, helM, .75 + R(i, .5), .5 + R(i + 4, .4), x, altB(x, z) - .04, z); }
  const rocaM = T(roca("#a09c94", "#5a5a60"), { repeat: 1 });
  const penasco = (esc, x, y, z, r, sem = 0, ver2 = true) => { const g = new THREE.IcosahedronGeometry(r, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = q.getX(i), b = q.getY(i), c = q.getZ(i), k = 1 + (R(Math.round(a * 31 / r) + Math.round(b * 17 / r) * 7 + Math.round(c * 13 / r) * 3 + sem) - .5) * .42; q.setXYZ(i, a * k * 1.25, b * k * .75, c * k); } g.computeVertexNormals(); const m = new THREE.Mesh(g, rocaM); m.position.set(x, y, z); m.rotation.y = sem; esc.add(m); if (ver2) { const t = m.clone(); t.material = musgo; t.scale.set(.86, .5, .86); t.position.y += r * .42; esc.add(t); } return m; };
  [[-1.5, -3.3, .42], [1.5, -5.0, .5], [-2.6, -8.6, .7], [2.9, -10.6, .8], [1.45, -.4, .34]].forEach(([x, z, r], i) => penasco(bos, x, altB(x, z) + r * .3, z, r, i + 1));
  { const c = cil(bos, .19, .24, 3.6, cortM, 1.7, .32, -6.4, 9); c.rotation.set(0, .5, PI / 2 + .06); }
  const nieB = []; for (let i = 0; i < 11; i++) nieB.push(banco(bos, 11, 3.2, (R(i) - .5) * 6, .9 + R(i + 3, .8), -4.5 - i * 2.3, .55));
  const luzBos = (t, cerca = 0) => { bos.background = cieloN; nieB.forEach((n, i) => { n.position.x = n.userData.x0 + Math.sin(t * .25 + i * 1.7) * 1.6; }); setWorld({ amb: 0x9ca4a6, sunDir: [.55, -.7, -.5], sunCol: 0xd8ccac, ptPos: [0, 3, 4], ptCol: 0x000000, ptFall: .1, fogNear: 5, fogFar: 30, fogCol: 0xb4c0be }); };
  const bV = P("vaughn", bos), bM = P("marcus", bos), rV = alHombro(bV, 1), rM = alHombro(bM, -1), rA = rifle(bV); rA.visible = false; rA.position.set(.085, 1.67, .30);
  const rRoca = rifle(bos); rRoca.position.set(-1.05, .52, -2.55); rRoca.rotation.set(-1.08, -.55, .1, "YXZ"); penasco(bos, -1.02, .22, -2.75, .42, 9);
  // ciervo entero
  const ciervo = (() => { const g = new THREE.Group(); bos.add(g); const c = loft(g, [[-.62, .07, .10, .10], [-.55, .17, .20, .18], [-.3, .20, .21, .22], [0, .19, .21, .25], [.32, .20, .23, .28], [.52, .15, .19, .22], [.6, .07, .1, .1]], pelM, { lados: 10 }); c.rotation.x = PI / 2; c.position.y = 1.08; const ra = loft(g, [[0, .05, .03], [.14, .02, .02]], crema); ra.position.set(0, 1.12, -.64); ra.rotation.x = PI + .3;
    for (const [x, z] of [[-.12, .4], [.12, .4], [-.12, -.45], [.12, -.45]]) { const l = loft(g, [[0, .036, .042], [.06, .036, .042], [.12, .027, .030], [.46, .034, .038], [.54, .042, .050], [.74, .062, .10], [.95, .075, .15], [1.12, .05, .10]], pelM, { lados: 8 }); l.position.set(x, 0, z); const p = loft(g, [[0, .046, .062], [.07, .038, .046]], negroV); p.position.set(x, 0, z + .01); }
    const cu = new THREE.Group(); cu.position.set(0, 1.2, .46); g.add(cu); const n = loft(cu, [[-.12, .13, .17, .17], [.2, .095, .12, .12], [.56, .07, .085, .085]], pelM, { lados: 8 }); const h = cabezaCiervo(cu); h.position.set(0, .60, .07); g.userData = { cu, h, n }; return g; });
  const negroV = mat(0x201a18, { vc: true }); const cie = ciervo();
  const posBos = (t, { v = null, m = null, aim = false, ci = null, rr = false } = {}) => { luzBos(t); bV.visible = !!v; bM.visible = !!m; cie.visible = !!ci; rRoca.visible = rr; rV.visible = rV.userData.correa.visible = !aim; rA.visible = aim; dedo.visible = false;
    for (const [p, q] of [[bV, v], [bM, m]]) if (q) { cero(p); p.position.set(q[0], altB(q[0], q[1]) + .03, q[1]); } if (ci) { cie.position.set(ci[0], altB(ci[0], ci[1]), ci[1]); cie.rotation.y = ci[2]; } };
  const andaB = (t, z0, vel, exprV = "triste", exprM = "neutral") => { const z = z0 + vel * t; posBos(t, { v: [.32, z - .9], m: [-.30, z] }); for (const [p, f] of [[bV, 0], [bM, 1.3]]) { p.rotation.y = 0; caminar(p, t + f, 4.6, .42); } bV.userData.head.rotation.x = .22; brazo(bV, "L", -.5, -1.5, .1); vida(bV, t, { expr: exprV, fase: 1 }); vida(bM, t, { expr: exprM, fase: 3 }); };

  // ---------- HIGHLANDS ----------
  const hi = new THREE.Scene();
  const CIELO_DIA = cielo({ arriba: "#5a86ae", medio: "#9cbccb", abajo: "#e6e6d6", nube: "#f8f6ee", sombra: "#8c9cac", cantidad: .8 }), CIELO_TARDE = cielo({ arriba: "#4a5a82", medio: "#a88a94", abajo: "#f0c490", nube: "#f4d4b4", sombra: "#6c6a88", cantidad: .75 }), CIELO_NOCHE = cielo({ arriba: "#1c2a4c", medio: "#3a4e78", abajo: "#7a86a0", nube: "#6a7a9c", sombra: "#33436a", cantidad: .6, estrellas: 1 });
  const camX = z => Math.sin(z * .045) * 5 + Math.sin(z * .021 + 1) * 6 - 5.05;
  const pico = (x, z, a, b, h, r) => { const d = Math.hypot(x - a, z - b) / r; return h * Math.max(0, 1 - d) ** 1.35; };
  const altH = (x, z) => { const d = Math.abs(x - camX(z)), v = clamp((d - 3) / 14); const lago = x > 0 ? Math.exp(-(((x - 26) / 15) ** 2) - ((z + 45) / 34) ** 2) * 5 : 0; const m = pico(x, z, -52, -95, 58, 60) + pico(x, z, 48, -120, 72, 62) + pico(x, z, -2, -170, 84, 74) + pico(x, z, -80, -30, 44, 52) + pico(x, z, 86, -50, 50, 48) + pico(x, z, -40, 30, 16, 34); const r = (Math.sin(x * .19 + z * .07) + Math.sin(z * .23 - x * .11 + 2) + Math.sin(x * .47 + z * .39)) * .8; return (m * (1 + Math.sin(x * .13 + z * .17) * .10 + Math.sin(x * .31 - z * .27) * .07) + r) * v + (m > 8 ? r * .8 : 0) - lago * v; };
  relieve(hi, 260, 300, 92, 104, altH, T(pasto("#8a8a48", "#8c6070")), T(roca("#a89c90", "#5c5660")), 13, .74, 0, -90);
  const agua = suelo(hi, 120, 120, T(pasto("#6f93a6", "#8fb0ba")), 40, -1.9, -45, 14);
  const cinta = (ancho, m, dy, tam) => { const g = new THREE.PlaneGeometry(1, 1, 2, 170), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) { const lado = q.getX(i), s = lado * ancho, z = 40 - (.5 - q.getY(i)) * 220, x = camX(z) + s; q.setXYZ(i, x, Math.max(altH(x, z), altH(camX(z), z)) + dy, z); u.setXY(i, lado + .5, z / tam); } g.computeVertexNormals(); const o = new THREE.Mesh(g, m); hi.add(o); return o; };
  const asf = fiel(tex(64, g => { g.fillStyle = "#6c6e72"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 160; i++) { g.fillStyle = i % 2 ? "rgba(40,42,48,.35)" : "rgba(160,160,156,.3)"; g.fillRect(R(i, 64), R(i + 77, 64), 2, 2); } g.fillStyle = "#d8d4c4"; g.fillRect(3, 0, 2, 64); g.fillRect(59, 0, 2, 64); g.fillRect(31, 4, 2, 26); g.fillStyle = "#8a7c58"; g.fillRect(0, 0, 2, 64); g.fillRect(62, 0, 2, 64); }));
  cinta(4.2, mat(0xffffff, { map: asf, side: THREE.DoubleSide }), .14, 5);
  for (let i = 0; i < 90; i++) { const z = 36 - R(i, 170), s = i % 2 ? 1 : -1, x = camX(z) + s * (3.4 + R(i + 11, 16)); if (altH(x, z) > -1.5) { if (i % 4 === 0) penasco(hi, x, altH(x, z) + .1, z, .5 + R(i, .9), i, false); else cruz(hi, i % 4 === 1 ? helM : abetoM, i % 4 === 1 ? 1.4 : 3 + R(i, 1.4), i % 4 === 1 ? .9 : 6 + R(i + 2, 3), x, altH(x, z) - .2, z); } }
  const nieH = []; for (let i = 0; i < 12; i++) nieH.push(banco(hi, 70, 13, (R(i) - .5) * 120, 10 + R(i + 5, 15), -58 - i * 9, .75, 0xf0f0ea));
  // letrero del camino
  { const z = 6, x = camX(z) + 3.1, g = new THREE.Group(); hi.add(g); g.position.set(x, altH(x, z), z); g.rotation.y = -.25; const t = fiel(tex(256, k => { k.fillStyle = "#f0ece0"; k.fillRect(0, 0, 256, 128); k.strokeStyle = "#2a3a34"; k.lineWidth = 8; k.strokeRect(8, 8, 240, 112); k.fillStyle = "#22302a"; k.textAlign = "center"; k.font = "36px Titular"; k.fillText("CULCARRAN", 128, 60, 190); k.font = "26px Sub"; k.fillText("Conduzca despacio", 128, 98, 180); }, 128)); for (const q of [-.7, .7]) bloque(g, .1, 1.9, .1, T(madera("#8a6a48", 1, true)), q, .95, -.09, 1); bloque(g, 1.9, .98, .07, mat(0xd8d4c8), 0, 1.6, 0); plane(g, 1.84, .92, mat(0xd8d8d8, { map: t }), 0, 1.6, .045); }
  // auto: perfil recortado, no una caja
  const auto = esc => { const g = new THREE.Group(); esc.add(g); const pin = fiel(tex(64, k => { const d = k.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, "#5f8492"); d.addColorStop(.6, "#3f606e"); d.addColorStop(1, "#5c5444"); k.fillStyle = d; k.fillRect(0, 0, 64, 64); for (let i = 0; i < 60; i++) { k.fillStyle = "rgba(120,100,70,.35)"; k.fillRect(R(i, 64), 44 + R(i + 5, 20), 2, 2); } }));
    const f = (pts, w, m) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); const e = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 1 }); e.translate(0, 0, -w / 2); const u = e.attributes.uv, q = e.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) / 3, (q.getY(i) - .3) / 1.0); const o = new THREE.Mesh(e, m); o.rotation.y = -PI / 2; g.add(o); return o; };
    f([[-2.0, .42], [2.0, .42], [2.08, .75], [1.95, 1.0], [1.0, 1.1], [-2.0, 1.12], [-2.08, .8]], 1.62, T(pin, { rim: .4 })); f([[-1.9, 1.12], [.95, 1.12], [.35, 1.72], [-1.75, 1.74]], 1.42, mat(0x3a4a54, { rim: .8, emis: 0x10181c })); f([[-1.8, 1.72], [.42, 1.7], [.35, 1.8], [-1.72, 1.82]], 1.42, T(pin));
    for (const q of [-1, 1]) { for (const z of [-1.8, -.72, .28]) box(g, .05, .62, .09, mat(0x44626e), q * .79, 1.42, z); for (const z of [-1.28, 1.28]) { const r = cil(g, .37, .37, .26, mat(0x24262a), q * .82, .37, z, 12); r.rotation.z = PI / 2; const c = cil(g, .2, .2, .28, mat(0xb8bcc0), q * .825, .37, z, 8); c.rotation.z = PI / 2; } const l = cil(g, .11, .11, .06, mat(0x403c30, { emis: 0xfff0c0 }), q * .6, .82, 2.1, 10); l.rotation.x = PI / 2; box(g, .2, .12, .05, mat(0x601008, { emis: 0x701410 }), q * .66, .86, -2.12); }
    box(g, 1.76, .16, .1, mat(0x33363a), 0, .5, 2.12); box(g, 1.76, .16, .1, mat(0x33363a), 0, .5, -2.12); box(g, .7, .16, .04, mat(0x23262a), 0, .8, 2.13); box(g, .5, .11, .03, mat(0xece8d8), 0, .5, 2.19); g.userData = {}; return g; };
  const coche = auto(hi); const ponAuto = z => { const x = camX(z) - .85, y0 = altH(camX(z), z) + .14; coche.position.set(x, y0, z); coche.rotation.set(0, Math.atan2(camX(z - 1) - camX(z), -1), 0); };
  const luzHi = (t, c = CIELO_DIA) => { hi.background = c; nieH.forEach((n, i) => { n.position.x = n.userData.x0 + t * (1.2 + R(i, 1.5)) - 25; n.lookAt(cam.position.x * .3 + n.position.x * .7, n.position.y, 200); }); setWorld({ amb: 0x9ca0a4, sunDir: [-.7, -.65, -.35], sunCol: 0xf4e0b8, ptPos: [0, 3, 0], ptCol: 0, ptFall: .1, fogNear: 40, fogFar: 330, fogCol: 0xc4d0d4 }); };

  // ---------- PUEBLO ----------
  const vil = new THREE.Scene(); suelo(vil, 160, 160, T(pasto("#7c8448", "#8a7a50")), 0, -.02, 0, 5); suelo(vil, 5, 70, T(piedra("#8c8a84", 6)), 0, .01, -10, 2.2); for (const q of [-1, 1]) { suelo(vil, 1.4, 70, T(hormigon("#a8a49a")), q * 3.1, .06, -10, 1.6); bloque(vil, .16, .12, 70, T(hormigon("#c0bab0")), q * 2.46, .05, -10, 1.2); }
  const pizarra = T(tejas("#5c636e", "#6c6a70")), pared1 = [T(piedra("#a49a8a", 6)), T(hormigon("#e0dace")), T(piedra("#94908a", 6)), T(hormigon("#d8c8a8"))], venD = ventT("#6c8698", "#a8b8bc"), venL = ventT("#ffd88c", "#e0a050"), ventanas = [];
  const casa = (x, z, ry, w, h, k) => { const g = new THREE.Group(); vil.add(g); g.position.set(x, 0, z); g.rotation.y = ry; bloque(g, w, h, 5, pared1[k % 4], 0, h / 2, -2.5, 1.8); bloque(g, w + .06, .35, 5.06, pared1[2], 0, .17, -2.5, 1.4); for (const q of [-1, 1]) { const t = bloque(g, w + .3, .12, 3.3, pizarra, 0, h + .92, -2.5 + q * 1.32, 1.5); t.rotation.x = q * .66; } const pr = prism(g, 5, 1.9, w - .04, pared1[k % 4], 0, h - .02, -2.5); pr.rotation.y = PI / 2; for (const q of [-1, 1]) { bloque(g, .7, 1.3, .6, pared1[2], q * (w / 2 - .4), h + 2.0, -2.5, 1); for (const e of [-.16, .16]) cil(g, .09, .11, .3, mat(0xb0603c), q * (w / 2 - .4) + e, h + 2.8, -2.5, 7); }
    const v = (vx, vy, a = .8, b = 1.05) => { const lit = R(vx * 7 + z + k) > .35, m = mat(0x606060, { map: lit ? venL : venD, emis: 0 }); m.userData = { lit }; ventanas.push(m); plane(g, a, b, m, vx, vy, .02); bloque(g, a + .24, .1, .16, T(hormigon("#d8d4ca")), vx, vy - b / 2 - .04, .05, 1); bloque(g, a + .2, .12, .08, T(hormigon("#c8c4ba")), vx, vy + b / 2 + .05, .03, 1); for (const q of [-1, 1]) box(g, .05, b, .05, mat(0xe8e4d8), vx + q * a / 2, vy, .03); };
    const n = Math.max(2, Math.floor(w / 2)); for (let i = 0; i < n; i++) { const vx = -w / 2 + (i + .5) * w / n; if (h > 4) v(vx, h - 1.0); if (i !== Math.floor(n / 2)) v(vx, 1.55); else { bloque(g, 1.2, 2.25, .06, T(hormigon("#d8d4ca")), vx, 1.12, .03, 1); bloque(g, .95, 2.05, .08, T(madera(["#7a2e2c", "#2e5a48", "#34506e", "#8a5a2c"][k % 4], 5, true)), vx, 1.02, .05, 1); box(g, .06, .06, .05, mat(0xd8b050), vx + .34, 1.0, .11); } } return g; };
  [[-4, 2, 1, 0], [-4, -5.2, 1, 1], [-4, -12, 1, 2], [4, 3, -1, 3], [4, -4.0, -1, 1], [4, -11.4, -1, 0], [-4, -19, 1, 3], [4, -18.6, -1, 2]].forEach(([x, z, s, k], i) => casa(x, z, s * PI / 2, 6.2, i % 3 === 1 ? 3 : 5, k));
  // el pub por fuera, al fondo de la calle
  const letrero = fiel(tex(256, k => { k.fillStyle = "#23463a"; k.fillRect(0, 0, 256, 64); k.strokeStyle = "#e0b860"; k.lineWidth = 4; k.strokeRect(5, 5, 246, 54); k.fillStyle = "#f2d88c"; k.textAlign = "center"; k.font = "900 36px Titular"; k.fillText("EL CIERVO", 128, 45, 220); }, 64));
  const pubF = casa(0, -25, 0, 9, 5, 1); bloque(pubF, 7.2, 2.7, .16, T(madera("#2c5646", 7, true)), 0, 1.35, .02, 1.6); bloque(pubF, 7.5, .16, .4, T(madera("#e0b860", 1)), 0, 3.22, .14, 1); plane(pubF, 4.4, 1.0, mat(0xb0b0b0, { map: letrero, emis: 0xa0a0a0 }), 0, 4.0, .1);
  for (const x of [-2.3, 2.3]) { plane(pubF, 1.9, 1.5, mat(0x303030, { map: venL, emis: 0xd8d8d8 }), x, 1.65, .12); bloque(pubF, 2.2, .3, .3, osc, x, .74, .2, 1); } plane(pubF, 1.25, 2.35, mat(0x303030, { map: fiel(tex(32, k => { const d = k.createLinearGradient(0, 0, 0, 32); d.addColorStop(0, "#ffe0a0"); d.addColorStop(1, "#d88840"); k.fillStyle = d; k.fillRect(0, 0, 32, 32); })), emis: 0xf0f0f0 }), 0, 1.2, .12); for (const q of [-1, 1]) bloque(pubF, .14, 2.5, .2, claro, q * .7, 1.25, .16, 1); bloque(pubF, 1.54, .14, .2, claro, 0, 2.5, .16, 1);
  plane(pubF, .62, .62, mat(0x909090, { map: fiel(tex(64, k => { k.fillStyle = "#23463a"; k.fillRect(0, 0, 64, 64); k.fillStyle = "#f2d88c"; k.beginPath(); k.ellipse(32, 42, 8, 14, 0, 0, 7); k.fill(); k.strokeStyle = "#f2d88c"; k.lineWidth = 3; for (const s of [-1, 1]) { k.beginPath(); k.moveTo(32 + s * 5, 30); k.lineTo(32 + s * 14, 18); k.lineTo(32 + s * 13, 6); k.moveTo(32 + s * 14, 18); k.lineTo(32 + s * 23, 12); k.stroke(); } })), emis: 0x707070, side: THREE.DoubleSide }), 3.6, 3.9, .1);
  { const farol = (x, z) => { cil(vil, .05, .08, 3.2, negro, x, 1.6, z, 7); cil(vil, .17, .11, .36, mat(0, { emis: 0xffdc98 }), x, 3.35, z, 6); cil(vil, .02, .22, .16, negro, x, 3.62, z, 6); }; farol(-2.55, -1.6); farol(2.55, -8.5); farol(-2.55, -15.5); farol(2.55, -20.5); }
  relieve(vil, 240, 70, 46, 10, (x, z) => 2 + clamp((-z - 45) / 30) * (24 + Math.sin(x * .07) * 9 + Math.sin(x * .19 + 2) * 4), T(pasto("#8a8a50", "#8c6474")), T(roca("#a09890", "#5a5660")), 9, .7, 0, -76);
  const nieV = []; for (let i = 0; i < 6; i++) nieV.push(banco(vil, 26, 4, (R(i) - .5) * 14, 1.4 + R(i, 1.4), -13 - i * 5, .5));
  const vV = P("vaughn", vil), vM = P("marcus", vil), vP = GENTE.map(k => P(k, vil)), sombV = [vV, vM, ...vP].map(() => sombra(vil)), autoV = auto(vil); autoV.position.set(1.7, .02, -13.2); autoV.rotation.y = .06;
  const luzVil = (t, m) => { const n = m === "noche", d = m === "dia"; vil.background = n ? CIELO_NOCHE : d ? CIELO_DIA : CIELO_TARDE; ventanas.forEach(v => { const on = v.userData.lit && !d; v.uniforms.map.value = on ? venL : venD; v.uniforms.uColor.value.set(on ? 0x404040 : 0xa0a0a0); v.uniforms.uEmis.value.set(on ? 0xc8c8c8 : 0); }); nieV.forEach((q, i) => { q.position.x = q.userData.x0 + Math.sin(t * .2 + i) * 2; q.material.opacity = d ? .45 : .22; });
    setWorld(n ? { amb: 0x8a8e9e, sunDir: [.4, -.8, -.5], sunCol: 0x9298ac, ptPos: [0, 2.6, -21.5], ptCol: 0xffb868, ptFall: .03, fogNear: 22, fogFar: 130, fogCol: 0x56668a } : { amb: d ? 0xa4a6a8 : 0xa09aa4, sunDir: [-.6, -.6, -.6], sunCol: d ? 0xe4d8bc : 0xf0c498, ptPos: [0, 2.6, -21], ptCol: 0xc88840, ptFall: .05, fogNear: 18, fogFar: 130, fogCol: d ? 0xc4ced0 : 0xc8b0a8 }); };
  const somb = () => [vV, vM, ...vP].forEach((p, i) => { sombV[i].visible = p.visible; sombV[i].position.set(p.position.x, Math.abs(p.position.x) > 2.4 ? .07 : .03, p.position.z); });
  const LV = [[-1.55, -6.2], [1.5, -7.4], [1.85, -9.6], [-1.75, -9.0], [-2.3, -12.5], [2.4, -12.8]];

  // ---------- pájaros ----------
  const alaG = new THREE.BufferGeometry(); alaG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, .2, 0, 0, -.25, 1, 0, -.12], 3)); const pajM = new THREE.MeshBasicMaterial({ color: 0x1c2026, side: THREE.DoubleSide, fog: false });
  const bandada = (esc, n, k = 1) => { const L = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(), a = new THREE.Mesh(alaG, pajM), b = new THREE.Mesh(alaG, pajM); b.scale.x = -1; g.add(a, b); g.scale.setScalar(k * (.7 + R(i, .6))); esc.add(g); L.push([g, a, b]); } return (t, x, y, z, ex = 1) => L.forEach(([g, a, b], i) => { g.visible = t > R(i + 3, .25); const u = Math.max(0, t - R(i + 3, .25)), an = R(i, 6.28), v = (2.4 + R(i + 9, 3)) * ex; g.position.set(x + (R(i + 20) - .5) * 5 * ex + Math.cos(an) * v * u, y + (1.6 + R(i + 5, 2.6)) * u * ex, z + (R(i + 30) - .5) * 4 * ex + Math.sin(an) * v * u); g.rotation.y = -an + PI / 2; const f = Math.sin(t * 24 + i * 2) * .8; a.rotation.z = f; b.rotation.z = -f; }); };
  // copas del bosque vistas desde arriba (el disparo se oye, no se ve)
  const cop = new THREE.Scene(); const altC = (x, z) => Math.sin(x * .06) * 2 + Math.max(0, -z - 40) * .22 + Math.sin(x * .05 + z * .04) * 3; relieve(cop, 260, 240, 40, 40, altC, T(pasto("#5a6c40", "#7a6a50")), T(roca()), 9, .6, 0, -70);
  for (let i = 0; i < 420; i++) { const x = (R(i) - .5) * 130, z = 16 - R(i + 500, 130), h = 8 + R(i + 900, 6); cruz(cop, abetoM, h * .46, h, x, altC(x, z) - .4, z); } const nieC = []; for (let i = 0; i < 10; i++) nieC.push(banco(cop, 80, 9, (R(i) - .5) * 70, 9 + R(i, 4), -14 - i * 11, .7)); const pajC = bandada(cop, 34, 1.15), pajB = bandada(bos, 14, .24);

  // mira telescópica: máscara fija delante de la cámara
  const miraG = new THREE.Group(); { const t = tex(256, k => { k.clearRect(0, 0, 256, 456); k.fillStyle = "#0a0c0e"; k.beginPath(); k.rect(0, 0, 256, 456); k.moveTo(240, 214); k.arc(128, 214, 112, 0, 7, true); k.fill(); k.strokeStyle = "rgba(20,24,24,.9)"; k.lineWidth = 6; k.beginPath(); k.arc(128, 214, 110, 0, 7); k.stroke(); k.fillStyle = "#101414"; k.fillRect(127, 104, 2, 220); k.fillRect(18, 213, 220, 2); k.fillRect(125, 104, 6, 62); k.fillRect(125, 262, 6, 62); k.fillRect(18, 211, 62, 6); k.fillRect(176, 211, 62, 6); }, 456); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 99; const h = 2 * .3 * Math.tan(25 * PI / 180); m.scale.set(h * 360 / 640, h, 1); m.position.z = -.3; miraG.add(m); } bos.add(miraG);

  // ================= TOMAS =================
  const parM = (t, k) => { posBos(t, { m: [0, -2] }); bM.rotation.y = 0; const d = bM.userData; brazo(bM, "R", -.92, -2.12, .02); d.codoR.rotation.z = -.62; dedo.visible = true; d.head.rotation.set(.06, Math.sin(t) * .05, 0); vida(bM, t, { expr: "neutral", fase: 2 }); ver(lerp(-.25, -.05, k), 1.84, lerp(-.05, -.42, k), -.02, 1.72, -2); return bos; };
  const apunta = (t, k) => { posBos(t, { v: [0, -2.4], aim: true }); bV.rotation.y = 0; brazo(bV, "R", -1.28, -1.02, .10); brazo(bV, "L", -1.74, -.30, -.42); bV.userData.head.rotation.set(.05, 0, .16); vida(bV, t, { expr: "neutral", fase: 4 }); bV.userData.face("neutral"); ver(lerp(-.95, -.78, k), 1.78, lerp(-.75, -.95, k), .06, 1.68, -2.05); return bos; };
  const dedo = loft(bM.userData.manoR, [[-.19, .010, .011], [-.17, .015, .016], [-.09, .016, .018]], mat(new THREE.Color().setRGB(.75, .57, .44), { vc: true, emis: 0x181616 })); dedo.position.z = .02; dedo.visible = false;
  const SH = [
    [0, 2.6, t => hook === "H2" ? apunta(t, easeInOut(t / 2.6)) : hook === "H3" ? (andaB(t, -5.2, .75), ver(.1, 1.45, lerp(-.6, .1, t / 2.6), 0, 1.35, -5), bos) : hook === "H4" ? parM(t, easeInOut(t / 2.6)) : gancho(t)],
    // bosque vacío: solo un rifle apoyado en una roca
    [2.6, 5.45, t => { const k = easeInOut((t - 2.6) / 2.85); posBos(t, { rr: true }); pajB(-1, 0, 0, 0); ver(lerp(.75, .15, k), lerp(1.5, 1.05, k), lerp(1.2, -.35, k), lerp(-.72, -.92, k), lerp(1.12, .85, k), -2.7); return bos; }],
    // el auto por las Highlands y el letrero
    [5.45, 7.25, t => { const u = t - 5.45, z = 20 - u * 5.6; luzHi(t); ponAuto(z); coche.position.y += Math.sin(t * 21) * .012; const zc = z + 8.6; ver(camX(zc) + 1.2, altH(camX(zc), zc) + 2.3, zc, coche.position.x + .35, altH(camX(z), z) + 2.4, z); return hi; }],
    [7.25, 8.85, t => { const u = t - 7.25, z = 13 - u * 6; luzHi(t); ponAuto(z); const zc = 14.2; ver(camX(zc) + 1.7, altH(camX(zc), zc) + 1.7, zc - u * 1.0, camX(6) + 2.3, altH(camX(6), 6) + 2.2, 5); return hi; }],
    // GIRO: el bosque desde arriba; suena el disparo y salen los pájaros
    [8.85, 10.5, t => { const u = t - 8.85; cop.background = CIELO_DIA; setWorld({ amb: 0x8c9698, sunDir: [-.5, -.7, -.5], sunCol: 0xd8ccac, ptPos: [0, 0, 0], ptCol: 0, ptFall: .1, fogNear: 20, fogFar: 150, fogCol: 0xbcc8c8 }); nieC.forEach((n, i) => { n.position.x = n.userData.x0 + Math.sin(t * .3 + i) * 3; }); pajC(u - .75, 0, 12, -34, 1.7); const k = u / 1.65, s = Math.max(0, 1 - Math.abs(u - .85) * 5) * .25; ver(Math.sin(u * 60) * s, lerp(22, 23.5, k), lerp(10, 6, k), 0, lerp(14, 17, k), -40); return cop; }],
    // la calle: caminan con sonrisa tiesa y todos se vuelven a mirar
    [10.5, 13.05, t => { const u = t - 10.5; luzVil(t, "dia"); autoV.visible = false; const z = -5.4 + u * .95; vV.visible = vM.visible = true; cero(vV); cero(vM); vV.position.set(.42, 0, z); vM.position.set(-.44, 0, z - .35); vV.rotation.y = vM.rotation.y = 0; caminar(vV, t, 5, .4); caminar(vM, t + .6, 5, .4); vV.userData.head.rotation.y = Math.sin(t * 2.2) * .28; vida(vV, t, { expr: "grin", fase: 1 }); vida(vM, t, { expr: "smile", fase: 4 });
      vP.forEach((p, i) => { p.visible = true; cero(p); p.position.set(LV[i][0], .02, LV[i][1]); mira(p, 0, z + .3); vida(p, t, { expr: "neutral", fase: i }); }); somb(); ver(lerp(.15, 0, u / 2.5), 1.62, lerp(-.4, .55, u / 2.55), 0, 1.5, -6); return vil; }],
    // una noche antes: brindis
    [13.05, 15.35, t => { const u = t - 13.05; luzPub(t); mesaF.visible = false; eco.visible = false; gentePub(t, { expr: "grin", tx: 0, tz: .6 }); pV.visible = pM.visible = true; cero(pV); cero(pM); pintaL.visible = true; pintaR.visible = false; pV.position.set(.47, 0, .5); pM.position.set(-.47, 0, .45); pV.rotation.y = -.3; pM.rotation.y = .3; const a = easeOut(prog(u, .15, .5)), c = Math.max(0, 1 - Math.abs(u - .75) * 4) * .1; brazo(pV, "L", lerp(-.6, -1.02, a), lerp(-1.2, -.62, a), .10 - c); brazo(pM, "R", lerp(-.6, -1.02, a), lerp(-1.2, -.62, a), .10 - c); pueb.forEach((p, i) => { if (p.userData.cosaR) brazo(p, "R", lerp(-.6, -2.1, a), -.6, .12); }); vida(pV, t, { expr: "grin", fase: 1 }); vida(pM, t, { expr: "grin", fase: 5 }); const k = easeInOut(u / 2.3); ver(lerp(-.25, .2, k), 1.66, lerp(3.35, 3.15, k), 0, 1.62, 0); return pub; }],
    // la ecografía
    [15.35, 16.95, t => { const u = t - 15.35; luzPub(t); solo(pV, pueb[1]); mesaF.visible = false; cero(pueb[1]); pueb[1].position.set(-1.1, 0, -2.35); pueb[1].rotation.y = .4; vida(pueb[1], t, { expr: "smile" }); cero(pV); pV.position.set(0, 0, .6); pV.rotation.y = -.18; brazo(pV, "R", -.4, -.9, .25); pintaL.visible = false; pintaR.visible = true; brazo(pV, "L", -.62, -1.35, -.05); eco.visible = true; eco.position.set(.05, -.17, .06); eco.rotation.set(1.72, .1, .1); pV.userData.head.rotation.set(.24, .22, 0); vida(pV, t, { expr: "smile", fase: 1 }); const k = easeInOut(u / 1.6); ver(lerp(-.30, -.22, k), 1.80, lerp(2.45, 2.28, k), -.11, 1.60, .6); return pub; }],
    // WOW: las Highlands enormes y el auto chiquito
    [16.95, 19.6, t => { const u = t - 16.95, k = easeInOut(u / 2.65); luzHi(t); const z = 17 - u * 13; ponAuto(z); ver(camX(24) + lerp(1, 9, k), lerp(6, 30, k), lerp(32, 52, k), lerp(camX(6), 2, k), lerp(3, 17, k), -50); return hi; }],
    // CTA: el pub de noche, por fuera; llegan los dos
    [19.6, 23.1, t => { const u = t - 19.6; luzVil(t, "noche"); autoV.visible = false; vP.forEach((p, i) => { p.visible = i < 3; cero(p); p.position.set([-1.9, 2.1, 1.35][i], .02, [-23.4, -23.3, -23.8][i]); mira(p, .2, -10); vida(p, t, { expr: "neutral", fase: i }); }); vV.visible = vM.visible = true; const z = -12.5 - u * 1.1; for (const [p, x, f] of [[vV, .42, 0], [vM, -.45, .7]]) { cero(p); p.position.set(x, 0, z - f * .4); p.rotation.y = PI; caminar(p, t + f, 5, .42); p.userData.face("neutral"); } somb(); const k = u / 3.5; ver(lerp(-.7, .15, k), lerp(1.9, 1.65, k), lerp(-6.6, -11.4, k), 0, lerp(2.5, 2.25, k), -25); return vil; }],
    // el jefe del pueblo los presenta; la cámara rodea la mesa
    [23.1, 25.65, t => { const u = t - 23.1; luzPub(t); eco.visible = false; mesaF.visible = true; mesaF.position.set(0, 0, .35); const lug = [[-.05, -.62], [-1.5, -2.35], [.95, -.75], [-1.0, -.6], [1.75, -1.6], [-.75, -2.2]]; gentePub(t, { expr: "smile", tx: 0, tz: 1.4, lug }); vida(pueb[0], t, { expr: "smile", hablando: true }); brazo(pueb[0], "L", -.9 + Math.sin(t * 4) * .15, -.7, .5); pV.visible = pM.visible = true; for (const [p, x, r] of [[pV, .72, -.8], [pM, -.72, .8]]) { cero(p); p.position.set(x, 0, .62); p.rotation.y = r; brazo(p, "R", -.7, -1.2, .05); vida(p, t, { expr: "smile", fase: x }); } const a = lerp(-.34, .3, easeInOut(u / 2.55)); ver(Math.sin(a) * 3.3, 1.86, .3 + Math.cos(a) * 3.1, 0, 1.42, 0); return pub; }],
    // caras del pueblo, una por una
    [25.65, 28.4, t => { const u = t - 25.65; luzPub(t, 1); eco.visible = false; mesaF.visible = false; pV.visible = pM.visible = false; const L = [[-1.15, -1.0], [-.55, -1.35], [.05, -1.0], [.62, -1.3], [1.2, -1.0], [1.8, -1.3]], o = [5, 1, 0, 2, 3, 4]; o.forEach((q, i) => { const p = pueb[q]; p.visible = true; cero(p); p.position.set(L[i][0] * 1.05, 0, L[i][1]); }); const x = lerp(-1.0, 1.55, easeInOut(u / 2.75)); o.forEach((q, i) => { const p = pueb[q]; mira(p, x, 1.0); if (p.userData.cosaR) brazo(p, "R", -.5, -1.2, .1); p.userData.head.rotation.x = .04; vida(p, t, { expr: u < .7 ? "smile" : "neutral", fase: i }); }); ver(x, 1.74, .95, x, 1.62, -1); return pub; }],
    // al amanecer, con resaca
    [28.4, 31.35, t => { const u = t - 28.4; andaB(u, -6.4, .85, u > 1.0 && u < 1.6 ? "closed" : "triste"); const z = -6.4 + .85 * u; ver(lerp(-.15, .2, u / 3), 1.35, z + lerp(3.7, 3.1, u / 3), .02, 1.32, z - .4); return bos; }],
    [31.35, 32.95, t => { const u = t - 31.35; posBos(t, { ci: [-.45, -9.2, 1.0] }); const s = easeInOut(prog(u, .25, .5)); cie.userData.cu.rotation.set(lerp(1.5, .28, s), 0, 0); cie.userData.h.rotation.set(lerp(.1, -.1, s), lerp(0, -.75, s), 0); const k = u / 1.6; ver(lerp(-.3, -.1, k), 1.2, lerp(-3.7, -4.5, k), -.05, 1.3, -9.2); return bos; }],
    [32.95, 33.75, t => apunta(t, easeOut((t - 32.95) / .8))],
    // por la mira; corte a negro antes del disparo
    [33.75, 35.0, t => { const u = t - 33.75; posBos(t, { ci: [-.62, -9.2, 1.15] }); cie.userData.cu.rotation.set(.22, 0, 0); cie.userData.h.rotation.set(-.08, -.75 - prog(u, .5, .3) * .1, 0); ver(.06 + Math.sin(t * 2.3) * .05, 1.42, -6.4, Math.sin(t * 2.3) * .09 + .12, 1.38 + Math.sin(t * 3.1) * .035, -9.2); miraG.visible = true; return bos; }],
    // Marcus pide silencio
    [35.0, 36.75, t => parM(t, easeInOut((t - 35) / 1.75))],
    // de vuelta en el pueblo: se arreglan la cara y entran al pub
    [36.75, 38.5, t => { const u = t - 36.75; luzVil(t, "tarde"); autoV.visible = false; const z = -17.2 + u * .5; vP.forEach((p, i) => { p.visible = i !== 1; cero(p); p.position.set([-1.75, 0, 1.8, -1.95, 1.95, 2.1][i], .03, [-21.0, 0, -21.4, -23.4, -23.6, -23.0][i]); mira(p, 0, z); vida(p, t, { fase: i }); }); vV.visible = vM.visible = true; const s = u > .85; for (const [p, x, f] of [[vV, .36, 0], [vM, -.38, .6]]) { cero(p); p.position.set(x, 0, z - f * .5); p.rotation.y = 0; caminar(p, t + f, 4.4, .34); vida(p, t, { expr: s ? (f ? "smile" : "grin") : (f ? "neutral" : "triste"), fase: f * 5 }); } somb(); ver(.05, 1.68, z + lerp(3.9, 3.3, u / 1.75), 0, 1.6, z - 1); return vil; }],
    [38.5, 40.25, t => { const u = t - 38.5; luzVil(t, "tarde"); autoV.visible = false; const z = -19.6 - u * 1.0; vP.forEach((p, i) => { p.visible = true; cero(p); p.position.set([-1.75, 2.9, 1.7, -2.6, 2.45, -3.0][i], .03, [-23.3, -21.0, -23.4, -21.8, -22.2, -20.2][i]); mira(p, 0, z); vida(p, t, { fase: i }); }); vV.visible = vM.visible = true; for (const [p, x, f] of [[vV, .4, 0], [vM, -.42, .6]]) { cero(p); p.position.set(x, 0, z); p.rotation.y = PI; caminar(p, t + f, 4.6, .36); } somb(); ver(0, lerp(2.15, 1.95, u / 1.75), lerp(-15.2, -16.1, u / 1.75), 0, 1.95, -25); return vil; }],
    // comerse las uñas
    [40.25, 43.2, t => { const u = t - 40.25; luzPub(t, 1); eco.visible = false; mesaF.visible = true; mesaF.position.set(.0, 0, 1.0); gentePub(t, { tx: 0, tz: .6 }); pM.visible = false; pV.visible = true; cero(pV); pV.position.set(0, 0, .25); pV.rotation.y = 0; brazo(pV, "R", -.75, -.75, .2); const tb = Math.sin(t * 34) * .02; pintaL.visible = false; brazo(pV, "L", -.95 + tb, -2.12 + tb, .02); pV.userData.codoL.rotation.z = .50; pV.userData.head.rotation.set(.1, .3 * Math.sign(Math.sin(t * 2.1)) * easeOut(clamp(Math.abs(Math.sin(t * 2.1)) * 2)), 0); vida(pV, t, { expr: "triste", fase: 3 }); const k = easeInOut(u / 2.95); ver(lerp(-.35, .1, k), lerp(1.78, 1.74, k), lerp(2.3, 1.95, k), 0, 1.60, .2); return pub; }],
    // título: los dos en el centro y el pueblo cerrando el círculo
    [43.2, 45.4, t => { const u = t - 43.2; luzPub(t, 1); eco.visible = false; mesaF.visible = false; const n = lerp(1.0, .86, easeInOut(u / 2.2)), lug = [[0, -2.0], [-1.0, -1.7], [1.05, -1.6], [-1.42, -.6], [1.5, -.4], [.55, -2.5]].map(([x, z]) => [x * n, z * n]); gentePub(t, { tx: 0, tz: .2, lug }); pV.visible = pM.visible = true; for (const [p, x, r] of [[pV, .32, .25], [pM, -.36, -.25]]) { cero(p); p.position.set(x, 0, .35); p.rotation.y = r; brazo(p, "R", -.6, -1.2, .1); vida(p, t, { expr: "smile", fase: x * 9 }); } const k = easeInOut(u / 2.2); ver(0, lerp(2.5, 2.35, k), lerp(3.9, 3.4, k), 0, 1.35, -.4); return pub; }],
    // la pregunta: se miran de reojo
    [45.4, 47.0, t => { const u = t - 45.4; luzPub(t, 1); mesaF.visible = false; gentePub(t, { tx: 0, tz: 1 }); pV.visible = pM.visible = true; cero(pV); cero(pM); pV.position.set(.33, 0, .55); pM.position.set(-.33, 0, .35); const s = easeInOut(prog(u, .25, .45)); pV.rotation.y = -.15; pM.rotation.y = .15; brazo(pV, "R", -.7, -1.2, .1); brazo(pM, "R", -.6, -1.2, .0); pV.userData.head.rotation.y = -.75 * s; pM.userData.head.rotation.y = .75 * s; vida(pV, t, { expr: "triste", fase: 1 }); vida(pM, t, { expr: "neutral", fase: 4 }); ver(lerp(.12, -.05, u / 1.6), 1.74, lerp(2.75, 2.5, u / 1.6), 0, 1.62, .3); return pub; }],
    [47.0, PL, t => { const s = gancho(t - PL + 1.2 > 1.19 ? 0 : (PL - t) * .15); const u = t - 47; if (u < .45) pV.userData.face("triste"); else pV.userData.face("grin"); return s; }],
    [PL, 99, () => gancho(0)],
  ];

  const PUNCH = [[.05, .55], [4.55, 5.3], [9.6, 10.4], [11.3, 12.1], [14.5, 15.2], [18.6, 19.3], [24.9, 25.6], [27.5, 28.2], [32.3, 32.9], [38.9, 39.6], [42.4, 43.1], [46.5, 47.0]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .10 * easeOut(prog(t, p[0], .15)) : 1; };
  const [lin, voz1] = HOOKS[hook];
  const TITLES = [
    { t0: -1, t1: 2.6, lines: lin, size: 118 },
    { t0: 9.62, t1: 10.5, lines: ["UN DISPARO"], accent: true, size: 140 },
    { t0: 13.2, t1: 15.35, lines: [], sello: "CALIBRE (2018) · NETFLIX", selloT: 13.3 },
    { t0: 19.75, t1: 23.1, lines: ["VIDEOCLUB64"], size: 124, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 21.2 },
    { t0: 25.8, t1: 28.3, lines: ["YA SABEN", "QUIÉNES SON"], accent: true, size: 112 },
    { t0: 43.4, t1: 45.4, lines: ["CALIBRE"], size: 150, sello: "(2018) · VELA EN NETFLIX", selloT: 43.8 },
    { t0: 45.6, t1: 47.0, lines: ["¿DIRÍAS", "LA VERDAD?"], size: 118 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], size: 118 },
  ];
  const subs = VOZ.map(([a, b, s], i) => [a - .05, Math.min(b + .2, i < VOZ.length - 1 ? VOZ[i + 1][0] - .02 : b + .1), i ? s : voz1]);
  return { dur: corto ? 2.6 : DUR, watermark: "Videoclub64", subStyle: { y: 1330, size: 88, maxWords: 3 }, titles: TITLES, subs, sfx: [], brillo: 1.05,
    update(t) {
      if (hook !== "H1" && t >= 47.0) { const k = t >= PL ? 0 : .3 * (PL - t); miraG.visible = false; return { scene: SH[0][2](k), camera: cam }; } // cada variante cierra en su propio gancho
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1]; miraG.visible = false; pajB(-1, 0, 0, 0); const scene = s[2](t); if (miraG.visible) { miraG.position.copy(cam.position); miraG.quaternion.copy(cam.quaternion); }
      return { scene, camera: cam, zoom: zoomAt(t), dark: t >= 34.4 && t < 35.0 ? 1 : 0, flash: Math.max(0, 1 - Math.abs(t - 9.62) * 7) * .5 }; } };
}
