// Videoclub64 · "No te quites la máscara" — Ojos bien cerrados (1999) · 48,3 s · look N64/PS1, caricatura de Up
// Voz: David (Eleven v3), pausas recortadas con audio/editar.py. VOZ = tiempos MEDIDOS (silencedetect + Whisper); tomas, titulares, zooms y efectos se calculan desde ahí.
import { mat, setWorld, tex, box, prog, easeInOut, easeOut, lerp, clamp, vida, caminar, loft, sombra } from "/estilo3d/n64.js";
import { madera, piedra, hormigon, ladrillo, papelMural, tela, alfombra, fachada, follaje, pasto, cielo, bloque, suelo, cruz } from "/estilo3d/texturas.js";
import { crear, mascara } from "./elenco.js";

const VOICE = "videos/2026-12-29-ojos-bien-cerrados-teaser/audio/voz.wav";
const VOZ = [
  [0.06, 1.53, "No te quites la *máscara*."],                 // 0
  [1.87, 3.43, "Aquí nadie sabe quién *eres*."],              // 1
  [3.6, 5.4, "Bill es *médico* en Nueva York."],            // 2
  [5.57, 7.35, "Esta noche entra a una *mansión*"],           // 3
  [7.52, 9.55, "con una contraseña que *no* *es* *suya*."],      // 4
  [9.89, 11.97, "Pero alguien ya lo *reconoció*."],          // 5 GIRO
  [12.31, 13.75, "Todo empezó horas *antes*."],               // 6
  [13.92, 15.75, "Su esposa le confiesa un *secreto*…"],      // 7
  [15.92, 17.72, "y él se pierde en la *noche*."],            // 8
  [17.89, 19.97, "Esto es *Videoclub64*:"],                   // 9 CTA
  [20.14, 21.24, "joyitas del cine."],                        // 10
  [21.41, 21.83, "*Sígueme*."],                               // 11
  [22.0, 24.8, "Un amigo pianista le cuenta de una fiesta *secreta*."], // 12
  [24.97, 27.02, "Ahí toca con los ojos *vendados*."],        // 13
  [27.19, 28.2, "Para entrar necesitas"],                    // 14
  [28.25, 31.01, "una capa, una máscara y una *contraseña*."],// 15
  [31.18, 33.64, "En plena noche, Bill consigue el *disfraz*."], // 16
  [33.81, 35.87, "Y adentro, una mujer se le *acerca*."],     // 17
  [36.04, 38.24, "Le dice que se *vaya*. Que corre peligro."],// 18
  [38.58, 40.03, "Y él… se *queda*."],                        // 19
  [40.2, 42.8, "*Ojos* *bien* *cerrados* fue lo último de Kubrick."], // 20
  [42.97, 44.78, "Murió *días* *después* de mostrarla."],       // 21
  [45.12, 46.08, "¿Tú te habrías *ido*?"],                    // 22
  [46.42, 47.54, "Porque si te *quedas*…"],                   // 23 → loop
];
// frases con una pausa adentro: los subtítulos se cortan donde la voz respira
const PARTES = { 5: [[9.89, 10.68, "Pero alguien…"], [11.02, 11.97, "ya lo *reconoció*."]], 15: [[28.25, 29.1, "una *capa*,"], [29.15, 29.82, "una *máscara*"], [29.85, 31.01, "y una *contraseña*."]], 16: [[31.18, 32.08, "En plena noche,"], [32.24, 33.64, "Bill consigue el *disfraz*."]], 17: [[33.81, 34.44, "Y adentro,"], [34.61, 35.87, "una mujer se le *acerca*."]], 18: [[36.04, 37.1, "Le dice que se *vaya*."], [37.27, 38.24, "Que corre *peligro*."]], 19: [[38.58, 39.12, "Y él…"], [39.45, 40.03, "se *queda*."]] };
const V = i => VOZ[i][0] - .1, PL = VOZ[23][1] + .08, DUR = PL + .65;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 360 / 640, .05, 400);
  const R = (i, m = 1) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const T = (map, o = {}) => mat(0xffffff, { map, ...o }), glow = c => mat(0x000000, { emis: c }), DS = THREE.DoubleSide;
  const luz = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: false, side: DS });
  const nc = t => { t.colorSpace = THREE.NoColorSpace; return t; };
  const plane = (p, w, h, m, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; p.add(q); return q; };
  const cil = (p, r1, r2, h, m, x, y, z, n = 10) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); c.position.set(x, y, z); p.add(c); return c; };
  const bola = (p, r, m, x, y, z, a = 7, b = 5) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, a, b), m); c.position.set(x, y, z); p.add(c); return c; };
  const sala = (p, w, h, d, m, x, y, z, tam = 2) => { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < u.count; i++) { const [a, b] = S[Math.floor(i / 4)]; u.setXY(i, u.getX(i) * a / tam, u.getY(i) * b / tam); } g.scale(-1, -1, -1); const q = new THREE.Mesh(g, m); q.position.set(x, y + h / 2, z); p.add(q); return q; };
  const letrero = (txt, { bg = "#141420", fg = "#ffd890", w = 128, h = 32, size = 20 } = {}) => tex(w, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = fg; g.font = `bold ${size}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 1); }, h);
  const pose = p => { const d = p.userData; for (const l of ["L", "R"]) { d["arm" + l].rotation.x = 0; d["codo" + l].rotation.x = -.18; d["pierna" + l].rotation.x = d["rodilla" + l].rotation.x = 0; } d.armL.rotation.z = -.15; d.armR.rotation.z = .15; d.armL.rotation.y = d.armR.rotation.y = 0; d.head.rotation.set(0, 0, 0); };
  const pon = (p, x, z, mx, mz, y = 0) => { p.visible = true; p.position.set(x, y, z); p.rotation.y = Math.atan2(mx - x, mz - z); pose(p); return p; };
  const mira = (x, y, z, a, b, c) => { cam.position.set(x, y, z); cam.lookAt(a, b, c); };
  const LUCES = [0xff5a48, 0xffc848, 0x58c868, 0x58a0f0, 0xff9a40].map(c => glow(c));
  // guirnalda de ampolletas entre dos puntos, con comba
  const guirnalda = (p, a, b, n = 14, comba = .5, r = .07, calida = false) => { for (let i = 0; i <= n; i++) { const u = i / n; bola(p, r, calida ? LUCES[1] : LUCES[i % 5], lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * comba, lerp(a[2], b[2], u), 5, 4); } };
  const pinoM = T(follaje("#2c6a40", "#4c9258")), MAD = T(madera("#7a4a2c", 4)), MADV = T(madera("#6a4028", 6, true)), ORO = mat(0xd8a848), HUESO = T(madera("#e0d4bc", 2));
  // árbol de Navidad: conos dentados con luces y estrella
  const arbol = (p, x, z, k = 1) => { const g = new THREE.Group(), m = nc(tex(64, q => { q.fillStyle = "#2f6e42"; q.fillRect(0, 0, 64, 64); for (let i = 0; i < 260; i++) { q.strokeStyle = ["#1f5232", "#3f8450", "#5a9e5e"][i % 3]; q.lineWidth = 1.6; const a = R(i, 64), b = R(i + 400, 64); q.beginPath(); q.moveTo(a, b); q.lineTo(a + R(i + 9, 6) - 3, b + 6); q.stroke(); } })), M = T(m, { repeat: 2, emis: 0x0c140c });
    cil(g, .09, .11, .4, MAD, 0, .2, 0, 6); cil(g, .26, .2, .24, T(tela("#a83a34")), 0, .12, 0, 9);
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.92 - i * .165, .72, 11, 1), M); c.position.y = .66 + i * .38; c.rotation.y = i * .5; g.add(c); }
    for (let i = 0; i < 62; i++) { const u = i / 62, r = (1 - u) * .86 + .06, a = i * 2.4; bola(g, .034, i % 3 ? LUCES[1] : LUCES[i % 5], Math.cos(a) * r, .42 + u * 2.0, Math.sin(a) * r, 5, 4); if (i % 5 === 0) bola(g, .055, mat([0xd8483c, 0xe0b048, 0x5a86c8][i % 3], { emis: 0x1c1410 }), Math.cos(a + .6) * r * 1.02, .36 + u * 2.0, Math.sin(a + .6) * r * 1.02); }
    for (const q of [0, 1]) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.13, 0), glow(0xffe08a)); s.position.y = 2.66; s.rotation.z = q * .78; g.add(s); }
    g.position.set(x, 0, z); g.scale.setScalar(k); p.add(g); return g; };
  const regalo = (p, x, z, w, c, l) => { bloque(p, w, w * .7, w, T(tela(c)), x, w * .35, z, .5, x); box(p, w * 1.02, w * .72, w * .14, mat(l), x, w * .35, z, x); };

  // ================= SALÓN DE LA MANSIÓN =================
  const salS = new THREE.Scene(); salS.background = new THREE.Color(0x2c2238);
  const marmol = nc(tex(128, g => { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = (x + y) % 2 ? "#7a3038" : "#d8ccb8"; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = (x + y) % 2 ? "rgba(230,170,140,.35)" : "rgba(120,96,90,.4)"; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x * 64 + R(i + x * 9, 64), y * 64); g.quadraticCurveTo(x * 64 + R(i + 20, 64), y * 64 + 32, x * 64 + R(i + 40 + y, 64), y * 64 + 64); g.stroke(); } g.strokeStyle = "rgba(40,20,20,.6)"; g.strokeRect(x * 64, y * 64, 64, 64); } }));
  const MURO = T(piedra("#c0a888", 4)), COL = T(piedra("#d8c4a0", 6)), CORT = T(nc(tex(64, g => { for (let x = 0; x < 64; x++) { const k = .55 + .45 * Math.abs(Math.sin(x / 64 * Math.PI * 4)); g.fillStyle = `rgb(${176 * k | 0},${36 * k | 0},${44 * k | 0})`; g.fillRect(x, 0, 1, 64); } })));
  suelo(salS, 24, 24, T(marmol), 0, 0, 0, 2.4); sala(salS, 20, 9, 20, T(piedra("#c8ac88", 4), { emis: 0x54403a }), 0, -.02, 0, 2.6); bloque(salS, 20, 1, .1, MADV, 0, .5, -9.9, 1.4);
  { const alf = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28), T(alfombra("#a02a30", "#e0b058", "#5a2030"))); alf.rotation.x = -Math.PI / 2; alf.position.y = .02; salS.add(alf); suelo(salS, 2.2, 12, T(tela("#a82c34", "#c88a48")), 0, .015, 8, 1.2); }
  const arco = (x, z, ry) => { const g = new THREE.Group(); salS.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const fr = nc(tex(64, q => { const d = q.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "#28427e"); d.addColorStop(1, "#6a86c4"); q.fillStyle = "#c8ac80"; q.fillRect(0, 0, 64, 128); q.fillStyle = d; q.beginPath(); q.moveTo(8, 128); q.lineTo(8, 34); q.arc(32, 34, 24, Math.PI, 0); q.lineTo(56, 128); q.fill(); q.strokeStyle = "#e0c898"; q.lineWidth = 2.5; q.beginPath(); q.moveTo(32, 10); q.lineTo(32, 128); q.moveTo(8, 34); q.lineTo(56, 34); q.moveTo(8, 66); q.lineTo(56, 66); q.moveTo(8, 98); q.lineTo(56, 98); q.stroke(); }, 128)); plane(g, 2, 4, T(fr, { emis: 0x343a50 }), 0, 2.7, 0); for (const q of [-1, 1]) bloque(g, .55, 4.4, .14, CORT, q * 1.15, 2.7, .1, 1); bloque(g, 3, .3, .3, ORO, 0, 4.95, .1, 1); };
  for (const x of [-6.4, 0, 6.4]) arco(x, -9.85, 0); for (const z of [-5, 1.5]) { arco(-9.85, z, Math.PI / 2); arco(9.85, z, -Math.PI / 2); }
  // columnas con base y capitel, por fuera del círculo de capas para que no tapen a nadie
  const FUEGO = glow(0xffd070), candel = (p, x, y, z, k = 1) => { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.scale.setScalar(k); cil(g, .03, .05, 1.5, ORO, 0, .75, 0, 6); cil(g, .1, .24, .1, ORO, 0, .05, 0, 8); for (const [a, h] of [[-.28, 1.5], [0, 1.66], [.28, 1.5]]) { bloque(g, .05, .22, .05, HUESO, a, h + .08, 0, .5); const f = new THREE.Mesh(new THREE.ConeGeometry(.045, .16, 5), FUEGO); f.position.set(a, h + .27, 0); g.add(f); } box(g, .6, .04, .04, ORO, 0, 1.48, 0); return g; };
  for (const [x, z] of [[-7.4, -7.6], [-3.4, -7.9], [3.4, -7.9], [7.4, -7.6], [-7.8, -1.8], [7.8, -1.8], [-7.8, 4.4], [7.8, 4.4]]) { cil(salS, .4, .46, 6.4, COL, x, 3.2, z, 12); bloque(salS, 1.2, .4, 1.2, COL, x, .2, z, 1); bloque(salS, 1.2, .4, 1.2, ORO, x, 6.2, z, 1); bloque(salS, 1.5, .5, 1.5, MURO, x, 6.65, z, 1.4); }
  for (const x of [-4.9, -1.7, 1.7, 4.9]) candel(salS, x, 0, -7.2, 1.25);
  // galería alta al fondo
  bloque(salS, 20, .4, 2, MURO, 0, 5.5, -8.9, 2); bloque(salS, 20, .1, .12, ORO, 0, 6.6, -7.95, 1); for (let i = 0; i < 40; i++) box(salS, .07, .9, .07, ORO, -9.8 + i * .5, 6.15, -7.95);
  const lamp = new THREE.Group(); salS.add(lamp); lamp.position.set(0, 7.2, 0); cil(lamp, .04, .04, 2, ORO, 0, 1, 0, 5); for (const [r, n, y] of [[1.5, 14, 0], [.8, 8, .5]]) { const a = new THREE.Mesh(new THREE.TorusGeometry(r, .05, 5, 18), ORO); a.rotation.x = Math.PI / 2; a.position.y = y; lamp.add(a); for (let i = 0; i < n; i++) { const b = i / n * 6.283; bola(lamp, .09, FUEGO, Math.cos(b) * r, y + .15, Math.sin(b) * r, 5, 4); } }
  const TIPOS = ["capa:oro^", "capa:blanca~", "capa:mitad*", "capa:plata", "capa:roja", "capa:azul*", "capa:oro", "capa:blanca", "capa:plata^", "capa:roja*", "capa:azul", "capa:mitad", "capa:oro*"];
  const corro = TIPOS.map((k, i) => { const p = crear(k); salS.add(p); p.userData.fase = i * .37; return p; });
  const alto = ["capa:oro", "capa:blanca~", "capa:plata", "capa:roja", "capa:azul*"].map((k, i) => { const p = crear(k); salS.add(p); p.position.set(-5 + i * 2.5, 5.7, -8.5); return p; });
  const maestro = crear("maestro"), billM = crear("billM"), dama = crear("dama"), nickV = crear("nickV"); salS.add(maestro, billM, dama, nickV);
  const baston = new THREE.Group(); salS.add(baston); cil(baston, .03, .035, 2.2, ORO, 0, 1.1, 0, 6); bola(baston, .1, ORO, 0, 2.24, 0);
  const teclado = new THREE.Group(); salS.add(teclado); { const tc = nc(tex(128, g => { g.fillStyle = "#efe8d8"; g.fillRect(0, 0, 128, 16); g.fillStyle = "#302a30"; for (let i = 0; i < 16; i++) { g.fillRect(i * 8, 0, 1, 16); if (![2, 6, 9, 13].includes(i)) g.fillRect(i * 8 + 5.5, 0, 4, 10); } }, 16)), N = T(madera("#5a3a34", 3)); bloque(teclado, 2.0, .2, .5, N, 0, .74, .36, 1); bloque(teclado, 2.0, .16, .14, N, 0, .92, .55, 1); for (const q of [-1, 1]) bloque(teclado, .1, .66, .4, N, q * .85, .33, .36, 1); const k = plane(teclado, 1.8, .24, T(tc), 0, .86, .3); k.rotation.x = -Math.PI / 2; k.rotation.z = Math.PI; for (const q of [-1, 1]) bloque(teclado, .12, .3, .4, N, q * .95, .9, .28, .6); }
  const luzSalon = () => setWorld({ amb: 0x9a8492, sunDir: [-.35, -.6, -.9], sunCol: 0xd8b48c, ptPos: [0, 5, 1], ptCol: 0xb08050, ptFall: .03, fogNear: 14, fogFar: 42, fogCol: 0x3a2a40 });
  const sombras = [billM, dama, maestro].map(p => [p, sombra(salS, .6)]);
  // reparte el corro en círculo; frente = punto que miran
  const circulo = (r, fx, fz, giro = 1, hueco = .5) => { corro.forEach((p, i) => { const a = Math.PI / 2 + hueco + (i / (corro.length - 1)) * (Math.PI * 2 - hueco * 2), x = Math.cos(a) * r, z = Math.sin(a) * r; p.visible = true; p.position.set(x, 0, z); const c = Math.atan2(-x, -z); let d = Math.atan2(fx - x, fz - z) - c; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y = c + d * .55 * giro; p.userData.head.rotation.set(0, d * .45 * giro, 0); }); };
  const salon = () => { luzSalon(); maestro.visible = dama.visible = nickV.visible = teclado.visible = baston.visible = billM.visible = false; alto.forEach(p => p.visible = true); };
  const cierraSalon = t => { corro.forEach((p, i) => { if (p.visible) { const h = p.userData.head.rotation, y = h.y; vida(p, t, { fase: i * .7 }); h.y = y; } }); sombras.forEach(([p, s]) => { s.visible = p.visible; s.position.x = p.position.x; s.position.z = p.position.z; }); return salS; };
  // el gancho: Bill enmascarado, la mano sube al borde de la máscara (k = 0..1)
  const gancho = (t, lt, k) => { salon(); circulo(2.9, 0, 3.4, .8, .75); pon(billM, 0, 3.3, 0, 9); const d = billM.userData; d.head.rotation.set(-.02, Math.sin(lt * 1.3) * .07, 0);
    d.armR.rotation.set(lerp(-.5, -1.18, k), 0, lerp(.1, -.24, k)); d.codoR.rotation.x = lerp(-1.2, -1.98, k); d.codoR.rotation.z = 0; vida(billM, t + .6, { expr: "neutral" });
    const e = easeInOut(clamp(lt / 2.2)); mira(lerp(.34, .14, e), lerp(1.72, 1.68, e), lerp(5.85, 5.45, e), 0, lerp(1.5, 1.53, e), 3.3); return cierraSalon(t); };

  // ================= CALLE DE NUEVA YORK =================
  const calS = new THREE.Scene(); calS.background = cielo({ arriba: "#141c48", medio: "#33407e", abajo: "#6a5a92", nube: "#5a64a0", sombra: "#2a3268", cantidad: .4, estrellas: .6 });
  suelo(calS, 7, 80, T(hormigon("#565a76")), 0, 0, -20, 3.5); for (const q of [-1, 1]) { suelo(calS, 3, 80, T(piedra("#8a8498", 4)), q * 5, .13, -20, 2.4); bloque(calS, .16, .16, 80, T(hormigon("#a8a4b0")), q * 3.52, .07, -20, 1); } for (let i = 0; i < 14; i++) { const l = suelo(calS, .14, 1.6, mat(0xd8d0b0), 0, .012, 12 - i * 4, 1); l.receiveShadow = false; }
  const FCH = [["#9a5648", .4, 5, 5], ["#8a6a5a", .34, 6, 6], ["#6a6e8a", .42, 5, 6], ["#a07050", .36, 6, 5]].map(([c, l, a, b]) => T(fachada(c, l, a, b), { emis: 0x24222c })), LAD = [T(ladrillo("#a05646")), T(ladrillo("#8a5a50")), T(ladrillo("#6e5a6a"))];
  const vitrina = k => nc(tex(128, g => { const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, ["#ffe0a0", "#ffcf90", "#cfe0ff", "#ffd8b0"][k % 4]); d.addColorStop(1, ["#d08a48", "#c06a50", "#7a90c8", "#c88a58"][k % 4]); g.fillStyle = d; g.fillRect(0, 0, 128, 64); g.fillStyle = "rgba(70,34,30,.75)"; if (k % 4 === 0) for (let i = 0; i < 4; i++) { g.fillRect(12 + i * 30, 30, 10, 34); g.beginPath(); g.arc(17 + i * 30, 23, 6, 0, 7); g.fill(); } else if (k % 4 === 1) for (let i = 0; i < 9; i++) g.fillRect(6 + i * 13, 64 - 12 - R(i + k, 26), 8, 40); else if (k % 4 === 2) { for (let y = 20; y < 64; y += 15) { g.fillRect(4, y + 10, 120, 3); for (let i = 0; i < 11; i++) g.fillRect(8 + i * 11, y + 2, 6, 8); } } else { for (let i = 0; i < 3; i++) { g.fillRect(16 + i * 40, 44, 22, 3); g.fillRect(25 + i * 40, 46, 3, 18); } } g.strokeStyle = "#3a2420"; g.lineWidth = 4; g.strokeRect(1, 1, 126, 62); g.fillStyle = "#3a2420"; g.fillRect(62, 0, 4, 64); }, 64));
  const VT = [0, 1, 2, 3].map(k => T(vitrina(k), { emis: 0x9a9088 })), CART = ["CAFÉ", "LIBROS", "DISFRACES", "JAZZ", "DINER", "FLORES", "HOTEL", "BAR"].map((s, i) => T(letrero(s, { bg: ["#7a2430", "#24406a", "#5a2a5a", "#141420"][i % 4], fg: ["#ffe0a0", "#fff0d0", "#ffd060", "#ff9a88"][i % 4], size: s.length > 7 ? 18 : 22 }), { emis: 0xb0b0b0 }));
  for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const z = 9 - i * 6, h = 9 + R(i + q * 5, 7), k = i * 2 + (q > 0 ? 1 : 0), ry = -q * Math.PI / 2; bloque(calS, 4, h, 5.96, FCH[(k + i) % 4], q * 8.5, h / 2 + 3.4, z, 6); bloque(calS, 4, 3.5, 5.96, LAD[k % 3], q * 8.5, 1.75, z, 2); bloque(calS, 4.4, .3, 6, HUESO, q * 8.5, 3.55, z, 1.5); bloque(calS, 4.4, .4, 6, T(hormigon("#8a8090")), q * 8.5, h + 3.5, z, 2);
    plane(calS, 3.6, 1.8, VT[(k * 3 + i) % 4], q * 6.47, 1.5, z + .8, ry); bloque(calS, .1, 2.4, 1.1, MADV, q * 6.48, 1.3, z - 2, 1); plane(calS, .7, 1.1, VT[1], q * 6.41, 1.75, z - 2, ry); plane(calS, 3.4, .7, CART[(k + 3) % 8], q * 6.44, 2.95, z + .8, ry);
    const to = bloque(calS, 1.0, .06, 3.9, T(tela(["#9a3038", "#2e5a4a", "#30508a"][k % 3], "#e8dcc0")), q * 6.0, 2.42, z + .8, 1); to.rotation.z = q * .42; guirnalda(calS, [q * 6.35, 3.5, z - 2.9], [q * 6.35, 3.5, z + 2.9], 12, .22, .055); }
  for (let i = 0; i < 6; i++) guirnalda(calS, [-6.4, 5.4, 4 - i * 6], [6.4, 5.4, 4 - i * 6], 18, 1.0, .085, i % 2 === 0);
  const FARO = mat(0x3a4860); for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const x = q * 3.95, z = 7 - i * 7 - (q > 0 ? 3 : 0); cil(calS, .05, .08, 3.6, FARO, x, 1.9, z, 6); bola(calS, .22, glow(0xffe2a8), x, 3.8, z); cil(calS, .1, .2, .3, FARO, x, .25, z, 7); const co = new THREE.Mesh(new THREE.TorusGeometry(.24, .07, 5, 10), pinoM); co.position.set(x, 2.8, z + .1); calS.add(co); bola(calS, .06, LUCES[0], x, 2.58, z + .16); }
  for (const [x, z] of [[4.9, 3.6], [-4.9, -4.5], [4.9, -14]]) arbol(calS, x, z, .95).position.y = .13;
  const HALO = tex(32, g => { const d = g.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, "rgba(255,255,255,.9)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 32, 32); });
  for (let i = 0; i < 16; i++) { const l = plane(calS, 1.4 + R(i, .8), 4.4, new THREE.MeshBasicMaterial({ map: HALO, color: [0xffc070, 0xff7a68, 0x88a8ff][i % 3], transparent: true, opacity: .3, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), R(i + 30, 6) - 3, .02 + i * .0006, 6 - i * 2.4); l.rotation.x = -Math.PI / 2; }
  // fondo de rascacielos
  for (let i = 0; i < 7; i++) bloque(calS, 5.2, 24 + R(i, 18), 4, T(fachada(["#6a6a9a", "#7a6a8a", "#5e6e9e"][i % 3], .5, 7, 9), { emis: 0x50507a }), -14 + i * 4.7, 11, -46 - (i % 2) * 5, 9);
  const taxi = (p) => { const g = new THREE.Group(); p.add(g); const am = nc(tex(64, q => { q.fillStyle = "#f0b428"; q.fillRect(0, 0, 64, 64); const d = q.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, "rgba(255,255,220,.3)"); d.addColorStop(1, "rgba(110,50,0,.35)"); q.fillStyle = d; q.fillRect(0, 0, 64, 64); })), A = T(am), V1 = mat(0x3a4c6c, { emis: 0x1c2434 }), N = mat(0x24242e), CR = mat(0xc8ccd4);
    const perfil = (pts, w, m) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const e = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }); e.translate(0, 0, -w / 2); e.rotateY(-Math.PI / 2); const q = new THREE.Mesh(e, m); g.add(q); return q; };
    perfil([[-2.2, .34], [2.2, .34], [2.24, .7], [2.1, .92], [.95, 1.0], [-1.35, 1.02], [-2.15, .98], [-2.25, .7]], 1.6, A); perfil([[-1.3, 1.02], [.92, 1.0], [.42, 1.46], [-.92, 1.48]], 1.34, A); perfil([[-1.12, 1.06], [.74, 1.05], [.36, 1.4], [-.84, 1.41]], 1.44, V1);
    const pb = plane(g, 1.24, .4, V1, 0, 1.24, .74); pb.rotation.x = -.82; pb.position.z = .755; const pq = nc(tex(64, q => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { q.fillStyle = (i + j) % 2 ? "#1c1a20" : "#f4ecd8"; q.fillRect(i * 4, j * 4, 4, 4); } }, 8)); for (const s of [-1, 1]) { plane(g, 3.2, .16, T(pq), s * .87, .78, 0, s * Math.PI / 2); for (const z of [-1.35, 1.4]) { const r = cil(g, .33, .33, .22, N, s * .78, .33, z, 12); r.rotation.z = Math.PI / 2; const t2 = cil(g, .17, .17, .24, CR, s * .78, .33, z, 8); t2.rotation.z = Math.PI / 2; } bola(g, .15, glow(0xfff2c0), s * .58, .74, 2.26); box(g, .3, .16, .05, glow(0xe84030), s * .58, .8, -2.29); }
    box(g, 1.8, .14, .12, CR, 0, .42, 2.3); box(g, 1.8, .14, .12, CR, 0, .42, -2.3); box(g, .7, .2, .04, N, 0, .72, 2.29); box(g, .62, .2, .24, glow(0xfff0c0), 0, 1.62, -.2); for (const q of [0, Math.PI]) plane(g, .58, .18, T(letrero("TAXI", { bg: "#fff0c0", fg: "#2a2020", w: 64, h: 24, size: 16 }), { emis: 0xa0a0a0 }), 0, 1.62, q ? -.325 : -.075, q); return g; };
  const tax = taxi(calS), tax2 = taxi(calS); const billC = crear("bill"); calS.add(billC); const billCs = sombra(calS, .45);
  const maletin = p => { const g = new THREE.Group(); p.userData.manoL.add(g); bloque(g, .13, .24, .36, T(madera("#6a3a28", 2)), 0, -.24, 0, .4); box(g, .03, .06, .14, mat(0x3a2018), 0, -.1, 0); box(g, .135, .03, .06, ORO, 0, -.18, .1); return g; }; const mal = maletin(billC);
  const luzCalle = () => setWorld({ amb: 0x868ab4, sunDir: [.5, -.5, -.8], sunCol: 0xb8a4a0, ptPos: [0, 3.2, 3], ptCol: 0xd08a50, ptFall: .06, fogNear: 22, fogFar: 110, fogCol: 0x444a86 });

  // ================= REJA DE LA MANSIÓN =================
  const rejS = new THREE.Scene(); rejS.background = cielo({ arriba: "#101a44", medio: "#2c3f80", abajo: "#5a6cac", nube: "#6476b4", sombra: "#22305e", cantidad: .6, estrellas: 1 });
  suelo(rejS, 120, 120, T(pasto("#3c5a4e", "#54726a")), 0, 0, -20, 3); suelo(rejS, 3.6, 60, T(piedra("#9a98a8", 4)), 0, .02, -14, 2.4);
  const barM = T(nc(tex(64, g => { g.clearRect(0, 0, 64, 128); g.fillStyle = "#3a4668"; for (let i = 0; i < 4; i++) { g.fillRect(i * 16 + 6, 12, 4, 116); g.beginPath(); g.moveTo(i * 16 + 2, 14); g.lineTo(i * 16 + 8, 0); g.lineTo(i * 16 + 14, 14); g.fill(); } g.fillRect(0, 22, 64, 4); g.fillRect(0, 66, 64, 4); g.fillRect(0, 118, 64, 5); g.fillStyle = "#c89a48"; for (let i = 0; i < 4; i++) { g.fillRect(i * 16 + 5, 40, 6, 6); } g.strokeStyle = "#3a4668"; g.lineWidth = 3; for (const x of [16, 48]) { g.beginPath(); g.arc(x, 94, 10, 0, 7); g.stroke(); } }, 128)), { side: DS });
  const hoja = q => { const g = new THREE.Group(); rejS.add(g); g.position.set(q * 1.75, 0, 0); const p = plane(g, 1.72, 3.2, barM, -q * .87, 1.65, 0); return g; }; const hjL = hoja(-1), hjR = hoja(1);
  for (const q of [-1, 1]) { bloque(rejS, .8, 3.6, .8, T(piedra("#a8a0a8", 6)), q * 2.2, 1.8, 0, 1.4); bloque(rejS, 1.05, .24, 1.05, HUESO, q * 2.2, 3.7, 0, 1); bola(rejS, .27, glow(0xffdf98), q * 2.2, 4.12, 0); for (let i = 0; i < 6; i++) { plane(rejS, 1.72, 2.6, barM, q * (3.5 + i * 1.75), 1.6, 0); if (i % 2) bloque(rejS, .5, 2.8, .5, T(piedra("#9a929c", 5)), q * (4.36 + i * 1.75), 1.4, 0, 1.2); } }
  // la mansión al fondo, encendida
  { const m = new THREE.Group(); rejS.add(m); m.position.set(0, 0, -30); const F = T(fachada("#c0aa8c", .8, 5, 3), { emis: 0x8a7460 }), TJ = T(piedra("#5a5c80", 8)); bloque(m, 19, 7.5, 6, F, 0, 3.75, 0, 8); for (const q of [-1, 1]) { bloque(m, 4.6, 9.4, 7, F, q * 8.6, 4.7, .6, 6); const c = new THREE.Mesh(new THREE.ConeGeometry(4, 4, 4), TJ); c.rotation.y = Math.PI / 4; c.position.set(q * 8.6, 11.4, .6); m.add(c); } bloque(m, 14, 2, 5, TJ, 0, 8.5, 0, 2); bloque(m, 5, 5.4, 1.4, T(piedra("#c8b898", 5)), 0, 2.7, 3.4, 1.6); plane(m, 1.8, 3.2, glow(0xffd080), 0, 1.7, 4.12); for (const x of [-2.1, -1.25, 1.25, 2.1]) cil(m, .2, .24, 4.8, HUESO, x, 2.4, 4.6, 8); bloque(m, 5.6, .5, 2.2, HUESO, 0, 5, 4, 1); }
  for (let i = 0; i < 24; i++) { const q = i % 2 ? 1 : -1; cruz(rejS, T(follaje("#31564c", "#4c7a68")), 4 + R(i, 2), 5.5 + R(i + 9, 3), q * (6 + R(i + 3, 14)), -.1, -4 - i * 1.0); } for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { cil(rejS, .05, .07, 1.0, FARO, q * 2.2, .5, -4 - i * 5, 5); bola(rejS, .16, glow(0xffd890), q * 2.2, 1.1, -4 - i * 5); }
  const billR = crear("bill"), guardia = crear("guardia"), taxR = taxi(rejS); rejS.add(billR, guardia); taxR.position.set(-2.4, 0, 6.6); taxR.rotation.y = 2.6;
  const mascR = new THREE.Group(); mascara(mascR, "bill"); const suelta = (p, l = "R") => { const g = new THREE.Group(), m = mascara(g, "bill"); m.position.y = -.17; g.position.set(0, -.17, .05); g.scale.setScalar(.56); p.userData["mano" + l].add(g); return g; }; const mR = suelta(billR); mR.rotation.set(1.5, 0, 0);
  const linterna = new THREE.Group(); guardia.userData.manoR.add(linterna); cil(linterna, .035, .035, .2, mat(0x50586a), 0, -.1, .1, 7).rotation.x = Math.PI / 2; bola(linterna, .05, glow(0xfff4c8), 0, -.1, .22);
  const sR = [billR, guardia].map(p => [p, sombra(rejS, .45)]);
  const luzReja = () => setWorld({ amb: 0x7a88b8, sunDir: [-.4, -.5, -.8], sunCol: 0xa0b0dc, ptPos: [1.4, 3.4, 2.4], ptCol: 0xe0a060, ptFall: .1, fogNear: 26, fogFar: 150, fogCol: 0x40508c });

  // ================= DEPARTAMENTO =================
  const depS = new THREE.Scene(); depS.background = new THREE.Color(0x2a2030);
  suelo(depS, 9, 9, MAD, 0, 0, 0, 2); sala(depS, 8, 3.4, 8, T(papelMural("#c89070", "#b87860", "#8a4a44"), { emis: 0x4a3a34 }), 0, -.01, 0, 2.4); bloque(depS, 8, .7, .06, T(madera("#e0d0b4", 5, true)), 0, .35, -3.96, 1.2); suelo(depS, 4.4, 3.2, T(alfombra("#7a2e3c", "#e0b468", "#34506a")), .2, .02, -.4, 4.4).geometry.attributes.uv.needsUpdate = true;
  { const vn = nc(tex(64, g => { const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, "#24387c"); d.addColorStop(1, "#6a7cc0"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 6; i++) { g.fillStyle = "#1c2850"; const h = 20 + R(i, 26); g.fillRect(i * 11, 64 - h, 10, h); g.fillStyle = "#ffd88a"; for (let j = 0; j < 5; j++) if (R(i * 7 + j) > .45) g.fillRect(i * 11 + 2 + (j % 2) * 4, 64 - h + 4 + j * 6, 2, 3); } })); plane(depS, 1.7, 1.9, T(vn, { emis: 0x606468 }), .9, 1.95, -3.94); for (const x of [-.86, 0, .86]) bloque(depS, x ? .1 : .05, 2, .08, HUESO, .9 + x, 1.95, -3.9, 1); for (const y of [-.98, 0, .98]) bloque(depS, 1.8, .07, .09, HUESO, .9, 1.95 + y, -3.9, 1); for (const q of [-1, 1]) bloque(depS, .5, 2.7, .14, CORT, .9 + q * 1.15, 1.8, -3.82, .9); bloque(depS, 3, .08, .1, ORO, .9, 3.16, -3.8, 1); guirnalda(depS, [-.05, 2.95, -3.72], [1.85, 2.95, -3.72], 12, .25, .035); }
  const cuadro = (x, y, z, ry, w, h, k) => { const g = new THREE.Group(); depS.add(g); g.position.set(x, y, z); g.rotation.y = ry; bloque(g, w + .14, h + .14, .05, ORO, 0, 0, 0, .6); plane(g, w, h, T(nc(tex(48, q => { const C = [["#5a7a4a", "#c8b060", "#7aa0c0"], ["#a85a3a", "#e0b070", "#4a5a7a"], ["#486a8a", "#d8d0b0", "#8a4a5a"]][k % 3]; q.fillStyle = C[2]; q.fillRect(0, 0, 48, 48); q.fillStyle = C[0]; q.fillRect(0, 28, 48, 20); for (let i = 0; i < 40; i++) { q.fillStyle = C[i % 2]; q.beginPath(); q.arc(R(i + k, 48), 22 + R(i + 60, 26), 2.6, 0, 7); q.fill(); } }))), 0, 0, .035); };
  cuadro(-2.2, 2.1, -3.95, 0, .9, .7, 0); cuadro(-1.05, 2.35, -3.95, 0, .5, .6, 1); cuadro(3.1, 2.1, -3.95, 0, .7, .9, 2); cuadro(-3.95, 2, -1, Math.PI / 2, 1.2, .8, 1); cuadro(3.95, 2, -.6, -Math.PI / 2, 1.3, .9, 0);
  arbol(depS, -2.35, -2.5, 1.0); regalo(depS, -1.5, -1.9, .42, "#b83a3c", 0xe8c868); regalo(depS, -2.0, -1.4, .32, "#3a6aa0", 0xf0e8d0); regalo(depS, -2.7, -1.45, .38, "#3f7a4c", 0xd85048);
  { const s = new THREE.Group(); depS.add(s); s.position.set(1.0, 0, -1.7); const M = T(tela("#5a6a9a")), M2 = T(tela("#6a7cae")); bloque(s, 2.3, .34, .95, M, 0, .28, 0, .8); for (const q of [-.55, .55]) bloque(s, 1.06, .18, .9, M2, q, .52, .05, .6); bloque(s, 2.3, .74, .24, M, 0, .84, -.44, .8); for (const q of [-1, 1]) { bloque(s, .22, .62, 1.0, M, q * 1.2, .44, .02, .8); const c = cil(s, .14, .14, 1.0, M, q * 1.2, .76, .02, 9); c.rotation.x = Math.PI / 2; } const cj = bloque(s, .42, .4, .14, T(tela("#c86a4c", "#e8c888")), .82, .82, -.22, .5); cj.rotation.x = -.25; }
  { const l = new THREE.Group(); depS.add(l); l.position.set(2.7, 0, -2.1); bloque(l, .6, .55, .5, MAD, 0, .28, 0, .8); cil(l, .05, .12, .34, ORO, 0, .72, 0, 8); cil(l, .15, .27, .32, glow(0xffdfa0), 0, 1.03, 0, 10); }
  const esposa = crear("esposa"), billH = crear("billCasa"); depS.add(esposa, billH); const sD = sombra(depS, .42);
  const sienta = (p, x, z, y = .70) => { const d = p.userData; pose(p); p.visible = true; p.position.set(x, y - d.cadera, z); p.rotation.y = 0; for (const q of ["L", "R"]) { d["arm" + q].rotation.x = -.5; d["codo" + q].rotation.x = -.8; d["pierna" + q].rotation.x = -1.45; d["rodilla" + q].rotation.x = 1.4; } };
  const luzCasa = () => setWorld({ amb: 0x9c8c98, sunDir: [-.3, -.6, -.9], sunCol: 0xe0c4a4, ptPos: [1.6, 2.2, .6], ptCol: 0xc08850, ptFall: .14, fogNear: 12, fogFar: 30, fogCol: 0x2a2030 });

  // ================= CLUB DE JAZZ =================
  const cluS = new THREE.Scene(); cluS.background = new THREE.Color(0x201828);
  suelo(cluS, 10, 10, MAD, 0, 0, 0, 2); sala(cluS, 9, 3.6, 9, T(ladrillo("#a0504a"), { emis: 0x40302e }), 0, -.01, 0, 2.2); bloque(cluS, 9, 1.0, .08, MADV, 0, .5, -4.4, 1.2);
  bloque(cluS, 5, .3, 2, T(madera("#8a5638", 6)), 0, .15, -3.3, 1.4); for (const q of [-1, 1]) bloque(cluS, .9, 3.2, .16, CORT, q * 2.5, 1.7, -4.1, .9); plane(cluS, 2.2, .62, T(letrero("JAZZ", { bg: "#2a1a34", fg: "#ff9a70", w: 96, h: 28, size: 22 }), { emis: 0xb0b0b0 }), 0, 2.75, -4.38); guirnalda(cluS, [-4, 3.3, -4.2], [4, 3.3, -4.2], 26, .5, .05);
  { const P = T(madera("#4a3440", 3)), g = new THREE.Group(); cluS.add(g); g.position.set(-1.0, .3, -3.2); bloque(g, 1.6, .9, .6, P, 0, .5, 0, 1); bloque(g, 1.6, .12, .9, P, 0, .85, .16, 1); box(g, 1.4, .03, .24, mat(0xf0e8d8), 0, .92, .44); cil(cluS, .02, .02, 1.5, mat(0xa0a4b0), 1.2, 1.05, -2.8, 5); bola(cluS, .06, mat(0x70748a), 1.2, 1.85, -2.76); const b = new THREE.Group(); cluS.add(b); b.position.set(1.9, .3, -3.5); cil(b, .3, .36, .7, T(madera("#a86030", 2)), 0, .45, 0, 9); cil(b, .2, .28, .5, T(madera("#a86030", 2)), 0, 1.0, 0, 9); cil(b, .04, .04, .9, MADV, 0, 1.6, 0, 5); }
  const mesita = (x, z) => { cil(cluS, .52, .52, .05, T(tela("#a8343c")), x, .78, z, 14); cil(cluS, .5, .56, .26, CORT, x, .66, z, 14); cil(cluS, .05, .2, .7, mat(0x4a3a40), x, .35, z, 7); cil(cluS, .07, .1, .14, glow(0xffb070), x, .88, z, 8); }; mesita(0, .3); mesita(-3, -1.2); mesita(3, -1.4); const silla = (x, z, ry) => { const g = new THREE.Group(); cluS.add(g); g.position.set(x, 0, z); g.rotation.y = ry; bloque(g, .44, .06, .44, MAD, 0, .5, 0, .6); bloque(g, .44, .5, .05, MAD, 0, .8, -.2, .6); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, .05, .5, .05, mat(0x6a4028), a * .18, .25, b * .18); }; silla(-.7, .1, .75); silla(.7, .1, -.75);
  for (const q of [-1, 1]) { cil(cluS, .05, .05, .5, FARO, q * 1.4, 3.3, -.8, 5); cil(cluS, .1, .26, .24, glow(0xffc880), q * 1.4, 3.0, -.8, 9); }
  const nick = crear("nick"), billB = crear("bill"); cluS.add(nick, billB); const copa = (x, z) => { cil(cluS, .05, .035, .13, mat(0xd8a050, { emis: 0x402810 }), x, .87, z, 7); }; copa(-.25, .45); copa(.27, .42);
  const servilleta = nc(tex(96, g => { g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 96, 96); g.strokeStyle = "rgba(120,100,90,.3)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(48, 0); g.lineTo(48, 96); g.moveTo(0, 48); g.lineTo(96, 48); g.stroke(); g.strokeStyle = "#c8a8a0"; g.strokeRect(5, 5, 86, 86); g.fillStyle = "#24305e"; g.font = "italic bold 24px serif"; g.textAlign = "center"; g.fillText("Fidelio", 48, 44); g.fillRect(16, 52, 64, 2); }));
  const luzClub = () => setWorld({ amb: 0x907888, sunDir: [-.3, -.6, -.9], sunCol: 0xd0a888, ptPos: [0, 1.7, 1.3], ptCol: 0xd07a50, ptFall: .3, fogNear: 8, fogFar: 22, fogCol: 0x2a1c2c });

  // ================= LOS TRES OBJETOS =================
  const objS = new THREE.Scene(); objS.background = new THREE.Color(0x4a1c26);
  suelo(objS, 9, 9, T(nc(tex(128, g => { g.fillStyle = "#a02c38"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? "rgba(255,150,130,.07)" : "rgba(40,0,10,.11)"; g.lineWidth = 5; g.beginPath(); g.moveTo(R(i, 128), 0); g.bezierCurveTo(R(i + 1, 128), 40, R(i + 2, 128), 80, R(i, 128), 128); g.stroke(); } }))), 0, 0, 0, 2);
  const oCapa = new THREE.Group(), oMasc = new THREE.Group(), oServ = new THREE.Group(); objS.add(oCapa, oMasc, oServ);
  { const m = T(nc(tex(64, g => { for (let x = 0; x < 64; x++) { const k = .6 + .4 * Math.abs(Math.sin(x / 64 * 15.7)); g.fillStyle = `rgb(${72 * k | 0},${78 * k | 0},${112 * k | 0})`; g.fillRect(x, 0, 1, 64); } })), { rim: .4 }); for (let i = 0; i < 4; i++) bloque(oCapa, 1.35 - i * .07, .1, .82 - i * .05, m, i * .02, .06 + i * .1, 0, .6, i * .03); const b = bola(oCapa, .06, ORO, 0, .46, .3); const c = new THREE.Mesh(new THREE.TorusGeometry(.17, .022, 5, 12), ORO); c.rotation.x = Math.PI / 2; c.position.set(0, .46, .16); oCapa.add(c); }
  { const m = mascara(oMasc, "bill"); m.position.set(0, -.17, -.05); m.scale.setScalar(1); oMasc.scale.setScalar(1.9); }
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(.86, .86), T(servilleta, { emis: 0x202020, side: DS })); p.rotation.x = -Math.PI / 2; oServ.add(p); }
  const luzObj = () => setWorld({ amb: 0x9a8a92, sunDir: [-.4, -1, -.5], sunCol: 0xe8ccaa, ptPos: [-1, 2, 1.4], ptCol: 0xb08058, ptFall: .16, fogNear: 9, fogFar: 20, fogCol: 0x4a1c26 });

  // ================= TIENDA DE DISFRACES =================
  const tieS = new THREE.Scene(); tieS.background = new THREE.Color(0x2c2034);
  suelo(tieS, 9, 9, T(marmol), 0, 0, 0, 2); sala(tieS, 7, 3.6, 8, T(papelMural("#7e8a6e", "#6c7a60", "#c8a058"), { emis: 0x54504a }), 0, -.01, 0, 2.2);
  const maniqui = (x, z, c, c2, som, ry = 0) => { const g = new THREE.Group(); tieS.add(g); g.position.set(x, 0, z); g.rotation.y = ry; cil(g, .2, .24, .06, MAD, 0, .03, 0, 9); cil(g, .03, .03, .8, ORO, 0, .4, 0, 6); const m = T(tela(c, c2), { vc: true }); loft(g, [[.42, .30, .27], [.8, .22, .19], [1.02, .15, .12], [1.25, .20, .14], [1.42, .21, .12], [1.5, .07, .07], [1.6, .06, .06]], m, { lados: 12, uv: (p, i, j) => [Math.min(j, 12 - j) / 3, i / 2] }); const h = new THREE.Group(); g.add(h); h.position.y = 1.58; loft(h, [[0, .09, .1], [.1, .14, .15], [.26, .15, .165], [.38, .09, .1]], mat(0xe0cdb0, { vc: true }), { lados: 10 }); if (som === "masc") mascara(h, "oro").position.y = -.03; else if (som) { const S = mat(som, { vc: true }); loft(h, [[.28, .30, .30], [.31, .30, .30]], S, { lados: 12 }); loft(h, [[.3, .17, .18], [.55, .15, .16]], S, { lados: 12 }); } };
  maniqui(-2.4, -2.7, "#b83a48", "#e8c060", 0x40508a); maniqui(-1.3, -3.2, "#3c5aa0", "#d8d0b0", "masc"); maniqui(1.5, -3.2, "#d0a040", "#8a3030", 0x9a3038); maniqui(2.5, -2.5, "#4a8a68", "#f0e0a0", "masc", -.3);
  for (const q of [-1, 1]) { bloque(tieS, .06, .06, 3.6, ORO, q * 3.0, 1.85, .4, 1); for (let i = 0; i < 13; i++) bloque(tieS, .5, 1.25 + R(i, .2), .2, T(tela(["#b04048", "#40609a", "#c89a40", "#3f7a5a", "#7a4a8a", "#d0c0a0", "#c06a40"][(i + (q > 0 ? 3 : 0)) % 7])), q * 3.0, 1.16, -1.25 + i * .27, .5); }
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); tieS.add(g); mascara(g, ["blanca", "oro", "roja", "azul", "plata"][i], { pico: i === 2 }); g.position.set(-1.7 + i * .85, 2.45 + (i % 2) * .25, -4.0); } guirnalda(tieS, [-3.4, 3.35, -3.8], [3.4, 3.35, -3.8], 26, .4, .05); guirnalda(tieS, [-3.35, 3.2, -3.6], [-3.35, 3.2, 3], 20, .3, .05); guirnalda(tieS, [3.35, 3.2, -3.6], [3.35, 3.2, 3], 20, .3, .05);
  const tendero = crear("tendero"), billT = crear("bill"); tieS.add(tendero, billT); const mT = suelta(tendero, "R"); const sT = [tendero, billT].map(p => [p, sombra(tieS, .45)]);
  const luzTienda = () => setWorld({ amb: 0x948c98, sunDir: [-.3, -.6, -.9], sunCol: 0xdcc4a0, ptPos: [0, 2.8, .8], ptCol: 0xc09058, ptFall: .1, fogNear: 10, fogFar: 26, fogCol: 0x2c2034 });

  // ================= SALA DE PROYECCIÓN (Kubrick: solo la silla vacía) =================
  const cinS = new THREE.Scene(); cinS.background = new THREE.Color(0x1e2038);
  suelo(cinS, 12, 14, T(alfombra("#4a2c44", "#b88850", "#34406a")), 0, 0, 0, 3); sala(cinS, 9, 5, 13, T(tela("#5a3c5c", "#6e4a68"), { emis: 0x40384a }), 0, -.01, 0, 1.6);
  const pant = nc(tex(128, g => { const d = g.createRadialGradient(64, 40, 6, 64, 40, 80); d.addColorStop(0, "#fff8e4"); d.addColorStop(1, "#b8b4c8"); g.fillStyle = d; g.fillRect(0, 0, 128, 80); }, 80)); const pantM = T(pant, { emis: 0x909090 }); plane(cinS, 5.4, 3.2, pantM, 0, 2.7, -6.3); for (const q of [-1, 1]) bloque(cinS, 1.3, 4.8, .3, CORT, q * 3.6, 2.5, -6.1, 1); bloque(cinS, 8.6, .7, .36, CORT, 0, 4.65, -6.05, 1); bloque(cinS, 8.8, .5, 1.4, MADV, 0, .25, -5.7, 1.2);
  const BUT = T(tela("#a83640")); for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) if (f || Math.abs(i - 2.5) > 1) { const x = (i - 2.5) * 1.05, z = -2.9 + f * 1.5; bloque(cinS, .8, .75, .16, BUT, x, .8, z + .3, .6); bloque(cinS, .8, .16, .6, BUT, x, .5, z, .6); for (const q of [-1, 1]) bloque(cinS, .1, .5, .6, MADV, x + q * .46, .45, z, .6); }
  // silla de director vista por detrás, sola frente a la pantalla
  const dir = new THREE.Group(); cinS.add(dir); { const M = T(madera("#c08848", 2)), L = T(tela("#2c3a5c")); for (const q of [-1, 1]) { for (const s of [-1, 1]) { const b = bloque(dir, .06, .95, .05, M, q * .32, .45, 0, .6); b.rotation.x = s * .62; b.position.x += s * .02; } bloque(dir, .07, .75, .07, M, q * .34, 1.15, .26, .6); bloque(dir, .09, .05, .64, M, q * .34, .98, .02, .6); } bloque(dir, .66, .05, .54, L, 0, .72, .0, .5); bloque(dir, .72, .3, .05, L, 0, 1.38, .26, .5); plane(dir, .66, .2, T(letrero("DIRECTOR", { bg: "#2c3a5c", fg: "#f4ecd8", size: 19 }), { emis: 0x505050 }), 0, 1.38, .295); }
  const haz = new THREE.Group(); cinS.add(haz); { const m = new THREE.Mesh(new THREE.ConeGeometry(2.3, 11, 4, 1, true).rotateY(Math.PI / 4), new THREE.MeshBasicMaterial({ color: 0xc8d0ff, transparent: true, opacity: .06, depthWrite: false, side: DS, fog: false })); m.rotation.x = Math.PI / 2; m.position.set(0, 3.2, -.8); haz.add(m); }
  const rollo = new THREE.Group(); cinS.add(rollo); { const M = mat(0xa8b0c4); const a = cil(rollo, .42, .42, .04, M, 0, 0, 0, 18), b = cil(rollo, .3, .3, .1, mat(0x3c3444), 0, .06, 0, 16), c = cil(rollo, .42, .42, .04, M, 0, .12, 0, 18); for (let i = 0; i < 5; i++) { const e = i / 5 * 6.283; cil(rollo, .09, .09, .05, mat(0x4a4258), Math.cos(e) * .25, .13, Math.sin(e) * .25, 9); } cil(rollo, .04, .04, .06, ORO, 0, .14, 0, 7); }
  const luzCine = () => setWorld({ amb: 0x8a84a8, sunDir: [0, -.5, -.9], sunCol: 0x9088a0, ptPos: [0, 3, -4], ptCol: 0xc8c8e8, ptFall: .06, fogNear: 12, fogFar: 30, fogCol: 0x26284a });

  // ================= TOMAS: [inicio, fin, fn(t, lt, p)] con p = 0..1 dentro de la toma =================
  const SH = [
    // GANCHO: la mano sube hacia la máscara
    [0, V(1), (t, lt) => gancho(t, lt, easeInOut(prog(lt, .15, 1.5)))],
    // "Aquí nadie sabe quién eres": travelling frente a la fila de máscaras
    [V(1), V(2), (t, lt, p) => { salon(); circulo(3.1, 0, 8, .5); const f = [6, 2, 0, 4, 9]; f.forEach((k, i) => { const c = corro[k]; c.position.set(-1.7 + i * .85, 0, 4 + (i % 2) * .55); c.rotation.y = 0; c.userData.head.rotation.set(0, lerp(-.6, .5, easeInOut(clamp(p * 1.4 - i * .1))), 0); }); const x = lerp(-1.0, .9, easeInOut(p)); mira(x, 1.72, 7.4, x, 1.27, 4); return cierraSalon(t); }],
    // "Bill es médico en Nueva York"
    [V(2), V(3), (t, lt, p) => { luzCalle(); mal.visible = true; pon(billC, -.55, lerp(-1.4, 1.2, p), -.55, 20); caminar(billC, t, 6.4, .42); billC.userData.head.rotation.y = Math.sin(lt * 1.4) * .2; vida(billC, t, {}); billCs.position.set(-.55, .02, billC.position.z); tax.position.set(1.75, 0, lerp(-15, -3.5, p)); tax2.position.set(-1.9, 0, -20); mira(lerp(.7, .25, p), 1.25, lerp(4.1, 4.4, p), -.35, 1.32, 0); return calS; }],
    // "Esta noche entra a una mansión": la reja se abre
    [V(3), V(4), (t, lt, p) => { luzReja(); taxR.visible = true; guardia.visible = false; const a = easeInOut(prog(p, .1, .8)) * 1.25; hjL.rotation.y = a; hjR.rotation.y = -a; pon(billR, 0, lerp(3.6, 2.4, p), 0, -20); caminar(billR, t, 5.4, .34); mR.visible = true; sR.forEach(([q, s]) => { s.visible = q.visible; s.position.set(q.position.x, .035, q.position.z); }); mira(lerp(.9, .3, p), lerp(1.1, 2.0, p), lerp(8.4, 7.2, p), 0, lerp(2.1, 2.3, p), -6); return rejS; }],
    // "con una contraseña que no es suya": cara a cara con el guardia
    [V(4), V(5), (t, lt, p) => { luzReja(); taxR.visible = false; hjL.rotation.y = 1.25; hjR.rotation.y = -1.25; guardia.visible = true; pon(guardia, .62, .75, -.5, 1.9); pon(billR, -.42, 1.35, .7, .9); billR.rotation.y = 1.1; guardia.rotation.y = -.35; const g = guardia.userData, b = billR.userData; g.armR.rotation.x = -.95; g.codoR.rotation.x = -.7; b.armR.rotation.x = -.5; b.codoR.rotation.x = -1.2; b.head.rotation.y = -.35; g.head.rotation.y = -.1; g.head.rotation.x = .08; vida(billR, t, { hablando: p < .6 }); vida(guardia, t, { fase: 2, expr: "rabia" }); g.face("neutral"); sR.forEach(([q, s]) => { s.visible = true; s.position.set(q.position.x, .035, q.position.z); }); const e = easeInOut(p); mira(lerp(-.2, .15, e), 1.62, lerp(5.6, 5.1, e), .08, 1.3, .8); return rejS; }],
    // GIRO + WOW: el salón entero… y todas las máscaras giran hacia ti
    [V(5), V(5) + 1.05, (t, lt, p) => { salon(); circulo(3, 0, 0, 0); pon(maestro, 0, -.3, 0, 9); pon(billM, 0, 4.9, 0, 0); baston.visible = true; baston.position.set(.55, 0, 0); const e = easeOut(p); mira(lerp(2.6, 1.4, e), lerp(6.4, 5.2, e), lerp(11.5, 10, e), 0, 1.7, -.6); return cierraSalon(t); }],
    [V(5) + 1.05, V(6), (t, lt, p) => { salon(); const g = easeInOut(prog(lt, .0, .38)); circulo(2.35, 0, 6.5, g, 1.15); pon(maestro, 0, -.3, 0, 9); baston.visible = true; baston.position.set(.55, 0, .1); maestro.userData.head.rotation.x = .05; const e = easeInOut(p); mira(0, lerp(2.5, 2.2, e), lerp(7.4, 5.6, e), 0, lerp(1.75, 1.7, e), -.3); return cierraSalon(t); }],
    // "Todo empezó horas antes": departamento con árbol
    [V(6), V(7), (t, lt, p) => { luzCasa(); sienta(esposa, .72, -1.52); pon(billH, -.55, -.55, .7, -1.3); billH.rotation.y = 1.05; billH.userData.armR.rotation.x = -.2; vida(billH, t, {}); esposa.userData.head.rotation.y = -.45; vida(esposa, t, { fase: 1.2 }); sD.position.set(-.55, .035, -.55); const e = easeInOut(p); mira(lerp(-.35, .1, e), 1.55, lerp(3.9, 3.5, e), lerp(-.1, .05, e), 1.25, -1.6); return depS; }],
    // "Su esposa le confiesa un secreto…": ella habla; él reacciona
    [V(7), V(7) + 1.15, (t, lt, p) => { luzCasa(); sienta(esposa, .72, -1.52); billH.visible = false; const h = esposa.userData.head.rotation; h.set(.02, -.12, .05); esposa.userData.armR.rotation.x = -.7 - Math.sin(lt * 4) * .15; vida(esposa, t, { hablando: true, expr: "triste" }); const e = easeInOut(p); mira(lerp(.2, .38, e), 1.36, lerp(.95, .6, e), .68, 1.34, -1.5); return depS; }],
    [V(7) + 1.15, V(8), (t, lt, p) => { luzCasa(); esposa.visible = false; pon(billH, -.55, -.3, .2, 3); sD.position.set(-.55, .035, -.3); billH.userData.head.rotation.y = lerp(.25, -.12, easeOut(prog(p, .0, .5))); vida(billH, t, { expr: "shock" }); const e = easeInOut(p); mira(lerp(-.2, -.3, e), 1.66, lerp(1.95, 1.65, e), -.52, 1.4, -.3); return depS; }],
    // "y él se pierde en la noche": de espaldas, entre luces
    [V(8), V(9), (t, lt, p) => { luzCalle(); mal.visible = false; pon(billC, .1, lerp(2.4, .2, p), -.1, -40); caminar(billC, t, 5.6, .4); vida(billC, t, {}); billCs.position.set(.1, .02, billC.position.z); tax.position.set(1.9, 0, -9); tax.rotation.y = 0; tax2.position.set(-1.9, 0, lerp(3, -14, p)); tax2.rotation.y = Math.PI; mira(lerp(-.5, -.2, p), lerp(1.5, 2.3, p), lerp(6.4, 6.0, p), 0, lerp(1.7, 2.3, p), -8); return calS; }],
    // LLAMADO: sigue caminando, vitrinas al costado
    [V(9), V(10) + .3, (t, lt, p) => { luzCalle(); mal.visible = false; const z = lerp(-5, -8, p); pon(billC, 4.4, z, 4.4, -60, .13); caminar(billC, t, 5.6, .4); billC.userData.head.rotation.y = -.35; vida(billC, t, {}); billCs.position.set(4.4, .15, z); tax.position.set(1.7, 0, lerp(-30, -9, p)); tax.rotation.y = 0; tax2.position.set(-2, 0, -26); mira(1.7, 1.5, z - 2.6, 4.5, 1.02, z - .1); return calS; }],
    [V(10) + .3, V(12), (t, lt, p) => { luzCalle(); mal.visible = false; pon(billC, .2, lerp(-3, -1.2, p), .2, 30); caminar(billC, t, 5.2, .36); billC.userData.head.rotation.y = lerp(-.5, .5, easeInOut(p)); vida(billC, t, {}); billCs.position.set(.2, .02, billC.position.z); tax.position.set(2, 0, -12); tax2.position.set(-1.9, 0, -8); tax2.rotation.y = 0; const e = easeInOut(p); mira(lerp(-1.0, .5, e), lerp(1.9, 1.5, e), billC.position.z + lerp(4.2, 3.4, e), .2, lerp(.95, 1.0, e), billC.position.z); return calS; }],
    // "Un amigo pianista le cuenta de una fiesta secreta"
    [V(12), V(12) + 1.5, (t, lt, p) => { luzClub(); sienta(nick, .7, .1, .56); sienta(billB, -.7, .1, .56); nick.rotation.y = -.75; billB.rotation.y = .75; nick.userData.head.rotation.set(.05, -.3, 0); billB.userData.head.rotation.y = .3; nick.userData.armL.rotation.x = -.9 + Math.sin(lt * 5) * .15; vida(nick, t, { hablando: true, expr: "smile" }); vida(billB, t, { fase: 1 }); const e = easeInOut(p); mira(lerp(-.25, .1, e), 1.6, lerp(4.3, 3.9, e), 0, 1.1, -.1); return cluS; }],
    [V(12) + 1.5, V(13), (t, lt, p) => { luzClub(); sienta(nick, .7, .1, .56); billB.visible = false; nick.rotation.y = -.45; nick.userData.head.rotation.set(.1, .1, -.06); nick.userData.armR.rotation.x = -1.15; nick.userData.codoR.rotation.x = -1.3; vida(nick, t, { hablando: true }); const e = easeInOut(p); mira(lerp(.3, .42, e), 1.42, lerp(2.7, 2.3, e), .72, 1.02, .1); return cluS; }],
    // "Ahí toca con los ojos vendados"
    [V(13), V(14), (t, lt, p) => { salon(); circulo(4.6, 0, 4, .6, .2); corro.forEach((c, i) => { c.visible = c.position.z < -1.5; }); nickV.visible = teclado.visible = true; pon(nickV, 0, 2.0, 0, 9); teclado.position.set(0, 0, 2.1); const d = nickV.userData; for (const [l, f] of [["L", 0], ["R", 2]]) { d["arm" + l].rotation.x = -.55 + Math.sin(t * 7 + f) * .06; d["codo" + l].rotation.x = -.95 + Math.sin(t * 9 + f) * .12; d["arm" + l].rotation.z *= .2; } d.head.rotation.set(.08, Math.sin(t * 1.4) * .22, Math.sin(t * 1.4) * .07); vida(nickV, t, {}); const e = easeInOut(p); mira(lerp(-1.3, .5, e), lerp(2.35, 2.2, e), lerp(5.0, 4.6, e), 0, .98, 2.1); return cierraSalon(t); }],
    // Los tres objetos caen uno a uno
    [V(14), V(16), (t, lt, p) => { luzObj(); const a = VOZ[15][0], s = VOZ[15][1] - a, cae = (g, t0, x, y, z, ry) => { const k = clamp((t - t0) / .28); g.visible = t >= t0; g.position.set(x, y + (1 - k * k) * 1.6, z); g.rotation.y = ry; }; cae(oCapa, V(14) + .12, .1, 0, -.95, .12); cae(oMasc, a + s * .3, -.3, .34, .12, 0); oMasc.rotation.set(-.95, .28, 0); cae(oServ, a + s * .68, .2, .03, 1.0, -.16); const e = easeInOut(p); mira(lerp(.25, .05, e), lerp(3.5, 3.1, e), lerp(2.7, 2.4, e), 0, .05, .08); return objS; }],
    // "En plena noche, Bill consigue el disfraz"
    [V(16), V(17), (t, lt, p) => { luzTienda(); pon(tendero, .5, -.9, -.4, 1.4); pon(billT, -.72, .15, .5, -.7); billT.rotation.y = 1.55; tendero.rotation.y = -.35; const d = tendero.userData, k = easeOut(prog(lt, .25, .6)); d.armR.rotation.x = lerp(-.3, -.7, k); d.codoR.rotation.x = lerp(-.3, -.75, k); mT.rotation.set(1.75, 0, 0); mT.position.set(0, -.12, .12); d.armL.rotation.z = -.5 - Math.sin(lt * 4) * .08; d.head.rotation.y = -.3; vida(tendero, t, { hablando: true, expr: "smile" }); billT.userData.head.rotation.y = -.25; vida(billT, t, { fase: 1 }); sT.forEach(([q, s]) => s.position.set(q.position.x, .03, q.position.z)); const e = easeInOut(p); mira(lerp(-.45, .2, e), 1.6, lerp(4.2, 3.8, e), -.08, 1.2, -.5); return tieS; }],
    // "Y adentro, una mujer se le acerca"
    [V(17), V(18), (t, lt, p) => { salon(); circulo(4.4, 0, 3, .3, .2); corro.forEach(c => { c.visible = c.position.z < 0; }); pon(billM, -.42, 3.4, 9, 3.2); billM.rotation.y = .75; pon(dama, lerp(1.9, .5, easeOut(p)), lerp(1.2, 2.75, easeOut(p)), -.4, 3.6); billM.userData.head.rotation.y = .25; vida(billM, t, {}); vida(dama, t, { fase: 1 }); const e = easeInOut(p); mira(lerp(-.5, .1, e), 1.75, lerp(7.2, 6.5, e), .08, 1.36, 2.8); return cierraSalon(t); }],
    // "Le dice que se vaya"
    [V(18), V(19), (t, lt, p) => { salon(); circulo(4.6, 0, 3, lerp(.2, .9, p), .2); corro.forEach(c => { c.visible = c.position.z < -.5; }); pon(billM, -.36, 3.15, .3, 3); billM.rotation.y = 1.0; pon(dama, .34, 3.0, -.4, 3.2); dama.rotation.y = -.55 + Math.sin(lt * 3) * .04; dama.userData.head.rotation.set(.04, -.12 + (lt > .9 && lt < 1.4 ? .5 : 0), .06); vida(dama, t, { expr: "triste" }); billM.userData.head.rotation.y = -.15; vida(billM, t, {}); const e = easeInOut(p); mira(lerp(.35, .1, e), 1.78, lerp(6.4, 6.1, e), .02, 1.36, 3); return cierraSalon(t); }],
    // "Y él… se queda": la dama ya no está; las máscaras cierran el paso
    [V(19), V(20), (t, lt, p) => { salon(); circulo(lerp(3.0, 2.0, easeInOut(p)), 0, 3.4, .9, .9); corro.forEach(c => { c.position.z += .3; }); pon(billM, 0, 3.4, 0, 9); billM.userData.head.rotation.y = lerp(.5, 0, easeOut(prog(p, 0, .5))); vida(billM, t + 1.5, {}); const e = easeInOut(p); mira(lerp(-.4, -.1, e), 1.72, lerp(6.2, 5.6, e), 0, 1.34, 3.2); return cierraSalon(t); }],
    // Kubrick: sala de proyección, silla vacía
    [V(20), V(21), (t, lt, p) => { luzCine(); dir.position.set(0, 0, 1.2); dir.rotation.y = lerp(-.18, .12, p); rollo.visible = false; haz.visible = true; pantM.uniforms.uEmis.value.setScalar(.28 + .05 * (Math.floor(t * 12) % 2)); const e = easeInOut(p); mira(lerp(1.0, .3, e), lerp(1.75, 1.6, e), lerp(5.6, 4.9, e), 0, 1.15, -2); return cinS; }],
    // la función termina: la pantalla se apaga y el rollo deja de girar
    [V(21), V(22), (t, lt, p) => { luzCine(); haz.visible = p < .55; const k = 1 - easeInOut(prog(p, .45, .3)) * .62; pantM.uniforms.uEmis.value.setScalar(.3 * k); pantM.uniforms.uColor.value.setScalar(k); dir.position.set(-.25, 0, .2); dir.rotation.y = .25; rollo.visible = true; rollo.scale.setScalar(.75); rollo.position.set(.42, .36, 1.7); rollo.rotation.set(1.25, 0, 0); rollo.rotateY(-6 * easeOut(p)); const e = easeInOut(p); mira(lerp(.35, .1, e), lerp(1.25, 1.35, e), lerp(4.7, 4.3, e), 0, 1.2, -.5); return cinS; }],
    // "¿Tú te habrías ido?": desde arriba, Bill en el centro del círculo
    [V(22), V(23), (t, lt, p) => { pantM.uniforms.uColor.value.setScalar(1); salon(); circulo(2.5, 0, 0, 0, 1.0); pon(billM, 0, 0, 0, 9); billM.rotation.y = lerp(-.7, .5, easeInOut(p)); billM.userData.head.rotation.y = lerp(-.3, .3, p); vida(billM, t, {}); const e = easeInOut(p); mira(lerp(1.2, .4, e), lerp(4.6, 3.9, e), lerp(6.6, 5.9, e), 0, 1.0, -.1); return cierraSalon(t); }],
    // "Porque si te quedas…": vuelve al encuadre del cuadro 1
    [V(23), PL, (t, lt, p) => { const s = gancho(t, 0, 0); const e = easeInOut(p); mira(lerp(-.5, .34, e), 1.72, lerp(6.5, 5.85, e), 0, 1.5, 3.3); return s; }],
    [PL, 99, (t) => gancho(0, 0, 0)],
  ];

  // zooms de golpe en la palabra fuerte (máx. 1 cada 3 s aprox.)
  const PUNCH = [[1.2, V(1)], [VOZ[4][0] + 1.0, V(5)], [VOZ[5][0] + 1.0, V(6)], [VOZ[8][0] + 1.2, V(9)], [VOZ[13][0] + 1.3, V(14)], [VOZ[18][0] + .6, V(19)], [VOZ[19][0] + .87, V(20)], [VOZ[21][0] + .3, VOZ[21][0] + 1.2]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .1 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const g5 = V(5), TITLES = [
    { t0: -1, t1: V(1), lines: ["NO TE QUITES", "LA MÁSCARA"] },
    { t0: VOZ[4][0] + .7, t1: V(5), lines: ["NO ES SUYA"], size: 124 },
    { t0: VOZ[5][0] + 1.0, t1: V(6), lines: ["LO", "RECONOCIERON"], accent: true, size: 112 },
    { t0: V(6), t1: V(7) + 1.1, lines: [], sello: "OJOS BIEN CERRADOS (1999)", selloT: V(6) + .2 },
    { t0: V(9), t1: V(12), lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: VOZ[10][0] },
    { t0: VOZ[13][0] + 1.25, t1: V(14), lines: ["OJOS VENDADOS"], accent: true, size: 110 },
    { t0: VOZ[18][0] + .5, t1: V(19), lines: ["VETE"], size: 150 },
    { t0: VOZ[20][0], t1: V(21), lines: ["OJOS BIEN", "CERRADOS"], size: 120, sello: "(1999) · STANLEY KUBRICK", selloT: VOZ[20][0] + .5 },
    { t0: VOZ[21][0] - .02, t1: V(22), lines: [], sello: "HBO MAX (MÉXICO)", selloT: VOZ[21][0] + .1 },
    { t0: V(22), t1: PL, lines: ["¿TE HABRÍAS", "IDO?"], size: 120 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], size: 120 },
  ];
  const cortes = SH.slice(1, -1).map(s => s[0]), SFX = [
    [0, "impact"], [.02, "cymbal"], [.3, "breath"], [1.3, "heart"], ...cortes.map(c => [c - .08, "whoosh"]),
    [V(1), "chime"], [V(2), "steps"], [V(2) + .5, "wind"], [V(3) + .1, "creak"], [V(3), "crickets"], [V(3) + 1.0, "creak"], [V(4), "crickets"], [VOZ[4][0] + .7, "tick"],
    [g5 - 1.3, "riser"], [g5, "impact"], [g5 + .02, "axe"], [g5 + 1.1, "impact"], [g5 + 1.6, "heart"],
    [V(6), "chime"], [V(7) + 1.15, "heart"], [V(7) + 1.8, "heart"], [V(8), "steps"], [V(8), "wind"], [V(9), "steps"], [VOZ[10][0], "pop"], [V(10) + .3, "steps"],
    [V(12), "swing"], [V(13), "piano"], [VOZ[13][0] + 1.25, "pop"],
    [V(14) + .38, "slap"], [VOZ[15][0] + .98, "tick"], [VOZ[15][0] + .98, "pop"], [VOZ[15][0] + 1.85, "page"],
    [V(16) - .02, "door"], [V(16) + .4, "chime"], [V(17), "steps"], [V(18), "heart"], [V(18) + .8, "heart"], [VOZ[18][0] + .5, "impact"], [V(18) + 1.6, "heart"], [V(19) - .9, "riser"], [V(19) + .95, "impact"],
    ...range(V(20), V(21) + .8, .12).map(x => [x, "tick"]), [V(21) + .85, "spotoff"], [V(22), "impact"], [V(23) - .3, "riser"], [V(23), "heart"], [V(23) + .6, "heart"], [PL, "chime"],
  ].filter(([k]) => k >= 0 && k < DUR);

  return {
    dur: DUR, voice: VOICE, watermark: "Videoclub64", brillo: 1.12, subStyle: { y: 1130, size: 92, maxWords: 3 }, titles: TITLES, sfx: SFX,
    subs: VOZ.flatMap((v, i) => PARTES[i] || [v]).map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .3), s]),
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1], scene = s[2](t, t - s[0], clamp((t - s[0]) / (s[1] - s[0])));
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a, negro = t >= V(5) - .14 && t < V(5) ? 1 : 0;
      return { scene, camera: cam, flash: fl(V(5) + .02, 6, .3) + fl(V(5) + 1.1, 6, .22), dark: negro, zoom: zoomAt(t) };
    },
  };
}
