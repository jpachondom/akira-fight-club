// Teaser "Su marido es de otro universo" — Todo en todas partes al mismo tiempo (2022) · ~58 s · look N64 de colores
import { mat, setWorld, tex, box, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["SU MARIDO ES", "DE OTRO UNIVERSO"], "Una mujer va a pagar sus impuestos… y descubre que su marido es de otro universo."],
  H2: [["PARA SALTAR,", "HAZ ALGO ABSURDO"], "En esta película, para saltar a otro universo… tienes que hacer lo más absurdo que se te ocurra."],
  H3: [["DEDOS DE SALCHICHA", "Y SIETE ÓSCAR"], "Esta película tiene un universo donde la gente tiene dedos de salchicha… y ganó siete Óscar."],
  H4: [["ERES LA PEOR", "VERSIÓN DE TI"], "De todas tus versiones en el multiverso, tú eres la peor… y por eso solo tú puedes salvarlo."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const RAINBOW = [0xff4a6a, 0xffb43a, 0xfff05a, 0x5ae87a, 0x4ac8ff, 0x9a6aff];

  // ---------- texturas ----------
  const tileT = tex(16, g => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? "#d8e8d0" : "#f4f0e0"; g.fillRect(x * 8, y * 8, 8, 8); } });
  const mintT = tex(16, g => { g.fillStyle = "#bfe4d4"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#a8d4c2"; g.fillRect(0, 12, 16, 4); });
  const beigeT = tex(16, g => { g.fillStyle = "#e4dcc8"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#d4ccb6"; g.fillRect(0, 0, 1, 16); });
  const carpetT = tex(16, g => { g.fillStyle = "#8a8e96"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#7a7e86"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 5, 16), 1, 1); });
  const steelT = tex(32, g => { for (let x = 0; x < 32; x++) { g.fillStyle = `rgb(${176 + (R(x, 30) | 0)},${180 + (R(x, 30) | 0)},${186 + (R(x, 30) | 0)})`; g.fillRect(x, 0, 1, 32); } g.fillStyle = "#8a8e94"; g.fillRect(15, 0, 2, 32); });
  const drumT = tex(32, g => { g.fillStyle = "#3a6ab8"; g.fillRect(0, 0, 32, 32); const cs = ["#f2f2f2", "#e85a5a", "#f2c94c", "#5ab8e8"]; for (let i = 0; i < 6; i++) { g.fillStyle = cs[i % 4]; g.beginPath(); g.moveTo(16, 16); g.arc(16, 16, 16, i * 1.05, i * 1.05 + .6); g.fill(); } g.fillStyle = "#1a2a4a"; g.fillRect(14, 14, 4, 4); });
  const signT = tex(128, g => { g.fillStyle = "#000"; g.fillRect(0, 0, 128, 32); g.fillStyle = "#ff8ad8"; g.font = "bold 17px sans-serif"; g.textAlign = "center"; g.fillText("LAVANDERÍA", 64, 22); }, 32);
  const paperT = tex(16, g => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#8a8a8a"; for (let y = 3; y < 16; y += 3) g.fillRect(2, y, 10, 1); });
  const envT = tex(16, g => { g.fillStyle = "#d8b878"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#b8985a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 7); g.lineTo(16, 0); g.fill(); });
  const cardT = tex(128, g => { g.fillStyle = "#fbf8ec"; g.fillRect(0, 0, 128, 160); g.fillStyle = "#c83a3a"; g.fillRect(0, 0, 128, 8);
    g.fillStyle = "#1a1a1a"; g.textAlign = "center"; g.font = "bold 15px sans-serif"; g.fillText("PARA SALTAR", 64, 34);
    g.font = "bold 13px sans-serif"; ["1. HAZ ALGO", "ABSURDO", "", "2. ZAPATOS", "AL REVÉS", "", "3. NO PIENSES"].forEach((l, i) => g.fillText(l, 64, 60 + i * 15));
    g.strokeStyle = "#3a6ab8"; g.lineWidth = 2; g.beginPath(); g.arc(98, 142, 9, 0, 6.28); g.stroke(); }, 160);
  const redT = tex(16, g => { g.fillStyle = "#b8142a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#a01024"; g.fillRect(0, 0, 16, 2); });
  const backdropT = tex(32, g => { g.fillStyle = "#1a1a3a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#e8c860"; for (const [x, y] of [[6, 6], [22, 14], [10, 24], [26, 28]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 2.513 - 1.57; g.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); } g.fill(); } });
  const skyNightT = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a0a24"); gr.addColorStop(1, "#3a1a4a"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);

  // ---------- lavadora ----------
  const washers = [];
  function washer(parent, x, y, z, ry, i) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
    box(g, 1, .98, .9, mat(0xf6f6f0), 0, 0, 0); box(g, 1, .14, .92, mat(0xd8dce4), 0, .42, 0);
    const rim = new THREE.Mesh(new THREE.CircleGeometry(.36, 12), mat(0x5a6070)); rim.position.set(0, -.04, .456); g.add(rim);
    const dm = mat(0xffffff, { map: drumT, emis: 0x000000 });
    const drum = new THREE.Mesh(new THREE.CircleGeometry(.29, 12), dm); drum.position.set(0, -.04, .46); g.add(drum);
    for (let k = 0; k < 3; k++) box(g, .06, .05, .02, glow([0x40ff60, 0xff4040, 0xffc040][k]), -.3 + k * .12, .42, .465);
    washers.push({ drum, dm, speed: 2 + R(i, 4), i }); return g;
  }
  const spin = (t, k = 1) => washers.forEach(w => { w.drum.rotation.z = -t * w.speed * k; });
  const doorGlow = on => washers.forEach(w => w.dm.uniforms.uEmis.value.set(on ? RAINBOW[(w.i + Math.floor(on)) % 6] : 0));

  // ================= LAVANDERÍA =================
  const lav = new THREE.Scene(); lav.background = new THREE.Color(0x1a2a2a);
  const lroom = new THREE.Mesh(roomGeo(7.4, 3.6, 15), mat(0xffffff, { map: mintT, repeat: 6 })); lroom.position.set(0, 1.8, -.5); lav.add(lroom);
  const lfl = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 15), mat(0xffffff, { map: tileT, repeat: 10 })); lfl.rotation.x = -Math.PI / 2; lfl.position.set(0, .01, -.5); lav.add(lfl);
  let wi = 0; for (let z = -4.6; z <= 5.4; z += 1.05) for (const yy of [.5, 1.5]) { washer(lav, -3.2, yy, z, Math.PI / 2, wi++); washer(lav, 3.2, yy, z, -Math.PI / 2, wi++); }
  // ojo saltón pegado en una lavadora (guiño)
  const gEye = new THREE.Group(); lav.add(gEye); gEye.position.set(-2.73, 1.62, 1.2); gEye.rotation.y = Math.PI / 2;
  const eyeW = new THREE.Mesh(new THREE.CircleGeometry(.11, 10), mat(0xffffff, { emis: 0x404040 })); gEye.add(eyeW);
  const eyeP = new THREE.Mesh(new THREE.CircleGeometry(.055, 8), mat(0x111111)); eyeP.position.z = .005; gEye.add(eyeP);
  // mostrador, boletas, letrero
  box(lav, 3.6, 1.05, .8, mat(0xe8a8b8), 0, .52, -5.3); box(lav, 3.7, .08, .9, mat(0xf4f0e6), 0, 1.08, -5.3);
  box(lav, .5, .3, .4, mat(0x4a4a52), 1.3, 1.27, -5.4);
  const receipts = []; for (let i = 0; i < 14; i++) receipts.push(box(lav, .22, .01 + R(i, .02), .3, mat(0xffffff, { map: paperT }), -1.2 + R(i, 1.6), 1.13 + i * .012, -5.25 + R(i + 4, .3) - .15, R(i, 1)));
  const lsign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6), mat(0x000000, { map: signT, emis: 0xffffff })); lsign.position.set(0, 2.55, -7.95); lav.add(lsign);
  const lwin = box(lav, 4.6, 1.2, .05, mat(0x000000, { emis: 0x8ab8d8 }), 0, 1.6, -7.97);
  const panels = []; for (let z = -5; z <= 5; z += 2.5) { const p = box(lav, 1.4, .05, .4, mat(0x000000, { emis: 0xf4fff8 }), 0, 3.55, z); panels.push(p); }
  // personas
  const lEv = persona("evelyn"); lav.add(lEv); lEv.position.set(-.2, 0, -6.0);
  const lPaper = new THREE.Mesh(new THREE.PlaneGeometry(.22, .3), mat(0xffffff, { map: paperT })); lEv.userData.armR.add(lPaper); lPaper.position.set(0, -.68, .12); lPaper.rotation.x = -1.2;
  const lWay = persona("waymond"); lav.add(lWay);
  const env = new THREE.Mesh(new THREE.BoxGeometry(.32, .22, .02), mat(0xffffff, { map: envT })); lWay.userData.armL.add(env); env.position.set(0, -.68, -.04);
  const towel = box(lav, .5, .06, .4, mat(0xff9ab0), 0, 0, 0);
  const lavLight = (night = 0) => { setWorld(night ? { amb: 0x7a6aa0, sunDir: [.2, -1, -.2], sunCol: 0x5a4a8a, ptPos: [0, 2.5, -1], ptCol: 0x9a5aff, ptFall: .05, fogNear: 6, fogFar: 22, fogCol: 0x140a24 }
    : { amb: 0xb4c0b8, sunDir: [.2, -1, -.3], sunCol: 0xf4fff0, ptPos: [0, 3, -3], ptCol: 0xffe8c0, ptFall: .05, fogNear: 10, fogFar: 30, fogCol: 0xcfe6dc });
    panels.forEach(p => p.material.uniforms.uEmis.value.set(night ? 0x000000 : 0xf4fff8)); lwin.material.uniforms.uEmis.value.set(night ? 0x1a2a5a : 0x8ab8d8); };
  const lavBase = (t) => { lavLight(0); doorGlow(0); spin(t); lWay.visible = true; towel.visible = true; env.visible = true;
    lEv.position.set(-.2, 0, -6.0); lEv.rotation.y = 0; lEv.userData.face("neutral"); lEv.userData.head.rotation.set(.25, 0, 0);
    const s = Math.sin(t * 3); lEv.userData.armR.rotation.set(-.9 + s * .15, 0, .1); lEv.userData.armL.rotation.set(-.7 - s * .1, 0, -.1);
    lWay.position.set(1.4, 0, -2.4); look(lWay, -.2, -6); still(lWay); lWay.userData.armL.rotation.x = .55; lWay.userData.face("smile"); towel.visible = false; };
  const hookShot = (t, lt) => { lavBase(t); const k = easeInOut(lt / 3);
    cam.fov = 66; cam.updateProjectionMatrix(); cam.position.set(lerp(.9, .6, k), lerp(1.45, 1.45, k), lerp(2.4, -.4, k)); cam.lookAt(-.4, 1.3, -6); return lav; };

  // ================= ASCENSOR =================
  const asc = new THREE.Scene(); asc.background = new THREE.Color(0x101010);
  const aroom = new THREE.Mesh(roomGeo(2.6, 2.9, 3.4), mat(0xffffff, { map: steelT, repeat: 2 })); aroom.position.set(0, 1.45, 0); asc.add(aroom);
  const afl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), mat(0x5a4a3a)); afl.rotation.x = -Math.PI / 2; afl.position.y = .01; asc.add(afl);
  const aLight = box(asc, 1.6, .04, 1.2, mat(0x000000, { emis: 0xfff8e8 }), 0, 2.88, 0);
  for (let i = 0; i < 6; i++) box(asc, .09, .09, .02, glow(i === 3 ? 0xffb040 : 0x3a3020), -1.25, 1.1 + i * .16, -.6 + (i % 2) * .14).rotation.y = Math.PI / 2;
  const aEv = persona("evelyn"); asc.add(aEv); aEv.position.set(-.42, 0, -.8);
  const aWay = persona("waymond"); asc.add(aWay); aWay.position.set(.42, 0, -.8);
  const aAlf = persona("waymondAlfa"); asc.add(aAlf); aAlf.position.set(.42, 0, -.8);
  const ear = box(asc, .05, .07, .04, mat(0x1a1a1a, { emis: 0x40c0ff }), 0, 0, 0);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(.5, .625), mat(0xffffff, { map: cardT, emis: 0x202020 })); asc.add(card);
  const ascLight = (f = 1) => setWorld({ amb: f > .5 ? 0xaaa496 : 0x2a2826, sunDir: [0, -1, -.2], sunCol: f > .5 ? 0xfff2dc : 0x201e1a, ptPos: [0, 2.6, .6], ptCol: f > .5 ? 0xfff0d0 : 0x102030, ptFall: .1, fogNear: 4, fogFar: 12, fogCol: 0x101010 });
  const flick = (lt, a, b) => (lt > a && lt < b && Math.floor(lt * 18) % 3 === 0) ? 0 : 1;

  // ================= OFICINA DE IMPUESTOS =================
  const ofi = new THREE.Scene(); ofi.background = new THREE.Color(0x1a1814);
  const oroom = new THREE.Mesh(roomGeo(9, 3.2, 10), mat(0xffffff, { map: beigeT, repeat: 5 })); oroom.position.set(0, 1.6, 0); ofi.add(oroom);
  const ofl = new THREE.Mesh(new THREE.PlaneGeometry(9, 10), mat(0xffffff, { map: carpetT, repeat: 8 })); ofl.rotation.x = -Math.PI / 2; ofl.position.y = .01; ofi.add(ofl);
  const oPanels = []; for (const z of [-3, 0, 3]) for (const x of [-2.2, 2.2]) oPanels.push(box(ofi, 1.2, .04, .6, mat(0x000000, { emis: 0xf0f4ff }), x, 3.18, z));
  box(ofi, 2.4, .08, 1.1, mat(0x6a4a30), 0, .78, -1.2); box(ofi, 2.3, .74, .06, mat(0x5a3e28), 0, .38, -1.72);
  for (let i = 0; i < 5; i++) box(ofi, .34, .1 + R(i, .4), .44, mat(0xffffff, { map: paperT }), -.95 + i * .2 + R(i, .1), .87 + (.05 + R(i, .2)), -1.35 + R(i + 2, .2));
  for (let i = 0; i < 4; i++) box(ofi, .6, 1.6, .5, mat(0x7a8290), -3.6, .8, -4 + i * .7);
  box(ofi, .5, .45, .5, mat(0x2a2a30), -.8, 1.05, -1.5);
  const chair = (x, z) => { box(ofi, .5, .08, .5, mat(0x3a3a44), x, .45, z); box(ofi, .5, .5, .06, mat(0x3a3a44), x, .72, z + .25); };
  chair(-.45, -.25); chair(.45, -.25);
  const oAud = persona("auditora"); ofi.add(oAud); oAud.position.set(0, -.38, -2.0);
  const oEv = persona("evelyn"); ofi.add(oEv); oEv.position.set(-.45, -.38, -.3); oEv.rotation.y = Math.PI;
  const oWay = persona("waymond"); ofi.add(oWay); oWay.position.set(.45, -.38, -.3); oWay.rotation.y = Math.PI;
  const oAlf = persona("waymondAlfa"); ofi.add(oAlf);
  const guards = [persona("guardia"), persona("guardia"), persona("guardia")]; guards.forEach(g => ofi.add(g));
  const pack = box(ofi, .3, .14, .12, mat(0x2a6a9a), 0, 0, 0); const strap = box(ofi, .025, .025, 1, mat(0x1a1a1a), 0, 0, 0);
  // pies (plano detalle de los zapatos)
  const feet = new THREE.Group(); ofi.add(feet); feet.position.set(-.45, 0, .5);
  const legM = mat(0xffffff, { map: tex(8, g => { g.fillStyle = "#3a3640"; g.fillRect(0, 0, 8, 8); }) });
  box(feet, .15, .42, .17, legM, -.11, .3, 0); box(feet, .15, .42, .17, legM, .11, .3, 0);
  const shoeL = new THREE.Group(), shoeR = new THREE.Group(); feet.add(shoeL, shoeR);
  for (const [s, c] of [[shoeL, 0x9a2a3a], [shoeR, 0x2a5a9a]]) { box(s, .18, .1, .32, mat(c), 0, .05, .05); box(s, .19, .03, .1, mat(0xf2f2f2), 0, .11, -.02); }
  const ofiLight = (f = 1) => { setWorld({ amb: f ? 0xb0aca0 : 0x24222a, sunDir: [.1, -1, -.2], sunCol: f ? 0xf4f2e8 : 0x202028, ptPos: [0, 2.8, 0], ptCol: f ? 0xfff0d8 : 0x000000, ptFall: .05, fogNear: 6, fogFar: 20, fogCol: 0x1a1814 });
    oPanels.forEach(p => p.material.uniforms.uEmis.value.set(f ? 0xf0f4ff : 0x000000)); };
  const ofiReset = () => { oAlf.visible = false; guards.forEach(g => g.visible = false); pack.visible = false; strap.visible = false; oEv.visible = oWay.visible = oAud.visible = true; feet.visible = false;
    for (const p of [oEv, oWay, oAud]) { p.userData.armR.rotation.set(-.9, 0, 0); p.userData.armL.rotation.set(-.9, 0, 0); } };

  // ================= ALFOMBRA ROJA =================
  const gala = new THREE.Scene(); gala.background = skyNightT;
  const gfl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0x2a2a30)); gfl.rotation.x = -Math.PI / 2; gala.add(gfl);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 18), mat(0xffffff, { map: redT, repeat: 6 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, .02, -4); gala.add(carpet);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.6), mat(0xffffff, { map: backdropT, repeat: 4, emis: 0x10102a })); bd.position.set(0, 1.8, -12); gala.add(bd);
  for (let z = -11; z <= 3; z += 1.6) for (const x of [-1.35, 1.35]) { box(gala, .08, .9, .08, mat(0xd8b040, { emis: 0x3a2a08 }), x, .45, z); }
  for (const x of [-1.35, 1.35]) box(gala, .04, .04, 14, mat(0x8a1020), x, .82, -4);
  const fotos = [], flashes = [];
  for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1, z = -8 + Math.floor(i / 2) * 2.6; const f = persona("fotografo"); gala.add(f); f.position.set(side * 2.1, 0, z); look(f, 0, z + 1.2);
    f.userData.armR.rotation.x = -1.5; f.userData.armL.rotation.x = -1.5; const c = box(f, .22, .16, .14, mat(0x1a1a1a), 0, 1.6, .38);
    const fl = box(f, .12, .07, .03, mat(0x000000, { emis: 0 }), 0, 1.72, .46); fotos.push(f); flashes.push({ m: fl.material, ph: R(i, 7) }); }
  const star = persona("estrella"); gala.add(star);
  const galaLight = (fl = 0) => setWorld({ amb: 0x7a6a8a, sunDir: [0, -1, -.6], sunCol: 0x9a8ab0, ptPos: [0, 2.6, star.position.z + 1.2], ptCol: fl ? 0xffffff : 0xffd8b0, ptFall: fl ? .05 : .2, fogNear: 8, fogFar: 26, fogCol: 0x1a1030 });

  // ================= EL MULTIVERSO (amenaza) =================
  const multi = new THREE.Scene(); multi.background = new THREE.Color(0x0a0612);
  const mfl = new THREE.Mesh(new THREE.PlaneGeometry(10, 60), mat(0x3a3050, { map: tileT, repeat: 20 })); mfl.rotation.x = -Math.PI / 2; mfl.position.z = -22; multi.add(mfl);
  const copies = [], copyLights = [];
  ["evelyn", "estrella", "evelynChef", "evelyn", "estrella", "evelynChef", "evelyn", "estrella"].forEach((k, i) => { const p = persona(k); multi.add(p); p.position.set((i % 2 ? .55 : -.55), 0, -2 - i * 2.4); p.rotation.y = 0; copies.push(p);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(.6, 10), mat(0x000000, { emis: RAINBOW[i % 6] })); pad.rotation.x = -Math.PI / 2; pad.position.set(p.position.x, .03, p.position.z); multi.add(pad); copyLights.push(pad); });
  const vortex = new THREE.Group(); multi.add(vortex); vortex.position.set(0, 2.2, -26);
  const shardsV = []; for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .25), mat(0x000000, { emis: RAINBOW[i % 6], side: THREE.DoubleSide })); vortex.add(m); shardsV.push({ m, r: 1.2 + R(i, 3.5), a: R(i + 3, 6.28), s: .4 + R(i + 7, 1.2) }); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), mat(0x000000, { emis: 0xffffff })); vortex.add(core);
  const multiLight = (f = 1) => setWorld({ amb: f ? 0x9a8ac0 : 0x2a2240, sunDir: [0, -1, .3], sunCol: f ? 0x8a7ab0 : 0x100c18, ptPos: [0, 2.5, -24], ptCol: 0xffffff, ptFall: .004, fogNear: 6, fogFar: 34, fogCol: 0x1a0a2a });

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => hookShot(t, t)],
    // la vida de Evelyn: boletas, lavadoras, marido doblando ropa
    [3, 8, t => { const lt = t - 3; lavBase(t); towel.visible = true; env.visible = false; lWay.userData.armR.rotation.set(-1.1 + Math.sin(t * 2) * .2, 0, 0); lWay.userData.armL.rotation.set(-1.1 + Math.sin(t * 2) * .2, 0, 0);
      lWay.position.set(1.5, 0, -3.2); look(lWay, -.4, -4.2); towel.position.set(1.5 + Math.sin(lWay.rotation.y) * .5, .95 + Math.sin(t * 2) * .05, -3.2 + Math.cos(lWay.rotation.y) * .5); towel.rotation.y = lWay.rotation.y;
      lEv.userData.face(lt > 2.5 ? "closed" : "neutral");
      const k = easeInOut(lt / 5); cam.fov = 62; cam.updateProjectionMatrix(); cam.position.set(lerp(-1.9, -1.6, k), lerp(1.9, 1.75, k), lerp(1.8, .9, k)); cam.lookAt(.6, 1.1, -4.2); return lav; }],
    // el marido esconde los papeles
    [8, 13, t => { const lt = t - 8; lavBase(t); lWay.position.set(1.0, 0, -3.0); look(lWay, -.2, -6); lWay.userData.face(lt > 2.6 ? "neutral" : "smile");
      lWay.userData.armL.rotation.set(.65, 0, .15); env.visible = true;
      const k = easeInOut(lt / 5); cam.position.set(lerp(2.7, 2.45, k), lerp(1.3, 1.25, k), lerp(-1.4, -1.9, k)); cam.lookAt(lerp(.6, .5, k), 1.05, -4.6); return lav; }],
    // ascensor: su marido cambia
    [13, 18, t => { const lt = t - 13; const f = flick(lt, 1.6, 2.8); ascLight(f); aLight.material.uniforms.uEmis.value.set(f ? 0xfff8e8 : 0x202020); card.visible = false; ear.visible = false;
      for (const p of [aEv, aWay, aAlf]) { p.rotation.y = 0; still(p); p.userData.head.rotation.set(0, 0, 0); }
      aEv.userData.face("neutral"); aWay.userData.face("smile");
      const sw = lt > 2.8; aWay.visible = !sw; aAlf.visible = sw;
      if (lt > 1.6 && lt < 2.8) aWay.userData.head.rotation.z = Math.sin(lt * 40) * .12;
      if (sw) { const tn = easeInOut(prog(lt, 3.2, .8)); aAlf.userData.head.rotation.y = -tn * .9; aAlf.rotation.y = -tn * .3; }
      if (lt > 3.8) aEv.userData.head.rotation.y = easeInOut(prog(lt, 3.8, .6)) * .6;
      const k = easeInOut(lt / 5); cam.fov = 64; cam.updateProjectionMatrix(); cam.position.set(lerp(.05, .15, k), lerp(1.5, 1.5, k), lerp(1.6, 1.15, k)); cam.lookAt(0, 1.35, -.8); return asc; }],
    // "vengo de otro universo"
    [18, 23, t => { const lt = t - 18; ascLight(1); aLight.material.uniforms.uEmis.value.set(0xfff8e8); card.visible = false; aWay.visible = false; aAlf.visible = true;
      look(aAlf, aEv.position.x, aEv.position.z + .3); aAlf.userData.head.rotation.set(0, 0, 0); look(aEv, aAlf.position.x, aAlf.position.z + .3); aEv.userData.head.rotation.set(0, 0, 0); aEv.userData.face("neutral");
      const r = easeInOut(prog(lt, 2.2, 1.2)); aAlf.userData.armR.rotation.set(-r * 1.4, 0, 0); ear.visible = lt > 2.2;
      const hp = new THREE.Vector3(0, -.66, 0); aAlf.userData.armR.localToWorld(hp); ear.position.copy(hp);
      const k = easeInOut(lt / 5); cam.fov = 50; cam.updateProjectionMatrix(); cam.position.set(lerp(-.95, -.85, k), lerp(1.55, 1.5, k), lerp(.75, .4, k)); cam.lookAt(.35, 1.4, -.8); return asc; }],
    // las instrucciones: haz algo absurdo
    [23, 28, t => { const lt = t - 23; ascLight(1); aAlf.visible = true; aWay.visible = false; ear.visible = false; card.visible = true;
      card.position.set(-.1, 1.12, .2); card.rotation.set(-.15 + Math.sin(t * 1.3) * .03, .12, Math.sin(t * .9) * .03);
      const k = easeInOut(lt / 5); cam.fov = 50; cam.updateProjectionMatrix(); cam.position.set(lerp(-.15, -.1, k), lerp(1.6, 1.55, k), lerp(1.55, 1.3, k)); cam.lookAt(-.1, 1.5, .2); return asc; }],
    // frente a la auditora: zapatos al revés
    [28, 30.8, t => { const lt = t - 28; ofiLight(1); ofiReset(); oAud.userData.face("neutral"); oAud.userData.armR.rotation.set(-.9 + Math.sin(t * 3) * .2, 0, 0);
      oEv.userData.face("neutral"); oWay.userData.face("smile");
      const k = easeInOut(lt / 2.8); cam.position.set(lerp(1.7, 1.55, k), lerp(1.75, 1.65, k), lerp(-3.1, -2.9, k)); cam.lookAt(-.35, 1.0, -.4); return ofi; }],
    [30.8, 33, t => { const lt = t - 30.8; ofiLight(1); ofiReset(); feet.visible = true; oEv.visible = false;
      const s = easeInOut(prog(lt, .5, 1.1)), lift = Math.sin(s * Math.PI) * .18;
      shoeL.position.set(lerp(-.11, .11, s), lift, Math.sin(s * Math.PI) * .12); shoeR.position.set(lerp(.11, -.11, s), lift * .7, -Math.sin(s * Math.PI) * .12);
      const k = easeInOut(lt / 2.2); cam.position.set(lerp(.5, .4, k) - .45, lerp(.55, .5, k), lerp(2.0, 1.8, k)); cam.lookAt(-.45, .18, .5); return ofi; }],
    // salto: otra vida, estrella de cine
    [33, 39, t => { const lt = t - 33; const anyF = flashes.some(f => (Math.floor((t + f.ph) * 2.3) % 4 === 0) && ((t + f.ph) * 2.3 % 1 < .25)); galaLight(anyF);
      flashes.forEach(f => f.m.uniforms.uEmis.value.set(((t + f.ph) * 2.3 % 4) < .25 ? 0xffffff : 0x202020));
      const w = clamp(lt / 6); star.position.set(0, 0, lerp(-6, -2.4, w)); star.rotation.y = 0; star.userData.face(lt > 1 ? "smile" : "neutral");
      star.userData.armR.rotation.set(0, 0, lt > 2.6 ? -2.4 - Math.sin(t * 5) * .3 : 0); star.userData.armL.rotation.set(0, 0, 0);
      const k = easeInOut(lt / 6); cam.position.set(lerp(.5, .35, k), lerp(1.5, 1.45, k), lerp(-1.4, 1.1, k)); cam.lookAt(0, 1.3, star.position.z); return gala; }],
    // la pelea de la riñonera
    [39, 44, t => { const lt = t - 39; ofiLight(1); ofiReset(); oEv.visible = false; oWay.visible = false; oAud.visible = false; oAlf.visible = true; pack.visible = strap.visible = true;
      oAlf.position.set(0, 0, 1.2); oAlf.rotation.y = Math.PI * .1 + Math.sin(lt * 1.6) * .3; oAlf.userData.face("neutral"); oAlf.userData.armR.rotation.set(-2.7, 0, 0); oAlf.userData.armL.rotation.set(-.6, 0, .3);
      const c = new THREE.Vector3(0, -.66, 0); oAlf.userData.armR.localToWorld(c);
      const a = t * 9, r = .85; pack.position.set(c.x + Math.cos(a) * r, c.y + .05, c.z + Math.sin(a) * r); pack.rotation.y = -a;
      strap.position.set((c.x + pack.position.x) / 2, c.y + .03, (c.z + pack.position.z) / 2); strap.lookAt(pack.position); strap.scale.z = r;
      [[-1.2, .3, .9], [1.3, .1, 2.2], [.1, -.6, 3.5]].forEach(([x, z, hit], i) => { const g = guards[i]; g.visible = true; const f = easeOut(prog(lt, hit, .5));
        const apr = clamp(lt / hit); g.position.set(lerp(x * 2, x, apr), 0, lerp(z - 1.5, z, apr)); look(g, 0, 1.2); g.rotation.x = 0;
        if (f > 0) { g.rotation.order = "YXZ"; g.rotation.x = -f * 1.45; } g.userData.armR.rotation.x = -.8 - f; g.userData.armL.rotation.x = -.8 - f; g.userData.face(f > 0 ? "closed" : "neutral"); });
      const k = easeInOut(lt / 5); const ca = lerp(.6, -.2, k); cam.position.set(Math.sin(ca) * 3.6, lerp(1.0, 1.3, k), 1.2 + Math.cos(ca) * 3.6); cam.lookAt(0, 1.1, .6); return ofi; }],
    // algo la busca en todos los universos
    [44, 49, t => { const lt = t - 44; const f = lt > 3.2 ? ((Math.floor(lt * 14) % 3) ? 1 : 0) : 1; multiLight(f);
      copies.forEach((p, i) => { p.rotation.y = lt > 2 ? lerp(0, Math.PI, easeInOut(prog(lt, 2 + i * .12, .5))) : 0; p.userData.face("neutral"); });
      copyLights.forEach((m, i) => m.material.uniforms.uEmis.value.set(f ? RAINBOW[(i + Math.floor(t * 3)) % 6] : 0));
      shardsV.forEach((s, i) => { const a = s.a + t * s.s; s.m.position.set(Math.cos(a) * s.r, Math.sin(a) * s.r, Math.sin(a * 2) * .5); s.m.rotation.z = a; });
      const k = easeInOut(lt / 5); vortex.position.z = lerp(-26, -20, k); vortex.scale.setScalar(lerp(.8, 1.4, k));
      cam.position.set(0, lerp(1.8, 1.6, k), lerp(3.5, .4, k)); cam.lookAt(0, 1.4, -20); return multi; }],
    [49, 51, t => multi],
    // recompensa: la lavandería de noche, cada lavadora en otro color
    [51, 56, t => { const lt = t - 51; lavBase(t); lavLight(1); doorGlow(1 + Math.floor(t * 2)); spin(t, 1.6); lWay.visible = false; lEv.userData.head.rotation.set(0, 0, 0); lEv.userData.face("neutral"); still(lEv);
      const k = easeInOut(lt / 5); cam.position.set(lerp(-1.5, -1.8, k), lerp(1.7, 2.1, k), lerp(-.5, 3.5, k)); cam.lookAt(1.6, 1.0, -3); return lav; }],
    // cierre: los zapatos al revés → loop
    [56, 57.4, t => { const lt = t - 56; ofiLight(1); ofiReset(); feet.visible = true; oEv.visible = false; shoeL.position.set(.11, 0, 0); shoeR.position.set(-.11, 0, 0);
      cam.position.set(.4 - .45, .72 - lt * .02, 2.4 - lt * .1); cam.lookAt(-.45, .25, .5); return ofi; }],
    [57.4, 58.1, t => hookShot(t, 0)],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 11.2, t1: 13, lines: ["PAPELES DE", "DIVORCIO"] },
      { t0: 16.2, t1: 18, lines: ["ESE NO ES", "SU MARIDO"] },
      { t0: 19.4, t1: 23, lines: ["“VENGO DE", "OTRO UNIVERSO”"], accent: true, size: 112 },
      { t0: 25.4, t1: 28, lines: ["HAZ ALGO", "ABSURDO"] },
      { t0: 35, t1: 39, lines: ["OTRA VIDA"] },
      { t0: 41.6, t1: 44, lines: ["CON UNA", "RIÑONERA"], accent: true, size: 130 },
      { t0: 47.2, t1: 49, lines: ["YA LA", "ENCONTRÓ"], accent: true, size: 130 },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "NO ES NI LA MITAD."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 56, lines: ["TODO EN TODAS PARTES", "AL MISMO TIEMPO"], accent: true, size: 100, sello: "(2022) · 7 ÓSCAR · VELA EN HBO MAX", selloT: 53.2 },
      { t0: 56, t1: 58.1, lines: ["¿QUÉ HARÍAS", "TÚ PARA SALTAR?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Evelyn tiene una lavandería que se cae a pedazos, una hija con la que no puede hablar… y hoy, una auditoría de impuestos."],
      [8.2, 13, "Su marido, el hombre más bueno del mundo, lleva todo el día escondiendo unos papeles. De divorcio."],
      [13.2, 18, "En el ascensor, camino a la auditoría, él se queda quieto. Y cuando la mira… ya no es él."],
      [18.2, 23, "“No soy tu marido. Vengo de otro universo. Y necesito tu ayuda”."],
      [23.2, 28, "Para saltar a otro universo, le explica, hay que hacer algo absurdo. Lo más absurdo posible."],
      [28.2, 33, "Frente a la auditora, con todos mirando… se pone los zapatos al revés."],
      [33.2, 39, "Y de golpe, está en otra vida. Una donde es una estrella de cine."],
      [39.2, 44, "Mientras, en la oficina, su marido pelea contra los guardias… con una riñonera."],
      [44.2, 49, "Porque algo la está buscando en todos los universos. Y ya la encontró."],
      [49.2, 51, "Y eso… no es ni la mitad."],
      [51.4, 56, "La película es Todo en todas partes al mismo tiempo. Ganó siete Óscar. Está en HBO Max."],
      [56.1, 58, "¿Qué cosa absurda harías tú para saltar?"],
    ],
    sfx: [[0, "washer"], [3, "whoosh"], [3, "washer"], ...[3.6, 4.4, 5.3, 6.1, 6.9].map(x => [x, "type"]), [8, "whoosh"], [8, "washer"], [9.5, "heart"], [10.2, "heart"], [11.2, "pop"],
      [13, "whoosh"], [13, "hum"], [14.6, "drone"], [14.7, "beep"], [15.2, "hiss"], [15.8, "impact"], [16.2, "pop"], [18, "whoosh"], [19.4, "impact"], [21.2, "beep"], [23, "whoosh"], [23.5, "riser"], [25.4, "pop"],
      [28, "whoosh"], [28, "drone"], ...[28.4, 29.1, 29.8].map(x => [x, "type"]), [30.8, "whoosh"], [31.3, "tick"], [32.4, "pop"], [32.7, "riser"],
      [33, "jump"], [33, "impact"], ...[33.6, 34.3, 34.9, 35.8, 36.4, 37.2, 37.9, 38.5].map(x => [x, "camera"]), [35, "pop"],
      [39, "jump"], [39, "party"], ...[39.9, 41.4, 42.6].map(x => [x, "impact"]), [41.6, "pop"], [44, "whoosh"], [44, "drone"], [44.5, "riser"], [45.5, "heart"], [46.3, "heart"], [47.2, "impact"], [47.3, "axe"],
      [51, "jump"], [51, "washer"], [51.6, "impact"], [53.2, "pop"], [56, "whoosh"], [56.3, "tick"], [56.9, "tick"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      if (!(t >= 13 && t < 18) && !(t >= 0 && t < 8) && !(t >= 57.4)) { cam.fov = 50; cam.updateProjectionMatrix(); }
      const scene = s[2](t);
      let dark = (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 51 && t < 51.3 ? 1 - (t - 51) / .3 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 33) * 4) * .9 + Math.max(0, 1 - Math.abs(t - 39) * 5) * .6 + Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .35
        + Math.max(0, 1 - Math.abs(t - 19.4) * 6) * .2 + Math.max(0, 1 - Math.abs(t - 41.6) * 6) * .2;
      return { scene, camera: cam, dark, flash };
    },
  };
}
