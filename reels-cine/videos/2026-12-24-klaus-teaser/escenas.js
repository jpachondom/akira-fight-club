// Videoclub64 · "Nadie escribe cartas aquí" — Klaus (2019) · ~42,9 s · look N64
// Voz: David (ElevenLabs v3). audio/voz_original.wav = toma sin editar (43,1 s); audio/voz.wav = pausas ajustadas, sin cambio de velocidad (42,05 s).
// Tiempos MEDIDOS sobre voz.wav. Plataforma verificada el 24-12-2026 en las fichas oficiales de Netflix Chile y México.
// Personajes, pueblo y juguetes: diseños low-poly propios que aluden a la premisa. No se revela quién es el hombre del bosque.
import { mat, setWorld, tex, box, prism, cone, persona, nieve, prog, easeInOut, easeOut, easeOutBack, lerp, clamp } from "/estilo3d/n64.js";

const VOICE = "videos/2026-12-24-klaus-teaser/audio/voz.wav";
const VOZ = [
  [0.09, 1.23, "En este pueblo…"],
  [1.56, 3.05, "*nadie* escribe cartas."],
  [3.53, 6.88, "A este cartero lo mandaron al lugar *más triste* del mundo."],
  [7.21, 9.85, "Tiene un año para juntar *seis mil cartas*…"],
  [10.21, 11.33, "o lo *pierde todo*."],
  [11.71, 13.98, "Pero aquí los vecinos no se escriben…"],
  [14.56, 15.33, "se *odian*."],
  [15.86, 18.45, "Hasta que en el bosque encuentra a un *hombre solo*…"],
  [18.81, 20.84, "con una casa llena de *juguetes*."],
  [21.27, 23.31, "Esto es *Videoclub64*:"],
  [23.54, 24.69, "joyitas del cine."],
  [24.92, 25.35, "*Sígueme*."],
  [25.78, 26.26, "Un dato:"],
  [26.49, 28.17, "parece animación por *computador*…"],
  [28.4, 30.99, "pero los personajes están *dibujados a mano*."],
  [31.22, 34.42, "Ganó *siete premios* Annie y fue nominada al *Óscar*."],
  [34.75, 36.4, "La película es *Klaus*."],
  [36.73, 37.62, "Está en *Netflix*."],
  [38.0, 40.24, "*Mándasela* a quien vas a abrazar esta noche…"],
  [40.67, 41.91, "y escríbele una *carta*."],
];
const PL = 42.05, DUR = 42.9;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  const C = (r, g, b) => new THREE.Color().setRGB(r, g, b);
  const shoot = (p, l) => { cam.position.set(...p); cam.lookAt(...l); };
  const R = (i, m = 1) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const ball = (parent, r, m, x, y, z, seg = 8) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), m); b.position.set(x, y, z); parent.add(b); return b; };
  const cyl = (parent, r1, r2, h, m, x, y, z, seg = 10) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); b.position.set(x, y, z); parent.add(b); return b; };
  const flat = (parent, w, h, m, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.x = -Math.PI / 2; parent.add(p); return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const wood = (a, b) => tex(32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b; for (let x = 0; x < 32; x += 5) g.fillRect(x, 0, 1, 32); for (let i = 0; i < 12; i++) g.fillRect(R(i, 30), R(i + 4, 30), 1, 5); });
  const snowT = tex(32, g => { g.fillStyle = "#eef4fc"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#dce6f4" : "#ffffff"; g.fillRect(R(i, 32), R(i + 9, 32), 3, 2); } });
  const snowM = mat(0xffffff, { map: snowT, repeat: 12 }), snow1 = mat(0xffffff, { map: snowT });
  const greyW = [wood("#7c8494", "#666e7e"), wood("#8a8890", "#74727c"), wood("#6e7888", "#5a6474")].map(m => mat(0xffffff, { map: m }));
  const winDark = mat(0x2a3448), warm = glow(0xffc860);

  // casa torcida y angosta con nieve en el techo
  const house = (parent, x, z, w, h, tilt, i, lit) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = tilt; parent.add(g);
    box(g, w, h, w, greyW[i % 3], 0, h / 2, 0); prism(g, w * 1.3, w * 1.1, w * 1.25, mat(0x4a5468), 0, h, 0);
    prism(g, w * 1.36, w * 1.05, w * 1.0, snow1, 0, h + .16, 0);
    for (let k = 0; k < 3; k++) box(g, w * .2, w * .28, .05, lit && (i + k) % 2 ? warm : winDark, (k % 2 ? .22 : -.22) * w, h * (.28 + k * .24), w / 2 + .01);
    box(g, w * .26, h * .2, .05, mat(0x4a3a34), w * .22, h * .1, w / 2 + .02); return g;
  };
  const village = (parent, z0, lit) => { for (let i = 0; i < 11; i++) house(parent, (i - 5) * 1.9 + R(i, .6), z0 - R(i + 2, 3) - (i % 2) * 2.4, 1.3 + R(i + 5, .4), 2.4 + R(i + 7, 2.2), (R(i + 1) - .5) * .16, i, lit); };
  const mountains = (parent, z, m = mat(0x9aaccc)) => { for (let i = 0; i < 9; i++) { cone(parent, 6 + R(i, 4), 9 + R(i + 3, 7), 5, m, (i - 4) * 6, -1, z - R(i + 6, 6)); } };

  // ================= EL PUEBLO Y EL BUZÓN =================
  const town = new THREE.Scene(); town.background = new THREE.Color(0x8fa3c4);
  flat(town, 80, 80, snowM, 0, 0, -10); village(town, -6, false); mountains(town, -30);
  const mb = new THREE.Group(); town.add(mb);
  box(mb, .13, 1.1, .13, mat(0xffffff, { map: wood("#7a5a40", "#5a4230") }), 0, .5, 0);
  const red = mat(0xd03a30), redD = mat(0xa82c26);
  box(mb, .62, .04, .7, red, 0, 1.07, 0); box(mb, .04, .5, .7, redD, -.29, 1.32, 0); box(mb, .04, .5, .7, redD, .29, 1.32, 0); box(mb, .54, .5, .03, mat(0x2a1a1a), 0, 1.32, -.33);
  box(mb, .66, .05, .74, red, 0, 1.58, 0); const cap = ball(mb, .4, snow1, 0, 1.59, 0, 10); cap.scale.set(.9, .28, .98);
  const flag = box(mb, .03, .34, .05, mat(0xf0c040), .34, 1.35, .1); flag.rotation.x = 1.4;
  const mdoor = new THREE.Group(); mdoor.position.set(0, 1.09, .34); mb.add(mdoor);
  box(mdoor, .56, .47, .035, red, 0, .235, 0); box(mdoor, .4, .055, .04, mat(0x1a0c0c), 0, .345, .004); box(mdoor, .46, .02, .06, mat(0xe8c060), 0, .385, .01);
  box(mdoor, .2, .13, .012, mat(0xf6f0e0), 0, .15, .024); box(mdoor, .11, .07, .012, mat(0xd03a30), 0, .15, .03);
  for (let i = 0; i < 6; i++) { const ic = cone(mb, .02, .1 + R(i, .1), 5, mat(0xd8ecff, { emis: 0x304050 }), -.27 + i * .108, 0, .385); ic.rotation.x = Math.PI; ic.position.y = 1.52; }
  // telaraña adentro: nadie lo usa
  const webT = tex(64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = "#e8eef8"; g.lineWidth = 1.6; for (let a = 0; a < 7; a++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a * .26) * 80, Math.sin(a * .26) * 80); g.stroke(); } for (let r = 14; r < 70; r += 12) { g.beginPath(); for (let a = 0; a < 7; a++) g.lineTo(Math.cos(a * .26) * r, Math.sin(a * .26) * r); g.stroke(); } });
  const web = new THREE.Mesh(new THREE.PlaneGeometry(.44, .4), mat(0xffffff, { map: webT, emis: 0x505868 })); web.position.set(-.04, 1.34, .1); mb.add(web);
  const letter = new THREE.Group(); town.add(letter);
  box(letter, .3, .012, .2, mat(0xfff6e0, { emis: 0x282418 })); box(letter, .06, .02, .06, mat(0xd02a2a, { emis: 0x400808 }), 0, .005, 0);
  const townSnow = nieve(town, 420, [16, 8, 18], 3);
  // vecinos
  const nA = ["vecinoA", "vecinaA"].map(k => persona(k)), nB = ["vecinoB", "vecinaB"].map(k => persona(k)); [...nA, ...nB].forEach(p => town.add(p));
  const balls = [0, 1, 2, 3, 4, 5].map(() => ball(town, .09, snow1, 0, -5, 0, 7));
  const postT = persona("cartero"); town.add(postT);
  const bag = new THREE.Group(); town.add(bag); const bagM = mat(0xffffff, { map: wood("#b08858", "#94703f") });
  cyl(bag, .3, .38, .75, bagM, 0, .38, 0, 9); cyl(bag, .33, .3, .1, mat(0x8a6238), 0, .78, 0, 9); cyl(bag, .27, .27, .02, mat(0x140c08), 0, .835, 0, 9);
  const townPeople = v => { [...nA, ...nB].forEach(p => p.visible = v); balls.forEach(b => b.position.y = -5); };
  const dayLight = () => setWorld({ amb: C(.72, .8, .98), sunDir: [-.5, -1, -.8], sunCol: C(.62, .58, .5), ptPos: [0, 2, 3], ptCol: 0x000000, ptFall: .05, fogNear: 7, fogFar: 34, fogCol: 0x8fa3c4 });

  // ================= EL BOTE =================
  const sea = new THREE.Scene(); sea.background = new THREE.Color(0x7d90b2);
  const seaM = mat(0xffffff, { map: tex(32, g => { g.fillStyle = "#3a5478"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#5a789c"; for (let i = 0; i < 14; i++) g.fillRect(R(i, 28), R(i + 5, 32), 7, 1); }), repeat: 18 });
  flat(sea, 90, 90, seaM, 0, 0, 0);
  const shore = new THREE.Group(); sea.add(shore); shore.position.set(0, .5, -12); box(shore, 60, 1.2, 14, snowM, 0, -.6, -5); village(shore, -1, false); mountains(sea, -36, mat(0x8a9cbe));
  box(sea, 1.6, .15, 6, greyW[1], -3, .5, -7);
  for (let i = 0; i < 7; i++) { const ic = box(sea, .8 + R(i), .18, .7 + R(i + 2), snow1, (i - 3) * 1.7, .04, -2 - R(i + 4, 5)); ic.rotation.y = R(i, 3); }
  const boat = new THREE.Group(); sea.add(boat); const hull = mat(0xffffff, { map: wood("#8a5a38", "#6a4228") });
  box(boat, 1.3, .08, 2.6, hull, 0, .12, 0); box(boat, .08, .5, 2.6, hull, -.65, .32, 0); box(boat, .08, .5, 2.6, hull, .65, .32, 0); box(boat, 1.3, .5, .08, hull, 0, .32, 1.3); box(boat, 1.3, .5, .08, hull, 0, .32, -1.3); box(boat, 1.2, .06, .3, hull, 0, .45, -.7);
  const postB = persona("cartero"); boat.add(postB); postB.position.set(0, .14, .1);
  box(boat, .5, .4, .3, mat(0x9a6a3a), .3, .36, .85); 
  const seaSnow = nieve(sea, 420, [16, 9, 18], 3);
  const seaLight = () => setWorld({ amb: C(.74, .8, .95), sunDir: [-.6, -.8, -.9], sunCol: C(.55, .52, .46), ptPos: [0, 2, 3], ptCol: 0x000000, ptFall: .05, fogNear: 7, fogFar: 32, fogCol: 0x7d90b2 });

  // ================= EL BOSQUE =================
  const wood3 = new THREE.Scene(); wood3.background = new THREE.Color(0x2c3e6c);
  flat(wood3, 60, 60, snowM, 0, 0, -10);
  const pineM = mat(0x2c5a58), pine = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); wood3.add(g); cyl(g, .12, .16, .8, mat(0x4a3428), 0, .4, 0, 6); for (let k = 0; k < 3; k++) { cone(g, h * (.32 - k * .075), h * .42, 7, pineM, 0, .5 + k * h * .24, 0); cone(g, h * (.2 - k * .05), h * .22, 7, snow1, 0, .5 + k * h * .24 + h * .215, 0); } };
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; pine(s * (1.9 + R(i, 5)), -1 - R(i + 3, 16), 3 + R(i + 8, 2.4)); }
  const cabin = new THREE.Group(); wood3.add(cabin); cabin.position.set(0, 0, -8.6); const logM = mat(0xffffff, { map: wood("#7a5034", "#5c3a24") });
  box(cabin, 4.4, 2.6, 3, logM, 0, 1.3, 0); prism(cabin, 5.4, 1.9, 3.6, snow1, 0, 2.55, 0);
  box(cabin, 1.5, 2.25, .06, warm, 0, 1.12, 1.53); box(cabin, .6, .6, .06, warm, -1.5, 1.5, 1.53); box(cabin, .6, .6, .06, warm, 1.5, 1.5, 1.53);
  const path = flat(wood3, 1.7, 5, new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, opacity: .3, depthWrite: false }), 0, .02, -4.6);
  const dk = mat(0x141826), big = new THREE.Group(); wood3.add(big); big.position.set(0, 0, -6.2);
  box(big, .3, .8, .34, dk, -.22, .4, 0); box(big, .3, .8, .34, dk, .22, .4, 0); const bt = cyl(big, .4, .62, 1.15, dk, 0, 1.25, 0, 9); bt.scale.z = .75;
  ball(big, .25, dk, 0, 2.02, 0, 9); cone(big, .24, .42, 8, dk, 0, 1.55, .12).rotation.x = Math.PI; 
  const ba = new THREE.Group(); ba.position.set(.46, 1.72, 0); big.add(ba); box(ba, .2, .85, .22, dk, .08, -.42, 0); ba.rotation.z = .2;
  const bb = box(big, .2, .85, .22, dk, -.56, 1.3, 0); bb.rotation.z = -.2;
  const axe = new THREE.Group(); axe.position.set(.16, -.85, .1); ba.add(axe); box(axe, .06, 1.35, .06, dk, 0, .1, 0); box(axe, .34, .3, .05, mat(0xa8b8d0, { emis: 0x303848 }), .16, .7, 0);
  const postW = persona("cartero"); wood3.add(postW);
  const woodSnow = nieve(wood3, 380, [12, 8, 16], 3);
  const nightLight = () => setWorld({ amb: C(.5, .62, 1.0), sunDir: [.4, -1, -.3], sunCol: C(.3, .38, .55), ptPos: [0, 1.4, -5.4], ptCol: C(1.6, 1.0, .4), ptFall: .12, fogNear: 6, fogFar: 26, fogCol: 0x2c3e6c });

  // ================= LA CASA DE LOS JUGUETES =================
  const toys = new THREE.Scene(); toys.background = new THREE.Color(0x140c08);
  const plank = mat(0xffffff, { map: wood("#a06c42", "#80522e"), repeat: 4 });
  flat(toys, 9, 10, plank, 0, 0, 0); box(toys, 7, 6, .1, plank, 0, 3, -3.1); box(toys, .1, 6, 8, plank, -3.1, 3, 0); box(toys, .1, 6, 8, plank, 3.1, 3, 0);
  const COL = [0xe8483a, 0xf2c23a, 0x3a9ae0, 0x4ab860, 0xe87ab0, 0xf28a3a, 0x9a6ae0, 0xf4eee0], rows = [];
  const toy = (g, k, m, x, y, z, ry) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); const a = m[k % 8], b = m[(k + 3) % 8], w = m[7];
    if (k % 6 === 0) { ball(o, .15, a, 0, .15, 0, 7); ball(o, .11, a, 0, .36, 0, 7); ball(o, .045, a, -.09, .46, 0, 5); ball(o, .045, a, .09, .46, 0, 5); ball(o, .05, w, 0, .34, .09, 5); }
    if (k % 6 === 1) { box(o, .36, .14, .18, a, 0, .14, 0); box(o, .14, .18, .18, b, -.1, .28, 0); cyl(o, .03, .04, .12, w, .1, .27, 0, 6); for (const x2 of [-.11, .11]) { const q = cyl(o, .065, .065, .22, b, x2, .07, 0, 8); q.rotation.x = Math.PI / 2; } }
    if (k % 6 === 2) { box(o, .2, .2, .2, a, -.09, .1, 0); box(o, .2, .2, .2, b, .12, .1, .02, .3); box(o, .18, .18, .18, m[(k + 5) % 8], 0, .29, 0, .5); }
    if (k % 6 === 3) { cyl(o, .16, .16, .2, a, 0, .12, 0); cyl(o, .17, .17, .04, w, 0, .23, 0); cyl(o, .17, .17, .04, b, 0, .03, 0); }
    if (k % 6 === 4) { box(o, .3, .14, .1, a, 0, .27, 0); box(o, .09, .2, .1, a, .15, .37, 0); box(o, .14, .08, .1, a, .2, .46, 0); box(o, .04, .18, .1, b, -.11, .12, 0); box(o, .04, .18, .1, b, .11, .12, 0); box(o, .42, .035, .14, w, 0, .02, 0); }
    if (k % 6 === 5) { ball(o, .17, a, 0, .17, 0, 9); cyl(o, .173, .173, .05, w, 0, .17, 0, 10); } };
  for (let r = 0; r < 6; r++) {
    const g = new THREE.Group(); toys.add(g); const ms = COL.map(c => mat(c)); rows.push({ g, ms }); const y = .55 + r * .72;
    box(g, 6, .06, .5, plank, 0, y - .03, -2.8); box(g, .5, .06, 5.4, plank, -2.8, y - .03, 0); box(g, .5, .06, 5.4, plank, 2.8, y - .03, 0);
    for (let i = 0; i < 11; i++) toy(g, r * 5 + i * 7 + (i >> 1), ms, -2.4 + i * .48, y, -2.78, (R(i + r) - .5) * .6);
    for (let i = 0; i < 9; i++) { toy(g, r * 3 + i * 5 + 2, ms, -2.78, y, -2.2 + i * .5, 1.57 + (R(i + r) - .5) * .5); toy(g, r * 7 + i * 5 + 1, ms, 2.78, y, -2.2 + i * .5, -1.57 + (R(i + r + 3) - .5) * .5); }
  }
  const floorM = COL.map(c => mat(c)); [[-1.3, -1.5], [1.25, -1.6], [-1.5, -.4], [1.5, -.5], [-.75, -2.0], [.8, -2.1]].forEach(([x, z], i) => { const h = new THREE.Group(); toys.add(h); h.scale.setScalar(1.7); toy(h, i * 7 + i, floorM, x / 1.7, .005, z / 1.7, R(i, 1) - .5); });
  const dL = new THREE.Group(), dR = new THREE.Group(); toys.add(dL, dR); dL.position.set(-1.1, 0, 2.9); dR.position.set(1.1, 0, 2.9);
  box(dL, 1.1, 3.6, .08, logM, .55, 1.8, 0); box(dR, 1.1, 3.6, .08, logM, -.55, 1.8, 0); ball(dL, .05, mat(0xe8c060), .98, 1.5, .08, 6); ball(dR, .05, mat(0xe8c060), -.98, 1.5, .08, 6);
  const front = new THREE.Group(); toys.add(front); box(front, 3, 6, .1, logM, -2.62, 3, 2.9); box(front, 3, 6, .1, logM, 2.62, 3, 2.9); box(front, 3, 2.6, .1, logM, 0, 4.9, 2.9);
  const postI = persona("cartero"); toys.add(postI);
  const toyLight = (on = 1) => { setWorld({ amb: C(.42 + .38 * on, .32 + .3 * on, .26 + .24 * on), sunDir: [-.2, -1, -.6], sunCol: C(.3 * on, .26 * on, .2 * on), ptPos: [0, 2.6, .6], ptCol: C(1.1 * on, .85 * on, .5 * on), ptFall: .06, fogNear: 9, fogFar: 22, fogCol: 0x140c08 }); };
  const litRows = f => rows.forEach((r, i) => { const k = clamp(f - i); r.ms.forEach((m, j) => { m.uniforms.uColor.value.set(COL[j]).multiplyScalar(lerp(.1, 1, k)); m.uniforms.uEmis.value.set(COL[j]).multiplyScalar(.22 * k + .5 * k * (1 - k)); }); });

  // ================= DATOS =================
  const data = new THREE.Scene(); data.background = new THREE.Color(0x24345c);
  flat(data, 80, 40, mat(0x5a6fa0), 15, 0, 0);
  const turn = cyl(data, .75, .8, .14, mat(0xe8c060), 0, .07, 0, 18); const postD = persona("cartero"); data.add(postD); postD.position.y = .14;
  const grid = new THREE.GridHelper(14, 28, 0x7aa0e0, 0x466098); grid.position.set(0, .01, 0); data.add(grid);
  // hoja donde se dibuja al cartero trazo a trazo (dibujo propio)
  const L = [], ln = (...p) => L.push(p), arc = (cx, cy, rx, ry, a, b, n = 16) => L.push(Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(lerp(a, b, i / n)) * rx, cy + Math.sin(lerp(a, b, i / n)) * ry]));
  arc(64, 74, 27, 33, 0, 6.29, 26); arc(64, 47, 33, 7, 0, 6.29, 20); ln([36, 44], [40, 24], [88, 24], [92, 44]); ln([58, 28], [70, 28], [70, 37], [58, 37], [58, 28]);
  arc(53, 70, 5, 6, 0, 6.29, 12); arc(75, 70, 5, 6, 0, 6.29, 12); ln([47, 60], [59, 58]); ln([69, 58], [81, 60]); ln([64, 72], [71, 85], [62, 86]); arc(64, 90, 12, 7, .2, 2.9, 10);
  ln([38, 108], [18, 124], [12, 158]); ln([90, 108], [110, 124], [116, 158]); ln([50, 106], [64, 126], [78, 106]); ln([64, 126], [58, 134], [64, 156], [70, 134], [64, 126]); for (let i = 0; i < 6; i++) ln([92 - i * 2, 62 + i * 7], [84 - i * 2, 72 + i * 6]);
  const lens = L.map(p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)), tot = lens.reduce((a, b) => a + b);
  const tipAt = f => { let d = f * tot; for (let i = 0; i < L.length; i++) { if (d > lens[i]) { d -= lens[i]; continue; } for (let j = 1; j < L[i].length; j++) { const [a, b] = [L[i][j - 1], L[i][j]], s = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= s) return [lerp(a[0], b[0], d / s), lerp(a[1], b[1], d / s)]; d -= s; } } return L.at(-1).at(-1); };
  const paperC = {}, paperTex = (f, col) => paperC[f + "_" + col] ??= tex(256, g => { g.scale(2, 2); g.fillStyle = "#fbf4e4"; g.fillRect(0, 0, 128, 160);
    if (col) { g.save(); g.beginPath(); g.rect(0, 0, 128 * col / 10, 160); g.clip(); const fill = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.fill(); };
      fill("#8fb4e0", [[0, 0], [128, 0], [128, 160], [0, 160]]); fill("#3a5a9a", [[38, 106], [18, 124], [12, 160], [116, 160], [110, 124], [90, 106]]); fill("#f6efe0", [[50, 106], [64, 126], [78, 106]]); fill("#e0a83a", [[64, 126], [58, 134], [64, 156], [70, 134]]);
      g.fillStyle = "#f0c09a"; g.beginPath(); g.ellipse(64, 74, 27, 33, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(150,70,60,.45)"; g.beginPath(); g.ellipse(94, 80, 24, 44, .2, 0, 7); g.fill(); g.fillStyle = "rgba(255,240,200,.6)"; g.beginPath(); g.ellipse(44, 66, 10, 20, .2, 0, 7); g.fill(); g.restore();
      fill("#2c4678", [[36, 44], [40, 24], [88, 24], [92, 44]]); g.beginPath(); g.ellipse(64, 47, 33, 7, 0, 0, 7); g.fill(); fill("#e8c060", [[58, 28], [70, 28], [70, 37], [58, 37]]); g.fillStyle = "#fff"; for (const x of [53, 75]) { g.beginPath(); g.ellipse(x, 70, 5, 6, 0, 0, 7); g.fill(); } g.fillStyle = "#2a4a6a"; for (const x of [54, 76]) { g.beginPath(); g.arc(x, 71, 2.5, 0, 7); g.fill(); } g.restore(); }
    g.strokeStyle = "#3a3640"; g.lineWidth = 1.7; g.lineCap = g.lineJoin = "round"; let d = f / 40 * tot;
    L.forEach((p, i) => { if (d <= 0) return; g.beginPath(); g.moveTo(...p[0]); for (let j = 1; j < p.length && d > 0; j++) { const s = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]), q = Math.min(1, d / s); g.lineTo(lerp(p[j - 1][0], p[j][0], q), lerp(p[j - 1][1], p[j][1], q)); d -= s; } g.stroke(); }); }, 320);
  const desk = new THREE.Group(); data.add(desk); desk.position.set(12, 0, 0); box(desk, 6, 5, .1, plank, 0, 1.5, -.12);
  const paperM = mat(0xffffff, { map: paperTex(0, 0) }); const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), paperM); sheet.position.set(0, 1.5, 0); desk.add(sheet);
  const pencil = new THREE.Group(); desk.add(pencil); const pb = cyl(pencil, .045, .045, .9, mat(0xf2b832), 0, .6, 0, 6); const pt = cone(pencil, .045, .14, 6, mat(0xf0d0a0), 0, 0, 0); pt.rotation.x = Math.PI; pt.position.y = .08; cyl(pencil, .046, .046, .1, mat(0xe07a8a), 0, 1.08, 0, 6); pencil.rotation.set(.75, 0, -.6);
  // siete premios y un sobre dorado
  const aw = new THREE.Group(); data.add(aw); aw.position.set(24, 0, 0); const gold = mat(0xf0b838, { emis: 0x2a1a00 }), base = mat(0x4a2c1c); box(aw, 2.6, .5, .7, mat(0x7a3040), 0, .25, 0); box(aw, 1.9, 1.0, .6, mat(0x8a3848), 0, .5, -.6); box(aw, 1.2, 1.5, .6, mat(0x9a4050), 0, .75, -1.2);
  const cups = [[-.62, .5, 0], [0, .5, 0], [.62, .5, 0], [-.5, 1.0, -.6], [.5, 1.0, -.6], [-.28, 1.5, -1.2], [.28, 1.5, -1.2]].map(([x, y, z]) => { const g = new THREE.Group(); g.position.set(x, y, z); aw.add(g); box(g, .24, .1, .24, base, 0, .05, 0); cyl(g, .03, .06, .16, gold, 0, .18, 0, 8); cyl(g, .15, .05, .2, gold, 0, .35, 0, 10); const s = ball(g, .07, gold, 0, .5, 0, 6); s.scale.y = 1.2; return g; });
  const env = new THREE.Group(); aw.add(env); box(env, .9, .58, .03, mat(0xf6cc50, { emis: 0x3a2800 })); const fl2 = new THREE.Mesh(new THREE.ConeGeometry(.5, .3, 3), mat(0xd89a28)); const fs = new THREE.Shape(); fs.moveTo(-.45, .29); fs.lineTo(.45, .29); fs.lineTo(0, -.04); fl2.geometry = new THREE.ShapeGeometry(fs); fl2.position.z = .018; env.add(fl2); ball(env, .075, mat(0xc02828), 0, -.02, .03, 8).scale.z = .4;
  const dataLight = x => setWorld({ amb: C(.8, .82, .95), sunDir: [-.5, -.9, -.7], sunCol: C(.55, .5, .42), ptPos: [x, 2.4, 2.5], ptCol: C(.35, .3, .2), ptFall: .06, fogNear: 7, fogFar: 20, fogCol: 0x24345c });

  // ================= PLACA: el pueblo con las luces encendidas =================
  const eve = new THREE.Scene(); eve.background = new THREE.Color(0x24366a);
  flat(eve, 80, 80, snowM, 0, 0, -10); village(eve, -5, true); mountains(eve, -30, mat(0x5a70a8));
  const tree = new THREE.Group(); eve.add(tree); tree.position.set(0, 0, -2.4); cyl(tree, .14, .18, .6, mat(0x5a3a28), 0, .3, 0, 6); const tg = mat(0x2f8a58); for (let k = 0; k < 4; k++) cone(tree, 1.1 - k * .25, 1.05, 9, tg, 0, .45 + k * .58, 0);
  const bulbs = []; for (let i = 0; i < 34; i++) { const h = i / 34, a = i * 2.1, r = (1.08 - h * .88); bulbs.push(ball(tree, .055, glow([0xffd040, 0xff5040, 0x50b0ff, 0xff80c0][i % 4]), Math.cos(a) * r, .62 + h * 2.25, Math.sin(a) * r, 5)); }
  const star = ball(tree, .15, glow(0xffe070), 0, 3.35, 0, 5);
  const eveSnow = nieve(eve, 420, [14, 8, 16], 3);
  const eveLight = () => setWorld({ amb: C(.55, .66, 1.05), sunDir: [.4, -1, -.4], sunCol: C(.28, .34, .5), ptPos: [0, 1.6, -.6], ptCol: C(1.1, .75, .35), ptFall: .1, fogNear: 7, fogFar: 30, fogCol: 0x24366a });

  // ================= TOMAS =================
  // El buzón se ve igual al inicio y al final para que el video empalme en loop.
  const boxView = k => shoot([lerp(.62, .2, k), lerp(1.62, 1.42, k), lerp(2.35, 1.35, k)], [0, lerp(1.32, 1.3, k), .1]);
  const mailbox = (t, open, k) => { dayLight(); townSnow(t); townPeople(false); postT.visible = bag.visible = false; mb.visible = true; mdoor.rotation.x = open; boxView(k); return town; };
  const SH = [
    [0, 3.42, t => { letter.visible = false; return mailbox(t, 1.9 * easeOutBack(prog(t, .7, .55), 1), easeInOut(prog(t, .1, 3.2))); }],
    [3.42, 7.08, t => { seaLight(); seaSnow(t, 1.2); const k = prog(t, 3.42, 3.66); boat.position.set(.25, .03 + Math.sin(t * 2) * .04, lerp(.4, -.7, k)); boat.rotation.set(0, .25, Math.sin(t * 1.7) * .04);
      still(postB); postB.rotation.y = .35; postB.userData.head.rotation.y = t > 5.6 ? -.35 : .1; postB.userData.armR.rotation.x = -.5; postB.userData.face(t > 5.5 ? "shock" : "neutral"); shoot([lerp(-1.3, -.8, k), lerp(1.7, 1.9, k), lerp(4.6, 3.5, k)], [.15, 1.5, -1]); return sea; }],
    [7.08, 11.55, t => { dayLight(); townSnow(t); townPeople(false); letter.visible = false; mb.visible = false; postT.visible = bag.visible = true; postT.position.set(-.3, 0, .2); postT.rotation.y = .25; bag.position.set(.42, 0, .55); bag.rotation.z = 0; still(postT);
      const sad = t > 10.1; postT.userData.face(sad ? "shock" : "neutral"); postT.userData.head.rotation.set(sad ? 0 : .3, sad ? 0 : .35, 0); postT.userData.armL.rotation.z = sad ? -.0 : 0; if (sad) { postT.userData.armL.rotation.x = postT.userData.armR.rotation.x = -2.75; } else postT.userData.armR.rotation.x = -.8;
      if (sad) bag.rotation.z = -1.35 * easeOut(prog(t, 10.2, .4)); const k = easeInOut(prog(t, 7.08, 4.4)); shoot([lerp(.9, .3, k), lerp(2.3, 1.7, k), lerp(4.7, 4.2, k)], [.05, 1.6, .2]); return town; }],
    [11.55, 14.4, t => { dayLight(); townSnow(t); townPeople(true); mb.visible = postT.visible = bag.visible = letter.visible = false;
      nA.forEach((p, i) => { still(p); p.position.set(-.72 - i * .32, 0, -.2 - i * .9 + .5); p.rotation.y = .95; p.userData.armR.rotation.x = -1.6 - Math.sin(t * 9 + i) * .5; p.userData.face("neutral"); });
      nB.forEach((p, i) => { still(p); p.position.set(.72 + i * .32, 0, -.2 - i * .9 + .5); p.rotation.y = -.95; p.userData.armL.rotation.x = -1.6 - Math.sin(t * 9 + i + 2) * .5; p.userData.face("neutral"); });
      balls.forEach((b, i) => { const u = (t * 1.5 + i / 6) % 1, d = i % 2 ? 1 : -1; b.position.set(lerp(-.8, .8, u) * d, 1.45 + Math.sin(u * 3.14) * .5, .5 - (i % 3) * .35); });
      const k = easeInOut(prog(t, 11.55, 2.85)); shoot([lerp(-.3, .2, k), lerp(1.5, 1.45, k), lerp(5.0, 4.0, k)], [0, 1.25, 0]); return town; }],
    [14.4, 15.76, t => { dayLight(); townSnow(t); townPeople(false); mb.visible = postT.visible = bag.visible = letter.visible = false; nA[0].visible = nB[0].visible = true; const k = easeOut(prog(t, 14.45, .5)), s = Math.sin(t * 50) * .006;
      still(nA[0]); still(nB[0]); nA[0].position.set(lerp(-.5, -.27, k), 0, 0); nB[0].position.set(lerp(.5, .27, k), 0, 0); nA[0].rotation.y = 1.0; nB[0].rotation.y = -1.0; shoot([s, 1.75 + s, lerp(2.3, 1.75, k)], [0, 1.72, 0]); return town; }],
    [15.76, 18.68, t => { nightLight(); woodSnow(t); const k = easeInOut(prog(t, 15.76, 2.9)); postW.position.set(-.5, 0, lerp(-2.0, -2.5, k)); postW.rotation.y = Math.PI - .15; still(postW); if (t > 17.4) postW.userData.armL.rotation.z = -.5;
      ba.rotation.x = -lerp(.1, .9, easeInOut(prog(t, 16.9, .9))); shoot([lerp(.5, .3, k), lerp(1.2, 1.35, k), lerp(1.7, .1, k)], [0, 1.5, -6.2]); return wood3; }],
    [18.68, 21.1, t => { const f = prog(t, 19.1, 1.35) * 7; toyLight(clamp(f / 5)); litRows(f); front.visible = dL.visible = dR.visible = true; postI.visible = false; const o = easeOut(prog(t, 18.72, .6)); dL.rotation.y = 1.75 * o; dR.rotation.y = -1.75 * o;
      const k = easeInOut(prog(t, 18.72, 2.3)); shoot([0, lerp(1.6, 1.8, k), lerp(5.2, 2.2, k)], [0, lerp(1.7, 2.2, k), -2.8]); return toys; }],
    [21.1, 25.6, t => { toyLight(1); litRows(7); front.visible = dL.visible = dR.visible = false; postI.visible = true; postI.position.set(0, 0, -.5); still(postI); postI.userData.face("grin"); const a = lerp(-.55, .55, easeInOut(prog(t, 21.1, 4.5))); postI.rotation.y = a * .5; postI.userData.armL.rotation.z = -.9; postI.userData.armR.rotation.z = .9; postI.userData.head.rotation.x = -.15;
      shoot([Math.sin(a) * 3.6, 1.5, -.5 + Math.cos(a) * 3.6], [0, 1.95, -.9]); return toys; }],
    [25.6, 28.32, t => { dataLight(0); postD.rotation.y = Math.sin((t - 25.6) * 1.9 - .9) * .75; still(postD); postD.userData.face("smile"); postD.userData.armR.rotation.x = -.4; const k = easeInOut(prog(t, 25.6, 2.7)); shoot([0, 1.8, lerp(4.6, 3.9, k)], [0, 1.72, 0]); return data; }],
    [28.32, 31.1, t => { dataLight(12); const f = Math.round(prog(t, 28.35, 1.35) * 40), c = Math.round(prog(t, 29.85, .7) * 10); paperM.uniforms.map.value = paperTex(f, c); const [px, py] = f < 40 ? tipAt(f / 40) : [128 * c / 10, 60 + Math.sin(t * 30) * 30]; pencil.visible = c < 10; pencil.position.set((px / 128 - .5) * 1.6, 1.5 + (.5 - py / 160) * 2, .03);
      const k = easeInOut(prog(t, 28.32, 2.7)); shoot([12 + lerp(.35, 0, k), lerp(1.3, 1.5, k), lerp(3.3, 2.9, k)], [12, 1.62, 0]); return data; }],
    [31.1, 34.58, t => { dataLight(24); cups.forEach((g, i) => { const s = easeOutBack(prog(t, 31.35 + i * .19, .28)); g.visible = s > .01; g.scale.setScalar(Math.max(s, .01) * 1.15); g.rotation.y = t; });
      const e = easeOutBack(prog(t, 33.1, .45), 1.1); env.visible = t > 33.1; env.position.set(0, lerp(3.2, 1.3, e), 1.0); env.rotation.set(0, Math.sin(t * 2) * .18, -.07); const k = easeInOut(prog(t, 31.1, 3.4)); shoot([24 + lerp(-.5, .3, k), lerp(1.6, 1.75, k), lerp(5, 4.4, k)], [24, 1.3, -.4]); return data; }],
    [34.58, 37.85, t => { eveLight(); eveSnow(t); bulbs.forEach((b, i) => b.scale.setScalar(Math.sin(t * 5 + i * 1.7) > -.2 ? 1.15 : .7)); star.scale.setScalar(1 + Math.sin(t * 4) * .12); const k = easeInOut(prog(t, 34.58, 3.2)); shoot([lerp(-.6, .2, k), lerp(1.4, 1.7, k), lerp(5.2, 4.2, k)], [0, 2.15, -2.6]); return eve; }],
    // la carta llega volando y entra por la ranura
    [37.85, 99, t => { const a = easeInOut(prog(t, 38.0, 2.5)), b = easeInOut(prog(t, 40.75, .5)); letter.visible = b < 1; letter.position.set(lerp(.42, 0, a) + Math.sin(t * 3) * .12 * (1 - a), lerp(1.95, 1.435, a) + Math.sin(t * 4) * .05 * (1 - a), lerp(.75, .62, a) - b * .45); letter.rotation.set((1 - a) * 1.1 + .0, (1 - a) * 1.2, (1 - a) * Math.sin(t * 3) * .5);
      flag.rotation.x = 1.4 - 1.4 * easeOutBack(prog(t, 41.2, .3)) + 1.4 * prog(t, PL, .5); const k = t < 40.6 ? easeInOut(prog(t, 39.2, 1.4)) * .85 : .85 * (1 - easeInOut(prog(t, 41.2, .8))); web.visible = true; return mailbox(t, 0, k); }],
  ];

  const PUNCH = [[1.56, 2], [5.6, 6], [8.3, 8.8], [10.21, 10.7], [14.56, 15], [17.5, 18], [20.1, 20.6], [24.92, 25.35], [27.4, 27.9], [31.7, 32.1], [33.2, 33.7], [35.75, 36.2], [40.7, 41.1]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .08 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1).map(s => s[0]);
  const TITLES = [
    { t0: -1, t1: 3.42, lines: ["NADIE ESCRIBE", "CARTAS AQUÍ"], accent: true, size: 118 },
    { t0: 8.3, t1: 11.55, lines: ["6.000 CARTAS", "EN UN AÑO"], accent: true, size: 115 },
    { t0: 21.1, t1: 25.6, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 23.54 },
    { t0: 26.4, t1: 28.32, lines: ["¿HECHA EN", "COMPUTADOR?"], size: 115 },
    { t0: 28.5, t1: 31.1, lines: ["PERSONAJES", "DIBUJADOS A MANO"], accent: true, size: 100 },
    { t0: 31.22, t1: 33.1, lines: ["7 PREMIOS", "ANNIE"], size: 125 },
    { t0: 33.1, t1: 34.58, lines: ["NOMINADA", "AL ÓSCAR"], accent: true, size: 125 },
    { t0: 34.75, t1: 37.85, lines: ["KLAUS"], size: 160, sello: "(2019) · EN NETFLIX", selloT: 36.73 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, 11, 4).map(x => [x, "wind"]), ...range(0, 15, 6).map(x => [x, "drone"]), ...range(18.7, DUR - 2, 6).map(x => [x, "pad"]),
    [.65, "creak"], [1.2, "impact"], [3.45, "sea"], ...cuts.map(c => [c - .08, "whoosh"]), [8.3, "pop"], [10.25, "impact"],
    [11.8, "grunt"], [12.7, "grunt"], [13.5, "grunt"], [13.0, "riser"], [14.5, "impact"], [14.52, "axe"], [15.9, "wind"], [16.0, "steps"], [17.0, "heart"], [17.75, "axe"],
    [18.7, "door"], [19.1, "chime"], [19.3, "cajita"], [20.2, "chime"], [23.54, "pop"], [24.92, "pop"], [26.4, "pop"], [28.4, "pencil"], [29.3, "pencil"], [29.85, "riser"],
    ...cups.map((_, i) => [31.35 + i * .19, "tick"]), [32.6, "applause"], [33.15, "impact"], [34.7, "chime"], [36.73, "pop"], [37.9, "cajita"], [40.75, "page"], [41.15, "knock"], [PL, "impact"],
  ];
  return {
    dur: DUR, voice: VOICE, watermark: "Videoclub64", subStyle: { y: 1130, size: 92, maxWords: 3 }, titles: TITLES,
    subs: VOZ.map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .1), s]), sfx: SFX,
    update(t) {
      const scene = (SH.find(([a, b]) => t >= a && t < b) || SH.at(-1))[2](t);
      if (t < 3.42) flag.rotation.x = 1.4;
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      return { scene, camera: cam, dark: t >= 15.42 && t < 15.76 ? 1 : 0, flash: fl(33.15, 6, .25), zoom: zoomAt(t) };
    },
  };
}
