// Videoclub64 · "Su hija no contesta" — Buscando (Searching, 2018) · ~45,9 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (53,6 s).
// audio/voz.wav = pausas a ~0,15 s (dramáticas 0,25–0,38 s) y +8 % de velocidad (45,0 s). Tiempos MEDIDOS sobre voz.wav.
// Plataforma verificada el 22-12-2026 en TMDB (datos de JustWatch): Netflix en Chile y en México.
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const VOICE = "videos/2026-12-22-buscando-teaser/audio/voz.wav";
const VOZ = [
  [0.08, 1.34, "Su hija *no contesta*."],
  [1.69, 3.02, "*Tres llamadas* perdidas…"],
  [3.23, 3.87, "y después,"],
  [4.24, 4.73, "*nada*."],
  [4.94, 8.41, "Un padre descubre que su hija de dieciséis años *desapareció*."],
  [8.62, 9.81, "Y lo único que le queda…"],
  [10.02, 10.91, "es su *computador*."],
  [11.12, 12.09, "Entra a sus *redes*,"],
  [12.31, 14.05, "a sus *chats*, a sus *videos*…"],
  [14.47, 16.94, "y se da cuenta de que *no conocía* a su hija."],
  [17.25, 18.47, "Cada *pista* que encuentra…"],
  [18.69, 19.97, "lo lleva a algo *peor*."],
  [20.31, 22.18, "Esto es *Videoclub64*:"],
  [22.39, 23.44, "joyitas del cine."],
  [23.65, 24.11, "*Sígueme*."],
  [24.39, 24.84, "Un dato:"],
  [25.06, 26.81, "toda la película pasa en *pantallas*."],
  [27.03, 28.61, "Computadores, celulares,"],
  [28.82, 29.3, "cámaras."],
  [29.51, 31.4, "El director tenía *veintiséis años*…"],
  [31.61, 33.96, "y antes trabajaba en *Google* haciendo comerciales."],
  [34.18, 35.99, "Costó menos de *un millón* de dólares…"],
  [36.2, 37.93, "y recaudó *más de setenta*."],
  [38.23, 39.1, "La película es"],
  [39.27, 39.94, "*Buscando*."],
  [40.15, 40.89, "Está en *Netflix*."],
  [41.22, 43.29, "*Mándaselo* a quien nunca contesta el celular…"],
  [43.59, 44.92, "antes de que lo *busquen así*."],
];
const PL = 45.05, DUR = 45.9;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  let T = 0, shake = 0;
  const shoot = (p, l) => { const s = shake ? [Math.sin(T * 61) * shake, Math.sin(T * 47) * shake] : [0, 0]; cam.position.set(p[0] + s[0], p[1] + s[1], p[2]); cam.lookAt(l[0] + s[0], l[1] + s[1], l[2]); };
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const woodT = (a, b) => tex(32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b; for (let y = 0; y < 32; y += 4) g.fillRect(0, y + R(y, 2), 32, 1); });
  const scr = m => { const mm = mat(0xffffff, { map: m, emis: 0xffffff }); return mm; };

  // ---------- pantallas (interfaz inventada) ----------
  const UI = {};
  const ui = k => UI[k] ??= tex(128, g => {
    const W = 128, H = 80; g.fillStyle = "#1e2a38"; g.fillRect(0, 0, W, H); g.textAlign = "center";
    const win = (x, y, w, h, title) => { g.fillStyle = "#e8ecf0"; g.fillRect(x, y, w, h); g.fillStyle = "#c8ccd4"; g.fillRect(x, y, w, 7); g.fillStyle = "#e05a4a"; g.fillRect(x + 2, y + 2, 3, 3); g.fillStyle = "#3a3a3a"; g.font = "bold 5px sans-serif"; g.fillText(title, x + w / 2, y + 6); };
    if (k === "desk") { g.fillStyle = "#3a6aa8"; g.fillRect(0, 0, W, H); g.fillStyle = "#f0d070"; for (let i = 0; i < 5; i++) { g.fillRect(6, 6 + i * 14, 10, 8); } g.fillStyle = "#1a1a1a"; g.fillRect(0, 74, W, 6); }
    if (k === "chat") { win(10, 6, 108, 68, "MENSAJES"); [[0, "¿hola?"], [1, "contesta porfa"], [1, "¿dónde estás?"], [0, "no me busques"]].forEach(([me, txt], i) => { g.fillStyle = me ? "#4a8ae0" : "#d0d4da"; const x = me ? 60 : 16; g.fillRect(x, 18 + i * 13, 50, 9); g.fillStyle = me ? "#fff" : "#222"; g.font = "6px sans-serif"; g.fillText(txt, x + 25, 25 + i * 13); }); }
    if (k === "fotos") { win(8, 8, 112, 64, "FOTOS"); for (let i = 0; i < 8; i++) { g.fillStyle = ["#c86a6a", "#6a9ac8", "#c8a86a", "#7ab87a"][i % 4]; g.fillRect(14 + (i % 4) * 26, 20 + Math.floor(i / 4) * 24, 22, 20); g.fillStyle = "#e0b090"; g.fillRect(21 + (i % 4) * 26, 25 + Math.floor(i / 4) * 24, 8, 8); } }
    if (k === "video") { win(14, 8, 100, 64, "VIDEO EN VIVO"); g.fillStyle = "#101010"; g.fillRect(18, 17, 92, 46); g.fillStyle = "#e0b090"; g.fillRect(54, 26, 20, 22); g.fillStyle = "#141414"; g.fillRect(52, 22, 24, 8); g.fillRect(50, 26, 5, 26); g.fillRect(73, 26, 5, 26); g.fillStyle = "#e02020"; g.beginPath(); g.arc(24, 22, 2, 0, 7); g.fill(); g.fillStyle = "#e0e0e0"; g.fillRect(20, 66, 88, 2); }
    if (k === "map") { g.fillStyle = "#d8dcc8"; g.fillRect(0, 0, W, H); g.strokeStyle = "#f8f8f8"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 10 + i * 14); g.lineTo(W, 4 + i * 15 + R(i, 10)); g.stroke(); } g.fillStyle = "#7ab0d8"; g.beginPath(); g.ellipse(88, 46, 24, 14, .3, 0, 7); g.fill(); g.fillStyle = "#e02020"; g.beginPath(); g.arc(70, 40, 4, 0, 7); g.fill(); g.fillStyle = "#111"; g.font = "bold 6px sans-serif"; g.fillText("ÚLTIMA UBICACIÓN", 64, 76); }
    if (k === "call") { g.fillStyle = "#101418"; g.fillRect(0, 0, W, H); }
    if (k === "off") { g.fillStyle = "#060708"; g.fillRect(0, 0, W, H); }
  }, 80);
  const phoneC = {};
  const phoneT = k => phoneC[k] ??= tex(48, g => { g.fillStyle = k === "off" ? "#050505" : "#121820"; g.fillRect(0, 0, 48, 96); if (k === "off") return;
    g.fillStyle = "#f0f0f0"; g.textAlign = "center"; g.font = "bold 9px sans-serif"; g.fillText("23:47", 24, 16);
    g.fillStyle = "#e0303a"; g.fillRect(4, 30, 40, 26); g.fillStyle = "#fff"; g.font = "bold 13px sans-serif"; g.fillText("3", 24, 45); g.font = "bold 5px sans-serif"; g.fillText("LLAMADAS PERDIDAS", 24, 52);
    g.fillStyle = "#c8c8d0"; g.font = "6px sans-serif"; g.fillText("Margot", 24, 66); }, 96);

  // ================= LA CASA (velador, sala, escritorio) =================
  const house = new THREE.Scene(); house.background = new THREE.Color(0x06080c);
  const wallT = tex(32, g => { g.fillStyle = "#4a5260"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#424a58"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); });
  const room = new THREE.Mesh(roomGeo(9, 3, 9), mat(0xffffff, { map: wallT, repeat: 3 })); room.position.y = 1.5; house.add(room);
  flat(house, 9, 9, mat(0xffffff, { map: woodT("#5a4a3a", "#4a3a2c"), repeat: 5 }), 0, .01, 0);
  // velador con el celular (esquina izquierda)
  const night = new THREE.Group(); house.add(night); night.position.set(-3.6, 0, -3.9);
  box(night, .7, .6, .5, mat(0x5a3a22), 0, .3, 0); box(night, .18, .26, .18, mat(0xd8c8a0, { emis: 0x5a4a30 }), -.24, .73, -.16);
  const phone = new THREE.Group(); night.add(phone); phone.position.set(.12, .62, .05); phone.scale.setScalar(1.5); box(phone, .16, .02, .3, mat(0x1a1a1a), 0, 0, 0);
  const phoneM = scr(phoneT("on")); const phoneScr = flat(phone, .14, .28, phoneM, 0, .012, 0);
  box(house, 2.0, .5, 2.4, mat(0x6a7a8a), -1.9, .25, -3.2); box(house, 2.0, .7, .2, mat(0x5a6a7a), -1.9, .6, -4.4);   // cama
  // escritorio con computador (centro)
  const desk = new THREE.Group(); house.add(desk); desk.position.set(1.2, 0, -2.6);
  box(desk, 1.8, .06, .8, mat(0xffffff, { map: woodT("#6a5a48", "#5a4a3a") }), 0, .76, 0); for (const [x, z] of [[-.85, -.35], [.85, -.35], [-.85, .35], [.85, .35]]) box(desk, .05, .76, .05, mat(0x3a3a3a), x, .38, z);
  box(desk, .9, .56, .06, mat(0x1a1a1a), 0, 1.22, -.2); box(desk, .1, .2, .1, mat(0x1a1a1a), 0, .88, -.2); box(desk, .6, .02, .2, mat(0x2a2a2a), 0, .8, .15);
  const monM = scr(ui("desk")); const mon = plane(desk, .84, .5, monM, 0, 1.22, -.165);
  const pops = ["chat", "fotos", "video"].map((k, i) => { const p = plane(desk, .5, .31, scr(ui(k)), -.14 + i * .14, 1.24 - i * .04, -.16 + (i + 1) * .006); p.visible = false; return p; });
  const monGlow = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.2, 12, 1, true), basic(0x8ab0e0, .06)); monGlow.rotation.x = -Math.PI / 2; monGlow.position.set(0, 1.2, .9); desk.add(monGlow);
  const chair = new THREE.Group(); house.add(chair); chair.position.set(1.2, 0, -1.6); box(chair, .55, .08, .55, mat(0x2a2a2a), 0, .5, 0); box(chair, .55, .7, .08, mat(0x2a2a2a), 0, .9, .27); box(chair, .06, .5, .06, mat(0x3a3a3a), 0, .25, 0);
  // foto de la hija en la pared
  const hijaT = tex(48, g => { g.fillStyle = "#e8e0d0"; g.fillRect(0, 0, 48, 64); g.fillStyle = "#7aa8d0"; g.fillRect(4, 4, 40, 56); g.fillStyle = "#141414"; g.fillRect(14, 14, 20, 34); g.fillStyle = "#d8a880"; g.fillRect(17, 18, 14, 16); g.fillStyle = "#c84a6a"; g.fillRect(12, 40, 24, 20); g.fillStyle = "#1a1410"; g.fillRect(20, 24, 2, 2); g.fillRect(26, 24, 2, 2); g.fillRect(21, 29, 6, 1); }, 64);
  const photo = plane(house, .5, .66, mat(0xffffff, { map: hijaT, emis: 0x202020 }), -1.1, 1.7, -4.47);
  const sofa = new THREE.Group(); house.add(sofa); sofa.position.set(-1.0, 0, 1.6); box(sofa, 2.0, .45, .8, mat(0x3a4a5a), 0, .22, 0); box(sofa, 2.0, .55, .2, mat(0x3a4a5a), 0, .6, .4);
  const dad = persona("padre"); house.add(dad);
  const houseLight = (pt = [1.2, 1.3, -2.2], col = 0x9ab8e8) => setWorld({ amb: 0xc0c8dc, sunDir: [-.3, -1, -.3], sunCol: 0x7a88a8, ptPos: pt, ptCol: col, ptFall: .07, fogNear: 7, fogFar: 17, fogCol: 0x06080c });
  const seated = () => { dad.position.set(1.2, -.32, -1.65); dad.rotation.y = Math.PI; still(dad); dad.userData.armL.rotation.x = dad.userData.armR.rotation.x = -1.2; };

  // ================= EL LAGO DE NOCHE (patrullas) =================
  const lake = new THREE.Scene(); lake.background = new THREE.Color(0x03050a);
  flat(lake, 60, 60, mat(0x3a4a38), 0, 0, 0); const moon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), basic(0xe8ecf8)); moon.position.set(-6, 9, -26); lake.add(moon);
  const water = flat(lake, 30, 16, mat(0x0a1a2a, { emis: 0x050c18 }), 0, .03, -12);
  for (let i = 0; i < 26; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(.8 + R(i, .6), 3 + R(i + 1, 2), 6), mat(0x0e1a12)); tr.position.set(R(i + 2, 40) - 20, 1.5, -20 - R(i + 3, 8)); lake.add(tr); }
  const car = new THREE.Group(); lake.add(car); car.position.set(-1.2, 0, -4.2); car.rotation.y = .6;
  box(car, 1.0, .45, 2.0, mat(0x6a6a70), 0, .45, 0); box(car, .9, .4, 1.0, mat(0x5a5a60), 0, .88, -.1);
  const pol = new THREE.Group(); lake.add(pol); pol.position.set(2.2, 0, -2.0); pol.rotation.y = -.5;
  box(pol, 1.0, .45, 2.0, mat(0x1a1a1a), 0, .45, 0); box(pol, .9, .4, 1.0, mat(0xe8e8e8), 0, .88, -.1);
  const sirR = box(pol, .25, .1, .2, glow(0xff2020), -.2, 1.14, -.1), sirB = box(pol, .25, .1, .2, glow(0x2040ff), .2, 1.14, -.1);
  const tapeM = mat(0xf0d020); for (let i = 0; i < 6; i++) box(lake, .04, .8, .04, mat(0x8a8a8a), -3 + i * 1.2, .4, -6.5); box(lake, 6, .05, .02, tapeM, 0, .7, -6.5);
  const lakeLight = t => { const red = Math.floor(t * 4) % 2 === 0; setWorld({ amb: 0xd0d8f0, sunDir: [.2, -1, -.5], sunCol: 0x506080, ptPos: [2.2, 1.6, -2.0], ptCol: red ? 0xff4040 : 0x4060ff, ptFall: .04, fogNear: 6, fogFar: 26, fogCol: 0x03050a });
    sirR.material.uniforms.uEmis.value.setHex(red ? 0xff2020 : 0x300000); sirB.material.uniforms.uEmis.value.setHex(red ? 0x000830 : 0x2040ff); };

  // ================= DATOS =================
  const dataS = new THREE.Scene(); dataS.background = new THREE.Color(0x06080c);
  flat(dataS, 80, 30, mat(0x14161c), 20, 0, 0);
  // 1: tres pantallas flotando
  const screens = new THREE.Group(); dataS.add(screens);
  const lap = new THREE.Group(); screens.add(lap); box(lap, .9, .03, .6, mat(0x8a8a90), 0, 0, 0); const lapLid = new THREE.Group(); lapLid.position.set(0, 0, -.3); lap.add(lapLid); box(lapLid, .9, .58, .03, mat(0x8a8a90), 0, .29, 0); plane(lapLid, .82, .5, scr(ui("chat")), 0, .29, .02); lapLid.rotation.x = -.2;
  const ph = new THREE.Group(); screens.add(ph); box(ph, .3, .58, .03, mat(0x1a1a1a), 0, 0, 0); plane(ph, .26, .52, scr(phoneT("on")), 0, 0, .02);
  const camG = new THREE.Group(); screens.add(camG); box(camG, .5, .3, .3, mat(0xe8e8e8), 0, 0, 0); const lens = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .06, 10), mat(0x101010)); lens.rotation.x = Math.PI / 2; lens.position.z = .17; camG.add(lens); box(camG, .05, .05, .02, glow(0xff2020), .16, .08, .16);
  // 2: el director joven con una cámara y una credencial de oficina
  const dirG = new THREE.Group(); dataS.add(dirG); dirG.position.set(12, 0, 0);
  const dir = persona("director"); dirG.add(dir);
  const tri = new THREE.Group(); dirG.add(tri); tri.position.set(.7, 0, .5); for (const a of [0, 2.1, 4.2]) { const l = box(tri, .03, 1.3, .03, mat(0x2a2a2a), Math.sin(a) * .15, .6, Math.cos(a) * .15); l.rotation.set(Math.cos(a) * .15, 0, -Math.sin(a) * .15); }
  box(tri, .35, .25, .45, mat(0x1a1a1a), 0, 1.35, 0); const lens2 = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .2, 10), mat(0x2a2a2a)); lens2.rotation.x = Math.PI / 2; lens2.position.set(0, 1.35, .3); tri.add(lens2);
  const badgeT = tex(32, g => { g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, 32, 44); g.fillStyle = "#3a6ac8"; g.fillRect(0, 0, 32, 9); g.fillStyle = "#c8c8c8"; g.fillRect(9, 12, 14, 14); g.fillStyle = "#222"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("26", 16, 38); }, 44);
  const badge = plane(dirG, .16, .22, mat(0xffffff, { map: badgeT, emis: 0x404040 }), .12, 1.02, .17);
  // 3: billetes que crecen
  const money = new THREE.Group(); dataS.add(money); money.position.set(24, 0, 0); const billM = mat(0x6ab06a, { emis: 0x1a3a1a });
  const bills = []; for (let i = 0; i < 70; i++) { const b = box(money, .5, .06, .24, billM, ((i * 7) % 5 - 2) * .52, .04 + Math.floor(i / 5) * .062, ((i * 3) % 2) * .28 - .14); bills.push(b); }
  const dataLight = (x = 0) => setWorld({ amb: 0xa0a4b4, sunDir: [-.2, -1, -.4], sunCol: 0xe8ecf4, ptPos: [x, 2.4, 1.6], ptCol: 0xc8d8f0, ptFall: .08, fogNear: 6, fogFar: 18, fogCol: 0x06080c });

  // ================= TOMAS =================
  const hookShot = (lt, total = 4.9) => { houseLight([-3.3, 1.2, -3.4], 0xe8d0a0); dad.visible = false; monM.uniforms.map.value = ui("desk");
    const buzz = Math.sin(T * 50) * .004 * (Math.floor(T * 1.5) % 2); phone.position.x = .12 + buzz;
    const k = easeInOut(clamp(lt / total)); const p = new THREE.Vector3(); night.updateMatrixWorld(); phone.getWorldPosition(p);
    shoot([p.x + lerp(.9, .35, k), p.y + lerp(.9, .45, k), p.z + lerp(1.3, .5, k)], [p.x, p.y, p.z]); return house; };
  const SH = [
    // 0–4,94 · GANCHO: el celular en el velador: 3 llamadas perdidas; en "nada" se apaga
    [0, 4.94, t => { phoneM.uniforms.map.value = phoneT(t > 4.2 ? "off" : "on"); return hookShot(t); }],
    // 4,94–8,62 · el padre en la sala, con el teléfono en la mano, frente a la foto de su hija
    [4.94, 8.62, t => { houseLight([-1.1, 1.8, -3.2], 0xd8c8a8); phoneM.uniforms.map.value = phoneT("off"); dad.visible = true; dad.position.set(-.5, 0, -3.4); look(dad, -1.1, -4.5); still(dad);
      dad.userData.armR.rotation.x = -1.3; dad.userData.face("neutral"); const k = easeInOut(prog(t, 4.94, 3.68)); shoot([lerp(.9, .6, k), lerp(1.6, 1.55, k), lerp(-2.2, -2.6, k)], [-.9, 1.5, -4.2]); return house; }],
    // 8,62–11,12 · "lo único que le queda… es su computador": se sienta; la pantalla le ilumina la cara
    [8.62, 11.12, t => { houseLight(); dad.visible = true; seated(); dad.userData.face("neutral"); monM.uniforms.map.value = ui("desk"); pops.forEach(p => p.visible = false);
      const k = easeInOut(prog(t, 8.62, 2.5)); shoot([lerp(2.6, 1.9, k), lerp(1.8, 1.55, k), lerp(.4, -.7, k)], [1.2, 1.2, -2.6]); return house; }],
    // 11,12–14,47 · "entra a sus redes, a sus chats, a sus videos": las ventanas se abren una sobre otra
    [11.12, 14.47, t => { houseLight(); dad.visible = false; monM.uniforms.map.value = ui("desk"); pops.forEach((p, i) => { const s = easeOut(prog(t, [11.15, 12.3, 13.2][i], .25)); p.visible = s > .01; p.scale.setScalar(Math.max(s, .01)); });
      const k = easeInOut(prog(t, 11.12, 3.35)); shoot([1.2 + lerp(.25, -.1, k), lerp(1.3, 1.24, k), lerp(-1.35, -1.75, k)], [1.2 + lerp(.0, -.05, k), 1.23, -2.78]); return house; }],
    // 14,47–17,25 · "y se da cuenta de que no conocía a su hija": la cara del padre iluminada por la pantalla
    [14.47, 17.25, t => { houseLight([1.2, 1.25, -2.4], 0xa8c8ff); dad.visible = true; seated(); dad.userData.face(t > 15.6 ? "shock" : "neutral");
      const h = new THREE.Vector3(); dad.updateMatrixWorld(); dad.userData.head.getWorldPosition(h); const d = lerp(1.1, .8, easeOut(prog(t, 14.47, 2.7)));
      shoot([h.x + .15, h.y + .25, h.z - d], [h.x, h.y + .22, h.z]); return house; }],
    // 17,25–18,69 · "cada pista que encuentra…": el mapa con la última ubicación
    [17.25, 18.69, t => { houseLight(); dad.visible = false; pops.forEach(p => p.visible = false); monM.uniforms.map.value = ui("map");
      const k = easeOut(prog(t, 17.25, 1.4)); shoot([1.2 + .05, 1.24, lerp(-1.55, -1.85, k)], [1.2 + .05, 1.23, -2.78]); return house; }],
    // 18,69–20,31 · "lo lleva a algo peor": un lago de noche, un auto y patrullas
    [18.69, 20.31, t => { lakeLight(t); const k = easeInOut(prog(t, 18.69, 1.62)); shoot([lerp(2.6, 2.0, k), lerp(1.5, 1.6, k), lerp(2.4, 1.6, k)], [.4, .6, -3.6]); return lake; }],
    // 20,31–24,39 · CTA: el padre solo frente al computador, órbita lenta
    [20.31, 24.39, t => { houseLight(); dad.visible = true; seated(); dad.userData.face("neutral"); monM.uniforms.map.value = ui("chat");
      const a = lerp(2.2, 3.0, easeInOut(prog(t, 20.31, 4.08))); shoot([1.2 + Math.sin(a) * 2.6, 2.0, -2.2 + Math.cos(a) * 2.6], [1.2, 1.1, -2.2]); return house; }],
    // 24,39–29,51 · DATO 1: toda la película pasa en pantallas
    [24.39, 29.51, t => { dataLight(0); const lt = t - 24.39;
      lap.position.set(-.5, 1.0 + Math.sin(t * 1.6) * .05, 0); lap.rotation.y = .5 + lt * .1; ph.position.set(.55, 1.5 + Math.sin(t * 1.9 + 1) * .05, -.2); ph.rotation.y = -.4 - lt * .1; camG.position.set(.1, 2.0 + Math.sin(t * 1.4 + 2) * .05, -.4); camG.rotation.y = .3 - lt * .15;
      [lap, ph, camG].forEach((o, i) => o.visible = t > [25.06, 27.03, 28.82][i] - .5);
      const k = easeInOut(prog(t, 24.39, 5.1)); shoot([lerp(-.4, .3, k), lerp(1.5, 1.6, k), lerp(3.6, 3.0, k)], [0, 1.45, 0]); return dataS; }],
    // 29,51–34,18 · DATO 2: el director de 26 años, con su credencial de oficina
    [29.51, 34.18, t => { dataLight(12); dir.position.set(0, 0, 0); look(dir, .7, .5); dir.rotation.y = .2; still(dir); dir.userData.face(t > 31.6 ? "smile" : "neutral"); dir.userData.armR.rotation.x = -.9;
      const k = easeInOut(prog(t, 29.51, 4.67)); shoot([12 + lerp(-.8, -.3, k), lerp(1.55, 1.45, k), lerp(2.6, 1.6, k)], [12 + .2, 1.25, .2]); return dataS; }],
    // 34,18–38,23 · DATO 3: menos de un millón… y más de setenta
    [34.18, 38.23, t => { dataLight(24); const n = t < 36.2 ? 3 : Math.round(lerp(3, 70, clamp((t - 36.25) / 1.3))); bills.forEach((b, i) => b.visible = i < n);
      const k = easeInOut(prog(t, 34.18, 4.05)); shoot([24 + lerp(.3, 0, k), lerp(.9, 1.9, k), lerp(2.0, 3.6, k)], [24, lerp(.2, .65, k), 0]); return dataS; }],
    // 38,23–41,22 · PLACA: el padre de espaldas frente a la pantalla
    [38.23, 41.22, t => { houseLight(); dad.visible = true; seated(); monM.uniforms.map.value = ui("fotos");
      const k = easeInOut(prog(t, 38.23, 3.0)); shoot([1.2 + lerp(-1.5, -1.2, k), lerp(1.6, 1.5, k), lerp(.2, -.5, k)], [1.2, 1.15, -2.6]); return house; }],
    // 41,22–PL · CIERRE: vuelve el celular con las llamadas perdidas (empalma con el gancho)
    [41.22, PL, t => { phoneM.uniforms.map.value = phoneT("on"); return hookShot(t - 41.22, 6); }],
    [PL, 99, t => { phoneM.uniforms.map.value = phoneT("on"); return hookShot(0); }],
  ];

  const PUNCH = [[.15, .6], [1.7, 2.1], [4.25, 4.7], [7.4, 7.9], [10.05, 10.5], [15.6, 16.1], [18.7, 19.2], [23.65, 24.1], [25.1, 25.6], [29.6, 30.1], [36.25, 36.7], [39.3, 39.8], [43.6, 44.1]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .1 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 4.94, lines: ["NO", "CONTESTA"], accent: true, size: 140 },
    { t0: 15.0, t1: 17.25, lines: ["NO LA", "CONOCÍA"], accent: true, size: 130 },
    { t0: 20.31, t1: 24.39, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 22.39 },
    { t0: 25.06, t1: 29.51, lines: ["TODA EN", "PANTALLAS"], accent: true, size: 120 },
    { t0: 29.6, t1: 34.18, lines: ["DIRECTOR DE 26", "EX GOOGLE"], size: 100 },
    { t0: 34.2, t1: 36.2, lines: ["COSTÓ MENOS", "DE 1 MILLÓN"], size: 105 },
    { t0: 36.2, t1: 38.23, lines: ["RECAUDÓ", "MÁS DE 70"], accent: true, size: 120 },
    { t0: 38.23, t1: 41.22, lines: ["BUSCANDO"], size: 140, sello: "(2018) · EN NETFLIX", selloT: 40.15 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 6).map(x => [x, "drone"]), ...range(4.9, 20.3, 6).map(x => [x, "hum"]), ...range(20.3, 38.2, 6).map(x => [x, "pad"]),
    [0, "heart"], ...range(.1, 3.9, 1.3).map(x => [x, "beep"]), [4.24, "spotoff"],
    ...cuts.filter(c => c > 5 && c < 41).map(c => [c - .08, "whoosh"]),
    [8.7, "type"], [11.15, "pop"], [12.3, "pop"], [13.2, "pop"], [14.2, "impact"], [14.22, "axe"], [15.6, "heart"], [16.2, "heart"],
    [17.3, "beep"], [18.69, "impact"], [18.7, "riser"], [22.4, "pop"], [23.65, "pop"],
    [25.1, "pop"], [27.05, "pop"], [28.85, "shutter"], [29.6, "type"], [31.7, "shutter"], [34.2, "tick"], [36.25, "riser"], [36.3, "applause"],
    [38.3, "impact"], [40.15, "pop"], [41.3, "beep"], [42.6, "beep"], [43.9, "beep"], [PL, "impact"],
  ];

  return {
    dur: DUR,
    voice: VOICE,
    watermark: "Videoclub64",
    subStyle: { y: 1130, size: 92, maxWords: 3 },
    titles: TITLES,
    subs: VOZ.map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .3), s]),
    sfx: SFX,
    update(t) {
      T = t; shake = 0;
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(18.7, 6, .3) + fl(28.85, 8, .25) + fl(31.7, 8, .2);
      const dark = (t >= 14.12 && t < 14.47) ? 1 : 0;
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
