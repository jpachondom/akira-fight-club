// Teaser "Esto pasó de verdad" — La sociedad de la nieve (2023) · ~58 s · look N64
// Historia real: sin choque visible, sin heridos ni cuerpos. Foco en organizarse y no rendirse.
import { mat, setWorld, TX, tex, box, cone, persona, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["ESTO PASÓ", "DE VERDAD"], "Un avión con cuarenta y cinco personas cae en la cordillera de los Andes. Y esto pasó de verdad."],
  H2: [["¿QUÉ HARÍAS", "PARA VOLVER?"], "Estás en la nieve, a más de tres mil metros, solo con lo que llevas puesto. ¿Qué harías para volver a casa?"],
  H3: [["DEJARON DE", "BUSCARLOS"], "Sobrevivieron al accidente. Y después escucharon por la radio que ya nadie los iba a buscar."],
  H4: [["LA SUPERVIVENCIA", "MÁS INCREÍBLE"], "Esta es una de las historias de supervivencia más increíbles que existen. Y es real."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const peakT = tex(32, g => { g.fillStyle = "#f2f6fa"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#6a7282"; for (let i = 0; i < 26; i++) g.fillRect(R(i, 32) | 0, 12 + R(i + 40, 20) | 0, 2 + R(i + 9, 4), 1 + R(i + 3, 4));
    g.fillStyle = "#d6dee8"; for (let i = 0; i < 30; i++) g.fillRect(R(i + 70, 32) | 0, R(i + 90, 14) | 0, 3, 1); });
  const metalT = tex(32, g => { g.fillStyle = "#e8eaec"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c4c8cc"; g.fillRect(0, 0, 32, 1); g.fillRect(0, 16, 32, 1); g.fillStyle = "#a0a6ac"; for (let x = 2; x < 32; x += 6) g.fillRect(x, 3, 1, 1); });
  const cabinT = tex(32, g => { g.fillStyle = "#e6dcc6"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d4c8ae"; for (let y = 0; y < 32; y += 8) g.fillRect(0, y, 32, 1); });
  const seatT = tex(16, g => { g.fillStyle = "#3a5a8a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#2e4a74"; for (let y = 0; y < 16; y += 4) g.fillRect(0, y, 16, 1); g.fillStyle = "#e8e4d8"; g.fillRect(0, 0, 16, 3); });
  const grilleT = tex(16, g => { g.fillStyle = "#2a2220"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#8a7a68"; for (let y = 1; y < 16; y += 3) g.fillRect(1, y, 14, 1); });
  const snowM = (rep = 40) => mat(0xffffff, { map: TX.snow, repeat: rep });
  const peakM = mat(0xffffff, { map: peakT, repeat: 2 });
  const rockM = mat(0xb0b8c4, { map: TX.rock, repeat: 2 });
  const sit = p => { p.userData.armL.rotation.x = -.5; p.userData.armR.rotation.x = -.5; };

  // ---------- piezas ----------
  function plane() {
    const p = new THREE.Group(), body = mat(0xf4f4f0, { map: metalT, repeat: 2 }), belly = mat(0xb8bcc0, { map: metalT }), blue = mat(0x2a4a8a);
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 5.6, 10), body); fus.rotation.x = Math.PI / 2; p.add(fus);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), body); nose.rotation.x = Math.PI / 2; nose.position.z = 2.8; nose.scale.set(1, 1.6, 1); p.add(nose);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.6, 10), body); tail.rotation.x = -Math.PI / 2; tail.position.set(0, .08, -3.6); p.add(tail);
    box(p, .86, .06, 5.0, blue, 0, .02, 0).scale.x = 1.01;
    box(p, 7.6, .08, .95, body, 0, .3, .5);                       // ala alta
    box(p, .12, 1.3, .9, body, 0, .8, -3.9);                       // timón
    box(p, 2.6, .06, .6, body, 0, 1.45, -4.1);                     // T
    const props = [];
    for (const x of [-1.6, 1.6]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(.22, .18, 1.5, 8), belly); n.rotation.x = Math.PI / 2; n.position.set(x, .2, .9); p.add(n);
      const pr = new THREE.Group(); pr.position.set(x, .2, 1.7); p.add(pr); box(pr, 1.5, .1, .03, mat(0x2a2a2a)); box(pr, .1, 1.5, .03, mat(0x2a2a2a)); props.push(pr); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box(p, .02, .12, .16, mat(0x1a2430, { emis: 0x0a1018 }), s * .42, .12, 1.8 - i * .45);
    box(p, .5, .16, .05, mat(0x1a2430, { emis: 0x223040 }), 0, .22, 3.15).rotation.x = -.5;
    p.userData.props = props; return p;
  }
  function suitcase(parent, w, h, d, c, x, y, z, ry = 0) { const b = box(parent, w, h, d, mat(c, { map: cabinT }), x, y, z, ry); box(parent, w * .4, .04, .05, mat(0x2a2a2a), x, y + h / 2 + .02, z, ry); return b; }
  function radio() {
    const r = new THREE.Group(), leather = mat(0x6a4028);
    box(r, .36, .22, .1, leather, 0, .11, 0);
    box(r, .2, .16, .01, mat(0xffffff, { map: grilleT }), -.06, .11, .051);
    const dial = box(r, .1, .05, .01, mat(0x000000, { emis: 0x000000 }), .11, .15, .051);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .03, 8), mat(0xd8d0b8)); knob.rotation.x = Math.PI / 2; knob.position.set(.11, .07, .06); r.add(knob);
    const ant = box(r, .012, .55, .012, mat(0xd8dce0), .15, .45, -.03); ant.rotation.z = -.35;
    box(r, .3, .03, .02, mat(0x3a2418), 0, .25, 0);
    r.userData = { dial, knob }; return r;
  }
  function hand() { const a = new THREE.Group(); box(a, .1, .1, .5, mat(0x2e3e6a), 0, 0, .25); box(a, .09, .08, .11, mat(0xffffff, { map: tex(4, g => { g.fillStyle = "#e0ad86"; g.fillRect(0, 0, 4, 4); }) }), 0, -.01, -.03); return a; }

  // ================= CIELO / CORDILLERA =================
  const sky = new THREE.Scene(); sky.background = new THREE.Color(0xa8c4e0);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), snowM(120)); sg.rotation.x = -Math.PI / 2; sky.add(sg);
  for (let i = 0; i < 150; i++) { const x = R(i * i * 7 + 3, 300) - 150, z = R(i * 31 + i * i, 420) - 120; const near = Math.abs(x) < 26;
    const h = near ? 2 + R(i + 7, 3) : 8 + R(i * i + 7, 18); cone(sky, h * (.55 + R(i + 3, .3)), h, 5 + (i % 3), i % 5 ? peakM : rockM, x, 0, z).rotation.y = R(i, 3); }
  const bigPeak = cone(sky, 22, 34, 6, peakM, 2, 0, 170); bigPeak.rotation.y = .5;
  const clouds = [];
  for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 7, 5), mat(0xffffff, { emis: 0x9098a0 })); c.scale.set(5 + R(i, 8), 1.2 + R(i + 2, 1.5), 4 + R(i + 4, 5));
    c.position.set(R(i * i * 3 + 8, 90) - 45, 4 + R(i * 7 + 11, 4), 80 + R(i * i + 13, 110)); sky.add(c); clouds.push(c); }
  const pl = plane(); sky.add(pl);
  const skyLight = (fogNear = 30, fogFar = 220, fog = 0xa8c4e0) => setWorld({ amb: 0x9aa4b4, sunDir: [-.5, -.7, -.4], sunCol: 0xf0ecdc, ptCol: 0x000000, fogNear, fogFar, fogCol: fog });
  const spin = t => pl.userData.props.forEach((p, i) => p.rotation.z = t * 31 + i);
  const flyShot = (t, lt) => { skyLight(); sky.background.set(0xa8c4e0); spin(t); pl.position.set(0, 14, lt * 9); pl.rotation.set(0, 0, Math.sin(t * .8) * .04);
    cam.position.set(11, 15.0, pl.position.z - 6 + lt * .5); cam.lookAt(pl.position.x - .5, 13.6, pl.position.z - .6); };

  // ================= CABINA =================
  const cabin = new THREE.Scene(); cabin.background = new THREE.Color(0xe8eef4);
  const cr = new THREE.Mesh(roomGeo(2.7, 2.1, 10), mat(0xffffff, { map: cabinT, repeat: 4 })); cr.position.y = 1.05; cabin.add(cr);
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 10), mat(0x7a8aa0, { map: TX.carpet, repeat: 6 })); cf.rotation.x = -Math.PI / 2; cf.position.y = .01; cabin.add(cf);
  cf.material.uniforms.uColor.value.set(0x9aa8c8);
  const seatM = mat(0xffffff, { map: seatT });
  const riders = [];
  const kinds = ["rugbyA", "rugbyB", "rugbyC", "rugbyD", "rugbyE"];
  let seatN = 0;
  for (let r = 0; r < 7; r++) for (const x of [-.95, -.5, .5, .95]) { const z = 3 - r * 1.1, n = seatN++;
    box(cabin, .42, .42, .45, seatM, x, .21, z); box(cabin, .42, .75, .1, seatM, x, .75, z - .24);
    if (r < 6 && n % 7 !== 5) { const p = persona(kinds[(n * 3) % 5]); p.position.set(x, -.42, z + .03); p.scale.setScalar(.92); sit(p); cabin.add(p); riders.push(p); } }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box(cabin, .02, .28, .34, glow(0xe8f2ff), s * 1.34, 1.15, 3.4 - i * 1.0);
  for (let i = 0; i < 5; i++) box(cabin, .5, .03, .5, glow(0xfff6e0), 0, 2.08, 3 - i * 2);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), mat(0x8a4a24)); ball.scale.set(1, 1, 1.6); cabin.add(ball);
  const cabinLight = () => setWorld({ amb: 0xb0b0a8, sunDir: [.3, -1, -.2], sunCol: 0xd8d4c8, ptPos: [0, 1.8, 2], ptCol: 0x403a30, ptFall: .1, fogNear: 5, fogFar: 14, fogCol: 0xe8eef4 });

  // ================= GLACIAR =================
  const gla = new THREE.Scene(); gla.background = new THREE.Color(0xb4cce4);
  const gg = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), snowM(90)); gg.rotation.x = -Math.PI / 2; gla.add(gg);
  for (let i = 0; i < 46; i++) { const a = R(i, 6.283), d = 40 + R(i + 20, 90); const h = 14 + R(i + 5, 26);
    cone(gla, h * .7, h, 5 + (i % 3), i % 4 ? peakM : rockM, Math.sin(a) * d, -2, Math.cos(a) * d - 10).rotation.y = R(i, 3); }
  for (let i = 0; i < 30; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 4), snowM(2)); b.scale.set(1 + R(i, 3), .3 + R(i + 1, .5), 1 + R(i + 2, 3)); b.position.set(R(i * i * 5 + 4, 40) - 20, 0, R(i * 17 + i * i * 3, 40) - 25); if (Math.abs(b.position.x) < 3 && b.position.z > -6) b.position.x += 6; gla.add(b); }
  const fz = new THREE.Group(); gla.add(fz); fz.position.set(0, .55, -2); fz.rotation.set(-.06, .35, .05);
  const fBody = mat(0xeeeeea, { map: metalT, repeat: 2, side: THREE.DoubleSide });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 6.5, 10, 1, true), fBody); shell.rotation.x = Math.PI / 2; fz.add(shell);
  box(fz, 2.08, .07, 6.4, mat(0x2a4a8a), 0, .05, 0).scale.x = 1.0;
  const nose2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), fBody); nose2.rotation.x = -Math.PI / 2; nose2.position.z = -3.25; nose2.scale.set(1, 1.5, 1); fz.add(nose2);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(fz, .03, .22, .3, mat(0x1a2430), s * 1.05, .3, -2.6 + i * .65);
  const wall = new THREE.Group(); fz.add(wall); wall.position.z = 3.2;
  const sc = [0x8a3a2a, 0x3a4a6a, 0x6a5a3a, 0x2a2a2a, 0xa08a5a, 0x4a6a4a, 0x7a2a3a];
  for (let i = 0; i < 14; i++) { const row = Math.floor(i / 4), col = i % 4; suitcase(wall, .5 + R(i, .15), .38, .3, sc[i % 7], -.75 + col * .5 + (row % 2) * .2, -.8 + row * .4, R(i + 3, .1), R(i, .3) - .15); }
  const snowTop = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4), snowM(3)); snowTop.scale.set(1.4, .35, 3); snowTop.position.set(0, 1.0, -.5); fz.add(snowTop);
  const out = ["rugbyB", "rugbyA", "rugbyC", "rugbyE", "rugbyD"].map(k => { const p = persona(k); gla.add(p); return p; });
  const fall = nieve(gla, 700, [30, 14, 30], 2.2);
  // derretidor de nieve: placa de aluminio inclinada al sol, gotas a una botella
  const melt = new THREE.Group(); gla.add(melt); melt.position.set(2.6, 0, 3.2); melt.rotation.y = -.6;
  box(melt, .7, .45, .5, seatM, 0, .22, 0);
  const sheet = box(melt, .8, .025, .6, mat(0xe8ecf0, { emis: 0x404650 }), 0, .62, 0); sheet.rotation.x = .45;
  for (let i = 0; i < 5; i++) box(melt, .18, .08, .14, snowM(1), -.25 + i * .12, .7 - R(i, .06), -.05 + R(i + 3, .15));
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .24, 8), mat(0xc8e0f0, { emis: 0x203040 })); bottle.position.set(0, .12, .5); melt.add(bottle);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, 1, 8), glow(0x5aa0e0)); melt.add(water);
  const drops = [0, 1, 2].map(() => box(melt, .025, .04, .025, glow(0xb8e0ff), 0, 0, 0));
  const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 14), glow(0xfff0c0)); gla.add(sun);
  const glaLight = (o = {}) => setWorld({ amb: 0xa8b0bc, sunDir: [-.4, -.8, -.5], sunCol: 0xf4f0e4, ptCol: 0x000000, fogNear: 30, fogFar: 170, fogCol: 0xb4cce4, ...o });

  // ================= INTERIOR DEL FUSELAJE =================
  const inn = new THREE.Scene(); inn.background = new THREE.Color(0x04060c);
  const ir = new THREE.Mesh(roomGeo(2.1, 1.9, 6.4), mat(0xd8dce0, { map: metalT, repeat: 3 })); ir.position.y = .95; inn.add(ir);
  const ifl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 6.4), mat(0x8090a8, { map: seatT, repeat: 5 })); ifl.rotation.x = -Math.PI / 2; ifl.position.y = .01; inn.add(ifl);
  const iwall = new THREE.Group(); inn.add(iwall); iwall.position.set(0, 0, 3.05);
  for (let i = 0; i < 16; i++) { const row = Math.floor(i / 4), col = i % 4; suitcase(iwall, .5, .42, .3, sc[(i + 2) % 7], -.78 + col * .52, .21 + row * .44, R(i, .12)); }
  box(iwall, .5, .2, .02, glow(0xc8d8ff), .3, 1.82, -.1);       // rendija de luz arriba del muro
  const huddle = [], hk = ["rugbyA", "rugbyC", "rugbyB", "rugbyE", "rugbyD", "rugbyA", "rugbyC", "rugbyB"];
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = 1.6 - Math.floor(i / 2) * .62; const p = persona(hk[i]); inn.add(p);
    p.position.set(s * .62, -.78, z); p.rotation.y = -s * Math.PI / 2 * .85; p.userData.armL.rotation.set(-1.0, 0, .5); p.userData.armR.rotation.set(-1.0, 0, -.5); huddle.push(p);
    box(inn, .62, .22, .6, mat(0xffffff, { map: seatT }), s * .55, .11, z); }
  const rad = radio(); inn.add(rad); rad.position.set(0, .26, .5);
  const cushion = box(inn, .55, .26, .5, mat(0xffffff, { map: seatT }), 0, .13, .5);
  const hnd = hand(); inn.add(hnd);
  const circle = ["rugbyB", "rugbyA", "rugbyE", "rugbyC"].map((k, i) => { const p = persona(k); inn.add(p); return p; });
  const nightLight = () => setWorld({ amb: 0x8a9ac8, sunDir: [0, -1, -.3], sunCol: 0x30405a, ptPos: [.3, 1.7, 2.7], ptCol: 0x8098d0, ptFall: .25, fogNear: 2, fogFar: 9, fogCol: 0x04060c });
  const dayIn = () => setWorld({ amb: 0x9a9ca4, sunDir: [-.2, -1, -.4], sunCol: 0x7a7c80, ptPos: [0, 1.4, 1.9], ptCol: 0xfff0d8, ptFall: .35, fogNear: 2, fogFar: 9, fogCol: 0x1a1c22 });
  const setMode = mode => { huddle.forEach(p => p.visible = mode === "night"); rad.visible = cushion.visible = mode !== "night"; circle.forEach(p => p.visible = mode === "radio"); hnd.visible = mode === "dial"; };
  const placeCircle = (t, look) => circle.forEach((p, i) => { const a = i * Math.PI / 2 + .45; p.position.set(Math.sin(a) * .78, -.75, .5 + Math.cos(a) * .78); p.rotation.y = Math.atan2(-Math.sin(a), -Math.cos(a));
    p.userData.armL.rotation.set(-.9, 0, .2); p.userData.armR.rotation.set(-.9, 0, -.2); p.userData.head.rotation.x = i === look ? lerp(.55, -.05, easeInOut(prog(t, 46.0, 1.4))) : .55; p.userData.face("neutral"); });
  const static_ = (t, on) => rad.userData.dial.material.uniforms.uEmis.value.setRGB(on ? .9 + Math.sin(t * 9) * .1 : .15, on ? .6 : .1, on ? .2 : .05);

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => { flyShot(t, t); return sky; }],
    [3, 8, t => { const lt = t - 3; cabinLight(); riders.forEach((p, i) => { p.userData.face(Math.floor(t * 1.2 + i * .7) % 3 ? "smile" : "grin"); p.userData.head.rotation.y = Math.sin(t * 1.3 + i) * .15; });
      const a = riders[3], b = riders[8]; const k = (lt * .55) % 1, dir = Math.floor(lt * .55) % 2;
      const pa = new THREE.Vector3(a.position.x, 1.25, a.position.z + .25), pb = new THREE.Vector3(b.position.x, 1.25, b.position.z + .25); const [s, e] = dir ? [pb, pa] : [pa, pb];
      ball.position.lerpVectors(s, e, easeInOut(k)); ball.position.y += Math.sin(k * Math.PI) * .7; ball.rotation.x = t * 6;
      a.userData.armR.rotation.x = dir ? -1.6 * easeOut(prog(k, .7, .3)) - .5 : -2.0 + k * 1.5; b.userData.armL.rotation.x = dir ? -2.0 + k * 1.5 : -1.6 * easeOut(prog(k, .7, .3)) - .5;
      const kk = easeInOut(lt / 5); cam.position.set(lerp(.05, -.05, kk), lerp(1.8, 1.7, kk), lerp(4.7, 4.1, kk)); cam.lookAt(0, .95, -3); return cabin; }],
    [8, 12.4, t => { const lt = t - 8; skyLight(12, lerp(45, 90, lt / 4.4), 0xd4dce6); sky.background.set(0xd4dce6); spin(t);
      pl.position.set(0, lerp(16, 12.5, easeInOut(lt / 4.4)), 120 + lt * 9); pl.rotation.set(lerp(0, .08, lt / 4.4), 0, Math.sin(t) * .05);
      cam.position.set(-1.2, pl.position.y + 1.6, pl.position.z - 6.5); cam.lookAt(pl.position.x, pl.position.y + .9, pl.position.z + 10); return sky; }],
    [12.4, 13, t => sky],
    [13, 19, t => { const lt = t - 13; glaLight(); gla.background.set(0xb4cce4); fall(t, .8, [0, 0, 0]); melt.visible = false; sun.visible = false;
      out.forEach((p, i) => { p.visible = i < 3; p.position.set(-1.6 + i * 1.3, 0, 3.4 + (i === 1 ? .9 : 0)); p.rotation.y = Math.PI * .85 - i * .2; p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.x = 0; p.userData.face("neutral"); });
      const k = easeInOut(lt / 6); cam.position.set(lerp(4.2, 3.4, k), lerp(1.6, 1.8, k), lerp(13, 10.5, k)); cam.lookAt(-.5, 1.1, -1.5); return gla; }],
    [19, 25, t => { const lt = t - 19; nightLight(); setMode("night"); huddle.forEach((p, i) => { p.userData.face("closed"); p.position.x = (i % 2 ? 1 : -1) * (.62 + Math.sin(t * 7 + i) * .006); });
      const k = easeInOut(lt / 6); cam.position.set(lerp(.1, 0, k), lerp(1.65, 1.5, k), lerp(-2.9, -2.0, k)); cam.lookAt(0, .55, 1.0); return inn; }],
    [25, 31, t => { const lt = t - 25; glaLight({ amb: 0xb4b8bc, sunCol: 0xfff4dc }); gla.background.set(0xa8c8ec); melt.visible = true; sun.visible = false; fall(0, 0, [0, -40, 0]);
      out.forEach((p, i) => { p.visible = i === 3; }); const w = out[3]; w.position.set(3.2, -.55, 4.3); w.rotation.y = -2.4; w.userData.armL.rotation.x = -.9; w.userData.armR.rotation.x = -1.1; w.userData.head.rotation.x = .45;
      drops.forEach((d, i) => { const f = ((lt * .9 + i / 3) % 1); d.position.set(0, lerp(.52, .2, f), lerp(.38, .5, f)); });
      const lvl = .03 + .18 * clamp(lt / 6); water.scale.y = lvl; water.position.set(0, .01 + lvl / 2, .5);
      const a = lerp(-.5, .35, easeInOut(lt / 6)), c = melt.position; cam.position.set(c.x + Math.sin(a) * 1.9, lerp(1.3, 1.1, lt / 6), c.z + Math.cos(a) * 1.9); cam.lookAt(c.x - .2, .5, c.z - .2); return gla; }],
    [31, 37, t => { const lt = t - 31; glaLight(); gla.background.set(0xb4cce4); melt.visible = true; fall(t, .4, [0, 0, 0]);
      out.forEach((p, i) => { p.visible = true; p.position.set(-1.8 + i * .9, 0, 5.2 + (i % 2) * .8); p.rotation.y = Math.PI + (i - 2) * .12; p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0);
        p.userData.head.rotation.x = -.45 * easeInOut(prog(lt, 1 + i * .3, 1.5)); });
      const k = easeInOut(lt / 6); cam.position.set(.4, lerp(1.3, 1.0, k), lerp(9.0, 8.4, k)); cam.lookAt(0, lerp(1.4, 9, easeInOut(prog(lt, 1.5, 4))), lerp(4, -20, k)); return gla; }],
    [37, 43, t => { const lt = t - 37; dayIn(); setMode("dial"); static_(t, lt > 2.2);
      const p = easeInOut(prog(lt, .3, 1.6)); hnd.position.set(lerp(.55, .2, p), lerp(.55, .33, p), lerp(1.1, .62, p)); hnd.rotation.set(0, lerp(.8, .5, p), 0);
      rad.userData.knob.rotation.y = lt > 1.9 ? (lt - 1.9) * 1.2 : 0;
      const k = easeInOut(lt / 6); cam.position.set(lerp(-.5, -.25, k), lerp(.75, .58, k), lerp(1.55, 1.15, k)); cam.lookAt(.02, .38, .5); return inn; }],
    [43, 49, t => { const lt = t - 43; dayIn(); setMode("radio"); static_(t, true); placeCircle(t, 2);
      const f = circle[2]; const k = easeInOut(lt / 6); const fp = f.position;
      cam.position.set(lerp(-.05, -.15, k), lerp(1.75, 1.5, k), lerp(2.75, 1.9, k)); cam.lookAt(fp.x, lerp(.6, .8, k), fp.z); return inn; }],
    [49, 51, t => inn],
    [51, 56, t => { const lt = t - 51, k = easeInOut(lt / 5); const warm = new THREE.Color(0x3a4a74).lerp(new THREE.Color(0xf4c8a0), easeOut(lt / 4));
      gla.background.copy(warm); glaLight({ amb: 0xc4b0b0, sunDir: [.2, -.25, 1], sunCol: 0xffc890, fogNear: 30, fogFar: 160, fogCol: warm.getHex() });
      melt.visible = false; out.forEach(p => p.visible = false); fall(0, 0, [0, -40, 0]);
      sun.visible = true; sun.position.set(-20, lerp(-6, 10, easeOut(lt / 5)), -130); sun.lookAt(0, 0, 0);
      cam.position.set(lerp(4.5, 7, k), lerp(2.2, 6.5, k), lerp(9, 14, k)); cam.lookAt(0, lerp(1.2, 2.5, k), -3); return gla; }],
    [56, 57.4, t => { dayIn(); setMode("dial"); hnd.visible = false; static_(t, false); rad.userData.knob.rotation.y = 0;
      cam.position.set(-.25, .58, 1.15); cam.lookAt(.02, .38, .5); return inn; }],
    [57.4, 58.1, t => { flyShot(t, 0); return sky; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 3.6, t1: 8, lines: ["OCTUBRE, 1972"] },
      { t0: 14.2, t1: 19, lines: ["SIN ABRIGO.", "SIN COMIDA."], stagger: 1.0 },
      { t0: 19.8, t1: 25, lines: ["30° BAJO CERO"], accent: true, size: 130 },
      { t0: 25.4, t1: 31, lines: ["NO SE RINDEN"] },
      { t0: 37.6, t1: 43, lines: ["UNA RADIO"] },
      { t0: 44.6, t1: 49, lines: ["SE SUSPENDE", "LA BÚSQUEDA"], accent: true, size: 120 },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "ES SOLO EL COMIENZO."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 56, lines: ["LA SOCIEDAD", "DE LA NIEVE"], accent: true, size: 130, sello: "(2023) · VELA EN NETFLIX", selloT: 53.2 },
      { t0: 56, t1: 58.1, lines: ["¿CONOCÍAS", "ESTA HISTORIA?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Octubre de 1972. Un equipo de rugby de Uruguay viaja a Chile a jugar un partido. Van amigos, familias, risas."],
      [8.2, 12.4, "Pero sobre la cordillera, entre las nubes, el avión baja demasiado pronto."],
      [13.2, 19, "Cuando abren los ojos, están en un glaciar, a más de tres mil metros. Sin abrigo. Sin comida."],
      [19.2, 25, "De noche, el frío llega a treinta grados bajo cero. Se abrazan para no congelarse."],
      [25.2, 31, "Pero no se rinden. Hacen un muro con las maletas. E inventan cómo derretir nieve al sol para tener agua."],
      [31.2, 37, "Se organizan. Los que estudiaban medicina cuidan a los heridos. Y todos miran al cielo… esperando un avión."],
      [37.2, 43, "Entre los asientos encuentran una pequeña radio."],
      [43.2, 49, "Y escuchan la noticia: la búsqueda… se suspende."],
      [49.2, 51, "Y eso… es solo el comienzo."],
      [51.3, 56, "La película es La sociedad de la nieve, de J.A. Bayona. Una historia real. Está en Netflix."],
      [56.1, 58, "¿Conocías esta historia?"],
    ],
    sfx: [[0, "wind"], [0, "prop"], [3, "whoosh"], [3, "hum"], [3.6, "pop"], [8, "whoosh"], [8, "prop"], [8, "wind"], [9.5, "drone"], [10.4, "riser"], [11.2, "heart"], [11.8, "heart"], [12.4, "impact"],
      [13, "wind"], [14.2, "pop"], [15.2, "pop"], [15, "drone"], [19, "whoosh"], [19, "wind"], [19.8, "impact"], [21, "heart"], [22.4, "heart"], [23.8, "heart"], [25, "whoosh"], [25.4, "pop"],
      ...Array.from({ length: 6 }, (_, i) => [25.6 + i * 1.1, "tick"]), [31, "whoosh"], [31, "wind"], [32, "drone"], [37, "whoosh"], [37.6, "pop"], [38.9, "tick"], [39.2, "static"], [41.4, "static"],
      [43, "whoosh"], [43, "static"], [44.6, "impact"], [45.4, "static"], [46.5, "heart"], [47.5, "heart"], [48.3, "riser"], [49, "axe"], [51, "whoosh"], [51.6, "impact"], [51.4, "wind"], [53.2, "pop"], [56, "static"], [57.4, "whoosh"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 12.4 && t < 13) || (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 13 && t < 13.5 ? 1 - (t - 13) / .5 : 0, t >= 51 && t < 51.4 ? 1 - (t - 51) / .4 : 0, t >= 12.0 && t < 12.4 ? (t - 12) / .4 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .3 + Math.max(0, 1 - Math.abs(t - 19.8) * 6) * .15;
      return { scene, camera: cam, dark, flash };
    },
  };
}
