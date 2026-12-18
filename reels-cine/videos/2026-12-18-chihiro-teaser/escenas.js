// Videoclub64 · "No comas nada aquí" — El viaje de Chihiro (2001) · 48,4 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (53,2 s).
// audio/voz.wav = pausas recortadas a ~0,2 s (las dramáticas a 0,3–0,4 s) y +8 % de velocidad (47,7 s). Tiempos MEDIDOS sobre voz.wav.
// Referencias a la película sin copiarla: niña de pelo castaño con polera verde, bruja de cabeza enorme, espíritu negro con máscara blanca.
import { mat, setWorld, tex, box, prism, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const PLATAFORMA = "NETFLIX";
const VOICE = "videos/2026-12-18-chihiro-teaser/audio/voz.wav";
const VOZ = [
  [0.07, 1.55, "No *comas* nada aquí…"],
  [1.8, 3.17, "o te conviertes en *cerdo*."],
  [3.53, 6.18, "Una niña se pierde con sus padres en un pueblo *vacío*."],
  [6.42, 7.62, "Ellos se sientan a *comer*…"],
  [7.86, 9.36, "y se convierten en *cerdos*."],
  [9.73, 11.62, "Pero lo *peor* no son los cerdos…"],
  [12.06, 13.69, "Una bruja le roba su *nombre*."],
  [13.94, 14.68, "Si lo *olvida*…"],
  [14.93, 16.72, "nunca va a poder volver a *casa*."],
  [17.06, 18.66, "Y aparece un mundo *imposible*:"],
  [18.78, 20.51, "un *tren* que avanza sobre el *mar*…"],
  [20.61, 23.56, "y un espíritu *sin cara* que la sigue a todas partes."],
  [23.81, 25.66, "Esto es *Videoclub64*:"],
  [25.84, 26.97, "joyitas del cine."],
  [27.21, 27.67, "*Sígueme*."],
  [28.02, 28.46, "Un dato:"],
  [28.7, 31.87, "*Miyazaki* la hizo pensando en la hija de *diez años* de un amigo."],
  [32.11, 34.71, "Fue la película más *taquillera* de la historia de Japón…"],
  [34.78, 36.55, "durante casi *veinte años*."],
  [36.79, 39.77, "Y fue la primera animada en ganar el *Oso de Oro* de Berlín."],
  [40.01, 42.05, "La película es *El viaje de Chihiro*."],
  [42.29, 43.03, "Está en *Netflix*."],
  [43.27, 44.7, "Mándasela a quien la vio de *niño*…"],
  [44.94, 45.68, "y recuérdale:"],
  [45.96, 47.38, "no *comas* nada aquí."],
];
const PL = 47.5, DUR = 48.4;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 900);
  const shoot = (p, l) => { cam.position.set(...p); cam.lookAt(...l); };
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const walk = (p, t, k = 1) => { p.userData.armL.rotation.x = Math.sin(t * 8) * .5 * k; p.userData.armR.rotation.x = -Math.sin(t * 8) * .5 * k; };
  const skyT = (a, b, c) => tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  const textT = (lines, { bg = "#efe4c8", fg = "#3a2414", size = 11, w = 64, h = 32, y0 = 14, lh = 13 } = {}) => tex(w, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${size}px sans-serif`; g.textAlign = "center"; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh)); }, h);
  const SKY_DUSK = skyT("#2a2050", "#c8604a", "#f2b070"), SKY_NIGHT = skyT("#05060f", "#141a3a", "#2a2448"), SKY_SEA = skyT("#4a7ac8", "#a8c8e8", "#f4e8d8");

  // ---------- materiales comunes ----------
  const woodT = tex(32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${110 + (R(y, 26) | 0)},${62 + (R(y + 3, 14) | 0)},34)`; g.fillRect(0, y, 32, 1); } g.fillStyle = "#4a2a14"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); });
  const stoneT = tex(32, g => { g.fillStyle = "#6e6a64"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#5a5650"; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 1); for (let x = (y / 8) % 2 * 6; x < 32; x += 12) g.fillRect(x, y, 1, 8); } });
  const redWallT = tex(32, g => { g.fillStyle = "#a83a2a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#7a2a1e"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 2, 32); g.fillStyle = "#f2e0b0"; for (let x = 3; x < 32; x += 8) g.fillRect(x, 8, 3, 6); });
  const roofT = tex(16, g => { g.fillStyle = "#2a6a5a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#1e5246"; for (let y = 0; y < 16; y += 3) g.fillRect(0, y, 16, 1); });
  const lanternM = glow(0xff4a2a);
  const lantern = (parent, x, y, z, s = 1) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.16 * s, .16 * s, .32 * s, 8), lanternM); l.position.set(x, y, z); parent.add(l); box(parent, .2 * s, .04 * s, .2 * s, mat(0x1a1a1a), x, y + .18 * s, z); return l; };

  // ---------- cerdo (lo que queda de los padres) ----------
  const pigM = mat(0xf0a0a8, { emis: 0x3a1a1e });
  function makePig(parent, shirt) {
    const g = new THREE.Group(); parent.add(g);
    box(g, 1.0, .85, 1.3, pigM, 0, .75, 0); box(g, 1.02, .4, 1.0, mat(shirt), 0, .95, 0);
    const hd = new THREE.Group(); hd.position.set(0, 1.25, .55); g.add(hd);
    box(hd, .62, .55, .55, pigM, 0, 0, 0); box(hd, .3, .2, .14, mat(0xe07a88), 0, -.05, .32);
    for (const s of [-1, 1]) { box(hd, .05, .05, .02, mat(0x3a1a1a), s * .06, -.05, .4); box(hd, .08, .08, .02, mat(0x1a1010), s * .15, .1, .28); const e = box(hd, .16, .2, .06, pigM, s * .24, .33, -.05); e.rotation.z = s * .4; }
    for (const [x, z] of [[-.35, -.45], [.35, -.45], [-.35, .45], [.35, .45]]) box(g, .22, .4, .22, pigM, x, .2, z);
    g.userData.head = hd; return g;
  }

  // ================= PUEBLO DE LOS PUESTOS (gancho, padres, cerdos, cierre) =================
  const town = new THREE.Scene();
  flat(town, 60, 80, mat(0xffffff, { map: stoneT, repeat: 20 }), 0, 0, -10);
  const winLit = tex(32, g => { g.fillStyle = "#5a3020"; g.fillRect(0, 0, 32, 32); for (let y = 4; y < 32; y += 12) for (let x = 3; x < 32; x += 10) { g.fillStyle = "#ffc870"; g.fillRect(x, y, 6, 6); g.fillStyle = "#5a3020"; g.fillRect(x + 2, y, 1, 6); } });
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const z = 2 - i * 4, h = 3 + R(i * 3 + s, 2.5);
    box(town, 3.2, h, 3.4, mat(0xffffff, { map: i % 2 ? winLit : redWallT, repeat: 1 }), s * 4.4, h / 2, z);
    const rf = prism(town, 3.9, 1.1, 3.8, mat(0xffffff, { map: roofT, repeat: 2 }), s * 4.4, h, z); rf.rotation.y = Math.PI / 2;
    for (let k = 0; k < 3; k++) lantern(town, s * 2.65, 2.5, z - 1.2 + k * 1.2, .9); }
  // túnel rojo al fondo
  const tun = new THREE.Group(); town.add(tun); tun.position.set(0, 0, -30);
  box(tun, 8, 5.5, 3, mat(0xffffff, { map: redWallT, repeat: 2 }), 0, 2.75, 0);
  const tunHole = box(tun, 2.4, 3, .2, mat(0x050505), 0, 1.5, 1.52);
  const trf = prism(tun, 9, 1.8, 3.6, mat(0xffffff, { map: roofT, repeat: 2 }), 0, 5.5, 0); trf.rotation.y = Math.PI / 2;
  // el puesto con la comida
  const stall = new THREE.Group(); town.add(stall);
  box(stall, 3.2, 1.0, 1.0, mat(0xffffff, { map: woodT, repeat: 2 }), 0, .5, 0);
  box(stall, 3.4, .08, 1.2, mat(0x5a3418), 0, 1.04, 0);
  for (const x of [-1.6, 1.6]) box(stall, .12, 2.6, .12, mat(0x3a2012), x, 1.3, -.5);
  box(stall, 3.6, .1, 1.6, mat(0xa83a2a), 0, 2.6, -.1);
  const curtain = []; for (let i = 0; i < 6; i++) curtain.push(box(stall, .5, .45, .03, mat(0x2a3a6a), -1.3 + i * .52, 2.3, .55));
  const foodCols = [0xc86a2a, 0xe0a050, 0x9a4a1e, 0xd8c070, 0xb85a3a, 0xe8d0a0, 0x8a3a1a];
  const plates = []; for (let i = 0; i < 9; i++) { const x = -1.35 + i * .34, z = (i % 2) * .22 - .1;
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .04, 10), mat(0xf4f0e8)); pl.position.set(x, 1.1, z); stall.add(pl);
    const fd = new THREE.Mesh(new THREE.SphereGeometry(.13, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat(foodCols[i % foodCols.length], { emis: new THREE.Color(foodCols[i % foodCols.length]).multiplyScalar(.25).getHex() }));
    fd.position.set(x, 1.12, z); fd.scale.y = .8 + R(i, .6); stall.add(fd); plates.push(fd); }
  const big = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd88a3a, { emis: 0x3a2008 })); big.position.set(.1, 1.12, .3); stall.add(big);
  const steamM = basic(0xffffff, .35);
  const steam = []; for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .08), steamM); stall.add(s); steam.push(s); }
  for (const x of [-1.5, 1.5]) lantern(stall, x, 2.2, .6, 1.3);
  const stools = [-.6, .6].map(x => { const g = new THREE.Group(); stall.add(g); g.position.set(x, 0, 1.0); box(g, .5, .08, .5, mat(0x7a4a24), 0, .6, 0); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) box(g, .05, .6, .05, mat(0x4a2a14), a, .3, b); return g; });
  const papa = persona("papa"), mama = persona("mama"), chi = persona("chihiro"); town.add(papa, mama, chi);
  const pigP = makePig(town, 0xe4dcc4), pigM2 = makePig(town, 0xb89a6a);
  const townLight = (sky) => { town.background = sky;
    setWorld(sky === SKY_DUSK
      ? { amb: 0xa89090, sunDir: [.6, -.5, -.4], sunCol: 0xffa070, ptPos: [0, 2.2, 1.2], ptCol: 0xffa060, ptFall: .25, fogNear: 14, fogFar: 45, fogCol: 0x8a5060 }
      : { amb: 0x7a7090, sunDir: [.3, -1, -.3], sunCol: 0x6a6aa0, ptPos: [0, 2.2, 1.2], ptCol: 0xffa060, ptFall: .2, fogNear: 12, fogFar: 40, fogCol: 0x2a2448 }); };
  const townState = (t, { people = false, pigs = false } = {}) => {
    steam.forEach((s, i) => { const k = (t * .35 + R(i, 1)) % 1; const pl = plates[i % plates.length].position; s.position.set(pl.x + Math.sin(k * 6 + i) * .06, 1.2 + k * 1.1, pl.z); s.scale.setScalar(1 + k * 2); });
    steamM.opacity = .3;
    curtain.forEach((c, i) => c.rotation.x = Math.sin(t * 2 + i) * .12);
    papa.visible = mama.visible = people && !pigs; pigP.visible = pigM2.visible = pigs; chi.visible = people;
    return town;
  };

  // ================= OFICINA DE LA BRUJA =================
  const witchS = new THREE.Scene(); witchS.background = new THREE.Color(0x1a0a08);
  const wallW = tex(32, g => { g.fillStyle = "#6a1a1a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c89a3a"; for (let x = 2; x < 32; x += 8) for (let y = 2; y < 32; y += 8) g.fillRect(x, y, 3, 3); });
  const wroom = new THREE.Mesh(roomGeo(8, 4, 8), mat(0xffffff, { map: wallW, repeat: 3 })); wroom.position.y = 2; witchS.add(wroom);
  flat(witchS, 8, 8, mat(0x3a1a2a), 0, .01, 0);
  const goldM = mat(0xe0b040, { emis: 0x4a3008 });
  const desk = new THREE.Group(); witchS.add(desk); box(desk, 2.4, .9, 1.1, mat(0xffffff, { map: woodT }), 0, .45, 0); box(desk, 2.5, .06, 1.2, goldM, 0, .92, 0);
  for (let i = 0; i < 5; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), goldM); v.position.set(-3 + i * 1.5, 2.8 + R(i, .4), -3.7); witchS.add(v); box(witchS, .3, 1.4, .3, goldM, -3 + i * 1.5, 1.9, -3.7); }
  const bruja = persona("bruja"); witchS.add(bruja); bruja.userData.head.scale.setScalar(2.3);
  box(bruja.userData.head, .3, .2, .3, mat(0xe8e6e0), 0, .62, -.05);                         // moño
  for (const s of [-1, 1]) box(bruja.userData.head, .05, .05, .03, mat(0x40c0a0, { emis: 0x104030 }), s * .19, .08, .1); // aros
  const contractT = textT(["CONTRATO", "", "CHIHIRO"], { size: 8, y0: 10, lh: 10, h: 48 });
  const contract = flat(witchS, .5, .7, mat(0xffffff, { map: contractT, emis: 0x3a3020 }), .2, .96, .3);
  const LET = ["C", "H", "I", "H", "I", "R", "O"].map((c, i) => { const m = plane(witchS, .12, .14, mat(0xffffff, { map: tex(16, g => { g.fillStyle = "#3a2414"; g.font = "bold 14px sans-serif"; g.textAlign = "center"; g.fillText(c, 8, 13); }), emis: 0xc0a060 }), 0, 0, 0); m.userData.i = i; return m; });
  const chiW = persona("chihiro"); witchS.add(chiW);
  const witchLight = () => setWorld({ amb: 0x9a8078, sunDir: [-.3, -1, -.5], sunCol: 0xffc890, ptPos: [0, 2.6, 1.6], ptCol: 0xffd090, ptFall: .2, fogNear: 7, fogFar: 16, fogCol: 0x1a0a08 });

  // ================= CASA DE BAÑOS (puente, CTA, placa) =================
  const bathS = new THREE.Scene();
  const waterBath = flat(bathS, 300, 300, mat(0x2a4a6a, { emis: 0x0a1424 }), 0, -6, 0);
  const winB = tex(32, g => { g.fillStyle = "#8a2a1e"; g.fillRect(0, 0, 32, 32); for (let y = 3; y < 32; y += 8) for (let x = 2; x < 32; x += 5) { g.fillStyle = R(x * 3 + y, 1) > .25 ? "#ffd890" : "#3a1410"; g.fillRect(x, y, 3, 4); } });
  const bath = new THREE.Group(); bathS.add(bath); bath.position.set(0, 0, -16);
  [[14, 6, 10, 0], [11, 5, 8, 6.6], [8, 4.5, 6, 12.1], [5, 4, 4, 17.1]].forEach(([w, h, d, y], i) => {
    box(bath, w, h, d, mat(0xffffff, { map: winB, repeat: 2 + (i < 2 ? 1 : 0), emis: 0x6a4020 }), 0, y + h / 2, 0);
    const rf = prism(bath, w + 2.4, 1.6, d + 2, mat(0xffffff, { map: roofT, repeat: 3 }), 0, y + h, 0); rf.rotation.y = Math.PI / 2; });
  box(bath, 30, 12, 6, mat(0x3a3a40), 0, -6, 0);                                              // cimiento sobre el agua
  for (let i = 0; i < 8; i++) lantern(bath, -6 + i * 1.7, 5.6, 5.4, 1.6);
  const chim = box(bath, 1.4, 9, 1.4, mat(0x8a8a8a), 7.5, 4.5, -3);
  const bsteam = []; for (let i = 0; i < 20; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.8, .8, .8), basic(0xe8e8f0, .22)); bathS.add(s); bsteam.push(s); }
  // puente
  box(bathS, 3.2, .3, 14, mat(0xa83a2a), 0, -.15, -5);
  for (const s of [-1, 1]) { box(bathS, .12, .8, 14, mat(0xc84a2a), s * 1.55, .4, -5); for (let i = 0; i < 6; i++) lantern(bathS, s * 1.55, 1.0, 1 - i * 2.4, .8); }
  const chiB = persona("chihiro"); bathS.add(chiB);
  const bathLight = () => { bathS.background = SKY_NIGHT; setWorld({ amb: 0x7a7090, sunDir: [.3, -1, -.4], sunCol: 0x7a7ab0, ptPos: [0, 4, -8], ptCol: 0xffb070, ptFall: .01, fogNear: 20, fogFar: 80, fogCol: 0x1a1a3a }); };
  const bathState = t => { bsteam.forEach((s, i) => { const k = (t * .12 + R(i, 1)) % 1; s.position.set(7.5 + Math.sin(k * 5 + i) * .8, 9 + k * 10, -19); s.scale.setScalar(1 + k * 3); s.material.opacity = .25 * (1 - k); }); return bathS; };

  // ================= TREN SOBRE EL MAR =================
  const seaS = new THREE.Scene();
  const seaT = tex(32, g => { g.fillStyle = "#7ab0d8"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#a8d0ec"; for (let i = 0; i < 18; i++) g.fillRect(R(i, 32), R(i + 4, 32), 6, 1); });
  const sea = flat(seaS, 600, 600, mat(0xffffff, { map: seaT, repeat: 120, emis: 0x2a4a6a }), 0, 0, 0);
  const rail = box(seaS, 600, .02, .9, mat(0x6a8aa8, { emis: 0x1a2a3a }), 0, -.01, 0);
  const isles = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); seaS.add(g); g.position.set(-60 + i * 26, 0, -40 - R(i, 30));
    box(g, 3, 3 + R(i, 3), 3, mat(0xe8e0d0), 0, 2, 0); const rf = prism(g, 4, 1.2, 4, mat(0xffffff, { map: roofT }), 0, 4 + R(i, 3), 0); rf.rotation.y = Math.PI / 2; isles.push(g); }
  const trainBodyT = tex(32, g => { g.fillStyle = "#8a2a2a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#e8d8b0"; g.fillRect(0, 22, 32, 2); for (let x = 2; x < 32; x += 6) { g.fillStyle = "#fff0c0"; g.fillRect(x, 6, 4, 10); } });
  const train = new THREE.Group(); seaS.add(train);
  [0, 5.3].forEach(dx => { box(train, 5, 1.6, 1.4, mat(0xffffff, { map: trainBodyT, repeat: 2, emis: 0x2a1010 }), dx, 1.1, 0); box(train, 5.1, .2, 1.5, mat(0x5a5a5a), dx, 2.0, 0);
    for (const x of [-1.8, 1.8]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .12, 8), mat(0x222222)); w.rotation.x = Math.PI / 2; w.position.set(dx + x, .3, s * .62); train.add(w); } });
  const trainRefl = []; train.children.slice(0).forEach(c => { if (c.geometry?.type === "BoxGeometry" && c.position.y > 1) { const r = c.clone(); r.material = basic(0x6a2a2a, .25); r.position.y = -c.position.y; train.add(r); trainRefl.push(r); } });
  const seaLight = () => { seaS.background = SKY_SEA; setWorld({ amb: 0xc8c0c0, sunDir: [-.5, -.6, -.6], sunCol: 0xfff0d8, ptPos: [0, 4, 4], ptCol: 0x000000, ptFall: .1, fogNear: 30, fogFar: 160, fogCol: 0xe8e0d8 }); };

  // ---------- dentro del vagón ----------
  const carS = new THREE.Scene(); carS.background = new THREE.Color(0x0a0a10);
  const croom = new THREE.Mesh(roomGeo(2.4, 2.2, 7), mat(0xffffff, { map: woodT, repeat: 3 })); croom.position.set(0, 1.1, 0); carS.add(croom);
  for (let i = 0; i < 4; i++) plane(carS, 1.0, .8, mat(0x000000, { emis: 0x8ab8e0 }), 1.19, 1.4, -2.4 + i * 1.6, -Math.PI / 2);
  for (let i = 0; i < 4; i++) plane(carS, 1.0, .8, mat(0x000000, { emis: 0x8ab8e0 }), -1.19, 1.4, -2.4 + i * 1.6, Math.PI / 2);
  const seat = box(carS, .7, .45, 5.6, mat(0x8a2a3a), -.85, .22, 0); box(carS, .15, .8, 5.6, mat(0x8a2a3a), -1.12, .7, 0);
  const chiC = persona("chihiro"); carS.add(chiC);
  // espíritu: túnica negra + máscara blanca
  const spirit = new THREE.Group(); carS.add(spirit);
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(.24, .42, 1.9, 8), mat(0x0e0e12, { emis: 0x050508 })); robe.position.y = .95; spirit.add(robe);
  const shead = new THREE.Mesh(new THREE.SphereGeometry(.26, 8, 6), mat(0x0e0e12)); shead.position.y = 1.95; spirit.add(shead);
  const maskT = tex(32, g => { g.clearRect(0, 0, 32, 32); g.fillStyle = "#f2f0ea"; g.beginPath(); g.ellipse(16, 17, 12, 15, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1a1a1a"; g.fillRect(9, 13, 5, 2); g.fillRect(18, 13, 5, 2); g.fillRect(13, 25, 6, 2); g.fillStyle = "#8a5a9a"; g.fillRect(10, 8, 3, 4); g.fillRect(19, 8, 3, 4); g.fillRect(10, 17, 3, 5); g.fillRect(19, 17, 3, 5); });
  const smask = plane(spirit, .42, .5, mat(0xffffff, { map: maskT, emis: 0x505050 }), 0, 1.95, .25);
  const carLight = () => setWorld({ amb: 0xc0c8d8, sunDir: [-1, -.3, 0], sunCol: 0xc8e0f8, ptPos: [.2, 1.9, .2], ptCol: 0xffe0b0, ptFall: .5, fogNear: 6, fogFar: 14, fogCol: 0x0a0a10 });

  // ================= MESA DEL ANIMADOR (dato 1) =================
  const drawS = new THREE.Scene(); drawS.background = new THREE.Color(0x14100c);
  const droom = new THREE.Mesh(roomGeo(7, 3.4, 7), mat(0xffffff, { map: woodT, repeat: 3 })); droom.position.y = 1.7; drawS.add(droom);
  flat(drawS, 7, 7, mat(0x5a4a3a), 0, .01, 0);
  const dTable = new THREE.Group(); drawS.add(dTable); box(dTable, 1.6, .06, 1.1, mat(0xe8e0cc), 0, 0, 0); dTable.position.set(0, 1.0, 0); dTable.rotation.x = .35;
  for (const x of [-.7, .7]) box(drawS, .08, 1.0, .08, mat(0x4a3a2a), x, .5, .3);
  const sketchT = tex(64, g => { g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, 64, 64); g.strokeStyle = "#4a3a30"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(32, 20, 9, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(32, 29); g.lineTo(32, 46); g.moveTo(32, 33); g.lineTo(22, 40); g.moveTo(32, 33); g.lineTo(42, 40); g.moveTo(32, 46); g.lineTo(25, 58); g.moveTo(32, 46); g.lineTo(39, 58); g.stroke();
    g.fillStyle = "#4a3a30"; g.fillRect(28, 18, 2, 2); g.fillRect(34, 18, 2, 2); g.beginPath(); g.moveTo(23, 14); g.lineTo(41, 14); g.lineTo(38, 9); g.lineTo(26, 9); g.fill(); });
  const sheet = box(dTable, .9, .01, .7, mat(0xffffff, { map: sketchT, emis: 0x3a3428 }), 0, .04, 0);
  const pencil = new THREE.Group(); dTable.add(pencil); const pb = box(pencil, .03, .03, .35, mat(0xf2c230), 0, .08, 0); pb.rotation.x = -.6;
  const dLamp = box(drawS, .4, .25, .3, glow(0xfff0c0), .7, 2.2, -.2);
  const hija = persona("hija"); drawS.add(hija);
  const drawLight = () => setWorld({ amb: 0x8a7a6a, sunDir: [-.3, -1, -.2], sunCol: 0xffe0b0, ptPos: [.6, 2.1, .2], ptCol: 0xffe0a0, ptFall: .3, fogNear: 5, fogFar: 14, fogCol: 0x14100c });

  // ================= CINE (dato 2) =================
  const cineS = new THREE.Scene(); cineS.background = SKY_NIGHT;
  flat(cineS, 80, 80, mat(0xffffff, { map: stoneT, repeat: 20 }), 0, 0, 0);
  box(cineS, 12, 7, 2, mat(0xffffff, { map: redWallT, repeat: 2 }), 0, 3.5, -4);
  const marqT = textT(["N.º 1", "EN JAPÓN"], { bg: "#1a1410", fg: "#ffd890", size: 10, y0: 14, lh: 12 });
  const marq = box(cineS, 6, 1.6, .4, mat(0xffffff, { map: marqT, emis: 0xffffff }), 0, 4.8, -2.8);
  const bulbs = []; for (let i = 0; i < 20; i++) bulbs.push(box(cineS, .12, .12, .12, glow(0xffe090), -3.1 + (i % 10) * .69, i < 10 ? 5.7 : 3.9, -2.55));
  box(cineS, 1.4, 1.2, .9, mat(0xffffff, { map: woodT }), 2.8, .6, -2.4); box(cineS, 1.2, .7, .05, mat(0x000000, { emis: 0xffd890 }), 2.8, 1.5, -1.95);
  const queue = ["kevin", "amir", "mike", "lee", "beth", "hija", "laurie", "hermano", "hermana", "george", "granjero", "nino"].map((k, i) => { const p = persona(k); cineS.add(p); p.position.set(2.2 - (i % 2) * .3, 0, -1.2 + i * .8); look(p, 2.8, -2.4); return p; });
  const counterT = {}; const cntTex = v => counterT[v] ??= textT([`${v}`], { bg: "#0a0a0a", fg: "#ffd400", size: 16, y0: 22, h: 32 });
  const counter = plane(cineS, 2.0, .8, mat(0xffffff, { map: cntTex(2001), emis: 0xffffff }), 0, 3.05, -2.95);
  const cineLight = () => setWorld({ amb: 0x8a8098, sunDir: [.3, -1, -.3], sunCol: 0x7a7ab0, ptPos: [0, 4, 0], ptCol: 0xffd090, ptFall: .05, fogNear: 14, fogFar: 40, fogCol: 0x141a3a });

  // ================= OSO DE ORO (dato 3) =================
  const bearS = new THREE.Scene(); bearS.background = new THREE.Color(0x07060c);
  flat(bearS, 40, 40, mat(0x2a1a2a), 0, 0, 0);
  box(bearS, 1.2, 1.2, 1.2, mat(0x2a2a2a), 0, .6, 0); box(bearS, 1.3, .08, 1.3, goldM, 0, 1.24, 0);
  const bear = new THREE.Group(); bearS.add(bear); bear.position.y = 1.28; const bM = mat(0xf0c040, { emis: 0x6a4a08 });
  box(bear, .5, .55, .32, bM, 0, .5, 0); box(bear, .34, .3, .3, bM, 0, .92, 0); box(bear, .14, .12, .1, bM, 0, .88, .2);
  for (const s of [-1, 1]) { box(bear, .1, .1, .06, bM, s * .14, 1.1, 0); const a = box(bear, .12, .4, .12, bM, s * .3, .78, .1); a.rotation.z = s * -.9; box(bear, .14, .3, .14, bM, s * .13, .12, 0); }
  const bearPhotogs = []; for (let i = 0; i < 6; i++) { const p = persona(["tecnico", "mecanico", "kevin", "amir", "mike", "lee"][i]); bearS.add(p); const a = -1.0 + i * .4; p.position.set(Math.sin(a) * 3.2, 0, Math.cos(a) * 3.2 - .3); look(p, 0, 0); p.userData.armR.rotation.x = p.userData.armL.rotation.x = -1.4;
    const fl = box(p, .25, .25, .1, glow(0xffffff), 0, 1.72, .35); bearPhotogs.push(fl); }
  const bearLight = (f) => setWorld({ amb: f ? 0xe0e0f0 : 0x7a7088, sunDir: [0, -1, -.3], sunCol: 0xffe0a0, ptPos: [0, 3, 1.5], ptCol: 0xffe0a0, ptFall: .15, fogNear: 6, fogFar: 18, fogCol: 0x07060c });

  // ================= TOMAS =================
  const STALL = [0, 1.12, 0];
  const hookCam = (lt, k0 = 0) => { const k = easeOut(clamp(lt / 3.2 + k0)); shoot([lerp(.7, .35, k), lerp(1.95, 1.7, k), lerp(3.0, 1.75, k)], [lerp(.2, .1, k), 1.15, 0]); };
  const SH = [
    // 0–3,53 · GANCHO: el puesto vacío con la comida humeante bajo los faroles; la cámara empuja
    [0, 3.53, t => { townLight(SKY_DUSK); const s = townState(t); hookCam(t); return s; }],
    // 3,53–6,42 · "una niña se pierde con sus padres en un pueblo vacío": salen del túnel rojo y caminan
    [3.53, 6.42, t => { const lt = t - 3.53; townLight(SKY_DUSK); const s = townState(t, { people: true });
      const z0 = -26 + lt * 1.4; [[papa, -.7, 0], [mama, .7, .3], [chi, 0, -1.4]].forEach(([p, x, dz]) => { p.position.set(x, 0, z0 + dz); p.rotation.y = 0; still(p); walk(p, t); p.userData.face("neutral"); });
      chi.userData.head.rotation.y = Math.sin(lt * 2) * .5; chi.userData.face(lt > 1.4 ? "shock" : "neutral");
      const k = easeInOut(lt / 2.89); shoot([lerp(1.6, 1.2, k), lerp(1.8, 1.4, k), z0 + lerp(7, 5, k)], [0, 1.1, z0 - 2]); return s; }],
    // 6,42–7,86 · "ellos se sientan a comer…": los padres comen con ganas; la niña detrás, inquieta
    [6.42, 7.86, t => { const lt = t - 6.42; townLight(SKY_DUSK); const s = townState(t, { people: true });
      [[papa, -.6], [mama, .6]].forEach(([p, x], i) => { p.position.set(x, -.25, 1.05); p.rotation.y = Math.PI; still(p); p.userData.armR.rotation.x = -1.3 + Math.abs(Math.sin(t * 9 + i)) * .5; p.userData.armL.rotation.x = -1.1; p.userData.face("grin"); });
      chi.position.set(.2, 0, 2.6); look(chi, 0, 1); still(chi); chi.userData.face("neutral"); chi.userData.armL.rotation.x = -.3;
      const k = easeInOut(lt / 1.44); shoot([lerp(1.9, 1.6, k), 1.5, lerp(4.0, 3.6, k)], [0, 1.1, 1.2]); return s; }],
    // 7,86–9,73 · "y se convierten en cerdos": los padres son cerdos; la niña en shock (de frente)
    [7.86, 9.73, t => { const lt = t - 7.86; townLight(SKY_DUSK); const s = townState(t, { people: true, pigs: lt > .55 });
      [[papa, -.6], [mama, .6]].forEach(([p, x]) => { p.position.set(x, -.25, 1.05); p.rotation.y = Math.PI; still(p); p.userData.armR.rotation.x = -1.2; p.userData.face("grin"); });
      [[pigP, -.6], [pigM2, .6]].forEach(([g, x], i) => { g.position.set(x, 0, 1.35); g.rotation.y = lt > .9 ? 0 : Math.PI * (1 - easeInOut(prog(lt, .55, .35))); g.userData.head.rotation.x = lt > .9 ? -.1 : .3 + Math.abs(Math.sin(t * 10 + i)) * .25; });
      chi.position.set(.2, 0, 2.6); look(chi, 0, 1); still(chi); chi.userData.face(lt > .7 ? "shock" : "neutral"); chi.userData.armL.rotation.x = chi.userData.armR.rotation.x = lt > .7 ? -.6 : 0;
      const k = easeInOut(lt / 1.87); shoot([lerp(1.9, 1.6, k), lerp(2.0, 1.8, k), lerp(4.8, 4.2, k)], [-.3, 1.0, 1.3]); return s; }],
    // 9,73–12,06 · GIRO "pero lo peor no son los cerdos…": la bruja de cabeza enorme detrás de su escritorio
    [9.73, 12.06, t => { const lt = t - 9.73; witchLight(); bruja.position.set(0, 0, -.9); bruja.rotation.y = 0; still(bruja); bruja.userData.face(lt > 1.0 ? "grin" : "neutral");
      bruja.userData.head.rotation.z = Math.sin(lt * 1.5) * .06; LET.forEach(l => l.visible = false); chiW.visible = false; contract.visible = true;
      const k = easeInOut(lt / 2.33); shoot([lerp(.6, .2, k), lerp(1.4, 1.75, k), lerp(4.2, 2.6, k)], [0, 2.1, -.9]); return witchS; }],
    // 12,06–13,94 · "una bruja le roba su nombre": las letras del contrato vuelan a su mano; la niña mira
    [12.06, 13.94, t => { const lt = t - 12.06; witchLight(); bruja.position.set(0, 0, -.9); still(bruja); bruja.userData.face("grin"); bruja.userData.armR.rotation.x = -1.3;
      contract.visible = true; chiW.visible = true; chiW.position.set(-.8, 0, 1.4); look(chiW, 0, -.9); still(chiW); chiW.userData.face("shock");
      LET.forEach((l, i) => { const q = easeInOut(prog(lt, .1 + i * .12, .9)); l.visible = true; l.position.set(lerp(.05 + (i - 3) * .07, .35, q), lerp(.98, 2.0, q) + Math.sin(q * 3 + i) * .15 * q, lerp(.3, -.3, q)); l.rotation.set(q > 0 ? -.4 : -Math.PI / 2, q * 3, 0); l.scale.setScalar(1 - q * .5); });
      const k = easeInOut(lt / 1.88); shoot([lerp(-1.2, -.9, k), 1.5, lerp(2.4, 2.0, k)], [.1, 1.4, 0]); return witchS; }],
    // 13,94–17,06 · "si lo olvida… nunca va a poder volver a casa": la niña sola en el puente, frente a la casa de baños
    [13.94, 17.06, t => { const lt = t - 13.94; bathLight(); const s = bathState(t); chiB.position.set(0, 0, 1.2); look(chiB, 0, -16); still(chiB); chiB.userData.face("neutral");
      const k = easeInOut(lt / 3.12); shoot([lerp(.8, 0, k), lerp(1.0, 4.5, k), lerp(3.4, 7.5, k)], [0, lerp(1.2, 6, k), -10]); return s; }],
    // 17,06–18,78 · "y aparece un mundo imposible": el mar infinito, islas, rieles bajo el agua
    [17.06, 18.78, t => { const lt = t - 17.06; seaLight(); train.position.set(-40 + lt * 6, 0, 0);
      const k = easeInOut(lt / 1.72); shoot([lerp(-10, -6, k), lerp(4, 2.2, k), lerp(16, 12, k)], [lerp(-26, -20, k), 1, -10]); return seaS; }],
    // 18,78–20,61 · WOW "un tren que avanza sobre el mar": paneo lateral bajito, el tren y su reflejo
    [18.78, 20.61, t => { const lt = t - 18.78; seaLight(); train.position.set(-6 + lt * 3.2, 0, 0);
      const k = easeInOut(lt / 1.83); shoot([lerp(-4, 2, k), .6, 6.5], [train.position.x + 2.6, 1, 0]); return seaS; }],
    // 20,61–23,81 · "y un espíritu sin cara que la sigue": dentro del vagón, sentados lado a lado
    [20.61, 23.81, t => { const lt = t - 20.61; carLight(); chiC.position.set(-.8, -.3, .4); chiC.rotation.y = Math.PI / 2; still(chiC); chiC.userData.armL.rotation.x = chiC.userData.armR.rotation.x = -1.2;
      chiC.userData.face(lt > 1.6 ? "neutral" : "closed"); chiC.userData.head.rotation.y = lt > 1.6 ? .5 : 0;
      spirit.position.set(-.85, .05, -.5); spirit.rotation.y = Math.PI / 2 + (lt > 2.2 ? Math.sin((lt - 2.2) * 3) * .15 : 0);
      const k = easeInOut(lt / 3.2); shoot([lerp(.7, .5, k), lerp(1.35, 1.3, k), lerp(2.0, 1.6, k)], [-.85, 1.3, -.35]); return carS; }],
    // 23,81–28,02 · CTA: la casa de baños de noche, vapor; órbita lenta
    [23.81, 28.02, t => { const lt = t - 23.81; bathLight(); const s = bathState(t); chiB.position.set(0, 0, -6); look(chiB, 0, -16);
      const a = lerp(-.5, .3, easeInOut(lt / 4.21)); shoot([Math.sin(a) * 26, 8, -16 + Math.cos(a) * 26], [0, 7, -16]); return s; }],
    // 28,02–32,11 · DATO 1: mesa de dibujo; un lápiz dibuja a una niña; una niña de 10 años mira
    [28.02, 32.11, t => { const lt = t - 28.02; drawLight(); pencil.position.set(Math.sin(t * 3) * .2, 0, Math.cos(t * 4.4) * .15);
      hija.position.set(-.9, 0, .9); look(hija, 0, 0); still(hija); hija.userData.face(lt > 2 ? "grin" : "smile"); hija.userData.head.rotation.x = .2;
      const k = easeInOut(lt / 4.09); shoot([lerp(.4, -.2, k), lerp(2.2, 1.9, k), lerp(1.9, 1.5, k)], [-.2, 1.0, .1]); return drawS; }],
    // 32,11–36,79 · DATO 2: el cine con fila larga; el contador corre de 2001 a 2020
    [32.11, 36.79, t => { const lt = t - 32.11; cineLight(); const y = Math.round(lerp(2001, 2020, clamp((lt - .3) / 3.6)));
      counter.material.uniforms.map.value = cntTex(y); bulbs.forEach((b, i) => b.visible = Math.floor(t * 6 + i) % 2 === 0);
      queue.forEach((p, i) => { still(p); p.userData.face(i % 3 ? "smile" : "neutral"); p.userData.head.rotation.y = Math.sin(t + i) * .2; });
      const k = easeInOut(lt / 4.68); shoot([lerp(-3, 1.5, k), lerp(2.2, 2.6, k), lerp(7.5, 8, k)], [lerp(-1.5, 1, k), 2.8, -2.6]); return cineS; }],
    // 36,79–40,01 · DATO 3: el oso dorado sobre el pedestal, flashes
    [36.79, 40.01, t => { const lt = t - 36.79; const f = Math.floor(t * 8) % 5 === 0; bearLight(f); bearPhotogs.forEach((fl, i) => fl.visible = Math.floor(t * 9 + i * 3) % 6 === 0);
      bear.rotation.y = lt * .5; const k = easeInOut(lt / 3.22); shoot([lerp(-1.2, .3, k), lerp(1.7, 2.0, k), lerp(3.4, 2.2, k)], [0, 1.85, 0]); return bearS; }],
    // 40,01–43,27 · PLACA: la casa de baños desde el puente, título y plataforma
    [40.01, 43.27, t => { const lt = t - 40.01; bathLight(); const s = bathState(t); chiB.position.set(0, 0, 1.2); look(chiB, 0, -16); still(chiB);
      const k = easeInOut(lt / 3.26); shoot([lerp(-1.5, -.6, k), lerp(2.2, 3.2, k), lerp(9, 7, k)], [0, 5, -14]); return s; }],
    // 43,27–45,96 · "mándasela a quien la vio de niño…": la niña sola en la calle de los faroles, mira a cámara
    [43.27, 45.96, t => { const lt = t - 43.27; townLight(SKY_NIGHT); const s = townState(t, { people: true }); papa.visible = mama.visible = pigP.visible = pigM2.visible = false;
      chi.position.set(0, 0, 4.5); chi.rotation.y = 0; still(chi); chi.userData.face(lt > 1.4 ? "smile" : "neutral"); chi.userData.armR.rotation.x = lt > 1.4 ? -Math.min(1, (lt - 1.4) * 3) * 2.4 : 0;
      const k = easeInOut(lt / 2.69); shoot([lerp(.7, .3, k), lerp(1.3, 1.0, k), lerp(8, 6.4, k)], [0, .8, 4.5]); return s; }],
    // 45,96–PL · CIERRE: vuelve el puesto vacío con la comida (empalma con el cuadro 1)
    [45.96, PL, t => { townLight(SKY_DUSK); const s = townState(t); hookCam(t - 45.96, -.45); return s; }],
    [PL, 99, t => { townLight(SKY_DUSK); const s = townState(t); hookCam(0); return s; }],
  ];

  const PUNCH = [[.2, .7], [2.4, 3.0], [5.4, 6.0], [8.6, 9.3], [10.2, 10.8], [13.0, 13.6], [16.0, 16.6], [19.4, 20.2], [22.0, 22.6], [30.6, 31.4], [33.0, 33.7], [38.0, 38.8], [41.0, 41.8], [46.2, 46.8]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 3.53, lines: ["NO COMAS", "NADA AQUÍ"], accent: true, size: 120 },
    { t0: 8.6, t1: 9.73, lines: ["CERDOS"], accent: true, size: 140 },
    { t0: 12.2, t1: 13.94, lines: ["LE ROBA", "SU NOMBRE"], accent: true, size: 118 },
    { t0: 18.8, t1: 20.61, lines: ["UN TREN", "SOBRE EL MAR"] },
    { t0: 23.81, t1: 28.02, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 25.84 },
    { t0: 29.0, t1: 32.11, lines: ["PARA UNA NIÑA", "DE 10 AÑOS"], accent: true, size: 104 },
    { t0: 32.3, t1: 36.79, lines: ["N.º 1 EN JAPÓN", "19 AÑOS"], accent: true, size: 104 },
    { t0: 37.2, t1: 40.01, lines: ["OSO DE ORO", "BERLÍN 2002"], accent: true, size: 110 },
    { t0: 40.01, t1: 43.27, lines: ["EL VIAJE", "DE CHIHIRO"], size: 120, sello: `(2001) · EN ${PLATAFORMA}`, selloT: 42.29 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, 9.6, 6).map(x => [x, "cajita"]), ...range(9.7, 23.7, 6).map(x => [x, "drone"]), ...range(17.0, 23.7, 6).map(x => [x, "pad"]),
    ...range(23.8, 47, 6).map(x => [x, "cajita"]), ...range(28, 40, 6).map(x => [x, "pad"]),
    [0, "impact"], [0, "sizzle"], [.2, "hiss"], [.5, "chime"], [2.6, "sizzle"],
    ...cuts.filter(c => Math.abs(c - 9.73) > .1).map(c => [c - .08, "whoosh"]),
    [3.6, "wind"], [6.45, "glass"], [6.6, "tick"], [7.0, "tick"], [7.3, "tick"],
    [8.4, "grunt"], [8.9, "grunt"], [8.6, "impact"],
    [9.73, "impact"], [9.75, "axe"], [10.6, "heart"], [11.3, "heart"],                             // STING del giro
    [12.2, "tear"], [12.4, "riser"], [13.94, "sea"], [14.0, "chime"], [16.5, "heart"],
    [17.06, "sea"], [17.2, "riser"], [18.8, "train"], [20.6, "train"], [21.5, "heart"],
    [23.85, "hiss"], [25.9, "pop"], [27.25, "pop"],
    [28.1, "pencil"], [29.2, "pencil"], [30.3, "pencil"],
    ...range(32.6, 36.2, .25).map(x => [x, "tick"]), [36.3, "pop"],
    ...range(36.9, 39.8, .45).map((x, i) => [x + R(i, .2), "shutter"]), [37.0, "applause"],
    [40.01, "chime"], [42.3, "pop"], [43.3, "wind"], [45.0, "riser"],
    [45.96, "sizzle"], [46.0, "hiss"], [PL, "impact"],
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
      const flash = fl(8.42, 5, .5) + (t > 36.8 && t < 40 && Math.floor(t * 8) % 5 === 0 ? .15 : 0);
      const dark = (t >= 9.73 && t < 10.15 ? 1 : 0);
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
