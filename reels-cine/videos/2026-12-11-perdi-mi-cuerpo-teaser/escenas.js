// Teaser "Casi nadie vio esta película" — Perdí mi cuerpo (J'ai perdu mon corps, 2019) · ~58 s · look N64
// Tono: misterio y melancolía (no terror). La mano es la protagonista; a Gabrielle nunca se la ve.
import { mat, setWorld, TX, tex, box, cone, persona, nieve, sepia, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["CASI NADIE VIO", "ESTA PELÍCULA"], "Casi nadie vio esta película. Y empieza con una mano… dentro de un refrigerador."],
  H2: [["LA PROTAGONISTA", "ES UNA MANO"], "La protagonista de esta película es una mano. Cortada. Y está buscando a su dueño."],
  H3: [["¿CÓMO PERDIÓ", "SU MANO?"], "Un chico perdió su mano. Y la mano… todavía lo está buscando."],
  H4: [["NO ES PARA NIÑOS", "Y TE VA A DOLER"], "Es animada, pero no es para niños. Y te va a romper el corazón despacito."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.01, 400);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const hid = new THREE.MeshBasicMaterial({ visible: false });

  // ---------- texturas ----------
  const tileT = tex(32, g => { g.fillStyle = "#d4e0dc"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#a8b8b4"; for (let i = 0; i < 32; i += 8) { g.fillRect(i, 0, 1, 32); g.fillRect(0, i, 32, 1); } });
  const floorT = tex(32, g => { g.fillStyle = "#8e9a98"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#7a8684"; for (let i = 0; i < 32; i += 16) { g.fillRect(i, 0, 1, 32); g.fillRect(0, i, 32, 1); } g.fillStyle = "#a2aeac"; g.fillRect(5, 9, 3, 2); g.fillRect(22, 25, 4, 2); });
  const zincT = tex(32, g => { g.fillStyle = "#7c8794"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#66717e"; for (let x = 0; x < 32; x += 6) g.fillRect(x, 0, 2, 32); g.fillStyle = "#909aa6"; for (let x = 3; x < 32; x += 6) g.fillRect(x, 0, 1, 32); });
  const stoneT = tex(32, g => { g.fillStyle = "#c8bca4"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#b0a48c"; for (let y = 0; y < 32; y += 8) g.fillRect(0, y, 32, 1); for (let y = 0; y < 32; y += 8) for (let x = (y / 8) % 2 * 8; x < 32; x += 16) g.fillRect(x, y, 1, 8); });
  const winT = tex(64, g => { g.fillStyle = "#3a4050"; g.fillRect(0, 0, 64, 64); for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const lit = (r * 5 + c) % 7 === 2 || (r * 3 + c) % 11 === 5;
    g.fillStyle = lit ? "#ffd27a" : "#1a2030"; g.fillRect(c * 12 + 3, r * 12 + 3, 6, 8); g.fillStyle = "#5a6070"; g.fillRect(c * 12 + 2, r * 12 + 11, 8, 1); } });
  const cobT = tex(32, g => { g.fillStyle = "#4a4e58"; g.fillRect(0, 0, 32, 32); for (let y = 0; y < 32; y += 6) for (let x = (y / 6) % 2 * 3; x < 32; x += 6) { g.fillStyle = ["#5a5f6a", "#646a76", "#525660"][(x + y) % 3]; g.fillRect(x, y, 5, 5); } });
  const sleeperT = TX.wood;
  const ochreT = tex(32, g => { g.fillStyle = "#e0b47a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#cc9e64"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32) | 0, R(i + 40, 32) | 0, 3, 2); });
  const bagM = mat(0xc8dcec, { emis: 0x1a2632 });

  // ---------- la mano (unidades de mano, luego escala) ----------
  const skin = mat(0xc8b4a6), skinD = mat(0xb89c8c), cut = mat(0x8a5a5a);
  function mano() {
    const h = new THREE.Group(), body = new THREE.Group(); h.add(body);
    box(body, .5, .14, .5, skin, 0, .42, 0);
    box(body, .34, .13, .22, skin, 0, .4, -.34); box(body, .3, .11, .03, cut, 0, .4, -.46);
    const fingers = [];
    [-.18, -.06, .06, .18].forEach((x, i) => {
      const f = new THREE.Group(); f.position.set(x, .42, .24); body.add(f);
      const L = [.3, .34, .32, .26][i];
      box(f, .1, .1, L, skin, 0, 0, L / 2);
      const j = new THREE.Group(); j.position.z = L; f.add(j);
      box(j, .09, .09, .24, skin, 0, 0, .12); box(j, .06, .02, .07, skinD, 0, .05, .2);
      fingers.push([f, j]);
    });
    const th = new THREE.Group(); th.position.set(-.26, .4, .02); th.rotation.y = -.8; body.add(th);
    box(th, .11, .1, .26, skin, 0, 0, .13); const tj = new THREE.Group(); tj.position.z = .26; th.add(tj); box(tj, .1, .09, .18, skin, 0, 0, .09);
    fingers.push([th, tj]);
    h.userData = { body, fingers,
      walk(t, sp = 8, amp = 1) { fingers.forEach(([f, j], i) => { const p = t * sp + i * 1.7; f.rotation.x = .95 + .32 * amp * Math.sin(p); j.rotation.x = .55 + .25 * amp * Math.sin(p + 1.2); });
        body.position.y = .03 * amp * Math.abs(Math.sin(t * sp)); },
      pose(a = .95, b = .55) { fingers.forEach(([f, j]) => { f.rotation.x = a; j.rotation.x = b; }); body.position.y = 0; },
      twitch(t, k) { fingers.forEach(([f, j], i) => { f.rotation.x = .25 + k * .35 * Math.max(0, Math.sin(t * 6 + i * 2)); j.rotation.x = .2 + k * .3 * Math.max(0, Math.sin(t * 6 + i * 2 + .7)); }); } };
    return h;
  }
  const HS = .2;

  // ================= LABORATORIO =================
  const lab = new THREE.Scene(); lab.background = new THREE.Color(0x0c1418);
  const lroom = new THREE.Mesh(roomGeo(5, 3, 6), mat(0xffffff, { map: tileT, repeat: 5 })); lroom.position.set(0, 1.5, 0); lab.add(lroom);
  const lfl = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), mat(0xffffff, { map: floorT, repeat: 6 })); lfl.rotation.x = -Math.PI / 2; lfl.position.y = .005; lab.add(lfl);
  // refrigerador contra la pared del fondo (z = -2.6)
  const frM = mat(0xe8ecea);
  const fridge = new THREE.Group(); lab.add(fridge); fridge.position.set(0, 0, -2.6);
  box(fridge, .9, 1.9, .05, frM, 0, .95, -.32); box(fridge, .05, 1.9, .7, frM, -.43, .95, 0); box(fridge, .05, 1.9, .7, frM, .43, .95, 0);
  box(fridge, .9, .05, .7, frM, 0, 1.88, 0); box(fridge, .9, .12, .7, frM, 0, .06, 0);
  const inT = mat(0xf4fbff, { emis: 0x506068 });
  box(fridge, .8, 1.7, .02, inT, 0, .95, -.29);
  const shelves = [.55, 1.0, 1.45]; shelves.forEach(y => box(fridge, .8, .02, .6, mat(0xd8e8f0, { emis: 0x303a40 }), 0, y, 0));
  const fLight = box(fridge, .2, .03, .05, glow(0xfff8e0), 0, 1.83, -.25);
  // bolsas en las repisas
  const bags = [];
  for (const [x, y, z] of [[-.22, .56, -.05], [.22, 1.01, .02], [-.2, 1.46, -.02], [.24, .56, .05]]) { const b = box(fridge, .24, .1, .2, bagM, x, y + .05, z); bags.push(b); }
  const etiq = tex(32, g => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 32, 16); g.fillStyle = "#333"; g.fillRect(3, 4, 20, 2); g.fillRect(3, 9, 14, 2); }, 16);
  box(fridge, .1, .05, .005, mat(0xffffff, { map: etiq }), .22, 1.06, .125);
  const handLab = mano(); fridge.add(handLab); handLab.scale.setScalar(HS); handLab.position.set(.02, 1.01, .02); handLab.rotation.y = .3;
  const doorPiv = new THREE.Group(); fridge.add(doorPiv); doorPiv.position.set(.45, 0, .35);
  box(doorPiv, .9, 1.88, .07, frM, -.45, .95, .035); box(doorPiv, .04, .5, .05, mat(0x8a9294), -.82, 1.2, .1);
  box(doorPiv, .14, .1, .01, mat(0xffffff, { map: etiq }), -.45, 1.55, .075);
  // mesas de disección y lámparas
  box(lab, 1.8, .08, .8, mat(0xc0c8ca), -1.4, .9, .4); box(lab, .1, .9, .1, mat(0x7a8284), -2.1, .45, .1); box(lab, .1, .9, .1, mat(0x7a8284), -.7, .45, .7);
  box(lab, 1.6, .08, .7, mat(0xc0c8ca), 1.5, .9, -.6); box(lab, .1, .9, .1, mat(0x7a8284), 2.1, .45, -.8); box(lab, .1, .9, .1, mat(0x7a8284), .9, .45, -.3);
  for (let i = 0; i < 4; i++) box(lab, .1 + R(i, .06), .18 + R(i + 3, .1), .1, mat(0xbfd8e0, { emis: 0x102028 }), 1.1 + i * .22, 1.03, -.6);
  const winLab = box(lab, 1.2, .9, .02, mat(0x000000, { emis: 0x2a3c66 }), -2.48, 1.9, -.4, Math.PI / 2);
  const handFloor = mano(); lab.add(handFloor); handFloor.scale.setScalar(HS);
  const labLight = (open = 0) => setWorld({ amb: 0x98acbe, sunDir: [.6, -.5, -.3], sunCol: 0x6a7ca0, ptPos: [0, .95, -2.2], ptCol: open > 0 ? 0xfff2d8 : 0x506878, ptFall: open > 0 ? .9 : 2, fogNear: 2, fogFar: 9, fogCol: 0x0c1418 });
  const fridgeIn = () => setWorld({ amb: 0xb8ccd8, sunDir: [0, -1, .2], sunCol: 0xd8ecf8, ptPos: [0, 1.6, -2.4], ptCol: 0xfff4e0, ptFall: 2, fogNear: .6, fogFar: 4, fogCol: 0xd8e8f0 });

  // ================= TECHOS DE PARÍS =================
  const roofs = new THREE.Scene(); roofs.background = new THREE.Color(0x1a2238);
  const zinc = mat(0xffffff, { map: zincT, repeat: 3 }), stone = mat(0xffffff, { map: stoneT, repeat: 3 });
  // edificio principal: cornisa larga sobre la que camina la mano (eje z)
  box(roofs, 3, 8, 30, stone, 0, -4, -8);
  box(roofs, .5, .12, 30, mat(0xd8ccb4, { map: stoneT, repeat: 4 }), -1.3, .06, -8);
  const mans = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 30), zinc); mans.position.set(.3, .8, -8); mans.rotation.z = .25; roofs.add(mans);
  const chimneys = [];
  for (let i = 0; i < 7; i++) { const z = -i * 4 + 2; const c = box(roofs, .7, 1.2, .5, mat(0xc89a7a, { map: stoneT }), .6, 2.0, z);
    for (let k = 0; k < 3; k++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .3, 6), mat(0xb06a48)); pot.position.set(.4 + k * .2, 2.75, z); roofs.add(pot); } chimneys.push(c); }
  for (let i = 0; i < 26; i++) { const side = i % 2 ? -1 : 1, x = side * (10 + R(i, 18)), z = -R(i + 7, 70) + 10, h = 6 + R(i + 3, 8);
    box(roofs, 5 + R(i, 4), h, 5 + R(i + 1, 4), mat(0xffffff, { map: winT, emis: 0x8a8a8a, repeat: 1 }), x, h / 2 - 9, z);
    const r = new THREE.Mesh(new THREE.BoxGeometry(5, 1.6, 5), mat(0x5a6476, { map: zincT, repeat: 2 })); r.position.set(x, h - 8.4, z); r.rotation.z = .2; roofs.add(r); }
  // torre lejana (silueta de hierro)
  const tower = new THREE.Group(); roofs.add(tower); tower.position.set(-26, -9, -70);
  const tm = mat(0x3a3020, { emis: 0x5a4020 });
  for (const [r, h, y] of [[5, 10, 0], [2.6, 12, 10], [1, 16, 22]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .45, r, h, 4, 1, true), tm); c.position.y = y + h / 2; tower.add(c); }
  box(tower, 6, .6, 6, tm, 0, 10, 0); box(tower, 3.2, .5, 3.2, tm, 0, 22, 0); box(tower, .3, 4, .3, tm, 0, 40, 0);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 16), glow(0xf2ecd8)); moon.position.set(14, 26, -90); roofs.add(moon);
  const handRoof = mano(); roofs.add(handRoof); handRoof.scale.setScalar(HS);
  // palomas
  function paloma() { const p = new THREE.Group(), gm = mat(0x8a90a0), dk = mat(0x5a6070);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 7, 5), gm); b.scale.set(.8, .8, 1.4); b.position.y = .1; p.add(b);
    const hd = new THREE.Group(); hd.position.set(0, .2, .1); p.add(hd); const hh = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), dk); hd.add(hh);
    box(hd, .02, .02, .05, mat(0xd8a060), 0, -.005, .05); box(hd, .012, .012, .005, glow(0xff8030), .03, .01, .03); box(hd, .012, .012, .005, glow(0xff8030), -.03, .01, .03);
    box(p, .06, .02, .12, dk, 0, .1, -.16); const wl = box(p, .02, .08, .16, dk, -.08, .12, -.02), wr = box(p, .02, .08, .16, dk, .08, .12, -.02);
    box(p, .015, .08, .015, mat(0xc06048), -.03, .03, 0); box(p, .015, .08, .015, mat(0xc06048), .03, .03, 0);
    p.userData = { hd, wl, wr }; return p; }
  const pigeons = []; for (let i = 0; i < 5; i++) { const p = paloma(); roofs.add(p); pigeons.push(p); }
  const roofNight = () => setWorld({ amb: 0x8a98b8, sunDir: [-.6, -.5, -.6], sunCol: 0x8a9ac8, ptPos: [-1.3, 1, 0], ptCol: 0x000000, fogNear: 8, fogFar: 85, fogCol: 0x1a2238 });
  const roofDawn = () => setWorld({ amb: 0x9a90a8, sunDir: [.5, -.25, .6], sunCol: 0xffc8a0, ptPos: [0, 3, 0], ptCol: 0x000000, fogNear: 10, fogFar: 95, fogCol: 0xc8a8b0 });

  // ================= METRO =================
  const metro = new THREE.Scene(); metro.background = new THREE.Color(0x141210);
  const tun = new THREE.Mesh(roomGeo(4, 3.2, 60), mat(0x8a8478, { map: TX.stone, repeat: 10 })); tun.position.set(0, 1.4, -25); metro.add(tun);
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(4, 60), mat(0x6a6660, { map: TX.rock, repeat: 30 })); ballast.rotation.x = -Math.PI / 2; ballast.position.set(0, .002, -25); metro.add(ballast);
  for (let i = 0; i < 80; i++) box(metro, 1.9, .06, .2, mat(0xffffff, { map: sleeperT }), 0, .03, 4 - i * .7);
  const railM = mat(0xc8ccd0);
  box(metro, .07, .1, 60, railM, -.72, .1, -25); box(metro, .07, .1, 60, railM, .72, .1, -25);
  for (let i = 0; i < 12; i++) box(metro, .12, .12, .12, glow(0xffc060), (i % 2 ? 1.95 : -1.95), 2.3, -i * 5);
  const rats = [];
  for (let i = 0; i < 7; i++) { const r = new THREE.Group(); metro.add(r); const side = i % 2 ? 1 : -1; r.position.set(side * (1.1 + R(i, .5)), 0, -1.2 - i * 1.1); r.rotation.y = side > 0 ? -1.9 : 1.9;
    const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 5), mat(0x3a3430)); b.scale.set(.8, .7, 1.5); b.position.y = .09; r.add(b);
    box(r, .07, .07, .1, mat(0x3a3430), 0, .1, .2); box(r, .025, .025, .01, glow(0xff3020), -.03, .13, .25); box(r, .025, .025, .01, glow(0xff3020), .03, .13, .25);
    const tl = box(r, .015, .015, .3, mat(0x9a7a70), 0, .05, -.3); rats.push(r); }
  const trainL = [box(metro, .3, .3, .05, glow(0xfff8d8), -.6, .9, -50), box(metro, .3, .3, .05, glow(0xfff8d8), .6, .9, -50)];
  const trainFace = box(metro, 3, 2.6, .1, mat(0x2a2e3a), 0, 1.3, -50.1);
  const handMetro = mano(); metro.add(handMetro); handMetro.scale.setScalar(HS);
  const metroLight = tz => setWorld({ amb: 0xa8a49a, sunDir: [.3, -1, -.2], sunCol: 0x8a7a60, ptPos: [0, 1, tz], ptCol: 0xfff0c8, ptFall: .02, fogNear: 3, fogFar: 22, fogCol: 0x141210 });

  // ================= RECUERDO: INFANCIA =================
  const kid = new THREE.Scene(); kid.background = new THREE.Color(0xf0d8a8);
  const kgr = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xe8c890, { map: ochreT, repeat: 8 })); kgr.rotation.x = -Math.PI / 2; kid.add(kgr);
  box(kid, 10, 4, .4, mat(0xffffff, { map: ochreT, repeat: 3 }), 0, 2, -3); box(kid, .4, 4, 10, mat(0xffffff, { map: ochreT, repeat: 3 }), -4, 2, 1);
  const arch = box(kid, 1.4, 2.4, .1, mat(0x5a3a28), 1.6, 1.2, -2.78);
  box(kid, 1.8, .2, .5, mat(0xd8a868), 1.6, 2.5, -2.7);
  for (let i = 0; i < 5; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.18, .13, .3, 7), mat(0xc0603a)); pot.position.set(-3.4 + i * .5, .15, -2.4); kid.add(pot);
    for (let k = 0; k < 4; k++) { const lf = box(kid, .06, .5, .02, mat(0x5a8a3a), -3.4 + i * .5, .5, -2.4); lf.rotation.set(.3, k * .8, .4); } }
  const boy = persona("naoufel_nino"); kid.add(boy); boy.position.set(0, 0, 0);
  const rec = new THREE.Group(); boy.userData.armR.add(rec); rec.position.set(0, -.42, .1);
  box(rec, .22, .14, .07, mat(0x2a2a2a), 0, 0, 0); box(rec, .07, .07, .01, mat(0x9a9a9a), -.05, .01, .04); box(rec, .07, .07, .01, mat(0x9a9a9a), .05, .01, .04);
  box(rec, .14, .02, .02, mat(0xd04030), 0, .07, 0);
  const sunMote = []; for (let i = 0; i < 4; i++) { const m = box(kid, .04, .04, .04, glow(0xfff0c0), 0, 0, 0); sunMote.push(m); }
  sepia(kid, .55);
  const kidLight = () => setWorld({ amb: 0xc8a888, sunDir: [-.5, -.8, -.4], sunCol: 0xfff0d0, ptPos: [0, 2, 1], ptCol: 0x000000, fogNear: 6, fogFar: 22, fogCol: 0xf0d8a8 });

  // ================= CALLE CON LLUVIA (citófono) =================
  const street = new THREE.Scene(); street.background = new THREE.Color(0x1a2030);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(0xffffff, { map: cobT, repeat: 30 })); sg.rotation.x = -Math.PI / 2; street.add(sg);
  box(street, 30, .15, 3, mat(0x7a7e88), 0, .075, -1.5);
  const fac = box(street, 30, 16, .5, mat(0xffffff, { map: winT, emis: 0x6a6a6a, repeat: 6 }), 0, 8, -3.2);
  const door = box(street, 1.3, 2.4, .1, mat(0x3a2a20, { map: TX.wood }), 0, 1.35, -2.95);
  box(street, 1.6, .2, .3, mat(0xb8ac94), 0, 2.65, -2.95);
  const ic = new THREE.Group(); street.add(ic); ic.position.set(1.05, 1.35, -2.9);
  box(ic, .22, .4, .05, mat(0x9aa0a8), 0, 0, 0);
  for (let i = 0; i < 8; i++) box(ic, .03, .025, .02, mat(0x30343a), -.06 + (i % 3) * .06, .14 - Math.floor(i / 3) * .03, .03);
  const icBtns = []; for (let i = 0; i < 6; i++) icBtns.push(box(ic, .14, .03, .02, mat(0xe8e2d0), .0, -.02 - i * .045, .03));
  const icLed = box(ic, .04, .04, .02, glow(0x000000), .08, .15, .03);
  const lamp = box(street, .12, .12, .12, glow(0xffd890), -2.6, 3.2, -1.5); box(street, .06, 3.2, .06, mat(0x22262e), -2.6, 1.6, -1.3);
  const upWin = box(street, .7, .9, .05, glow(0x000000), 1.2, 4.4, -2.92);
  const nao = persona("naoufel"); street.add(nao);
  const pizza = new THREE.Group(); nao.add(pizza); box(pizza, .42, .06, .42, mat(0xe8d8b0), 0, 0, 0); box(pizza, .2, .005, .2, mat(0xc04030), 0, .032, 0); pizza.position.set(0, 1.05, .32);
  const rain = nieve(street, 900, [10, 9, 10], 1.6); const rainPts = street.children[street.children.length - 1]; rainPts.material.color.set(0x9ab0d0); rainPts.material.opacity = .6;
  const puddles = []; for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.5 + R(i, .4), 10), mat(0x000000, { emis: 0x2a3448 })); p.rotation.x = -Math.PI / 2; p.position.set(-3 + i * 1.6, .005, .8 + R(i + 2, 2)); street.add(p); puddles.push(p); }
  const streetLight = (pt = [0, 2.6, -.6]) => setWorld({ amb: 0x9aa4c0, sunDir: [.3, -.7, -.6], sunCol: 0x6a7898, ptPos: pt, ptCol: 0xffd8a8, ptFall: .05, fogNear: 5, fogFar: 30, fogCol: 0x1a2030 });

  // ================= VEREDA AL AMANECER =================
  const dawn = new THREE.Scene(); dawn.background = new THREE.Color(0xc0a4b0);
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0xffffff, { map: cobT, repeat: 60 })); dg.rotation.x = -Math.PI / 2; dawn.add(dg);
  box(dawn, .3, .15, 40, mat(0xa8a49c), .9, .075, -10);
  for (let i = 0; i < 8; i++) { const h = 8 + R(i, 6); box(dawn, 4, h, 4, mat(0xffffff, { map: stoneT, repeat: 2 }), -3.5, h / 2, -i * 4.5 + 2); }
  for (let i = 0; i < 5; i++) { box(dawn, .08, 2.4, .08, mat(0x2a2e36), 1.3, 1.2, -i * 6); box(dawn, .2, .2, .2, glow(0xffd8a0), 1.3, 2.5, -i * 6); }
  const handDawn = mano(); dawn.add(handDawn); handDawn.scale.setScalar(HS);
  const fly = new THREE.Group(); dawn.add(fly); box(fly, .012, .01, .02, mat(0x101010), 0, 0, 0);
  const fw1 = box(fly, .02, .002, .012, mat(0xc8d0d8, { emis: 0x404850 }), -.013, .006, 0), fw2 = box(fly, .02, .002, .012, mat(0xc8d0d8, { emis: 0x404850 }), .013, .006, 0);
  const dawnLight = () => setWorld({ amb: 0x9a8ea4, sunDir: [.4, -.3, .7], sunCol: 0xffc0a0, ptPos: [0, 1, 0], ptCol: 0x000000, fogNear: 2, fogFar: 30, fogCol: 0xc0a4b0 });

  // ================= TOMAS =================
  const fridgeShot = (t, lt, d) => { labLight(0); doorPiv.rotation.y = 0; handFloor.visible = false; const k = easeInOut(lt / d);
    cam.position.set(lerp(.5, .3, k), lerp(1.35, 1.25, k), lerp(1.6, .5, k)); cam.lookAt(0, 1.0, -2.6); };
  const SH = [
    [0, 3, t => { fridgeShot(t, t, 3); return lab; }],
    [3, 5.8, t => { const lt = t - 3; fridgeIn(); doorPiv.rotation.y = 0; handLab.visible = true;
      handLab.userData.twitch(t, easeOut(prog(lt, .6, 1.4)));
      cam.position.set(lerp(-.16, -.1, lt / 2.8), lerp(1.24, 1.2, lt / 2.8), lerp(.4, .32, lt / 2.8) - 2.6); cam.lookAt(.02, 1.04, -2.6); return lab; }],
    [5.8, 8, t => { const lt = t - 5.8; const open = easeOut(prog(lt, 0, 1.0)); labLight(open); doorPiv.rotation.y = -1.6 * open; handLab.visible = false;
      handFloor.visible = true; const fall = prog(lt, .5, .45); const y = lt < .5 ? 1.01 : lerp(1.01, 0, fall * fall);
      handFloor.position.set(.05, y, -2.55 + lerp(0, .25, fall) + Math.max(0, lt - 1.1) * .3); handFloor.rotation.set(0, 0, lt < .95 ? fall * 2.2 : 0);
      if (lt > 1.1) handFloor.userData.walk(lt, 9); else handFloor.userData.pose(.4, .3);
      cam.position.set(.22, .07, -1.55); cam.lookAt(.02, lerp(.7, .08, prog(lt, .4, .7)), -2.4); return lab; }],
    [8, 14, t => { const lt = t - 8; roofNight(); handRoof.visible = true; pigeons.forEach(p => p.visible = false);
      const z = 1 - lt * .32; handRoof.position.set(-1.3, .12, z); handRoof.rotation.set(0, Math.PI, 0); handRoof.userData.walk(lt, 8);
      const k = easeInOut(lt / 6); cam.position.set(lerp(-.85, -.8, k), lerp(.28, .36, k), z + lerp(.25, .45, k)); cam.lookAt(-1.45, lerp(.14, .24, k), z - .15); return roofs; }],
    [14, 20, t => { const lt = t - 14; const tz = lerp(-48, -14, easeOut(prog(lt, 2.5, 3.5))); metroLight(tz + 2);
      trainL.forEach(l => l.position.z = tz); trainFace.position.z = tz - .1;
      const hz = -1.8 + lt * .3; handMetro.position.set(0, .06, hz); handMetro.rotation.set(0, 0, 0); handMetro.userData.walk(lt, 12);
      rats.forEach((r, i) => { r.position.y = 0; r.children[4] && (r.children[4].rotation.y = Math.sin(t * 6 + i) * .4); r.visible = true; r.rotation.y += 0; });
      const k = easeInOut(lt / 6); cam.position.set(lerp(.18, .1, k), lerp(.34, .26, k), hz + lerp(.85, .7, k)); cam.lookAt(0, .06, hz - 1.2); return metro; }],
    [20, 25, t => { const lt = t - 20; roofDawn(); roofs.background.set(0x8a8aa8); handRoof.visible = true;
      const hz = -6; handRoof.position.set(-1.3, .12, hz); handRoof.rotation.set(0, Math.PI * .5, 0);
      const lift = easeOut(prog(lt, 2.4, .6)); if (lt < 2.4) handRoof.userData.walk(lt, 5, .4); else { handRoof.userData.body.rotation.x = -.5 * lift; handRoof.userData.pose(lerp(.95, .1, lift), lerp(.55, .05, lift)); }
      pigeons.forEach((p, i) => { p.visible = true; const a = i * 1.25 + .3, r = .45 + (i % 2) * .15 + (lt > 2.6 ? (lt - 2.6) * .9 : 0);
        p.position.set(-1.3 + Math.sin(a) * r * .5, .12 + (lt > 2.6 ? (lt - 2.6) * (.5 + i * .1) : 0), hz + Math.cos(a) * r); p.rotation.y = Math.atan2(-Math.sin(a), -Math.cos(a)) + (lt > 2.6 ? Math.PI : 0);
        p.userData.hd.position.y = .2 - (lt < 2.4 ? Math.max(0, Math.sin(t * 7 + i * 2)) * .07 : 0);
        const fl = lt > 2.6 ? Math.sin(t * 30 + i) * .8 : 0; p.userData.wl.rotation.z = fl; p.userData.wr.rotation.z = -fl; });
      const k = easeInOut(lt / 5); cam.position.set(lerp(-.4, -.55, k), lerp(.45, .6, k), hz + lerp(1.0, 1.25, k)); cam.lookAt(-1.3, .2, hz); return roofs; }],
    [25, 31, t => { const lt = t - 25; kidLight(); roofs.background.set(0x1a2238); const k = easeInOut(lt / 6);
      boy.userData.armR.rotation.x = -lerp(.6, 2.6, easeInOut(prog(lt, .3, 2.2))); boy.userData.armL.rotation.x = 0; boy.userData.head.rotation.x = -.35 * easeInOut(prog(lt, 1, 2));
      boy.userData.face(lt > 2.6 ? "smile" : "neutral"); boy.rotation.y = .35;
      sunMote.forEach((m, i) => m.position.set(-.6 + i * .4 + Math.sin(t + i) * .1, 1.4 + i * .2 + Math.sin(t * .8 + i) * .15, .5));
      cam.position.set(lerp(1.4, 1.0, k), lerp(.7, .65, k), lerp(2.6, 2.0, k)); cam.lookAt(0, lerp(.8, 1.0, k), 0); return kid; }],
    [31, 36, t => { const lt = t - 31; streetLight(); rain(t, 6, [0, 0, 0]); icLed.material.uniforms.uEmis.value.set(0x000000); upWin.material.uniforms.uEmis.value.set(0x000000);
      nao.position.set(lerp(-3.2, .45, easeOut(prog(lt, 0, 4))), .15, -1.4); nao.rotation.y = lt < 4 ? Math.PI / 2 : lerp(Math.PI / 2, Math.PI, prog(lt, 4, .6));
      nao.userData.armL.rotation.x = nao.userData.armR.rotation.x = -1.2; nao.userData.head.rotation.x = .15; const wk = Math.sin(lt * 6) * .04; nao.userData.head.rotation.z = lt < 4 ? wk : 0;
      const k = easeInOut(lt / 5); cam.position.set(lerp(-1.5, -.8, k), lerp(1.4, 1.5, k), lerp(3.2, 2.6, k)); cam.lookAt(lerp(-1, .5, k), 1.3, -2.4); return street; }],
    [36, 43, t => { const lt = t - 36; streetLight([1.2, 1.8, -2.2]); rain(t, 6, [0, 0, 0]);
      icLed.material.uniforms.uEmis.value.set(Math.floor(t * 2) % 2 ? 0x30ff70 : 0x10a030);
      upWin.material.uniforms.uEmis.value.set(lt > 2.5 ? 0xd89a50 : 0x000000);
      nao.position.set(.6, .15, -2.15); nao.rotation.y = Math.PI * .82; nao.userData.armL.rotation.x = -1.1; nao.userData.armR.rotation.x = -1.1;
      nao.userData.head.rotation.x = lt < 3.2 ? 0 : -.5 * easeInOut(prog(lt, 3.2, 1.5)); nao.userData.face(lt > 2 ? "smile" : "neutral");
      const k = easeInOut(lt / 7);
      cam.position.set(lerp(2.4, 2.2, k), lerp(1.6, 1.9, k), lerp(-.4, .9, k)); cam.lookAt(lerp(1.0, 1.1, k), lerp(1.4, 3.4, easeInOut(prog(lt, 3, 3.5))), -2.8); return street; }],
    [43, 50, t => { const lt = t - 43; dawnLight(); const hz = -lt * .1;
      handDawn.position.set(0, .006, hz); handDawn.rotation.set(0, Math.PI, 0);
      const stop = prog(lt, 2.2, .5); if (lt < 2.2) handDawn.userData.walk(lt, 7); else handDawn.userData.pose(.95, .55);
      handDawn.userData.body.rotation.x = -.35 * easeInOut(prog(lt, 3, 1.5));
      const fa = t * 2.2; fly.position.set(Math.sin(fa) * .12, .14 + Math.sin(fa * 1.7) * .04, hz - .1 + Math.cos(fa) * .12); fly.rotation.y = fa + Math.PI / 2;
      const fl = Math.sin(t * 60) * .7; fw1.rotation.z = fl; fw2.rotation.z = -fl;
      const k = easeInOut(lt / 7); cam.position.set(lerp(.35, .22, k), lerp(.09, .12, k), hz + lerp(-.55, -.4, k)); cam.lookAt(0, lerp(.05, .14, k), hz); return dawn; }],
    [50, 52, t => dawn],
    [52, 56, t => { const lt = t - 52; roofDawn(); roofs.background.set(0xc8a8b0); pigeons.forEach(p => p.visible = false); handRoof.visible = true;
      handRoof.position.set(.6, 2.62, -14); handRoof.rotation.set(0, -2.3, 0); handRoof.userData.body.rotation.x = -.25; handRoof.userData.pose(.95, .55);
      const k = easeInOut(lt / 4); cam.position.set(lerp(1.6, 4, k), lerp(3.0, 5.5, k), lerp(-12.4, -6, k)); cam.lookAt(lerp(.4, -4, k), lerp(2.8, 4, k), lerp(-14.5, -30, k)); return roofs; }],
    [56, 58.1, t => { handRoof.userData.body.rotation.x = 0; fridgeShot(t, (t - 56) * 3 / 2.1 * .15, 3); return lab; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 9, t1: 14, lines: ["BUSCA", "SU CUERPO"] },
      { t0: 25.6, t1: 31, lines: ["SU DUEÑO"] },
      { t0: 37, t1: 43, lines: ["UNA VOZ", "EN EL CITÓFONO"], accent: true, size: 118 },
      { t0: 46.4, t1: 50, lines: ["¿CÓMO", "LA PERDIÓ?"], accent: true, size: 130 },
      { t0: 50.2, t1: 52, lines: ["Y ESO…", "ES SOLO EL COMIENZO."], center: true, stagger: .6, size: 110 },
      { t0: 52.6, t1: 56, lines: ["PERDÍ", "MI CUERPO"], accent: true, size: 140, sello: "(2019) · VELA EN NETFLIX", selloT: 54 },
      { t0: 56, t1: 58.1, lines: ["¿SABÍAS QUE", "EXISTÍA?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "En un laboratorio de París, la mano despierta. Empuja la puerta… y se escapa."],
      [8.2, 14, "No tiene ojos. No tiene cuerpo. Pero tiene un solo objetivo: volver con su dueño."],
      [14.2, 20, "Para una mano, París es enorme. Abajo, en el metro… las ratas."],
      [20.2, 25, "Arriba, en los techos… las palomas. Y la mano no se rinde."],
      [25.2, 31, "Su dueño se llama Naoufel. De niño grababa los sonidos del mundo en una cassette."],
      [31.2, 36, "Ahora reparte pizzas en París. Y una noche de lluvia, llega tarde… otra vez."],
      [36.2, 43, "Por el citófono contesta una chica. No la ve. Pero hablan bajo la lluvia… y él no se quiere ir."],
      [43.2, 50, "La mano lo busca a él. Él la busca a ella. Y en algún momento… perdió su mano."],
      [50.2, 52, "Y eso… es solo el comienzo."],
      [52.4, 56, "La película es Perdí mi cuerpo. Francesa, nominada al Oscar. Está en Netflix."],
      [56.1, 58, "¿Sabías que existía?"],
    ],
    sfx: [[0, "hum"], [0, "drone"], [1.2, "heart"], [2.2, "heart"], [3, "whoosh"], [3.5, "hum"], [4.4, "tick"], [4.9, "tick"], [5.3, "tick"], [5.8, "door"], [6.4, "pop"], [6.9, "tick"], [7.2, "tick"], [7.5, "tick"],
      [8, "whoosh"], [8, "wind"], [9, "pop"], [11, "drone"], [14, "whoosh"], [14, "hum"], [15.5, "tick"], [16, "tick"], [16.6, "hiss"], [17.5, "riser"], [19.2, "impact"],
      [20, "whoosh"], [20, "wind"], [22.6, "whoosh"], [22.7, "pop"], [25, "whoosh"], [25, "sea"], [26, "tick"], [31, "whoosh"], [31, "wind"], [33, "drone"],
      [36, "whoosh"], [36.6, "beep"], [37, "pop"], [38, "beep"], [40, "heart"], [41, "heart"], [43, "whoosh"], [43, "wind"], [45, "drone"], [46.4, "impact"], [48, "heart"], [49, "heart"],
      [50, "axe"], [52, "whoosh"], [52.6, "impact"], [54, "pop"], [52, "wind"], [56, "whoosh"], [56.2, "hum"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 50 && t < 52) ? 1 : 0;
      dark = Math.max(dark, t >= 52 && t < 52.3 ? 1 - (t - 52) / .3 : 0, t >= 24.7 && t < 25 ? (t - 24.7) / .3 : 0, t >= 25 && t < 25.4 ? 1 - (t - 25) / .4 : 0,
        t >= 30.7 && t < 31 ? (t - 30.7) / .3 : 0, t >= 31 && t < 31.4 ? 1 - (t - 31) / .4 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 19.3) * 3) * .6 + Math.max(0, 1 - Math.abs(t - 52.6) * 6) * .3 + Math.max(0, 1 - Math.abs(t - 46.4) * 6) * .15;
      return { scene, camera: cam, dark, flash };
    },
  };
}
