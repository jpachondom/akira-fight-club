// Videoclub64 · "No grites… te queda poco aire" — Oxígeno (Oxygène, 2021) · 48,8 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (54,1 s).
// audio/voz.wav = pausas recortadas a ~0,2 s (las dramáticas a 0,3–0,4 s) y +8 % de velocidad (48,1 s). Tiempos MEDIDOS sobre voz.wav.
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const PLATAFORMA = "NETFLIX";
const VOICE = "videos/2026-12-16-oxigeno-teaser/audio/voz.wav";
const VOZ = [
  [0.08, 1.06, "No *grites*…"],
  [1.31, 2.49, "te queda poco *aire*."],
  [2.84, 5.08, "Una mujer despierta encerrada en una *cápsula*."],
  [5.34, 6.45, "No recuerda cómo *llegó*…"],
  [6.71, 7.79, "ni siquiera su *nombre*."],
  [8.05, 9.54, "Solo le habla la *computadora*."],
  [9.8, 11.65, "Y el *oxígeno* se está acabando."],
  [11.91, 12.65, "Pero lo *peor*…"],
  [12.83, 13.82, "no es el aire…"],
  [14.23, 15.81, "es lo que empieza a *recordar*."],
  [16.06, 17.31, "*Ratones* de laboratorio."],
  [17.56, 18.24, "Un *hospital*."],
  [18.5, 19.1, "Y el aire…"],
  [19.36, 20.35, "sigue *bajando*."],
  [20.69, 22.56, "Esto es *Videoclub64*:"],
  [22.79, 23.87, "joyitas del cine."],
  [24.13, 24.56, "*Sígueme*."],
  [24.92, 25.33, "Un dato:"],
  [25.59, 27.47, "este papel era para *Anne Hathaway*."],
  [27.73, 28.22, "Después,"],
  [28.36, 29.3, "para *Noomi Rapace*."],
  [29.56, 31.34, "Al final lo hizo *Mélanie Laurent*…"],
  [31.6, 33.19, "casi toda la película *sola*,"],
  [33.44, 34.06, "y *acostada*."],
  [34.31, 35.31, "La filmaron en *París*,"],
  [35.46, 36.6, "en plena *pandemia*…"],
  [36.86, 39.19, "entre una ola de contagios y la siguiente."],
  [39.52, 41.13, "La película es *Oxígeno*."],
  [41.39, 42.13, "Está en *Netflix*."],
  [42.39, 44.79, "Mándasela a quien se pone nervioso en lugares *cerrados*…"],
  [45.05, 46.26, "y dile que no *grite*…"],
  [46.6, 47.75, "te queda poco *aire*."],
];
const PL = 47.85, DUR = 48.8;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.02, 900);
  const UP = new THREE.Vector3(0, 1, 0), UPHEAD = new THREE.Vector3(0, 0, -1);
  const shoot = (p, l, up = UP) => { cam.up.copy(up); cam.position.set(...p); cam.lookAt(...l); };
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const textT = (lines, { bg = "#1a1a22", fg = "#f2f2f2", size = 11, w = 64, h = 32, y0 = 14, lh = 13 } = {}) => tex(w, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${size}px sans-serif`; g.textAlign = "center"; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh)); }, h);
  const mask = p => box(p.userData.head, .27, .13, .05, mat(0xf4f6f8, { emis: 0x202428 }), 0, .13, .185); // mascarilla

  // ---------- pantalla de O2 (textura que cambia con el valor) ----------
  const o2Cache = {};
  const o2Tex = v => o2Cache[v] ??= tex(64, g => {
    const red = v <= 30; g.fillStyle = "#04080c"; g.fillRect(0, 0, 64, 32);
    g.fillStyle = red ? "#ff3a2a" : "#4ad0ff"; g.font = "bold 9px sans-serif"; g.textAlign = "left"; g.fillText("O2", 4, 11);
    g.font = "bold 15px sans-serif"; g.textAlign = "right"; g.fillText(`${v}%`, 60, 14);
    g.strokeStyle = g.fillStyle; g.strokeRect(4, 19, 56, 8); g.fillRect(6, 21, 52 * v / 100, 4); }, 32);
  const o2At = t => Math.max(3, Math.round(lerp(38, 4, clamp(t / 47.8))));   // baja durante todo el video

  // ================= LA CÁPSULA =================
  const podS = new THREE.Scene(); podS.background = new THREE.Color(0x020305);
  const padT = tex(32, g => { g.fillStyle = "#dfe6ea"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c4ccd2"; for (let y = 0; y < 32; y += 8) g.fillRect(0, y, 32, 2); for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 2, 32); });
  const floorT = tex(32, g => { g.fillStyle = "#14181e"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#1e242c"; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); });
  flat(podS, 60, 60, mat(0xffffff, { map: floorT, repeat: 30 }), 0, -.62, 0);
  const pod = new THREE.Group(); podS.add(pod);
  box(pod, 1.15, .55, 2.6, mat(0xeef2f4), 0, -.32, 0);                                   // casco blanco
  box(pod, 1.05, .1, 2.45, mat(0xffffff, { map: padT, repeat: 2 }), 0, -.02, 0);         // colchoneta
  const stripM = glow(0x2a9aff);
  for (const x of [-.58, .58]) box(pod, .03, .05, 2.5, stripM, x, -.1, 0);              // franjas de luz
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, 2.5, 14, 1, true, -Math.PI / 2, Math.PI), basic(0x9ad8ff, .14));
  glass.rotation.x = Math.PI / 2; glass.position.y = .03; pod.add(glass);
  const rimM = mat(0xdfe4e8);
  for (const z of [-1.25, 1.25]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.56, .035, 4, 14, Math.PI), rimM); r.position.set(0, .03, z); pod.add(r); }
  // anillo de la computadora (cabecera, dentro del vidrio)
  const ringM = glow(0x3ab8ff);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .018, 4, 18), ringM); ring.position.set(.32, .34, -1.05); ring.rotation.set(.6, -.5, 0); pod.add(ring);
  const ringCore = new THREE.Mesh(new THREE.CircleGeometry(.05, 10), glow(0x1a6aa0)); ringCore.position.copy(ring.position); ringCore.rotation.copy(ring.rotation); pod.add(ringCore);
  // pantalla O2 (al costado de la cabeza)
  const o2M = mat(0xffffff, { map: o2Tex(38), emis: 0xffffff });
  const o2P = plane(pod, .34, .17, o2M, -.34, .3, -.9); o2P.rotation.set(-.5, .6, .2);
  // luces chicas del panel
  const leds = []; for (let i = 0; i < 6; i++) leds.push(box(pod, .03, .03, .02, glow(i % 2 ? 0xff3a2a : 0x40ff80), -.3 + i * .1, -.2, -1.31));
  // la mujer acostada (cabeza hacia -z, cara hacia arriba)
  const liz = persona("liz"); liz.rotation.x = -Math.PI / 2; liz.position.set(0, .2, .92); pod.add(liz);
  // cables en los brazos
  const cableM = mat(0x2a2e34);
  for (const s of [-1, 1]) { const c = box(pod, .02, .02, .9, cableM, s * .26, .2, -.15); c.rotation.x = .2; }
  const FACE = new THREE.Vector3(0, .37, -.82);                                           // centro de la cara (mundo)
  const dust = []; for (let i = 0; i < 40; i++) dust.push(box(podS, .012, .012, .012, glow(0x6a9ac8), 0, 0, 0));
  const podLight = (alarm = 0) => setWorld({ amb: 0x8a8c96, sunDir: [.3, -1, .2], sunCol: 0x6a7a8a, ptPos: [0, 1.1, -.6], ptCol: alarm > .5 ? 0xff7a6a : 0xc8e0f4, ptFall: 1.6, fogNear: 2.5, fogFar: 14, fogCol: 0x020305 });
  // estado común de la cápsula en cada toma
  const podState = (t, { face = "neutral", push = 0, look0 = 0, alarm = false } = {}) => {
    const a = alarm && Math.floor(t * 3) % 2 === 0; podLight(a ? 1 : 0);
    o2M.uniforms.map.value = o2Tex(o2At(t));
    ringM.uniforms.uEmis.value.set(0x3ab8ff).multiplyScalar(.55 + .45 * Math.abs(Math.sin(t * 4)));
    stripM.uniforms.uEmis.value.set(a ? 0xff3a2a : 0x2a9aff);
    leds.forEach((l, i) => l.visible = Math.floor(t * 5 + i * 1.7) % 3 !== 0);
    still(liz); liz.userData.face(face);
    liz.userData.head.rotation.y = look0;
    liz.userData.armL.rotation.x = -.1 - push * (.42 + Math.sin(t * 13) * .08);
    liz.userData.armR.rotation.x = -.1 - push * (.42 + Math.sin(t * 13 + 1) * .08);
    dust.forEach((p, i) => { const k = (t * .05 + R(i, 1)) % 1; p.position.set(R(i + 3, 6) - 3, -.5 + k * 3, R(i + 8, 6) - 3); });
    return podS;
  };

  // ================= LABORATORIO (recuerdo) =================
  const labS = new THREE.Scene(); labS.background = new THREE.Color(0xe8f0f4);
  const labWall = tex(32, g => { g.fillStyle = "#e8eef0"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d4dee2"; g.fillRect(0, 22, 32, 10); });
  const lroom = new THREE.Mesh(roomGeo(8, 3.4, 8), mat(0xffffff, { map: labWall, repeat: 2 })); lroom.position.y = 1.7; labS.add(lroom);
  flat(labS, 8, 8, mat(0xcfd8dc), 0, .01, 0);
  box(labS, 3.4, .08, 1.0, mat(0x5a6670), 0, .95, 0); for (const x of [-1.6, 1.6]) box(labS, .08, .95, .9, mat(0xb8c0c4), x, .47, 0);
  const cageM = mat(0xa8b4bc);
  const cages = [-1.1, 0, 1.1].map(x => { const c = new THREE.Group(); labS.add(c); c.position.set(x, .99, 0);
    box(c, .8, .02, .6, mat(0xc8a870), 0, 0, 0);
    for (const [dx, dz] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) box(c, .02, .4, .02, cageM, dx, .2, dz);
    for (let i = 0; i <= 8; i++) box(c, .006, .4, .006, cageM, -.4 + i * .1, .2, .3);
    return c; });
  const mice = []; for (let i = 0; i < 7; i++) { const m = new THREE.Group(); labS.add(m);
    box(m, .07, .05, .12, mat(0xfafafa, { emis: 0x303030 }), 0, .025, 0); box(m, .05, .04, .05, mat(0xfafafa, { emis: 0x303030 }), 0, .035, .08);
    for (const s of [-1, 1]) box(m, .025, .025, .01, mat(0xf2a0b0), s * .025, .065, .07);
    box(m, .01, .01, .1, mat(0xf2a0b0), 0, .02, -.1); mice.push(m); }
  const lizL = persona("lizLab"); labS.add(lizL);
  const labLight = () => setWorld({ amb: 0xa8b0b6, sunDir: [-.2, -1, -.3], sunCol: 0xf4f8ff, ptPos: [0, 2.6, 1], ptCol: 0xffffff, ptFall: .2, fogNear: 2.5, fogFar: 9, fogCol: 0xf2f8fa });

  // ================= HOSPITAL (recuerdo) =================
  const hosS = new THREE.Scene(); hosS.background = new THREE.Color(0xc8dcd0);
  const hWall = tex(32, g => { g.fillStyle = "#cfe0d4"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#9ab8a4"; g.fillRect(0, 20, 32, 2); g.fillStyle = "#b8ccbe"; g.fillRect(0, 22, 32, 10); });
  const tileT = tex(16, g => { g.fillStyle = "#dfe6e0"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#c4ccc6"; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); });
  const corr = new THREE.Mesh(roomGeo(3.2, 3, 30), mat(0xffffff, { map: hWall, repeat: 6 })); corr.position.set(0, 1.5, -10); hosS.add(corr);
  flat(hosS, 3.2, 30, mat(0xffffff, { map: tileT, repeat: 12 }), 0, .01, -10);
  for (let i = 0; i < 9; i++) { box(hosS, .5, .04, 1.2, glow(0xf4fff8), 0, 2.97, -i * 3.2);
    const s = i % 2 ? 1 : -1; const bed = new THREE.Group(); hosS.add(bed); bed.position.set(s * 1.1, 0, -1.6 - i * 3.2);
    box(bed, .8, .1, 1.8, mat(0xb8c0c4), 0, .55, 0); box(bed, .78, .12, 1.7, mat(0xf4f6f4), 0, .66, 0); box(bed, .78, .5, .06, mat(0xa8b0b4), 0, .85, -.9);
    for (const [dx, dz] of [[-.35, -.8], [.35, -.8], [-.35, .8], [.35, .8]]) box(bed, .04, .55, .04, mat(0x8a9094), dx, .27, dz); }
  const nurse = persona("cientifico"); hosS.add(nurse); mask(nurse);
  const hosLight = () => setWorld({ amb: 0xb8ccbe, sunDir: [0, -1, 0], sunCol: 0xd8f0e0, ptPos: [0, 2.6, -4], ptCol: 0xe8fff0, ptFall: .15, fogNear: 3, fogFar: 22, fogCol: 0xd8ece0 });

  // ================= ESTUDIO (las tres actrices / rodaje) =================
  const setS = new THREE.Scene(); setS.background = new THREE.Color(0x050506);
  flat(setS, 40, 40, mat(0x2a2a2e), 0, 0, 0);
  const sPod = new THREE.Group(); setS.add(sPod);
  box(sPod, 1.15, .55, 2.6, mat(0xeef2f4), 0, .28, 0); box(sPod, 1.05, .1, 2.45, mat(0xffffff, { map: padT, repeat: 2 }), 0, .6, 0);
  const sGlass = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, 2.5, 14, 1, true, -Math.PI / 2, Math.PI), basic(0x9ad8ff, .14));
  sGlass.rotation.x = Math.PI / 2; sGlass.position.y = .63; sPod.add(sGlass);
  for (const x of [-.58, .58]) box(sPod, .03, .05, 2.5, glow(0x2a9aff), x, .5, 0);
  sPod.rotation.y = Math.PI / 2; sPod.position.set(0, 0, -1.6);
  const sLiz = persona("liz"); sLiz.rotation.x = -Math.PI / 2; sLiz.position.set(0, .82, .92); sPod.add(sLiz);
  const acts = ["actrizA", "actrizB", "liz"].map((k, i) => { const p = persona(k); setS.add(p); p.position.set(-1.2 + i * 1.2, 0, .4); p.userData.k = i; return p; });
  const coneGeo = new THREE.ConeGeometry(.75, 4, 12, 1, true); coneGeo.translate(0, -2, 0);
  const beams = acts.map(p => { const b = new THREE.Mesh(coneGeo, basic(0xfff0c8, .13)); b.position.set(p.position.x, 4, p.position.z); setS.add(b); return b; });
  const spots = acts.map(p => { const s = new THREE.Mesh(new THREE.CircleGeometry(.6, 14), basic(0xfff0c8, .25)); s.rotation.x = -Math.PI / 2; s.position.set(p.position.x, .02, p.position.z); setS.add(s); return s; });
  // equipo de rodaje
  const crew = ["tecnico", "mecanico", "kevin", "amir"].map((k, i) => { const p = persona(k); setS.add(p); mask(p); return p; });
  const rig = new THREE.Group(); setS.add(rig);
  for (const a of [0, 2.1, 4.2]) { const l = box(rig, .04, 1.4, .04, mat(0x2a2a2a), Math.sin(a) * .25, .7, Math.cos(a) * .25); l.rotation.set(Math.cos(a) * .18, 0, -Math.sin(a) * .18); }
  box(rig, .4, .3, .55, mat(0x1e1e22), 0, 1.5, 0); const lens = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .3, 8), mat(0x111111)); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.5, .4); rig.add(lens);
  box(rig, .08, .08, .02, glow(0xff2020), .12, 1.68, .28);
  const lamps = [[-2.2, -1.2], [2.2, -1.4]].map(([x, z]) => { const g = new THREE.Group(); setS.add(g); g.position.set(x, 0, z);
    box(g, .05, 2.2, .05, mat(0x2a2a2a), 0, 1.1, 0); const h = box(g, .5, .4, .3, glow(0xfff4d8), 0, 2.3, 0); h.lookAt(0, .5, -1.6); return g; });
  const clapT = textT(["OXÍGENO", "PARÍS · 2020"], { bg: "#111", fg: "#f2f2f2", size: 9, y0: 13, lh: 12 });
  const clap = new THREE.Group(); setS.add(clap);
  box(clap, .42, .3, .03, mat(0xffffff, { map: clapT, emis: 0x404040 }), 0, 0, 0);
  const clapTop = new THREE.Group(); clapTop.position.set(-.21, .16, 0); clap.add(clapTop);
  box(clapTop, .42, .06, .03, mat(0xffffff, { map: tex(16, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#111" : "#eee"; g.fillRect(i * 4, 0, 4, 16); } }) }), .21, .03, 0);
  const setLight = (k = 1) => setWorld({ amb: new THREE.Color(0x6a6a74).multiplyScalar(k).getHex(), sunDir: [.2, -1, -.4], sunCol: 0xd8d0c0, ptPos: [0, 3, 1], ptCol: 0xfff0d0, ptFall: .25, fogNear: 6, fogFar: 22, fogCol: 0x050506 });

  // ================= PARÍS DE NOCHE (2020) =================
  const parS = new THREE.Scene();
  parS.background = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#04060e"); gr.addColorStop(.7, "#18203a"); gr.addColorStop(1, "#3a3050"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  flat(parS, 400, 400, mat(0x1a1c22), 0, 0, 0);
  const winT = tex(32, g => { g.fillStyle = "#3a3a46"; g.fillRect(0, 0, 32, 32); for (let y = 3; y < 32; y += 7) for (let x = 2; x < 32; x += 5) { g.fillStyle = R(x * 7 + y, 1) > .72 ? "#ffd27a" : "#1a1c26"; g.fillRect(x, y, 3, 4); } });
  const roofT = tex(16, g => { g.fillStyle = "#4a5466"; g.fillRect(0, 0, 16, 16); });
  for (let i = 0; i < 46; i++) { const x = R(i, 120) - 60, z = -10 - R(i + 9, 70), h = 5 + R(i + 3, 4), w = 4 + R(i + 5, 4);
    if (Math.abs(x) < 7 && z < -30 && z > -48) continue;
    box(parS, w, h, w * .8, mat(0xffffff, { map: winT, repeat: 2 }), x, h / 2, z); const r = box(parS, w * .9, 1.6, w * .7, mat(0xffffff, { map: roofT }), x, h + .8, z); r.scale.set(1, 1, 1); }
  // torre de hierro (referencia genérica de París)
  const tower = new THREE.Group(); parS.add(tower); tower.position.set(0, 0, -40);
  const latT = tex(16, g => { g.clearRect(0, 0, 16, 16); g.strokeStyle = "#c88a4a"; g.lineWidth = 2; g.strokeRect(1, 1, 14, 14); g.beginPath(); g.moveTo(1, 1); g.lineTo(15, 15); g.moveTo(15, 1); g.lineTo(1, 15); g.stroke(); });
  const towM = mat(0xffffff, { map: latT, emis: 0x6a3a14, repeat: 3, side: THREE.DoubleSide });
  const seg = (rb, rt, h, y) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4, 1, true), towM); c.position.y = y + h / 2; c.rotation.y = Math.PI / 4; tower.add(c); };
  seg(9, 5, 8, 0); box(tower, 11, .8, 11, mat(0x8a5a2a, { emis: 0x4a2a10 }), 0, 8.4, 0); seg(5, 2.6, 10, 8.8); box(tower, 5.6, .6, 5.6, mat(0x8a5a2a, { emis: 0x4a2a10 }), 0, 19, 0);
  seg(2.6, .5, 22, 19.3); box(tower, .4, 3, .4, glow(0xffe0a0), 0, 42.5, 0);
  const beacon = box(tower, .8, .8, .8, glow(0xffffff), 0, 44.3, 0);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 16), basic(0xf4ecd8)); moon.position.set(-28, 46, -120); parS.add(moon);
  const parLight = () => setWorld({ amb: 0x7a7a9a, sunDir: [.4, -.6, -.5], sunCol: 0x6a7aa8, ptPos: [0, 10, -30], ptCol: 0xffb870, ptFall: .002, fogNear: 30, fogFar: 140, fogCol: 0x24283e });

  // ================= TOMAS =================
  const F = FACE;
  const SH = [
    // 0–2,84 · GANCHO: primerísimo plano desde arriba; los ojos se abren de golpe; O2 en la pantalla
    [0, 2.84, t => { const s = podState(t, { face: t < .25 ? "closed" : "shock", look0: t > 1.4 ? Math.sin((t - 1.4) * 5) * .25 : 0 });
      const k = easeOut(t / 2.84); shoot([F.x + lerp(.1, .04, k), F.y + lerp(.95, .66, k), F.z + .12], [F.x - .05, F.y, F.z + .05], UPHEAD); return s; }],
    // 2,84–5,34 · "encerrada en una cápsula": plano general lateral, la cámara se desliza; golpea el vidrio
    [2.84, 5.34, t => { const lt = t - 2.84; const s = podState(t, { face: "shock", push: lt > .4 ? 1 : 0, look0: Math.sin(lt * 3) * .3 });
      const k = easeInOut(lt / 2.5); shoot([lerp(1.5, 1.1, k), lerp(1.9, 1.5, k), lerp(1.4, .3, k)], [0, .25, lerp(-.1, -.5, k)]); return s; }],
    // 5,34–8,05 · "no recuerda cómo llegó… ni su nombre": plano de la cara de lado, mira a todos lados
    [5.34, 8.05, t => { const lt = t - 5.34; const s = podState(t, { face: lt > 1.6 ? "closed" : "neutral", look0: lt < 1.6 ? Math.sin(lt * 4) * .45 : 0 });
      const k = easeInOut(lt / 2.7); shoot([lerp(.42, .3, k), F.y + lerp(.62, .5, k), F.z + lerp(.42, .3, k)], [F.x, F.y, F.z]); return s; }],
    // 8,05–9,8 · "solo le habla la computadora": el anillo de luz que pulsa
    [8.05, 9.8, t => { const lt = t - 8.05; const s = podState(t, { face: "shock" }); const rp = ring.position;
      const k = easeInOut(lt / 1.75); shoot([rp.x + lerp(.45, .3, k), rp.y + lerp(.4, .28, k), rp.z + lerp(.35, .25, k)], [rp.x, rp.y, rp.z]); return s; }],
    // 9,8–11,91 · "el oxígeno se está acabando": la pantalla de O2, primerísimo plano
    [9.8, 11.91, t => { const lt = t - 9.8; const s = podState(t, { face: "shock", alarm: lt > 1.0 }); o2P.updateMatrixWorld();
      const c = new THREE.Vector3(); o2P.getWorldPosition(c); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(o2P.quaternion);
      const d = lerp(.7, .42, easeInOut(lt / 2.1)); shoot([c.x + n.x * d, c.y + n.y * d, c.z + n.z * d], [c.x, c.y, c.z]); return s; }],
    // 11,91–14,23 · GIRO "pero lo peor no es el aire…": negro, y vuelve en la cara de perfil; abre los ojos
    [11.91, 14.23, t => { const lt = t - 11.91; const s = podState(t, { face: lt < 1.2 ? "closed" : "shock", alarm: true });
      const k = easeInOut(lt / 2.3); shoot([F.x - lerp(.38, .26, k), F.y + lerp(.6, .44, k), F.z + .1], [F.x, F.y, F.z], UPHEAD); return s; }],
    // 14,23–16,06 · "es lo que empieza a recordar": destello → laboratorio blanco, la cámara entra
    [14.23, 16.06, t => { const lt = t - 14.23; labLight(); mice.forEach(m => m.visible = false); lizL.position.set(.2, 0, .75); look(lizL, 0, 0); still(lizL); lizL.userData.face("neutral"); lizL.userData.head.rotation.y = Math.sin(lt * 2) * .2;
      const k = easeInOut(lt / 1.83); shoot([lerp(-1.1, -.8, k), 1.45, lerp(-.5, -.2, k)], [.2, 1.25, .75]); return labS; }],
    // 16,06–17,56 · "ratones de laboratorio": los ratones corren en las jaulas
    [16.06, 17.56, t => { const lt = t - 16.06; labLight(); lizL.position.set(.2, 0, 1.0); look(lizL, 0, 0); lizL.userData.armR.rotation.x = -1.1; lizL.userData.face("neutral");
      mice.forEach((m, i) => { m.visible = true; const c = cages[i % 3].position; const a = t * (2 + R(i, 2)) + R(i + 4, 6);
        m.position.set(c.x + Math.sin(a) * .25, c.y + .01, c.z + Math.cos(a * 1.3) * .18); m.rotation.y = a + Math.PI / 2; });
      const k = easeInOut(lt / 1.5); shoot([lerp(-.5, .1, k), lerp(2.5, 2.2, k), 1.35], [lerp(-.4, .1, k), 1.0, -.05]); return labS; }],
    // 17,56–18,5 · "un hospital": pasillo de hospital, la cámara avanza rápido
    [17.56, 18.5, t => { const lt = t - 17.56; hosLight(); nurse.position.set(.5, 0, -8); look(nurse, .5, 0); still(nurse); nurse.userData.face("neutral");
      shoot([0, 1.55, lerp(2, -2.6, lt / .94)], [0, 1.4, -12]); return hosS; }],
    // 18,5–20,69 · WOW "y el aire… sigue bajando": la cámara sube y se aleja; la cápsula queda diminuta en la nada
    [18.5, 20.69, t => { const lt = t - 18.5; const s = podState(t, { face: "shock", push: 1, alarm: true });
      const k = easeInOut(lt / 2.19); const h = lerp(1.2, 16, k ** 1.4); shoot([Math.sin(lt * .5) * h * .08, h, -.6 + h * .12], [0, 0, -.5], UPHEAD); return s; }],
    // 20,69–24,92 · CTA: la cápsula sola, iluminada; órbita lenta
    [20.69, 24.92, t => { const lt = t - 20.69; const s = podState(t, { face: "closed" });
      const a = lerp(-.9, -.3, easeInOut(lt / 4.23)); shoot([Math.sin(a) * 4, 1.6, Math.cos(a) * 4 - .3], [0, -.05, -.2]); return s; }],
    // 24,92–29,56 · "un dato: el papel era para…": tres actrices bajo focos; se apagan una a una
    [24.92, 29.56, t => { const lt = t - 24.92; setLight(.9); sPod.visible = true; sLiz.visible = false; crew.forEach(c => c.visible = false); rig.visible = false; lamps.forEach(l => l.visible = false); clap.visible = false;
      const on = [t < 27.6 ? 1 : Math.max(0, 1 - (t - 27.6) * 3), t < 27.73 ? .35 : t < 29.4 ? 1 : Math.max(0, 1 - (t - 29.4) * 3), t < 29.4 ? .35 : 1];
      if (t < 25.59) { on[0] = .55; on[1] = .55; on[2] = .55; }
      acts.forEach((p, i) => { p.visible = on[i] > .05; p.position.set(-1.2 + i * 1.2, 0, .4); p.rotation.y = 0; still(p); p.userData.face(on[i] > .9 ? "smile" : "neutral");
        beams[i].visible = spots[i].visible = on[i] > .05; beams[i].material.opacity = .13 * on[i]; spots[i].material.opacity = .25 * on[i]; p.scale.setScalar(on[i] < 1 && i < 2 && t > 27.6 ? Math.max(.01, on[i]) : 1); });
      const k = easeInOut(lt / 4.64); shoot([lerp(-.6, .5, k), 1.5, lerp(5.2, 4.2, k)], [lerp(-.4, .4, k), 1.0, 0]); return setS; }],
    // 29,56–31,6 · "al final lo hizo ella": la tercera camina hacia la cápsula
    [29.56, 31.6, t => { const lt = t - 29.56; setLight(1.35); sPod.visible = true; sLiz.visible = false; crew.forEach(c => c.visible = false); rig.visible = false; lamps.forEach(l => l.visible = false); clap.visible = false;
      acts.forEach((p, i) => { p.visible = i === 2; beams[i].visible = spots[i].visible = i === 2; });
      const p = acts[2]; p.scale.setScalar(1); const k = easeInOut(lt / 2.04); p.position.set(lerp(1.2, .3, k), 0, lerp(.4, -.7, k)); look(p, 0, -1.6); p.userData.face("neutral");
      p.userData.armL.rotation.x = Math.sin(lt * 7) * .4; p.userData.armR.rotation.x = -Math.sin(lt * 7) * .4;
      beams[2].position.set(p.position.x, 4, p.position.z); spots[2].position.set(p.position.x, .02, p.position.z); beams[2].material.opacity = .13; spots[2].material.opacity = .25;
      shoot([lerp(.9, .6, k), 1.45, -3.1], [p.position.x, 1.3, p.position.z]); return setS; }],
    // 31,6–34,31 · "casi toda la película sola, y acostada": rodaje alrededor de la cápsula
    [31.6, 34.31, t => { const lt = t - 31.6; setLight(1.1); acts.forEach((p, i) => { p.visible = false; beams[i].visible = spots[i].visible = false; });
      sPod.visible = true; sLiz.visible = true; still(sLiz); sLiz.userData.face(lt > 1.8 ? "closed" : "neutral");
      rig.visible = true; rig.position.set(.2, 0, .2); rig.lookAt(0, 0, -1.6); lamps.forEach(l => l.visible = true); clap.visible = false;
      crew.forEach((c, i) => { c.visible = i < 3; c.position.set([-1.6, 1.2, 1.9][i] ?? 0, 0, [-.2, .6, -2.2][i] ?? 0); look(c, 0, -1.6); still(c); c.userData.face("neutral"); });
      crew[1].userData.armR.rotation.x = -1.2; crew[1].userData.armL.rotation.x = -1.2;
      const k = easeInOut(lt / 2.71); shoot([lerp(-2.8, -2.0, k), lerp(2.6, 2.2, k), lerp(2.8, 2.0, k)], [0, .6, -1.3]); return setS; }],
    // 34,31–36,86 · "la filmaron en París": París de noche, torre al fondo, calles vacías
    [34.31, 36.86, t => { const lt = t - 34.31; parLight(); beacon.visible = Math.floor(t * 2) % 2 === 0;
      const k = easeInOut(lt / 2.55); shoot([lerp(-8, 6, k), lerp(9, 12, k), lerp(40, 30, k)], [0, 18, -40]); return parS; }],
    // 36,86–39,52 · "entre una ola de contagios y la siguiente": equipo con mascarillas, claqueta
    [36.86, 39.52, t => { const lt = t - 36.86; setLight(1.1); acts.forEach((p, i) => { p.visible = false; beams[i].visible = spots[i].visible = false; });
      sPod.visible = true; sLiz.visible = true; still(sLiz); sLiz.userData.face("closed");
      rig.visible = true; rig.position.set(.9, 0, .6); rig.lookAt(0, 0, -1.6); lamps.forEach(l => l.visible = true);
      crew.forEach((c, i) => { c.visible = true; c.position.set([-.4, .5, -1.4, 1.6][i], 0, [.5, .9, -.1, -.4][i]); look(c, 0, -1.6); still(c); c.userData.face("neutral"); });
      const cl = crew[0]; cl.userData.armR.rotation.x = -1.4; cl.userData.armL.rotation.x = -1.4; look(cl, .2, 3);
      clap.visible = true; clap.position.set(-.4, 1.45, .95); clap.rotation.y = 0.15;
      clapTop.rotation.z = lt < .9 ? .5 : lt < 1.0 ? lerp(.5, 0, (lt - .9) / .1) : 0;
      const k = easeInOut(lt / 2.66); shoot([lerp(-.1, -.5, k), 1.5, lerp(2.9, 2.3, k)], [-.35, 1.3, .6]); return setS; }],
    // 39,52–42,39 · "la película es Oxígeno, está en Netflix": la cápsula sola en la oscuridad, alarma
    [39.52, 42.39, t => { const lt = t - 39.52; const s = podState(t, { face: "shock", push: 1, alarm: true });
      const k = easeInOut(lt / 2.87); shoot([lerp(-2.4, -1.7, k), lerp(1.6, 1.4, k), lerp(-2.6, -1.8, k)], [0, .1, -.3]); return s; }],
    // 42,39–45,05 · "mándasela a quien se pone nervioso en lugares cerrados": las manos contra el vidrio, desde arriba
    [42.39, 45.05, t => { const lt = t - 42.39; const s = podState(t, { face: "shock", push: 1, look0: Math.sin(lt * 2) * .2, alarm: true });
      const k = easeInOut(lt / 2.66); shoot([lerp(.7, .5, k), lerp(1.35, 1.1, k), lerp(.5, .2, k)], [0, .3, -.5]); return s; }],
    // 45,05–PL · CIERRE: vuelve al primerísimo plano; los ojos se cierran (empalma con el cuadro 1)
    [45.05, PL, t => { const lt = t - 45.05; const s = podState(t, { face: lt > 1.9 ? "closed" : "shock" });
      const k = easeInOut(lt / 2.8); shoot([F.x + .1, F.y + lerp(1.2, .95, k), F.z + .12], [F.x - .05, F.y, F.z + .05], UPHEAD); return s; }],
    // placa final + LOOP: mismo encuadre del cuadro 1, ojos cerrados
    [PL, 99, t => { const s = podState(0, { face: "closed" }); shoot([F.x + .1, F.y + .95, F.z + .12], [F.x - .05, F.y, F.z + .05], UPHEAD); return s; }],
  ];

  // punch-ins (máx. 1 cada ~3 s) en las palabras fuertes
  const PUNCH = [[0.2, .7], [1.9, 2.5], [4.4, 5.1], [7.2, 7.8], [10.4, 11.6], [12.3, 12.9], [16.06, 16.6], [19.6, 20.3], [26.4, 27.4], [33.5, 34.1], [35.9, 36.6], [40.3, 41.1], [45.6, 46.3]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 2.84, lines: ["NO GRITES"], accent: true, size: 140 },
    { t0: 9.9, t1: 11.91, lines: ["SE ACABA", "EL OXÍGENO"] },
    { t0: 14.4, t1: 16.06, lines: ["LO QUE", "RECUERDA"], accent: true, size: 120 },
    { t0: 20.69, t1: 24.92, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 22.79 },
    { t0: 25.59, t1: 27.6, lines: ["ANNE", "HATHAWAY"], size: 110 },
    { t0: 28.36, t1: 29.4, lines: ["NOOMI", "RAPACE"], size: 110 },
    { t0: 29.56, t1: 31.6, lines: ["MÉLANIE", "LAURENT"], accent: true, size: 110 },
    { t0: 33.44, t1: 34.31, lines: ["ACOSTADA"], accent: true, size: 130 },
    { t0: 34.31, t1: 36.86, lines: ["PARÍS · 2020"], accent: true, size: 120 },
    { t0: 36.86, t1: 39.52, lines: ["EN PLENA", "PANDEMIA"], size: 110 },
    { t0: 39.52, t1: 42.39, lines: ["OXÍGENO"], size: 130, sello: `(2021) · EN ${PLATAFORMA}`, selloT: 41.39 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 6).map(x => [x, "drone"]), ...range(0, 20.6, 6).map(x => [x, "hum"]), ...range(39.4, DUR - 2, 6).map(x => [x, "hum"]),
    ...range(20.7, 39.4, 5).map(x => [x, "pad"]),
    [0, "impact"], [0, "breath"], [.05, "beep"], [.6, "beep"], [1.2, "beep"],
    ...cuts.filter(c => c < 39 || c > 42).map(c => [c - .08, "whoosh"]),
    ...range(3.3, 5.2, .45).map(x => [x, "knock"]),
    [5.4, "breath"], [7.8, "heart"],
    ...range(8.1, 9.7, .55).map(x => [x, "tick"]),
    ...range(10.8, 11.9, .35).map(x => [x, "beep"]),
    [11.91, "impact"], [11.93, "axe"], [12.0, "heart"], [12.7, "heart"], [13.4, "heart"],   // STING del giro
    [14.2, "riser"], [14.23, "impact"], [16.1, "squeak"], [16.6, "squeak"], [17.0, "squeak"], [17.56, "whoosh"],
    [18.5, "breath"], [18.6, "riser"], ...range(18.6, 20.6, .3).map(x => [x, "beep"]), [20.6, "impact"],
    [22.8, "pop"], [24.15, "pop"],
    [25.6, "spot"], [27.6, "spotoff"], [28.4, "spot"], [29.4, "spotoff"], [29.6, "spot"],
    [31.6, "tick"], [33.5, "impact"],
    [34.31, "wind"], [36.86, "type"], [37.76, "clap"], [38.6, "tick"],
    [39.52, "impact"], ...range(39.6, 42.3, .5).map(x => [x, "beep"]), [41.4, "pop"],
    ...range(42.6, 44.9, .5).map(x => [x, "knock"]), [43.4, "breath"], [44.6, "riser"],
    [45.1, "heart"], [45.8, "heart"], [46.5, "breath"], [PL, "impact"],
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
      const flash = fl(14.25, 3, .8) + fl(16.06, 6, .35) + fl(17.56, 6, .35) + fl(37.76, 8, .3);
      const dark = (t >= 11.91 && t < 12.2 ? 1 : 0) + (t >= 11.91 && t < 14.23 ? .15 : 0);
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
