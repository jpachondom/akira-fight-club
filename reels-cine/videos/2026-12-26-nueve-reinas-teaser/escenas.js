// Videoclub64 · "¿Cuál es la falsa?" — Nueve reinas (2000) · 48,4 s · look N64, familia "actores"
// SIN VOZ: los tiempos de VOZ son estimados (≈2,7 palabras por segundo). Cuando llegue el audio de ElevenLabs se reemplazan por los medidos y se activa VOICE.
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";
import { madera, hormigon, tela, alfombra, cielo, bloque, suelo, cruz, follaje, piedra, papelMural, tablas } from "/estilo3d/texturas.js";
import { baldosas } from "/estilo3d/escenarios.js";
import { loft, vida, caminar, sentar } from "/estilo3d/personajes.js";
import "./personajes_nr.js";

const PLATAFORMA = "DISNEY+";
const VOICE = null; // "videos/2026-12-26-nueve-reinas-teaser/audio/voz.wav"
export const VOZ = [
  [0.0, 1.5, "¿Cuál es la *falsa*?"],
  [1.7, 2.9, "Míralas *bien*."],
  [3.2, 5.0, "Con estas *estampillas*,"],
  [5.1, 7.5, "hay en juego *medio* *millón* de dólares."],
  [7.9, 10.1, "Pero lo difícil no es encontrar la *falsa*…"],
  [10.4, 12.4, "es saber cuál de *ellos dos* miente."],
  [12.7, 14.7, "Juan estafa a una cajera… y lo *atrapan*."],
  [14.9, 16.2, "Un *policía* se lo lleva."],
  [16.4, 17.6, "Pero *no* es policía."],
  [17.7, 19.2, "Es Marcos: *otro* estafador."],
  [19.5, 22.0, "Y en esta ciudad, *cualquiera* puede ser el próximo."],
  [22.3, 25.3, "Esto es *Videoclub64*: joyitas del cine. *Sígueme*."],
  [25.6, 28.2, "Marcos le propone ser socios. Un solo *día*."],
  [28.5, 30.4, "Y ahí les cae el *golpe* de sus vidas:"],
  [30.5, 33.3, "venderle estampillas *falsas* a un *millonario*."],
  [33.6, 36.0, "Pero el comprador se va del país *mañana*."],
  [36.3, 38.0, "Así que Juan tiene *horas*"],
  [38.1, 40.5, "para decidir si confía en un *mentiroso*."],
  [40.9, 42.2, "Se llama: *Nueve* *reinas*."],
  [42.3, 43.7, "Y está en *Disney* *Plus*."],
  [44.0, 46.3, "¿En quién confiarías: en *Juan* o en *Marcos*?"],
  [46.5, 47.5, "Y ahora *dime*…"],
];
const PL = 47.5, DUR = 48.4;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 360 / 640, 0.04, 900);
  const R = (i, m = 1) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: false });
  const T = (map, o = {}) => mat(0xffffff, { map, ...o });
  const fiel = t => { t.colorSpace = THREE.NoColorSpace; return t; };
  const pint = (w, h, f) => fiel(tex(w, g => f(g, w, h), h));
  const plane = (p, w, h, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
  const acost = (p, w, h, m, x, y, z, rz = 0) => { const o = plane(p, w, h, m, x, y, z); o.rotation.set(-Math.PI / 2, 0, rz); return o; };
  const cil = (p, a, b, h, m, x, y, z, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };
  const cuarto = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1), m); o.position.set(x, y, z); p.add(o); return o; };
  const mira = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  // pose completa en cada cuadro: brazos [x, z], codos x, cabeza [x, y]
  const pose = (p, { L = [0, 0], RR = [0, 0], cL = -.18, cR = -.18, h = [0, 0] } = {}) => { const d = p.userData; d.armL.rotation.set(L[0], 0, -.15 + L[1]); d.armR.rotation.set(RR[0], 0, .15 + RR[1]); d.codoL.rotation.set(cL, 0, 0); d.codoR.rotation.set(cR, 0, 0); d.head.rotation.set(h[0], h[1], 0); for (const k of ["piernaL", "piernaR", "rodillaL", "rodillaR"]) d[k].rotation.x = 0; };
  const nuevo = (sc, k, o) => { const p = persona(k, o); sc.add(p); return p; };
  const camara = (a, b, k, la, lb = la) => { cam.position.set(...a.map((v, i) => lerp(v, b[i], k))); cam.lookAt(...la.map((v, i) => lerp(v, lb[i], k))); };

  // ================= ESTAMPILLAS (diseño propio: perfil de reina, 1923) =================
  // La diferencia es real y se puede encontrar: a la falsa le falta una perla en la corona.
  const sello = (g, W, H, { falsa = false, color = "#7d3540" } = {}) => { const u = W / 100, r = 2.6 * u; g.save();
    g.fillStyle = "#f1e6cc"; g.fillRect(3 * u, 3 * u, W - 6 * u, H - 6 * u); g.globalCompositeOperation = "destination-out"; for (let i = 0; i <= 14; i++) for (const y of [3 * u, H - 3 * u]) { g.beginPath(); g.arc(3 * u + i * (W - 6 * u) / 14, y, r, 0, 7); g.fill(); } for (let i = 0; i <= 18; i++) for (const x of [3 * u, W - 3 * u]) { g.beginPath(); g.arc(x, 3 * u + i * (H - 6 * u) / 18, r, 0, 7); g.fill(); } g.globalCompositeOperation = "source-over";
    const x0 = 11 * u, y0 = 11 * u, w = W - 22 * u, h = H - 22 * u; g.fillStyle = color; g.fillRect(x0, y0, w, h); g.strokeStyle = "#f1e6cc"; g.lineWidth = 1.2 * u; g.strokeRect(x0 + 3 * u, y0 + 3 * u, w - 6 * u, h - 6 * u);
    g.fillStyle = "#e9d6ae"; g.beginPath(); g.ellipse(W / 2, 55 * u, 29 * u, 34 * u, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(90,30,36,.35)"; g.lineWidth = .7 * u; g.save(); g.clip(); for (let y = 20; y < 92; y += 3.2) { g.beginPath(); g.moveTo(0, y * u); g.lineTo(W, y * u); g.stroke(); }
    // perfil hacia la izquierda: hombros, cuello, rostro, moño y corona
    const P = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)); g.closePath(); g.fill(); };
    P(color, [[26, 92], [34, 82], [46, 77], [47, 68], [62, 66], [63, 76], [76, 82], [82, 92]]);
    P("#6a2430", [[45, 34], [60, 31], [70, 38], [74, 50], [70, 62], [62, 70], [54, 68], [48, 50]]);
    P("#fbf3dd", [[41, 38], [53, 36], [58, 46], [58, 60], [61, 72], [47, 74], [48, 67], [40, 67], [38, 62], [39, 59], [37.5, 57], [38.5, 55], [34.5, 52.5], [39, 46]]);
    P("#6a2430", [[42.5, 47.5], [47, 46.6], [47, 48], [42.5, 48.8]]); P("#6a2430", [[43, 50.4], [47, 49.8], [46, 52]]); P("#a8323c", [[38, 59.6], [43, 58.8], [42, 61.6]]);
    P("#e0a93a", [[40, 38], [36, 22], [44, 30], [48, 18], [54, 29], [62, 18], [63, 30], [72, 26], [66, 40], [54, 35]]); g.restore();
    [[36, 21], [48, 17], [62, 17], [72, 25]].forEach(([x, y], i) => { if (falsa && i === 2) return; g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(x * u, y * u, 3.1 * u, 0, 7); g.fill(); g.strokeStyle = "#6a2430"; g.lineWidth = .7 * u; g.stroke(); });
    g.fillStyle = "#e0a93a"; g.beginPath(); g.arc(61 * u, 62 * u, 2 * u, 0, 7); g.fill();
    g.fillStyle = "#f7ecd2"; g.textAlign = "center"; g.font = `900 ${13 * u}px Titular`; g.fillText("REINA", W / 2, H - 19.5 * u); g.font = `900 ${9 * u}px Titular`; g.textAlign = "left"; g.fillText("9", x0 + 6 * u, H - 20 * u); g.textAlign = "right"; g.fillText("9", W - x0 - 6 * u, H - 20 * u); g.restore(); };
  const SW = 200, SH2 = 250;
  const selloT = f => { const t = pint(SW, SH2, g => { g.clearRect(0, 0, SW, SH2); sello(g, SW, SH2, { falsa: f }); }); t.anisotropy = 8; return t; };
  const fieltro = tela("#3f6b52"), fieltroC = "#41694f";
  const lupaT = f => { const t = pint(SW + 60, SH2 + 60, (g, w, h) => { g.fillStyle = "#4f7f62"; g.fillRect(0, 0, w, h); const c = document.createElement("canvas"); c.width = SW; c.height = SH2; sello(c.getContext("2d"), SW, SH2, { falsa: f }); g.drawImage(c, 30, 30); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const stV = selloT(false), stF = selloT(true), luV = lupaT(false), luF = lupaT(true);
  // la plancha: nueve sellos en 3 × 3
  const planchaT = pint(300, 372, (g, W, H) => { g.fillStyle = "#e6d8b6"; g.fillRect(0, 0, W, H); const c = document.createElement("canvas"); c.width = 94; c.height = 118; const cols = ["#7d3540", "#3a5a72", "#50683f", "#7a6038", "#7d3540", "#5a4668", "#3a5a72", "#8c5638", "#50683f"]; for (let i = 0; i < 9; i++) { const k = c.getContext("2d"); k.clearRect(0, 0, 94, 118); sello(k, 94, 118, { color: cols[i] }); g.drawImage(c, 5 + (i % 3) * 98, 6 + Math.floor(i / 3) * 121); } });

  // mano con manga (Marcos: traje gris y puño celeste); el eje de los dedos apunta a −z
  const manoDe = (padre, { piel = 0xcdb09c, manga = "#3a3f4c", puno = 0xa9c4de } = {}) => { const h = new THREE.Group(); padre.add(h); const pv = mat(piel, { vc: true }), mm = T(tela(manga), { vc: true }), pu = mat(puno, { vc: true });
    const ac = (m, x, y, z, ry = 0) => { m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); return m; };
    ac(loft(h, [[-.2, .11, .07], [-.05, .155, .085], [.1, .165, .08], [.19, .14, .06]], pv, { lados: 8 }), 0, 0, 0);
    [[-.115, .13, .2, .14], [-.04, .17, .2, .04], [.04, .17, .19, -.04], [.11, .13, .15, -.12]].forEach(([x, z, l, r]) => { const d = ac(loft(h, [[0, .04, .045], [l * .55, .038, .042], [l, .02, .02]], pv), x, -.02, -z, r); d.rotation.x = -Math.PI / 2 - .5; });
    ac(loft(h, [[0, .048, .05], [.13, .042, .045], [.22, .02, .022]], pv), -.13, -.02, .02, .7);
    ac(loft(h, [[0, .14, .11], [.08, .14, .11]], pu, { lados: 8 }), 0, .01, .26); ac(loft(h, [[0, .19, .15], [.7, .165, .125]], mm, { lados: 8 }), 0, .02, .94); return h; };

  // ================= MESA (gancho y loop) =================
  const mesa = new THREE.Scene(); mesa.background = new THREE.Color(0x24382e);
  suelo(mesa, 9, 9, T(fieltro), 0, 0, 0, 1.6); for (const x of [-2.4, 2.4]) bloque(mesa, .5, .3, 9, T(madera("#8a5632", 3, true)), x, .05, 0, 1.4);
  const sV = acost(mesa, .92, 1.15, T(stV, { emis: 0x3a3630 }), -.52, .035, 0, .05), sF = acost(mesa, .92, 1.15, T(stF, { emis: 0x3a3630 }), .52, .035, 0, -.04);
  for (const [s, r] of [[sV, .05], [sF, -.04]]) { const q = acost(mesa, .92, 1.15, basic(0x16241c, .45), s.position.x + .035, .012, .04, r); q.renderOrder = -1; }
  // utilería de falsificador alrededor
  const lapiz = cil(mesa, .03, .03, .9, T(madera("#d8a83a", 2)), 1.15, .06, -1.15, 6); lapiz.rotation.set(Math.PI / 2, 0, .9); { const f = cil(mesa, .17, .19, .26, mat(0x2a3a6a), -1.2, .13, -1.25, 10); cil(mesa, .08, .08, .1, mat(0xc8a050), f.position.x, .3, f.position.z, 8); }
  for (let i = 0; i < 3; i++) acost(mesa, .5, .62, T(planchaT), 1.25 - i * .12, .012 + i * .006, 1.5 + i * .07, .35 - i * .2);
  const lupa = new THREE.Group(); mesa.add(lupa); { const dor = mat(0xc8a868), a = new THREE.Mesh(new THREE.TorusGeometry(.42, .045, 8, 22), dor); a.rotation.x = Math.PI / 2; lupa.add(a); const c = loft(lupa, [[0, .04, .04], [.12, .055, .055], [.5, .07, .07], [.62, .05, .05]], T(madera("#5a3020", 2), { vc: true }), { lados: 8 }); c.rotation.x = Math.PI / 2; c.position.z = .43; }
  const lente = new THREE.Mesh(new THREE.CircleGeometry(.41, 26), T(luV, { emis: 0x5a564e })); lente.rotation.x = -Math.PI / 2; lente.position.y = -.01; lupa.add(lente);
  const brillo = new THREE.Mesh(new THREE.RingGeometry(.29, .34, 14, 1, 2.0, .9), basic(0xffffff, .5)); brillo.rotation.x = -Math.PI / 2; brillo.position.y = .012; lupa.add(brillo);
  const manoL = manoDe(lupa); manoL.scale.setScalar(1.15); manoL.position.set(.02, .08, 1.02); manoL.rotation.x = .1;
  const lentePos = lente.geometry.attributes.position, lenteUv = lente.geometry.attributes.uv;
  const mesaToma = (lx, lz, k, z0 = 0) => { setWorld({ amb: 0xa09c94, sunDir: [-.35, -1, -.35], sunCol: 0xffe8c0, ptPos: [-.6, 2.0, -.4], ptCol: 0xffc880, ptFall: .4, fogNear: 6, fogFar: 18, fogCol: 0x24382e });
    lupa.position.set(lx, .34, lz); lupa.rotation.y = -.3 + lx * .12; const s = lx < 0 ? sV : sF; lente.material.uniforms.map.value = lx < 0 ? luV : luF; const c = Math.cos(lupa.rotation.y), sn = Math.sin(lupa.rotation.y), Z = 1.5;
    for (let i = 0; i < lentePos.count; i++) { const x = lentePos.getX(i), z = -lentePos.getY(i), wx = (lx + (x * c + z * sn) / Z) - s.position.x, wz = (lz + (-x * sn + z * c) / Z) - s.position.z; lenteUv.setXY(i, (wx / .92 * SW + (SW + 60) / 2) / (SW + 60), (-wz / 1.15 * SH2 + (SH2 + 60) / 2) / (SH2 + 60)); } lenteUv.needsUpdate = true;
    camara([0, 3.95 - z0, 1.75], [0, 3.7 - z0, 1.6], k, [0, 0, .1]); return mesa; };
  const lupaEn = t => { const k = easeInOut(prog(t, .25, 1.2)), b = easeInOut(prog(t, 1.75, .9)); return [lerp(lerp(-.5, .5, k), -.4, b), lerp(lerp(-.04, -.1, k), -.16, b)]; };

  // ================= MALETÍN (medio millón) =================
  const mal = new THREE.Scene(); mal.background = new THREE.Color(0x3a2c26);
  suelo(mal, 10, 10, T(madera("#8f6038", 5)), 0, 0, 0, 2.2);
  const cuero = T(tela("#7a4a2c")), maletin = new THREE.Group(); mal.add(maletin);
  bloque(maletin, 2.0, .08, 1.35, cuero, 0, .04, 0, .5); for (const [w, d, x, z] of [[2.0, .08, 0, .64], [2.0, .08, 0, -.64], [.08, 1.35, -.98, 0], [.08, 1.35, .98, 0]]) bloque(maletin, w, .4, d, cuero, x, .2, z, .5);
  const tapaPiv = new THREE.Group(); tapaPiv.position.set(0, .42, -.66); maletin.add(tapaPiv); bloque(tapaPiv, 2.0, .1, 1.35, cuero, 0, 0, .66, .5); bloque(tapaPiv, 1.86, .02, 1.2, T(tela("#a83c3e", "#c8645a")), 0, -.055, .66, .4); for (const x of [-.6, .6]) box(tapaPiv, .16, .12, .05, mat(0xe0b850), x, -.02, 1.36);
  const billeteT = pint(128, 64, g => { g.fillStyle = "#a9c69a"; g.fillRect(0, 0, 128, 64); g.strokeStyle = "#4a7a50"; g.lineWidth = 4; g.strokeRect(5, 5, 118, 54); g.fillStyle = "#6a9a68"; g.beginPath(); g.ellipse(64, 32, 17, 21, 0, 0, 7); g.fill(); g.fillStyle = "#dbe8cc"; g.beginPath(); g.arc(64, 27, 8, 0, 7); g.fill(); g.fillRect(53, 37, 22, 12); g.fillStyle = "#2e5a38"; g.font = "900 17px Titular"; g.textAlign = "center"; g.fillText("100", 27, 25); g.fillText("100", 101, 52); });
  const fajoL = T(pint(32, 32, g => { g.fillStyle = "#c4d4b0"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#7f9a78"; for (let y = 0; y < 32; y += 3) g.fillRect(0, y, 32, 1); })), fajoM = [fajoL, fajoL, T(billeteT), fajoL, fajoL, fajoL], fajaM = mat(0xe8d8a0);
  const fajo = (p, x, y, z, ry = 0) => { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; box(g, .44, .13, .22, fajoM); box(g, .09, .134, .224, fajaM, 0, .001, 0); return g; };
  for (let c = 0; c < 4; c++) for (let f = 0; f < 5; f++) for (let n = 0; n < 2; n++) fajo(maletin, -.71 + c * .475, .15 + n * .14, -.49 + f * .245);
  const planM = T(planchaT, { emis: 0x34322c }), planch = new THREE.Group(); mal.add(planch); acost(planch, .86, 1.07, planM, 0, 0, 0); acost(planch, .94, 1.15, basic(0xf4efe0, .35), 0, -.006, 0);
  const billetes = Array.from({ length: 14 }, (_, i) => plane(mal, .44, .2, T(billeteT, { side: THREE.DoubleSide }), 0, -9, 0));

  // ================= CIUDAD (avenida, veredas, obelisco) =================
  const ciu = new THREE.Scene(); const DIA = cielo({ arriba: "#4a86c4", medio: "#93bfe0", abajo: "#efe6d0", cantidad: .42 }), TARDE = cielo({ arriba: "#4a5a94", medio: "#d08a70", abajo: "#fbc878", nube: "#ffdcae", sombra: "#a86a70", cantidad: .5 });
  const asf = T(hormigon("#7c7a7c")), ver = T(baldosas("#d8c492", "#e6d6aa")), cordon = T(hormigon("#b8b2a4"));
  suelo(ciu, 17, 150, asf, 0, 0, -50, 4); for (const q of [-1, 1]) { const v = suelo(ciu, 5.4, 150, ver, q * 11, .14, -50, 1.2); bloque(ciu, .22, .16, 150, cordon, q * 8.4, .07, -50, 1.5); }
  for (let i = 0; i < 9; i++) acost(ciu, 1.0, 4.2, mat(0xe8e4d8), -7 + i * 1.75, .015, .6); for (const x of [-4.2, 4.2]) for (let i = 0; i < 14; i++) acost(ciu, .16, 2, mat(0xe8dfc0), x, .012, -6 - i * 5);
  // edificio porteño: cornisas, balcones de hierro, persianas; un piso por celda
  const porteno = (c, c2, nx = 4, ny = 6) => { const t = pint(192, 256, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.06)"; g.fillRect(R(i, W), R(i + 400, H), 3 + R(i + 9, 9), 2); } const a = W / nx, b = H / ny;
    for (let j = 0; j < ny; j++) { g.fillStyle = c2; g.fillRect(0, j * b, W, 4); g.fillStyle = "rgba(0,0,0,.24)"; g.fillRect(0, j * b + 4, W, 2); for (let i = 0; i < nx; i++) { const x = i * a + a * .24, y = j * b + b * .2, w = a * .52, h = b * .66, on = R(i * 7 + j * 13 + nx, 1); g.fillStyle = c2; g.fillRect(x - 3, y - 3, w + 6, h + 5); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#6f8ea6"); gr.addColorStop(1, "#33475a"); g.fillStyle = gr; g.fillRect(x, y, w, h); if (on > .55) { g.fillStyle = on > .8 ? "#7a6248" : "#5c7564"; for (let s = 0; s < h * (on - .2); s += 3) g.fillRect(x, y + s, w, 2); } g.fillStyle = "#e8e0cc"; g.fillRect(x + w / 2 - 1, y, 2, h); g.strokeStyle = "#23252a"; g.lineWidth = 1.4; const by = y + h - 9; g.beginPath(); g.moveTo(x - 6, by); g.lineTo(x + w + 6, by); for (let s = 0; s <= 8; s++) { g.moveTo(x - 6 + s * (w + 12) / 8, by); g.lineTo(x - 6 + s * (w + 12) / 8, by + 11); } g.stroke(); g.fillStyle = c2; g.fillRect(x - 7, by + 11, w + 14, 3); } } }); t.anisotropy = 4; return T(t); };
  const EDI = [porteno("#d6c6a4", "#ece2c8"), porteno("#c2a78c", "#e2d2b6", 5, 6), porteno("#b9b6ae", "#dedace", 4, 7), porteno("#cf9f82", "#ecd6bc", 5, 7), porteno("#dcd2bc", "#f2ead8", 3, 6)];
  const local = (nombre, c, tono) => T(pint(256, 128, g => { g.fillStyle = tono; g.fillRect(0, 0, 256, 128); g.fillStyle = "#4a3426"; g.fillRect(0, 40, 256, 88); for (const [x, w] of [[8, 74], [174, 74]]) { const r = g.createLinearGradient(0, 46, 0, 110); r.addColorStop(0, "#ffdf9c"); r.addColorStop(1, "#b98a54"); g.fillStyle = r; g.fillRect(x, 46, w, 64); for (let i = 0; i < 8; i++) { g.fillStyle = ["#a83c3e", "#4a6a8a", "#e8dcc0", "#5c7a50", "#7a4a2c"][Math.floor(R(i + x, 5))]; const h = 12 + R(i + x + 3, 18); g.fillRect(x + 4 + i * 8.6, 110 - h, 6.6, h); } g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.moveTo(x + 8, 46); g.lineTo(x + 24, 46); g.lineTo(x + 6, 100); g.lineTo(x, 100); g.fill(); g.fillStyle = "#4a3426"; g.fillRect(x + w / 2 - 1.5, 46, 3, 64); } g.fillStyle = "#c89a5c"; g.fillRect(100, 48, 56, 80); g.fillStyle = "#8ab0bc"; g.fillRect(107, 55, 18, 50); g.fillRect(131, 55, 18, 50); g.fillStyle = c; g.fillRect(0, 4, 256, 32); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 36, 256, 4); g.fillStyle = "#fbf2da"; g.font = "900 26px Titular"; g.textAlign = "center"; g.fillText(nombre, 128, 30, 236); }));
  const LOC = [local("CAFÉ", "#7a2c30", "#d6c6a4"), local("FILATELIA", "#2f5a4a", "#c2a78c"), local("KIOSCO", "#c8742c", "#b9b6ae"), local("BAR", "#2c4a6a", "#cf9f82"), local("LIBROS", "#5a4a2c", "#dcd2bc")];
  const toldoT = c => T(pint(64, 32, g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f0e6d0" : c; g.fillRect(i * 8, 0, 8, 32); } g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, 25, 64, 7); }));
  const TOL = ["#a83c3e", "#3c6a54", "#c8803a", "#3c5a80", "#7a5a34"].map(toldoT);
  for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const z = 9 - i * 8.2, n = (i * 2 + (q > 0 ? 0 : 3)) % 5, alto = 15 + R(i * 3 + q, 13); bloque(ciu, 9, alto, 8.1, EDI[n], q * 18.2, 3.6 + alto / 2, z, 8.1); bloque(ciu, 9.5, .5, 8.3, cordon, q * 18.2, 3.6 + alto, z, 2); plane(ciu, 8.1, 3.6, LOC[n], q * 13.69, 1.94, z, -q * Math.PI / 2); bloque(ciu, .4, .25, 8.1, cordon, q * 13.6, 3.72, z, 1.5);
    const to = bloque(ciu, 1.5, .07, 3.2, TOL[n], q * 13.0, 2.95, z + (i % 2 ? 2 : -2), 1.6); to.rotation.z = q * .3; }
  // obelisco propio: fuste ahusado y punta
  const obT = T(hormigon("#efe8d8"), { repeat: 3 }), obe = new THREE.Group(); ciu.add(obe); obe.position.set(0, 0, -50); obe.scale.setScalar(.6); { const f = cil(obe, 2.5, 3.6, 34, obT, 0, 17, 0, 4); f.rotation.y = Math.PI / 4; const p = cil(obe, .1, 2.5, 3.6, obT, 0, 35.8, 0, 4); p.rotation.y = Math.PI / 4; bloque(obe, 8.4, 1.2, 8.4, cordon, 0, .6, 0, 2); for (const q of [-1, 1]) box(obe, .5, .9, .1, mat(0x4a5058), q * .7, 31.5, 2.0); }
  const pasto2 = T(follaje("#4f7a3c", "#93aa52")); for (const q of [-1, 1]) for (let i = 0; i < 7; i++) cruz(ciu, pasto2, 4.2, 5.6, q * 9.6, .1, -7 - i * 8);
  for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const f = new THREE.Group(); ciu.add(f); f.position.set(q * 8.9, 0, -3 - i * 12); cil(f, .06, .1, 4.4, mat(0x3a4440), 0, 2.2, 0, 8); const b = new THREE.Mesh(new THREE.SphereGeometry(.26, 8, 6), mat(0xf4ecd4, { emis: 0x504838 })); b.position.y = 4.6; f.add(b); }
  // taxi negro con techo amarillo: perfil extruido, no una caja
  const taxi = (x, z, ry) => { const g = new THREE.Group(); ciu.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const ext = (pts, w, m, y = 0) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1 }), m); e.rotation.y = -Math.PI / 2; e.position.set(w / 2, y, 0); g.add(e); };
    const neg = mat(0x34363e), ama = mat(0xf2c234), vid = mat(0x8fb4c8, { emis: 0x10181c }); ext([[-2.1, .32], [2.05, .32], [2.1, .72], [1.95, .92], [1.0, 1.0], [-1.5, 1.02], [-2.1, .9]], 1.62, neg); ext([[-1.5, 1.0], [1.0, 1.0], [.42, 1.46], [-1.05, 1.46]], 1.4, vid); ext([[-1.1, 1.44], [.46, 1.44], [.36, 1.54], [-1.0, 1.54]], 1.42, ama); bloque(g, .5, .16, .2, T(pint(32, 12, k => { k.fillStyle = "#f8f0d8"; k.fillRect(0, 0, 32, 12); k.fillStyle = "#20242a"; k.font = "900 10px Titular"; k.textAlign = "center"; k.fillText("TAXI", 16, 10); })), 0, 1.68, -.2, .5);
    for (const a of [-1, 1]) for (const b of [-1.3, 1.3]) { const r = cil(g, .33, .33, .2, mat(0x1c1c20), a * .82, .33, b, 12); r.rotation.z = Math.PI / 2; const c = cil(g, .17, .17, .22, mat(0xb8bcc0), a * .82, .33, b, 8); c.rotation.z = Math.PI / 2; } for (const a of [-.6, .6]) { box(g, .3, .16, .06, mat(0xfff4d0, { emis: 0x605838 }), a, .72, 2.13); box(g, .26, .14, .06, mat(0xc03030, { emis: 0x401010 }), a, .76, -2.16); } return g; };
  const taxis = [taxi(-5.9, -8, 0), taxi(5.8, -16, Math.PI), taxi(-2.2, -22, 0), taxi(2.4, -30, Math.PI), taxi(6.2, -3.6, Math.PI)];
  const jC = nuevo(ciu, "juan"), mC = nuevo(ciu, "marcos");
  const GENTE = ["kevin", "beth", "amir", "laurie", "mike", "padre", "hermana", "politica", "hugh", "musicoB", "director", "mama"], gente = Array.from({ length: 26 }, (_, i) => { const p = nuevo(ciu, GENTE[i % GENTE.length]); const f = Math.floor(i / 6), c = i % 6; p.userData.base = [(c - 2.5) * 1.5 + R(i, .7) - .35 + (f % 2) * .5, -1.4 - f * 2.3 - R(i + 50, 1.0)]; p.userData.giro = R(i + 9, 6.28); return p; });
  const ciuLuz = tarde => { ciu.background = tarde ? TARDE : DIA; if (tarde) setWorld({ amb: 0xbcacac, sunDir: [.5, -.5, -.75], sunCol: 0xffe0c0, ptPos: [0, 3, 6], ptCol: 0x000000, ptFall: .1, fogNear: 30, fogFar: 130, fogCol: 0xe8b088 }); else setWorld({ amb: 0xc0bebe, sunDir: [-.5, -.8, -.7], sunCol: 0xfff0d4, ptPos: [0, 3, 6], ptCol: 0x000000, ptFall: .1, fogNear: 34, fogFar: 150, fogCol: 0xdde4e4 }); };
  const ciuCero = () => { porta.visible = true; gente.forEach(p => p.visible = false); jC.visible = mC.visible = true; };
  // maletín de cuero que lleva Marcos en la mano
  const porta = new THREE.Group(); mC.userData.manoR.add(porta); bloque(porta, .07, .3, .44, cuero, 0, -.27, .04, .4); box(porta, .03, .03, .14, mat(0xe0b850), 0, -.11, .04); porta.rotation.set(0, 0, 0);

  // ================= MINIMERCADO DE LA ESTACIÓN DE SERVICIO =================
  const tie = new THREE.Scene(); tie.background = new THREE.Color(0x2a3850);
  const prodT = pint(256, 192, g => { g.fillStyle = "#e4dcc8"; g.fillRect(0, 0, 256, 192); const C = ["#c8443a", "#e8a83a", "#3a78a8", "#5a9a58", "#8a5aa0", "#f2ead6", "#d87a3a", "#3a4a6a"]; for (let f = 0; f < 4; f++) { g.fillStyle = "#b8ae98"; g.fillRect(0, f * 48, 256, 48); let x = 2, i = f * 40; while (x < 246) { const w = 9 + R(i, 9), h = 22 + R(i + 5, 14), c = C[Math.floor(R(i + 9, 8))]; g.fillStyle = c; g.fillRect(x, f * 48 + 42 - h, w, h); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x, f * 48 + 42 - h, 1.5, h); g.fillStyle = R(i + 2) > .5 ? "#fbf4e2" : "#2a2a34"; g.fillRect(x + 2, f * 48 + 42 - h * .7, w - 4, h * .3); x += w + 1.5; i++; } g.fillStyle = "#6a7078"; g.fillRect(0, f * 48 + 42, 256, 6); g.fillStyle = "#f4e27a"; for (let q = 6; q < 250; q += 30) g.fillRect(q, f * 48 + 43, 13, 4); } });
  const paredT = T(tablas("#dfe6de", 3)); cuarto(tie, 8, 3.2, 8, T(papelMural("#e8e2cc", "#dcd6be", "#c8b890"), { repeat: 2 }), 0, 1.6, 0); suelo(tie, 8, 8, T(baldosas("#c4c8c0", "#ece8da")), 0, .01, 0, 1.1);
  for (const x of [-2.6, 2.6]) for (const z of [-1.5, 1.6]) { const t = plane(tie, 1.6, .34, mat(0xffffff, { emis: 0xfffaf0 }), x * .6, 3.17, z); t.rotation.x = Math.PI / 2; }
  { const c = plane(tie, 8, 8, T(hormigon("#eceade"), { repeat: 6 }), 0, 3.185, 0); c.rotation.x = Math.PI / 2; }
  // fondo detrás de la cajera (z = −3.9) y vitrina a la calle (z = +3.9)
  bloque(tie, 7.6, 2.3, .4, T(prodT), 0, 1.15, -3.7, 2.3); bloque(tie, 7.6, .4, .3, T(tela("#c23c2c")), 0, 2.6, -3.75, .6);
  const surtT = pint(256, 128, g => { const r = g.createLinearGradient(0, 0, 0, 90); r.addColorStop(0, "#33507e"); r.addColorStop(.7, "#c8907a"); r.addColorStop(1, "#f4c890"); g.fillStyle = r; g.fillRect(0, 0, 256, 128); g.fillStyle = "#6a6a74"; g.fillRect(0, 92, 256, 36); g.fillStyle = "#f2ead8"; g.fillRect(0, 12, 256, 12); g.fillStyle = "#c8443a"; g.fillRect(0, 20, 256, 5); for (const x of [40, 118, 196]) { g.fillStyle = "#e8e0d0"; g.fillRect(x + 8, 24, 6, 70); g.fillStyle = "#c8443a"; g.fillRect(x, 54, 24, 44); g.fillStyle = "#22303c"; g.fillRect(x + 4, 59, 16, 11); g.fillStyle = "#9ae0b0"; g.fillRect(x + 6, 62, 10, 3); } });
  plane(tie, 7.4, 2.5, mat(0x606060, { map: surtT, emis: 0x8a8a8a }), 0, 1.55, 3.95, Math.PI); for (const x of [-3.6, -1.25, 1.25, 3.6]) bloque(tie, .1, 2.6, .1, T(hormigon("#c8c4b8")), x, 1.5, 3.88, 1); for (const y of [.25, 2.85]) bloque(tie, 7.4, .12, .12, T(hormigon("#c8c4b8")), 0, y, 3.88, 1);
  for (const x of [-2.5, 2.5]) { bloque(tie, 1.1, 1.5, 2.4, T(prodT), x, .75, 1.7, 1.8); bloque(tie, 1.16, .07, 2.46, T(hormigon("#d8d4c8")), x, 1.52, 1.7, 1); }
  // mostrador con caja y golosinas
  bloque(tie, 3.4, .95, .62, T(tablas("#c84a3a", 4)), 0, .475, -.2, 1.2); bloque(tie, 3.5, .06, .74, T(madera("#d8b07c", 2)), 0, .98, -.2, 1.2);
  const caja = new THREE.Group(); tie.add(caja); caja.position.set(-.95, 1.01, -.22); bloque(caja, .46, .2, .42, T(hormigon("#8a9096")), 0, .1, 0, .6); { const c = bloque(caja, .42, .26, .1, T(pint(64, 48, g => { g.fillStyle = "#5a6068"; g.fillRect(0, 0, 64, 48); g.fillStyle = "#1c3428"; g.fillRect(6, 5, 52, 15); g.fillStyle = "#8af0a0"; g.font = "900 13px Titular"; g.fillText("$ 19", 16, 17); for (let i = 0; i < 12; i++) { g.fillStyle = "#e8e2d2"; g.fillRect(8 + (i % 6) * 8.4, 25 + Math.floor(i / 6) * 10, 6, 7); } })), 0, .3, -.05, .42); c.rotation.x = .25; c.rotation.y = Math.PI; }
  for (let i = 0; i < 3; i++) { const f = cil(tie, .1, .08, .24, mat([0xd8c090, 0xb8d0c8, 0xe0b0a0][i]), .75 + i * .25, 1.12, -.3, 10); for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 5), mat([0xc83a3a, 0xf0c040, 0x3a9a60][(i + j) % 3])); b.position.set(f.position.x + Math.cos(j) * .05, 1.26, f.position.z + Math.sin(j) * .05); tie.add(b); } }
  const jT = nuevo(tie, "juan"), mT = nuevo(tie, "marcos"), cT = nuevo(tie, "cajera"), eT = nuevo(tie, "encargado");
  const bill = (p, s = 1) => plane(p, .3 * s, .14 * s, T(billeteT, { side: THREE.DoubleSide, emis: 0x20241c }), 0, 0, 0); const bJ = bill(jT.userData.manoR); bJ.position.set(0, -.15, .06); bJ.rotation.set(-1.3, 0, Math.PI); bJ.scale.x = -1;
  // placa trucha en una billetera
  const placaT = pint(64, 64, g => { g.fillStyle = "#2c1c14"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#e8c050"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 17 : 26; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); g.fillStyle = "#3a5a8a"; g.beginPath(); g.arc(32, 32, 11, 0, 7); g.fill(); g.fillStyle = "#fbf4e2"; g.font = "900 15px Titular"; g.textAlign = "center"; g.fillText("9", 32, 38); });
  const placaEn = p => { const g = new THREE.Group(); p.userData.manoL.add(g); plane(g, .2, .22, T(placaT, { side: THREE.DoubleSide, emis: 0x302c20 }), 0, 0, 0); g.position.set(0, -.18, .05); g.rotation.set(Math.PI / 2 + .15, 0, 0);  return g; }; const plT = placaEn(mT);
  const tieLuz = () => setWorld({ amb: 0xbcbab4, sunDir: [-.35, -.6, .8], sunCol: 0xe4dccc, ptPos: [0, 2.6, .6], ptCol: 0x807868, ptFall: .2, fogNear: 12, fogFar: 40, fogCol: 0x8a9098 });

  // ================= ESTACIÓN DE SERVICIO, AMANECER =================
  const est = new THREE.Scene(); est.background = cielo({ arriba: "#34487e", medio: "#a87898", abajo: "#fbc48c", nube: "#ffd0b0", sombra: "#8a6a90", cantidad: .5 });
  suelo(est, 70, 70, T(hormigon("#86848a")), 0, 0, -10, 3); acost(est, .2, 30, mat(0xf0d060), -2.6, .015, 0); acost(est, .2, 30, mat(0xf0d060), 2.6, .015, 0);
  bloque(est, 13, .7, 8, T(tablas("#ece4d2", 3)), 0, 4.4, -4.5, 2); bloque(est, 13.1, .24, 8.1, T(tela("#c8443a")), 0, 4.2, -4.5, 1); for (const x of [-3, 0, 3]) { const t = plane(est, 1.8, .5, mat(0xffffff, { emis: 0xfff8e8 }), x, 4.04, -2.5); t.rotation.x = Math.PI / 2; }
  const surtM = T(pint(64, 128, g => { g.fillStyle = "#c8443a"; g.fillRect(0, 0, 64, 128); g.fillStyle = "#f0e8d6"; g.fillRect(0, 0, 64, 18); g.fillStyle = "#22303c"; g.fillRect(9, 26, 46, 28); g.fillStyle = "#9af0b0"; g.fillRect(14, 32, 32, 5); g.fillRect(14, 42, 22, 5); g.fillStyle = "#e8b83a"; g.fillRect(9, 64, 20, 30); g.fillStyle = "#3a78a8"; g.fillRect(35, 64, 20, 30); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 112, 64, 16); }));
  for (const x of [-3.6, 3.6]) { bloque(est, .34, 4.2, .34, T(hormigon("#e0dace")), x, 2.1, -3.2, 1); bloque(est, 1.6, .16, 2.6, cordon, x, .08, -1.6, 1); const s = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.7, .55), surtM); s.position.set(x, 1.0, -1.2); est.add(s); const m = new THREE.Mesh(new THREE.TorusGeometry(.3, .03, 6, 12, Math.PI), mat(0x24242a)); m.position.set(x + (x > 0 ? -.45 : .45), 1.1, -1.2); m.rotation.z = Math.PI; est.add(m); }
  const vitT = pint(256, 128, g => { g.fillStyle = "#e6dcc4"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#c23c2c"; g.fillRect(0, 0, 256, 28); g.fillStyle = "#fbf2da"; g.font = "900 22px Titular"; g.textAlign = "center"; for (const x of [32, 96, 160, 224]) g.fillText("24 HS", x, 22, 54); for (let i = 0; i < 4; i++) { const r = g.createLinearGradient(0, 34, 0, 112); r.addColorStop(0, "#fff0c0"); r.addColorStop(1, "#d8a868"); g.fillStyle = r; g.fillRect(6 + i * 62, 34, 56, 80); for (let j = 0; j < 7; j++) { g.fillStyle = ["#c8443a", "#3a78a8", "#5a9a58", "#e8a83a"][Math.floor(R(i * 9 + j, 4))]; const h = 14 + R(i + j * 3, 20); g.fillRect(9 + i * 62 + j * 7.4, 114 - h, 6, h); } } });
  plane(est, 11, 4, mat(0xa0a0a0, { map: vitT, emis: 0x505050 }), 0, 2, -8.4); for (const x of [-10, 10, -15, 15]) bloque(est, 6, 9 + Math.abs(x) * .4, 5, EDI[Math.abs(x) % 5], x * 1.05, 5, -14, 8);
  const jE = nuevo(est, "juan"), mE = nuevo(est, "marcos"), plE = placaEn(mE), plV = plane(est, .2, .22, T(placaT, { side: THREE.DoubleSide, emis: 0x302c20 }), 0, -9, 0);
  const estLuz = () => setWorld({ amb: 0xb4aeb0, sunDir: [-.6, -.5, -.8], sunCol: 0xffe0bc, ptPos: [0, 3.4, 0], ptCol: 0x807050, ptFall: .1, fogNear: 22, fogFar: 80, fogCol: 0xd8a898 });

  // ================= HOTEL (atrio de vidrio y suite) =================
  const hot = new THREE.Scene(); hot.background = cielo({ arriba: "#7ab0d8", medio: "#b8d8ec", abajo: "#f0f0e4", cantidad: .4 });
  const marmT = pint(128, 128, g => { g.fillStyle = "#e9dfcb"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 3 ? "rgba(150,120,90,.16)" : "rgba(255,255,255,.5)"; g.lineWidth = 1 + R(i, 2); g.beginPath(); g.moveTo(R(i, 128), 0); g.bezierCurveTo(R(i + 1, 128), 40, R(i + 2, 128), 80, R(i + 3, 128), 128); g.stroke(); } g.strokeStyle = "rgba(120,96,70,.5)"; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); }), marm = T(marmT);
  suelo(hot, 26, 40, marm, 0, 0, -8, 1.8); acost(hot, 3.4, 16, T(alfombra("#8a3038", "#e0b860", "#2e4a5a")), 0, .02, -2);
  const galT = pint(256, 64, g => { g.fillStyle = "#e4d8c0"; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 6; i++) { const x = 8 + i * 42; g.fillStyle = "#8a5a38"; g.fillRect(x, 10, 17, 42); g.fillStyle = "#6a4228"; g.fillRect(x + 2, 13, 13, 16); g.fillStyle = "#e8c050"; g.fillRect(x + 13, 31, 2, 3); g.fillStyle = "#ffe8b0"; g.fillRect(x + 24, 14, 7, 10); g.fillStyle = "rgba(255,220,140,.35)"; g.fillRect(x + 20, 10, 15, 24); } g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, 0, 256, 7); });
  const barT = T(pint(128, 32, g => { g.clearRect(0, 0, 128, 32); g.fillStyle = "#e0b850"; g.fillRect(0, 0, 128, 4); g.fillStyle = "#a8c4cc"; for (let i = 0; i < 16; i++) g.fillRect(i * 8 + 2, 4, 2, 24); g.fillStyle = "#c89c40"; g.fillRect(0, 27, 128, 5); }), { side: THREE.DoubleSide });
  for (let n = 0; n < 6; n++) { const y = 3.8 + n * 2.7; for (const q of [-1, 1]) { const w = plane(hot, 26, 2.7, T(galT), q * 5.7, y + 1.35, -7, -q * Math.PI / 2); { const u = w.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2.5); } bloque(hot, 1.5, .22, 26, marm, q * 5.0, y, -7, 1.8); const b = plane(hot, 26, .85, barT, q * 4.24, y + .52, -7, -q * Math.PI / 2), u = b.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 8); } bloque(hot, 9, .22, 1.3, marm, 0, y, -19.4, 1.8); { const b = plane(hot, 9, .85, barT, 0, y + .52, -18.74), u = b.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 3); } plane(hot, 9, 2.7, T(galT), 0, y + 1.35, -20.0); }
  const vidT = pint(128, 128, g => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, "#9ccbe8"); r.addColorStop(1, "#e8f0e8"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,.45)"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 32 + 4, 0); g.lineTo(i * 32 + 14, 0); g.lineTo(i * 32 - 6, 128); g.lineTo(i * 32 - 14, 128); g.fill(); } g.strokeStyle = "#5a7480"; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 32, -4, 32, 136); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke(); } });
  plane(hot, 11.4, 3.8, mat(0xb0b0b0, { map: vidT, emis: 0x808890 }), 0, 1.9, -20.1); const techo = plane(hot, 11.4, 30, mat(0xb0b0b0, { map: vidT, emis: 0xa0a8b0, repeat: 3 }), 0, 20, -8); techo.rotation.x = Math.PI / 2; const asc = new THREE.Group(); hot.add(asc); cil(asc, .95, .95, 2.1, mat(0xbfe0ea, { emis: 0x506068 }), 0, 1.05, 0, 12); for (const y of [0, 2.15]) cil(asc, 1.05, 1.05, .22, mat(0xe0b850), 0, y, 0, 12); cil(hot, .12, .12, 20, mat(0xc89c40), -1.6, 10, -18.9, 6); cil(hot, .12, .12, 20, mat(0xc89c40), 1.6, 10, -18.9, 6); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { cil(hot, .32, .32, 3.7, marm, q * 4.4, 1.85, 4 - i * 5.4, 12); bloque(hot, .85, .2, .85, marm, q * 4.4, 3.65, 4 - i * 5.4, 1); }
  for (const q of [-1, 1]) plane(hot, 26, 3.7, T(papelMural("#c8a878", "#b8946a", "#a87c50"), { repeat: 4 }), q * 5.68, 1.85, -7, -q * Math.PI / 2);
  // recepción
  const rec = new THREE.Group(); hot.add(rec); rec.position.set(2.75, 0, -6.5); bloque(rec, 2.6, 1.1, .8, T(madera("#7a4428", 4)), 0, .55, 0, 1.4); bloque(rec, 2.8, .09, 1, marm, 0, 1.13, 0, 1.4); bloque(rec, 2.6, .08, .04, mat(0xe0b850), 0, .85, .42, 1); { const c = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 5, 0, 7, 0, 1.57), mat(0xe8c050)); c.position.set(-.9, 1.18, .1); rec.add(c); }
  for (const [x, z] of [[-3.5, -4], [3.7, -.6], [-3.6, -11], [3.6, -12]]) { cil(hot, .34, .26, .7, T(tela("#a05a38")), x, .35, z, 10); cruz(hot, T(follaje("#3f7a3c", "#86aa50")), 1.7, 2.2, x, .5, z); }
  const jH = nuevo(hot, "juan"), mH = nuevo(hot, "marcos"), vH = nuevo(hot, "valeria"), hu = ["mesero", "lee", "director"].map(k => nuevo(hot, k)); { const p2 = porta.clone(); mH.userData.manoR.add(p2); }
  const hotLuz = () => setWorld({ amb: 0xbcb8b0, sunDir: [-.4, -.9, -.6], sunCol: 0xfff0d8, ptPos: [0, 5, 2], ptCol: 0x403828, ptFall: .08, fogNear: 26, fogFar: 90, fogCol: 0xe4e4d8 });
  // suite
  const sui = new THREE.Scene(); sui.background = new THREE.Color(0x3a2c28); cuarto(sui, 8, 3.4, 8, T(papelMural("#c8a27c", "#b88e68", "#8a4a3c"), { repeat: 2.4 }), 0, 1.7, 0); suelo(sui, 8, 8, T(madera("#8a5834", 5)), 0, .01, 0, 1.8); acost(sui, 5, 4, T(alfombra("#2e4a5a", "#e0b860", "#8a3038")), 0, .025, .3);
  { const c = plane(sui, 8, 8, T(hormigon("#e6dcc8"), { repeat: 3 }), 0, 3.385, 0); c.rotation.x = Math.PI / 2; }
  bloque(sui, 8, .8, .06, T(madera("#6e472c", 8, true)), 0, .4, -3.96, 1.5); bloque(sui, 8, .1, .12, T(madera("#a87848", 1)), 0, .84, -3.93, 1);
  const vistaT = pint(192, 128, g => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, "#5a86bc"); r.addColorStop(.75, "#f0c898"); r.addColorStop(1, "#e8a878"); g.fillStyle = r; g.fillRect(0, 0, 192, 128); for (let i = 0; i < 22; i++) { const h = 20 + R(i, 56), x = i * 9; g.fillStyle = ["#7a7488", "#8c8290", "#6a667c"][i % 3]; g.fillRect(x, 128 - h, 9, h); g.fillStyle = "#ffe0a0"; for (let j = 0; j < 5; j++) if (R(i * 5 + j) > .45) g.fillRect(x + 2 + (j % 2) * 4, 132 - h + j * 7, 2, 3); } });
  plane(sui, 3.4, 2, mat(0xa0a0a0, { map: vistaT, emis: 0x585858 }), 0, 2.0, -3.92); for (const x of [-1.75, 0, 1.75]) bloque(sui, .1, 2.1, .1, T(madera("#e6dfd0", 2)), x, 2, -3.88, 1); for (const y of [.98, 3.04]) bloque(sui, 3.6, .1, .12, T(madera("#e6dfd0", 2)), 0, y, -3.88, 1);
  const cort = T(tela("#8a3038", "#a84a48")); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) bloque(sui, .15, 2.7, .12 + (i % 2) * .08, cort, q * (1.9 + i * .14), 1.75, -3.78, .7); bloque(sui, 5.6, .12, .16, T(madera("#c89c50", 1)), 0, 3.14, -3.74, 1);
  const escr = new THREE.Group(); sui.add(escr); bloque(escr, 2.0, .09, .95, T(madera("#7a4428", 3)), 0, .82, 0, 1.2); bloque(escr, 1.8, .16, .8, T(madera("#5e3420", 1)), 0, .7, 0, 1); for (const x of [-.86, .86]) for (const z of [-.36, .36]) cil(escr, .045, .03, .78, mat(0x5e3420), x, .39, z, 6); escr.position.set(0, 0, .5);
  const plS = acost(sui, .36, .45, planM, .12, .875, .52, .1), lampB = new THREE.Group(); sui.add(lampB); lampB.position.set(-.76, .87, .3); cil(lampB, .1, .13, .05, mat(0xd8a848), 0, .02, 0); cil(lampB, .02, .02, .34, mat(0xd8a848), 0, .2, 0, 6); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.1, .19, .17, 10, 1, true), mat(0x406a50, { emis: 0x607858, side: THREE.DoubleSide })); c.position.y = .4; lampB.add(c); }
  const gS = nuevo(sui, "comprador"), jS = nuevo(sui, "juan"), mS = nuevo(sui, "marcos"); const lupS = new THREE.Group(); gS.userData.manoL.add(lupS); { const a = new THREE.Mesh(new THREE.TorusGeometry(.09, .013, 6, 14), mat(0xe0b850)); a.position.y = -.33; lupS.add(a); const v = new THREE.Mesh(new THREE.CircleGeometry(.085, 14), new THREE.MeshBasicMaterial({ color: 0xcfe8f4, transparent: true, opacity: .4, side: THREE.DoubleSide })); v.position.y = -.33; lupS.add(v); cil(lupS, .016, .02, .18, mat(0x4a2818), 0, -.16, 0, 6); }
  // maletas y reloj (el comprador se va)
  const valij = (w, h, d, c, x, y, z, ry) => { const g = new THREE.Group(); sui.add(g); g.position.set(x, y, z); g.rotation.y = ry; bloque(g, w, h, d, T(tela(c)), 0, h / 2, 0, .5); for (const q of [-.3, .3]) bloque(g, .06, h + .012, d + .012, mat(0xc89858), q * w, h / 2, 0, 1); for (const a of [-1, 1]) for (const b of [0, 1]) box(g, .09, .09, d + .02, mat(0xe0b850), a * (w / 2 - .03), .04 + b * (h - .08), 0); const m = new THREE.Mesh(new THREE.TorusGeometry(.09, .018, 6, 10, Math.PI), mat(0x4a2818)); m.position.y = h; g.add(m); plane(g, .22, .14, T(pint(64, 40, k => { k.fillStyle = "#f4ecd8"; k.fillRect(0, 0, 64, 40); k.fillStyle = "#c8443a"; k.fillRect(0, 0, 64, 11); k.fillStyle = "#2a2a34"; k.font = "900 17px Titular"; k.textAlign = "center"; k.fillText("VUELO", 32, 32); })), 0, h * .55, d / 2 + .012); return g; };
  const vals = [valij(.95, .62, .3, "#8a5a34", -.62, 0, 2.35, .12), valij(.7, .48, .28, "#3c5a6a", -.66, .63, 2.33, -.06), valij(.55, .8, .3, "#a83c3e", .5, 0, 2.2, -.2)];
  const relT = pint(128, 128, g => { g.fillStyle = "#f6efdc"; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = "#2a2420"; g.font = "900 19px Titular"; g.textAlign = "center"; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283; g.fillText(String(i), 64 + Math.sin(a) * 47, 71 - Math.cos(a) * 47); } });
  const relo = new THREE.Group(); sui.add(relo); { const c = new THREE.Mesh(new THREE.CircleGeometry(.5, 28), T(relT, { emis: 0x302c24 })); relo.add(c); const a = new THREE.Mesh(new THREE.TorusGeometry(.52, .06, 8, 28), T(madera("#7a4428", 2))); relo.add(a); } const agH = new THREE.Group(), agM = new THREE.Group(); relo.add(agH, agM); box(agH, .045, .28, .02, mat(0x2a2420), 0, .12, .02); box(agM, .03, .42, .02, mat(0xa83434), 0, .18, .035); relo.position.set(-2.0, 2.05, .2);
  const suiLuz = () => setWorld({ amb: 0xb0aaa4, sunDir: [-.3, -.7, -.9], sunCol: 0xffe4c0, ptPos: [-.6, 1.7, 1.2], ptCol: 0x6a5a48, ptFall: .35, fogNear: 10, fogFar: 30, fogCol: 0x3a2c28 });
  const suiVer = (rel, mal2, g) => { relo.visible = rel; vals.forEach(v => v.visible = mal2); gS.visible = g; escr.visible = plS.visible = !mal2; lampB.visible = false; lupS.visible = !mal2; };

  // ================= TOMAS =================
  const parada = (p, x, z, ry) => { p.position.set(x, 0, z); p.rotation.y = ry; };
  const SH = [
    // 0–3,1 · GANCHO: dos estampillas casi iguales y una lupa que ya se está moviendo
    [0, 3.1, t => mesaToma(...lupaEn(t), easeOut(t / 3.1))],
    // 3,1–5,1 · la plancha de nueve sellos baja sobre los billetes
    [3.1, 5.1, t => { const l = t - 3.1; setWorld({ amb: 0xa09890, sunDir: [-.4, -1, -.4], sunCol: 0xffe8c4, ptPos: [.4, 2, .8], ptCol: 0x906840, ptFall: .4, fogNear: 7, fogFar: 20, fogCol: 0x3a2c26 }); tapaPiv.rotation.x = -1.85; planch.visible = true; planch.position.set(0, lerp(1.3, .5, easeOut(prog(l, 0, .6))), .1); planch.rotation.set(lerp(.5, .05, easeOut(prog(l, 0, .7))), lerp(-.4, .06, easeOut(prog(l, 0, .9))), 0); billetes.forEach(b => b.position.y = -9); camara([.5, 2.5, 1.9], [.1, 1.75, 1.35], easeInOut(l / 2), [0, .4, .05]); return mal; }],
    // 5,1–7,7 · "medio millón": el maletín se abre de golpe y vuelan billetes
    [5.1, 7.7, t => { const l = t - 5.1; setWorld({ amb: 0xa09890, sunDir: [-.4, -1, -.4], sunCol: 0xffe8c4, ptPos: [0, 1.6, .6], ptCol: 0x906840, ptFall: .4, fogNear: 7, fogFar: 20, fogCol: 0x3a2c26 }); planch.visible = false; tapaPiv.rotation.x = -1.9 * easeOut(prog(l, .12, .5));
      billetes.forEach((b, i) => { const u = l - .35 - R(i, .25); if (u < 0) { b.position.y = -9; return; } const a = R(i + 5, 6.28), v = 2.6 + R(i + 8, 1.4); b.position.set(Math.cos(a) * u * .8, Math.max(.05, .5 + v * u - 2.1 * u * u), -.1 + Math.sin(a) * u * .6); b.rotation.set(u * 3 + i, u * 2 + i, i); }); camara([-1.2, 1.7, 3.1], [-.3, 2.3, 2.7], easeInOut(l / 2.6), [0, .55, 0]); return mal; }],
    // 7,7–10,2 · giro: vuelve la mesa, la lupa sube hacia la cámara…
    [7.7, 10.2, t => { const l = t - 7.7; return mesaToma(lerp(.5, -.5, easeInOut(l / 2.2)), -.1, .6 + l * .1, l * .22); }],
    // 10,35–12,5 · …y en el lugar de las dos estampillas están ellos dos
    [10.2, 12.5, t => { const l = t - 10.2; ciuLuz(false); ciuCero(); gente.forEach((p, i) => { if (i > 9) return; p.visible = true; parada(p, p.userData.base[0] * 1.2, -5 - i * .9, i); pose(p); caminar(p, t + i); });
      parada(mC, -.37, 3.0, .16); parada(jC, .37, 2.92, -.16); pose(mC, { h: [0, l > 1.1 ? .55 : 0] }); pose(jC, { h: [0, l > 1.35 ? -.55 : 0] }); vida(mC, t, { expr: l > 1.1 ? "smile" : "neutral" }); vida(jC, t, { expr: "smile", fase: 2 }); camara([0, 1.62, 6.35], [0, 1.64, 5.85], easeInOut(l / 2.3), [0, 1.68, 3]); return ciu; }],
    // 12,5–13,9 · Juan y el billete, desde el lado de la cajera
    [12.5, 13.9, t => { const l = t - 12.5; tieLuz(); mT.visible = eT.visible = false; jT.visible = cT.visible = true; bJ.visible = true; parada(jT, .08, .55, Math.PI + .1); jT.rotation.y = Math.PI - .12; parada(cT, -.42, -.95, .3); pose(jT, { RR: [-1.25, -.12], cR: -.35 + Math.sin(t * 5) * .06, L: [-.3, 0], cL: -.9 }); pose(cT, { L: [-.4, 0], RR: [-.8, 0], cR: -.6 }); vida(jT, t, { expr: "grin", hablando: l > .3 }); camara([.5, 1.62, -2.0], [.42, 1.6, -1.75], easeInOut(l / 1.4), [-.02, 1.52, .4]); return tie; }],
    // 13,9–14,8 · lo atrapan: el encargado lo agarra del hombro
    [13.9, 14.8, t => { const l = t - 13.9; tieLuz(); mT.visible = false; eT.visible = jT.visible = true; cT.visible = false; bJ.visible = false; parada(jT, .2, .55, Math.PI - .2); parada(eT, -.42, 1.15, Math.PI - .65); pose(jT, { RR: [-1.5, .5], L: [-1.5, -.5], cL: -.7, cR: -.7, h: [0, .4] }); pose(eT, { RR: [-1.35, .1], cR: -.1, L: [-1.0, 0], cL: -1.5 }); vida(jT, t, { expr: "shock" }); vida(eT, t, { expr: "rabia", hablando: true }); const s = Math.max(0, .3 - l) * .12; camara([.3 + Math.sin(t * 60) * s, 1.6, -2.15], [.2, 1.6, -1.95], easeOut(l / .5), [-.06, 1.6, .7]); return tie; }],
    // 14,8–16,3 · entra el "policía" con la placa en alto
    [14.8, 16.3, t => { const l = t - 14.8; tieLuz(); eT.visible = cT.visible = false; mT.visible = jT.visible = plT.visible = true; bJ.visible = false; const k = easeOut(prog(l, 0, .4)); parada(mT, lerp(1.1, .38, k), lerp(1.4, .72, k), Math.PI + .1); parada(jT, -.38, .85, Math.PI - .25); pose(mT, { L: [-1.25 * k, .02], cL: -.95, RR: [-1.0, .75], cR: -.5 }); pose(jT, { L: [-.2, 0], RR: [-.2, 0], h: [.2, -.4] }); vida(mT, t, { expr: "neutral", hablando: l > .3 && l < 1.1 }); vida(jT, t, { expr: "triste" }); camara([.24, 1.6, -2.5], [.22, 1.6, -2.3], easeInOut(l / 1.5), [.2, 1.6, .75]); return tie; }],
    // 16,3–17,65 · afuera, amanecer: la placa vuela a la basura
    [16.3, 17.65, t => { const l = t - 16.3; estLuz(); plE.visible = l < .5; plV.visible = l >= .5; { const u = l - .5; plV.position.set(-.32 - u * 1.3, 1.5 + u * 2.4 - u * u * 5.5, 1.0 + u * .8); plV.rotation.set(u * 9, u * 5, 0); } parada(mE, -.36, .3 + l * .5, .1); parada(jE, .42, .1 + l * .5, -.05); pose(mE); pose(jE); caminar(mE, t, 6, .38); caminar(jE, t + .5, 6, .38); if (l < .8) { mE.userData.armL.rotation.set(lerp(-1.0, -1.7, easeOut(prog(l, .3, .2))), 0, .25); mE.userData.codoL.rotation.x = -1.0; } jE.userData.head.rotation.y = -.45; vida(mE, t, { expr: "smile" }); vida(jE, t, { expr: "neutral", fase: 1 }); camara([.15, 1.4, 4.3], [.05, 1.45, 4.05], easeInOut(l / 1.35), [0, 1.42, .4]); return est; }],
    // 17,65–19,4 · "es Marcos: otro estafador": primer plano con sonrisa
    [17.65, 19.4, t => { const l = t - 17.65; estLuz(); plE.visible = plV.visible = false; parada(mE, -.12, 1.1, .12); parada(jE, .56, .3, -.2); pose(mE, { h: [0, .12], L: [-.2, 0], RR: [-.2, 0] }); pose(jE, { h: [0, -.4] }); vida(mE, t, { expr: l > .5 ? "grin" : "smile", fase: .4 }); vida(jE, t, { expr: "shock" }); camara([-.05, 1.6, 3.2], [-.02, 1.62, 2.8], easeInOut(l / 1.75), [.1, 1.5, 1.1]); return est; }],
    // 19,4–22,2 · WOW: la cámara sube sobre la avenida; de golpe todos se dan vuelta y miran
    [19.4, 22.2, t => { const l = t - 19.4, k = easeInOut(prog(l, 0, 2.2)), v = easeOut(prog(l, 1.05, .22)); ciuLuz(false); ciuCero(); taxis.forEach((x, i) => x.visible = i !== 4);
      parada(mC, -.45, 2.6, .05); parada(jC, .45, 2.6, -.05); pose(mC, { h: [0, l < 1.05 ? .4 : 0] }); pose(jC, { h: [0, l < 1.05 ? -.5 : 0] }); vida(mC, t, { expr: "smile", fase: .8 }); vida(jC, t, { expr: "neutral", fase: 1.1 });
      gente.forEach((p, i) => { p.visible = true; const [x, z] = p.userData.base, g = p.userData.giro, w = Math.min(l, 1.05) - 1.05, X = x + Math.sin(g) * w * 1.1, Z = z + Math.cos(g) * w * 1.1; const at = Math.atan2(cam.position.x - X, 14 - Z); p.position.set(X, 0, Z); let d = at - g; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y = g + d * v; pose(p); if (l < 1.05) caminar(p, t + i, 7); else p.userData.head.rotation.x = -.12; p.userData.face(l < 1.05 ? "neutral" : "smile"); });
      camara([0, 1.6, 5.4], [0, 4.6, 9.4], k, [0, 1.4, 2.4], [0, 2.35, -8]); return ciu; }],
    // 22,2–25,5 · LLAMADO: caminan por la vereda, la historia sigue
    [22.2, 25.5, t => { const l = t - 22.2; ciuLuz(false); ciuCero(); taxis.forEach(x => x.visible = true); const z = -8 + l * 1.15; parada(mC, 11.35, z + .1, -.28); parada(jC, 10.55, z + .3, -.1); mC.position.y = jC.position.y = .14; pose(mC); pose(jC); caminar(mC, t, 6.2, .42); caminar(jC, t + .5, 6.2, .42); mC.userData.armL.rotation.x = -.7 + Math.sin(t * 5) * .2; mC.userData.codoL.rotation.x = -1.1; mC.userData.head.rotation.y = -.35; jC.userData.head.rotation.y = .4; vida(mC, t, { expr: "smile", hablando: true }); vida(jC, t, { expr: "smile", fase: 1 });
      gente.slice(0, 5).forEach((p, i) => { p.visible = true; parada(p, 10.2 + (i % 3) * 1.1, z - 5 - i * 2.4 + l * .4, i % 2 ? 0 : Math.PI); p.position.y = .14; pose(p); caminar(p, t + i); }); camara([9.6, 1.6, z + 3.6], [10.1, 1.62, z + 3.45], easeInOut(l / 3.3), [10.95, 1.36, z]); return ciu; }],
    // 25,5–28,3 · el trato: apretón de manos frente al café
    [25.5, 28.3, t => { const l = t - 25.5; ciuLuz(false); ciuCero(); const k = easeOut(prog(l, .5, .5)), sac = l > 1 ? Math.sin((l - 1) * 11) * .07 * Math.max(0, 1 - (l - 1) * .8) : 0; parada(mC, 11.3, .3, -Math.PI / 2 + .95); parada(jC, 10.28, .3, Math.PI / 2 - .95); mC.position.set(11.42, .14, 1.0); jC.position.set(10.38, .14, 1.0); mira(mC, 10.6, 1.65); mira(jC, 11.2, 1.65); pose(mC, { L: [-1.0 * k + sac, .28 * k], cL: -.45 * k - .18, h: [0, -.25] }); pose(jC, { RR: [-1.0 * k + sac, -.28 * k], cR: -.45 * k - .18, h: [0, .3] }); vida(mC, t, { expr: "grin", hablando: l < .9 }); vida(jC, t, { expr: l > 1 ? "smile" : "neutral", fase: 2 }); camara([10.9, 1.6, 4.75], [10.9, 1.6, 4.2], easeInOut(l / 2.8), [10.9, 1.58, 1]); return ciu; }],
    // 28,3–30,45 · el golpe: el atrio del hotel, gigante
    [28.3, 30.45, t => { const l = t - 28.3; hotLuz(); vH.visible = true; asc.position.set(0, 3 + l * 1.6, -18.2); parada(vH, 2.3, -7.4, -.2); pose(vH, { L: [-.6, 0], RR: [-.6, 0], cL: -.8, cR: -.8, h: [0, -.2] }); vida(vH, t); hu.forEach((p, i) => { p.visible = true; parada(p, [-2.2, -2.9, 1.2][i], [-9, -4.6, -13][i], [1, 2.4, 3][i]); pose(p); vida(p, t, { fase: i }); });
      const z = 2.2 - l * 1.0; parada(mH, -.42, z, Math.PI); parada(jH, .42, z + .15, Math.PI); pose(mH); pose(jH); caminar(mH, t, 6, .4); caminar(jH, t + .5, 6, .4); jH.userData.head.rotation.set(-.35, .4, 0); camara([.2, .75, 6.2], [0, 1.3, 5.6], easeInOut(l / 2.1), [0, 3.2, -4], [0, 4.4, -6]); return hot; }],
    // 30,45–33,45 · el comprador mira la plancha con lupa; los dos, detrás, sin respirar
    [30.45, 33.45, t => { const l = t - 30.45; suiLuz(); suiVer(false, false, true); jS.visible = mS.visible = true; parada(gS, .05, -.25, 0); gS.position.y = 0; const m = l > 1.9; pose(gS, { L: [-1.0, .32], cL: -.95, RR: [-.75, 0], cR: -.75, h: [m ? .02 : .42, m ? -.25 : 0] }); vida(gS, t, { expr: m ? "neutral" : "neutral", hablando: false }); parada(mS, -.66, -1.2, .3); parada(jS, .7, -1.3, -.3); pose(mS, { h: [0, .15] }); pose(jS, { h: [0, -.2] }); vida(mS, t, { expr: "smile", fase: 1 }); vida(jS, t, { expr: m ? "shock" : "neutral", fase: 2 }); camara([.35, 1.75, 3.0], [.1, 1.62, 2.35], easeInOut(l / 3), [.02, 1.2, 0], [0, 1.28, 0]); return sui; }],
    // 33,45–36,2 · se va mañana: el reloj vuela y las maletas ya están listas
    [33.45, 36.2, t => { const l = t - 33.45; suiLuz(); suiVer(true, true, true); jS.visible = mS.visible = false; relo.position.set(-.62, 2.02, .9); relo.scale.setScalar(.78); relo.rotation.y = .08; const a = l * 3.2; agM.rotation.z = -a * 6.283 * .55; agH.rotation.z = -a * 6.283 * .55 / 12 - 1.6; parada(gS, .5, 1.2, -.22); pose(gS, { RR: [-.3, 0], L: [-1.1, .3], cL: -1.4, h: [.1, -.25] }); vida(gS, t, { expr: "neutral", hablando: l > .4 && l < 1.8 }); camara([.1, 1.5, 5.6], [.05, 1.45, 5.0], easeInOut(l / 2.75), [-.04, 1.18, 1.4]); return sui; }],
    // 36,2–38,1 · Juan solo, dudando, y Valeria lo observa desde la recepción
    [36.2, 38.1, t => { const l = t - 36.2; hotLuz(); hu.forEach(p => p.visible = false); vH.visible = true; mH.visible = true; asc.position.y = 14; parada(jH, 2.05, -3.6, .1); parada(vH, 2.95, -5.35, -.35); parada(mH, -2, -12, 0); pose(jH, { h: [.1, l > .8 ? .5 : -.2], L: [-.3, 0], RR: [-.8, -.42], cR: -2.0 }); pose(vH, { L: [.1, -.42], RR: [.1, .42], cL: 0, cR: 0, h: [0, -.05] }); vH.userData.codoL.rotation.z = 1.35; vH.userData.codoR.rotation.z = -1.35; vida(jH, t, { expr: "triste", fase: .6 }); vida(vH, t, { expr: "rabia", fase: 1 }); camara([2.4, 1.55, -1.1], [2.38, 1.56, -1.45], easeInOut(l / 1.9), [2.42, 1.42, -4]); return hot; }],
    // 38,1–40,7 · Marcos al oído, sonriendo: "confía en un mentiroso"
    [38.1, 40.7, t => { const l = t - 38.1; ciuLuz(true); ciuCero(); taxis.forEach((x, i) => x.visible = i < 4); porta.visible = false; parada(jC, .27, 2.95, -.05); parada(mC, -.31, 2.62, .28); pose(jC, { h: [.04, l > 1.3 ? -.3 : .05] }); pose(mC, { RR: [-1.15, .3], cR: -.45, h: [0, .22] }); vida(jC, t, { expr: l > 1.3 ? "shock" : "neutral", fase: 1 }); vida(mC, t, { expr: "smile", hablando: l < 1.4 }); camara([.1, 1.6, 5.6], [.03, 1.6, 5.05], easeInOut(l / 2.6), [.05, 1.5, 2.8]); return ciu; }],
    // 40,7–43,8 · recompensa: título y plataforma; se van caminando hacia el obelisco
    [40.7, 43.8, t => { const l = t - 40.7; ciuLuz(true); ciuCero(); taxis.forEach((x, i) => x.visible = i < 4); const z = 1.5 - l * .9; parada(mC, -.45, z, Math.PI); parada(jC, .45, z, Math.PI); pose(mC); pose(jC); caminar(mC, t, 6, .4); caminar(jC, t + .5, 6, .4); mC.userData.head.rotation.y = l > 1.7 ? .6 : 0; camara([0, 1.1, 6.0], [0, 1.9, 6.6], easeInOut(l / 3.1), [0, 2.6, -10], [0, 5.2, -20]); return ciu; }],
    // 43,8–46,4 · ¿Juan o Marcos?: un primer plano para cada uno
    [43.8, 45.2, t => { const l = t - 43.8; ciuLuz(true); ciuCero(); mC.visible = false; parada(jC, 0, 3, 0); pose(jC, { h: [0, .1] }); vida(jC, t, { expr: l > .8 ? "smile" : "neutral" }); camara([.12, 1.55, 4.75], [.06, 1.55, 4.55], easeOut(l / 1.4), [0, 1.72, 3]); return ciu; }],
    [45.2, 46.45, t => { const l = t - 45.2; ciuLuz(true); ciuCero(); jC.visible = false; parada(mC, 0, 3, 0); pose(mC, { h: [0, -.1] }); vida(mC, t, { expr: l > .55 ? "grin" : "smile" }); camara([-.12, 1.62, 4.8], [-.06, 1.62, 4.6], easeOut(l / 1.25), [0, 1.72, 3]); return ciu; }],
    // 46,45–fin · CIERRE Y LOOP: la lupa llega a la posición del cuadro 1
    [46.45, 99, t => { const k = easeInOut(prog(t, 46.45, PL + .7 - 46.45)); return mesaToma(lerp(.45, -.5, k), lerp(-.1, -.04, k), 0); }],
  ];

  const PUNCH = [[5.75, 6.6], [11.4, 12.3], [16.5, 17.3], [20.45, 21.3], [27.4, 28.2], [31.9, 32.8], [35.1, 35.9], [39.6, 40.5]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .1 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1).map(s => s[0]);
  const TITLES = [
    { t0: -1, t1: 3.1, lines: ["¿CUÁL ES", "LA FALSA?"], size: 132 },
    { t0: 5.7, t1: 7.7, lines: ["US$ 500.000"], accent: true, size: 120 },
    { t0: 10.4, t1: 12.5, lines: ["¿CUÁL DE LOS", "DOS MIENTE?"], accent: true, size: 104 },
    { t0: 12.7, t1: 15.9, lines: [], sello: `NUEVE REINAS (2000) · ${PLATAFORMA}`, selloT: 12.8 },
    { t0: 16.45, t1: 17.65, lines: ["NO ES POLICÍA"], size: 112 },
    { t0: 22.35, t1: 25.5, lines: ["VIDEOCLUB64"], size: 124, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 23.4 },
    { t0: 27.2, t1: 28.3, lines: ["UN SOLO DÍA"], size: 116 },
    { t0: 40.9, t1: 43.8, lines: ["NUEVE REINAS"], size: 124, sello: `(2000) · VELA EN ${PLATAFORMA}`, selloT: 42.2 },
    { t0: 43.9, t1: 45.2, lines: ["¿JUAN…"], size: 150 },
    { t0: 45.2, t1: 46.45, lines: ["…O MARCOS?"], size: 140 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], size: 112 },
  ];
  const SFX = [
    [0, "impact"], [.1, "page"], [1.75, "tick"], ...cuts.map(c => [c - .08, "whoosh"]),
    [3.3, "page"], [3.7, "pop"], [5.22, "door"], [5.65, "impact"], ...range(5.8, 7.3, .3).map(x => [x, "page"]),
    [8.3, "riser"], [10.2, "impact"], [10.2, "axe"], [11.35, "tick"], [11.6, "tick"],
    [12.6, "beep"], [13.2, "page"], [13.9, "slap"], [13.95, "impact"], [14.85, "steps"], [15.15, "tick"], [15.3, "pop"],
    [16.35, "wind"], [16.9, "clang"], [17.75, "pop"], [18.2, "tick"],
    [19.4, "riser"], [20.45, "impact"], [20.45, "axe"], [20.5, "drone"], [23.4, "pop"], [22.3, "steps"], [24.2, "steps"],
    [26.5, "slap"], [27.25, "pop"], [28.4, "chime"], [28.4, "steps"], [30.9, "tick"], [32.35, "heart"], [32.9, "heart"],
    ...range(33.5, 36.1, .22).map(x => [x, "tick"]), [35.1, "impact"], [36.4, "heart"], [37.0, "heart"], [37.6, "heart"], [38.2, "wind"], [39.5, "impact"],
    [40.75, "impact"], [42.2, "pop"], [43.9, "pop"], [45.2, "pop"], [45.4, "riser"], [46.5, "page"],
  ];

  return {
    dur: DUR, voice: VOICE, watermark: "Videoclub64", subStyle: { y: 1290, size: 88, maxWords: 3 }, titles: TITLES,
    subs: VOZ.map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .3), s]),
    sfx: SFX,
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1], scene = s[2](t), fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      return { scene, camera: cam, dark: t >= 9.95 && t < 10.2 ? 1 : 0, flash: fl(10.22, 6, .35) + fl(20.47, 7, .3), zoom: zoomAt(t) };
    },
  };
}
