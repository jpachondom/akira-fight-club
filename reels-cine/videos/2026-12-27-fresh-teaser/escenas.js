// Videoclub64 · "No subas a ese auto" — recomendación de Fresh (2022) · look N64
// Personajes y escenarios ORIGINALES de Videoclub64 (Vera, Bruno, la lavandería, la casa del lago): ilustran la premisa, no recrean la película.
// Voz: David (ElevenLabs v3) · audio/voz_original.mp3 completo, sin cortes. Tiempos MEDIDOS con silencedetect y Whisper.
import { mat, setWorld, tex, box, persona, vida, sentar, caminar, sombra, KINDS, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
import { tablas, tejas, madera, pasto, tierra, piedra, hormigon, tela, alfombra, follaje, papelMural, fachada, ladrillo, cielo, bloque, suelo, cruz } from "/estilo3d/texturas.js";
import { baldosas, neon, tele, afiche, mostrador } from "/estilo3d/escenarios.js";
import { loft } from "/estilo3d/personajes.js";

// ---------- personajes propios ----------
KINDS.vera = { coat: "#d9a23a", pants: "#34507a", hair: "#2c2430", hl: "part", h: .94, eye: "#5a3a22", lip: "#a8483c", skin: "#c98a62", brow: "#241c26" };
RASGOS.vera = { tipo: "mujer", fem: true, ropa: "sueter", capas: [{ color: "#3f7a6c", cuello: "#2f6256", largo: .62, grosor: .03 }], manga: "#3f7a6c", pelo: { estilo: "rizos", g: .085, ruido: .05, alto: .07 }, cara: { ancho: 1.06, ceja: 1.2 }, bota: true, zapato: "#a8382e", aros: "#e8c050" };
KINDS.bruno = { coat: "#7a2c34", pants: "#3a3a44", hair: "#b98a4e", hl: "side", h: 1.08, eye: "#3a5a7a", skin: "#e0ac88", brow: "#8a6234" };
RASGOS.bruno = { tipo: "hombre", ropa: "sueter", capas: [{ color: "#b98e5c", cuello: "#a07848", solapa: true, largo: .42, grosor: .035 }], manga: "#b98e5c", pelo: { estilo: "tupe", alto: .06 }, barba: "#a87840", barbaLargo: .02, cuerpo: { piernas: 1.12, hombros: 1.06 }, zapato: "#4a2e1c" };
KINDS.citaMala = { coat: "#8a62a8", pants: "#4a4a54", hair: "#2a1e16", hl: "side", h: 1, skin: "#c98f68", mustache: "#2a1e16" };
RASGOS.citaMala = { tipo: "ancho", ropa: "camisa", pelo: { estilo: "lado" }, bigoteTam: 1.4, cap: "#d86a3a" };

const PLATAFORMA = "DISNEY+";
export const HOOKS = {
  H1: ["NO SUBAS", "A ESE AUTO"], H2: ["¿ADÓNDE", "TE LLEVA?"], H3: ["ÉL NO EXISTE", "EN REDES"], H4: ["TE INVITA A UNA", "CASA SIN SEÑAL"],
};
const VOICE = "videos/2026-12-27-fresh-teaser/audio/voz.wav";
const VOZ = [
  [0.05, 1.5, "No subas a ese *auto*."], [1.85, 3.25, "No sabes *adónde* va."],
  [4.35, 6.46, "Llevas meses de citas *horribles*,"], [6.66, 8.02, "todas por una *aplicación*."],
  [8.33, 9.97, "Y una noche, sin buscarlo,"], [10.12, 10.96, "aparece *él*."],
  [11.23, 11.88, "Amable."], [12.04, 12.77, "Divertido."], [12.94, 13.72, "*Perfecto*."],
  [13.94, 14.84, "Pero en redes…"], [15.06, 15.83, "*no existe*."],
  [16.15, 17.8, "De ese miedo nace *Fresh*,"], [18.0, 19.87, "la primera película de Mimi Cave."],
  [20.17, 21.21, "Un viaje *sorpresa*."], [21.5, 22.67, "Una casa hermosa…"], [22.9, 23.99, "en medio de la *nada*."],
  [24.31, 26.33, "Esto es *Videoclub64*:"], [26.53, 27.63, "joyitas del cine."], [27.91, 28.38, "*Sígueme*."],
  [28.73, 29.58, "Primera alerta:"], [29.82, 31.19, "no te dice *adónde* van."],
  [31.48, 32.02, "Segunda:"], [32.22, 34.0, "ningún amigo tuyo lo *conoce*."],
  [34.3, 34.8, "Tercera:"], [35.17, 36.25, "miras el teléfono…"], [36.52, 37.26, "y no hay *señal*."],
  [37.62, 39.91, "La película empieza como comedia *romántica*."],
  [40.11, 43.03, "Tanto, que el título aparece pasada la *media hora*."],
  [43.29, 43.8, "Y ahí…"], [43.98, 44.81, "ya es *tarde*."],
  [45.12, 46.09, "¿Qué hay en esa casa?"], [46.42, 47.44, "Eso *no* te lo cuento."],
  [47.76, 48.12, "Dime:"], [48.4, 49.2, "¿tú te *subirías*?"],
];
const PL = 49.25, DUR = 50.0;

export function build(THREE, hook = "H1") {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, .05, 400);
  const R = (i, m = 1) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const T = (map, o = {}) => mat(0xffffff, { map, ...o });
  const glow = c => mat(0x000000, { emis: c });
  const plane = (p, w, h, m, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; p.add(q); return q; };
  const V = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const toma = (p, l, fov = 50) => { cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(...p); cam.lookAt(...l); };
  const cero = p => { const d = p.userData; d.armL.rotation.set(0, 0, .06); d.armR.rotation.set(0, 0, -.06); d.codoL.rotation.set(-.18, 0, 0); d.codoR.rotation.set(-.18, 0, 0); d.head.rotation.set(0, 0, 0); };
  const gente = (sc, k, x, z, ry, sit = null) => { const p = persona(k); sc.add(p); p.position.set(x, sit === null ? 0 : sit - p.userData.cadera, z); p.rotation.y = ry; if (sit !== null) sentar(p); else p.add(sombra(p)); return p; };
  const esc = bg => { const s = new THREE.Scene(); s.background = typeof bg === "number" ? new THREE.Color(bg) : bg; return s; };

  // materiales compartidos
  const M = { tronco: T(madera("#7a5638", 3, true)), hierba: T(pasto("#55803e", "#87904a")), tierra: T(tierra("#9a7c5a")), pino: T(follaje("#2f6644", "#5e9458"), { side: THREE.DoubleSide }), otono: T(follaje("#a86a34", "#d8a04c"), { side: THREE.DoubleSide }), piso: T(madera("#a8794c", 5)), muroMad: T(tablas("#b08a5e", 5)), piedra: T(piedra("#94908a")), techo: T(tejas("#3f5a5c", "#54706a")), negro: mat(0x22242a), goma: mat(0x2a2a2e), cromo: mat(0xd4d4d0), cortina: T(tela("#b85a48")), sofa: T(tela("#4a7a80", "#63949a")) };

  for (const m of [M.pino, M.otono]) m.uniforms.map.value.wrapT = THREE.ClampToEdgeWrapping;

  // ---------- auto propio: familiar verde oliva con franja crema y portaequipajes de madera ----------
  const chapa = c => tex(64, g => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, "rgba(255,255,255,.28)"); d.addColorStop(.45, "rgba(255,255,255,0)"); d.addColorStop(1, "rgba(40,24,10,.38)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(60,40,20,.12)"; g.fillRect(R(i, 64), 34 + R(i + 9, 30), 3, 2); } });
  const oliva = T(chapa("#a8ab5e"), { repeat: .4 }), crema = T(chapa("#efe2c0"));
  function perfil(padre, pts, ancho, m) { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const g = new THREE.ExtrudeGeometry(s, { depth: ancho, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 1 }); g.translate(0, 0, -ancho / 2); g.rotateY(-Math.PI / 2); const q = new THREE.Mesh(g, m); padre.add(q); return q; }
  function auto(padre, abierta = false) { // frente hacia +z
    const a = new THREE.Group(); padre.add(a);
    perfil(a, [[-2.1, .36], [2.05, .36], [2.12, .62], [2.0, .86], [.95, .96], [-2.08, .98]], 1.6, oliva);
    perfil(a, [[-2.0, .98], [.95, .96], [.42, 1.5], [-1.86, 1.54]], 1.36, oliva);
    const vid = mat(0x6f94a0, { emis: 0x1c2c34 });
    for (const q of [-1, 1]) { const x = q * .752;
      for (const [z, w] of [[-1.42, .66], [-.62, .74], [.16, .56]]) { const v = plane(a, w, .36, vid, x, 1.24, z, q * Math.PI / 2); v.position.x = q * .753; }
      bloque(a, .02, .1, 4.0, crema, q * .87, .74, 0, 1); box(a, .03, .04, .16, M.cromo, q * .88, .86, -.3); box(a, .14, .12, .06, oliva, q * .92, 1.06, .7);
      for (const z of [-1.3, 1.3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .24, 12), M.goma); r.rotation.z = Math.PI / 2; r.position.set(q * .8, .36, z); a.add(r); const t = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .26, 8), M.cromo); t.rotation.z = Math.PI / 2; t.position.copy(r.position); a.add(t); }
      const f = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .06, 10), glow(0xfff0b8)); f.rotation.x = Math.PI / 2; f.position.set(q * .6, .7, 2.15); a.add(f); box(a, .2, .14, .05, glow(0xd83a2a), q * .66, .74, -2.15); }
    const pb = plane(a, 1.24, .62, vid, 0, 1.24, .76); pb.rotation.x = -.77;
    box(a, .84, .2, .05, M.negro, 0, .68, 2.14); for (let i = 0; i < 4; i++) box(a, .8, .015, .06, M.cromo, 0, .61 + i * .05, 2.15); bloque(a, 1.76, .12, .14, M.cromo, 0, .42, 2.16, 1); bloque(a, 1.76, .12, .14, M.cromo, 0, .42, -2.16, 1);
    for (const x of [-.5, 0, .5]) bloque(a, .07, .05, 1.9, M.piso, x, 1.62, -.8, 1); for (const z of [-1.6, 0]) box(a, 1.3, .05, .05, M.cromo, 0, 1.59, z);
    bloque(a, .8, .24, .5, T(tela("#a8482e")), .1, 1.76, -.9, .5);
    if (abierta) { // puerta del copiloto (−x) abierta: hueco oscuro, asiento y puerta girada
      plane(a, .92, .56, mat(0x3a2e28), -.875, .68, .18, -Math.PI / 2); plane(a, .7, .4, mat(0x4a3a30), -.76, 1.22, .12, -Math.PI / 2); bloque(a, .06, .3, .5, T(tela("#c89a5c")), -.88, .62, .1, .5);
      const d = new THREE.Group(); d.position.set(-.88, .42, .66); a.add(d); d.rotation.y = 1.05; bloque(d, .07, .52, .94, oliva, 0, .28, -.47, 1); box(d, .05, .05, .9, oliva, 0, 1.06, -.47); box(d, .05, .5, .05, oliva, 0, .8, -.92); box(d, .05, .5, .05, oliva, 0, .8, -.03); bloque(d, .08, .08, .92, crema, 0, .32, -.47, 1); }
    return a; }
  const arbol = (p, i, x, z, h) => { const g = cruz(p, i % 4 === 0 ? M.otono : M.pino, h * .8, h, x, 0, z); g.rotation.y = R(i, 3); return g; };
  const LUZ = {
    tarde: () => setWorld({ amb: 0xa09cb0, sunDir: [.5, -.7, -.6], sunCol: 0xffd6a0, ptPos: [0, 2.5, 3], ptCol: 0x6a5230, ptFall: .1, fogNear: 14, fogFar: 60, fogCol: 0xc9a4a0 }),
    lav: () => setWorld({ amb: 0xa4b0b4, sunDir: [-.3, -1, -.5], sunCol: 0xd8e0d8, ptPos: [1.2, 2.2, 1.5], ptCol: 0x6a4a30, ptFall: .15, fogNear: 10, fogFar: 40, fogCol: 0x4a5a64 }),
    bar: () => setWorld({ amb: 0xa49aa4, sunDir: [-.4, -.8, -.6], sunCol: 0xe0b088, ptPos: [0, 1.9, .9], ptCol: 0x7a5030, ptFall: .2, fogNear: 8, fogFar: 26, fogCol: 0x4a2c34 }),
    casa: () => setWorld({ amb: 0x98949c, sunDir: [.4, -.9, -.5], sunCol: 0xe8c89c, ptPos: [-1, 2, 0], ptCol: 0x6a4a2a, ptFall: .15, fogNear: 10, fogFar: 40, fogCol: 0x6a5a5c }),
  };
  const cieloTarde = cielo({ arriba: "#4a5a94", medio: "#d08a80", abajo: "#f6c890", nube: "#ffd8b0", sombra: "#9a6a84", cantidad: .5 });

  // ================= 1. LA CALLE Y EL AUTO (gancho y loop) =================
  const calle = esc(cieloTarde); { suelo(calle, 40, 60, T(hormigon("#8c8890")), 0, 0, 0, 2.2); bloque(calle, 6, .14, 60, T(hormigon("#b4a898")), -4.3, .05, 0, 1.4);
    [["#b8705c", 6.5], ["#c8a878", 5], ["#7a8a90", 7.5], ["#a8605a", 5.5]].forEach(([c, h], i) => { bloque(calle, 5.4, h, 5, T(i % 2 ? ladrillo(c) : fachada(c, .45, 4, 4)), 6 - i * 4.3, h / 2, -9.5 - (i % 2), i % 2 ? 1.6 : 5); });
    for (const x of [3.4, -4.8]) { box(calle, .1, 4.2, .1, M.negro, x, 2.1, -4.6); const f = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), glow(0xffe0a0)); f.position.set(x, 4.2, -4.6); calle.add(f); }
    for (let i = 0; i < 4; i++) arbol(calle, i * 4 + (i % 2), -5.4 + i * 3.2, -6.6, 3.4); }
  const autoC = auto(calle, true); autoC.position.set(.75, 0, -.5); autoC.rotation.y = -.42;
  const brC = gente(calle, "bruno", -1.12, -.35, .25), veC = gente(calle, "vera", .4, 1.6, Math.PI + .4);
  const maleta = new THREE.Group(); calle.add(maleta); maleta.position.set(-.1, 0, 1.6); bloque(maleta, .42, .5, .2, T(tela("#c8583a")), 0, .32, 0, .4); box(maleta, .2, .05, .04, M.negro, 0, .6, 0);
  const sCalle = (k, t, dedo = true) => { LUZ.tarde(); cero(brC); cero(veC); brC.userData.armL.rotation.set(-.5 - Math.sin(t * 3) * .12, 0, .55); brC.userData.codoL.rotation.x = -.5; brC.userData.armR.rotation.set(-.15, 0, -.5); veC.userData.head.rotation.y = -.25 + Math.sin(t * 1.4) * .12; vida(brC, t + 1.2, { expr: "smile" }); vida(veC, t, { fase: 2 }); toma(V([-.2, 1.5, 5.4], [-.42, 1.45, 4.5], k), V([-.15, 1.12, 0], [-.4, 1.2, 0], k), 48); return calle; };

  // ================= 2. TELÉFONO (pantalla dibujada en vivo) =================
  const fon = esc(0x54424c), pan = document.createElement("canvas"); pan.width = 180; pan.height = 340; const pg = pan.getContext("2d"), panT = new THREE.CanvasTexture(pan); panT.magFilter = THREE.LinearFilter; panT.colorSpace = THREE.SRGBColorSpace;
  { bloque(fon, 9, 7, .2, T(papelMural("#8a6a70", "#7a5a64", "#c88a6a")), 0, 0, -3, 1.4); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), glow(0xffcf88)); b.position.set(-1.9 + i * .75, 1.5 + (i % 2) * .2, -2.7); fon.add(b); } }
  const tel = new THREE.Group(); fon.add(tel); box(tel, 1.12, 2.06, .1, mat(0x33363e), 0, 0, 0); box(tel, 1.16, 1.9, .07, mat(0x6a6e78), 0, 0, 0);
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.93), new THREE.MeshBasicMaterial({ map: panT, toneMapped: false })); pant.position.z = .056; tel.add(pant);
  { const piel = mat(0xe6c2a8, { vc: true }), man = mat(0xffffff, { map: tela("#3f7a6c"), vc: true });
    const mano = new THREE.Group(); tel.add(mano); mano.position.set(.1, -1.25, -.16); loft(mano, [[-.5, .2, .15], [-.1, .3, .15], [.4, .38, .14], [.7, .3, .1]], piel, { lados: 8 }); loft(mano, [[-1.6, .36, .28], [-.4, .3, .24]], man, { lados: 8 });
    for (let i = 0; i < 4; i++) { const d = loft(mano, [[0, .075, .075], [.2, .07, .07], [.34, .03, .03]], piel); d.position.set(-.5, .55 + i * .19, .1); d.rotation.set(0, 0, -1.25); } }
  const pulgar = loft(tel, [[-.5, .17, .13], [0, .115, .09], [.3, .1, .08], [.5, .1, .07], [.62, .075, .055], [.68, .03, .03]], mat(0xe6c2a8, { vc: true }), { lados: 8 }); 
  const letra = (s, x, y, px, c = "#fff", al = "center") => { pg.fillStyle = c; pg.font = `900 ${px}px Titular, sans-serif`; pg.textAlign = al; pg.fillText(s, x, y, 166); };
  const barra = (sin = false) => { letra("21:40", 26, 16, 11, "#fff"); for (let i = 0; i < 4; i++) { pg.fillStyle = sin ? "rgba(255,255,255,.3)" : "#fff"; pg.fillRect(138 + i * 7, 16 - (i + 1) * 3, 5, (i + 1) * 3); } };
  const FICHAS = [["#d88a5a", "RULO, 34", "“Mido 1,90”", 0], ["#6a9a8a", "GINO, 29", "“Busco musa”", 1], ["#b06a8a", "TITO, 41", "“Vivo con mamá”", 2], ["#7a7ab0", "KIKE, 33", "“¿Tienes auto?”", 3]];
  const ficha = (i, dx) => { const [c, n, f, k] = FICHAS[i % 4]; pg.save(); pg.translate(90 + dx, 150); pg.rotate(dx * .002); pg.fillStyle = "#fff6e8"; pg.fillRect(-76, -124, 152, 240); pg.fillStyle = c; pg.fillRect(-70, -118, 140, 150);
    pg.fillStyle = ["#e8b890", "#c98f68", "#efd0b0", "#a8744e"][k]; pg.beginPath(); pg.ellipse(0, -44, 34, 42, 0, 0, 7); pg.fill(); pg.fillRect(-14, -10, 28, 30); pg.fillStyle = ["#3a2a1c", "#c86a2a", "#888", "#1a1410"][k]; pg.beginPath(); pg.ellipse(0, -76, 37, 18, 0, 0, 7); pg.fill(); pg.fillRect(-18, -34, 36, k % 2 ? 9 : 4); pg.fillStyle = "#1c1c22"; if (k === 1 || k === 3) { pg.fillRect(-28, -58, 24, 13); pg.fillRect(4, -58, 24, 13); pg.fillRect(-6, -55, 12, 4); } else { pg.fillRect(-18, -54, 8, 7); pg.fillRect(10, -54, 8, 7); } pg.fillStyle = "#8a3a30"; pg.fillRect(-10, -20, 20, 4);
    letra(n, 0, 52, 19, "#2a2430"); letra(f, 0, 68, 13, "#7a6a70"); if (dx < -14) { pg.strokeStyle = "#e04a3a"; pg.lineWidth = 6; pg.strokeRect(-58, -108, 62, 32); letra("NO", -27, -84, 24, "#e04a3a"); } pg.restore(); };
  const PANT = {
    citas(lt) { pg.fillStyle = "#e8785a"; pg.fillRect(0, 0, 180, 340); barra(); const v = lt / .7, i = Math.floor(v), u = v - i; ficha(i + 1, 0); ficha(i, -easeInOut(clamp((u - .3) / .6)) * 210); pg.fillStyle = "#fff"; for (const x of [52, 128]) { pg.beginPath(); pg.arc(x, 306, 20, 0, 7); pg.fill(); } letra("×", 52, 316, 32, "#e04a3a"); letra("♥", 128, 314, 24, "#4aa87a"); return u; },
    buscar(lt) { pg.fillStyle = "#f4efe6"; pg.fillRect(0, 0, 180, 340); pg.fillStyle = "#3a5a7a"; pg.fillRect(0, 0, 180, 126); barra(); pg.fillStyle = "#fff"; pg.fillRect(12, 86, 156, 32); letra("bruno".slice(0, Math.floor(lt * 14)) + (lt * 4 % 1 < .5 ? "|" : ""), 22, 109, 19, "#2a2a34", "left");
      if (lt < 1.2) letra("Buscando…", 90, 290, 18, "#8a8a90"); else { pg.fillStyle = "#d4cdc0"; pg.beginPath(); pg.arc(90, 164, 26, 0, 7); pg.fill(); pg.beginPath(); pg.arc(90, 236, 44, Math.PI, 0); pg.fill(); letra("?", 90, 177, 36, "#f4efe6"); letra("0", 90, 296, 46, "#d0402e"); letra("RESULTADOS", 90, 322, 21, "#d0402e"); } },
    chat(lt) { pg.fillStyle = "#dfe8dc"; pg.fillRect(0, 0, 180, 340); pg.fillStyle = "#3f7a6c"; pg.fillRect(0, 0, 180, 82); barra(); const YY = [90, 130, 170, 258, 298], G = [[.0, "Me voy con Bruno", 1], [.67, "¿Qué Bruno?", 0], [1.17, "¿Alguien lo conoce?", 0], [1.67, "Yo no", 0], [2.02, "Yo tampoco", 0]]; G.forEach(([a, s, mio], i) => { if (lt < a) return; const k = easeOut(clamp((lt - a) / .15)); pg.fillStyle = mio ? "#a8dcb4" : "#ffffff"; const w = s.length * 8.2 + 18, x = mio ? 172 - w : 8; pg.fillRect(x, YY[i] + (1 - k) * 12, w, 34); letra(s, x + 9, YY[i] + 22 + (1 - k) * 12, 14, "#24302c", "left"); }); },
    senal(lt) { pg.fillStyle = "#34445c"; pg.fillRect(0, 0, 180, 340); barra(true); for (let i = 0; i < 4; i++) { pg.fillStyle = "#6a7c98"; pg.fillRect(40 + i * 27, 190 - (i + 1) * 21, 20, (i + 1) * 21); } if (lt > .6) { pg.strokeStyle = "#ff5a44"; pg.lineWidth = 11; pg.beginPath(); pg.moveTo(38, 98); pg.lineTo(148, 200); pg.stroke(); } letra("SIN SEÑAL", 90, 296, 32); },
  };
  const sTel = (modo, lt, dur) => { setWorld({ amb: 0xa89aa0, sunDir: [-.3, -.8, -.8], sunCol: 0xe8c8a8, ptPos: [1, 1, 2], ptCol: 0x504038, ptFall: .2, fogNear: 10, fogFar: 30, fogCol: 0x54424c }); const u = PANT[modo](lt) || 0; panT.needsUpdate = true; const k = lt / dur;
    pulgar.visible = modo === "citas"; pulgar.position.set(.74 - Math.sin(clamp((u - .2) / .7) * Math.PI) * .42, -.95, .16); pulgar.rotation.z = .55; tel.position.set(0, .16 + Math.sin(lt * 1.7) * .015, 0); tel.rotation.set(-.06, lerp(.22, -.08, k), .03); toma([0, .1, lerp(3.35, 2.75, k)], [0, -.02, 0], 50); return fon; };

  // ================= 3. BAR =================
  const bar = esc(0x4a2c34); { suelo(bar, 14, 14, T(madera("#7a4e34", 6)), 0, 0, 0, 1.6); bloque(bar, 12, 5, .2, T(ladrillo("#9c5a48")), 0, 2.5, -3.2, 1.5); bloque(bar, .2, 4, 12, T(papelMural("#6a8078", "#5a7068", "#d8a868")), -3, 2, 0, 1.3); bloque(bar, .2, 4, 12, T(papelMural("#6a8078", "#5a7068", "#d8a868")), 3, 2, 0, 1.3);
    for (const y of [1.5, 2.1]) { bloque(bar, 4.4, .07, .34, M.piso, 0, y, -2.95, 1); for (let i = 0; i < 15; i++) { const c = ["#4a8a6a", "#c87a3a", "#d8c070", "#7a4a8a", "#b84a3a"][i % 5], b = new THREE.Mesh(new THREE.CylinderGeometry(.055, .065, .3, 7), mat(new THREE.Color(c), { emis: 0x181410 })); b.position.set(-2.05 + i * .29, y + .18, -2.95); bar.add(b); const q = new THREE.Mesh(new THREE.CylinderGeometry(.022, .03, .13, 6), b.material); q.position.set(b.position.x, y + .39, -2.95); bar.add(q); } }
    neon(bar, "LA ÚLTIMA", 0, 3.3, -3.05, "#ff9a50", 2.3); afiche(bar, -2.88, 1.9, -1, Math.PI / 2, 1, "FERIA"); }
  const mesa = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .06, 12), M.piso); mesa.position.set(0, .78, 0); bar.add(mesa); box(bar, .1, .76, .1, M.negro, 0, .38, 0); const vela = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), glow(0xffd080)); vela.position.set(0, .93, 0); bar.add(vela); bloque(bar, .1, .1, .1, M.cortina, 0, .85, 0, .3);
  for (const x of [-.17, .17]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .045, .16, 8), mat(0xe8b860, { emis: 0x30200c })); c.position.set(x, .89, .06); bar.add(c); }
  for (const q of [-1, 1]) { bloque(bar, .5, .07, .5, M.piso, q * .66, .47, -.1, 1); bloque(bar, .07, .6, .5, M.piso, q * .92, .78, -.1, 1); for (const z of [-.3, .1]) box(bar, .05, .46, .05, M.negro, q * .86, .23, z); }
  const veB = gente(bar, "vera", -.62, -.1, .8, .5), malo = gente(bar, "citaMala", .62, -.1, -.8, .5), brB = gente(bar, "bruno", .62, -.1, -.8, .5);
  const sBar = (lt, dur, buena, foco) => { LUZ.bar(); const k = lt / dur; malo.visible = !buena; brB.visible = buena; cero(veB); const o = buena ? brB : malo; cero(o); veB.userData.armL.rotation.x = veB.userData.armR.rotation.x = -.55; veB.userData.codoL.rotation.x = -.9; veB.userData.codoR.rotation.x = -.9; o.userData.armL.rotation.x = buena ? -.6 : -.9 + Math.sin(lt * 7) * .3; o.userData.codoL.rotation.x = -1; o.userData.armR.rotation.x = buena ? -.6 : -.9 - Math.sin(lt * 7) * .3; o.userData.codoR.rotation.x = -1;
    if (!buena) { veB.userData.head.rotation.set(.12, -.5, .14); vida(veB, lt, { expr: lt > .9 && lt < 1.3 ? "closed" : "triste" }); vida(o, lt, { hablando: true, expr: "grin", fase: 1 }); toma(V([.04, 1.4, 4.1], [.04, 1.36, 3.75], k), [0, 1.02, 0], 50); }
    else { vida(veB, lt, { expr: "smile" }); vida(o, lt, { expr: "smile", hablando: lt < 1.2, fase: 1 }); if (foco) { const h = new THREE.Vector3(); veB.userData.head.getWorldPosition(h); toma([h.x + lerp(1.5, 1.3, k), h.y + .2, h.z + lerp(1.4, 1.2, k)], [h.x + .02, h.y + .12, h.z], 46); } else toma(V([.2, 1.45, 3.75], [-.06, 1.4, 3.35], k), [0, 1.04, 0], 50); } return bar; };

  // ================= 4. LAVANDERÍA NOCTURNA =================
  const lav = esc(0x4a5a64); { suelo(lav, 14, 16, T(baldosas("#7aa0a0", "#e8e4d4")), 0, 0, 0, 1.2); bloque(lav, 12, 4, .2, T(tablas("#7fb0a8", 4)), 0, 2, -3.4, 1.6); for (const q of [-1, 1]) bloque(lav, .2, 4, 12, T(papelMural("#e0c890", "#d0b478", "#c8705a")), q * 2.7, 2, 0, 1.4);
    const met = T(hormigon("#d8dcd8")), vid = mat(0x6a98ac, { emis: 0x203848 });
    lav.userData.tamb = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -2.2 + i * .88, y = .5 + r * .98; bloque(lav, .82, .92, .7, met, x, y, -2.95, 1); const a = new THREE.Mesh(new THREE.TorusGeometry(.27, .05, 6, 14), M.cromo); a.position.set(x, y - .05, -2.58); lav.add(a); const v = new THREE.Mesh(new THREE.CircleGeometry(.25, 14), vid); v.position.set(x, y - .05, -2.585); lav.add(v); const ropa = new THREE.Group(); ropa.position.set(x, y - .05, -2.575); lav.add(ropa); for (let j = 0; j < 4; j++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.075, 5), mat([0xd85a48, 0xe8c050, 0xf0ece0, 0x5a78b0][(j + i) % 4])); p.position.set(Math.cos(j * 1.6) * .13, Math.sin(j * 1.6) * .13, .003 * j); ropa.add(p); } lav.userData.tamb.push(ropa); box(lav, .5, .06, .02, mat(0x4a7a80), x, y + .37, -2.59); }
    neon(lav, "LAVANDERÍA", 0, 2.75, -3.25, "#50c8d8", 3); for (const x of [-1.2, 1.2]) box(lav, .25, .05, 3, glow(0xf0f4e8), x, 3.6, -.5); bloque(lav, 1.7, .08, .55, M.piso, -1.5, .5, -1.5, 1); for (const x of [-2.2, -.8]) box(lav, .07, .5, .4, M.cromo, x, .25, -1.5); }
  const veL = gente(lav, "vera", -.42, .1, .5), brL = gente(lav, "bruno", .5, -.5, -.35);
  const canasto = new THREE.Group(); lav.add(canasto); { loft(canasto, [[0, .2, .15], [.24, .27, .2]], T(tela("#d8b070"), { vc: true }), { lados: 8 }); [0xd85a48, 0xf0ece0, 0x5a78b0].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 7, 5), mat(c)); b.position.set(-.12 + i * .12, .24, 0); canasto.add(b); }); }
  const media = new THREE.Group(); brL.userData.manoR.add(media); box(media, .08, .24, .05, mat(0xe05a48), 0, -.1, .05); box(media, .08, .07, .16, mat(0xe05a48), 0, -.2, .1);
  const sLav = (lt, dur, cerca) => { LUZ.lav(); const k = lt / dur; lav.userData.tamb.forEach((r, i) => r.rotation.z = -lt * (3 + i % 3)); cero(veL); cero(brL); canasto.position.set(-.33, .86, .42); veL.userData.armL.rotation.x = veL.userData.armR.rotation.x = -.62; veL.userData.codoL.rotation.x = veL.userData.codoR.rotation.x = -.75; brL.userData.armR.rotation.x = -.9; brL.userData.codoR.rotation.x = -.8;
    const h = brL.userData.head; if (!cerca) { brL.position.x = lerp(1.7, .5, easeOut(lt / 1.1)); if (lt < 1) caminar(brL, lt, 8, .35); else { brL.userData.piernaL.rotation.x = brL.userData.piernaR.rotation.x = brL.userData.rodillaL.rotation.x = brL.userData.rodillaR.rotation.x = 0; } brL.userData.armR.rotation.x = -.9; veL.userData.head.rotation.y = lerp(-.2, .35, easeInOut((lt - .4) / .5)); vida(brL, lt, { expr: "smile" }); vida(veL, lt, { expr: lt > 1 ? "smile" : "neutral", fase: 2 }); toma(V([-.1, 1.5, 4.0], [.05, 1.45, 3.3], k), [.05, 1.12, -.3], 50); }
    else { brL.position.x = .5; const e = lt < .95 ? "smile" : lt < 1.8 ? "grin" : "smile"; brL.userData.armR.rotation.x = -.55; h.rotation.set(0, .2, lt > .95 && lt < 1.8 ? .12 : 0); vida(brL, lt, { expr: e }); const w = new THREE.Vector3(); h.getWorldPosition(w); veL.visible = false; canasto.visible = false; toma([w.x - .28, w.y + .16, w.z + lerp(2.25, 1.8, k)], [w.x, w.y + .1, w.z], 44); return lav; } veL.visible = canasto.visible = true; return lav; };

  // ================= 5. BOSQUE, CAMINO Y CASA DEL LAGO (casa triangular de tablas y piedra) =================
  const bos = esc(cieloTarde); { suelo(bos, 160, 160, M.hierba, 0, 0, 0, 3); suelo(bos, 3.4, 90, M.tierra, 0, .02, 22, 2.4); const agua = suelo(bos, 46, 24, mat(0x7a98b4, { map: tex(64, g => { g.fillStyle = "#c8b0b8"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 50; i++) { g.fillStyle = i % 2 ? "#e8c4a8" : "#8a90b0"; g.fillRect(R(i, 60), R(i + 50, 64), 12, 1); } }) }), 0, .03, -44, 6); agua.name = "agua";
    let n = 0; for (let i = 0; i < 420; i++) { const x = R(i, 90) - 45, z = R(i + 400, 100) - 32; if (Math.abs(x) < 3.4 || (x > 1 && x < 9.5 && z > 13 && z < 32) || (Math.abs(x) < 7.5 && z < -8 && z > -34)) continue; arbol(bos, n++, x, z, 4.5 + R(i + 900, 4)); } }
  function casa(p) { const c = new THREE.Group(); p.add(c); const luz = T(tex(64, g => { const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, "#ffe0a0"); d.addColorStop(1, "#e89a50"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(120,60,30,.45)"; g.fillRect(8, 40, 22, 24); g.fillRect(42, 30, 5, 34); g.fillRect(38, 26, 13, 7); }), { emis: 0xb08a58 });
    bloque(c, 9.4, .8, 8.6, M.piedra, 0, .4, 0, 1.6); const tri = (w, h, d, m, y, z) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), q = new THREE.Mesh(g, m); q.position.set(0, y, z); c.add(q); return q; };
    tri(7.4, 7.2, 6.6, T(tablas("#a87a50", 5), { repeat: .5 }), .8, -3.6);
    for (const q of [-1, 1]) { const t = bloque(c, .28, 8.9, 7.9, M.techo, q * 1.98, 4.5, -.1, 2); t.rotation.z = q * .475; }
    // ventanal por franjas, con travesaños
    [[1.0, 2.0, 5.2], [3.1, 1.6, 3.2], [4.8, 1.1, 1.5]].forEach(([y, h, w]) => plane(c, w, h, luz, 0, y + h / 2, 3.03)); for (const x of [-1.3, 0, 1.3]) bloque(c, .12, x ? 3.8 : 5.4, .12, M.tronco, x, x ? 2.8 : 3.6, 3.08, 1); for (const y of [.95, 3.05, 4.75]) bloque(c, y < 2 ? 6.2 : y < 4 ? 4.6 : 2.6, .14, .14, M.tronco, 0, y, 3.08, 1);
    bloque(c, 9, .16, 2.6, M.piso, 0, .84, 4.7, 1.4); for (let i = 0; i < 7; i++) if (i !== 3) bloque(c, .1, .8, .1, M.tronco, -4.2 + i * 1.4, 1.3, 5.9, 1); for (const q of [-1, 1]) bloque(c, 3.2, .09, .1, M.tronco, q * 2.7, 1.68, 5.9, 1); for (let i = 0; i < 3; i++) bloque(c, 1.8, .26, .4, M.piedra, 0, .68 - i * .26, 6.2 + i * .38, 1); bloque(c, 1.1, 4.5, 1.1, M.piedra, 2.9, 6, -1.8, 1.4); return c; }
  const cs = casa(bos); cs.position.set(0, 0, -20); const autoB = auto(bos);
  const humo = []; for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(.5, 7, 5), mat(0xe8d8d4)); bos.add(h); humo.push(h); }
  const sBos = (lt, dur, modo) => { setWorld({ amb: 0x9a98ac, sunDir: [.5, -.6, -.6], sunCol: 0xffd0a0, ptPos: [0, 3, -13], ptCol: 0x5a4028, ptFall: .02, fogNear: 28, fogFar: 95, fogCol: 0xd0a49c }); const k = lt / dur; humo.forEach((h, i) => { const a = (lt * .22 + i / 6) % 1; h.position.set(2.9 + a * 1.6, 8.6 + a * 4, -21.8); h.scale.setScalar(.4 + a); });
    if (modo === "wow") { const e = easeInOut(k); autoB.position.set(0, .0, lerp(9, -3, k)); autoB.rotation.y = Math.PI; toma(V([1.2, 1.6, 15], [0, 10.5, 13], e), V([0, 1.2, 2], [0, 3.6, -20], e), 56); }
    else if (modo === "lado") { const z = 33 - lt * 4.2; autoB.position.set(0, Math.sin(lt * 17) * .012, z); autoB.rotation.y = Math.PI; toma([5.0, 1.5, lerp(21, 19, k)], [0, 1.1, z - .2], 46); }
    else { const z = 48 - lt * 5; autoB.position.set(0, Math.sin(lt * 17) * .012, z); autoB.rotation.y = Math.PI + Math.sin(lt * 1.5) * .03; toma([lerp(2.7, 1.7, k), lerp(1.5, 1.9, k), z - lerp(6.6, 5.4, k)], [0, .85, z - .4], 50); } return bos; };

  // ================= 6. DENTRO DEL AUTO (vista desde el capó) =================
  const inte = esc(0xc9a4a0); { const fondo = tex(256, g => { const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "#e0a48c"); d.addColorStop(1, "#8a8a58"); g.fillStyle = d; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 60; i++) { const x = R(i, 256), h = 40 + R(i + 5, 60); g.fillStyle = i % 5 ? ["#46704e", "#5a8458", "#39604a"][i % 3] : "#b87a40"; g.beginPath(); g.moveTo(x - 13, 118); g.lineTo(x, 118 - h); g.lineTo(x + 13, 118); g.fill(); } }, 128); inte.userData.f = T(fondo); inte.userData.f.uniforms.uEmis.value.set(0x505050); for (const [x, ry] of [[-1.5, 1.0], [1.5, -1.0], [0, 0]]) plane(inte, x ? 3.2 : 4, 1.9, inte.userData.f, x, 1.35, x ? -.6 : -2.3, ry);
    bloque(inte, 2.4, .12, 3.6, T(tela("#c8a070")), 0, 1.86, -.3, .6); for (const q of [-1, 1]) { const b = bloque(inte, .09, 1.1, .1, oliva, q * .88, 1.5, .5, 1); b.rotation.x = -.3; bloque(inte, .1, .55, 2.4, T(tela("#a87a50")), q * .92, .72, -.7, .6); bloque(inte, .56, .72, .18, T(tela("#c89a5c", "#b88848")), q * .36, .86, -.62, .5); bloque(inte, .3, .2, .13, T(tela("#c89a5c")), q * .36, 1.34, -.64, .5); }
    bloque(inte, 2.2, 1.2, .34, T(madera("#7a4e30", 2)), 0, .24, .5, 1); const v = new THREE.Mesh(new THREE.TorusGeometry(.19, .025, 6, 16), M.negro); v.position.set(.4, .9, .3); v.rotation.x = -.35; inte.add(v); inte.userData.vol = v; box(inte, .3, .08, .04, M.negro, 0, 1.68, .3); const col = new THREE.Mesh(new THREE.ConeGeometry(.045, .12, 4), mat(0x4aa06a)); col.position.set(0, 1.5, .3); inte.add(col); inte.userData.col = col; }
  const brI = gente(inte, "bruno", .36, -.35, -.08, .44), veI = gente(inte, "vera", -.36, -.35, .08, .56);
  const sInt = (lt, dur) => { LUZ.tarde(); const k = lt / dur; inte.userData.f.uniforms.uRepeat.value = 1; inte.userData.vol.rotation.z = Math.sin(lt * 1.5) * .15; inte.userData.col.rotation.z = Math.sin(lt * 5) * .3; cero(brI); cero(veI); brI.userData.armL.rotation.x = brI.userData.armR.rotation.x = -.95; brI.userData.codoL.rotation.x = brI.userData.codoR.rotation.x = -.5; veI.userData.armL.rotation.x = veI.userData.armR.rotation.x = -.4; veI.userData.codoL.rotation.x = veI.userData.codoR.rotation.x = -.8; veI.userData.head.rotation.y = lerp(.1, .55, easeInOut(lt / .7)); brI.userData.head.rotation.y = lt > 1.1 ? -.3 : 0; vida(veI, lt, { hablando: lt < 1, expr: lt < 1 ? "neutral" : "triste" }); vida(brI, lt, { expr: "smile", fase: 1 }); toma([lerp(-.12, .1, k), 1.42 + Math.sin(lt * 14) * .004, lerp(2.15, 1.9, k)], [0, 1.24, -.3], 52); return inte; };

  // ================= 7. SALA DE LA CASA =================
  const sala = esc(cieloTarde); { suelo(sala, 9, 9, M.piso, 0, 0, 0, 1.6); bloque(sala, 2.4, 3.4, .2, M.muroMad, -3.3, 1.7, -3, 1.4); bloque(sala, 2.4, 3.4, .2, M.muroMad, 3.3, 1.7, -3, 1.4); bloque(sala, 9, .5, .2, M.muroMad, 0, 3.2, -3, 1.4); bloque(sala, .2, 3.6, 9, M.piedra, -3.1, 1.8, 0, 1.5); bloque(sala, .2, 3.6, 9, M.muroMad, 3.1, 1.8, 0, 1.4); for (const x of [-2.1, -.7, .7, 2.1]) bloque(sala, .1, 3, .12, M.tronco, x, 1.5, -2.95, 1); bloque(sala, 4.3, .1, .14, M.tronco, 0, .3, -2.95, 1); suelo(sala, 40, 20, M.hierba, 0, -.3, -13, 3); for (let i = 0; i < 26; i++) arbol(sala, i, R(i, 22) - 11, -6 - R(i + 60, 9), 4 + R(i + 9, 3)).position.y = -.3;
    const al = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), T(alfombra("#a84a3a", "#e8c070", "#3f6a70"))); al.rotation.x = -Math.PI / 2; al.position.set(0, .012, .2); sala.add(al); bloque(sala, 1.9, .42, .8, M.sofa, -1.9, .24, -1.6, .6); bloque(sala, 1.9, .55, .2, M.sofa, -1.9, .68, -1.98, .6); box(sala, .06, 1.5, .06, M.negro, 2.3, .75, -2.2); const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.14, .28, .32, 8), glow(0xffdc98)); lamp.position.set(2.3, 1.6, -2.2); sala.add(lamp); afiche(sala, 2.98, 1.8, -.8, -Math.PI / 2, 1, "LAGO"); }
  const veS = gente(sala, "vera", 0, .3, 0), brS = gente(sala, "bruno", -.86, -1.0, .3), telS = new THREE.Group(); veS.userData.manoR.add(telS); box(telS, .1, .2, .02, mat(0x33363e), 0, -.12, .06); const taza = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .09, 8), mat(0xe8e0cc)); brS.userData.manoR.add(taza); taza.position.set(0, -.08, .08);
  const sSala = (lt, dur) => { LUZ.casa(); const k = lt / dur; cero(veS); cero(brS); const g = Math.sin(lt * 1.8) * .3; veS.userData.armR.rotation.set(-2.2, 0, .62 + g * .25); veS.userData.codoR.rotation.x = -.35; veS.userData.head.rotation.set(-.22, -.22 + g * .3, 0); brS.userData.armR.rotation.x = -.7; brS.userData.codoR.rotation.x = -1.2; vida(veS, lt, { expr: lt > .7 ? "shock" : "neutral" }); vida(brS, lt, { expr: "smile", fase: 1 }); toma(V([.2, 1.4, 3.9], [-.05, 1.45, 3.3], k), [-.1, 1.2, 0], 50); return sala; };

  // ================= 8. TELE: la comedia romántica que tarda en decir su nombre =================
  const cuarto = esc(0x5a4850); { suelo(cuarto, 10, 10, M.piso, 0, 0, 0, 1.4); bloque(cuarto, 10, 4, .2, T(papelMural("#a88a90", "#98787f", "#e0b080")), 0, 2, -1.1, 1.2); bloque(cuarto, 2.3, .62, .7, T(madera("#8a5a38", 3)), 0, .31, -.4, 1); for (const x of [-.55, .55]) box(cuarto, .03, .4, .02, M.cromo, x, .34, -.03); const pl = new THREE.Mesh(new THREE.CylinderGeometry(.1, .08, .18, 8), M.cortina); pl.position.set(.82, .71, -.35); cuarto.add(pl); cruz(cuarto, T(follaje("#3f7a48", "#7fb060"), { side: THREE.DoubleSide }), .5, .55, .82, .76, -.35); bloque(cuarto, .3, .09, .22, M.negro, -.78, .67, -.35, 1); afiche(cuarto, .95, 2.15, -.97, 0, 0, "LUNA"); }
  let modoT = "amor"; const corazon = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.9, y - r * .2, x - r * .9, y - r * 1.4, x, y - r * .45); g.bezierCurveTo(x + r * .9, y - r * 1.4, x + r * 1.9, y - r * .2, x, y + r); g.fill(); };
  const tv = tele(cuarto, 0, .62, -.35, 0, (g, w, h, t) => {
    if (modoT === "ruido") { for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = R(x * 3 + y * 71 + Math.floor(t * 15) * 13, 200) | 0; g.fillStyle = `rgb(${v},${v},${v + 20})`; g.fillRect(x, y, 2, 2); } return; }
    g.fillStyle = modoT === "amor" ? "#f0a0a0" : "#e8b08a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fbe0c0"; g.beginPath(); g.arc(32, 26, 17, 0, 7); g.fill(); g.fillStyle = "#6a8a70"; g.fillRect(0, 38, w, 10);
    const d = modoT === "amor" ? 3 : 2; for (const [x, c, p] of [[32 - 5 - d, "#3f7a6c", "#2c2430"], [32 + 5 + d, "#7a2c34", "#b98a4e"]]) { g.fillStyle = c; g.fillRect(x - 4, 26, 8, 15); g.fillStyle = "#e0ac88"; g.fillRect(x - 3, 19, 6, 7); g.fillStyle = p; g.fillRect(x - 4, 16, 8, 4); } g.fillStyle = "#d83a50"; for (let i = 0; i < 4; i++) corazon(g, 10 + i * 15, 34 - ((t * 14 + i * 11) % 34), 3); });
  tv.scale.setScalar(1.75);
  const sTv = (lt, dur, modo, t) => { modoT = modo; setWorld({ amb: 0x968690, sunDir: [-.4, -.8, -.7], sunCol: 0xd0b098, ptPos: [0, 1.2, 1.2], ptCol: modo === "ruido" ? 0x607088 : 0x885050, ptFall: .3, fogNear: 8, fogFar: 30, fogCol: 0x5a4850 }); tv.userData.tick(t); const k = lt / dur, z = modo === "amor" ? lerp(3.4, 2.8, k) : modo === "reloj" ? lerp(2.9, 2.4, k) : lerp(2.4, 1.5, easeInOut(k)); toma([lerp(-.2, 0, k), 1.3, z], [0, modo === "ruido" ? 1.14 : 1.08, -.3], 48); return cuarto; };

  // ================= 9. PASILLO =================
  const pas = esc(0x4a3c44); { suelo(pas, 2.6, 14, M.piso, 0, 0, -3, 1.4); const al = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 8), T(alfombra("#a84a3a", "#e8c070", "#3f6a70"))); al.rotation.x = -Math.PI / 2; al.position.set(0, .012, -3); pas.add(al); for (const q of [-1, 1]) { bloque(pas, .2, 3, 14, M.muroMad, q * 1.35, 1.5, -3, 1.4); bloque(pas, .06, .16, 14, M.tronco, q * 1.23, .08, -3, 1); for (const z of [-1.4, -4]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.09, .15, .22, 7), glow(0xffd890)); l.position.set(q * 1.12, 1.95, z); pas.add(l); } } bloque(pas, 2.8, .1, 14, M.piso, 0, 2.95, -3, 1.4); bloque(pas, 2.8, 3, .2, M.piedra, 0, 1.5, -7, 1.4); bloque(pas, 1.24, 2.3, .08, M.tronco, 0, 1.15, -6.88, 1); bloque(pas, 1.02, 2.12, .1, T(madera("#4f8a80", 3, true)), 0, 1.08, -6.84, 1); const per = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mat(0xe8c050, { emis: 0x504010 })); per.position.set(.38, 1.05, -6.74); pas.add(per); pas.userData.raya = box(pas, 1.0, .035, .02, glow(0xffe0a0), 0, .03, -6.77); afiche(pas, -1.23, 1.6, -2.7, Math.PI / 2, 1, "LAGO"); afiche(pas, 1.23, 1.6, -2.7, -Math.PI / 2, 0, "LUNA"); }
  const veP = gente(pas, "vera", -.42, -3.2, Math.PI - .08);
  const sPas = (lt, dur) => { setWorld({ amb: 0xa09aa8, sunDir: [-.2, -.7, -.8], sunCol: 0xb89a80, ptPos: [0, 1.9, -5], ptCol: 0xb07a48, ptFall: .1, fogNear: 7, fogFar: 22, fogCol: 0x4a3c44 }); const k = lt / dur; cero(veP); veP.position.z = lerp(-2.7, -4.0, k); caminar(veP, lt, 4.2, .28); pas.userData.raya.visible = !(lt > 1.3 && lt < 1.5); vida(veP, lt); toma([lerp(.6, .5, k), lerp(1.75, 1.6, k), lerp(1.0, -.9, k)], [.02, 1.2, -6.5], 50); return pas; };

  // ---------- montaje ----------
  const SH = [
    [0, 3.65, (l, d, t) => sCalle(l / d, t)],
    [3.65, 6.55, (l, d) => sTel("citas", l, d)], [6.55, 8.15, (l, d) => sBar(l, d, false)],
    [8.15, 11.08, (l, d) => sLav(l, d, false)], [11.08, 13.82, (l, d) => sLav(l, d, true)],
    [13.82, 16.0, (l, d) => sTel("buscar", l, d)],
    [16.0, 17.9, (l, d) => sBar(l, d, true, false)], [17.9, 20.05, (l, d) => sBar(l + 1.3, d + 1.3, true, true)],
    [20.05, 24.15, (l, d) => sBos(l, d, "wow")], [24.15, 26.42, (l, d) => sBos(l, d, "camino")], [26.42, 28.55, (l, d) => sBos(l, d, "lado")],
    [28.55, 31.33, (l, d) => sInt(l, d)], [31.33, 34.15, (l, d) => sTel("chat", l, d)],
    [34.15, 35.95, (l, d) => sSala(l, d)], [35.95, 37.45, (l, d) => sTel("senal", l, d)],
    [37.45, 40.0, (l, d, t) => sTv(l, d, "amor", t)], [40.0, 43.18, (l, d, t) => sTv(l, d, "reloj", t)], [43.18, 45.1, (l, d, t) => sTv(l, d, "ruido", t)],
    [45.1, 47.6, (l, d) => sPas(l, d)],
    [47.6, DUR + 1, (l, d, t) => sCalle(clamp(1 - l / (DUR - 47.6)), Math.abs(t - DUR))],
  ];
  const TITLES = [
    { t0: -1, t1: 3.1, lines: HOOKS[hook] || HOOKS.H1, size: 132 },
    { t0: 15.06, t1: 15.98, lines: ["NO EXISTE"], accent: true, size: 120 },
    { t0: 16.3, t1: 20.0, lines: [], sello: `FRESH (2022) · ${PLATAFORMA}` },
    { t0: 28.73, t1: 31.28, lines: ["ALERTA 1"], size: 96 }, { t0: 31.48, t1: 34.1, lines: ["ALERTA 2"], size: 96 }, { t0: 34.3, t1: 37.4, lines: ["ALERTA 3"], size: 96 },
    { t0: 41.5, t1: 43.12, lines: ["+30 MINUTOS"], accent: true, size: 116 },
    { t0: PL, t1: DUR + 1, lines: [], sello: "Videoclub64" },
  ];
  const ZOOM = [1.05, 10.5, 15.1, 20.7, 30.4, 33.5, 36.85, 42.35, 46.6, 48.65];
  const zoomAt = t => { let z = 1; for (const x of ZOOM) { const d = t - x; if (d >= 0 && d < .75) z = Math.max(z, 1 + .1 * (d < .12 ? easeOut(d / .12) : 1 - easeInOut((d - .12) / .63))); } return z; };
  const SFX = [
    [0, "impact"], [0, "wind"], [.35, "door"], [1.05, "pop"], [3.6, "whoosh"], ...[4.0, 4.7, 5.4, 6.1].map(x => [x, "page"]), [6.5, "whoosh"], [6.55, "party"],
    [8.1, "whoosh"], [8.15, "hum"], [8.3, "steps"], [10.5, "chime"], [11.05, "pop"], [12.04, "pop"], [12.94, "chime"], [13.9, "riser"], [13.95, "type"], [15.06, "impact"], [15.3, "heart"],
    [15.95, "whoosh"], [16.0, "pad"], [16.3, "pop"], [19.4, "riser"], [20.05, "impact"], [20.05, "wind"], [20.1, "pad"], [24.1, "whoosh"], [24.2, "wind"], [26.4, "whoosh"], [26.5, "pad"],
    [28.5, "whoosh"], [28.73, "impact"], [31.28, "whoosh"], [31.48, "impact"], [32.0, "pop"], [32.5, "pop"], [33.0, "pop"], [33.35, "pop"], [34.1, "whoosh"], [34.3, "impact"], [34.3, "crickets"], [36.55, "beep"], [36.9, "heart"],
    [37.4, "whoosh"], [37.45, "cajita"], [41.5, "tick"], [41.9, "tick"], [42.3, "tick"], [42.7, "tick"], [42.2, "riser"], [43.18, "impact"], [43.2, "hiss"], [43.3, "drone"], [44.1, "heart"],
    [45.1, "creak"], [45.4, "steps"], [46.5, "heart"], [47.1, "heart"], [47.55, "whoosh"], [47.6, "wind"], [48.65, "pop"], [PL, "tick"],
  ];
  return {
    dur: DUR, voice: VOICE, watermark: "Videoclub64", subStyle: { y: 1130, size: 92, maxWords: 3 }, titles: TITLES,
    subs: VOZ.map(([a, b, s], i) => [a - .05, Math.min(b + .15, i < VOZ.length - 1 ? VOZ[i + 1][0] - .02 : b + .1), s]),
    sfx: SFX,
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t - s[0], s[1] - s[0], t);
      return { scene, camera: cam, dark: t >= 44.83 && t < 45.1 ? 1 : 0, flash: Math.max(0, 1 - Math.abs(t - 15.06) * 7) * .3, zoom: zoomAt(t) };
    },
  };
}
