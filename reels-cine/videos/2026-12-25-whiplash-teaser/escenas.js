// Videoclub64 · "No pares de tocar" — Whiplash (2014) · ~53,3 s · look N64 · con llamado al video largo del canal
// Voz: David (ElevenLabs v3). audio/voz_original.wav = toma sin editar (59,9 s); audio/voz.wav = pausas recortadas (audio/editar.py) y +7 % de velocidad (52,7 s).
// Tiempos MEDIDOS sobre voz.wav con faster-whisper. Plataforma: Prime Video con el canal Sony One (CL y MX), la misma verificada para el video largo.
// Baterista, director, músicos y club de 1937: diseños low-poly propios que aluden a la película. Sin caras de actores, sin pósters, sin clips y sin su música.
import { mat, setWorld, tex, box, cone, persona, sepia, prog, easeInOut, easeOut, easeOutBack, lerp, clamp } from "/estilo3d/n64.js";

const VOICE = "videos/2026-12-25-whiplash-teaser/audio/voz.wav";
const VOZ = [
  [0.0, 1.42, "No pares de *tocar*…"],
  [1.84, 2.74, "aunque *sangres*."],
  [2.96, 7.02, "Andrew tiene 19 años y quiere ser el *mejor baterista* de jazz del mundo."],
  [7.38, 9.64, "Entra a la banda más *exigente* del conservatorio…"],
  [9.92, 10.92, "dirigida por *Fletcher*."],
  [11.28, 12.48, "Y Fletcher *no enseña*:"],
  [12.62, 13.2, "te *humilla*,"],
  [13.32, 13.88, "te *grita*…"],
  [13.88, 14.98, "y te tira *sillas*."],
  [15.16, 16.44, "Su excusa es una *historia*:"],
  [16.6, 19.1, "a *Charlie Parker* le tiraron un *platillo* a la cabeza…"],
  [19.1, 21.04, "y por eso se volvió *leyenda*."],
  [21.3, 22.96, "Esto es *Videoclub64*:"],
  [23.28, 24.04, "joyitas del cine."],
  [24.24, 24.6, "*Sígueme*."],
  [24.7, 25.08, "Un dato:"],
  [25.28, 26.96, "la sangre en la batería es *real*."],
  [27.26, 29.4, "Miles Teller tocó hasta que le salieron *ampollas*."],
  [29.4, 30.74, "Y la *cachetada* también:"],
  [30.9, 33.02, "en la última toma, le pegaron *de verdad*."],
  [33.2, 35.58, "Pero lo más loco es que esa historia de Parker…"],
  [35.58, 36.62, "*no fue así*."],
  [36.74, 38.38, "Si quieres saber qué pasó *de verdad*,"],
  [38.6, 40.68, "los datos del rodaje y el *final explicado*…"],
  [40.86, 42.7, "en *mi canal* desmenuzamos la película."],
  [42.8, 44.56, "Entra, *suscríbete* y dale *like*."],
  [44.76, 46.16, "La película es *Whiplash*."],
  [46.36, 48.6, "Está en *Prime Video*, con el canal *Sony One*."],
  [49.12, 50.7, "*Mándaselo* a alguien que toque batería…"],
  [50.7, 52.44, "y dile que *no pare de tocar*."],
];
const PL = 52.5, DUR = 53.3;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  const C = (r, g, b) => new THREE.Color().setRGB(r, g, b);
  const shoot = (p, l) => { cam.position.set(...p); cam.lookAt(...l); };
  const R = (i, m = 1) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const cyl = (parent, r1, r2, h, m, x, y, z, seg = 12) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); b.position.set(x, y, z); parent.add(b); return b; };
  const flat = (parent, w, h, m, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.x = -Math.PI / 2; parent.add(p); return p; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const room = (w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1), m); b.position.y = h / 2; return b; };
  const planks = (a, b, n = 5) => tex(32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b; for (let x = 0; x < 32; x += n) g.fillRect(x, 0, 1, 32); for (let i = 0; i < 10; i++) g.fillRect(R(i, 30), R(i + 4, 30), 1, 4); });
  const floorM = mat(0xffffff, { map: planks("#8a5a32", "#6a4224", 4), repeat: 8 });

  // ---------- batería (mira hacia +z; el baterista se sienta detrás, en z = -.55) ----------
  const shellM = mat(0x6a1c1e), chromeM = mat(0xb8b8c0, { emis: 0x202024 }), goldM = mat(0xd8a440, { emis: 0x2a1a00 }), headM = mat(0xece4cc);
  const splat = tex(64, g => { g.fillStyle = "#ece4cc"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#8a0c0c"; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(20 + R(i, 26), 22 + R(i + 7, 24), 1 + R(i + 3, 4), 0, 7); g.fill(); } g.fillStyle = "#b01414"; for (let i = 0; i < 9; i++) g.fillRect(14 + R(i + 40, 34), 18 + R(i + 50, 30), 2, 1 + R(i, 7)); });
  const bloodHeadM = mat(0xffffff, { map: splat });
  const drumKit = (parent, opts = {}) => {
    const k = new THREE.Group(); parent.add(k); const M = opts.sep ? mat(0x7a5a3a) : shellM;
    const bass = cyl(k, .3, .3, .42, M, 0, .3, .12, 16); bass.rotation.x = Math.PI / 2;
    const fh = cyl(k, .27, .27, .01, headM, 0, .3, .335, 16); fh.rotation.x = Math.PI / 2;
    const ring = cyl(k, .3, .3, .03, chromeM, 0, .3, .33, 16); ring.rotation.x = Math.PI / 2;
    for (const x of [-.13, .13]) { const t = cyl(k, .12, .12, .13, M, x, .72, .08, 12); t.rotation.x = .35; const th = cyl(k, .115, .115, .01, headM, x, .79, .055, 12); th.rotation.x = .35; }
    cyl(k, .18, .18, .3, M, .44, .36, -.12, 14); cyl(k, .17, .17, .01, headM, .44, .515, -.12, 14);
    const sn = new THREE.Group(); sn.position.set(-.2, .62, -.18); k.add(sn); cyl(sn, .17, .17, .13, chromeM, 0, 0, 0, 14); const snHead = cyl(sn, .165, .165, .01, headM, 0, .07, 0, 14);
    cyl(k, .012, .012, .55, chromeM, -.2, .3, -.18, 5);
    cyl(k, .012, .012, .9, chromeM, -.48, .45, -.22, 5); const hh1 = cyl(k, .17, .17, .012, goldM, -.48, .9, -.22, 14), hh2 = cyl(k, .17, .17, .012, goldM, -.48, .93, -.22, 14);
    cyl(k, .012, .012, 1.0, chromeM, .5, .5, .12, 5); const ride = cyl(k, .26, .24, .012, goldM, .5, 1.0, .12, 16); ride.rotation.z = -.25;
    cyl(k, .012, .012, 1.1, chromeM, .2, .55, .3, 5); const crash = cyl(k, .21, .2, .012, goldM, .2, 1.1, .3, 16); crash.rotation.set(.2, 0, -.3);
    cyl(k, .16, .14, .06, mat(0x1a1a1a), 0, .5, -.6, 10); cyl(k, .025, .025, .48, chromeM, 0, .25, -.6, 5);
    return { k, sn, snHead, ride, crash, hh1, hh2 };
  };
  const stickM = mat(0xe8c890);
  const giveSticks = p => { for (const a of [p.userData.armL, p.userData.armR]) { const s = cyl(a, .012, .016, .42, stickM, 0, -.62, .16, 5); s.rotation.x = Math.PI / 2 - .25; } };
  // golpe alternado: fase 0..1 por mano; hit = momentos de golpe con la caja
  const drumming = (p, t, speed = 7, amp = .35, base = -1.0) => { p.userData.armL.rotation.x = base + Math.sin(t * speed) * amp; p.userData.armR.rotation.x = base + Math.sin(t * speed + Math.PI) * amp; p.userData.armL.rotation.z = -.15; p.userData.armR.rotation.z = .15; };
  const hitArms = (p, t, hits) => { const last = hits.filter(h => h <= t).at(-1) ?? -9, d = t - last, u = Math.max(0, 1 - d * 6), i = hits.indexOf(last) % 2;
    const up = -1.45, down = -.85; p.userData.armL.rotation.x = i === 0 ? lerp(up, down, u) : -1.1; p.userData.armR.rotation.x = i === 1 ? lerp(up, down, u) : -1.1; p.userData.armL.rotation.z = -.2; p.userData.armR.rotation.z = .2; };

  // gotas de sangre que saltan de la caja con cada golpe
  const dropM = mat(0xb01010, { emis: 0x3a0000 });
  const makeDrops = (parent, n = 10) => Array.from({ length: n }, () => box(parent, .018, .018, .018, dropM, 0, -9, 0));
  const dropsAt = (drops, t, hits, c) => drops.forEach((d, i) => { const h = hits.filter(x => x <= t).at(-1); if (h === undefined || t - h > .7) { d.position.y = -9; return; }
    const u = t - h, a = R(i + h * 10, 6.28), v = .5 + R(i + 3 + h, .9); d.position.set(c[0] + Math.cos(a) * u * .35, c[1] + .07 + v * u - 2.4 * u * u, c[2] + Math.sin(a) * u * .35); if (d.position.y < c[1] - .05) d.position.y = -9; });

  // ================= ESCENARIO (gancho, cinta, regreso y placa) =================
  const stage = new THREE.Scene(); stage.background = new THREE.Color(0x0a0605);
  flat(stage, 20, 20, floorM, 0, 0, 0);
  const curtT = tex(32, g => { for (let x = 0; x < 32; x++) { const v = 90 + Math.sin(x * .9) * 40; g.fillStyle = `rgb(${v + 30},${v * .12},${v * .14})`; g.fillRect(x, 0, 1, 32); } });
  box(stage, 14, 7, .2, mat(0xffffff, { map: curtT, repeat: 6 }), 0, 3.5, -3.2);
  const K1 = drumKit(stage); const dr1 = persona("andrew"); stage.add(dr1); dr1.position.set(0, -.32, -.62); giveSticks(dr1);
  const drops1 = makeDrops(stage); const SNP = [-.2, .69, -.18];
  const flS = persona("fletcher"); stage.add(flS);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.6, 6, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(0, 3, -.2); stage.add(beam);
  // cinta VHS de la marca
  const vhs = new THREE.Group(); stage.add(vhs);
  const lab = tex(128, g => { g.fillStyle = "#151515"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#f2c230"; g.fillRect(8, 8, 112, 30); g.fillStyle = "#151515"; g.font = "bold 15px sans-serif"; g.textAlign = "center"; g.fillText("VIDEOCLUB 64", 64, 29); g.fillStyle = "#3a3a3a"; g.fillRect(26, 44, 24, 14); g.fillRect(78, 44, 24, 14); }, 64);
  box(vhs, .94, .12, .52, mat(0x141414), 0, .06, 0); const top = new THREE.Mesh(new THREE.PlaneGeometry(.9, .48), mat(0xffffff, { map: lab, emis: 0x202020 })); top.rotation.x = -Math.PI / 2; top.position.y = .121; vhs.add(top);
  const stageLight = (spot = 1, amb = 1) => setWorld({ amb: C(.48 * amb, .36 * amb, .27 * amb), sunDir: [-.3, -1, -.5], sunCol: C(.2 * amb, .14 * amb, .1 * amb), ptPos: [0, 2.6, .5], ptCol: C(1.6 * spot, 1.15 * spot, .7 * spot), ptFall: .25, fogNear: 4, fogFar: 14, fogCol: 0x0a0605 });

  // ================= SALA DE PRÁCTICA (de noche, solo) =================
  const prac = new THREE.Scene(); prac.background = new THREE.Color(0x0c0a10);
  const foam = tex(32, g => { g.fillStyle = "#3a3640"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#2a2630"; for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x += 8) if ((x + y) % 16) g.fillRect(x, y, 8, 8); });
  prac.add(room(5, 3, 5, mat(0xffffff, { map: foam, repeat: 5 }))); flat(prac, 5, 5, mat(0xffffff, { map: planks("#6a4a34", "#4a3424", 4), repeat: 4 }), 0, .005, 0);
  const K2 = drumKit(prac); const dr2 = persona("andrew"); prac.add(dr2); dr2.position.set(0, -.32, -.62); giveSticks(dr2);
  const lamp = new THREE.Group(); prac.add(lamp); lamp.position.set(-1.2, 0, -1.4); cyl(lamp, .015, .015, 1.6, mat(0x222222), 0, .8, 0, 5); cyl(lamp, .08, .2, .22, mat(0x2a2a2a, { emis: 0x403018 }), 0, 1.6, 0, 10); cyl(lamp, .07, .07, .02, glow(0xffd890), 0, 1.5, 0, 10);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), mat(0xffffff, { map: tex(64, g => { g.fillStyle = "#1a1a24"; g.fillRect(0, 0, 64, 42); g.fillStyle = "#d8a440"; g.fillRect(8, 8, 48, 3); g.fillRect(8, 30, 32, 3); for (let i = 0; i < 5; i++) g.fillRect(12 + i * 9, 15, 3, 12); }, 42) })); poster.position.set(1.2, 1.7, -2.48); prac.add(poster);
  const drops2 = makeDrops(prac);
  // mano con curitas y vaso con hielo
  const table = new THREE.Group(); prac.add(table); table.position.set(1.4, 0, .6); box(table, .9, .05, .6, mat(0xffffff, { map: planks("#7a5434", "#5a3a22", 6) }), 0, .75, 0); for (const [x, z] of [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]]) box(table, .04, .75, .04, mat(0x3a2a1a), x, .375, z);
  const glassM = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.15, .13, .3, 14, 1, true), glassM); glass.position.set(0, .93, 0); table.add(glass);
  const waterM = new THREE.MeshBasicMaterial({ color: 0x9ac8f0, transparent: true, opacity: .55, depthWrite: false }); const water = new THREE.Mesh(new THREE.CylinderGeometry(.142, .13, .2, 14), waterM); water.position.set(0, .88, 0); table.add(water);
  const ices = [0, 1, 2, 3].map(i => { const c = box(table, .07, .07, .07, mat(0xe8f4ff, { emis: 0x283848 }), Math.cos(i * 1.7) * .06, .96 + (i % 2) * .03, Math.sin(i * 1.7) * .06); c.rotation.set(i, i * .7, 0); return c; });
  const hand = new THREE.Group(); table.add(hand); const skinM = mat(0xe0b090), plast = mat(0xe8d0a8), redM = mat(0x9a1010, { emis: 0x200000 });
  box(hand, .18, .06, .2, skinM, 0, 0, 0); for (let i = 0; i < 4; i++) { box(hand, .036, .045, .16, skinM, -.065 + i * .043, -.005, .17); box(hand, .04, .05, .045, i % 2 ? plast : redM, -.065 + i * .043, -.004, .15 + (i % 2) * .04); }
  box(hand, .05, .045, .12, skinM, -.12, 0, .04).rotation.y = .5; cyl(hand, .065, .065, .12, mat(0xe6e1d6), 0, 0, -.15, 8).rotation.x = Math.PI / 2;
  const pracLight = (k = 1) => setWorld({ amb: C(.36 * k, .3 * k, .3 * k), sunDir: [.3, -1, -.4], sunCol: C(.15, .16, .25), ptPos: [-1.0, 1.6, -1.1], ptCol: C(1.5 * k, 1.1 * k, .6 * k), ptFall: .18, fogNear: 4, fogFar: 12, fogCol: 0x0c0a10 });

  // ================= SALA DE ENSAYO DE LA BANDA =================
  const band = new THREE.Scene(); band.background = new THREE.Color(0x140c08);
  band.add(room(9, 3.4, 9, mat(0xffffff, { map: planks("#9a6a40", "#7a4e2c", 3), repeat: 6 }))); flat(band, 9, 9, mat(0xffffff, { map: planks("#5a3a24", "#4a2e1a", 4), repeat: 6 }), 0, .005, 0);
  const chairM = mat(0x2a2a30), standM = mat(0x18181c);
  const chair = (parent, x, z, ry = 0) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; parent.add(c); box(c, .42, .04, .4, chairM, 0, .45, 0); box(c, .42, .4, .04, chairM, 0, .7, -.19); for (const [a, b] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) box(c, .03, .45, .03, chromeM, a, .225, b); return c; };
  const musicians = [], KINDS = ["musicoA", "musicoB", "musicoC"];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
    const x = (i - 2) * .95 + (r % 2) * .3, z = -.4 - r * 1.25; chair(band, x, z);
    const p = persona(KINDS[(i + r) % 3]); band.add(p); p.position.set(x, -.32, z + .02); still(p); p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.9;
    box(band, .02, .95, .02, standM, x, .48, z + .55); const st = box(band, .42, .3, .02, standM, x, 1.02, z + .55); st.rotation.x = -.5;
    musicians.push(p);
  }
  const K3 = drumKit(band); K3.k.position.set(2.9, 0, -2.4); K3.k.rotation.y = -.6; const dr3 = persona("andrew"); band.add(dr3); giveSticks(dr3);
  const fl3 = persona("fletcher"); band.add(fl3);
  const door = new THREE.Group(); band.add(door); door.position.set(-2.6, 0, -4.46); box(door, 1.0, 2.2, .06, mat(0x3a2414), .5, 1.1, 0); cyl(door, .03, .03, .06, goldM, .9, 1.05, .05, 6);
  box(band, 1.2, 2.35, .04, mat(0x0a0604), -2.1, 1.12, -4.49);
  const flyChair = chair(band, 0, 0); flyChair.visible = false; flyChair.scale.setScalar(1.25); flyChair.traverse(o => { if (o.material === chairM) o.material = mat(0x9aa0b0, { emis: 0x2a2c34 }); });
  const bandLight = (k = 1) => setWorld({ amb: C(.5 * k, .4 * k, .3 * k), sunDir: [-.2, -1, -.3], sunCol: C(.35 * k, .3 * k, .22 * k), ptPos: [0, 2.8, 1.2], ptCol: C(.8 * k, .6 * k, .35 * k), ptFall: .08, fogNear: 6, fogFar: 16, fogCol: 0x140c08 });

  // ================= CLUB DE JAZZ, 1937 (recuerdo en sepia) =================
  const club = new THREE.Scene(); club.background = new THREE.Color(0x1a120a);
  const brick = tex(32, g => { g.fillStyle = "#5a2e20"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3a1c12"; for (let y = 0; y < 32; y += 6) { g.fillRect(0, y, 32, 1); for (let x = (y / 6 % 2) * 6; x < 32; x += 12) g.fillRect(x, y, 1, 6); } });
  const SEP = { sepia: 1 };
  club.add(room(8, 3.6, 7, mat(0xffffff, { map: brick, repeat: 5, ...SEP })));
  flat(club, 8, 7, mat(0xffffff, { map: planks("#6a4a2a", "#4a321c", 4), repeat: 5, ...SEP }), 0, .005, 0);
  box(club, 5, .3, 2.6, mat(0xffffff, { map: planks("#7a5232", "#5a3a20", 5), repeat: 3, ...SEP }), 0, .15, -1.6);
  const sax = persona("saxofonista"); club.add(sax); sax.position.set(.2, .3, -.8); still(sax);
  const saxI = new THREE.Group(); sax.add(saxI); saxI.position.set(.03, 0, .2); cyl(saxI, .02, .02, .22, goldM, 0, 1.6, .02, 6).rotation.x = .9; cyl(saxI, .04, .055, .5, goldM, 0, 1.3, .12, 8); cyl(saxI, .055, .055, .1, goldM, 0, 1.03, .17, 8).rotation.x = 1.2; const bell = cyl(saxI, .11, .055, .2, goldM, 0, 1.12, .27, 10); bell.rotation.x = -.35;
  sax.userData.armL.rotation.x = sax.userData.armR.rotation.x = -.9; sax.userData.armL.rotation.z = .35; sax.userData.armR.rotation.z = -.35;
  const old = persona("bateristaViejo"); club.add(old); old.position.set(-1.15, .3 - .32, -2.3); old.rotation.y = .5; giveSticks(old);
  const K4 = drumKit(club, { sep: true }); K4.k.position.set(-1.15, .3, -1.7); K4.k.rotation.y = .5;
  const flyCym = new THREE.Group(); club.add(flyCym); cyl(flyCym, .26, .24, .014, goldM, 0, 0, 0, 16); cyl(flyCym, .04, .04, .03, goldM, 0, .01, 0, 8);
  const tables = [[-2.4, 1.2], [2.3, 1.4], [-.9, 2.3], [1.2, 2.6]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); club.add(g); cyl(g, .4, .4, .04, mat(0x5a3a22, SEP), 0, .72, 0, 12); cyl(g, .04, .04, .72, mat(0x2a2a2a, SEP), 0, .36, 0, 6); cyl(g, .05, .05, .14, glow(0xffc070), 0, .8, 0, 8); return g; });
  [sax, old, K4.k, flyCym].forEach(o => sepia(o, .85));
  const clubLight = (spot = 1) => setWorld({ amb: C(.78, .64, .5), sunDir: [-.2, -1, -.6], sunCol: C(.45, .38, .28), ptPos: [.4, 2.4, .8], ptCol: C(1.6 * spot, 1.25 * spot, .8 * spot), ptFall: .1, fogNear: 4, fogFar: 13, fogCol: 0x1a120a });
  const cymTarget = [.2, 1.95, -.6], cymStart = [-1.6, 1.45, -1.6];

  // ================= TOMAS =================
  const H1 = [0.0, .4, .78, .98, 1.84, 2.14], H12 = [49.12, 49.46, 49.76, 50.02, 50.18, 51.0, 51.48, 51.72, 51.96, 52.22];
  // el primer plano de la caja es igual al inicio y al final para que el video empalme en loop
  const snareView = k => shoot([lerp(-.75, -.6, k), lerp(1.55, 1.3, k), lerp(.75, .42, k)], [-.2, lerp(.68, .66, k), -.22]);
  const snareShot = (t, hits, k) => { stageLight(1.2, .7); vhs.visible = flS.visible = false; dr1.visible = true; dr1.userData.face("closed"); hitArms(dr1, t, hits); K1.snHead.material = bloodHeadM; dropsAt(drops1, t, hits, SNP); snareView(k); beam.visible = false; return stage; };
  const SH = [
    [0, 2.9, t => snareShot(t, H1, easeInOut(prog(t, 0, 2.9)))],
    [2.9, 7.3, t => { pracLight(); table.visible = false; K2.snHead.material = headM; drops2.forEach(d => d.position.y = -9); dr2.userData.face(t > 5.2 ? "closed" : "neutral"); drumming(dr2, t, 9, .28); dr2.userData.head.rotation.x = .2;
      const k = easeInOut(prog(t, 2.9, 4.4)); shoot([lerp(1.9, 1.1, k), lerp(1.5, 1.35, k), lerp(2.3, 1.5, k)], [0, .95, -.3]); return prac; }],
    [7.3, 9.85, t => { bandLight(); flyChair.visible = false; dr3.position.set(3.25, -.32, -2.85); dr3.rotation.y = -.6; still(dr3); dr3.userData.armL.rotation.x = dr3.userData.armR.rotation.x = -1;
      const enter = easeInOut(prog(t, 9.75, 1.1)), snap = t > 10.55; door.rotation.y = -1.6 * easeOut(prog(t, 9.6, .5));
      musicians.forEach((p, i) => { p.userData.head.rotation.set(snap ? 0 : .15 + Math.sin(t * 2 + i) * .1, snap ? 0 : Math.sin(t * 1.3 + i * 2) * .5, 0); p.userData.face(snap ? "shock" : (i % 3 ? "smile" : "neutral")); });
      fl3.visible = t > 9.7; fl3.position.set(lerp(-2.1, -3.0, enter), 0, lerp(-4.3, -3.2, enter)); fl3.rotation.y = .9; still(fl3); fl3.userData.face("neutral");
      const k = easeInOut(prog(t, 7.3, 3.9)); shoot([lerp(1.6, 1.2, k), lerp(2.5, 2.4, k), lerp(3.3, 2.8, k)], [lerp(-1.0, -2.3, k), lerp(1.1, 1.4, k), -3.3]); return band; }],
    [9.85, 11.2, t => { bandLight(); flyChair.visible = false; const enter = easeOut(prog(t, 9.9, 1.0)); door.rotation.y = -1.6 * easeOut(prog(t, 9.86, .4));
      musicians.forEach(p => { p.userData.head.rotation.set(0, 0, 0); p.userData.face("shock"); });
      fl3.visible = true; still(fl3); fl3.position.set(lerp(-2.1, -2.45, enter), 0, lerp(-4.6, -3.5, enter)); fl3.rotation.y = .15; fl3.userData.face("neutral"); fl3.userData.armL.rotation.x = fl3.userData.armR.rotation.x = Math.sin(t * 6) * .25 * (1 - enter);
      const k = easeInOut(prog(t, 9.85, 1.35)); shoot([lerp(-2.9, -2.8, k), lerp(1.55, 1.45, k), lerp(-1.0, -1.5, k)], [-2.3, 1.55, -4.0]); return band; }],
    [11.2, 13.95, t => { bandLight(.95); musicians.forEach(p => { p.userData.head.rotation.set(0, 0, 0); p.userData.face("shock"); });
      fl3.visible = true; fl3.position.set(0, 0, 1.6); fl3.rotation.y = Math.PI; still(fl3); const up = easeOutBack(prog(t, 11.35, .4)); fl3.userData.armR.rotation.x = -2.9 * up; fl3.userData.armL.rotation.x = -.3;
      fl3.userData.face(t > 13.32 ? "shock" : "neutral"); const s = t > 13.32 ? Math.sin(t * 60) * .008 : 0; const k = easeInOut(prog(t, 11.2, 2.75));
      shoot([lerp(.35, .2, k) + s, lerp(1.15, 1.25, k), lerp(.5, .75, k)], [0, lerp(1.75, 1.85, k), 1.6]); return band; }],
    [13.95, 15.15, t => { bandLight(.95); fl3.visible = false; dr3.position.set(3.25, -.32, -2.85); dr3.rotation.y = -.6; still(dr3);
      const f = prog(t, 14.0, 1.1); flyChair.visible = true; flyChair.position.set(lerp(1.4, 3.9, f), 1.55 + Math.sin(f * 3.14) * .2, lerp(-1.6, -3.4, f)); flyChair.rotation.set(f * 4, f * 2.5, f * 1.5);
      const duck = easeOut(prog(t, 14.35, .25)); dr3.position.y = -.32 - duck * .12; dr3.userData.head.rotation.x = .35 * duck; dr3.userData.armL.rotation.x = dr3.userData.armR.rotation.x = -2.3 * duck - .8 * (1 - duck); dr3.userData.face("shock");
      shoot([3.7, 1.6, -.5], [2.9, 1.25, -2.8]); return band; }],
    [15.15, 17.95, t => { clubLight(); flyCym.visible = false; sax.userData.face("closed"); sax.userData.head.rotation.x = Math.sin(t * 3) * .06; const k = easeInOut(prog(t, 15.15, 2.8)); shoot([lerp(.9, .5, k), lerp(1.5, 1.6, k), lerp(4.2, 2.9, k)], [0, 1.4, -1.2]); return club; }],
    [17.95, 19.35, t => { clubLight(); const f = easeOut(prog(t, 18.0, 1.3)); flyCym.visible = true; flyCym.position.set(lerp(cymStart[0], cymTarget[0] - .45, f), lerp(cymStart[1], cymTarget[1], f) + Math.sin(f * 3.14) * .3, lerp(cymStart[2], cymTarget[2], f)); flyCym.rotation.set(.5, t * 9, .4);
      sax.userData.face(t > 18.9 ? "shock" : "closed"); shoot([1.35, 1.75, .9], [-.4, 1.6, -1.1]); return club; }],
    [19.35, 21.25, t => { clubLight(1.25); flyCym.visible = false; sax.userData.face("grin"); sax.userData.head.rotation.x = -.15; const k = easeInOut(prog(t, 19.35, 1.9)); shoot([lerp(-.4, -.1, k), lerp(1.3, 1.45, k), lerp(1.4, .9, k)], [.2, 1.95, -.8]); return club; }],
    [21.25, 24.65, t => { stageLight(1.1, .8); vhs.visible = true; flS.visible = false; dr1.visible = false; beam.visible = true; drops1.forEach(d => d.position.y = -9); K1.snHead.material = headM;
      const e = easeOutBack(prog(t, 21.3, .6), 1.2); vhs.position.set(0, lerp(1.4, .02, e), 1.0); vhs.rotation.set(0, t * 1.2, 0); const k = easeInOut(prog(t, 21.25, 3.4)); shoot([0, lerp(1.9, 1.7, k), lerp(3.6, 3.2, k)], [0, .85, .5]); return stage; }],
    [24.65, 27.2, t => { pracLight(.95); table.visible = false; K2.snHead.material = bloodHeadM; dr2.userData.face("closed"); const hits = [24.7, 24.88, 25.28, 25.44, 25.8, 26.02, 26.34, 26.68]; hitArms(dr2, t, hits); dropsAt(drops2, t, hits, SNP);
      const k = easeInOut(prog(t, 24.65, 2.55)); shoot([lerp(.05, -.02, k), lerp(1.12, 1.0, k), lerp(.5, .35, k)], [-.2, .63, -.2]); return prac; }],
    [27.2, 29.4, t => { pracLight(); table.visible = true; const d = easeInOut(prog(t, 27.6, .9)); hand.position.set(lerp(-.05, 0, d), lerp(1.25, 1.0, d), lerp(-.42, -.06, d)); hand.rotation.set(lerp(.1, 1.25, d), 0, 0);
      waterM.color.set(0x9ac8f0).lerp(new THREE.Color(0xd06070), clamp(prog(t, 28.3, .9)) * .7); ices.forEach((c, i) => c.position.y = .96 + (i % 2) * .03 + Math.sin(t * 3 + i) * .006 * d);
      const k = easeInOut(prog(t, 27.2, 2.2)); shoot([1.4 + lerp(.7, .55, k), lerp(1.2, 1.12, k), .6 + lerp(.2, .1, k)], [1.4, 1.0, .5]); return prac; }],
    [29.4, 33.1, t => { bandLight(.8); flyChair.visible = false; musicians.forEach(p => p.userData.face("shock"));
      dr3.position.set(.32, 0, .9); dr3.rotation.y = -Math.PI / 2; still(dr3); fl3.visible = true; fl3.position.set(-.3, 0, .9); fl3.rotation.y = Math.PI / 2; still(fl3); fl3.userData.face("neutral");
      const wind = easeInOut(prog(t, 31.0, .9)), hit = easeOut(prog(t, 32.1, .1)); fl3.userData.armL.rotation.z = -lerp(0, 1.5, wind) + hit * 1.9; fl3.userData.armL.rotation.x = -1.0 * wind;
      dr3.userData.head.rotation.y = -.6 * easeOutBack(prog(t, 32.12, .25)); dr3.userData.face(t > 32.12 ? "closed" : "neutral");
      const k = easeInOut(prog(t, 29.4, 3.7)); shoot([lerp(1.05, .9, k), lerp(1.75, 1.8, k), lerp(2.3, 1.95, k)], [-.25, 1.78, .9]); return band; }],
    [33.1, 36.7, t => { clubLight(.9); sax.userData.face("closed"); sax.userData.head.rotation.x = 0; const fall = easeInOut(prog(t, 35.6, .45)), bounce = t > 36.05 ? Math.abs(Math.sin((t - 36.05) * 14)) * .06 * Math.exp(-(t - 36.05) * 5) : 0;
      flyCym.visible = true; flyCym.position.set(lerp(cymTarget[0] - .45, cymTarget[0] + .35, fall), lerp(cymTarget[1], .33, fall) + bounce, lerp(cymTarget[2], -.25, fall)); flyCym.rotation.set(lerp(.5, 0, fall), lerp(1.2, 1.6, fall), lerp(.4, 0, fall));
      const a = lerp(-.5, .35, easeInOut(prog(t, 33.1, 3.6))); shoot([.2 + Math.sin(a) * 2.6, lerp(1.7, 1.2, prog(t, 35.4, 1)), -.6 + Math.cos(a) * 2.6], [lerp(-.1, .3, prog(t, 35.4, 1)), lerp(1.75, .8, easeInOut(prog(t, 35.5, .8))), -.6]); return club; }],
    [36.7, 40.8, t => { stageLight(.75, .6); vhs.visible = false; beam.visible = true; K1.snHead.material = headM; drops1.forEach(d => d.position.y = -9); dr1.visible = true; still(dr1); dr1.userData.face("neutral");
      const w = easeInOut(prog(t, 36.8, 2.6)), sit = easeInOut(prog(t, 39.4, .7)); dr1.position.set(lerp(-2.4, 0, w), lerp(0, -.32, sit), lerp(-.2, -.62, w)); dr1.rotation.y = lerp(Math.PI / 2, 0, easeInOut(prog(t, 38.8, 1.0)));
      flS.visible = true; flS.position.set(-1.3, 0, 1.6); flS.rotation.y = Math.PI - .4; still(flS); flS.userData.face("neutral");
      const k = easeInOut(prog(t, 36.7, 4.1)); shoot([lerp(1.2, .7, k), lerp(1.6, 1.45, k), lerp(4.8, 4.0, k)], [lerp(-.5, -.1, k), .95, 0]); return stage; }],
    [40.8, 44.7, t => { stageLight(.95, .65); vhs.visible = false; beam.visible = true; dr1.visible = true; dr1.position.set(0, -.32, -.62); dr1.rotation.y = 0; dr1.userData.face("closed"); drumming(dr1, t, 10, .3);
      flS.visible = true; flS.position.set(-.85, 0, 1.5); flS.rotation.y = Math.PI - .25; still(flS); flS.userData.armR.rotation.x = -.4; flS.userData.face("neutral");
      const k = easeInOut(prog(t, 40.8, 3.9)); shoot([lerp(.5, .3, k), lerp(1.75, 1.65, k), lerp(3.9, 3.4, k)], [lerp(-.3, -.2, k), lerp(1.25, 1.2, k), 0]); return stage; }],
    [44.7, 48.95, t => { stageLight(1.4, 1); vhs.visible = false; flS.visible = false; beam.visible = true; dr1.visible = true; dr1.position.set(0, -.32, -.62); dr1.rotation.y = 0; dr1.userData.face("closed"); drumming(dr1, t, 13, .38);
      const k = easeInOut(prog(t, 44.7, 4.25)); shoot([lerp(.3, -.2, k), lerp(1.2, 1.35, k), lerp(3.9, 3.3, k)], [0, 1.45, 0]); return stage; }],
    [48.95, 99, t => { dr1.position.set(0, -.32, -.62); dr1.rotation.y = 0; return snareShot(t, H12, 1 - easeInOut(prog(t, 49.6, 3.3))); }],
  ];

  const PUNCH = [[1.84, 2.3], [10.54, 10.95], [13.32, 13.7], [14.6, 15.0], [18.16, 18.5], [24.24, 24.6], [26.68, 27.1], [32.16, 32.6], [35.58, 36.0], [45.68, 46.1], [51.48, 51.9]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .08 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1).map(s => s[0]);
  const TITLES = [
    { t0: -1, t1: 2.9, lines: ["NO PARES", "DE TOCAR"], accent: true, size: 125 },
    { t0: 14.38, t1: 15.15, lines: ["TE TIRA", "SILLAS"], accent: true, size: 125 },
    { t0: 16.6, t1: 19.35, lines: ["CHARLIE", "PARKER"], size: 125, sello: "NUEVA YORK · 1937", selloT: 17.06 },
    { t0: 21.25, t1: 24.65, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 23.28 },
    { t0: 25.28, t1: 27.2, lines: ["LA SANGRE", "ES REAL"], accent: true, size: 125 },
    { t0: 32.16, t1: 33.1, lines: ["DE VERDAD"], accent: true, size: 125 },
    { t0: 35.58, t1: 36.7, lines: ["NO FUE ASÍ"], accent: true, size: 125 },
    { t0: 40.86, t1: 44.7, lines: ["▶ VIDEO LARGO", "EN MI CANAL"], size: 105, sello: "SUSCRÍBETE", selloT: 43.4 },
    { t0: 44.76, t1: 48.95, lines: ["WHIPLASH"], size: 150, sello: "(2014) · PRIME VIDEO · SONY ONE", selloT: 46.36 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(2.9, 15, 4).map(x => [x, "swing"]), ...range(15.15, 21.2, 6).map(x => [x, "drone"]), ...range(21.25, 33, 4).map(x => [x, "swing"]), ...range(33.1, 36.6, 6).map(x => [x, "drone"]), ...range(36.7, 52.4, 4).map(x => [x, "swing"]),
    ...H1.map(x => [x, "snare"]), ...H12.map(x => [x, "snare"]), ...cuts.filter(c => c > 3 && c < 48).map(c => [c - .08, "whoosh"]),
    [9.6, "door"], [10.54, "impact"], [11.4, "pop"], [14.05, "chairfly"], [14.38, "pop"], [15.2, "riser"], [18.0, "whoosh"], [18.9, "cymbal"], [21.35, "impact"], [23.28, "pop"], [24.24, "pop"],
    [24.7, "snare"], [25.28, "snare"], [25.8, "snare"], [26.34, "snare"], [26.68, "impact"], [28.3, "glass"], [31.0, "heart"], [32.12, "slap"], [35.6, "riser"], [35.98, "clang"], [38.6, "steps"], [40.86, "pop"], [43.4, "pop"], [44.76, "impact"], [46.36, "pop"], [PL, "impact"],
  ];
  return {
    dur: DUR, voice: VOICE, watermark: "Videoclub64", subStyle: { y: 1130, size: 92, maxWords: 3 }, titles: TITLES,
    subs: VOZ.map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .1), s]), sfx: SFX,
    update(t) {
      const scene = (SH.find(([a, b]) => t >= a && t < b) || SH.at(-1))[2](t);
      return { scene, camera: cam, dark: t >= 32.16 && t < 32.42 ? 1 : 0, flash: 0, zoom: zoomAt(t) };
    },
  };
}
