// Videoclub64 · "No mires adentro" — Moon (2009) · 49,5 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (54,9 s).
// audio/voz.wav = pausas recortadas a ~0,17 s (las dramáticas a 0,3–0,4 s) y +8 % de velocidad (48,8 s). Tiempos MEDIDOS sobre voz.wav.
// Urgencia pedida por Jota: sale de Sony One a fin de año.
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const PLATAFORMA = "SONY ONE";
const VOICE = "videos/2026-12-19-moon-teaser/audio/voz.wav";
const VOZ = [
  [0.07, 1.21, "No *mires* adentro…"],
  [1.44, 3.05, "no te va a gustar lo que vas a ver."],
  [3.4, 6.44, "Sam lleva casi *tres años* solo en una base en la *Luna*."],
  [6.68, 7.89, "Su única compañía…"],
  [8.12, 8.82, "es un *robot*."],
  [9.06, 11.06, "Le quedan *dos semanas* para volver a casa."],
  [11.29, 14.12, "Pero un día encuentra un vehículo *chocado* en el polvo…"],
  [14.58, 16.21, "y adentro hay un hombre *herido*."],
  [16.44, 17.51, "Con su *misma cara*."],
  [17.86, 18.39, "¿*Quién* es?"],
  [18.62, 20.49, "¿Y por qué tiene sus mismos *recuerdos*?"],
  [20.72, 22.61, "Esto es *Videoclub64*:"],
  [22.76, 23.78, "joyitas del cine."],
  [23.99, 24.44, "*Sígueme*."],
  [24.79, 25.21, "Un dato:"],
  [25.43, 27.5, "el director es el hijo de *David Bowie*."],
  [27.73, 28.99, "Y era su *primera* película."],
  [29.22, 31.46, "La filmaron en solo *treinta y tres días*…"],
  [31.69, 33.38, "con *cinco millones* de dólares."],
  [33.6, 35.82, "Y la superficie de la Luna no es *digital*:"],
  [36.02, 37.61, "son *maquetas* hechas a mano."],
  [37.84, 39.31, "La película es *Moon*."],
  [39.53, 40.65, "Está en *Sony One*…"],
  [40.86, 42.14, "pero solo hasta *fin de año*."],
  [42.31, 43.13, "Después la *sacan*."],
  [43.35, 46.48, "*Guárdalo* y mándaselo a quien dice que le encanta estar *solo*…"],
  [46.71, 47.15, "y dile:"],
  [47.38, 48.51, "no *mires* adentro."],
];
const PL = 48.62, DUR = 49.5;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  const shoot = (p, l) => { cam.position.set(...p); cam.lookAt(...l); };
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const textT = (lines, { bg = "#111", fg = "#f2f2f2", size = 11, w = 64, h = 32, y0 = 14, lh = 13 } = {}) => tex(w, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${size}px sans-serif`; g.textAlign = "center"; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh)); }, h);

  // ---------- cielo con estrellas y la Tierra ----------
  const starsT = tex(256, (g, s) => { g.fillStyle = "#000"; g.fillRect(0, 0, s, s * 2); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${.3 + R(i, .7)})`; g.fillRect(R(i + 1, s), R(i + 2, s * 2), 1 + (R(i + 3, 1) > .9), 1); } }, 512);
  const earthT = tex(64, (g, s) => { g.fillStyle = "#2a5aa8"; g.fillRect(0, 0, s, s); g.fillStyle = "#4a8a4a"; for (let i = 0; i < 9; i++) g.fillRect(R(i, 56), R(i + 9, 56), 6 + R(i + 3, 12), 4 + R(i + 5, 8)); g.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 14; i++) g.fillRect(R(i + 30, 60), R(i + 40, 60), 8 + R(i, 10), 2); });
  const makeEarth = (parent, r, x, y, z) => { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ map: earthT })); e.position.set(x, y, z); parent.add(e);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 16, 12), basic(0x6ab0ff, .18)); halo.position.copy(e.position); parent.add(halo); return e; };
  const moonT = tex(32, g => { g.fillStyle = "#8a8a88"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 40; i++) { g.fillStyle = R(i, 1) > .5 ? "#7a7a78" : "#9a9a98"; g.fillRect(R(i + 3, 32), R(i + 7, 32), 2 + R(i, 3), 2 + R(i + 1, 3)); } });
  const craters = (parent, n, spread, seed = 0) => { for (let i = 0; i < n; i++) { const r = .6 + R(i + seed, 2.4); const c = new THREE.Mesh(new THREE.TorusGeometry(r, r * .18, 3, 12), mat(0x7a7a78));
    c.rotation.x = -Math.PI / 2; c.scale.z = .5; c.position.set(R(i + seed + 11, spread) - spread / 2, .02, -R(i + seed + 23, spread)); parent.add(c); } };

  // ---------- vehículo lunar ----------
  function makeRover(parent) {
    const g = new THREE.Group(); parent.add(g); const body = mat(0xe8e4d8), dark = mat(0x2a2a2e);
    box(g, 2.0, 1.1, 3.2, body, 0, 1.0, 0); const cab = box(g, 1.9, .5, 1.0, body, 0, 1.75, .6);
    const wind = box(g, 1.7, .7, .06, mat(0x0a0e14, { emis: 0x10161e }), 0, 1.45, 1.62); wind.rotation.x = -.35;
    box(g, 2.1, .14, 3.3, mat(0xd8a020), 0, .48, 0);
    for (const x of [-1.05, 1.05]) for (const z of [-1.1, 1.1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .32, 10), dark); w.rotation.z = Math.PI / 2; w.position.set(x, .42, z); g.add(w); }
    for (const x of [-.7, .7]) box(g, .18, .12, .05, glow(0xfff0c8), x, .9, 1.62);
    const door = new THREE.Group(); door.position.set(1.0, 1.0, -.2); g.add(door); box(door, .06, .9, .9, mat(0xdcd8cc), 0, 0, .45);
    g.userData = { wind, door, cab }; return g;
  }
  const helmet = p => { const h = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 10), basic(0xbfe0ff, .16)); h.position.y = .22; p.userData.head.add(h);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.26, .04, 4, 12), mat(0xd8d4c6)); ring.rotation.x = Math.PI / 2; ring.position.y = -.08; p.userData.head.add(ring);
    box(p, .5, .55, .25, mat(0xd8d4c6), 0, 1.2, -.27); return h; };

  // ================= SUPERFICIE (gancho, giro, revelación, cierre) =================
  const surf = new THREE.Scene(); surf.background = starsT;
  flat(surf, 400, 400, mat(0xffffff, { map: moonT, repeat: 60 }), 0, 0, -100); craters(surf, 40, 60);
  const earthS = makeEarth(surf, 9, -40, 38, -160);
  const rover = makeRover(surf); rover.position.set(0, -.25, 0); rover.rotation.set(.08, -.4, .16);   // chocado, medio enterrado
  for (let i = 0; i < 14; i++) box(surf, .3 + R(i, .5), .2, .3 + R(i + 2, .5), mat(0x7a7a78), R(i + 4, 4) - 2, .05, 1.6 + R(i + 6, 2));
  const injured = persona("sam"); rover.add(injured); injured.position.set(-.2, .35, .6); injured.rotation.set(-.25, 0, .3); const hInj = helmet(injured);
  const cut = box(injured.userData.head, .06, .1, .02, mat(0xa01a1a), .1, .3, .175);
  const walker = persona("sam"); surf.add(walker); helmet(walker);
  const torch = new THREE.Group(); walker.userData.armR.add(torch); torch.position.set(0, -.65, .05);
  box(torch, .07, .07, .22, mat(0x2a2a2a), 0, 0, .05);
  const beamGeo = new THREE.ConeGeometry(.9, 5, 12, 1, true); beamGeo.translate(0, -2.5, 0); beamGeo.rotateX(-Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, basic(0xfff4d8, .12)); torch.add(beam);
  const hookBeam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7, 12, 1, true), basic(0xfff4d8, .1)); hookBeam.rotation.x = Math.PI / 2; surf.add(hookBeam);
  const surfLight = (pt = [2, 2, 5]) => setWorld({ amb: 0x6a6a70, sunDir: [.7, -.5, -.4], sunCol: 0xd8d8e0, ptPos: pt, ptCol: 0xfff0d0, ptFall: .08, fogNear: 40, fogFar: 260, fogCol: 0x000000 });

  // ================= BASE POR FUERA (contexto, CTA, placa) =================
  const outS = new THREE.Scene(); outS.background = starsT;
  flat(outS, 400, 400, mat(0xffffff, { map: moonT, repeat: 60 }), 0, 0, -100); craters(outS, 30, 70, 50);
  const earthO = makeEarth(outS, 7, 18, 30, -120);
  const baseM = mat(0xeeeae0), baseW = tex(32, g => { g.fillStyle = "#eeeae0"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#ffe8b0"; for (let x = 3; x < 32; x += 9) g.fillRect(x, 12, 5, 5); g.fillStyle = "#c8c4b8"; g.fillRect(0, 26, 32, 2); });
  const base = new THREE.Group(); outS.add(base); base.position.set(0, 0, -12);
  box(base, 10, 3, 6, mat(0xffffff, { map: baseW, repeat: 2, emis: 0x2a2418 }), 0, 1.5, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), baseM); dome.position.set(-6, 0, 1); base.add(dome);
  for (const x of [5.5, 7.5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 4, 10), baseM); c.rotation.z = Math.PI / 2; c.position.set(x + 2, 1, 2); base.add(c); }
  box(base, .2, 7, .2, mat(0xb8b4a8), 3, 6.5, -1); const dish = new THREE.Mesh(new THREE.ConeGeometry(1.2, .5, 10, 1, true), mat(0xdedad0, { side: THREE.DoubleSide })); dish.position.set(3, 10, -1); dish.rotation.x = 2.3; base.add(dish);
  const blink = box(base, .3, .3, .3, glow(0xff3020), 3, 10.2, -1);
  box(base, 12, .3, .3, mat(0xd8a020), 0, .2, 3.2);
  const roverO = makeRover(outS); roverO.position.set(6, 0, -4); roverO.rotation.y = -.6;
  const outLight = () => setWorld({ amb: 0x7a7a80, sunDir: [-.6, -.5, -.5], sunCol: 0xe0e0e8, ptPos: [0, 4, -6], ptCol: 0xffe0b0, ptFall: .02, fogNear: 60, fogFar: 300, fogCol: 0x000000 });

  // ================= BASE POR DENTRO =================
  const inS = new THREE.Scene(); inS.background = new THREE.Color(0x08080a);
  const wallT = tex(32, g => { g.fillStyle = "#e8e6e0"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d0cec6"; for (let x = 0; x < 32; x += 16) g.fillRect(x, 0, 1, 32); g.fillRect(0, 22, 32, 1); });
  const iroom = new THREE.Mesh(roomGeo(8, 3.2, 10), mat(0xffffff, { map: wallT, repeat: 3 })); iroom.position.set(0, 1.6, 0); inS.add(iroom);
  flat(inS, 8, 10, mat(0x8a8c90), 0, .01, 0);
  // riel en el techo y el robot
  box(inS, .2, .12, 9, mat(0x9a9a9a), 0, 3.05, 0);
  const robot = new THREE.Group(); inS.add(robot);
  box(robot, .12, .6, .12, mat(0x9a9a9a), 0, 2.7, 0); box(robot, .9, .7, .6, mat(0xf2f0ea), 0, 2.15, 0);
  const smileC = {}; const smileT = k => smileC[k] ??= tex(32, g => { g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(16, 16, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1a1a1a"; g.fillRect(11, 11, 3, 4); g.fillRect(18, 11, 3, 4); g.lineWidth = 2; g.strokeStyle = "#1a1a1a"; g.beginPath();
    if (k === "sad") g.arc(16, 25, 5, Math.PI * 1.15, Math.PI * 1.85); else if (k === "doubt") { g.moveTo(11, 21); g.lineTo(21, 21); } else g.arc(16, 17, 6, Math.PI * .15, Math.PI * .85); g.stroke(); });
  const scrM = mat(0xffffff, { map: smileT("happy"), emis: 0xffffff }); plane(robot, .4, .4, scrM, 0, 2.15, .31);
  const arm = box(robot, .08, .6, .08, mat(0x9a9a9a), .4, 1.7, .2); arm.rotation.z = .4;
  // caminadora
  const tm = new THREE.Group(); inS.add(tm); tm.position.set(-1.6, 0, -1.5);
  const beltT = tex(16, g => { g.fillStyle = "#2a2a2a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#3a3a3a"; g.fillRect(0, 0, 16, 3); });
  const belt = box(tm, .8, .12, 1.8, mat(0xffffff, { map: beltT, repeat: 4 }), 0, .15, 0); box(tm, .08, 1.1, .08, mat(0x6a6a6a), -.4, .6, -.8); box(tm, .08, 1.1, .08, mat(0x6a6a6a), .4, .6, -.8); box(tm, .9, .1, .3, mat(0x6a6a6a), 0, 1.15, -.8);
  // pantalla del mensaje y calendario
  const msgT = tex(64, g => { g.fillStyle = "#1a2a3a"; g.fillRect(0, 0, 64, 32); g.fillStyle = "#e0b090"; g.fillRect(18, 8, 8, 9); g.fillRect(38, 13, 6, 7); g.fillStyle = "#6a4a2a"; g.fillRect(17, 5, 10, 5); g.fillRect(37, 11, 8, 3); g.fillStyle = "#a83a4a"; g.fillRect(16, 17, 12, 15); g.fillStyle = "#4a8ac8"; g.fillRect(36, 20, 10, 12);
    g.fillStyle = "#ff3a3a"; g.beginPath(); g.arc(6, 5, 2, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.font = "6px sans-serif"; g.fillText("REC", 10, 7); }, 32);
  const msg = plane(inS, 1.6, .8, mat(0xffffff, { map: msgT, emis: 0xffffff }), 2.0, 1.6, -4.95);
  const calT = tex(64, g => { g.fillStyle = "#f4f2ea"; g.fillRect(0, 0, 64, 64); g.strokeStyle = "#999"; for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) g.strokeRect(2 + j * 8.6, 8 + i * 9, 8.6, 9);
    g.strokeStyle = "#c02020"; g.lineWidth = 1.5; for (let k = 0; k < 40; k++) { const i = Math.floor(k / 7), j = k % 7; g.beginPath(); g.moveTo(3 + j * 8.6, 9 + i * 9); g.lineTo(10 + j * 8.6, 16 + i * 9); g.moveTo(10 + j * 8.6, 9 + i * 9); g.lineTo(3 + j * 8.6, 16 + i * 9); g.stroke(); }
    g.fillStyle = "#222"; g.font = "bold 7px sans-serif"; g.fillText("14 DÍAS", 20, 6); });
  plane(inS, 1.0, 1.0, mat(0xffffff, { map: calT, emis: 0x3a3a3a }), 3.3, 1.7, -4.95);
  // ventana con la Tierra
  const winEarthT = tex(64, g => { g.fillStyle = "#000"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 30; i++) { g.fillStyle = "#fff"; g.fillRect(R(i, 64), R(i + 3, 64), 1, 1); } g.fillStyle = "#2a5aa8"; g.beginPath(); g.arc(40, 24, 11, 0, Math.PI * 2); g.fill(); g.fillStyle = "#4a8a4a"; g.fillRect(34, 20, 6, 5); g.fillRect(42, 26, 5, 4); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(32, 17, 12, 2); });
  plane(inS, 1.6, 1.6, mat(0xffffff, { map: winEarthT, emis: 0xffffff }), -3.98, 1.7, 1.5, Math.PI / 2);
  const bed = new THREE.Group(); inS.add(bed); bed.position.set(1.8, 0, 2.2); box(bed, 1.0, .5, 2.0, mat(0xd8d8d8), 0, .25, 0); box(bed, .95, .12, 1.9, mat(0xf4f4f4), 0, .56, 0);
  const samA = persona("sam"), samB = persona("sam"); inS.add(samA, samB);
  const band = box(samB.userData.head, .36, .07, .36, mat(0xf4f4f4), 0, .36, 0);
  const inLight = () => setWorld({ amb: 0xb8b8b8, sunDir: [-.2, -1, -.3], sunCol: 0xf0f0f0, ptPos: [0, 2.8, 0], ptCol: 0xfff4e0, ptFall: .1, fogNear: 8, fogFar: 18, fogCol: 0x08080a });

  // ================= DATOS =================
  // dato 1: claqueta y silla de director
  const dirS = new THREE.Scene(); dirS.background = new THREE.Color(0x0a0a0c);
  flat(dirS, 30, 30, mat(0x2a2a2e), 0, 0, 0);
  const chair = new THREE.Group(); dirS.add(chair); box(chair, .7, .06, .55, mat(0x1a1a1a), 0, .7, 0); box(chair, .7, .45, .05, mat(0x1a1a1a), 0, 1.1, -.27);
  for (const x of [-.33, .33]) { const l1 = box(chair, .04, .75, .04, mat(0x8a6a4a), x, .37, .15); l1.rotation.x = .3; const l2 = box(chair, .04, .75, .04, mat(0x8a6a4a), x, .37, -.15); l2.rotation.x = -.3; }
  const chairBackT = textT(["DIRECTOR"], { bg: "#1a1a1a", fg: "#e8e8e8", size: 9, y0: 20 });
  plane(chair, .6, .3, mat(0xffffff, { map: chairBackT }), 0, 1.12, -.30, Math.PI);
  const dir = persona("director"); dirS.add(dir);
  const clapT = textT(["MOON", "DÍA 1"], { size: 10, y0: 13, lh: 12 });
  const clap = new THREE.Group(); dirS.add(clap); box(clap, .5, .36, .03, mat(0xffffff, { map: clapT, emis: 0x404040 }), 0, 0, 0);
  const clapTop = new THREE.Group(); clapTop.position.set(-.25, .2, 0); clap.add(clapTop);
  box(clapTop, .5, .07, .03, mat(0xffffff, { map: tex(16, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#111" : "#eee"; g.fillRect(i * 4, 0, 4, 16); } }) }), .25, .035, 0);
  const spotD = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5, 12, 1, true), basic(0xfff0c8, .1)); spotD.position.set(0, 2.5, 0); dirS.add(spotD);
  const dirLight = () => setWorld({ amb: 0xb0b0b8, sunDir: [.2, -1, -.4], sunCol: 0xffe8c8, ptPos: [.4, 2.6, 2.4], ptCol: 0xfff0d0, ptFall: .08, fogNear: 6, fogFar: 18, fogCol: 0x0a0a0c });
  // dato 2: días y dinero
  const cntS = new THREE.Scene(); cntS.background = new THREE.Color(0x0a0a0c);
  flat(cntS, 30, 30, mat(0x2a2a2e), 0, 0, 0);
  const dayC = {}; const dayT = d => dayC[d] ??= tex(64, g => { g.fillStyle = "#f4f2ea"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#c02020"; g.fillRect(0, 0, 64, 16); g.fillStyle = "#fff"; g.font = "bold 10px sans-serif"; g.textAlign = "center"; g.fillText("DÍA", 32, 12); g.fillStyle = "#1a1a1a"; g.font = "bold 34px sans-serif"; g.fillText(`${d}`, 32, 52); });
  const dayM = mat(0xffffff, { map: dayT(1), emis: 0x404040 }); const dayP = plane(cntS, 1.0, 1.0, dayM, -.5, 1.0, 0);
  const billM = mat(0x6ab06a, { emis: 0x1a3a1a });
  const bills = []; for (let i = 0; i < 30; i++) { const b = box(cntS, .7, .05, .32, billM, .55 + (i % 2) * .05, .03 + i * .035, (i % 3) * .02); bills.push(b); }
  box(cntS, 1.2, .9, .8, mat(0x3a3a40), .7, -.45, 0);
  const cntLight = () => setWorld({ amb: 0x9a9aa0, sunDir: [.2, -1, -.4], sunCol: 0xffe8c8, ptPos: [0, 3, 1.5], ptCol: 0xfff0d0, ptFall: .2, fogNear: 6, fogFar: 18, fogCol: 0x0a0a0c });
  // dato 3: la maqueta sobre la mesa del taller
  const shopS = new THREE.Scene(); shopS.background = new THREE.Color(0x14110e);
  const shopWall = tex(32, g => { g.fillStyle = "#4a4038"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3a322a"; for (let x = 0; x < 32; x += 6) g.fillRect(x, 0, 1, 32); });
  const sroom = new THREE.Mesh(roomGeo(14, 6, 14), mat(0xffffff, { map: shopWall, repeat: 3 })); sroom.position.y = 3; shopS.add(sroom);
  flat(shopS, 14, 14, mat(0x3a3430), 0, .01, 0);
  box(shopS, 3.2, .12, 2.2, mat(0x6a4a2a), 0, .95, 0); for (const [x, z] of [[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]]) box(shopS, .1, .95, .1, mat(0x4a3420), x, .47, z);
  const mini = new THREE.Group(); shopS.add(mini); mini.position.set(0, 1.01, 0);
  flat(mini, 3.0, 2.0, mat(0xffffff, { map: moonT, repeat: 3 }), 0, 0, 0);
  const mc = new THREE.Group(); mini.add(mc); mc.scale.setScalar(.06); craters(mc, 14, 30, 90); mc.position.set(0, 0, .9);
  const miniRover = makeRover(mini); miniRover.scale.setScalar(.09); miniRover.position.set(.2, 0, .1); miniRover.rotation.y = -.5;
  const tech = persona("tecnico"); shopS.add(tech);
  const lampS = box(shopS, .6, .3, .4, glow(0xfff0c8), .8, 2.8, .4);
  const shopLight = () => setWorld({ amb: 0x8a8070, sunDir: [-.3, -1, -.3], sunCol: 0xffe8c0, ptPos: [.4, 2.6, .5], ptCol: 0xffe8c0, ptFall: .3, fogNear: 6, fogFar: 20, fogCol: 0x14110e });

  // ================= TOMAS =================
  const rw = () => { rover.updateMatrixWorld(); const p = new THREE.Vector3(); rover.userData.wind.getWorldPosition(p); return p; };
  const openCab = o => { rover.userData.cab.visible = rover.userData.wind.visible = !o; };
  const hookShot = (lt, k0 = 0) => { openCab(false); surfLight([1.5, 2.4, 6]); walker.visible = false; injured.visible = false; hookBeam.visible = true; const w = rw();
    const k = easeOut(clamp(lt / 3.4 + k0)); const p = [w.x + lerp(3.4, 1.5, k) * .45, w.y + lerp(.5, .2, k), w.z + lerp(3.4, 1.5, k)];
    shoot(p, [w.x, w.y, w.z]); hookBeam.position.set(p[0] + .2, p[1] - .2, p[2] - 3.4); hookBeam.lookAt(w.x, w.y, w.z); hookBeam.rotateX(Math.PI / 2); return surf; };
  const SH = [
    // 0–3,4 · GANCHO: el parabrisas oscuro del vehículo chocado, una linterna lo ilumina; la cámara empuja
    [0, 3.4, t => hookShot(t)],
    // 3,4–6,68 · "tres años solo en una base en la Luna": la base blanca, la Tierra en el cielo negro
    [3.4, 6.68, t => { const lt = t - 3.4; outLight(); blink.visible = Math.floor(t * 2) % 2 === 0;
      const k = easeInOut(lt / 3.28); shoot([lerp(-14, -9, k), lerp(3, 4.5, k), lerp(16, 10, k)], [0, lerp(4, 8, k), -14]); return outS; }],
    // 6,68–9,06 · "su única compañía… es un robot": corre en la caminadora; el robot llega por el riel
    [6.68, 9.06, t => { const lt = t - 6.68; inLight(); samB.visible = false; samA.visible = true;
      samA.position.set(-1.6, .2, -1.4); samA.rotation.y = 0; still(samA); samA.userData.face("neutral"); samA.userData.armL.rotation.x = Math.sin(t * 10) * .7; samA.userData.armR.rotation.x = -Math.sin(t * 10) * .7; samA.position.y = .2 + Math.abs(Math.sin(t * 10)) * .05;
      belt.material.uniforms.uRepeat.value = 4; robot.position.set(0, 0, lerp(-4.6, -1.6, easeInOut(prog(lt, .9, 1.2)))); scrM.uniforms.map.value = smileT("happy");
      const k = easeInOut(lt / 2.38); shoot([lerp(1.6, 1.2, k), 1.8, lerp(3.0, 2.4, k)], [-.9, 1.8, -1.4]); return inS; }],
    // 9,06–11,29 · "le quedan dos semanas para volver a casa": mira el mensaje grabado de su familia
    [9.06, 11.29, t => { const lt = t - 9.06; inLight(); samB.visible = false; samA.visible = true; robot.position.set(0, 0, -.2); scrM.uniforms.map.value = smileT("happy");
      samA.position.set(2.4, 0, -3.2); look(samA, 2.0, -5); still(samA); samA.userData.face("smile");
      const k = easeInOut(lt / 2.23); shoot([lerp(.2, .9, k), 1.6, lerp(-1.0, -1.6, k)], [2.5, 1.6, -4.6]); return inS; }],
    // 11,29–14,58 · GIRO "encuentra un vehículo chocado en el polvo": camina con la linterna hacia el vehículo
    [11.29, 14.58, t => { const lt = t - 11.29; openCab(false); hookBeam.visible = false; injured.visible = true; walker.visible = true;
      const k = easeInOut(lt / 3.29); walker.position.set(lerp(4.5, 2.1, k), 0, lerp(6.5, 2.0, k)); look(walker, 0, 0); still(walker); walker.userData.face("neutral");
      walker.userData.armR.rotation.x = -1.2; walker.userData.armL.rotation.x = Math.sin(t * 6) * .4; surfLight([walker.position.x, 2, walker.position.z]);
      shoot([lerp(7.5, 5.5, k), lerp(2.6, 2.0, k), lerp(9, 6.2, k)], [lerp(2, 1, k), 1.0, lerp(2.5, .8, k)]); return surf; }],
    // 14,58–16,44 · "y adentro hay un hombre herido": por la ventana del vehículo, un hombre con casco, inmóvil
    [14.58, 16.44, t => { const lt = t - 14.58; openCab(true); hookBeam.visible = false; injured.visible = true; walker.visible = true; walker.position.set(2.1, 0, 2.0); look(walker, 0, 0); walker.userData.armR.rotation.x = -1.3;
      surfLight([1.6, 2, 1.8]); injured.userData.face("closed"); rover.userData.door.rotation.y = -easeOut(prog(lt, .1, .8)) * 1.4;
      rover.updateMatrixWorld(); const h = new THREE.Vector3(); injured.userData.head.getWorldPosition(h);
      const k = easeInOut(lt / 1.86); const c = rover.localToWorld(new THREE.Vector3(lerp(.3, .0, k), 1.55, lerp(3.4, 2.5, k))); shoot([c.x, c.y, c.z], [h.x, h.y + .2, h.z]); return surf; }],
    // 16,44–17,15 · WOW "con su misma cara": primerísimo plano de la cara herida
    [16.44, 17.15, t => { openCab(true); surfLight([1.6, 2, 1.8]); hookBeam.visible = false; injured.visible = walker.visible = true; injured.userData.face("closed");
      rover.updateMatrixWorld(); const h = new THREE.Vector3(); injured.userData.head.getWorldPosition(h); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(injured.userData.head.getWorldQuaternion(new THREE.Quaternion()));
      const d = lerp(1.05, .85, prog(t, 16.44, .7)); shoot([h.x + n.x * d, h.y + .22 + n.y * d, h.z + n.z * d], [h.x, h.y + .22, h.z]); return surf; }],
    // 17,15–17,86 · y la misma cara dentro del otro casco, en shock
    [17.15, 17.86, t => { openCab(true); surfLight([3, 2.4, 4]); hookBeam.visible = false; injured.visible = walker.visible = true; walker.position.set(2.1, 0, 2.0); look(walker, 0, 0); walker.userData.face("shock");
      const h = new THREE.Vector3(); walker.updateMatrixWorld(); walker.userData.head.getWorldPosition(h); const dir = new THREE.Vector3(Math.sin(walker.rotation.y), 0, Math.cos(walker.rotation.y));
      const d = lerp(1.1, .9, prog(t, 17.15, .7)); shoot([h.x + dir.x * d, h.y + .22, h.z + dir.z * d], [h.x, h.y + .22, h.z]); return surf; }],
    // 17,86–20,72 · "¿quién es? ¿y por qué tiene sus mismos recuerdos?": los dos, frente a frente, en la base
    [17.86, 20.72, t => { const lt = t - 17.86; inLight(); samA.visible = samB.visible = true; robot.position.set(0, 0, 3.2); scrM.uniforms.map.value = smileT("doubt");
      samB.position.set(1.8, .55, 2.0); samB.rotation.set(0, -Math.PI / 2, 0); still(samB); samB.userData.face("neutral"); samB.userData.armL.rotation.x = samB.userData.armR.rotation.x = -1.3;
      samA.position.set(.4, 0, 2.0); look(samA, 1.8, 2.0); still(samA); samA.userData.face(lt > 1.0 ? "shock" : "neutral"); samB.userData.head.rotation.y = .1;
      const a = lerp(-.4, .35, easeInOut(lt / 2.86)); shoot([1.1 + Math.sin(a) * 4.8, 1.9, 2.0 - Math.cos(a) * 4.8], [1.1, 1.15, 2.0]); return inS; }],
    // 20,72–24,79 · CTA: la base sola, la Tierra azul de fondo; órbita lenta
    [20.72, 24.79, t => { const lt = t - 20.72; outLight(); blink.visible = Math.floor(t * 2) % 2 === 0;
      const a = lerp(.5, -.1, easeInOut(lt / 4.07)); shoot([Math.sin(a) * 24, 6, -12 + Math.cos(a) * 24], [0, 5, -12]); return outS; }],
    // 24,79–29,22 · DATO 1: silla de director, claqueta "DÍA 1"
    [24.79, 29.22, t => { const lt = t - 24.79; dirLight(); dir.position.set(.6, 0, .9); look(dir, 0, 2.5); still(dir); dir.userData.face(lt > 2.6 ? "smile" : "neutral");
      clap.position.set(-.35, 1.35, 1.3); clap.rotation.y = .2; clapTop.rotation.z = lt < 3.2 ? .5 : lt < 3.3 ? lerp(.5, 0, (lt - 3.2) / .1) : 0;
      const k = easeInOut(lt / 4.43); shoot([lerp(-.2, .5, k), lerp(1.5, 1.45, k), lerp(4.8, 4.0, k)], [.15, 1.15, .9]); return dirS; }],
    // 29,22–33,6 · DATO 2: el calendario corre de 1 a 33 y crece la pila de billetes
    [29.22, 33.6, t => { const lt = t - 29.22; cntLight(); const d = Math.max(1, Math.round(lerp(1, 33, clamp(lt / 2.2)))); dayM.uniforms.map.value = dayT(d);
      const n = Math.round(lerp(0, 30, clamp((lt - 2.3) / 1.6))); bills.forEach((b, i) => b.visible = i < n);
      const k = easeInOut(lt / 4.38); shoot([lerp(-.1, .1, k), 1.0, lerp(3.9, 3.4, k)], [.05, .85, 0]); return cntS; }],
    // 33,6–37,84 · DATO 3: parece la Luna… y la cámara se aleja: es una maqueta sobre una mesa
    [33.6, 37.84, t => { const lt = t - 33.6; shopLight(); tech.position.set(-1.9, 0, .4); look(tech, 0, 0); still(tech); tech.userData.armR.rotation.x = -1.0; tech.userData.face("neutral");
      const k = easeInOut(prog(lt, .6, 3.4)); const mp = new THREE.Vector3(.2, 1.06, .1);
      shoot([mp.x + lerp(.35, 2.6, k), mp.y + lerp(.08, 1.6, k), mp.z + lerp(.4, 3.2, k)], [mp.x, mp.y + lerp(.03, .1, k), mp.z]); return shopS; }],
    // 37,84–43,35 · PLACA: la base y la Tierra; título y urgencia
    [37.84, 43.35, t => { const lt = t - 37.84; outLight(); blink.visible = Math.floor(t * 2) % 2 === 0;
      const k = easeInOut(lt / 5.51); shoot([lerp(10, 6, k), lerp(2.5, 3.5, k), lerp(10, 6, k)], [0, lerp(4, 8, k), -14]); return outS; }],
    // 43,35–46,71 · "mándaselo a quien dice que le encanta estar solo": Sam solo frente a la ventana con la Tierra
    [43.35, 46.71, t => { const lt = t - 43.35; inLight(); samB.visible = false; samA.visible = true; robot.position.set(0, 0, 3.5); scrM.uniforms.map.value = smileT("sad");
      samA.position.set(-3.1, 0, 1.5); look(samA, -4, 1.5); still(samA); samA.userData.face("neutral");
      const k = easeInOut(lt / 3.36); shoot([lerp(-.4, -1.2, k), 1.65, lerp(3.2, 2.6, k)], [-3.6, 1.6, 1.5]); return inS; }],
    // 46,71–PL · CIERRE: vuelve el parabrisas oscuro (empalma con el cuadro 1)
    [46.71, PL, t => hookShot(t - 46.71, -.55)],
    [PL, 99, t => hookShot(0)],
  ];

  const PUNCH = [[.2, .7], [4.9, 5.6], [8.2, 8.8], [9.9, 10.6], [12.6, 13.3], [15.4, 16.1], [16.44, 16.9], [17.15, 17.6], [19.6, 20.3], [25.9, 26.6], [30.0, 30.7], [36.1, 36.8], [41.0, 41.8], [47.5, 48.1]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 3.4, lines: ["NO MIRES", "ADENTRO"], accent: true, size: 130 },
    { t0: 9.3, t1: 11.29, lines: ["14 DÍAS", "PARA VOLVER"] },
    { t0: 16.44, t1: 17.86, lines: ["SU MISMA", "CARA"], accent: true, size: 130 },
    { t0: 20.72, t1: 24.79, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 22.76 },
    { t0: 25.43, t1: 29.22, lines: ["HIJO DE", "DAVID BOWIE"], accent: true, size: 110 },
    { t0: 29.5, t1: 33.6, lines: ["33 DÍAS", "5 MILLONES"], accent: true, size: 120 },
    { t0: 36.02, t1: 37.84, lines: ["MAQUETAS,", "NO CGI"], accent: true, size: 120 },
    { t0: 37.84, t1: 40.86, lines: ["MOON"], size: 140, sello: `(2009) · EN ${PLATAFORMA}`, selloT: 39.53 },
    { t0: 40.86, t1: 43.35, lines: ["SOLO HASTA", "FIN DE AÑO"], accent: true, size: 120 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 6).map(x => [x, "drone"]), ...range(3.3, 11.3, 6).map(x => [x, "hum"]), ...range(17.8, 20.7, 6).map(x => [x, "hum"]),
    ...range(20.7, 43.4, 6).map(x => [x, "pad"]),
    [0, "impact"], [0, "breath"], [1.5, "breath"],
    ...cuts.filter(c => Math.abs(c - 11.29) > .1).map(c => [c - .08, "whoosh"]),
    ...range(6.8, 9.0, .3).map(x => [x, "tick"]), [7.7, "hum"], [8.2, "beep"],
    [9.1, "beep"], [9.3, "type"],
    [11.29, "impact"], [11.31, "axe"], [12.0, "breath"], [13.4, "breath"],                         // STING del giro
    [14.7, "hiss"], [15.2, "door"], [16.44, "impact"], [16.5, "heart"], [17.15, "heart"], [17.2, "riser"], [17.86, "heart"], [18.6, "heart"],
    [23.0, "pop"], [24.0, "pop"],
    [28.0, "clap"], [29.3, "riser"], ...range(29.3, 31.5, .12).map(x => [x, "tick"]), ...range(31.6, 33.2, .08).map(x => [x, "page"]),
    [34.2, "riser"], [36.0, "shutter"], [36.2, "impact"],
    [39.6, "pop"], ...range(40.86, 43.3, .5).map(x => [x, "tick"]), [40.9, "beep"],
    [43.4, "hum"], [45.6, "riser"], [46.71, "breath"], [PL, "impact"],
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
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(16.46, 6, .35) + fl(28.05, 8, .25);
      const dark = (t >= 11.29 && t < 11.65 ? 1 : 0);
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
