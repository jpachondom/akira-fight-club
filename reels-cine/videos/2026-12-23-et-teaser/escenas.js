// Videoclub64 · "Escóndelo" — E.T., el extraterrestre (1982) · ~44,6 s · look N64
// Voz: David (ElevenLabs v3, con etiquetas de tono). audio/voz_original.wav = toma sin editar (44,8 s).
// audio/voz.wav = pausas a ~0,15 s (dramáticas 0,25–0,45 s) y +2 % de velocidad (43,7 s). Tiempos MEDIDOS sobre voz.wav.
// Plataforma verificada el 23-12-2026 en TMDB (datos de JustWatch): HBO Max en Chile y en México.
// Personajes y criatura: referencias low-poly propias, no copias del diseño original.
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const VOICE = "videos/2026-12-23-et-teaser/audio/voz.wav";
const VOZ = [
  [0.09, 0.93, "*Escóndelo*."],
  [1.35, 2.48, "Que *nadie* lo vea."],
  [2.85, 5.18, "Un niño encuentra a un *extraterrestre* en su patio…"],
  [5.4, 7.76, "y lo esconde en su *clóset*, entre sus peluches."],
  [7.99, 9.75, "Pero el *gobierno* lo está buscando…"],
  [10.26, 12.22, "y el extraterrestre se está *muriendo*."],
  [12.59, 13.73, "Su única salida…"],
  [14.05, 14.75, "es *volar*."],
  [15.22, 17.31, "Esto es *Videoclub64*:"],
  [17.54, 18.69, "joyitas del cine."],
  [18.91, 19.37, "*Sígueme*."],
  [19.79, 20.26, "Un dato:"],
  [20.49, 23.32, "casi toda la película está filmada a la *altura de un niño*."],
  [23.55, 25.84, "Por eso a los adultos casi *no les ves la cara*."],
  [26.17, 28.27, "Los *dulces* que usa Elliott para atraerlo…"],
  [28.5, 30.57, "otra marca de chocolates los *rechazó*."],
  [30.79, 34.59, "Y durante *once años* fue la película más *taquillera* de la historia."],
  [34.96, 35.86, "La película es"],
  [36.09, 36.5, "*E.T.*"],
  [36.73, 37.56, "de *Spielberg*."],
  [37.88, 39.36, "Está en *HBO Max*."],
  [39.78, 42.37, "*Mándaselo* a quien todavía llora con esta película…"],
  [42.79, 43.55, "y *escóndelo*."],
];
const PL = 43.7, DUR = 44.6;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.03, 2000);
  let T = 0;
  const shoot = (p, l) => { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); };
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
  const flat = (parent, w, h, m, x, y, z) => { const p = plane(parent, w, h, m, x, y, z); p.rotation.x = -Math.PI / 2; return p; };
  const ball = (parent, r, m, x, y, z, seg = 8) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), m); b.position.set(x, y, z); parent.add(b); return b; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const woodT = (a, b) => tex(32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b; for (let y = 0; y < 32; y += 4) g.fillRect(0, y + R(y, 2), 32, 1); });

  // ---------- la criatura (diseño propio: cuello largo, cabeza ancha, dedo que brilla) ----------
  const skinT = tex(32, g => { g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#7a5a3c"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32), R(i + 9, 32), 3, 1); });
  const alienSkin = mat(0xffffff, { map: skinT });
  const alien = new THREE.Group();
  const aBody = new THREE.Mesh(new THREE.SphereGeometry(.32, 8, 6), alienSkin); aBody.scale.set(1, .9, .8); aBody.position.y = .38; alien.add(aBody);
  const heart = ball(alien, .05, glow(0xff3a2a), 0, .48, .25, 6);
  box(alien, .08, .2, .08, alienSkin, -.14, .08, 0); box(alien, .08, .2, .08, alienSkin, .14, .08, 0);
  const neck = new THREE.Group(); neck.position.y = .62; alien.add(neck);
  box(neck, .1, .32, .1, alienSkin, 0, .16, 0);
  const aHead = new THREE.Group(); aHead.position.y = .36; neck.add(aHead);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), alienSkin); hd.scale.set(1.35, .8, 1); aHead.add(hd);
  const eyeM = mat(0x1a2a3a, { emis: 0x101820 });
  ball(aHead, .06, eyeM, -.1, .03, .16, 6); ball(aHead, .06, eyeM, .1, .03, .16, 6);
  box(aHead, .12, .015, .02, mat(0x4a3020), 0, -.08, .19);
  const armA = new THREE.Group(); armA.position.set(.28, .5, .05); alien.add(armA);
  box(armA, .06, .42, .06, alienSkin, 0, -.2, 0);
  const finger = new THREE.Group(); finger.position.y = -.42; armA.add(finger);
  box(finger, .03, .2, .03, alienSkin, 0, -.1, 0);
  const tip = ball(finger, .035, glow(0xfff0c0), 0, -.21, 0, 6);
  const armB = new THREE.Group(); armB.position.set(-.28, .5, .05); alien.add(armB); box(armB, .06, .42, .06, alienSkin, 0, -.2, 0);
  const pale = v => { alienSkin.uniforms.uSepia && (alienSkin.uniforms.uSepia.value = v); heart.material.uniforms.uEmis.value.setHex(v > .5 ? 0x501010 : 0xff3a2a); };

  // ================= EL DORMITORIO Y EL CLÓSET =================
  const room = new THREE.Scene(); room.background = new THREE.Color(0x0a0c14);
  const wallT = tex(32, g => { g.fillStyle = "#5a6a8a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#e8d070"; for (let i = 0; i < 6; i++) g.fillRect(R(i, 30), R(i + 3, 30), 2, 2); });
  const rm = new THREE.Mesh(roomGeo(8, 3, 8), mat(0xffffff, { map: wallT, repeat: 3 })); rm.position.y = 1.5; room.add(rm);
  flat(room, 8, 8, mat(0xffffff, { map: woodT("#7a5a3a", "#6a4a2c"), repeat: 4 }), 0, .01, 0);
  // clóset al fondo: interior + dos puertas
  const closet = new THREE.Group(); room.add(closet); closet.position.set(0, 0, -3.4);
  box(closet, 2.0, 2.3, .06, mat(0x3a2a1c), 0, 1.15, -.55); box(closet, .06, 2.3, 1.1, mat(0x5a4028), -1.0, 1.15, 0); box(closet, .06, 2.3, 1.1, mat(0x5a4028), 1.0, 1.15, 0); box(closet, 2.06, .06, 1.1, mat(0x5a4028), 0, 2.3, 0);
  box(closet, 1.9, .05, .9, mat(0x6a4a30), 0, .3, 0);
  const plush = [["#e8a040", -.7], ["#c86a8a", -.45], ["#6ab0d8", .45], ["#a8c860", .72], ["#e8e0d0", .2]];
  plush.forEach(([c, x], i) => { const m = mat(new THREE.Color(c).getHex()); ball(closet, .17, m, x, .5, -.1 + R(i, .2), 7); ball(closet, .12, m, x, .78, -.1 + R(i, .2), 7); ball(closet, .04, m, x - .08, .9, -.1, 5); ball(closet, .04, m, x + .08, .9, -.1, 5); });
  closet.add(alien); alien.position.set(-.1, .33, -.05);
  const doorM = mat(0xffffff, { map: woodT("#8a6440", "#7a5634") });
  const doorL = new THREE.Group(); doorL.position.set(-1.0, 0, .55); closet.add(doorL); box(doorL, 1.0, 2.25, .05, doorM, .5, 1.13, 0); box(doorL, .05, .05, .06, mat(0xd8c070), .9, 1.1, .04);
  const doorR = new THREE.Group(); doorR.position.set(1.0, 0, .55); closet.add(doorR); box(doorR, 1.0, 2.25, .05, doorM, -.5, 1.13, 0);
  const closetGlow = new THREE.PointLight(0xfff0c0, 0, 2); closet.add(closetGlow);
  // cama, ventana con luna
  box(room, 1.4, .45, 2.2, mat(0x3a5a9a), 2.4, .22, -1.2); box(room, 1.4, .7, .15, mat(0x5a3a22), 2.4, .5, -2.3);
  plane(room, 1.0, 1.0, basic(0x1a2a4a), -3.97, 1.7, -1.0, Math.PI / 2); ball(room, .16, basic(0xf0f0e0), -3.95, 1.9, -.9, 8);
  const kid = persona("ninoET"); room.add(kid);
  const roomLight = (pt = [0, 1.6, -2.2], col = 0xc0c8e8) => setWorld({ amb: 0xd0d4e4, sunDir: [-.3, -1, -.3], sunCol: 0x8a98c0, ptPos: pt, ptCol: col, ptFall: .06, fogNear: 7, fogFar: 16, fogCol: 0x0a0c14 });

  // ================= EL PATIO DE NOCHE (linterna, agentes) =================
  const yard = new THREE.Scene(); yard.background = new THREE.Color(0x060a16);
  flat(yard, 60, 60, mat(0x2a3a2a), 0, 0, 0);
  for (let i = 0; i < 14; i++) { box(yard, .12, 1.0, .06, mat(0x8a7a60), -7 + i * 1.0, .5, -6); } box(yard, 14, .08, .05, mat(0x8a7a60), 0, .85, -6); box(yard, 14, .08, .05, mat(0x8a7a60), 0, .4, -6);
  const shed = new THREE.Group(); yard.add(shed); shed.position.set(2.6, 0, -4); box(shed, 2.0, 1.6, 1.6, mat(0x6a5a48), 0, .8, 0); const roof = box(shed, 2.3, .1, 1.9, mat(0x4a3a2c), 0, 1.7, 0);
  for (let i = 0; i < 18; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(.8 + R(i, .5), 3 + R(i + 1, 2), 6), mat(0x16241a)); tr.position.set(R(i + 2, 36) - 18, 1.5, -12 - R(i + 3, 6)); yard.add(tr); }
  const yMoon = ball(yard, 1.5, basic(0xf0f0e0), -5, 9, -30, 10);
  const yAlien = alien.clone(); yard.add(yAlien); yAlien.position.set(-.4, 0, -3.2);
  const torch = new THREE.Group(); yard.add(torch);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.5, 2.6, 12, 1, true), basic(0xfff4c8, .14)); beam.rotation.x = Math.PI / 2; beam.position.z = -1.3; torch.add(beam);
  const yKid = persona("ninoET"); yard.add(yKid);
  const agents = [0, 1, 2].map(i => { const a = persona("agente"); yard.add(a); const kG = new THREE.Group(); a.add(kG); kG.position.set(.2, .62, .1);
    for (let k = 0; k < 4; k++) box(kG, .03, .1, .01, glow(0xd8d8e8), k * .035 - .05, -k % 2 * .02, 0);
    const b = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.2, 10, 1, true), basic(0xfff4c8, .1)); b.rotation.x = Math.PI / 2 + .25; b.position.set(-.25, .8, 1.6); a.add(b); return a; });
  // flor que se marchita
  const flower = new THREE.Group(); const stem = box(flower, .02, .35, .02, mat(0x3a8a3a), 0, .17, 0); const petals = new THREE.Group(); petals.position.y = .36; flower.add(petals);
  for (let k = 0; k < 6; k++) { const p = box(petals, .09, .02, .04, mat(0xe8c040), Math.cos(k) * .05, 0, Math.sin(k) * .05); p.rotation.y = -k; }
  box(flower, .14, .12, .14, mat(0x9a5a3a), 0, .06, 0);
  const yardLight = (pt = [-.4, 1.4, -2.0]) => setWorld({ amb: 0x9aa4c8, sunDir: [.3, -1, -.6], sunCol: 0x6a7aa8, ptPos: pt, ptCol: 0xfff0c8, ptFall: .05, fogNear: 8, fogFar: 30, fogCol: 0x060a16 });

  // ================= EL CIELO (bicicleta frente a la luna) =================
  const sky = new THREE.Scene(); sky.background = new THREE.Color(0x0a1430);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(9, 28), basic(0xf4f0dc)); moon.position.set(0, 9, -40); sky.add(moon);
  for (let i = 0; i < 60; i++) ball(sky, .06, basic(0xffffff), R(i, 80) - 40, R(i + 7, 30) + 2, -45, 4);
  for (let i = 0; i < 40; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1 + R(i, .6), 4 + R(i + 1, 3), 6), mat(0x0a140e)); tr.position.set(R(i + 2, 60) - 30, 1.8, -8 - R(i + 3, 30)); sky.add(tr); }
  flat(sky, 120, 120, mat(0x0e1a12), 0, 0, -20);
  const bike = new THREE.Group(); sky.add(bike);
  const wheelM = mat(0x1a1a1a);
  for (const z of [-.5, .5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.3, .04, 5, 12), wheelM); w.rotation.y = Math.PI / 2; w.position.set(0, .3, z); bike.add(w); }
  box(bike, .05, .05, 1.0, mat(0xb03030), 0, .55, 0); box(bike, .05, .4, .05, mat(0xb03030), 0, .5, -.25); box(bike, .05, .4, .05, mat(0xb03030), 0, .6, .45);
  box(bike, .5, .05, .05, mat(0x8a8a8a), 0, .82, .45);
  const basket = new THREE.Group(); basket.position.set(0, .82, .7); bike.add(basket); box(basket, .4, .25, .3, mat(0xa8804a), 0, 0, 0);
  const blanket = new THREE.Mesh(new THREE.ConeGeometry(.2, .4, 7), mat(0xf0f0f0)); blanket.position.y = .3; basket.add(blanket);
  const rider = persona("ninoET"); bike.add(rider); rider.position.set(0, .25, -.15); rider.scale.setScalar(.9); rider.rotation.y = 0;
  const skyLight = () => setWorld({ amb: 0xa8b4d8, sunDir: [0, -.3, 1], sunCol: 0xc8d0f0, ptPos: [0, 3, 2], ptCol: 0xc8d0f0, ptFall: .03, fogNear: 30, fogFar: 90, fogCol: 0x0a1430 });
  const pedal = () => { still(rider); rider.userData.armL.rotation.x = rider.userData.armR.rotation.x = -1.3; rider.userData.face("smile"); };

  // ================= DATOS =================
  const dataS = new THREE.Scene(); dataS.background = new THREE.Color(0x0e1220);
  flat(dataS, 80, 30, mat(0xffffff, { map: woodT("#7a5a3a", "#6a4a2c"), repeat: 20 }), 20, 0, 0);
  // 1: a la altura de un niño: adultos cortados en la cintura
  const ad1 = persona("agente"), ad2 = persona("agente"); dataS.add(ad1, ad2); ad1.position.set(-.5, 0, -1.0); ad2.position.set(.6, 0, -1.4); look(ad1, 0, 2); look(ad2, 0, 2);
  const dKid = persona("ninoET"); dataS.add(dKid); dKid.position.set(.05, 0, -.2); look(dKid, 0, 3);
  // 2: hilera de dulces hasta el clóset
  const candyG = new THREE.Group(); dataS.add(candyG); candyG.position.set(12, 0, 0);
  const candies = []; for (let i = 0; i < 22; i++) { const c = ball(candyG, .06, glow([0xe86a1a, 0xe8c020, 0x8a3a1a][i % 3]), Math.sin(i * .5) * .3, .06, 1.6 - i * .18, 6); candies.push(c); }
  const cDoor = new THREE.Group(); candyG.add(cDoor); cDoor.position.set(0, 0, -2.6); box(cDoor, 1.2, 2.2, .08, doorM, 0, 1.1, 0); const cGap = box(cDoor, .06, 2.0, .09, glow(0xfff0c0), .3, 1.05, .01);
  // 3: corona sobre la cinta de cine
  const crownG = new THREE.Group(); dataS.add(crownG); crownG.position.set(24, 0, 0);
  const filmT = tex(64, g => { g.fillStyle = "#1a1a1a"; g.fillRect(0, 0, 64, 16); g.fillStyle = "#e8e8e8"; for (let x = 2; x < 64; x += 6) { g.fillRect(x, 1, 3, 2); g.fillRect(x, 13, 3, 2); } g.fillStyle = "#3a4a6a"; for (let x = 0; x < 64; x += 16) g.fillRect(x + 2, 4, 12, 8); }, 16);
  const film = plane(crownG, 4, 1, mat(0xffffff, { map: filmT, emis: 0x303030, side: THREE.DoubleSide }), 0, .9, 0);
  const crown = new THREE.Group(); crownG.add(crown); crown.position.y = 1.9; const goldM = mat(0xe8b830, { emis: 0x4a3000 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .2, 10, 1, true), goldM); crown.add(band);
  for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.08, .25, 4), goldM); sp.position.set(Math.cos(k * 1.256) * .35, .22, Math.sin(k * 1.256) * .35); crown.add(sp); ball(crown, .04, glow(0xe02040), Math.cos(k * 1.256) * .35, .36, Math.sin(k * 1.256) * .35, 5); }
  const dataLight = (x = 0) => setWorld({ amb: 0xb0b8cc, sunDir: [-.2, -1, -.4], sunCol: 0xe8ecf4, ptPos: [x, 2.4, 1.6], ptCol: 0xe8e0c8, ptFall: .06, fogNear: 6, fogFar: 18, fogCol: 0x0e1220 });

  // ================= TOMAS =================
  const closetShot = (lt, total, open = .4) => { roomLight([0, 1.0, -2.2], 0xfff0c8); kid.visible = false; doorL.rotation.y = -open; doorR.rotation.y = 0; alien.visible = true; pale(0);
    alien.position.set(-.25, .33, .25); alien.rotation.y = 0; armA.rotation.set(-1.25, 0, 0); finger.rotation.x = -.25; neck.rotation.x = 0; aHead.rotation.set(0, 0, 0);
    const k = easeInOut(clamp(lt / total)); shoot([lerp(-.7, -.25, k), lerp(1.05, .85, k), lerp(-.8, -1.75, k)], [.02, .62, -2.55]); return room; };
  const SH = [
    // 0–2,85 · GANCHO: el clóset entreabierto y el dedo que brilla
    [0, 2.85, t => closetShot(t, 2.85)],
    // 2,85–5,40 · el patio de noche: la linterna encuentra a la criatura
    [2.85, 5.4, t => { yardLight(); agents.forEach(a => a.visible = false); flower.visible = false; yAlien.visible = true; yAlien.rotation.y = .3;
      yKid.visible = true; yKid.position.set(1.4, 0, -1.2); look(yKid, -.4, -3.2); still(yKid); yKid.userData.armR.rotation.x = -1.4; yKid.userData.face(t > 4 ? "shock" : "neutral");
      torch.position.set(1.55, .95, -1.35); torch.lookAt(-.4, .6, -3.2 + Math.sin(t * 2) * .2);
      const k = easeInOut(prog(t, 2.85, 2.55)); shoot([lerp(-1.9, -1.4, k), lerp(1.25, 1.1, k), lerp(.9, .1, k)], [-.1, .6, -3.0]); return yard; }],
    // 5,40–7,99 · lo esconde en el clóset, entre los peluches
    [5.4, 7.99, t => { roomLight(); kid.visible = true; kid.position.set(-.9, 0, -2.3); look(kid, 0, -3.4); still(kid); kid.userData.armR.rotation.x = -1.2; kid.userData.face("smile");
      doorL.rotation.y = -1.5; doorR.rotation.y = 1.5; alien.visible = true; alien.position.set(-.1, .33, -.05); alien.rotation.y = 0; armA.rotation.set(0, 0, 0); finger.rotation.x = 0; pale(0);
      const k = easeInOut(prog(t, 5.4, 2.6)); shoot([lerp(.9, .5, k), lerp(1.3, 1.1, k), lerp(-.2, -1.4, k)], [-.05, .7, -3.45]); return room; }],
    // 7,99–10,26 · el gobierno lo busca: agentes con linternas y llaves
    [7.99, 10.26, t => { yardLight([0, 2.0, -1.0]); yAlien.visible = false; yKid.visible = false; flower.visible = false; torch.position.set(0, -10, 0);
      agents.forEach((a, i) => { a.visible = true; a.position.set(-1.2 + i * 1.2, 0, -4.5 + (t - 7.99) * .5 - i * .3); a.rotation.y = 0; still(a); a.userData.armR.rotation.x = -1.1; a.userData.face("neutral"); });
      const k = easeOut(prog(t, 7.99, 2.27)); shoot([lerp(.3, 0, k), .55, 1.2], [0, .75, -3.5]); return yard; }],
    // 10,26–12,59 · se está muriendo: la criatura pálida, la flor marchita
    [10.26, 12.59, t => { roomLight([0, 1.2, -2.6], 0xa8b8d8); kid.visible = false; doorL.rotation.y = -1.5; doorR.rotation.y = 1.5; alien.visible = true; pale(1);
      alien.position.set(.0, .33, .15); alien.rotation.y = .2; armA.rotation.set(0, 0, .15); finger.rotation.x = 0; neck.rotation.x = lerp(0, .5, easeOut(prog(t, 10.4, 1.8)));
      closet.add(flower); flower.visible = true; flower.position.set(.55, .33, .2); petals.rotation.x = lerp(0, 1.3, easeOut(prog(t, 10.6, 1.6))); petals.position.y = lerp(.36, .27, prog(t, 10.6, 1.6));
      const h = new THREE.Vector3(); closet.updateMatrixWorld(); aHead.getWorldPosition(h); const d = lerp(1.9, 1.4, easeOut(prog(t, 10.26, 2.3)));
      shoot([h.x + .45, h.y + .1, h.z + d], [h.x + .15, h.y - .15, h.z]); return room; }],
    // 12,59–14,05 · su única salida: la bicicleta corre hacia la cámara
    [12.59, 14.05, t => { skyLight(); pedal(); const lt = t - 12.59; bike.position.set(0, 0, -6 + lt * 3.2); bike.rotation.set(0, 0, 0);
      shoot([2.6, .8, bike.position.z + .8], [0, .7, bike.position.z]); return sky; }],
    // 14,05–15,22 · WOW: despega y cruza la luna
    [14.05, 15.22, t => { skyLight(); pedal(); const k = easeInOut(prog(t, 14.05, 1.17)); bike.position.set(lerp(-6, 3, k), lerp(2, 7, k), -20); bike.rotation.set(0, Math.PI / 2, lerp(0, .18, k));
      shoot([0, 1.2, 4], [lerp(-3, 1.5, k), lerp(4, 6.5, k), -30]); return sky; }],
    // 15,22–19,79 · CTA: órbita alrededor de la bicicleta suspendida frente a la luna
    [15.22, 19.79, t => { skyLight(); pedal(); bike.position.set(0, 6 + Math.sin(t * 1.5) * .1, -20); bike.rotation.set(0, Math.PI / 2, .1);
      const a = lerp(-.6, .6, easeInOut(prog(t, 15.22, 4.57))); shoot([Math.sin(a) * 6.5, 5.4, -20 + Math.cos(a) * 6.5], [0, 6.9, -20]); return sky; }],
    // 19,79–26,17 · DATO 1: cámara a la altura del niño; los adultos quedan cortados
    [19.79, 26.17, t => { dataLight(0); [ad1, ad2].forEach(a => { still(a); a.userData.face("neutral"); }); still(dKid); dKid.userData.face(t > 23.6 ? "smile" : "neutral");
      const k = easeInOut(prog(t, 19.79, 6.38)); shoot([lerp(-.5, .3, k), .85, lerp(2.0, 1.6, k)], [0, lerp(.85, .95, k), -1.0]); return dataS; }],
    // 26,17–30,79 · DATO 2: los dulces llevan al clóset
    [26.17, 30.79, t => { dataLight(12); candies.forEach((c, i) => c.visible = t > 26.2 + i * .07); cGap.material.uniforms.uEmis.value.setHex(t > 28.5 ? 0x5a5040 : 0xfff0c0);
      const k = easeInOut(prog(t, 26.17, 4.62)); shoot([12 + lerp(.4, 0, k), lerp(.45, 1.1, k), lerp(2.6, 1.0, k)], [12, .3, lerp(.4, -2.4, k)]); return dataS; }],
    // 30,79–34,96 · DATO 3: once años la más taquillera
    [30.79, 34.96, t => { dataLight(24); crown.position.y = lerp(3.4, 1.65, easeOut(prog(t, 30.85, .8))); crown.rotation.y = t * .8; film.position.x = ((t * .8) % 1) * .5;
      const k = easeInOut(prog(t, 30.79, 4.17)); shoot([24 + lerp(-.3, .3, k), lerp(1.4, 1.6, k), lerp(3.2, 2.6, k)], [24, 1.45, 0]); return dataS; }],
    // 34,96–39,78 · PLACA: la bicicleta frente a la luna
    [34.96, 39.78, t => { skyLight(); pedal(); bike.position.set(0, 6, -20); bike.rotation.set(0, Math.PI / 2, .1);
      const k = easeInOut(prog(t, 34.96, 4.82)); shoot([0, lerp(3.2, 3.6, k), lerp(-4, -6, k)], [0, lerp(7, 7.4, k), -40]); return sky; }],
    // 39,78–PL · CIERRE: vuelve el clóset entreabierto (empalma con el gancho)
    [39.78, PL, t => closetShot(t - 39.78, 6)],
    [PL, 99, t => closetShot(0, 2.85)],
  ];

  const PUNCH = [[.1, .55], [1.4, 1.8], [3.9, 4.3], [6.5, 6.9], [8.0, 8.4], [11.2, 11.7], [14.05, 14.5], [18.9, 19.3], [20.5, 21.0], [26.2, 26.7], [28.5, 29.0], [31.0, 31.5], [36.1, 36.5], [42.8, 43.3]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .1 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 2.85, lines: ["ESCÓNDELO"], accent: true, size: 140 },
    { t0: 10.5, t1: 12.59, lines: ["SE ESTÁ", "MURIENDO"], accent: true, size: 125 },
    { t0: 15.22, t1: 19.79, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 17.54 },
    { t0: 20.49, t1: 26.17, lines: ["FILMADA A", "ALTURA DE NIÑO"], accent: true, size: 105 },
    { t0: 26.17, t1: 30.79, lines: ["LOS DULCES QUE", "OTRA MARCA RECHAZÓ"], size: 90 },
    { t0: 30.79, t1: 34.96, lines: ["11 AÑOS", "LA MÁS TAQUILLERA"], accent: true, size: 100 },
    { t0: 34.96, t1: 39.78, lines: ["E.T."], size: 150, sello: "(1982) · EN HBO MAX", selloT: 37.88 },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 6).map(x => [x, "pad"]), ...range(0, 12.6, 4).map(x => [x, "crickets"]),
    [0, "hum"], [.1, "creak"], [2.9, "spot"], [4.0, "breath"], [5.45, "door"],
    ...cuts.filter(c => c > 5 && c < 40).map(c => [c - .08, "whoosh"]),
    [8.0, "steps"], [8.9, "steps"], [10.0, "impact"], [10.3, "heart"], [11.3, "heart"],
    [12.6, "wind"], [13.7, "riser"], [14.05, "chime"], [18.9, "pop"],
    [20.5, "pop"], [26.2, "candy"], [27.4, "candy"], [28.5, "pop"], [30.9, "fanfare"], [31.6, "applause"],
    [35.0, "impact"], [37.88, "pop"], [39.8, "creak"], [42.8, "hum"], [PL, "impact"],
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
      T = t;
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      tip.material.uniforms.uEmis.value.setHex(Math.sin(t * 6) > -.3 ? 0xfff0c0 : 0xa89060);
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(14.1, 5, .35) + fl(30.9, 6, .2);
      const dark = (t >= 12.35 && t < 12.59) ? 1 : 0;
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
