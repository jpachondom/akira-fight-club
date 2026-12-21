// Videoclub64 · "Lo interrumpió una bomba" — El pianista (2002) · ~65,6 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (76,6 s).
// audio/voz.wav = pausas a ~0,12 s (dramáticas 0,25–0,38 s) y +13 % de velocidad (64,7 s). Tiempos MEDIDOS sobre voz.wav.
// Más largo que los otros shorts porque Jota pidió sumar el llamado a su video largo del canal. Plataforma: D GO (DirecTV).
import { mat, setWorld, tex, box, persona, sepia, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const VOICE = "videos/2026-12-21-pianista-teaser/audio/voz.wav";
const VOZ = [
  [0.08, 2.82, "Estaba tocando el piano *en vivo*, en la radio…"],
  [3.16, 4.4, "cuando cayó una *bomba*."],
  [4.58, 5.21, "*Varsovia*,"],
  [5.39, 6.85, "mil novecientos treinta y nueve."],
  [7.03, 7.75, "Es *pianista*,"],
  [7.93, 8.51, "es *judío*…"],
  [8.69, 10.03, "y la guerra le *quita todo*:"],
  [10.2, 11.65, "su casa, su familia,"],
  [11.82, 12.51, "su *música*."],
  [12.69, 14.67, "Sobrevive *escondido* entre las ruinas…"],
  [15.08, 16.91, "hasta que lo encuentra un *oficial alemán*."],
  [17.09, 18.06, "Y en vez de *matarlo*…"],
  [18.4, 19.26, "le pide que *toque*."],
  [19.43, 20.78, "Con los dedos *congelados*,"],
  [20.96, 22.64, "después de *años* sin tocar un piano."],
  [22.96, 24.75, "Esto es *Videoclub64*:"],
  [24.93, 25.91, "joyitas del cine."],
  [26.09, 26.5, "*Sígueme*."],
  [26.74, 27.16, "Un dato:"],
  [27.34, 28.35, "es una *historia real*."],
  [28.52, 29.82, "La de *Władysław Szpilman*."],
  [30.0, 33.69, "Adrien Brody bajó *trece kilos* y vendió su departamento y su auto…"],
  [33.87, 35.35, "para sentir que lo *perdía todo*."],
  [35.53, 38.88, "Y con este papel se convirtió en el actor *más joven* en ganar el *Óscar*."],
  [39.18, 40.34, "Pero lo más *increíble*:"],
  [40.51, 43.02, "cuando terminó la guerra, volvió a la *misma radio*…"],
  [43.19, 46.5, "y tocó la *misma pieza* de Chopin que la bomba le había interrumpido."],
  [46.83, 52.14, "Si te interesa entender el *contexto histórico* de la película, *curiosidades*, o simplemente ver un pequeño *resumen*…"],
  [52.32, 54.12, "en *mi canal* desmenuzamos la película."],
  [54.3, 56.67, "Entra ya en mi canal, *suscríbete* y dale *like*."],
  [56.99, 58.59, "La película es *El pianista*."],
  [58.77, 60.58, "Está en *D GO*, de DirecTV."],
  [60.87, 62.49, "*Mándaselo* a alguien que toque el piano…"],
  [62.78, 64.57, "y dile que *nunca deje de tocar*."],
];
const PL = 64.72, DUR = 65.6;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  let T = 0, shake = 0;
  const shoot = (p, l) => { const s = shake ? [Math.sin(T * 61) * shake, Math.sin(T * 47) * shake] : [0, 0]; cam.position.set(p[0] + s[0], p[1] + s[1], p[2]); cam.lookAt(l[0] + s[0], l[1] + s[1], l[2]); };
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const S = (c, o = {}) => mat(c, { ...o, sepia: 1 });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const woodT = (a, b) => tex(32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b; for (let y = 0; y < 32; y += 4) g.fillRect(0, y + R(y, 2), 32, 1); });
  const textT = (lines, { bg = "#111", fg = "#f2f2f2", size = 10, w = 64, h = 32, y0 = 14, lh = 12, font = "sans-serif" } = {}) => tex(w, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${size}px ${font}`; g.textAlign = "center"; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh)); }, h);
  const play = (p, t, amp = .12) => { p.userData.armL.rotation.x = -1.15 + Math.sin(t * 11) * amp; p.userData.armR.rotation.x = -1.15 + Math.sin(t * 13 + 1) * amp; };
  const sit = (p, x, z) => { p.position.set(x, -.38, z); p.rotation.y = 0; };

  // ---------- piano de cola (el teclado mira a -z; el pianista se sienta detrás, mirando a cámara) ----------
  const keysT = tex(64, g => { g.fillStyle = "#f2efe4"; g.fillRect(0, 0, 64, 16); g.fillStyle = "#555"; for (let x = 0; x < 64; x += 3) g.fillRect(x, 0, 1, 16); g.fillStyle = "#111"; for (let x = 1; x < 64; x += 3) if (x % 21 !== 7 && x % 21 !== 16) g.fillRect(x + 1, 0, 2, 9); }, 16);
  function makePiano(parent, M = mat) {
    const p = new THREE.Group(); parent.add(p); const blk = M(0x2a2a32), keys = M(0xffffff, { map: keysT });
    box(p, 1.5, .32, 1.8, blk, 0, .86, .15); box(p, 1.5, .1, .3, blk, 0, .76, -.85); box(p, 1.4, .04, .24, keys, 0, .82, -.88);
    for (const [x, z] of [[-.65, -.6], [.65, -.6], [0, .9]]) box(p, .1, .7, .1, blk, x, .35, z);
    const lid = new THREE.Group(); lid.position.set(.75, 1.02, .15); p.add(lid); box(lid, 1.5, .03, 1.8, blk, -.75, 0, 0); lid.rotation.z = .55;
    box(p, .05, .5, .03, blk, .4, 1.25, .5);
    const bench = box(p, .8, .08, .35, blk, 0, .46, -1.5); box(p, .06, .42, .06, blk, -.35, .21, -1.5); box(p, .06, .42, .06, blk, .35, .21, -1.5);
    return p;
  }

  // ================= ESTUDIO DE RADIO (1939 gancho/cierre · 1945 regreso) =================
  const studio = new THREE.Scene(); studio.background = new THREE.Color(0x120e0a);
  const panelT = tex(32, g => { g.fillStyle = "#b89a70"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#a08460"; for (let x = 0; x < 32; x += 8) for (let y = 0; y < 32; y += 8) g.fillRect(x + 1, y + 1, 6, 6); g.fillStyle = "#c8aa80"; for (let x = 0; x < 32; x += 8) for (let y = 0; y < 32; y += 8) g.fillRect(x + 2, y + 2, 2, 2); });
  const sroom = new THREE.Mesh(roomGeo(8, 3.6, 8), mat(0xffffff, { map: panelT, repeat: 4 })); sroom.position.set(0, 1.8, -.5); studio.add(sroom);
  flat(studio, 8, 8, mat(0xffffff, { map: woodT("#6a4424", "#4a2e16"), repeat: 5 }), 0, .01, -.5);
  const sPiano = makePiano(studio); sPiano.rotation.y = Math.PI;   // teclado hacia +z… se gira para que el pianista mire a cámara
  sPiano.rotation.y = 0;
  const pianist = persona("szpilman"); studio.add(pianist);
  const mic = new THREE.Group(); studio.add(mic); mic.position.set(.95, 0, -1.25);
  box(mic, .04, 1.45, .04, mat(0x2a2a2a), 0, .72, 0); box(mic, .3, .03, .3, mat(0x2a2a2a), 0, .02, 0);
  box(mic, .16, .26, .1, mat(0x8a8a8a), 0, 1.5, 0); box(mic, .12, .2, .02, mat(0x3a3a3a), 0, 1.5, .06);
  const onAirOff = textT(["AL AIRE"], { bg: "#3a1010", fg: "#5a2a2a", size: 12, y0: 21 }), onAirOn = textT(["AL AIRE"], { bg: "#e02020", fg: "#fff4e0", size: 12, y0: 21 });
  const onAirM = mat(0xffffff, { map: onAirOff, emis: 0x000000 }); plane(studio, .9, .45, onAirM, -1.15, 1.75, -4.45);
  const lamps = [-1.4, 1.4].map(x => { const g = new THREE.Group(); g.position.set(x, 3.6, -.6); studio.add(g); box(g, .02, .8, .02, mat(0x2a2a2a), 0, -.4, 0); box(g, .4, .2, .4, glow(0xffe0a0), 0, -.9, 0); return g; });
  box(studio, 1.4, 1.2, .3, mat(0x5a3a1e), 2.6, .6, -4.2); box(studio, .8, .1, .5, mat(0x3a3a3a), 2.6, 1.25, -4.1);   // consola de radio
  const dustS = nieve(studio, 260, [4, 3.4, 4], 1.6); const dustSM = studio.children[studio.children.length - 1]; dustSM.material.color.set(0xc8b090);
  const studioLight = (on = 1) => setWorld({ amb: on ? 0xb8a88c : 0x6a6052, sunDir: [-.3, -1, -.5], sunCol: on ? 0xffe8c0 : 0x404050, ptPos: [0, 2.6, -.5], ptCol: on ? 0xffd8a0 : 0x202028, ptFall: .05, fogNear: 7, fogFar: 16, fogCol: 0x120e0a });

  // ================= VARSOVIA EN RUINAS (monocromo cálido) =================
  const ruins = new THREE.Scene(); ruins.background = new THREE.Color(0x6a6258);
  const facadeT = tex(32, g => { g.fillStyle = "#8a8070"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#1a1814"; for (let x = 3; x < 32; x += 10) for (let y = 4; y < 32; y += 11) g.fillRect(x, y, 5, 7); g.fillStyle = "#6a6050"; g.fillRect(0, 30, 32, 2); });
  const rG = new THREE.Group(); ruins.add(rG);
  flat(rG, 80, 80, S(0x6a6050), 0, 0, -20);
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) { const h = 4 + R(i + side * 9, 6), z = -i * 5.2;
    box(rG, 4, h, 4.8, S(0xffffff, { map: facadeT, repeat: 2 }), side * 5, h / 2, z); for (let k = 0; k < 3; k++) box(rG, .8 + R(i + k, 1.2), .6 + R(i + k + 3, 1.5), 4.6, S(0x8a8070), side * 5 + R(i * 3 + k, 3) - 1.5, h + .3, z); }
  for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.6 + R(i, 1.4), .6 + R(i + 1, 1), 5), S(0x7a7060)); c.position.set(R(i + 2, 7) - 3.5, .25, -R(i + 3, 32)); rG.add(c); }
  for (let i = 0; i < 12; i++) box(rG, .5 + R(i, .8), .2, .3, S(0x5a5040), R(i + 5, 6) - 3, .1, -R(i + 7, 20)).rotation.y = R(i, 3);
  const smoke = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.4 + R(i, 1.5), 8, 6), basic(0x4a4640, .35)); s.position.set((i % 2 ? 1 : -1) * (3 + R(i, 3)), 6 + i * .8, -12 - R(i + 1, 14)); ruins.add(s); smoke.push(s); }
  const ruinsLight = () => setWorld({ amb: 0xb0a898, sunDir: [.4, -.7, -.5], sunCol: 0xd8d0c0, ptPos: [0, 3, 0], ptCol: 0xd8c8b0, ptFall: .02, fogNear: 10, fogFar: 40, fogCol: 0x6a6258 });

  // ================= EL DEPARTAMENTO VACÍO (monocromo cálido) =================
  const apt = new THREE.Scene(); apt.background = new THREE.Color(0x1a1612);
  const wallpT = tex(32, g => { g.fillStyle = "#9a8a70"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#8a7a60"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 3, 32); });
  const aroom = new THREE.Mesh(roomGeo(6, 3.2, 6), S(0xffffff, { map: wallpT, repeat: 3 })); aroom.position.y = 1.6; apt.add(aroom);
  flat(apt, 6, 6, S(0xffffff, { map: woodT("#6a4a2a", "#4a3218"), repeat: 4 }), 0, .01, 0);
  plane(apt, 1.0, 1.4, S(0x000000, { emis: 0xd8d0c0 }), 1.6, 1.7, -2.98);
  const famT = tex(64, g => { g.fillStyle = "#d8d0c0"; g.fillRect(0, 0, 64, 48); g.fillStyle = "#3a3028"; g.fillRect(0, 0, 64, 3); g.fillRect(0, 45, 64, 3); g.fillRect(0, 0, 3, 48); g.fillRect(61, 0, 3, 48);
    [[10, 22, 10], [20, 18, 12], [31, 20, 11], [42, 18, 12], [52, 24, 9]].forEach(([x, y, h]) => { g.fillStyle = "#6a6050"; g.fillRect(x - 3, y, 7, h + 12); g.fillStyle = "#a89880"; g.fillRect(x - 2, y - 6, 5, 6); }); }, 48);
  const portrait = plane(apt, 1.0, .75, S(0xffffff, { map: famT }), -1.0, 1.8, -2.97);
  const covered = new THREE.Group(); apt.add(covered); covered.position.set(1.6, 0, -2.4);
  box(covered, 1.4, 1.3, .6, S(0xd8d4c8), 0, .65, 0); box(covered, 1.5, .1, .7, S(0xe0dcd0), 0, 1.32, 0); box(covered, 1.5, .5, .08, S(0xd0ccc0), 0, .25, .32).rotation.x = .1;
  box(apt, .6, .4, .3, S(0x5a3a22), -1.6, .2, -.8); const chair = new THREE.Group(); apt.add(chair); chair.position.set(.2, .25, -1.0); chair.rotation.z = 1.4;
  box(chair, .45, .05, .45, S(0x5a3a22), 0, 0, 0); box(chair, .45, .5, .05, S(0x5a3a22), 0, .25, -.2);
  const aptLight = () => setWorld({ amb: 0xd0c4b0, sunDir: [-.6, -.5, .6], sunCol: 0xd8d0c0, ptPos: [1.6, 1.8, -2.4], ptCol: 0xe0d8c8, ptFall: .1, fogNear: 6, fogFar: 14, fogCol: 0x1a1612 });

  // ================= ESCONDITE EN EL ÁTICO (noche) =================
  const hide = new THREE.Scene(); hide.background = new THREE.Color(0x05070c);
  const hroom = new THREE.Mesh(roomGeo(7, 3, 7), mat(0xffffff, { map: woodT("#3a3a44", "#24242c"), repeat: 3 })); hroom.position.y = 1.5; hide.add(hroom);
  flat(hide, 7, 7, mat(0xffffff, { map: woodT("#3a3630", "#24221e"), repeat: 4 }), 0, .01, 0);
  for (let i = 0; i < 6; i++) { const b = box(hide, .18, .18, 4, mat(0x2a2a30), -2 + i * .8, 2.6 - R(i, .8), 0); b.rotation.x = R(i + 1, .6) - .3; b.rotation.z = R(i + 2, .4) - .2; }
  for (let i = 0; i < 10; i++) box(hide, .4 + R(i, .6), .2 + R(i, .3), .4, mat(0x3a3a3e), R(i + 3, 5) - 2.5, .12, R(i + 4, 5) - 2.5);
  const moonB = new THREE.Mesh(new THREE.CylinderGeometry(.3, .9, 3.2, 10, 1, true), basic(0xa8c0ff, .08)); moonB.position.set(-.6, 1.5, -.6); moonB.rotation.z = .3; hide.add(moonB);
  const flaco = persona("szpilmanFlaco"); hide.add(flaco);
  const officer = persona("oficial"); hide.add(officer);
  const officerCoat = o => box(o, .58, .7, .36, mat(0x5a6050), 0, .5, 0);
  officerCoat(officer);
  const torch = new THREE.Mesh(new THREE.ConeGeometry(.5, 2.6, 12, 1, true).translate(0, -1.3, 0).rotateX(-Math.PI / 2), basic(0xfff0c8, .12)); hide.add(torch);
  const hideLight = (pt) => setWorld({ amb: 0x7a84a8, sunDir: [.3, -1, .2], sunCol: 0x98b0e0, ptPos: pt || [-.6, 2.4, -.6], ptCol: pt ? 0xfff0c8 : 0xa8c0ff, ptFall: .12, fogNear: 5, fogFar: 13, fogCol: 0x05070c });

  // ================= EL PIANO ENTRE LAS RUINAS (luna y nieve) =================
  const pr = new THREE.Scene(); pr.background = new THREE.Color(0x0a0e18);
  const brokeT = tex(32, g => { g.fillStyle = "#4a4a54"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3a3a44"; for (let i = 0; i < 30; i++) g.fillRect(R(i, 32), R(i + 1, 32), 3, 2); g.fillStyle = "#2a2a30"; g.fillRect(0, 24, 32, 8); });
  for (const [x, z, w, d, h] of [[0, -3.6, 8, .4, 3.5], [-3.8, 0, .4, 7, 2.6], [3.8, -1, .4, 5, 1.8]]) box(pr, w, h, d, mat(0xffffff, { map: brokeT, repeat: 2 }), x, h / 2, z);
  for (let i = 0; i < 6; i++) box(pr, .6 + R(i, 1), .4 + R(i + 1, 1.2), .4, mat(0x4a4a54), -3 + i * 1.2, 3.5 + R(i + 2, .6) - .3, -3.6);
  flat(pr, 12, 12, mat(0x5a5a64), 0, .01, 0); for (let i = 0; i < 14; i++) box(pr, .4 + R(i, .8), .2 + R(i + 1, .3), .4 + R(i + 2, .6), mat(0x4a4a52), R(i + 3, 7) - 3.5, .1, R(i + 4, 6) - 2);
  for (let i = 0; i < 4; i++) box(pr, .15, .15, 4, mat(0x2a2a30), -1.5 + i, 3.7, -1.5).rotation.x = .2;
  const ghostPiano = makePiano(pr);
  const flaco2 = persona("szpilmanFlaco"), officer2 = persona("oficial"); pr.add(flaco2, officer2); officerCoat(officer2);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16), basic(0xe8ecf4)); moon.position.set(2.4, 7.5, -14); pr.add(moon);
  const moonBeam = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.6, 5, 12, 1, true), basic(0xb8c8ff, .07)); moonBeam.position.set(0, 2.5, -.2); pr.add(moonBeam);
  const snow = nieve(pr, 600, [10, 6, 10], 1.8);
  const prLight = () => setWorld({ amb: 0xa0acd0, sunDir: [-.3, -1, .4], sunCol: 0xc8d8f8, ptPos: [0, 3.0, .4], ptCol: 0xd8e4ff, ptFall: .03, fogNear: 9, fogFar: 26, fogCol: 0x0a0e18 });

  // ================= DATOS =================
  const dataS = new THREE.Scene(); dataS.background = new THREE.Color(0x0c0a08);
  flat(dataS, 30, 30, mat(0x2a2420), 0, 0, 0);
  // 1: retrato en sepia sobre la tapa de un piano, con una vela
  const photo = new THREE.Group(); dataS.add(photo); photo.position.set(0, 0, 0);
  box(photo, 2.4, .1, 1.2, mat(0x141416), 0, .95, 0);
  const manT = tex(48, g => { g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 48, 64); g.fillStyle = "#4a4034"; g.fillRect(0, 0, 48, 3); g.fillRect(0, 61, 48, 3); g.fillRect(0, 0, 3, 64); g.fillRect(45, 0, 3, 64);
    g.fillStyle = "#2a241e"; g.fillRect(8, 40, 32, 22); g.fillStyle = "#f0e8d8"; g.fillRect(21, 40, 6, 10); g.fillStyle = "#b8a488"; g.fillRect(16, 16, 16, 22); g.fillStyle = "#2a241e"; g.fillRect(16, 12, 16, 6); g.fillRect(16, 12, 5, 10);
    g.fillStyle = "#3a3028"; g.fillRect(19, 25, 3, 2); g.fillRect(26, 25, 3, 2); g.fillRect(21, 32, 6, 1); }, 64);
  const frame = new THREE.Group(); photo.add(frame); frame.position.set(-.2, 1.0, 0); box(frame, .62, .8, .04, mat(0x4a3420), 0, .4, 0); plane(frame, .52, .7, S(0xffffff, { map: manT }), 0, .41, .025); frame.rotation.x = -.12;
  box(photo, .08, .3, .08, mat(0xf0e8d0), .5, 1.15, .1); const flame = box(photo, .04, .08, .04, glow(0xffb040), .5, 1.34, .1);
  // 2: balanza
  const scale = new THREE.Group(); dataS.add(scale); scale.position.set(10, 0, 0);
  box(scale, 1.0, .12, 1.0, mat(0xe8e4dc), 0, .06, 0); box(scale, .8, .02, .6, mat(0x3a3a3a), 0, .13, .1);
  const kgC = {}; const kgT = n => kgC[n] ??= textT([`${n} KG`], { bg: "#1a2a1a", fg: "#70ff90", size: 14, h: 24, y0: 18 });
  const kgM = mat(0xffffff, { map: kgT(70), emis: 0xffffff }); const kgP = flat(scale, .4, .15, kgM, 0, .135, -.33);
  const feet = [-.18, .18].map(x => box(scale, .14, .06, .32, mat(0xd89878), x, .17, .1));
  // 3: auto y edificio con letreros "SE VENDE"
  const sale = new THREE.Group(); dataS.add(sale); sale.position.set(20, 0, 0);
  const saleT = textT(["SE VENDE"], { bg: "#f4f0e4", fg: "#c81e1e", size: 11, y0: 20 });
  const bld = box(sale, 4, 5, 3, mat(0xffffff, { map: tex(32, g => { g.fillStyle = "#c8b8a0"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3a4a5a"; for (let x = 4; x < 32; x += 10) for (let y = 4; y < 32; y += 10) g.fillRect(x, y, 5, 6); }), repeat: 2 }), -1.2, 2.5, -2.5);
  plane(sale, .9, .45, mat(0xffffff, { map: saleT, emis: 0x404040 }), -1.2, 1.9, -.98);
  const car = new THREE.Group(); sale.add(car); car.position.set(1.0, 0, .4); car.rotation.y = -.5;
  box(car, 1.0, .45, 2.0, mat(0x2a5a8a), 0, .45, 0); box(car, .9, .4, 1.0, mat(0x2a5a8a), 0, .88, -.1); box(car, .8, .3, .04, mat(0x1a2a3a), 0, .9, .41);
  plane(car, .5, .25, mat(0xffffff, { map: saleT, emis: 0x404040 }), 0, .92, .435);
  for (const [x, z] of [[-.5, .6], [.5, .6], [-.5, -.6], [.5, -.6]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .12, 10), mat(0x1a1a1a)); w.rotation.z = Math.PI / 2; w.position.set(x, .2, z); car.add(w); }
  flat(sale, 12, 6, mat(0x5a5a5e), 0, .005, 0);
  // 4: estatuilla dorada (genérica) bajo un foco
  const award = new THREE.Group(); dataS.add(award); award.position.set(30, 0, 0);
  const gold = mat(0xd8a830, { emis: 0x3a2808 });
  box(award, .8, .9, .8, mat(0x1a1a1a), 0, .45, 0); const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .2, 12), gold); base.position.y = 1.0; award.add(base);
  box(award, .16, .5, .12, gold, 0, 1.35, 0); box(award, .2, .3, .14, gold, 0, 1.72, 0); box(award, .12, .12, .12, gold, 0, 1.94, 0); box(award, .26, .05, .06, gold, 0, 1.68, .06);
  const spot = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 12, 1, true), basic(0xfff0c8, .09)); spot.position.set(0, 2.7, 0); award.add(spot);
  const dataLight = (px = 0) => setWorld({ amb: 0xb0a490, sunDir: [-.2, -1, -.4], sunCol: 0xffe8c0, ptPos: [px, 2.4, 1.2], ptCol: 0xffe0b0, ptFall: .1, fogNear: 6, fogFar: 18, fogCol: 0x0c0a08 });

  // ================= EL TELEVISOR (llamado al video largo del canal) =================
  const tvS = new THREE.Scene(); tvS.background = new THREE.Color(0x08080a);
  const troom = new THREE.Mesh(roomGeo(6, 3, 6), mat(0xffffff, { map: tex(32, g => { g.fillStyle = "#3a3440"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#332e38"; for (let x = 0; x < 32; x += 6) g.fillRect(x, 0, 2, 32); }), repeat: 3 })); troom.position.set(0, 1.5, 0); tvS.add(troom);
  flat(tvS, 6, 6, mat(0x3a2a20), 0, .01, 0);
  box(tvS, 1.6, .7, .7, mat(0xffffff, { map: woodT("#5a3a20", "#3a2412") }), 0, .35, -1.6);
  const tv = new THREE.Group(); tvS.add(tv); tv.position.set(0, .7, -1.6);
  box(tv, 1.1, .85, .8, mat(0xffffff, { map: woodT("#6a4424", "#4a2e16") }), 0, .43, 0); box(tv, .14, .5, .02, mat(0x2a2a2a), .42, .45, .41);
  for (const x of [-.12, .12]) { const a = box(tv, .02, .5, .02, mat(0x8a8a8a), x, 1.05, 0); a.rotation.z = x * 4; }
  const screenC = {};
  const screenT = k => screenC[k] ??= tex(96, g => { g.fillStyle = "#0e1418"; g.fillRect(0, 0, 96, 72); g.textAlign = "center"; g.fillStyle = "#f0f0f0";
    if (k === "ctx") { g.fillStyle = "#8a8a7a"; g.beginPath(); g.moveTo(30, 18); g.lineTo(62, 14); g.lineTo(70, 40); g.lineTo(44, 52); g.lineTo(26, 40); g.fill(); g.fillStyle = "#e02020"; g.fillRect(48, 30, 4, 4); g.fillStyle = "#f0f0f0"; g.font = "bold 10px sans-serif"; g.fillText("1939", 48, 66); }
    if (k === "cur") { g.font = "bold 44px sans-serif"; g.fillStyle = "#ffd23a"; g.fillText("?", 48, 52); }
    if (k === "res") { g.fillStyle = "#f0f0f0"; for (const x of [30, 50]) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 18, 36); g.lineTo(x, 50); g.fill(); } }
    if (k === "canal") { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, 96, 16); g.fillStyle = "#111"; g.font = "bold 11px sans-serif"; g.fillText("Videoclub64", 48, 12); g.fillStyle = "#c82020"; g.fillRect(36, 26, 24, 18); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(44, 29); g.lineTo(53, 35); g.lineTo(44, 41); g.fill();
      g.fillStyle = "#f0f0f0"; g.font = "bold 9px sans-serif"; g.fillText("EL PIANISTA", 48, 58); g.fillText("VIDEO COMPLETO", 48, 68); }
    if (k === "sub") { g.fillStyle = "#c82020"; g.fillRect(14, 14, 68, 22); g.fillStyle = "#fff"; g.font = "bold 10px sans-serif"; g.fillText("SUSCRÍBETE", 48, 29);
      g.fillStyle = "#f0f0f0"; g.fillRect(38, 50, 6, 12); g.fillRect(45, 48, 14, 14); g.fillRect(48, 40, 5, 9); }
    if (k === "off") { g.fillStyle = "#1a1e22"; g.fillRect(0, 0, 96, 72); }
    g.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < 72; y += 3) g.fillRect(0, y, 96, 1); }, 72);
  const scrM = mat(0xffffff, { map: screenT("ctx"), emis: 0xffffff }); plane(tv, .86, .64, scrM, -.07, .45, .405);
  const tvGlow = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 12, 1, true), basic(0x9ab0d0, .05)); tvGlow.rotation.x = -Math.PI / 2; tvGlow.position.set(0, 1.15, -.1); tvS.add(tvGlow);
  const sofa = new THREE.Group(); tvS.add(sofa); sofa.position.set(0, 0, 1.6); box(sofa, 1.8, .45, .8, mat(0x5a2a2a), 0, .22, 0); box(sofa, 1.8, .55, .2, mat(0x5a2a2a), 0, .6, .4);
  const tvLight = () => setWorld({ amb: 0x6a6878, sunDir: [0, -1, -.3], sunCol: 0x8a90a0, ptPos: [0, 1.2, -.6], ptCol: 0xb8c8f0, ptFall: .15, fogNear: 5, fogFar: 12, fogCol: 0x08080a });

  // ================= TOMAS =================
  const hookShot = (lt, total = 4.5) => { studioLight(1); onAirM.uniforms.map.value = onAirOn; onAirM.uniforms.uEmis.value.setHex(0xffffff); pianist.visible = true;
    sit(pianist, 0, -1.5); still(pianist); play(pianist, T); pianist.userData.face("closed"); pianist.userData.head.rotation.x = .15; dustSM.visible = false;
    lamps.forEach(l => l.rotation.z = 0);
    const k = easeInOut(clamp(lt / total)); shoot([lerp(-.5, -.25, k), lerp(1.95, 1.75, k), lerp(1.7, .9, k)], [0, 1.3, -1.6]); return studio; };
  const SH = [
    // 0–4,58 · GANCHO: toca en vivo en la radio; a los 3,9 s cae la bomba
    [0, 4.58, t => { const sc = hookShot(t); if (t > 3.9) { const u = t - 3.9; shake = .04 * Math.exp(-u * 2); lamps.forEach((l, i) => l.rotation.z = Math.sin(u * 9 + i) * .4 * Math.exp(-u)); dustSM.visible = true; dustS(t, 1.5, [0, 0, -.5]);
      pianist.userData.face("shock"); pianist.userData.head.rotation.x = 0; still(pianist); pianist.userData.armL.rotation.x = pianist.userData.armR.rotation.x = -.6; } return sc; }],
    // 4,58–8,6 · Varsovia, 1939: calle en ruinas, en monocromo
    [4.58, 8.6, t => { ruinsLight(); smoke.forEach((s, i) => s.position.y = 6 + i * .8 + (t - 4.58) * .3);
      const k = easeInOut(prog(t, 4.58, 4.02)); shoot([lerp(.6, -.3, k), lerp(1.4, 2.0, k), lerp(4, -2, k)], [0, lerp(3, 4, k), -22]); return ruins; }],
    // 8,6–12,6 · "le quita todo: su casa, su familia, su música": el departamento vacío
    [8.6, 12.6, t => { aptLight(); const k = easeInOut(prog(t, 8.6, 4.0)); const m = easeInOut(prog(t, 11.6, .9));
      shoot([lerp(-.6, .2, k), 1.6, lerp(2.4, 1.4, k)], [lerp(-1.0, 1.6, m), lerp(1.8, 1.0, m), -2.8]); return apt; }],
    // 12,6–14,72 · escondido entre las ruinas, de noche
    [12.6, 14.72, t => { hideLight(); torch.visible = officer.visible = false; flaco.visible = true; flaco.position.set(-.6, -.35, -.6); flaco.rotation.y = .5; still(flaco); flaco.userData.face("closed");
      flaco.userData.armL.rotation.set(-1.3, 0, .5); flaco.userData.armR.rotation.set(-1.3, 0, -.5); flaco.userData.head.rotation.x = .3;
      const k = easeInOut(prog(t, 12.6, 2.1)); shoot([lerp(1.1, .6, k), lerp(1.3, 1.1, k), lerp(1.8, 1.1, k)], [-.6, .75, -.6]); return hide; }],
    // 15,05–17,05 · "lo encuentra un oficial alemán": una linterna, y el oficial en la puerta
    [14.72, 17.05, t => { hideLight([1.8, 1.6, 1.6]); flaco.visible = officer.visible = torch.visible = true; flaco.position.set(-.6, -.35, -.6); flaco.rotation.y = .5; still(flaco); flaco.userData.face("shock");
      flaco.userData.armL.rotation.set(-1.0, 0, .3); flaco.userData.armR.rotation.set(-1.6, 0, -.2);
      officer.position.set(1.9, 0, 1.7); look(officer, -.6, -.6); still(officer); officer.userData.face("neutral"); officer.userData.armR.rotation.x = -1.2;
      const sw = easeOut(prog(t, 15.05, .7)); torch.position.set(1.8, 1.25, 1.55); torch.lookAt(lerp(1.5, -.6, sw), lerp(.3, .8, sw), lerp(-1.5, -.6, sw));
      const k = easeInOut(prog(t, 15.05, 2.0)); shoot([lerp(.9, .6, k), 1.35, lerp(-2.6, -2.3, k)], [1.5, 1.25, 1.2]); return hide; }],
    // 17,05–18,4 · "y en vez de matarlo…": el piano entre las ruinas; el oficial frente a él
    [17.05, 18.4, t => { prLight(); snow(t, .4, [0, 0, 0]); sit(flaco2, 0, -1.5); still(flaco2); flaco2.userData.face("neutral"); flaco2.userData.head.rotation.x = .2;
      officer2.position.set(1.7, 0, .3); look(officer2, 0, -1.5); still(officer2); officer2.userData.face("neutral");
      const k = easeInOut(prog(t, 17.05, 1.35)); shoot([lerp(-3.3, -3.0, k), 1.75, lerp(2.6, 2.2, k)], [.85, 1.0, -.6]); return pr; }],
    // 18,4–19,43 · "le pide que toque": el oficial, de cerca
    [18.4, 19.43, t => { prLight(); snow(t, .4, [0, 0, 0]); officer2.position.set(1.7, 0, .3); look(officer2, 0, -1.5); still(officer2); officer2.userData.face("neutral"); officer2.userData.armL.rotation.x = -.5;
      const h = new THREE.Vector3(); officer2.updateMatrixWorld(); officer2.userData.head.getWorldPosition(h); const f = new THREE.Vector3(Math.sin(officer2.rotation.y), 0, Math.cos(officer2.rotation.y));
      const d = lerp(1.3, 1.05, prog(t, 18.4, 1.0)); shoot([h.x + f.x * d + .25, h.y + .2, h.z + f.z * d], [h.x, h.y + .2, h.z]); return pr; }],
    // 19,43–20,96 · "con los dedos congelados": las manos tiemblan sobre las teclas
    [19.43, 20.96, t => { prLight(); snow(t, .4, [0, 0, 0]); sit(flaco2, 0, -1.5); still(flaco2); play(flaco2, t * 3, .05); flaco2.userData.face("closed");
      const k = easeOut(prog(t, 19.43, 1.5)); shoot([lerp(1.25, 1.05, k), lerp(1.15, 1.1, k), lerp(-.75, -.95, k)], [0, .86, -.95]); return pr; }],
    // 20,96–22,96 · "después de años sin tocar un piano": toca; el oficial escucha en la sombra
    [20.96, 22.96, t => { prLight(); snow(t, .4, [0, 0, 0]); sit(flaco2, 0, -1.5); still(flaco2); play(flaco2, t); flaco2.userData.face("closed");
      officer2.position.set(1.7, 0, .3); look(officer2, 0, -1.5); still(officer2); officer2.userData.face("neutral");
      const k = easeInOut(prog(t, 20.96, 2.0)); shoot([lerp(2.4, 2.9, k), lerp(1.8, 2.0, k), lerp(1.9, 2.6, k)], [.3, 1.0, -.7]); return pr; }],
    // 22,96–26,7 · CTA: órbita alta sobre el piano entre las ruinas, con nieve
    [22.96, 26.7, t => { prLight(); snow(t, .4, [0, 0, 0]); sit(flaco2, 0, -1.5); still(flaco2); play(flaco2, t); officer2.position.set(1.7, 0, .3); look(officer2, 0, -1.5); still(officer2);
      const a = lerp(-.9, -.2, easeInOut(prog(t, 22.96, 3.74))); shoot([Math.sin(a) * 3.6, 3.0, Math.cos(a) * 3.6 - .5], [0, .9, -.7]); return pr; }],
    // 26,7–30,0 · DATO 1: historia real; el retrato en sepia sobre la tapa de un piano
    [26.7, 30.0, t => { dataLight(0); flame.scale.y = 1 + Math.sin(t * 20) * .2; const k = easeInOut(prog(t, 26.7, 3.3)); shoot([lerp(.5, .1, k), lerp(1.5, 1.45, k), lerp(2.2, 1.4, k)], [-.15, 1.4, 0]); return dataS; }],
    // 30,0–31,9 · DATO 2a: la balanza baja de 70 a 57 kilos
    [30.0, 31.9, t => { dataLight(10); kgM.uniforms.map.value = kgT(Math.round(lerp(70, 57, clamp((t - 30.2) / 1.3))));
      const k = easeOut(prog(t, 30.0, 1.9)); shoot([10 + lerp(.5, .2, k), lerp(1.6, 1.2, k), lerp(1.0, .7, k)], [10, .1, -.15]); return dataS; }],
    // 31,9–35,5 · DATO 2b: el auto y el departamento, "SE VENDE"
    [31.9, 35.5, t => { dataLight(20); const k = easeInOut(prog(t, 31.9, 3.6)); shoot([20 + lerp(3.0, 1.6, k), lerp(1.4, 1.6, k), lerp(4.8, 4.2, k)], [20 + lerp(.6, -.8, k), 1.2, -.3]); return dataS; }],
    // 35,5–39,1 · DATO 3: la estatuilla dorada bajo el foco
    [35.5, 39.1, t => { dataLight(30); award.rotation.y = (t - 35.5) * .35; const k = easeInOut(prog(t, 35.5, 3.6)); shoot([30 + lerp(.3, 0, k), lerp(1.2, 1.7, k), lerp(3.0, 2.1, k)], [30, 1.55, 0]); return dataS; }],
    // 39,1–43,1 · DATO 4: 1945, vuelve al estudio de radio; las luces se encienden
    [39.1, 43.1, t => { const on = t > 41.0; studioLight(on ? 1 : 0); onAirM.uniforms.map.value = onAirOff; onAirM.uniforms.uEmis.value.setHex(0x000000); dustSM.visible = false; lamps.forEach(l => l.rotation.z = 0);
      const k = easeInOut(prog(t, 39.3, 3.0)); pianist.position.set(lerp(2.8, .4, k), 0, lerp(.6, -1.6, k)); look(pianist, lerp(-1, 0, k), lerp(-1.6, -1.7, k)); still(pianist); pianist.userData.face("neutral");
      pianist.userData.armL.rotation.x = Math.sin(t * 6) * .3; pianist.userData.armR.rotation.x = -Math.sin(t * 6) * .3; pianist.rotation.y = lerp(-1.9, -2.4, k);
      shoot([lerp(-2.0, -1.6, k), 1.6, lerp(1.6, 1.0, k)], [pianist.position.x * .7, 1.25, pianist.position.z * .7 - .3]); return studio; }],
    // 43,1–46,75 · "tocó la misma pieza": se sienta, se enciende "AL AIRE"
    [43.1, 46.75, t => { studioLight(1); dustSM.visible = false; lamps.forEach(l => l.rotation.z = 0); const on = t > 43.25; onAirM.uniforms.map.value = on ? onAirOn : onAirOff; onAirM.uniforms.uEmis.value.setHex(on ? 0xffffff : 0);
      sit(pianist, 0, -1.5); still(pianist); play(pianist, t); pianist.userData.face("closed"); pianist.userData.head.rotation.x = .12;
      const k = easeInOut(prog(t, 43.1, 3.65)); shoot([lerp(1.8, 1.3, k), 1.5, lerp(.6, .2, k)], [0, 1.2, -1.5]); return studio; }],
    // 46,75–56,9 · el video largo del canal: un televisor viejo; la cámara se acerca
    [46.75, 56.9, t => { tvLight(); const k = t < 48.6 ? "ctx" : t < 50.4 ? "cur" : t < 52.3 ? "res" : t < 54.3 ? "canal" : "sub"; scrM.uniforms.map.value = screenT(k);
      const z = easeInOut(prog(t, 46.75, 10.1)); shoot([lerp(-.4, 0, z), lerp(1.3, 1.18, z), lerp(1.4, .1, z)], [-.07, 1.15, -1.6]); return tvS; }],
    // 56,9–60,8 · PLACA: el piano entre las ruinas, desde abajo, con la luna detrás
    [56.9, 60.8, t => { prLight(); snow(t, .4, [0, 0, 0]); sit(flaco2, 0, -1.5); still(flaco2); play(flaco2, t); flaco2.userData.face("closed"); officer2.position.set(9, 0, 9);
      const k = easeInOut(prog(t, 56.9, 3.9)); shoot([lerp(-.5, .3, k), lerp(1.4, 1.55, k), lerp(2.4, 1.8, k)], [0, lerp(1.25, 1.4, k), -1.5]); return pr; }],
    // 60,8–PL · CIERRE: vuelve el estudio de radio de 1939 (empalma con el gancho)
    [60.8, PL, t => hookShot(t - 60.8, 6)],
    [PL, 99, t => hookShot(0)],
  ];

  const PUNCH = [[3.95, 4.4], [4.6, 5.1], [11.85, 12.3], [15.1, 15.6], [18.4, 18.9], [24.95, 25.4], [27.4, 27.9], [30.1, 30.6], [36.2, 36.7], [43.25, 43.7], [52.35, 52.8], [54.35, 54.8], [57.0, 57.5], [62.8, 63.3]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .1 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 4.58, lines: ["LO INTERRUMPIÓ", "UNA BOMBA"], accent: true, size: 110 },
    { t0: 4.6, t1: 8.6, lines: ["VARSOVIA, 1939"], size: 100 },
    { t0: 18.4, t1: 22.96, lines: ["LE PIDE", "QUE TOQUE"], accent: true, size: 120 },
    { t0: 22.96, t1: 26.7, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 24.93 },
    { t0: 27.34, t1: 30.0, lines: ["HISTORIA REAL"], accent: true, size: 110 },
    { t0: 30.1, t1: 31.9, lines: ["-13 KILOS"], accent: true, size: 130 },
    { t0: 31.9, t1: 35.5, lines: ["VENDIÓ SU AUTO", "Y SU DEPTO"], size: 105 },
    { t0: 35.6, t1: 39.1, lines: ["EL ÓSCAR", "MÁS JOVEN"], accent: true, size: 120, sello: "29 AÑOS", selloT: 36.6 },
    { t0: 43.25, t1: 46.75, lines: ["LA MISMA", "PIEZA"], accent: true, size: 120 },
    { t0: 47.4, t1: 52.3, lines: ["CONTEXTO", "CURIOSIDADES", "RESUMEN"], size: 92 },
    { t0: 52.32, t1: 54.3, lines: ["VIDEO COMPLETO", "EN MI CANAL"], accent: true, size: 105 },
    { t0: 54.3, t1: 56.9, lines: ["SUSCRÍBETE", "Y DALE LIKE"], accent: true, size: 115 },
    { t0: 56.99, t1: 58.77, lines: ["EL PIANISTA"], size: 130, sello: "(2002)", selloT: 57.4 },
    { t0: 58.77, t1: 60.8, lines: ["EN D GO", "DE DIRECTV"], accent: true, size: 115 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    [0, "piano"], [3.9, "impact"], [3.92, "crash"], [4.6, "siren"], [4.6, "wind"], [8.6, "wind"],
    ...range(4.6, 22.9, 6).map(x => [x, "drone"]),
    ...cuts.filter(c => c > 5 && c < 46).map(c => [c - .08, "whoosh"]),
    [11.9, "creak"], [12.6, "wind"], [14.72, "impact"], [14.74, "axe"], [15.1, "steps"], [15.4, "spot"],
    [17.1, "pianoq"], [18.4, "heart"], [19.0, "heart"], [20.9, "pianoq"], [23.0, "pad"], [24.95, "pop"], [26.1, "pop"],
    [26.8, "page"], [30.2, "beep"], [31.95, "shutter"], [35.6, "applause"], [36.2, "shutter"], [36.6, "pop"],
    [39.2, "door"], [41.0, "spot"], [43.25, "shutter"], [43.4, "piano"], [46.8, "hum"], [46.85, "beep"], [52.35, "pop"], [54.35, "pop"], [55.6, "chime"],
    [57.0, "pad"], [58.8, "pop"], [60.85, "piano"], [PL, "impact"],
  ];

  return {
    dur: DUR,
    voice: VOICE,
    watermark: "Videoclub64",
    subStyle: { y: 1130, size: 88, maxWords: 3 },
    titles: TITLES,
    subs: VOZ.map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .3), s]),
    sfx: SFX,
    update(t) {
      T = t; shake = 0;
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(3.95, 5, .55) + fl(36.25, 8, .3) + fl(37.4, 8, .25);
      const dark = (t >= 4.42 && t < 4.58) || (t >= 14.72 && t < 15.05) ? 1 : 0;
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
