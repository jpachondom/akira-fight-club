// Teaser "No era una llamada de auxilio" — Alien (1979) · ~58 s · look N64
import { mat, setWorld, TX, tex, box, cone, persona, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["NO ERA UNA LLAMADA", "DE AUXILIO"], "Una nave recibe una llamada de auxilio… y van a ayudar. Pero no era una llamada de auxilio."],
  H2: [["¿LO DEJAS", "ENTRAR?"], "Tu compañero vuelve con algo pegado a la cara. ¿Le abres la puerta?"],
  H3: [["SU SANGRE", "DERRITE EL METAL"], "Intentaron sacárselo con un bisturí… y su sangre atravesó el piso de la nave."],
  H4: [["LA CENA MÁS", "FAMOSA DEL CINE"], "Esta es la historia de la cena más famosa del cine. Y empieza con una señal."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 600);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const metalT = tex(32, g => { g.fillStyle = "#8a8c88"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#6c6e6a"; g.fillRect(0, 0, 32, 2); g.fillRect(0, 0, 2, 32); g.fillRect(0, 16, 32, 1);
    g.fillStyle = "#a2a49e"; for (const [x, y] of [[5, 5], [27, 5], [5, 27], [27, 27]]) g.fillRect(x, y, 2, 2); g.fillStyle = "#5a5c58"; g.fillRect(8, 20, 16, 2); });
  const grateT = tex(16, g => { g.fillStyle = "#2a2c2a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#5e605c"; for (let i = 0; i < 16; i += 4) { g.fillRect(i, 0, 2, 16); g.fillRect(0, i, 16, 1); } });
  const ribT = tex(32, g => { g.fillStyle = "#3a3832"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#24221e"; for (let y = 0; y < 32; y += 5) g.fillRect(0, y, 32, 2); g.fillStyle = "#4e4a42"; for (let y = 2; y < 32; y += 5) g.fillRect(0, y, 32, 1); });
  const metal = (c = 0xffffff, rep = 2) => mat(c, { map: metalT, repeat: rep });
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .3; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };

  // ---------- piezas ----------
  function buildShip() {
    const s = new THREE.Group(), dark = metal(0xb4b6b0, 3), mid = metal(0xe0e0d6, 2);
    box(s, 2.6, 1.5, 7, dark, 0, 0, 0); box(s, 1.8, .7, 2.4, mid, 0, 1.05, 1.6); box(s, 2.2, .9, 1.4, mid, 0, -.2, 4.1);
    box(s, 1.4, .25, .05, glow(0xffe0a0), 0, 1.15, 2.82);
    for (const x of [-.8, 0, .8]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, 1.2, 8), dark); e.rotation.x = Math.PI / 2; e.position.set(x, -.1, -4); s.add(e);
      const d = new THREE.Mesh(new THREE.CircleGeometry(.36, 8), glow(0xbfd8ff)); d.position.set(x, -.1, -4.61); d.rotation.y = Math.PI; s.add(d); }
    for (let i = 0; i < 40; i++) box(s, .2 + R(i, .6), .15 + R(i + 3, .4), .2 + R(i + 5, .8), i % 3 ? dark : mid, R(i + 9, 2.6) - 1.3, (i % 2 ? .8 : -.8) * (1 + R(i, .1)), R(i + 11, 6.4) - 3.2);
    for (let i = 0; i < 14; i++) box(s, .1, .07, .05, glow(i % 4 ? 0xffd890 : 0xa0c8ff), (i % 2 ? 1 : -1) * 1.31, R(i + 7, .8) - .4, R(i + 21, 6) - 3, Math.PI / 2);
    // refinería que remolca (torres hacia abajo, como catedral invertida)
    const ref = new THREE.Group(); s.add(ref); ref.position.set(0, -1.4, -9.5);
    box(ref, 7, 1.4, 9, dark, 0, 0, 0);
    for (let i = 0; i < 18; i++) { const h = 1.5 + R(i, 4.5); const t = box(ref, .4 + R(i + 1, .7), h, .4 + R(i + 2, .7), i % 2 ? dark : mid, R(i + 4, 6) - 3, -h / 2 - .6, R(i + 6, 8) - 4);
      if (i % 3 === 0) cone(ref, .3, 1.2, 4, dark, t.position.x, -h - 1.8, t.position.z).rotation.x = Math.PI; }
    for (let i = 0; i < 10; i++) box(ref, .4 + R(i, .5), 1 + R(i + 2, 2), .4, mid, R(i + 8, 6) - 3, 1.2, R(i + 12, 8) - 4);
    const beacon = box(s, .22, .14, .22, glow(0xff2010), 0, .8, -2.5);
    s.userData.beacon = beacon;
    return s;
  }
  function hugger() {
    const h = new THREE.Group(), fl = mat(0xcbb79c), dk = mat(0xa08a70);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), fl); b.scale.set(1, .75, .55); h.add(b);
    const legs = [];
    for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, k = i % 4; const L = new THREE.Group(); L.position.set(side * .08, .07 - k * .05, 0); L.rotation.z = side * (.4 + k * .35); h.add(L);
      box(L, .2, .028, .03, dk, side * .1, 0, 0); const tip = new THREE.Group(); tip.position.set(side * .2, 0, 0); L.add(tip); box(tip, .14, .024, .025, fl, side * .07, 0, 0); tip.rotation.z = side * -.9; legs.push(tip); }
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(.02, .035, .45, 6), dk); tail.position.set(0, -.25, -.03); tail.rotation.z = .3; h.add(tail);
    h.userData.legs = legs; return h;
  }
  const eggT = tex(16, g => { g.fillStyle = "#6e6a52"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#58553f"; for (let i = 0; i < 16; i += 3) g.fillRect(0, i, 16, 1); g.fillStyle = "#86806a"; g.fillRect(3, 4, 2, 6); g.fillRect(10, 2, 2, 9); });
  function egg() {
    const e = new THREE.Group();
    const pts = [[0, 0], [.18, .03], [.26, .2], [.28, .42], [.22, .62], [.12, .7]].map(([x, y]) => new THREE.Vector2(x, y));
    e.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 8), mat(0xffffff, { map: eggT, repeat: 2 })));
    const core = new THREE.Mesh(new THREE.CircleGeometry(.11, 8), glow(0x000000)); core.rotation.x = -Math.PI / 2; core.position.y = .69; e.add(core);
    const petals = [];
    for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; p.position.y = .69; e.add(p); const q = new THREE.Group(); q.position.z = .1; p.add(q);
      box(q, .16, .04, .14, mat(0xffffff, { map: eggT }), 0, 0, -.07); petals.push(q); }
    e.userData = { petals, core }; return e;
  }

  // ================= ESPACIO =================
  const space = new THREE.Scene(); space.background = new THREE.Color(0x020306);
  const starG = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 900; i++) { const a = R(i, 6.283), b = Math.acos(R(i + 333, 2) - 1), r = 300; sp.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)); }
  starG.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  space.add(new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false })));
  const planetT = tex(64, g => { g.fillStyle = "#6a5a48"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 90; i++) { g.fillStyle = ["#5a4a3a", "#7e6c58", "#8a7a66", "#4a3e32"][i % 4]; g.fillRect(R(i, 64), R(i + 50, 64), 4 + R(i + 9, 14), 2 + R(i + 3, 3)); } });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), mat(0xffffff, { map: planetT, repeat: 3 })); planet.position.set(-30, -105, -60); space.add(planet);
  const ship = buildShip(); space.add(ship); ship.rotation.y = -.75;
  const spaceLight = () => setWorld({ amb: 0x7a7e8a, sunDir: [-1, -.45, -.5], sunCol: 0xffffff, ptCol: 0x000000, fogNear: 300, fogFar: 600, fogCol: 0x020306 });
  const blink = t => ship.userData.beacon.material.uniforms.uEmis.value.set(Math.floor(t * 2.2) % 2 ? 0xff2010 : 0x200400);
  const shipShot = (t, lt, d) => { spaceLight(); blink(t); const k = easeInOut(lt / d); ship.position.set(0, 0, 0); planet.rotation.y = t * .01;
    cam.position.set(lerp(13, 11, k), lerp(1.8, 1.0, k), lerp(13, 10.5, k)); cam.lookAt(-1.5, -1.8, -3.5); };

  // ================= HIBERNACIÓN =================
  const sleep = new THREE.Scene(); sleep.background = new THREE.Color(0xdfe6ea);
  const sroom = new THREE.Mesh(roomGeo(10, 4, 10), mat(0xf0f2f0, { map: metalT, repeat: 6 })); sroom.position.y = 2; sleep.add(sroom);
  const sfl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xe8ecea, { map: metalT, repeat: 8 })); sfl.rotation.x = -Math.PI / 2; sfl.position.y = .01; sleep.add(sfl);
  box(sleep, 1.2, .4, 1.2, metal(0xd8dcda), 0, .2, 0); box(sleep, 2.6, .05, 2.6, glow(0xf4f8ff), 0, 3.97, 0);
  const lids = [], podPos = [];
  const sleepers = ["kane", "oficial", "capitan", "piloto", "mecanico", "tecnico", "cientifico"];
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7, pod = new THREE.Group(); pod.position.set(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9); pod.rotation.y = a; sleep.add(pod);
    box(pod, .85, .5, 2.1, metal(0xf4f6f4), 0, .25, 0); box(pod, .7, .04, 1.9, mat(0x9aa4a8), 0, .51, 0);
    const pv = new THREE.Group(); pv.position.set(0, .5, -1.05); pod.add(pv); box(pv, .86, .26, 2.1, mat(0xc8dce6, { emis: 0x22303a }), 0, .13, 1.05);
    const p = persona(sleepers[i]); pod.add(p); p.position.set(0, .52, .82); p.rotation.x = -Math.PI / 2; p.userData.face("closed");
    lids.push(pv); podPos.push(pod.position.clone());
  }
  const steamG = new THREE.BufferGeometry(), steamP = new Float32Array(300 * 3); steamG.setAttribute("position", new THREE.BufferAttribute(steamP, 3));
  sleep.add(new THREE.Points(steamG, new THREE.PointsMaterial({ color: 0xffffff, size: 9, sizeAttenuation: false, transparent: true, opacity: .45 })));
  const sleepLight = () => setWorld({ amb: 0x9aa2a8, sunDir: [0, -1, 0], sunCol: 0xc8d0d4, ptPos: [0, 3.5, 0], ptCol: 0x404448, ptFall: .05, fogNear: 5, fogFar: 18, fogCol: 0xdfe6ea });

  // ================= SUPERFICIE =================
  const surf = new THREE.Scene(); surf.background = new THREE.Color(0x3c342c);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0x8a7a68, { map: TX.rock, repeat: 70 })); gnd.rotation.x = -Math.PI / 2; surf.add(gnd);
  const rk = mat(0x6a5e50, { map: TX.rock, repeat: 2 });
  for (let i = 0; i < 70; i++) { const x = R(i, 120) - 60, z = 20 - R(i + 70, 140); if (Math.abs(x) > 5) cone(surf, .6 + R(i, 2), 1 + R(i + 5, 6), 5, rk, x, 0, z); }
  const ship2 = buildShip(); surf.add(ship2); ship2.scale.setScalar(.8);
  const derel = new THREE.Mesh(new THREE.TorusGeometry(7, 2.3, 6, 14, Math.PI * 1.45), mat(0x5a5850, { map: ribT, repeat: 4 }));
  derel.rotation.set(0, .3, Math.PI * .27); derel.position.set(2, 2, -34); surf.add(derel);
  const team = ["astronauta", "astronauta", "astronauta"].map(k => { const p = persona(k); surf.add(p); return p; });
  const dust = nieve(surf, 700, [40, 16, 40], 2.2); surf.children[surf.children.length - 1].material.color.set(0xb8a890);
  const surfLight = (pz = 0) => setWorld({ amb: 0x7a6e62, sunDir: [.6, -.5, -.4], sunCol: 0x8a7c6c, ptPos: [0, 2, pz], ptCol: 0xfff0c0, ptFall: .08, fogNear: 4, fogFar: 55, fogCol: 0x3c342c });

  // ================= CUEVA DE HUEVOS =================
  const cave = new THREE.Scene(); cave.background = new THREE.Color(0x070b12);
  const cfl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0xffffff, { map: ribT, repeat: 10 })); cfl.rotation.x = -Math.PI / 2; cave.add(cfl);
  const eggs = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { if (r === 1 && c === 3) continue; const e = egg(); e.position.set((c - 3) * 1.15 + (r % 2) * .5, 0, -r * 1.2 - 1.2); e.rotation.y = R(r * 7 + c, 3); cave.add(e); eggs.push(e); }
  const theEgg = egg(); cave.add(theEgg); theEgg.position.set(0, 0, -2.4); theEgg.scale.setScalar(1.15);
  const mistT = tex(32, g => { g.clearRect(0, 0, 32, 32); for (let i = 0; i < 380; i++) { g.fillStyle = "#6fa6e6"; g.fillRect(R(i, 32) | 0, R(i + 400, 32) | 0, 1, 1); } });
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0x000000, { map: mistT, emis: 0xa0d0ff, repeat: 14, side: THREE.DoubleSide })); mist.rotation.x = -Math.PI / 2; mist.position.y = .32; cave.add(mist);
  for (let i = 0; i < 12; i++) { const h = 6; const p = box(cave, .5, h, .5, mat(0xffffff, { map: ribT }), (i % 2 ? 1 : -1) * (4 + R(i, 3)), h / 2, -i * 1.6); p.rotation.z = (i % 2 ? -1 : 1) * .25; }
  const kaneSuit = persona("astronauta"); cave.add(kaneSuit);
  const caveLight = (px, pz) => setWorld({ amb: 0x7888b0, sunDir: [0, -1, -.2], sunCol: 0x40587a, ptPos: [px, 1.8, pz], ptCol: 0xfff0c8, ptFall: .07, fogNear: 2, fogFar: 14, fogCol: 0x070b12 });

  // ================= ESCLUSA + PASILLO =================
  const air = new THREE.Scene(); air.background = new THREE.Color(0x050505);
  const hid = new THREE.MeshBasicMaterial({ visible: false }); const achM = metal(0xd0d2cc, 3), corM = metal(0xc8cac4, 3);
  const ach = new THREE.Mesh(roomGeo(3.4, 3, 5), [achM, achM, achM, achM, achM, hid]); ach.position.set(0, 1.5, -3.6); air.add(ach);
  const achF = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5), mat(0xffffff, { map: grateT, repeat: 6 })); achF.rotation.x = -Math.PI / 2; achF.position.set(0, .02, -3.6); air.add(achF);
  const corr = new THREE.Mesh(roomGeo(3, 2.8, 6), [corM, corM, corM, corM, hid, corM]); corr.position.set(0, 1.4, 1.9); air.add(corr);
  const corF = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), mat(0xffffff, { map: grateT, repeat: 6 })); corF.rotation.x = -Math.PI / 2; corF.position.set(0, .02, 1.9); air.add(corF);
  for (let i = 0; i < 6; i++) { box(air, .12, 2.8, .12, metal(0x5a5c58), -1.42, 1.4, i - .6); box(air, .12, 2.8, .12, metal(0x5a5c58), 1.42, 1.4, i - .6); }
  box(air, 3, .7, .2, metal(0x6a6c68), 0, 2.45, -1.1); box(air, .5, 2.8, .2, metal(0x6a6c68), -1.25, 1.4, -1.1); box(air, .5, 2.8, .2, metal(0x6a6c68), 1.25, 1.4, -1.1);
  const inner = new THREE.Group(); air.add(inner); inner.position.set(0, 0, -1.1);
  box(inner, 2.0, 2.1, .14, metal(0xe2e4de, 2), 0, 1.05, 0); box(inner, .6, .4, .02, mat(0x101418, { emis: 0x1a2024 }), 0, 1.5, .08);
  for (let i = 0; i < 5; i++) box(inner, 1.9, .05, .02, mat(0xc8a020), 0, .2 + i * .08, .08);
  const redLamp = box(air, .3, .14, .14, glow(0xff2010), 0, 2.32, -.96);
  const fallen = persona("astronauta"); air.add(fallen); fallen.position.set(-.2, .2, -1.7); fallen.rotation.set(-Math.PI / 2, 0, .2);
  const faceHug = hugger(); fallen.userData.head.add(faceHug); faceHug.position.set(0, .23, .38);
  const st1 = persona("astronauta"), st2 = persona("astronauta"); air.add(st1, st2); st1.position.set(-1.25, 0, -3.0); st2.position.set(.95, 0, -3.9); st1.rotation.y = 1.4; st2.rotation.y = -1.9;
  st1.userData.head.rotation.x = .4; st2.userData.head.rotation.x = .45;
  const airLight = (alarm, ptz = -2.6) => setWorld({ amb: alarm ? 0xb04840 : 0xa0a2a8, sunDir: [0, -1, .2], sunCol: alarm ? 0x602018 : 0x60646a, ptPos: [.4, 2.0, ptz], ptCol: 0xfff2d0, ptFall: .08, fogNear: 3, fogFar: 14, fogCol: 0x050505 });

  // ================= PANEL DE CONTROL =================
  const ctl = new THREE.Scene(); ctl.background = new THREE.Color(0x060807);
  const croom = new THREE.Mesh(roomGeo(6, 3, 6), metal(0x6a6c68, 3)); croom.position.y = 1.5; ctl.add(croom);
  box(ctl, 2.4, 1.0, .9, metal(0x7a7c78), 0, .5, 0);
  const screenT = tex(32, g => { g.fillStyle = "#03140a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3cff7a"; for (let y = 3; y < 30; y += 4) g.fillRect(3, y, 6 + ((y * 7) % 20), 1); g.fillRect(3, 27, 10, 2); });
  const scr = box(ctl, 1.0, .7, .06, mat(0x000000, { map: screenT, emis: 0xffffff }), -.3, 1.4, .35); scr.rotation.x = -.15;
  const btns = []; for (let i = 0; i < 12; i++) btns.push(box(ctl, .1, .05, .1, glow([0xff3020, 0x30ff60, 0xffc020][i % 3]), -.9 + (i % 6) * .18, 1.02, -.1 + Math.floor(i / 6) * .18));
  const bigBtn = box(ctl, .22, .08, .22, glow(0xff2a10), .75, 1.04, .05);
  const ripley = persona("oficial"); ctl.add(ripley); ripley.position.set(-.3, 0, -.85); ripley.rotation.y = 0;
  const ashArm = new THREE.Group(); ctl.add(ashArm); box(ashArm, .14, .14, .7, mat(0xe4e2d6), 0, 0, .35); box(ashArm, .12, .1, .14, mat(0xecd0b6), 0, -.02, -.04);
  const ctlLight = () => setWorld({ amb: 0x80888a, sunDir: [.3, -.6, -1], sunCol: 0x7a8078, ptPos: [-.3, 1.5, .1], ptCol: 0x80ffb0, ptFall: .5, fogNear: 3, fogFar: 12, fogCol: 0x060807 });

  // ================= ENFERMERÍA =================
  const med = new THREE.Scene(); med.background = new THREE.Color(0xd8e0e2);
  const mroom = new THREE.Mesh(roomGeo(7, 3.2, 7), mat(0xf2f4f2, { map: metalT, repeat: 5 })); mroom.position.y = 1.6; med.add(mroom);
  const mfl = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), mat(0xc8ccca, { map: metalT, repeat: 6 })); mfl.rotation.x = -Math.PI / 2; mfl.position.y = .01; med.add(mfl);
  box(med, .95, 1.0, 2.3, metal(0xf0f2f0), 0, .5, 0); box(med, 1.0, .05, 2.4, mat(0x90a0a8), 0, 1.02, 0);
  box(med, .9, .05, .9, glow(0xffffff), 0, 3.15, 0);
  const kPivot = new THREE.Group(); med.add(kPivot); kPivot.position.set(0, 1.05, .1);
  const kane = persona("kane"); kPivot.add(kane); kane.position.y = -.82;
  const medHug = hugger(); kane.userData.head.add(medHug); medHug.position.set(0, .22, .2);
  const deadHug = hugger(); med.add(deadHug); deadHug.position.set(.85, .06, .7); deadHug.rotation.set(-Math.PI / 2, 0, 2.3); deadHug.userData.legs.forEach(l => l.rotation.z *= 2.2);
  const scalpelArm = new THREE.Group(); med.add(scalpelArm); box(scalpelArm, .12, .12, .6, mat(0xe4e2d6), 0, 0, .3); box(scalpelArm, .1, .1, .12, mat(0x9adfc0), 0, 0, -.04); box(scalpelArm, .015, .015, .22, mat(0xe8eef2), 0, -.02, -.18);
  const drop = box(med, .05, .05, .05, glow(0x7cff40), 0, 0, 0);
  const burn = new THREE.Mesh(new THREE.CircleGeometry(.12, 8), glow(0x60e030)); burn.rotation.x = -Math.PI / 2; med.add(burn);
  const medLight = () => setWorld({ amb: 0x8a9294, sunDir: [0, -1, 0], sunCol: 0xd0d6d8, ptPos: [0, 2.6, .2], ptCol: 0x606668, ptFall: .1, fogNear: 4, fogFar: 14, fogCol: 0xd8e0e2 });

  // ================= PISOS (ácido) =================
  const decks = new THREE.Scene(); decks.background = new THREE.Color(0x0a0c0c);
  const rims = [];
  for (let k = 0; k < 4; k++) { const y = -k * 2.6;
    box(decks, 3, .25, 1.4, metal(0xb0b2ac), 0, y, -.85); box(decks, 3, .25, 1.4, metal(0xb0b2ac), 0, y, .85); box(decks, 1.4, .25, .3, metal(0xb0b2ac), -.85, y, 0); box(decks, 1.4, .25, .3, metal(0xb0b2ac), .85, y, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.16, .04, 4, 8), glow(0x000000)); rim.rotation.x = Math.PI / 2; rim.position.y = y + .13; decks.add(rim); rims.push(rim);
    for (let i = 0; i < 4; i++) box(decks, .14, 2.4, .14, metal(0x4a4c48), (i % 2 ? 1 : -1) * 1.4, y - 1.3, (i < 2 ? 1 : -1) * 1.4); }
  const drop2 = box(decks, .07, .1, .07, glow(0x7cff40), 0, 0, 0);
  const deckLight = y => setWorld({ amb: 0x8a9490, sunDir: [-.4, -1, -.3], sunCol: 0x50564e, ptPos: [0, y, 0], ptCol: 0x7cff50, ptFall: .25, fogNear: 2, fogFar: 9, fogCol: 0x0a0c0c });

  // ================= COMEDOR =================
  const mess = new THREE.Scene(); mess.background = new THREE.Color(0x120e0a);
  const mrm = new THREE.Mesh(roomGeo(7, 3, 7), mat(0xd8d0c0, { map: metalT, repeat: 5 })); mrm.position.y = 1.5; mess.add(mrm);
  const mf = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), mat(0x8a8478, { map: grateT, repeat: 10 })); mf.rotation.x = -Math.PI / 2; mf.position.y = .01; mess.add(mf);
  box(mess, 1.3, .08, 3.4, mat(0xe8e4d8), 0, .78, 0); box(mess, .5, .76, 2.6, metal(0x9a9890), 0, .38, 0);
  const diners = [];
  const seat = [["kane", 0, -2.05, 0], ["oficial", -.95, -.9, Math.PI / 2], ["capitan", -.95, .1, Math.PI / 2], ["piloto", -.95, 1.1, Math.PI / 2], ["mecanico", .95, -.9, -Math.PI / 2], ["tecnico", .95, .1, -Math.PI / 2], ["cientifico", .95, 1.1, -Math.PI / 2]];
  for (const [k, x, z, ry] of seat) { const p = persona(k); mess.add(p); p.position.set(x, -.42, z); p.rotation.y = ry; p.userData.armL.rotation.x = -.9; p.userData.armR.rotation.x = -.7; diners.push(p);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .11, 6), mat(0xeeeeee)); cup.position.set(x * .55, .87, z + (ry === 0 ? .45 : 0)); mess.add(cup); }
  const messLight = () => setWorld({ amb: 0x6a5a48, sunDir: [.2, -1, .2], sunCol: 0xd8b888, ptPos: [0, 2.2, -1], ptCol: 0xffd8a0, ptFall: .12, fogNear: 4, fogFar: 14, fogCol: 0x120e0a });

  // ================= TOMAS =================
  const steam = (lt, t) => { for (let i = 0; i < 300; i++) { const p = podPos[i % 7], open = clamp((lt - (i % 7) * .45) / .6); const life = ((t * .6 + R(i, 1)) % 1);
    steamP[i * 3] = p.x * (1 - life * .3) + (R(i + 1, 1) - .5) * .9; steamP[i * 3 + 1] = open > 0 ? .5 + life * 2.2 : -5; steamP[i * 3 + 2] = p.z * (1 - life * .3) + (R(i + 2, 1) - .5) * .9; } steamG.attributes.position.needsUpdate = true; };
  const SH = [
    [0, 3, t => { shipShot(t, t, 3); return space; }],
    [3, 8, t => { const lt = t - 3; sleepLight(); lids.forEach((l, i) => { l.rotation.x = -1.05 * easeOut(prog(lt, .5 + i * .45, 1.2)); }); steam(lt, t);
      const a = lerp(.2, .9, easeInOut(lt / 5)); cam.position.set(Math.sin(a) * lerp(4.4, 3.9, lt / 5), lerp(3.6, 3.2, lt / 5), Math.cos(a) * lerp(4.4, 3.9, lt / 5)); cam.lookAt(0, .2, 0); return sleep; }],
    [8, 13, t => { const lt = t - 8, k = lt / 5; surfLight(); dust(t, 2.2, [0, 0, -10]); team.forEach(p => p.visible = false);
      ship2.position.set(0, lerp(26, 11, easeOut(k)), -16); ship2.rotation.set(0, .4 + lt * .02, 0);
      cam.position.set(4, 1.4, 6); cam.lookAt(0, lerp(18, 10, easeOut(k)), -16); return surf; }],
    [13, 16.5, t => { const lt = t - 13; surfLight(-2); dust(t, 1.6, [0, 0, -6]); ship2.position.set(-14, 0, 14); team.forEach((p, i) => { p.visible = true; p.position.set(-1 + i, 0, -3 - lt * .8 - (i === 1 ? .6 : 0)); p.rotation.y = Math.PI; walk(p, lt + i); });
      cam.position.set(.8, 1.3, lerp(1.6, -.4, lt / 3.5)); cam.lookAt(0, 3, -34); return surf; }],
    [16.5, 19, t => { const lt = t - 16.5; caveLight(.4, -1.2); kaneSuit.visible = true; kaneSuit.position.set(.45, 0, lerp(.2, -1.0, lt / 2.5)); kaneSuit.rotation.y = Math.PI + .2; walk(kaneSuit, lt, 3);
      theEgg.userData.petals.forEach(p => p.rotation.x = 0); theEgg.userData.core.material.uniforms.uEmis.value.set(0);
      cam.position.set(1.9, 1.9, lerp(3.6, 2.8, lt / 2.5)); cam.lookAt(-.2, .5, -3); return cave; }],
    [19, 23, t => { const lt = t - 19; caveLight(.2, -1.6); kaneSuit.position.set(.3, -.15, -1.55); kaneSuit.rotation.y = Math.PI; kaneSuit.userData.head.rotation.x = .55; still(kaneSuit);
      const o = easeOut(prog(lt, 2.3, 1)); theEgg.userData.petals.forEach(p => p.rotation.x = -1.3 * o); theEgg.userData.core.material.uniforms.uEmis.value.setRGB(.5 * o, .55 * o, .3 * o);
      cam.position.set(lerp(-.55, -.45, lt / 3.3), lerp(1.25, 1.15, lt / 3.3), lerp(-1.15, -1.45, lt / 3.3)); cam.lookAt(0, .78, -2.4); return cave; }],
    [23, 28, t => { const lt = t - 23; airLight(Math.floor(t * 1.5) % 2 === 0); redLamp.visible = true; inner.position.y = 0; fallen.visible = st1.visible = st2.visible = true;
      faceHug.userData.legs.forEach((l, i) => l.rotation.z = (i < 4 ? 1 : -1) * (.9 + Math.sin(t * 3 + i) * .05));
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.0, .35, k), lerp(2.0, 1.25, k), lerp(-1.9, -2.5, k)); cam.lookAt(-.35, .3, -3.35); return air; }],
    [28, 33, t => { const lt = t - 28; ctlLight(); ashArm.visible = false; btns.forEach((b, i) => b.visible = (Math.floor(t * 3 + i) % 4) > 0); ripley.userData.armL.rotation.x = 0; ripley.userData.armR.rotation.x = 0;
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.2, .9, k), lerp(1.75, 1.7, k), lerp(1.2, .7, k)); cam.lookAt(-.3, 1.5, -.85); return ctl; }],
    [33, 34.6, t => { const lt = t - 33; ctlLight(); ashArm.visible = true; const p = easeInOut(prog(lt, 0, 1.0));
      ashArm.position.set(lerp(1.4, .78, p), lerp(1.4, 1.14, p), lerp(-.7, .05, p)); ashArm.rotation.set(-.4, lerp(-.9, -.4, p), 0);
      bigBtn.position.y = 1.04 - (lt > 1.0 ? .03 : 0); cam.position.set(.55, 1.75, .95); cam.lookAt(.75, 1.05, .05); return ctl; }],
    [34.6, 36, t => { const lt = t - 34.6; airLight(false, 1.0); redLamp.visible = false; inner.position.y = 2.3 * easeInOut(prog(lt, .1, 1.1)); fallen.visible = false;
      st1.position.set(-.4, 0, -2.4); st2.position.set(.4, 0, -2.6); st1.rotation.y = st2.rotation.y = 0; st1.userData.armL.rotation.x = -.5; st1.userData.head.rotation.x = st2.userData.head.rotation.x = 0;
      cam.position.set(.2, 1.3, 2.8); cam.lookAt(0, 1.2, -2); return air; }],
    [36, 39, t => { const lt = t - 36; medLight(); kPivot.rotation.x = -Math.PI / 2; kane.userData.face("closed"); medHug.visible = true; deadHug.visible = false; scalpelArm.visible = true;
      const p = easeInOut(prog(lt, 0, 1.8)); scalpelArm.position.set(lerp(1.2, .35, p), lerp(1.6, 1.28, p), lerp(-.4, -.62, p)); scalpelArm.rotation.set(-.5, lerp(-1.2, -1.5, p), 0);
      const d = prog(lt, 2.0, .6); drop.visible = lt > 2.0; drop.position.set(.22, lerp(1.25, 1.04, d), -.68); burn.visible = lt > 2.55; burn.position.set(.22, 1.05, -.68); burn.scale.setScalar(1 + prog(lt, 2.55, .5));
      const k = easeInOut(lt / 3); cam.position.set(lerp(1.6, 1.2, k), lerp(2.2, 1.9, k), lerp(.6, .2, k)); cam.lookAt(.1, 1.15, -.55); return med; }],
    [39, 42, t => { const lt = t - 39, y = -lt * 2.6 - .1; deckLight(y + 1); drop2.position.set(0, y, 0);
      rims.forEach((r, k) => r.material.uniforms.uEmis.value.set(-k * 2.6 > y ? 0x60e030 : 0x000000));
      cam.position.set(1.1, y + 1.0, 1.6); cam.lookAt(0, y - .6, 0); return decks; }],
    [42, 47, t => { const lt = t - 42; medLight(); scalpelArm.visible = drop.visible = burn.visible = false; medHug.visible = false; deadHug.visible = true;
      const up = easeInOut(prog(lt, 1.6, 2.2)); kPivot.rotation.x = lerp(-Math.PI / 2, -.12, up); kane.userData.face(lt < 1.2 ? "closed" : lt < 3.8 ? "neutral" : "smile");
      kane.userData.armL.rotation.x = kane.userData.armR.rotation.x = -.3 * up;
      const k = easeInOut(lt / 5); cam.position.set(lerp(2.4, 2.0, k), lerp(1.5, 1.6, k), lerp(2.6, 2.0, k)); cam.lookAt(.3, lerp(.9, 1.3, up), .1); return med; }],
    [47, 50, t => { const lt = t - 47; messLight(); diners.forEach((p, i) => { p.userData.face(i === 0 ? (lt > 1.2 ? "grin" : "smile") : (Math.floor(t * 1.4 + i) % 3 ? "smile" : "grin")); p.userData.head.rotation.z = Math.sin(t * 4 + i) * .04; });
      const k = easeInOut(lt / 3); cam.position.set(lerp(.4, .15, k), lerp(1.9, 1.55, k), lerp(2.4, -.4, k)); cam.lookAt(0, lerp(1.0, 1.25, k), -2.05); return mess; }],
    [50, 52, t => mess],
    [52, 56, t => { const lt = t - 52; spaceLight(); blink(t); ship.position.set(0, 0, -lt * 2.2); const k = easeInOut(lt / 4);
      cam.position.set(lerp(8, 5, k), lerp(2.4, 5, k), lerp(11, 30, k)); cam.lookAt(-.5, -1.8, -4 - lt * 2.2); return space; }],
    [56, 57.4, t => { airLight(false, 1.2); redLamp.visible = true; redLamp.material.uniforms.uEmis.value.set(Math.floor(t * 3) % 2 ? 0xff2010 : 0x300400); inner.position.y = 0; fallen.visible = st1.visible = st2.visible = false;
      cam.position.set(.1, 1.4, 2.6); cam.lookAt(0, 1.4, -1.1); return air; }],
    [57.4, 58.1, t => { ship.position.set(0, 0, 0); shipShot(t, 0, 3); return space; }],
  ];
  function still(p) { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); }

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 8.6, t1: 13, lines: ["UNA SEÑAL"] },
      { t0: 23.5, t1: 28, lines: ["ALGO EN", "LA CARA"] },
      { t0: 28.6, t1: 33, lines: ["CUARENTENA"], accent: true, size: 130 },
      { t0: 37.2, t1: 42, lines: ["SU SANGRE", "DERRITE EL METAL"], accent: true, size: 120 },
      { t0: 50.2, t1: 52, lines: ["Y ESO…", "ES SOLO EL COMIENZO."], center: true, stagger: .6, size: 110 },
      { t0: 52.6, t1: 56, lines: ["ALIEN", "EL OCTAVO PASAJERO"], accent: true, size: 130, sello: "(1979) · VELA EN DISNEY+", selloT: 54 },
      { t0: 56, t1: 58.1, lines: ["¿HABRÍAS ABIERTO", "LA PUERTA?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Siete tripulantes vuelven a la Tierra, dormidos. Pero la computadora de la nave los despierta antes de tiempo."],
      [8.2, 13, "Una señal viene de un planeta cercano. Y las reglas dicen que tienen que ir a ver."],
      [13.2, 19, "Tres salen a buscarla. Encuentran una nave abandonada… y debajo, una cueva llena de huevos."],
      [19.2, 23, "Uno se acerca demasiado. El huevo se abre."],
      [23.2, 28, "Vuelven a la nave con él inconsciente… y algo pegado a la cara."],
      [28.2, 33, "Una oficial dice que no. Que hay cuarentena. Que no pueden entrar."],
      [33.1, 36, "Pero alguien abre la puerta igual."],
      [36.2, 42, "En la enfermería intentan sacárselo. Cortan una pata… y su sangre derrite el metal. Atraviesa un piso. Y otro."],
      [42.2, 47, "Días después, la cosa se suelta sola. Está muerta. Y él despierta como si nada. Con hambre."],
      [47.2, 50, "Todos se sientan a comer. Se ríen. Por fin todo está bien."],
      [50.2, 52, "Y eso… es solo el comienzo."],
      [52.4, 56, "La película es Alien, el octavo pasajero, de Ridley Scott. Está en Disney+."],
      [56.1, 58, "¿Tú habrías abierto la puerta?"],
    ],
    sfx: [[0, "hum"], [0, "drone"], ...[.3, 1.2, 2.1].map(x => [x, "beep"]), [3, "whoosh"], ...Array.from({ length: 7 }, (_, i) => [3.5 + i * .45, "hiss"]), [6, "hum"],
      [8, "whoosh"], [8, "wind"], [8.6, "pop"], [11, "drone"], [13, "wind"], [16.5, "whoosh"], [16.5, "drone"], [18, "heart"], [19, "heart"], [20, "heart"], [20.8, "heart"], [21.3, "hiss"], [21.5, "riser"], [22.3, "impact"],
      [23, "whoosh"], [23.5, "pop"], ...Array.from({ length: 7 }, (_, i) => [23.3 + i * .67, "beep"]), [26, "drone"], [28, "whoosh"], [28.6, "impact"], [29.5, "beep"], [31, "beep"],
      [33, "whoosh"], [33.6, "heart"], [34, "tick"], [34.1, "heart"], [34.6, "door"], [34.7, "hiss"], [36, "whoosh"], [36, "drone"], [37.2, "pop"], [38.5, "sizzle"], [39, "whoosh"], [39.5, "sizzle"], [40.4, "sizzle"], [41.3, "sizzle"],
      [42, "whoosh"], [42, "hum"], [44, "heart"], [47, "whoosh"], [48, "hum"], [50, "axe"], [52, "whoosh"], [52.6, "impact"], [54, "pop"], [52, "hum"], [56, "door"], [56.2, "beep"], [56.9, "beep"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 50 && t < 52) || (t >= 22.3 && t < 23) ? 1 : 0;
      dark = Math.max(dark, t >= 52 && t < 52.3 ? 1 - (t - 52) / .3 : 0, t >= 23 && t < 23.3 ? 1 - (t - 23) / .3 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 52.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 28.6) * 6) * .2 + Math.max(0, 1 - Math.abs(t - 38.6) * 5) * .25;
      return { scene, camera: cam, dark, flash };
    },
  };
}
