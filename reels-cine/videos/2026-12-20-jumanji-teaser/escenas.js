// Videoclub64 · "No tires los dados" — Jumanji (1995) · ~50,9 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (65,8 s).
// audio/voz.wav = sin el dato de los animales digitales (para quedar en 50 s), pausas a ~0,12 s (dramáticas 0,25–0,4 s) y +14 % de velocidad (50,0 s).
// Tiempos MEDIDOS sobre voz.wav. Plataformas confirmadas por Jota: Mercado Play y HBO Max.
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const VOICE = "videos/2026-12-20-jumanji-teaser/audio/voz.wav";
const VOZ = [
  [0.08, 1.39, "No *tires* los dados…"],
  [1.68, 2.96, "lo que sale de este *tablero*"],
  [3.14, 4.11, "no vuelve a entrar."],
  [4.28, 5.84, "*Mil novecientos sesenta y nueve*."],
  [6.02, 7.86, "Un niño encuentra una *caja* enterrada…"],
  [8.04, 9.14, "y escucha *tambores*."],
  [9.32, 10.21, "*Tira* los dados…"],
  [10.63, 11.87, "y el juego *se lo traga*."],
  [12.16, 15.34, "*Veintiséis años* después, dos hermanos lo encuentran en el ático."],
  [15.52, 17.22, "Y cada vez que tiran, *algo sale*:"],
  [17.39, 18.6, "*monos*, un *león*…"],
  [18.77, 20.34, "una *estampida* dentro de la casa."],
  [20.52, 22.73, "Y de la selva sale un hombre con *barba*…"],
  [22.9, 25.39, "que lleva *veintiséis años* atrapado ahí adentro."],
  [25.68, 27.51, "Esto es *Videoclub64*:"],
  [27.68, 28.62, "joyitas del cine."],
  [28.8, 29.21, "*Sígueme*."],
  [29.46, 29.87, "Un dato:"],
  [30.04, 33.41, "está basada en un libro ilustrado del mismo autor de *El Expreso Polar*."],
  [33.7, 35.03, "Y en el pueblo donde la filmaron,"],
  [35.2, 38.14, "el *letrero* de los zapatos Parrish sigue pintado en una pared…"],
  [38.32, 39.67, "y cuando murió *Robin Williams*,"],
  [39.84, 41.18, "la gente le llevó *flores* ahí."],
  [41.47, 42.9, "La película es *Jumanji*."],
  [43.08, 45.03, "Está en *Mercado Play* y en *HBO Max*."],
  [45.32, 47.9, "*Mándaselo* a quien todavía guarda *juegos de mesa*…"],
  [48.08, 48.52, "y dile:"],
  [48.69, 49.92, "no *tires* los dados."],
];
const PL = 50.05, DUR = 50.9;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  let shake = 0;
  const shoot = (p, l) => { const s = shake ? [Math.sin(T * 61) * shake, Math.sin(T * 47) * shake, 0] : [0, 0, 0]; cam.up.set(0, 1, 0); cam.position.set(p[0] + s[0], p[1] + s[1], p[2]); cam.lookAt(l[0] + s[0], l[1] + s[1], l[2]); };
  let T = 0;
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); p.rotation.set(0, p.rotation.y, 0); p.scale.setScalar(1); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const woodT = (a, b) => tex(32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b; for (let y = 0; y < 32; y += 4) g.fillRect(0, y + R(y, 2), 32, 1); for (let i = 0; i < 6; i++) g.fillRect(R(i, 30), R(i + 9, 30), 3, 1); });

  // ---------- el tablero (caja de madera tallada, abierta) ----------
  const crystalMats = [];
  function makeBoard(parent) {
    const b = new THREE.Group(); parent.add(b);
    const carved = tex(64, g => { g.fillStyle = "#5a3418"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#3a200c";
      for (let i = 0; i < 7; i++) { const x = R(i, 52) + 6, y = R(i + 4, 52) + 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 7); g.lineTo(x + 12, y); g.lineTo(x + 6, y + 4); g.fill(); }
      g.strokeStyle = "#2a1406"; g.lineWidth = 2; g.strokeRect(3, 3, 58, 58); g.strokeRect(9, 9, 46, 46); });
    const boardT = tex(64, g => { g.fillStyle = "#1e3a1e"; g.fillRect(0, 0, 64, 64);
      for (let k = 0; k < 40; k++) { const a = k * .42, r = 28 - k * .55; g.fillStyle = k % 2 ? "#c8a860" : "#8a6a30"; g.fillRect(32 + Math.cos(a) * r - 2, 32 + Math.sin(a) * r - 2, 4, 4); }
      g.fillStyle = "#4a7a3a"; for (let i = 0; i < 14; i++) g.fillRect(R(i + 30, 60), R(i + 40, 60), 3, 6); });
    box(b, 1.5, .1, 1.0, mat(0xffffff, { map: carved }), 0, .05, 0);
    flat(b, 1.36, .88, mat(0xffffff, { map: boardT }), 0, .105, 0);
    const lid = new THREE.Group(); lid.position.set(0, .1, -.5); b.add(lid); box(lid, 1.5, 1.0, .06, mat(0xffffff, { map: carved }), 0, .5, -.03); lid.rotation.x = -.25;
    const cm = mat(0x000000, { emis: 0x103a18 }); crystalMats.push(cm);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .03, 12), cm); c.position.y = .12; b.add(c);
    for (const x of [-.6, .6]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .03, 8), mat(0x1a1a1a)); s.position.set(x, .12, .3); b.add(s); }
    return b;
  }
  const diceT = tex(16, g => { g.fillStyle = "#efe6cc"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#1a1a1a"; for (const [x, y] of [[3, 3], [11, 11], [7, 7]]) g.fillRect(x, y, 2, 2); });
  const makeDice = parent => [0, 1].map(i => box(parent, .07, .07, .07, mat(0xffffff, { map: diceT, emis: 0x202020 }), 0, 0, 0));
  const vortex = parent => { const v = new THREE.Group(); parent.add(v);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.18 + i * .16, .025, 4, 18), basic(0x40ff70, .55 - i * .1)); r.rotation.x = Math.PI / 2; r.position.y = i * .12; v.add(r); } return v; };

  // ---------- animales (low-poly, inventados) ----------
  function monkey(parent) { const m = new THREE.Group(); parent.add(m); const f = mat(0x9a6a3a), l = mat(0xe0b890);
    box(m, .22, .26, .16, f, 0, .3, 0); box(m, .2, .18, .16, f, 0, .52, 0); box(m, .14, .1, .03, l, 0, .5, .085);
    box(m, .05, .03, .03, mat(0x000000), -.04, .55, .09); box(m, .05, .03, .03, mat(0x000000), .04, .55, .09);
    for (const x of [-.14, .14]) { const a = box(m, .05, .28, .05, f, x, .32, 0); a.rotation.z = x * 4; } for (const x of [-.06, .06]) box(m, .06, .18, .06, f, x, .1, 0);
    const tl = box(m, .03, .03, .35, f, 0, .25, -.2); tl.rotation.x = .6; return m; }
  function lion(parent) { const L = new THREE.Group(); parent.add(L); const f = mat(0xc89850), mn = mat(0x8a5420);
    box(L, .6, .55, 1.3, f, 0, .75, 0); for (const [x, z] of [[-.2, .5], [.2, .5], [-.2, -.5], [.2, -.5]]) box(L, .16, .5, .16, f, x, .25, z);
    const h = new THREE.Group(); h.position.set(0, 1.1, .72); L.add(h); box(h, .85, .85, .35, mn, 0, 0, -.12); box(h, .45, .45, .4, f, 0, -.02, .1);
    box(h, .2, .12, .12, mat(0x2a1a10), 0, -.06, .32); box(h, .07, .05, .03, mat(0x000000, { emis: 0x302000 }), -.1, .08, .31); box(h, .07, .05, .03, mat(0x000000, { emis: 0x302000 }), .1, .08, .31);
    const jaw = box(h, .3, .1, .2, mat(0x6a2a1a), 0, -.2, .22);
    const tl = box(L, .05, .05, .7, f, 0, .9, -.95); tl.rotation.x = -.5; L.userData = { head: h, jaw }; return L; }
  function rhino(parent) { const r = new THREE.Group(); parent.add(r); const f = mat(0x7a7a74);
    box(r, .9, .85, 1.8, f, 0, .85, 0); box(r, .6, .55, .6, f, 0, .8, 1.15); for (const [x, z] of [[-.28, .6], [.28, .6], [-.28, -.6], [.28, -.6]]) box(r, .26, .5, .26, f, x, .25, z);
    const h = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 6), mat(0xd8d0b8)); h.position.set(0, 1.12, 1.35); h.rotation.x = .5; r.add(h); return r; }

  // ================= LA CASA (mesa del tablero, sala) =================
  const house = new THREE.Scene(); house.background = new THREE.Color(0x0e0a08);
  const paperT = tex(32, g => { g.fillStyle = "#5a4a3a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#6a5440"; for (let x = 0; x < 32; x += 8) for (let y = 0; y < 32; y += 8) g.fillRect(x + 3, y + 3, 2, 3); g.fillStyle = "#3a2a1e"; g.fillRect(0, 26, 32, 6); });
  const room = new THREE.Mesh(roomGeo(10, 3.4, 10), mat(0xffffff, { map: paperT, repeat: 4 })); room.position.y = 1.7; house.add(room);
  flat(house, 10, 10, mat(0xffffff, { map: woodT("#6a4424", "#4a2e16"), repeat: 6 }), 0, .01, 0);
  box(house, 2.2, .08, 1.4, mat(0xffffff, { map: woodT("#5a3418", "#3a200c") }), 0, .76, 0); for (const [x, z] of [[-1, -.6], [1, -.6], [-1, .6], [1, .6]]) box(house, .08, .76, .08, mat(0x3a200c), x, .38, z);
  const board = makeBoard(house); board.position.set(0, .8, 0);
  const vtx = vortex(board); vtx.position.y = .14;
  const dice = makeDice(house);
  const hand = new THREE.Group(); house.add(hand); box(hand, .12, .1, .5, mat(0xe0ad86), 0, 0, .25); box(hand, .12, .08, .4, mat(0x2a4a7a), 0, 0, .65);
  // sala: sofá, chimenea, escalera, repisas
  box(house, 2.4, .5, .9, mat(0x6a2a2a), 0, .25, -3.8); box(house, 2.4, .6, .25, mat(0x6a2a2a), 0, .7, -4.2);
  box(house, 1.8, 1.6, .4, mat(0x6a5a4a), -2.8, .8, -4.75); box(house, 1.0, .7, .1, glow(0xff8a30), -2.8, .5, -4.52);
  for (let i = 0; i < 8; i++) box(house, 1.2, .2, .45, mat(0x5a3a1e), 3.9, .1 + i * .2, 1.5 - i * .45);
  box(house, .3, 2.0, 2.0, mat(0x4a2e18), -4.8, 1.2, 1.5);
  const plates = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .02, 10), mat(0xf2f0e8)); house.add(p); plates.push(p); }
  const lamp = box(house, .5, .25, .5, glow(0xffd890), 0, 3.0, 0);
  // personajes de la casa
  const kid = persona("alanNino"); house.add(kid);
  const judy = persona("judy"), peter = persona("peter"), alan = persona("alanBarba"); house.add(judy, peter, alan);
  const monkeys = [0, 1, 2, 3, 4].map(() => monkey(house));
  const leo = lion(house); const rhinos = [0, 1, 2].map(() => rhino(house));
  const debris = []; for (let i = 0; i < 16; i++) debris.push(box(house, .2 + R(i, .3), .15 + R(i + 1, .2), .1, mat(0x8a6a4a), 0, 0, 0));
  // selva que crece en la sala
  const vines = []; for (let i = 0; i < 26; i++) { const v = new THREE.Group(); house.add(v); const hh = 1.2 + R(i, 2.2);
    box(v, .08, hh, .08, mat(0x2a5a1e), 0, hh / 2, 0); for (let k = 0; k < 4; k++) { const lf = box(v, .5, .04, .22, mat(0x3a8a2a), (k % 2 ? .22 : -.22), hh * (.3 + k * .18), 0); lf.rotation.z = k % 2 ? -.5 : .5; }
    const a = Math.PI * (1.05 + R(i + 3, .9)), r = 2.0 + R(i + 5, 2.4); v.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - .5); v.rotation.y = R(i + 7, 3); vines.push(v); }
  const tableVines = []; for (let i = 0; i < 8; i++) { const v = new THREE.Group(); house.add(v); box(v, .05, .6, .05, mat(0x2a5a1e), 0, .3, 0); const lf = box(v, .3, .03, .14, mat(0x3a8a2a), .1, .5, 0); lf.rotation.z = -.4;
    v.position.set(-1 + (i % 4) * .66, .8, i < 4 ? -.62 : .62); tableVines.push(v); }
  const showVines = (k, tbl = 0) => { vines.forEach((v, i) => { const s = clamp(k * 1.6 - i * .03); v.visible = s > .01; v.scale.set(1, s, 1); }); tableVines.forEach(v => { v.visible = tbl > .01; v.scale.set(1, tbl, 1); }); };
  const reset = () => { kid.visible = judy.visible = peter.visible = alan.visible = leo.visible = false; monkeys.forEach(m => m.visible = false); rhinos.forEach(r => r.visible = false);
    debris.forEach(d => d.visible = false); plates.forEach(p => p.visible = false); vtx.visible = false; hand.visible = false; dice.forEach(d => d.visible = false); showVines(0); shake = 0; };
  const houseLight = (green = 0) => setWorld({ amb: green ? 0xa8c0a4 : 0xc8b8a4, sunDir: [-.3, -1, -.4], sunCol: 0xffe8c8, ptPos: [0, 2.2, .8], ptCol: green ? 0x90ffa0 : 0xffe0b0, ptFall: .04, fogNear: 9, fogFar: 22, fogCol: green ? 0x0a1a0c : 0x0e0a08 });
  const crystal = (k) => crystalMats.forEach(m => m.uniforms.uEmis.value.setHex(new THREE.Color(0x103a18).lerp(new THREE.Color(0x60ff80), clamp(k)).getHex()));

  // ================= OBRA EN CONSTRUCCIÓN, 1969 =================
  const site = new THREE.Scene();
  site.background = tex(8, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#2a2448"); gr.addColorStop(.6, "#d86a3a"); gr.addColorStop(1, "#f0b060"); g.fillStyle = gr; g.fillRect(0, 0, 8, 64); }, 64);
  const dirtT = tex(32, g => { g.fillStyle = "#7a5a3a"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 50; i++) { g.fillStyle = R(i, 1) > .5 ? "#6a4a2e" : "#8a6a48"; g.fillRect(R(i + 1, 32), R(i + 2, 32), 2, 2); } });
  flat(site, 200, 200, mat(0xffffff, { map: dirtT, repeat: 40 }), 0, 0, -60);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.5 + R(i, 2), 1 + R(i + 1, 1.5), 6), mat(0x6a4a2e)); m.position.set(R(i + 2, 24) - 12, .4, -4 - R(i + 3, 14)); site.add(m); }
  const doz = new THREE.Group(); site.add(doz); doz.position.set(4.5, 0, -6); doz.rotation.y = -.7;
  box(doz, 2.2, 1.2, 3, mat(0xe0b020), 0, 1.0, 0); box(doz, 1.6, 1.0, 1.4, mat(0xe0b020), 0, 2.0, -.6); box(doz, 2.8, .9, .2, mat(0x5a5a5a), 0, .5, 1.8); box(doz, .5, 2.4, 3.2, mat(0x2a2a2a), -1.2, .4, 0); box(doz, .5, .8, 3.2, mat(0x2a2a2a), 1.2, .4, 0);
  for (let i = 0; i < 10; i++) box(site, .08, 1.1, .08, mat(0x8a6a4a), -6 + i * 1.3, .55, -9);
  box(site, 13, .08, .05, mat(0x8a6a4a), 0, .9, -9);
  const siteBox = new THREE.Group(); site.add(siteBox); siteBox.position.set(0, -.02, 0); box(siteBox, .75, .2, .5, mat(0x5a3418), 0, .08, 0); siteBox.rotation.set(.2, .3, -.15);
  const siteKid = persona("alanNino"); site.add(siteKid);
  const siteLight = () => setWorld({ amb: 0xc8a088, sunDir: [.6, -.4, -.7], sunCol: 0xffb070, ptPos: [0, 1, 1], ptCol: 0xffc080, ptFall: .2, fogNear: 14, fogFar: 60, fogCol: 0xd8885a });

  // ================= EL ÁTICO, 1995 =================
  const attic = new THREE.Scene(); attic.background = new THREE.Color(0x120c08);
  flat(attic, 12, 12, mat(0xffffff, { map: woodT("#5a4028", "#3a2814"), repeat: 5 }), 0, 0, 0);
  for (const sd of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 12), mat(0xffffff, { map: woodT("#4a3420", "#2e2012"), repeat: 4, side: THREE.DoubleSide })); r.rotation.order = "ZYX"; r.rotation.set(-Math.PI / 2, 0, 0); r.rotateY(sd * -1.0); r.position.set(sd * 1.7, 1.75, 0); attic.add(r); }
  plane(attic, 6, 4, mat(0xffffff, { map: woodT("#4a3420", "#2e2012"), repeat: 3 }), 0, 1.8, -4);
  for (let z = -3; z < 4; z += 1.4) box(attic, 5.5, .18, .18, mat(0x3a2814), 0, 3.0, z);
  const winA = new THREE.Mesh(new THREE.CircleGeometry(.4, 10), glow(0xfff0c0)); winA.position.set(0, 2.4, -3.98); attic.add(winA);
  const beamA = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1.1, 4.2, 10, 1, true), basic(0xfff0c0, .08)); beamA.position.set(0, 1.4, -2.0); beamA.rotation.x = 1.05; attic.add(beamA);
  for (let i = 0; i < 6; i++) box(attic, .5 + R(i, .5), .4 + R(i + 1, .4), .5, mat(0x7a6a50), -1.8 + R(i + 2, .6), .25, -2.5 + i * .9);
  const sheet = box(attic, .8, .9, .6, mat(0xd8d0c0), 1.6, .45, -1.5);
  const aBoard = makeBoard(attic); aBoard.position.set(0, .02, .2); aBoard.scale.setScalar(.8);
  const aJudy = persona("judy"), aPeter = persona("peter"); attic.add(aJudy, aPeter);
  const dustArr = new Float32Array(900); for (let i = 0; i < 300; i++) { dustArr[i * 3] = R(i, 3) - 1.5; dustArr[i * 3 + 1] = R(i + 1, 3); dustArr[i * 3 + 2] = R(i + 2, 4) - 2.5; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dustArr, 3)), new THREE.PointsMaterial({ color: 0xfff0c8, size: 1, sizeAttenuation: false, transparent: true, opacity: .5 }));
  attic.add(dust);
  const atticLight = () => setWorld({ amb: 0xc0b098, sunDir: [0, -.6, .8], sunCol: 0xffe8c0, ptPos: [0, 1.6, .5], ptCol: 0xfff0c8, ptFall: .05, fogNear: 6, fogFar: 14, fogCol: 0x120c08 });

  // ================= DATO 1: el libro y el trencito =================
  const desk = new THREE.Scene(); desk.background = new THREE.Color(0x0c0a08);
  box(desk, 4, .1, 2.6, mat(0xffffff, { map: woodT("#6a4424", "#4a2e16"), repeat: 2 }), 0, .7, 0);
  const pageT = tex(64, g => { g.fillStyle = "#f2ecdc"; g.fillRect(0, 0, 64, 64); g.strokeStyle = "#4a4a4a"; g.lineWidth = 1;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(R(i, 60), 60); g.quadraticCurveTo(R(i + 1, 64), 30, R(i + 2, 64), 6 + R(i, 10)); g.stroke(); }
    g.fillStyle = "#6a6a6a"; g.fillRect(18, 40, 28, 12); g.fillStyle = "#3a3a3a"; for (let k = 0; k < 10; k++) g.fillRect(20 + k * 2.6, 44, 1.5, 1.5); });
  const book = new THREE.Group(); desk.add(book); book.position.set(0, .76, 0);
  box(book, 1.6, .06, 1.1, mat(0x2a3a5a), 0, 0, 0);
  const pL = new THREE.Group(); book.add(pL); const pLm = box(pL, .78, .02, 1.04, mat(0xffffff, { map: pageT }), -.39, .04, 0);
  const pR = new THREE.Group(); book.add(pR); box(pR, .78, .02, 1.04, mat(0xffffff, { map: pageT }), .39, .04, 0);
  const train = new THREE.Group(); desk.add(train);
  box(train, .22, .16, .14, mat(0x1a1a1a), 0, .08, 0); box(train, .1, .2, .14, mat(0x8a1a1a), -.09, .14, 0); const chim = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .1, 6), mat(0x1a1a1a)); chim.position.set(.06, .2, 0); train.add(chim);
  box(train, .04, .04, .03, glow(0xfff0b0), .12, .1, 0);
  const track = new THREE.Mesh(new THREE.TorusGeometry(.38, .012, 3, 30), mat(0x7a7a7a)); track.rotation.x = Math.PI / 2; track.position.set(0, .76, .95); desk.add(track);
  const deskLight = () => setWorld({ amb: 0x9a8a78, sunDir: [-.3, -1, -.3], sunCol: 0xffe8c0, ptPos: [.5, 2.0, .8], ptCol: 0xffe0b0, ptFall: .2, fogNear: 5, fogFar: 14, fogCol: 0x0c0a08 });

  // ================= DATO 2: el letrero pintado en el pueblo =================
  const town = new THREE.Scene();
  town.background = tex(8, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#1a1a3a"); gr.addColorStop(1, "#6a4a6a"); g.fillStyle = gr; g.fillRect(0, 0, 8, 64); }, 64);
  const brickT = tex(32, g => { g.fillStyle = "#8a3a2a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#6a2a1e"; for (let y = 0; y < 32; y += 4) { g.fillRect(0, y, 32, 1); for (let x = (y / 4) % 2 * 4; x < 32; x += 8) g.fillRect(x, y, 1, 4); } });
  box(town, 10, 8, 1, mat(0xffffff, { map: brickT, repeat: 6 }), 0, 4, -1);
  const signT = tex(128, g => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 128, 48); g.fillStyle = "#e8dcc0"; g.font = "bold 22px serif"; g.textAlign = "center"; g.fillText("PARRISH", 64, 22); g.font = "bold 16px serif"; g.fillText("SHOES", 64, 42); }, 48);
  const sign = plane(town, 4.4, 1.65, new THREE.MeshBasicMaterial({ map: signT, transparent: true, color: 0xd8ccb0 }), 0, 4.6, -.48);
  flat(town, 40, 30, mat(0x4a4a4e), 0, 0, 5); box(town, 12, .15, 1.4, mat(0x7a7a7a), 0, .07, .3);
  const post = box(town, .12, 3.6, .12, mat(0x2a2a2a), 3.4, 1.8, 1.2); box(town, .4, .3, .4, glow(0xffd890), 3.4, 3.6, 1.2);
  const flowers = []; for (let i = 0; i < 18; i++) { const f = new THREE.Group(); town.add(f); box(f, .03, .3, .03, mat(0x2a6a2a), 0, .15, 0);
    box(f, .12, .1, .12, mat([0xe04050, 0xf0d040, 0xf0f0f0, 0xe080c0][i % 4], { emis: 0x201010 }), 0, .32, 0); f.position.set(-1.6 + R(i, 3.2), .14, -.3 + R(i + 1, .4)); f.rotation.z = R(i + 2, .6) - .3; flowers.push(f); }
  const candles = []; for (let i = 0; i < 6; i++) { const c = box(town, .07, .14, .07, mat(0xf2ecd8), -1.2 + i * .45, .21, .3); const fl = box(town, .03, .06, .03, glow(0xffb040), -1.2 + i * .45, .32, .3); candles.push(c, fl); }
  const townLight = () => setWorld({ amb: 0x8a8098, sunDir: [.3, -.6, -.8], sunCol: 0xc0b0d0, ptPos: [3.4, 3.4, 1.6], ptCol: 0xffd890, ptFall: .06, fogNear: 14, fogFar: 40, fogCol: 0x2a2440 });

  // ================= CIERRE: el armario con juegos de mesa =================
  const closet = new THREE.Scene(); closet.background = new THREE.Color(0x0a0806);
  const cr = new THREE.Mesh(roomGeo(3, 3, 5), mat(0xffffff, { map: woodT("#4a3420", "#2e2012"), repeat: 2 })); cr.position.set(0, 1.5, 1); closet.add(cr);
  for (const y of [.5, 1.2, 1.9]) box(closet, 2.6, .06, .9, mat(0x6a4a2a), 0, y, -1.0);
  const gameCols = [0xc83a3a, 0x3a6ac8, 0xe0c040, 0x3aa85a, 0xe07a30, 0x8a4ac8, 0xd8d8d8];
  for (let i = 0; i < 12; i++) { const y = [.53, 1.23, 1.93][i % 3], n = Math.floor(i / 3); box(closet, .9, .1, .6, mat(gameCols[i % 7]), -.9 + (n % 3) * .95 + R(i, .1), y + .05 + (n > 2 ? .1 : 0), -1.0); }
  const cBox = new THREE.Group(); closet.add(cBox); cBox.position.set(0, .72, -.95); box(cBox, 1.0, .14, .66, mat(0x6a3e1c), 0, 0, 0);
  const cGlow = box(cBox, .9, .02, .02, glow(0x40c060), 0, .08, .34);
  const closetLight = () => setWorld({ amb: 0xc0b098, sunDir: [0, -1, -.3], sunCol: 0xffe0b8, ptPos: [0, 1.6, .6], ptCol: 0xfff0d0, ptFall: .08, fogNear: 4, fogFar: 10, fogCol: 0x0a0806 });

  // ================= TOMAS =================
  const placeDice = (t0, t, from, to) => { const k = clamp((t - t0) / .6);
    dice.forEach((d, i) => { d.visible = true; const x = lerp(from[0], to[0] + i * .12, easeOut(k)), z = lerp(from[2], to[2] - i * .06, easeOut(k)); const y = lerp(from[1], to[1], k) + Math.abs(Math.sin(k * 9)) * .12 * (1 - k);
      d.position.set(x, y, z); d.rotation.set(k * 9 + i, k * 7, k * 5 * (i + 1)); }); };
  const hookShot = (lt, total) => { reset(); houseLight(1); crystal(.5 + .5 * Math.sin(T * 5)); hand.visible = false;
    const k = easeOut(clamp(lt / total)); hand.position.set(.3, lerp(1.22, 1.16, k), .3); hand.rotation.set(-.15, 1.2, 0);
    dice.forEach((d, i) => { d.visible = true; d.position.set(.24 + i * .08, hand.position.y + .07, .3); d.rotation.set(T * 2 + i, i, T); });
    shoot([lerp(-.5, -.3, k), lerp(2.0, 1.7, k), lerp(2.5, 1.7, k)], [.1, .95, .1]); return house; };
  const SH = [
    // 0–4,2 · GANCHO: una mano con dos dados sobre un tablero tallado que brilla verde
    [0, 4.2, t => hookShot(t, 4.2)],
    // 4,2–9,3 · 1969: un niño desentierra una caja en una obra; escucha tambores
    [4.2, 9.3, t => { const lt = t - 4.2; siteLight(); siteKid.position.set(-.1, -.28, .75); look(siteKid, 0, 0); still(siteKid);
      siteKid.userData.armL.rotation.x = siteKid.userData.armR.rotation.x = -1.1 + Math.sin(t * 8) * (t < 7.9 ? .25 : 0);
      const drum = t > 7.95; siteBox.position.y = -.02 + (drum ? Math.abs(Math.sin(t * 30)) * .03 : 0); siteKid.userData.face(drum ? "shock" : "neutral"); siteKid.userData.head.rotation.x = drum ? .2 : .4;
      const k = easeInOut(lt / 5.1); if (t < 7.9) shoot([lerp(3.2, 1.9, k), lerp(1.6, 1.2, k), lerp(4.6, 3.0, k)], [0, .4, .2]);
      else { const q = easeOut(prog(t, 7.95, 1.2)); shoot([lerp(.6, .35, q), .8, lerp(-1.1, -.6, q)], [-.1, .55, .7]); } return site; }],
    // 9,3–10,25 · GIRO "tira los dados…": el niño en la sala, los dados ruedan
    [9.3, 10.25, t => { reset(); houseLight(); crystal(prog(t, 9.6, .6)); kid.visible = true; kid.position.set(0, 0, .95); look(kid, 0, 0); still(kid); kid.userData.face("neutral"); kid.userData.armR.rotation.x = -1.2;
      placeDice(9.35, t, [.15, 1.2, .6], [-.1, .86, .1]); shoot([1.9, 1.6, 1.3], [0, .8, .2]); return house; }],
    // 10,25–12,16 · "y el juego se lo traga": remolino verde, el niño se estira y desaparece en el tablero
    [10.25, 12.16, t => { reset(); houseLight(1); crystal(1); vtx.visible = true; vtx.rotation.y = t * 9; vtx.scale.setScalar(1 + Math.sin(t * 20) * .08);
      const k = easeInOut(prog(t, 10.6, 1.25)); kid.visible = k < .98; kid.position.set(lerp(0, 0, k), lerp(0, .82, k), lerp(.95, 0, k)); kid.rotation.set(0, k * 14, 0); kid.scale.set(lerp(1, .1, k), lerp(1, 1.6, k) * (1 - k * .9), lerp(1, .1, k)); kid.userData.face("shock");
      kid.userData.armL.rotation.z = -1.4; kid.userData.armR.rotation.z = 1.4;
      shake = .015; shoot([lerp(1.8, 1.4, prog(t, 10.25, 1.9)), 2.1, 2.2], [0, .9, .3]); return house; }],
    // 12,16–15,5 · 26 años después: dos hermanos encuentran la caja en el ático
    [12.16, 15.5, t => { const lt = t - 12.16; atticLight(); aJudy.position.set(-.55, 0, .85); aPeter.position.set(.5, 0, .9); look(aJudy, 0, .2); look(aPeter, 0, .2); still(aJudy); still(aPeter);
      aJudy.userData.face(lt > 2 ? "shock" : "neutral"); aPeter.userData.face("smile"); aPeter.userData.armR.rotation.x = -1.0; aJudy.userData.armL.rotation.x = -.5;
      const pos = dust.geometry.attributes.position; for (let i = 0; i < 300; i++) pos.array[i * 3 + 1] = (R(i + 1, 3) + t * .05 * (1 + R(i, 1))) % 3; pos.needsUpdate = true;
      const k = easeInOut(lt / 3.34); shoot([lerp(-.5, .3, k), lerp(2.1, 1.7, k), lerp(-1.9, -1.4, k)], [0, .55, .6]); return attic; }],
    // 15,5–17,3 · "y cada vez que tiran, algo sale": dados sobre el tablero, el cristal se enciende
    [15.5, 17.3, t => { reset(); houseLight(1); judy.visible = peter.visible = true; judy.position.set(-.6, 0, 1.0); peter.position.set(.6, 0, 1.0); look(judy, 0, 0); look(peter, 0, 0); still(judy); still(peter);
      judy.userData.face("shock"); peter.userData.face("neutral"); crystal(prog(t, 16.0, .6)); placeDice(15.6, t, [.3, 1.1, .7], [-.05, .86, .12]);
      const k = easeOut(prog(t, 15.5, 1.8)); shoot([lerp(.2, .5, k), lerp(2.2, 1.9, k), lerp(2.4, 2.0, k)], [0, .86, .1]); return house; }],
    // 17,3–18,0 · monos destrozando la sala
    [17.3, 18.0, t => { reset(); houseLight(); monkeys.forEach((m, i) => { m.visible = true; const a = i * 1.3 + t * 2; m.position.set(Math.cos(a) * .8, .8 + Math.abs(Math.sin(t * 9 + i)) * .5, Math.sin(a) * .5); m.rotation.y = a + 1.5; });
      plates.forEach((p, i) => { p.visible = true; p.position.set(-.8 + i * .3, 1.2 + Math.sin(t * 6 + i) * .4, -.2 + (i % 2) * .4); p.rotation.set(t * 8 + i, 0, t * 5); });
      shoot([lerp(1.6, 1.2, prog(t, 17.3, .7)), 1.6, 2.4], [0, 1.0, 0]); return house; }],
    // 18,0–18,75 · un león en la escalera
    [18.0, 18.75, t => { reset(); houseLight(); leo.visible = true; leo.position.set(3.9, .62, .1); leo.rotation.y = -Math.PI / 2 - .3; const r = easeOut(prog(t, 18.0, .3));
      leo.userData.jaw.position.y = -.2 - r * .12; leo.userData.head.rotation.x = -r * .25; shoot([lerp(1.2, 1.5, prog(t, 18, .75)), 1.4, 2.4], [3.7, 1.5, .3]); return house; }],
    // 18,75–20,5 · estampida que atraviesa la sala
    [18.75, 20.5, t => { reset(); houseLight(); shake = .05; rhinos.forEach((r, i) => { r.visible = true; r.rotation.y = Math.PI / 2; r.position.set(-6 + (t - 18.75) * 7 - i * 2.2, Math.abs(Math.sin(t * 14 + i)) * .1, -2.2 + i * .9); });
      debris.forEach((d, i) => { const u = t - 18.85 - R(i, .3); d.visible = u > 0; d.position.set(-4.6 + u * (2 + R(i + 1, 3)), 1 + R(i + 2, 1.6) + u * 2 - u * u * 5, -2.6 + R(i + 3, 2.4)); d.rotation.set(u * 6, u * 4, u * 5); });
      shoot([3.2, 1.6, 1.2], [-1.0, .9, -1.8]); return house; }],
    // 20,5–22,9 · "y de la selva sale un hombre con barba…": la sala se llena de selva y él camina entre las plantas
    [20.5, 22.9, t => { reset(); houseLight(1); showVines(prog(t, 20.5, 1.0), 0); alan.visible = true; const k = easeInOut(prog(t, 20.7, 2.2));
      alan.position.set(lerp(-3.8, -2.0, k), 0, lerp(-.6, .2, k)); alan.rotation.y = 1.2; still(alan); alan.userData.face("neutral"); alan.userData.armL.rotation.x = Math.sin(t * 6) * .4; alan.userData.armR.rotation.x = -Math.sin(t * 6) * .4;
      shoot([lerp(.4, 0, k), 1.6, lerp(2.0, 1.6, k)], [-2.6, 1.35, -.1]); return house; }],
    // 22,9–24,4 · WOW "veintiséis años atrapado": primer plano de la barba
    [22.9, 24.4, t => { reset(); houseLight(); showVines(1, 0); alan.visible = true; alan.position.set(-2.0, 0, .2); alan.rotation.y = 1.2; still(alan); alan.userData.face(t < 23.9 ? "neutral" : "shock");
      const h = new THREE.Vector3(); alan.updateMatrixWorld(); alan.userData.head.getWorldPosition(h); const d = lerp(1.7, 1.2, easeOut(prog(t, 22.9, 1.4)));
      shoot([h.x + Math.sin(1.2) * d, h.y + .22, h.z + Math.cos(1.2) * d], [h.x, h.y + .2, h.z]); return house; }],
    // 24,4–25,68 · los hermanos lo miran, en shock
    [24.4, 25.68, t => { reset(); houseLight(); showVines(1, 0); alan.visible = judy.visible = peter.visible = true; alan.position.set(-2.0, 0, .2); alan.rotation.y = 1.2; still(alan); alan.userData.face("neutral");
      judy.position.set(.4, 0, 1.2); peter.position.set(1.0, 0, 1.1); look(judy, -2.0, .2); look(peter, -2.0, .2); still(judy); still(peter); judy.userData.face("shock"); peter.userData.face("shock");
      shoot([lerp(-1.1, -1.4, prog(t, 24.4, 1.3)), 1.3, .4], [.7, .9, 1.15]); return house; }],
    // 25,68–29,46 · CTA: el tablero sobre la mesa con lianas; órbita lenta
    [25.68, 29.46, t => { reset(); houseLight(1); crystal(.6 + .4 * Math.sin(t * 3)); showVines(.7, 1); const a = lerp(-.7, .5, easeInOut(prog(t, 25.68, 3.78)));
      shoot([Math.sin(a) * 2.4, 1.9, Math.cos(a) * 2.4], [0, .9, 0]); return house; }],
    // 29,46–33,7 · DATO 1: un libro ilustrado que se abre y un trencito que da vueltas
    [29.46, 33.7, t => { deskLight(); const o = easeOut(prog(t, 29.6, 1.0)); pL.rotation.z = lerp(Math.PI * .98, 0, o);
      const a = t * 1.6; train.position.set(Math.cos(a) * .38, .76, .95 + Math.sin(a) * .38); train.rotation.y = -a;
      const k = easeInOut(prog(t, 29.46, 4.24)); shoot([lerp(.3, -.2, k), lerp(2.5, 2.2, k), lerp(3.0, 2.6, k)], [0, .8, .35]); return desk; }],
    // 33,7–38,3 · DATO 2: el letrero pintado en la pared de ladrillos
    [33.7, 38.3, t => { townLight(); flowers.forEach(f => f.visible = false); candles.forEach(c => c.visible = false);
      const k = easeInOut(prog(t, 33.7, 4.6)); shoot([lerp(-1.6, .4, k), lerp(1.4, 2.0, k), lerp(9, 7.5, k)], [0, lerp(3.4, 4.4, k), -.5]); return town; }],
    // 38,3–41,47 · "la gente le llevó flores": flores y velas al pie del letrero
    [38.3, 41.47, t => { townLight(); flowers.forEach((f, i) => { const s = easeOut(prog(t, 39.7 + i * .05, .3)); f.visible = s > .01; f.scale.setScalar(Math.max(s, .01)); });
      candles.forEach((c, i) => c.visible = t > 39.9 + (i >> 1) * .1);
      const k = easeInOut(prog(t, 38.3, 1.6)); shoot([lerp(.5, 0, k), lerp(2.2, 1.1, k), lerp(4.6, 2.6, k)], [0, lerp(3.6, .4, k), -.4]); return town; }],
    // 41,47–45,32 · PLACA: el tablero brilla en la mesa; título y plataformas
    [41.47, 45.32, t => { reset(); houseLight(1); crystal(.8 + .2 * Math.sin(t * 4)); showVines(.6, 0); vtx.visible = t > 43.0; vtx.rotation.y = t * 3; vtx.scale.setScalar(.6);
      const k = easeInOut(prog(t, 41.47, 3.85)); shoot([lerp(1.8, 1.2, k), lerp(1.4, 1.7, k), lerp(1.8, 1.5, k)], [0, .95, 0]); return house; }],
    // 45,32–48,08 · "mándaselo a quien todavía guarda juegos de mesa…": el armario; una caja de madera vibra
    [45.32, 48.08, t => { closetLight(); const v = t > 46.6 ? Math.abs(Math.sin(t * 28)) * .02 : 0; cBox.position.y = .72 + v; cGlow.material.uniforms.uEmis.value.setHex(t > 46.6 ? 0x40d060 : 0x103a18);
      const k = easeInOut(prog(t, 45.32, 2.76)); shoot([lerp(-.2, .1, k), lerp(1.5, 1.05, k), lerp(2.9, 1.5, k)], [0, lerp(1.2, .78, k), -1.0]); return closet; }],
    // 48,08–PL · CIERRE: vuelve la mano con los dados (empalma con el cuadro 1)
    [48.08, PL, t => hookShot(t - 48.08 + 1.3, 4.2)],
    [PL, 99, t => hookShot(0, 4.2)],
  ];

  const PUNCH = [[.2, .7], [4.4, 5.0], [8.05, 8.6], [10.65, 11.2], [12.3, 12.9], [17.4, 17.8], [18.05, 18.5], [18.8, 19.3], [22.9, 23.4], [24.5, 24.9], [28.8, 29.2], [31.5, 32.1], [36.0, 36.6], [39.9, 40.5], [43.1, 43.7], [48.7, 49.2]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 4.2, lines: ["NO TIRES", "LOS DADOS"], accent: true, size: 130 },
    { t0: 4.28, t1: 7.9, lines: ["1969"], size: 120 },
    { t0: 12.16, t1: 15.4, lines: ["26 AÑOS", "DESPUÉS"] },
    { t0: 22.9, t1: 25.68, lines: ["26 AÑOS", "ADENTRO"], accent: true, size: 130 },
    { t0: 25.68, t1: 29.46, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 27.68 },
    { t0: 30.6, t1: 33.7, lines: ["DEL AUTOR DE", "EL EXPRESO POLAR"], accent: true, size: 100 },
    { t0: 35.4, t1: 38.3, lines: ["SIGUE AHÍ"], size: 120 },
    { t0: 39.84, t1: 41.47, lines: ["FLORES", "PARA ROBIN"], accent: true, size: 120 },
    { t0: 41.47, t1: 43.08, lines: ["JUMANJI"], size: 140, sello: "(1995)", selloT: 41.9 },
    { t0: 43.08, t1: 45.32, lines: ["MERCADO PLAY", "Y HBO MAX"], accent: true, size: 105 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 6).map(x => [x, "drone"]), ...range(20.5, 25.6, 6).map(x => [x, "jungle"]), ...range(25.68, 45.3, 6).map(x => [x, "pad"]),
    [0, "drums"], [0, "impact"],
    ...cuts.filter(c => Math.abs(c - 10.25) > .1).map(c => [c - .08, "whoosh"]),
    [4.3, "wind"], [7.95, "drums"], [9.4, "dice"], [10.25, "impact"], [10.27, "axe"], [10.6, "riser"], [10.7, "hiss"],
    [12.2, "wind"], [12.9, "creak"], [15.6, "dice"], [16.0, "drums"],
    [17.3, "monkey"], [17.5, "glass"], [18.0, "roar"], [18.75, "stampede"], [18.85, "crash"],
    [20.5, "creak"], [22.7, "riser"], [22.9, "impact"], [23.0, "heart"], [23.6, "heart"], [24.4, "heart"], [25.0, "heart"],
    [27.7, "pop"], [28.8, "pop"], [29.6, "page"], [30.0, "train"], [33.7, "wind"], [36.0, "shutter"], [39.8, "chime"],
    [41.5, "impact"], [41.9, "pop"], [43.1, "pop"], [46.6, "drums"], [48.1, "dice"], [PL, "drums"],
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
      const flash = fl(10.62, 6, .4) + fl(22.92, 6, .3) + fl(18.85, 8, .25);
      const dark = (t >= 10.25 && t < 10.55 ? 1 : 0);
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
