// Videoclub64 · "No abras este libro" — Up: Una aventura de altura (2009) · 48,8 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono) · audio/voz.mp3 sin editar (48,0 s). Tiempos MEDIDOS con silencedetect.
import { mat, setWorld, tex, box, prism, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const PLATAFORMA = "DISNEY+";
const VOICE = "videos/2026-12-15-up-teaser/audio/voz.wav";
const VOZ = [
  [0.0, 1.51, "No abras este *libro*…"],
  [1.99, 2.68, "todavía no."],
  [3.13, 3.75, "Es de *Ellie*."],
  [4.03, 5.13, "Lo guarda desde niña."],
  [5.51, 6.33, "Adentro dice:"],
  [6.53, 7.82, "cosas que voy a *hacer*."],
  [8.16, 9.04, "Y está en *blanco*."],
  [9.36, 11.22, "Pero lo más fuerte está *antes*."],
  [11.47, 12.57, "En *cuatro minutos*,"],
  [12.66, 13.73, "sin *diálogos*,"],
  [13.86, 15.78, "Pixar te cuenta una *vida entera*…"],
  [16.13, 17.69, "y te rompe el *corazón*."],
  [18.05, 19.98, "Esto es *Videoclub64*:"],
  [20.16, 21.29, "joyitas del cine."],
  [21.57, 22.01, "*Sígueme*."],
  [22.41, 25.9, "Carl, ya viudo, ata más de *veinte mil globos* a su casa…"],
  [26.02, 27.83, "y despega rumbo a *Sudamérica*."],
  [28.07, 29.86, "Con un *niño* escondido en el porche."],
  [30.16, 31.29, "Ese lugar *existe*."],
  [31.41, 33.56, "Está inspirado en los *tepuyes* de Venezuela,"],
  [33.65, 36.52, "y el equipo de Pixar viajó hasta allá para *dibujarlos*."],
  [36.77, 40.2, "Fue la primera película animada en inaugurar el Festival de *Cannes*."],
  [40.49, 42.77, "Y lo que Carl encuentra al *final* del libro…"],
  [43.13, 44.42, "eso tienes que *verlo tú*."],
  [44.79, 46.14, "Mándaselo a quien *lloró* con Up."],
  [46.57, 47.92, "Y si encuentras este *libro*…"],
];
const PL = 48.04, DUR = 48.8;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: false });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const skyT = (a, b, c) => tex(64, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 128);
  const textT = (lines, { bg = "#efe4c8", fg = "#5a3a22", size = 11, w = 64, h = 64, y0 = 22, lh = 13, deco = null } = {}) => tex(w, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); if (deco) deco(g, w, h);
    g.fillStyle = fg; g.font = `bold ${size}px sans-serif`; g.textAlign = "center"; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh)); }, h);
  const BALL_COLS = [0xff4a4a, 0xffd23a, 0x3ab0ff, 0x5ad06a, 0xff8ad0, 0xb07aff, 0xff9a3a, 0x4ae0d0];
  const BALL_M = BALL_COLS.map(c => mat(c, { emis: new THREE.Color(c).multiplyScalar(.35).getHex() }));
  const ballGeo = new THREE.SphereGeometry(.22, 6, 5);

  // ================= LA CASA (se construye una por escena) =================
  const sidingT = tex(32, g => { g.fillStyle = "#9ec8d8"; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < 32; y += 4) g.fillRect(0, y, 32, 1); });
  const roofT = tex(32, g => { g.fillStyle = "#4a5a7a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3a4866"; for (let y = 0; y < 32; y += 4) for (let x = (y / 4) % 2 * 3; x < 32; x += 6) g.fillRect(x, y, 5, 3); });
  const winT = tex(16, g => { g.fillStyle = "#ffe0a0"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#f4f0e8"; g.fillRect(7, 0, 2, 16); g.fillRect(0, 7, 16, 2); g.strokeStyle = "#e86a8a"; g.lineWidth = 2; g.strokeRect(0, 0, 16, 16); });
  function makeHouse(parent, lit = .6) {
    const h = new THREE.Group(); parent.add(h);
    box(h, 3, 2.2, 2.6, mat(0xffffff, { map: sidingT, repeat: 2 }), 0, 1.1, 0);
    box(h, 3.1, .25, 2.7, mat(0xf2d26a), 0, 2.25, 0);                      // moldura amarilla
    const rf = prism(h, 3.5, 1.6, 2.9, mat(0xffffff, { map: roofT, repeat: 2 }), 0, 2.35, 0); rf.rotation.y = Math.PI / 2;
    box(h, 1.2, 1.1, 1.2, mat(0xffffff, { map: sidingT }), .9, 2.9, .5); prism(h, 1.4, .7, 1.4, mat(0xffffff, { map: roofT }), .9, 3.45, .5); // torrecita
    const chim = box(h, .45, 1.4, .45, mat(0xa86a4a), -.8, 3.4, -.4);
    const wm = mat(0x000000, { map: winT, emis: new THREE.Color(0xffd890).multiplyScalar(lit).getHex() });
    for (const x of [-.85, .85]) plane(h, .6, .6, wm, x, 1.3, 1.31);
    plane(h, .5, .5, wm, .9, 2.95, 1.11); plane(h, .6, .6, wm, -1.51, 1.3, 0, -Math.PI / 2); plane(h, .6, .6, wm, 1.51, 1.3, 0, Math.PI / 2);
    box(h, .55, 1.0, .05, mat(0x8a3a5a), 0, .55, 1.32);                       // puerta
    box(h, 3.2, .12, .9, mat(0xc8a070), 0, .2, 1.75);                          // porche
    for (const x of [-1.5, 1.5]) box(h, .1, 1.3, .1, mat(0xf4f0e8), x, .85, 2.15);
    box(h, 3.3, .1, 1.0, mat(0xe86a8a), 0, 1.5, 1.75);                         // techito del porche
    h.userData.chim = new THREE.Vector3(-.8, 4.1, -.4);
    return h;
  }
  // racimo de globos: k = 0..1 cuánto salió de la chimenea
  function makeBalloons(parent, house, n = 170, c = [0, 7.6, 0], rad = [3.4, 2.2, 3.0]) {
    const bs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(ballGeo, BALL_M[i % BALL_M.length]); parent.add(m);
      const u = R(i, 6.283), v = Math.acos(1 - 2 * R(i + 99, 1)), r = Math.cbrt(R(i + 33, 1));
      bs.push([m, new THREE.Vector3(c[0] + Math.sin(v) * Math.cos(u) * rad[0] * r, c[1] + Math.cos(v) * rad[1] * r, c[2] + Math.sin(v) * Math.sin(u) * rad[2] * r), R(i + 7, .55)]); }
    const strings = []; for (let i = 0; i < 6; i++) { const s = box(parent, .025, 1, .025, mat(0xdddddd), 0, 0, 0); strings.push(s); }
    return (k, t = 0) => {
      house.updateMatrixWorld(); const ch = house.userData.chim.clone().applyMatrix4(house.matrixWorld);
      const base = house.position, sc = house.scale.x;
      bs.forEach(([m, tg, d], i) => { const q = easeOut(clamp((k - d) / .45)); m.visible = q > 0;
        const tgt = tg.clone().multiplyScalar(sc).add(base); m.position.set(lerp(ch.x, tgt.x, q), lerp(ch.y, tgt.y, q) + Math.sin(t * 2 + i) * .04 * q, lerp(ch.z, tgt.z, q));
        m.scale.setScalar(lerp(.3, 1, q) * sc); });
      strings.forEach((s, i) => { const on = k > .55; s.visible = on; const top = new THREE.Vector3(c[0] + (R(i, 1.6) - .8), c[1] - rad[1] * .8, c[2] + (R(i + 5, 1.6) - .8)).multiplyScalar(sc).add(base);
        const mid = ch.clone().add(top).multiplyScalar(.5); s.position.copy(mid); s.scale.y = ch.distanceTo(top); s.lookAt(top); s.rotateX(Math.PI / 2); });
    };
  }

  // ================= LIBRO (gancho, páginas y cierre) =================
  const bookS = new THREE.Scene(); bookS.background = new THREE.Color(0x07060a);
  const tableT = tex(32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${96 + (R(y, 22) | 0)},${60 + (R(y + 3, 12) | 0)},34)`; g.fillRect(0, y, 32, 1); } });
  flat(bookS, 12, 12, mat(0xffffff, { map: tableT, repeat: 3 }), 0, 0, 0);
  const coverT = textT(["MI LIBRO", "DE", "AVENTURAS"], { bg: "#7a4a2a", fg: "#f2d890", size: 10, y0: 24, lh: 12,
    deco: (g, w, h) => { g.strokeStyle = "#f2d890"; g.lineWidth = 2; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#5a3418"; g.fillRect(0, 0, 6, h); } });
  const book = new THREE.Group(); bookS.add(book);
  const bookBase = box(book, 1.2, .14, 1.55, mat(0xf0e6cc), 0, .07, 0);            // canto de hojas
  const coverPiv = new THREE.Group(); coverPiv.position.set(-.6, .15, 0); book.add(coverPiv);
  const coverM = mat(0xffffff, { map: coverT, emis: 0x2a2018 });
  const cover = box(coverPiv, 1.24, .03, 1.6, [mat(0x6a3a1e), mat(0x6a3a1e), coverM, mat(0x6a3a1e), mat(0x6a3a1e), mat(0x6a3a1e)], .62, 0, 0);
  // libro abierto
  const openB = new THREE.Group(); bookS.add(openB);
  const pageHead = textT(["COSAS QUE", "VOY A HACER"], { size: 9, y0: 14, lh: 11, deco: (g) => { g.fillStyle = "rgba(90,58,34,.18)"; for (let y = 34; y < 60; y += 6) g.fillRect(8, y, 48, 1); } });
  const pageBlank = tex(32, g => { g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(90,58,34,.08)"; g.fillRect(0, 0, 2, 32); });
  const pagePhotos = tex(64, g => { g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#5a3a22"; g.font = "bold 7px sans-serif"; g.textAlign = "center"; g.fillText("CARL Y ELLIE", 32, 10); });
  box(openB, 2.5, .08, 1.6, mat(0x6a3a1e), 0, .04, 0);
  const pL = flat(openB, 1.2, 1.5, mat(0xffffff, { map: pageBlank, emis: 0x2a2620 }), -.61, .1, 0);
  const pR = flat(openB, 1.2, 1.5, mat(0xffffff, { map: pageHead, emis: 0x2a2620 }), .61, .1, 0);
  const flipPiv = new THREE.Group(); flipPiv.position.set(0, .11, 0); openB.add(flipPiv);
  const flipM = mat(0xffffff, { map: pageHead, emis: 0x2a2620, side: THREE.DoubleSide });
  const flipP = flat(flipPiv, 1.2, 1.5, flipM, .61, 0, 0);
  const hand = new THREE.Group(); bookS.add(hand); hand.scale.setScalar(.75); const skinOld = mat(0xecd0b6, { emis: 0x4a3426 });
  box(hand, .32, .1, .42, skinOld, 0, 0, 0); for (let i = 0; i < 4; i++) box(hand, .06, .06, .26, skinOld, -.11 + i * .075, 0, -.32); box(hand, .08, .07, .2, skinOld, .2, 0, -.05);
  box(hand, .3, .26, .6, mat(0x8a8680, { emis: 0x1a1a1a }), .05, .03, .55);                              // manga del saco
  const dust = []; for (let i = 0; i < 16; i++) dust.push(box(bookS, .015, .015, .015, glow(0xffe8b0), 0, 0, 0));
  const bookLight = () => setWorld({ amb: 0x8a8090, sunDir: [-.3, -1, -.4], sunCol: 0xffe2b0, ptPos: [.4, 1.6, .6], ptCol: 0xffc070, ptFall: .5, fogNear: 4, fogFar: 14, fogCol: 0x07060a });
  // modo: "cerrado" (gancho/cierre) | "abierto"
  const bookShot = (lt, { open = false, flip = 0, cover0 = 0, handK = 0, dz = 0, top = false, page = "head" } = {}) => {
    bookLight(); book.visible = !open; openB.visible = open; hand.visible = !open;
    coverPiv.rotation.z = cover0 * 1.2;
    hand.position.set(lerp(1.3, .5, easeOut(handK)), .3 + Math.sin(lt * 11) * .012, lerp(1.1, .5, easeOut(handK))); hand.rotation.set(0, -.35, Math.sin(lt * 9) * .03);
    pR.material.uniforms.map.value = page === "head" ? pageHead : page === "fotos" ? pagePhotos : pageBlank;
    flipPiv.rotation.z = flip * Math.PI; flipP.visible = flip > 0;
    dust.forEach((p, i) => { const a = (lt * .08 + R(i, 1)) % 1; p.position.set(R(i + 3, 2.4) - 1.2, .2 + a * 1.6, R(i + 8, 1.6) - .8); });
    if (top) { cam.position.set(lerp(.75, .6, clamp(lt / 2.4)), lerp(3.3, 2.7, clamp(lt / 2.4)) - dz, lerp(1.0, .7, clamp(lt / 2.4))); cam.lookAt(.55, .1, -.05); }
    else { const k = clamp(lt / 3); cam.position.set(lerp(.5, .2, k), lerp(1.55, 1.15, k), lerp(2.5, 1.85, k) - dz); cam.lookAt(0, .12, -.05); }
    return bookS;
  };

  // ================= CUARTO DE NIÑA (Ellie y su libro) =================
  const kidS = new THREE.Scene(); kidS.background = new THREE.Color(0x120a08);
  const wallp = tex(32, g => { g.fillStyle = "#d8b88a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c8a070"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 3, 32); });
  const kroom = new THREE.Mesh(roomGeo(8, 4, 8), mat(0xffffff, { map: wallp, repeat: 3 })); kroom.position.y = 2; kidS.add(kroom);
  flat(kidS, 8, 8, mat(0xffffff, { map: tableT, repeat: 4 }), 0, .01, 0);
  const globo = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), mat(0x3a8ad0)); globo.position.set(-1.4, 1.1, -1.2); kidS.add(globo); box(kidS, .5, .8, .5, mat(0x6a4a2a), -1.4, .4, -1.2);
  const plane1 = new THREE.Group(); kidS.add(plane1); box(plane1, .9, .12, .16, mat(0xd83a3a)); box(plane1, .16, .08, .9, mat(0xf2d26a)); plane1.position.set(1.0, 2.8, -1.5);
  const eK = persona("ellieNina"); kidS.add(eK);
  const kBook = box(eK.userData.armR, .3, .4, .06, mat(0xffffff, { map: coverT }), -.17, -.7, .14);
  const kidLight = () => setWorld({ amb: 0xb0a090, sunDir: [-.4, -.6, -1], sunCol: 0xffe0b0, ptPos: [.5, 2.2, 1.5], ptCol: 0xffb070, ptFall: .2, fogNear: 8, fogFar: 22, fogCol: 0x120a08 });

  // ================= BARRIO (la casa en la tierra: pareja, CTA, globos, despegue) =================
  const town = new THREE.Scene();
  const SKY_DAY = skyT("#5a9ae0", "#a8d0ee", "#f2e8d0"), SKY_DUSK = skyT("#1a1840", "#7a4a7a", "#f0a060"), SKY_NIGHT = skyT("#05060f", "#141a3a", "#2a2a4a");
  const grassT = tex(16, g => { g.fillStyle = "#5a8a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#4a7a2e"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 2); });
  flat(town, 200, 200, mat(0xffffff, { map: grassT, repeat: 60 }), 0, 0, 0);
  const tHouse = makeHouse(town); const tBalls = makeBalloons(town, tHouse);
  // edificios en construcción alrededor (la casa queda sola)
  const bldT = tex(32, g => { g.fillStyle = "#7a7a84"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#2a2e3a"; for (let y = 2; y < 32; y += 6) for (let x = 2; x < 32; x += 6) g.fillRect(x, y, 3, 3); });
  [[-9, -8, 6, 18], [9, -9, 7, 24], [-14, 2, 5, 14], [14, 1, 6, 20], [0, -16, 10, 28]].forEach(([x, z, w, h]) => box(town, w, h, w, mat(0xffffff, { map: bldT, repeat: 3 }), x, h / 2, z));
  const crane = new THREE.Group(); town.add(crane); box(crane, .4, 16, .4, mat(0xe0a020), 0, 8, 0); box(crane, 10, .4, .4, mat(0xe0a020), 3, 16, 0); crane.position.set(-6, 0, -4);
  const mailbox = new THREE.Group(); town.add(mailbox); box(mailbox, .1, 1.1, .1, mat(0x8a6a4a), 0, .55, 0); box(mailbox, .5, .35, .7, mat(0xf2a0c0), 0, 1.2, 0);
  for (let i = 0; i < 4; i++) box(mailbox, .1, .12, .02, mat([0xffd23a, 0x3ab0ff, 0x5ad06a, 0xff4a4a][i]), -.15 + i * .1, 1.2, .36);
  mailbox.position.set(1.9, 0, 3.4);
  const cJ = persona("carlJoven"), eA = persona("ellie"); town.add(cJ, eA);
  const tLight = (sky) => { town.background = sky;
    if (sky === SKY_DAY) setWorld({ amb: 0xb8b8b0, sunDir: [-.4, -1, -.5], sunCol: 0xfff0d0, ptPos: [0, 3, 6], ptCol: 0x000000, ptFall: .1, fogNear: 30, fogFar: 120, fogCol: 0xd8e4ee });
    else if (sky === SKY_DUSK) setWorld({ amb: 0x9a8098, sunDir: [.6, -.5, -.4], sunCol: 0xffb080, ptPos: [0, 2, 4], ptCol: 0xffd090, ptFall: .1, fogNear: 25, fogFar: 100, fogCol: 0x7a4a6a });
    else setWorld({ amb: 0x6a6a90, sunDir: [.3, -1, -.3], sunCol: 0x7a80b0, ptPos: [0, 1.6, 3.4], ptCol: 0xffc070, ptFall: .12, fogNear: 22, fogFar: 90, fogCol: 0x141a3a }); };
  const townReset = () => { tHouse.position.set(0, 0, 0); tHouse.rotation.set(0, 0, 0); tBalls(0); cJ.visible = eA.visible = false; };

  // ================= SALA (los sillones) =================
  const roomS = new THREE.Scene(); roomS.background = new THREE.Color(0x0c0a10);
  const lroom = new THREE.Mesh(roomGeo(9, 4, 8), mat(0xffffff, { map: wallp, repeat: 3 })); lroom.position.set(0, 2, -1); roomS.add(lroom);
  flat(roomS, 9, 8, mat(0xffffff, { map: tableT, repeat: 4 }), 0, .01, -1);
  const winR = plane(roomS, 1.6, 1.8, mat(0x000000, { emis: 0x8ab0e0 }), 0, 2.2, -4.95);
  const chair = (col, x) => { const g = new THREE.Group(); roomS.add(g); const m = mat(col);
    box(g, 1.1, .5, 1.0, m, 0, .25, 0); box(g, 1.1, 1.2, .25, m, 0, .9, -.45); box(g, .2, .75, 1.0, m, -.55, .5, 0); box(g, .2, .75, 1.0, m, .55, .5, 0); box(g, .9, .14, .8, mat(col, { emis: 0x101010 }), 0, .55, .05);
    g.position.set(x, 0, 0); return g; };
  chair(0x7a5a3a, -.7); chair(0xc84a5a, .7);
  const cO = persona("carl"), eO = persona("ellieVieja"), cY = persona("carlJoven"), eY = persona("ellie"); roomS.add(cO, eO, cY, eY);
  const seat = (p, x) => { const d = p.userData; if (!d.cadera) { p.position.set(x, -.38, .05); p.rotation.y = 0; still(p); d.armL.rotation.x = d.armR.rotation.x = -.9; return; }
    p.position.set(x, .70 - d.cadera, .1); p.rotation.y = 0; still(p); for (const q of ["L", "R"]) { d["arm" + q].rotation.x = -.45; d["codo" + q].rotation.x = -.85; d["pierna" + q].rotation.x = -1.45; d["rodilla" + q].rotation.x = 1.4; } };
  const lapBook = box(roomS, .38, .06, .48, mat(0xffffff, { map: coverT }), -.7, .82, .5);
  const lamp = new THREE.Group(); roomS.add(lamp); box(lamp, .06, 1.6, .06, mat(0x2a2a2a), 0, .8, 0); const shade = box(lamp, .5, .4, .5, glow(0xffd890), 0, 1.7, 0); lamp.position.set(-1.7, 0, .2);
  const rain = []; for (let i = 0; i < 24; i++) rain.push(box(roomS, .01, .2, .01, glow(0x8aa0c8), 0, 0, -4.9));
  const roomLight = (mood) => {
    if (mood === "warm") setWorld({ amb: 0xa89888, sunDir: [-.2, -.6, -1], sunCol: 0xffe0b0, ptPos: [-1.4, 1.9, 1.2], ptCol: 0xffb070, ptFall: .25, fogNear: 8, fogFar: 20, fogCol: 0x0c0a10 });
    else setWorld({ amb: 0x8088a8, sunDir: [0, -.4, -1], sunCol: 0x8a9ac8, ptPos: [-1.4, 1.9, 1.2], ptCol: mood === "lamp" ? 0xffb070 : 0x000000, ptFall: .45, fogNear: 6, fogFar: 16, fogCol: 0x0c0a10 }); };

  // ================= CIELO (casa volando, porche, nubes) =================
  const skyS = new THREE.Scene();
  const sHouse = makeHouse(skyS, .3); const sBalls = makeBalloons(skyS, sHouse);
  const clouds = []; for (let i = 0; i < 26; i++) { const c = new THREE.Group(); skyS.add(c); const cm = mat(0xffffff, { emis: 0x605a64 });
    for (let j = 0; j < 4; j++) box(c, 2 + R(i + j, 3), .9 + R(i * 3 + j, .8), 2 + R(i * 7 + j, 2), cm, j * 1.3 - 2, R(i + j * 5, .6), R(i * 2 + j, 1) - .5);
    c.position.set(R(i, 60) - 30, -6 + R(i + 40, 14), -10 - R(i + 70, 40)); c.userData.x0 = c.position.x; clouds.push(c); }
  const rus = persona("russell"); skyS.add(rus); const cS = persona("carl", { baston: true }); skyS.add(cS);
  const SKY_SUN = skyT("#3a6ac0", "#f0a878", "#ffd8a0");
  const skyLight = (sky) => { skyS.background = sky; setWorld({ amb: 0xb0a8b0, sunDir: [.5, -.6, -.6], sunCol: 0xffd8a8, ptPos: [0, 1.5, 4], ptCol: 0x000000, ptFall: .1, fogNear: 20, fogFar: 80, fogCol: sky === SKY_SUN ? 0xf0b890 : 0xa8d0ee }); };
  const cloudAnim = t => clouds.forEach((c, i) => { c.position.x = c.userData.x0 + ((t * (1 + R(i, 1.5))) % 60) - 30 > 30 ? c.userData.x0 - 60 : c.userData.x0 + ((t * (1 + R(i, 1.5))) % 60) - 30; });

  // ================= TEPUYES (Venezuela) =================
  const tepS = new THREE.Scene(); tepS.background = skyT("#6a9ac8", "#b8d4e0", "#e8eee8");
  const rockT = tex(32, g => { g.fillStyle = "#8a6a5a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#6a4e42"; for (let x = 0; x < 32; x += 4) g.fillRect(x, 0, 1 + (R(x, 2) | 0), 32); g.fillStyle = "#a88270"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 32), R(i + 9, 32), 2, 3); });
  const jungT = tex(16, g => { g.fillStyle = "#2e6a32"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#1e5226"; for (let i = 0; i < 30; i++) g.fillRect(R(i, 16), R(i + 5, 16), 3, 3); });
  flat(tepS, 400, 400, mat(0xffffff, { map: jungT, repeat: 80 }), 0, 0, 0);
  const TEPS = [[0, -30, 14, 26], [-30, -60, 18, 34], [32, -55, 16, 30], [-38, -8, 8, 16], [40, -12, 9, 20], [6, -90, 22, 40]];
  TEPS.forEach(([x, z, r, h]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, h, 7), mat(0xffffff, { map: rockT, repeat: 3 })); c.position.set(x, h / 2, z); tepS.add(c);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r * .98, r * .98, .6, 7), mat(0xffffff, { map: jungT, repeat: 4 })); top.position.set(x, h + .3, z); tepS.add(top); });
  const fallM = basic(0xf4f8ff, .85); const fall = plane(tepS, 1.6, 26, fallM, 2, 13, -30 + 14.2); const fallMist = plane(tepS, 6, 3, basic(0xffffff, .5), 2, 1.2, -30 + 15);
  const tHouse2 = makeHouse(tepS, .3); const tB2 = makeBalloons(tepS, tHouse2); tHouse2.scale.setScalar(.6);
  const artists = ["tecnico", "ingeniero", "profesor"].map((k, i) => { const p = persona(k); tepS.add(p); p.position.set(-1.2 + i * 1.2, 26.6, -30 + 8 + (i % 2) * .6); look(p, 2, -20); p.userData.armR.rotation.x = -1.2;
    box(p.userData.armR, .3, .04, .4, mat(0xf4f0e4), 0, -.66, .2); return p; });
  const tepLight = () => setWorld({ amb: 0xb0b8b0, sunDir: [-.5, -.8, -.4], sunCol: 0xfff0d0, ptPos: [0, 30, -10], ptCol: 0x000000, ptFall: .1, fogNear: 60, fogFar: 260, fogCol: 0xd0e0e4 });

  // ================= CANNES (alfombra roja) =================
  const canS = new THREE.Scene(); canS.background = skyT("#0a0c20", "#2a2450", "#5a3a5a");
  flat(canS, 60, 60, mat(0x6a6a70), 0, 0, 0);
  flat(canS, 3, 24, mat(0xc81a2a, { emis: 0x2a0408 }), 0, .02, 2);
  for (let i = 0; i < 6; i++) box(canS, 6, .3, .8, mat(0xc81a2a, { emis: 0x2a0408 }), 0, .15 + i * .3, -10.4 - i * .8);
  const palace = box(canS, 22, 9, 4, mat(0xe8e4dc), 0, 4.5, -17); plane(canS, 12, 1.8, mat(0x000000, { map: textT(["FESTIVAL DE CANNES · 2009"], { bg: "#1a1a2a", fg: "#f2d890", size: 6, h: 16, y0: 11 }), emis: 0xffffff }), 0, 7.2, -14.95);
  for (const x of [-8, 8, -12, 12]) { box(canS, .5, 7, .5, mat(0x7a5a3a), x, 3.5, -6 + Math.abs(x) * .2); for (let j = 0; j < 5; j++) { const l = box(canS, .5, .08, 2.4, mat(0x3a8a3a), x, 7, -6 + Math.abs(x) * .2); l.rotation.y = j * 1.25; l.rotation.x = .3; } }
  const fotog = []; for (let i = 0; i < 10; i++) { const p = persona(["tecnico", "mecanico", "kevin", "amir", "mike"][i % 5]); canS.add(p); const side = i % 2 ? 1 : -1;
    p.position.set(side * (2.6 + R(i, .8)), 0, 6 - i * 1.6); look(p, 0, p.position.z); p.userData.armR.rotation.x = -1.4; p.userData.armL.rotation.x = -1.4;
    const fl = box(p, .25, .25, .1, glow(0xffffff), 0, 1.72, .35); fotog.push([p, fl]); }
  const cHouse = makeHouse(canS, .5); const cB = makeBalloons(canS, cHouse); cHouse.scale.setScalar(.35);
  const canLight = (f) => setWorld({ amb: f ? 0xe0e0f0 : 0x8a82a0, sunDir: [0, -1, -.3], sunCol: 0xb0a0d0, ptPos: [0, 4, 0], ptCol: 0xffd0a0, ptFall: .05, fogNear: 20, fogFar: 60, fogCol: 0x2a2450 });

  // ================= TOMAS =================
  const SH = [
    // 0–3,1 · GANCHO: el libro cerrado sobre la mesa; una mano vieja (temblorosa) se acerca a abrirlo
    [0, 3.1, t => bookShot(t, { handK: prog(t, 0, 2.6), cover0: t > 2.4 ? easeOut(prog(t, 2.4, .7)) * .25 : 0 })],
    // 3,1–5,5 · "Es de Ellie. Lo guarda desde niña": Ellie niña con casco de aviadora muestra el libro
    [3.1, 5.5, t => { const lt = t - 3.1; kidLight(); eK.position.set(0, 0, 0); still(eK); eK.rotation.y = 0; eK.userData.face(lt > .4 ? "grin" : "smile");
      eK.userData.armR.rotation.x = -1.05; eK.userData.armL.rotation.x = -.5 + Math.sin(lt * 3) * .1; eK.userData.head.rotation.z = Math.sin(lt * 2) * .08;
      const a = lerp(-.45, .35, easeInOut(lt / 2.4)); cam.position.set(Math.sin(a) * 2.2, 1.05, Math.cos(a) * 2.2); cam.lookAt(0, .95, 0); return kidS; }],
    // 5,5–8,1 · "Adentro dice: cosas que voy a hacer": libro abierto desde arriba
    [5.5, 8.1, t => bookShot(t - 5.5, { open: true, top: true, page: "head" })],
    // 8,1–9,36 · "Y está en blanco": la hoja se da vuelta → páginas vacías
    [8.1, 9.36, t => bookShot(t - 8.1 + 2.4, { open: true, top: true, page: "blank", flip: easeInOut(prog(t, 8.1, .55)), dz: prog(t, 8.5, .8) * .5 })],
    // 9,36–11,47 · GIRO "pero lo más fuerte está antes": la casa de noche, la cámara baja y se acerca (sting)
    [9.36, 11.47, t => { const lt = t - 9.36; tLight(SKY_NIGHT); townReset();
      const k = easeInOut(lt / 2.1); cam.position.set(lerp(-6, -3.5, k), lerp(6, 1.6, k), lerp(12, 8, k)); cam.lookAt(0, 1.6, 0); return town; }],
    // 11,47–13,86 · "en cuatro minutos, sin diálogos": recién casados frente a la casa, buzón pintado
    [11.47, 13.86, t => { const lt = t - 11.47; tLight(SKY_DAY); townReset(); cJ.visible = eA.visible = true;
      cJ.position.set(.4, 0, 3.6); eA.position.set(1.3, 0, 3.6); still(cJ); still(eA); cJ.rotation.y = .45; eA.rotation.y = -.45; cJ.userData.face("smile"); eA.userData.face("grin");
      eA.userData.armR.rotation.x = -.9 + Math.sin(lt * 6) * .25; eA.userData.head.rotation.z = Math.sin(lt * 2) * .07;
      const k = easeInOut(lt / 2.4); cam.position.set(lerp(.2, 1.1, k), 1.45, lerp(9.4, 8.4, k)); cam.lookAt(.85, 1.2, 3.4); return town; }],
    // 13,86–16,1 · "una vida entera…": los sillones; de jóvenes a viejos
    [13.86, 16.1, t => { const lt = t - 13.86; roomLight("warm"); lamp.visible = true; shade.material.uniforms.uEmis.value.set(0xffd890); lapBook.visible = false; rain.forEach(r => r.visible = false);
      const old = lt > 1.1; cO.visible = eO.visible = old; cY.visible = eY.visible = !old;
      seat(cO, -.7); seat(eO, .7); seat(cY, -.7); seat(eY, .7); [cO, eO, cY, eY].forEach(p => { p.userData.face("smile"); p.userData.head.rotation.y = (p === cO || p === cY ? .35 : -.35); });
      winR.material.uniforms.uEmis.value.set(old ? 0xe0a070 : 0x8ab0e0);
      const k = easeInOut(lt / 2.24); cam.position.set(lerp(-.4, .2, k), 1.5, lerp(4.4, 3.6, k)); cam.lookAt(0, 1.1, 0); return roomS; }],
    // 16,1–18,0 · "y te rompe el corazón": Carl solo; el sillón de Ellie, vacío
    [16.1, 18.0, t => { const lt = t - 16.1; roomLight("cold"); lamp.visible = true; shade.material.uniforms.uEmis.value.set(0x2a2010); lapBook.visible = false; winR.material.uniforms.uEmis.value.set(0x3a4a6a);
      cO.visible = true; eO.visible = cY.visible = eY.visible = false; seat(cO, -.7); cO.userData.face("closed"); cO.userData.head.rotation.set(.25, .25, 0);
      rain.forEach((r, i) => { r.visible = true; r.position.set(-.75 + R(i, 1.5), 1.4 + ((2 - (lt * 3 + R(i + 9, 2)) % 2 + 2) % 2) * .8, -4.9); });
      const k = easeInOut(lt / 1.9); cam.position.set(lerp(.9, .5, k), lerp(1.35, 1.3, k), lerp(3.1, 2.5, k)); cam.lookAt(-.35, .95, 0); return roomS; }],
    // 18,0–22,4 · CTA: la casa de noche, sola entre edificios en construcción; la cámara avanza
    [18.0, 22.4, t => { const lt = t - 18; tLight(SKY_DUSK); townReset();
      const k = easeInOut(lt / 4.4); cam.position.set(lerp(9, 6, k), lerp(3, 2.2, k), lerp(14, 9, k)); cam.lookAt(0, 2.2, 0); return town; }],
    // 22,4–26,0 · WOW: miles de globos salen por la chimenea
    [22.4, 26.0, t => { const lt = t - 22.4; tLight(SKY_DUSK); townReset(); tBalls(prog(lt, .2, 3.2), t);
      const k = easeInOut(lt / 3.6); cam.position.set(lerp(5, 3, k), lerp(1.4, 2.2, k), lerp(9, 11, k)); cam.lookAt(0, lerp(3, 6.5, k), 0); return town; }],
    // 26,0–28,07 · "y despega rumbo a Sudamérica": la casa se arranca y sube; grúa
    [26.0, 28.07, t => { const lt = t - 26; tLight(SKY_DUSK); townReset(); tHouse.position.y = Math.max(0, (lt - .3)) ** 1.7 * 2.2; tHouse.rotation.z = Math.sin(lt * 3) * .03; tBalls(1, t);
      const k = easeInOut(lt / 2.07); cam.position.set(lerp(4, 6, k), lerp(1.2, 5, k), lerp(12, 15, k)); cam.lookAt(0, tHouse.position.y + 3, 0); return town; }],
    // 28,07–30,16 · "con un niño escondido en el porche": Russell toca la puerta en el aire; Carl abre, en shock
    [28.07, 30.16, t => { const lt = t - 28.07; skyLight(SKY_DAY); cloudAnim(t); sHouse.position.set(0, 0, 0); sHouse.rotation.set(0, 0, 0); sBalls(1, t);
      rus.visible = true; rus.position.set(-.5, .26, 1.85); still(rus); if (lt < .9) look(rus, -.1, 1.0); else look(rus, 1.8, 4.2); rus.userData.face(lt > 1.0 ? "grin" : "neutral"); rus.userData.armR.rotation.x = lt < .9 ? -1.4 + Math.abs(Math.sin(lt * 14)) * .4 : -.3;
      rus.scale.setScalar(.74); cS.scale.setScalar(.74); // el alero del porche es bajo
      cS.visible = lt > .9; cS.position.set(.22, .26, 1.85); still(cS); look(cS, 1.6, 4.4); cS.userData.head.rotation.y = -.5; cS.userData.face("shock");
      const k = easeInOut(lt / 2.1); cam.position.set(lerp(1.3, 1.0, k), lerp(1.0, .95, k), lerp(4.3, 3.9, k)); cam.lookAt(-.08, .98, 1.8); return skyS; }],
    // 30,16–33,6 · "ese lugar existe… tepuyes de Venezuela": la casa chiquita frente a la cascada
    [30.16, 33.6, t => { const lt = t - 30.16; tepLight(); tHouse2.position.set(-10 + lt * .9, 30, 22); tB2(1, t); artists.forEach(a => a.visible = false);
      fall.position.y = 13 + Math.sin(t * 4) * .05; fallMist.material.opacity = .4 + Math.sin(t * 3) * .1;
      const k = easeInOut(lt / 3.44); cam.position.set(lerp(-14, -6, k), lerp(44, 38, k), lerp(72, 62, k)); cam.lookAt(lerp(-4, 0, k), lerp(20, 22, k), -40); return tepS; }],
    // 33,6–36,77 · "el equipo de Pixar viajó hasta allá para dibujarlos": dibujantes en la cima del tepuy
    [33.6, 36.77, t => { const lt = t - 33.6; tepLight(); tHouse2.position.set(30, 40, -60); artists.forEach((a, i) => { a.visible = true; a.userData.armL.rotation.x = -1.0 + Math.sin(t * 8 + i) * .15; a.userData.face(i === 1 ? "grin" : "smile"); });
      const a = lerp(-.6, .4, easeInOut(lt / 3.2)); cam.position.set(Math.sin(a) * 5, 28.2, -22 + Math.cos(a) * 5 - 8 + 8); cam.lookAt(0, 27.2, -22); return tepS; }],
    // 36,77–40,49 · Cannes: alfombra roja, flashes, y la casita de globos flotando sobre la escalera
    [36.77, 40.49, t => { const lt = t - 36.77; const f = Math.floor(t * 7) % 5 === 0; canLight(f); cHouse.position.set(0, 5.5 + Math.sin(t) * .2, -9); cB(1, t);
      fotog.forEach(([p, fl], i) => { fl.visible = Math.floor(t * 9 + i * 3) % 6 === 0; });
      const k = easeInOut(lt / 3.72); cam.position.set(lerp(.6, -.4, k), lerp(1.4, 2.6, k), lerp(10, 3, k)); cam.lookAt(0, lerp(2.4, 5, k), -10); return canS; }],
    // 40,49–44,79 · "lo que Carl encuentra al final del libro… verlo tú": Carl de noche con el libro en las rodillas
    [40.49, 44.79, t => { const lt = t - 40.49; roomLight("lamp"); lamp.visible = true; shade.material.uniforms.uEmis.value.set(0xffd890); winR.material.uniforms.uEmis.value.set(0x1a2440); rain.forEach(r => r.visible = false);
      cO.visible = true; eO.visible = cY.visible = eY.visible = false; seat(cO, -.7); cO.userData.face(lt > 2.6 ? "shock" : "neutral"); cO.userData.head.rotation.set(.45, 0, 0);
      lapBook.visible = true; lapBook.rotation.z = lt > 2.0 ? -Math.sin(prog(lt, 2.0, 1.6) * Math.PI) * .25 : 0;
      const k = easeInOut(lt / 3.9); cam.position.set(lerp(.4, -.45, k), lerp(1.7, 1.4, k), lerp(2.9, 2.0, k)); cam.lookAt(-.68, lerp(1.15, 1.16, k), .2); return roomS; }],
    // 44,79–46,57 · "mándaselo a quien lloró con Up": la casa volando entre nubes al atardecer
    [44.79, 46.57, t => { const lt = t - 44.79; skyLight(SKY_SUN); cloudAnim(t); rus.visible = cS.visible = false; sHouse.position.set(0, 0, 0); sHouse.rotation.z = Math.sin(t) * .04; sBalls(1, t);
      const a = lerp(.6, .2, easeInOut(lt / 1.8)); cam.position.set(Math.sin(a) * 18, 2, Math.cos(a) * 18); cam.lookAt(0, 3.5, 0); return skyS; }],
    // 46,57–48,04 · CIERRE: vuelve el libro cerrado; la mano se acerca otra vez (empalma con el cuadro 1)
    [46.57, PL, t => bookShot(t - 46.57 + 1.5, { handK: prog(t, 46.57, 1.6) * .55 })],
    // placa final + LOOP: mismo encuadre del cuadro 1
    [PL, 99, t => bookShot(0, { handK: 0 })],
  ];

  // punch-ins (máx. 1 cada 3 s) en las palabras fuertes
  const PUNCH = [[0.0, .4], [6.6, 7.4], [8.55, 9.3], [11.5, 12.3], [16.9, 17.7], [23.6, 24.4], [28.3, 29.0], [31.9, 32.6], [39.4, 40.2], [43.15, 44.4], [47.3, 48.0]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 3.1, lines: ["NO ABRAS", "ESTE LIBRO"] },
    { t0: 6.5, t1: 8.1, lines: ["COSAS QUE", "VOY A HACER"] },
    { t0: 8.6, t1: 9.36, lines: ["EN BLANCO"], accent: true, size: 140 },
    { t0: 11.5, t1: 13.86, lines: ["4 MINUTOS", "SIN DIÁLOGOS"], accent: true, size: 120 },
    { t0: 18.05, t1: 22.4, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 20.16 },
    { t0: 23.5, t1: 26.0, lines: ["+20.000", "GLOBOS"], accent: true, size: 130 },
    { t0: 28.1, t1: 30.1, lines: ["UP"], size: 120, sello: `(2009) · EN ${PLATAFORMA}`, selloT: 28.4 },
    { t0: 31.4, t1: 33.6, lines: ["TEPUYES", "DE VENEZUELA"], accent: true, size: 110 },
    { t0: 37.0, t1: 40.49, lines: ["1ª ANIMADA", "EN ABRIR CANNES"], accent: true, size: 104 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 5).map(x => [x, "pad"]), ...range(0, 9, 6).map(x => [x, "drone"]),
    ...range(11.4, 18.0, 6).map(x => [x, "cajita"]), ...range(36.8, 46.6, 6).map(x => [x, "cajita"]),
    [0, "impact"], [0, "hum"], [.1, "whoosh"], [.6, "creak"], [2.6, "creak"],
    ...cuts.map(c => [c - .08, "whoosh"]),
    [3.2, "pop"], [5.5, "page"], [6.6, "tick"], [8.15, "page"], [8.6, "impact"],
    [9.36, "impact"], [9.36, "axe"],                                          // STING del giro
    [9.4, "wind"], [11.5, "pop"], [14.9, "tick"], [16.1, "heart"], [16.8, "heart"], [16.1, "wind"],
    [18.0, "wind"], [20.2, "pop"],
    ...range(22.6, 25.8, .18).map(x => [x, "pop"]), [22.6, "riser"], [24.3, "riser"],
    [26.1, "creak"], [26.3, "impact"], [26.3, "rocket"], [27.3, "wind"],
    [28.2, "tick"], [28.4, "tick"], [28.6, "tick"], [29.0, "creak"], [29.0, "pop"],
    [30.16, "sea"], [30.2, "wind"], [33.6, "wind"], [34.2, "type"], [35.0, "type"], [35.8, "type"],
    ...range(36.9, 40.4, .45).map((x, i) => [x + R(i, .2), "shutter"]), [36.8, "party"],
    [40.49, "heart"], [41.3, "heart"], [42.4, "page"], [43.1, "riser"], [44.42, "impact"],
    [44.79, "wind"], [46.57, "creak"], [47.4, "riser"], [PL, "impact"],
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
      const flash = fl(9.38, 6, .35) + fl(26.3, 5, .25) + (t > 36.8 && t < 40.4 && Math.floor(t * 7) % 5 === 0 ? .18 : 0);
      const dark = (t >= 44.42 && t < 44.79 ? 1 : 0) + (t >= 16.1 && t < 18.0 ? .2 : 0);
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
