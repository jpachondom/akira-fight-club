// "El final que borraron" — El resplandor · PELÍCULA OCULTA · 58 s · look N64
import { mat, setWorld, TX, tex, box, prism, cone, persona, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["ESE NO ERA", "EL FINAL"], "El final que tú viste de esta película… no era el original."],
  H2: [["EL FINAL QUE", "BORRARON"], "Esta película tenía otro final… y el director lo mandó a destruir."],
  H3: [["CASI NADIE VIO", "ESTE FINAL"], "Muy pocas personas en el mundo vieron el final original de esta película."],
  H4: [["UNA PELOTA", "CAMBIABA TODO"], "Una pelota de tenis cambiaba por completo el final de esta película."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 300);
  const yellowBall = () => new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), mat(0xffffff, { map: tex(16, g => { g.fillStyle = "#d8e23a"; g.fillRect(0, 0, 16, 16); g.strokeStyle = "#f4f4e8"; g.lineWidth = 2; g.beginPath(); g.arc(0, 8, 7, -1.2, 1.2); g.stroke(); g.beginPath(); g.arc(16, 8, 7, 1.9, 4.4); g.stroke(); }), emis: 0x55550a }));
  const label = (txt, w = 64, h = 32, bg = "#c9a440", fg = "#2a1a08", font = "bold 20px sans-serif") => tex(w, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 1); }, h);

  // ================= PASILLO (inicio, loop y match cut) =================
  const cor = new THREE.Scene(); cor.background = new THREE.Color(0x0b0807);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 44), mat(0xffffff, { map: TX.carpet }));
  fl.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 22 : v * 2; }); fl.rotation.x = -Math.PI / 2; fl.position.z = -18; cor.add(fl);
  for (const side of [-1, 1]) {
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(44, 3.4), mat(0xffffff, { map: TX.wall, repeat: 11 })); wl.rotation.y = side * -Math.PI / 2; wl.position.set(side * 2, 1.7, -18); cor.add(wl);
    for (let z = -2; z > -38; z -= 5) { box(cor, .1, 2.3, 1.1, mat(0xffffff, { map: TX.wood }), side * 1.96, 1.15, z); box(cor, .08, .08, .2, mat(0xd8b040), side * 1.9, 1.1, z + .35);
      box(cor, .2, .3, .15, mat(0x000000, { emis: 0xffe0a0 }), side * 1.9, 2.55, z - 2.5); }
  }
  // puerta 237 (a la derecha, cerca de cámara)
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), mat(0xffffff, { map: label("237") })); plate.rotation.y = -Math.PI / 2; plate.position.set(1.9, 1.75, -7); cor.add(plate);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 44), mat(0xd8cdb4)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, -18); cor.add(ceil);
  const g1 = persona("gemela"), g2 = persona("gemela"); g1.position.set(-.3, 0, -24); g2.position.set(.3, 0, -24); cor.add(g1, g2);
  g1.userData.armR.rotation.z = .35; g2.userData.armL.rotation.z = -.35;
  const ball = yellowBall(); cor.add(ball);
  const corLight = (flick, near = false) => setWorld({ amb: flick ? 0x0a0806 : 0x4c4238, sunCol: 0x000000, ptPos: near ? [0, 2.6, -5] : [0, 2.6, -12], ptCol: flick ? 0x000000 : 0xfff0d0, ptFall: .015, fogNear: 3, fogFar: 26, fogCol: 0x0b0807 });
  const rollBall = (lt, z0 = -9, z1 = -3.6) => { const k = easeOut(lt / 3); const z = lerp(z0, z1, k); ball.position.set(.15, .11, z); ball.rotation.x = z * 4; };

  // ================= EXTERIOR HOTEL =================
  const ext = new THREE.Scene(); ext.background = TX.sky;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0xffffff, { map: TX.snow, repeat: 60 })); ground.rotation.x = -Math.PI / 2; ext.add(ground);
  const rockM = mat(0xffffff, { map: TX.rock, repeat: 3 }), capM = mat(0xffffff, { map: TX.snow, repeat: 2 }), pineM = mat(0xffffff, { map: TX.pine, repeat: 2 });
  for (const [x, z, r, h] of [[-60, -120, 40, 55], [-10, -140, 45, 70], [45, -125, 38, 58], [90, -100, 30, 42], [-95, -90, 28, 38]]) { cone(ext, r, h, 7, rockM, x, 0, z); cone(ext, r * .36, h * .36, 7, capM, x, h * .64, z); }
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  for (let i = 0; i < 120; i++) { const x = R(i, 140) - 70, z = 30 - R(i + 99, 150); if (Math.abs(x) > 18 || z > 10) cone(ext, 1.2 + R(i, 1), 4 + R(i + 7, 4), 6, pineM, x, 0, z); }
  const hotel = new THREE.Group(); ext.add(hotel); hotel.position.set(0, 0, -8);
  const roofM = mat(0x3c3f46), snowRoof = mat(0xffffff, { map: TX.snow, repeat: 3 });
  box(hotel, 30, 6, 7, mat(0xffffff, { map: TX.wood, repeat: 4 }), 0, 3, 0); box(hotel, 30.2, 1, 7.2, mat(0xffffff, { map: TX.stone, repeat: 8 }), 0, .5, 0);
  prism(hotel, 31, 4.5, 8, roofM, 0, 6, 0); prism(hotel, 31.5, 1.3, 8.4, snowRoof, 0, 9.2, 0);
  box(hotel, 8, 11, 9, mat(0xffffff, { map: TX.stone, repeat: 4 }), 0, 5.5, 1.5); prism(hotel, 9, 8, 10, roofM, 0, 11, 1.5); prism(hotel, 9.4, 2.2, 10.4, snowRoof, 0, 16.6, 1.5);
  box(hotel, 1.4, 5, 1.4, mat(0xffffff, { map: TX.stone }), 2.5, 16, 1.5); box(hotel, 3, 3.2, .3, mat(0x2a1a10), 0, 1.6, 6.1);
  const wins = [];
  for (const side of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { const m = mat(0x1c2333); const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), m); w.position.set(side * (5.4 + c * 1.25), 2.2 + r * 2.2, 3.52); hotel.add(w); wins.push(m); }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const m = mat(0x1c2333); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), m); w.position.set(-2.4 + c * 2.4, 4 + r * 2.4, 6.02); hotel.add(w); wins.push(m); }
  const setLit = n => wins.forEach((m, i) => m.uniforms.uEmis.value.set((i * 7) % wins.length < n ? 0xffcf70 : 0x000000));
  const snowExt = nieve(ext, 900, [50, 22, 50], 2.6);
  const night = () => setWorld({ amb: 0x6875a0, sunDir: [-.5, -.6, -1], sunCol: 0xb4c2e2, ptCol: 0x000000, fogNear: 20, fogFar: 140, fogCol: 0x4b5f86 });
  // puerta con hacha (plano fugaz)
  const axeSc = new THREE.Scene(); axeSc.background = new THREE.Color(0x120c08);
  box(axeSc, 1.6, 3, .12, mat(0xffffff, { map: TX.wood, repeat: 2 }), 0, 1.5, 0);
  const axe = new THREE.Group(); axeSc.add(axe); axe.position.set(.15, 1.6, .1); axe.rotation.z = .5;
  box(axe, .08, .9, .08, mat(0x6b4423), 0, -.45, .25); box(axe, .42, .25, .04, mat(0xb8bcc4), 0, 0, .08);
  box(axeSc, .14, .4, .03, mat(0x1a0d06), .05, 1.62, .065);

  // ================= CINE 1980 =================
  const cine = new THREE.Scene(); cine.background = new THREE.Color(0x0b0d16);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(0x2a2c33)); street.rotation.x = -Math.PI / 2; cine.add(street);
  box(cine, 12, 9, 2, mat(0xffffff, { map: TX.stone, repeat: 4 }), 0, 4.5, -3);
  box(cine, 7.5, 1.8, 1.4, mat(0x14141a), 0, 4.4, -1.4);
  const sign = box(cine, 6.8, 1.3, .05, mat(0xf2efe4, { emis: 0x9a968c }), 0, 4.4, -.68);
  const bulbs = [];
  for (let i = 0; i < 24; i++) { const x = -3.6 + (i % 12) * .65, y = i < 12 ? 5.3 : 3.5; const m = mat(0x000000, { emis: 0 }); box(cine, .16, .16, .16, m, x, y, -.66); bulbs.push(m); }
  box(cine, 3, 2.6, .1, mat(0x000000, { emis: 0x3a2a10 }), 0, 1.3, -1.95);
  const vert = new THREE.Mesh(new THREE.PlaneGeometry(.9, 3.6), mat(0xffffff, { map: label("CINE", 32, 128, "#b3121b", "#ffe9a8", "bold 26px sans-serif"), emis: 0x552222 }));
  vert.position.set(4.2, 6.8, -1.6); cine.add(vert);
  const titleSign = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.1), mat(0xffffff, { map: label("EL RESPLANDOR", 256, 44, "#f2efe4", "#141414", "bold 30px sans-serif"), emis: 0x9a968c }));
  titleSign.position.set(0, 4.4, -.64); titleSign.visible = false; cine.add(titleSign);

  // ================= HOSPITAL =================
  const hos = new THREE.Scene(); hos.background = new THREE.Color(0xdfe6e8);
  const hroom = new THREE.Mesh(new THREE.BoxGeometry(7, 3.6, 7), mat(0xe9eef0, { side: THREE.BackSide })); hroom.position.y = 1.8; hos.add(hroom);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), mat(0xb9c3c6)); hf.rotation.x = -Math.PI / 2; hf.position.y = .01; hos.add(hf);
  const hwin = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), mat(0x000000, { map: TX.sky, emis: 0xffffff })); hwin.position.set(-1.6, 2, -3.48); hos.add(hwin);
  box(hos, 1.3, .5, 2.2, mat(0xd7dde0), -1, .35, -2.1); box(hos, 1.3, .7, .1, mat(0x9aa4a8), -1, .7, -3.2);
  const mom = persona("esposa"); mom.position.set(-1, -.2, -2.7); mom.rotation.x = -.18; hos.add(mom);
  box(hos, 1.32, .25, 1.6, mat(0xf4f6f7), -1, .72, -1.75); box(hos, .5, .15, .35, mat(0xffffff), -1, .7, -2.95);
    const kid = persona("nino"); kid.position.set(.55, 0, -1.4); kid.rotation.y = -1.3; hos.add(kid);
  kid.userData.armL.rotation.x = -.6; kid.userData.armR.rotation.x = -.6;
  box(hos, .1, 2.4, 1.1, mat(0xbfc8cc), 3.45, 1.2, .4);
  const ger = persona("gerente"); hos.add(ger);
  const flowers = new THREE.Group(); ger.userData.armR.add(flowers); flowers.position.set(0, -.7, .12);
  box(flowers, .05, .35, .05, mat(0x3a7a30), 0, .1, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; box(flowers, .09, .09, .09, mat([0xe23a4a, 0xf2d33a, 0xffffff][i % 3]), Math.cos(a) * .09, .3, Math.sin(a) * .09); }
  const hball = yellowBall(); hos.add(hball);
  const hosLight = () => setWorld({ amb: 0x8e9aa0, sunDir: [.4, -.5, -.6], sunCol: 0xe6eef2, ptPos: [0, 3.2, 0], ptCol: 0x404448, ptFall: .05, fogNear: 6, fogFar: 22, fogCol: 0xdfe6e8 });

  // ================= PROYECTOR / TIJERAS =================
  const pro = new THREE.Scene(); pro.background = new THREE.Color(0x0d0b0a);
  const filmTex = tex(16, g => { g.fillStyle = "#2a1d14"; g.fillRect(0, 0, 16, 64); g.fillStyle = "#e8d9b0"; for (let y = 2; y < 64; y += 6) { g.fillRect(1, y, 2, 3); g.fillRect(13, y, 2, 3); } g.fillStyle = "#7a5a3a"; for (let y = 0; y < 64; y += 16) g.fillRect(4, y + 2, 8, 12); }, 64);
  const proj = new THREE.Group(); pro.add(proj); proj.position.set(-.6, 1, -1.5);
  box(proj, 1.2, .8, .7, mat(0x3a3d42), 0, 0, 0);
  const reel1 = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .08, 12), mat(0x8a8f96)); reel1.rotation.x = Math.PI / 2; reel1.position.set(-.35, .85, 0); proj.add(reel1);
  const reel2 = reel1.clone(); reel2.position.set(.45, .85, 0); proj.add(reel2);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .4, 10), mat(0x1a1a1a)); lens.rotation.z = Math.PI / 2; lens.position.set(.8, 0, 0); proj.add(lens);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(4, .6), mat(0x000000, { emis: 0x4a4030, side: THREE.DoubleSide })); beam.position.set(2.9, 0, 0); proj.add(beam);
  box(pro, 4, .1, 2, mat(0xffffff, { map: TX.wood }), .4, .5, -1.2);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(.16, 1.6), mat(0xffffff, { map: filmTex, side: THREE.DoubleSide })); strip.position.set(.9, 1.25, -.6); pro.add(strip);
  const sc = new THREE.Group(); pro.add(sc); sc.position.set(.9, 1.2, -.4);
  const bladeA = box(sc, .55, .05, .02, mat(0xc4c8cf), .25, 0, .02), bladeB = box(sc, .55, .05, .02, mat(0xc4c8cf), .25, 0, -.02);
  const pivotA = new THREE.Group(), pivotB = new THREE.Group(); sc.add(pivotA, pivotB); pivotA.add(bladeA); pivotB.add(bladeB);
  box(pivotA, .16, .12, .03, mat(0x111111), -.1, 0, .02); box(pivotB, .16, .12, .03, mat(0x111111), -.1, 0, -.02);
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(.35, .3, .6, 10, 1, true), mat(0x6b6f75, { side: THREE.DoubleSide })); bin.position.set(.9, .3, .4); pro.add(bin);
  const pieces = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.16, .22), mat(0xffffff, { map: filmTex, side: THREE.DoubleSide })); pro.add(p); pieces.push(p); }
  const proLight = () => setWorld({ amb: 0x6a5a4a, sunDir: [-.3, -.8, -.4], sunCol: 0xb0a080, ptPos: [.9, 2.0, .6], ptCol: 0xffd9a0, ptFall: .15, fogNear: 4, fogFar: 14, fogCol: 0x0d0b0a });

  // ================= ARCHIVO =================
  const arc = new THREE.Scene(); arc.background = new THREE.Color(0x0e0c0a);
  box(arc, 4, .1, 3, mat(0xffffff, { map: TX.wood, repeat: 2 }), 0, .95, 0);
  const boxM = mat(0xb89a6a); box(arc, 1.4, .35, 1, boxM, 0, 1.18, 0); const lid = box(arc, 1.45, .06, 1.05, boxM, 0, 1.55, -.55); lid.rotation.x = -1.2;
  const polTex = i => tex(32, g => { g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 32, 38); g.fillStyle = ["#9a8a70", "#8c9aa0", "#a09080"][i]; g.fillRect(3, 3, 26, 26); g.fillStyle = "#5a4a3a"; g.fillRect(8 + i * 4, 10, 6, 15); g.fillRect(18 - i * 2, 14, 5, 11); }, 38);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.32, .38), mat(0xffffff, { map: polTex(i), sepia: .5 })); p.rotation.x = -Math.PI / 2; p.rotation.z = (i - 1) * .25; p.position.set(-.35 + i * .36, 1.37 + i * .002, .05 + (i % 2) * .12); arc.add(p); }
  const fstrip = new THREE.Mesh(new THREE.PlaneGeometry(.14, .9), mat(0xffffff, { map: filmTex })); fstrip.rotation.x = -Math.PI / 2; fstrip.rotation.z = 1.2; fstrip.position.set(.2, 1.39, -.25); arc.add(fstrip);
  const arcLight = () => setWorld({ amb: 0x2a241e, sunCol: 0x000000, ptPos: [0, 2.4, .2], ptCol: 0xffe0a8, ptFall: .5, fogNear: 3, fogFar: 10, fogCol: 0x0e0c0a });

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => { corLight(t > 1.6 && Math.floor(t * 14) % 3 === 0, true); rollBall(t); cam.position.set(0, .75, -1.0); cam.lookAt(.1, .3, -8); return cor; }],
    [3, 8, t => { const lt = t - 3; setWorld({ amb: 0x3a3c50, sunDir: [0, -.5, -1], sunCol: 0x50566a, ptPos: [0, 4, 2], ptCol: 0xffe0a0, ptFall: .02, fogNear: 10, fogFar: 40, fogCol: 0x0b0d16 });
      bulbs.forEach((m, i) => m.uniforms.uEmis.value.set((i + Math.floor(t * 6)) % 3 ? 0xffd27a : 0x5a3a10)); titleSign.visible = false;
      const k = easeInOut(lt / 5); cam.position.set(lerp(-2, 1, k), lerp(1.6, 2.4, k), lerp(14, 11.5, k)); cam.lookAt(0, 4.6, -1); return cine; }],
    [8, 10.2, t => { night(); snowExt(t, 1, [0, 0, 14]); setLit(6); const k = easeInOut((t - 8) / 2.2); cam.position.set(lerp(-6, -3, k), 4, lerp(30, 26, k)); cam.lookAt(0, 7, -8); return ext; }],
    [10.2, 11.4, t => { setWorld({ amb: 0x8a7056, sunDir: [-.3, -.4, -1], sunCol: 0x7a6a5a, ptPos: [.5, 2.2, 1.8], ptCol: 0xffc080, ptFall: .08, fogNear: 4, fogFar: 12, fogCol: 0x120c08 });
      const k = (t - 10.2) / 1.2; cam.position.set(.5, 1.7, lerp(3.4, 2.9, k)); cam.lookAt(.1, 1.55, 0); return axeSc; }],
    [11.4, 14, t => { hosLight(); ger.visible = false; hball.visible = false; const k = easeInOut((t - 11.4) / 2.6);
      cam.position.set(lerp(1.2, .9, k), 1.9, lerp(2.6, 2.2, k)); cam.lookAt(-.4, 1, -2); return hos; }],
    [14, 19, t => { const lt = t - 14; hosLight(); ger.visible = true; hball.visible = false;
      const w = easeInOut(prog(lt, 1.4, 2.4)); ger.position.set(lerp(3.3, 1.6, w), 0, lerp(.4, -.4, w)); ger.rotation.y = -1.25;
      ger.userData.armR.rotation.x = -.5; ger.userData.armL.rotation.x = Math.sin(lt * 5) * .2 * (1 - w);
      ger.userData.armR.rotation.x = -.5 + Math.sin(lt * 5) * .1 * (1 - w);
      mom.userData.head.rotation.y = lerp(0, .6, prog(lt, 1.6, 1)); kid.userData.head.rotation.y = lerp(0, -.8, prog(lt, 1.8, 1));
      const k = easeInOut(lt / 5); cam.position.set(lerp(.1, .5, k), lerp(2.0, 1.9, k), lerp(4.4, 3.8, k)); cam.lookAt(.5, 1.05, -1.4); return hos; }],
    [19, 25, t => { const lt = t - 19; hosLight(); ger.visible = true; ger.position.set(1.6, 0, -.4); ger.rotation.y = -1.25; ger.userData.face(lt > 1.2 ? "smile" : "neutral");
      ger.userData.head.rotation.y = Math.sin(lt * 1.5) * .08;
      if (lt < 3.2) { const k = easeInOut(lt / 3.2); cam.position.set(lerp(-.2, .1, k), 1.75, lerp(-.6, -.2, k)); cam.lookAt(1.6, 1.85, -.4); }
      else { const k = easeInOut((lt - 3.2) / 2.8); cam.position.set(.7, 1.5, lerp(-.6, -.9, k)); cam.lookAt(-1, 1.45, -2.6); mom.userData.head.rotation.y = .6; }
      return hos; }],
    [25, 30, t => { const lt = t - 25; corLight(false); ball.position.set(0, -5, 0);
      const k = easeInOut(lt / 5); cam.position.set(0, 1.5, lerp(-2, -9, k)); cam.lookAt(0, 1.2, -24); return cor; }],
    [30, 35, t => { const lt = t - 30; hosLight(); ger.visible = true; ger.position.set(1.6, 0, -.4); ger.rotation.y = -1.25;
      const throwK = prog(lt, 1.8, .4); ger.userData.armR.rotation.x = lerp(-.3, -1.6, easeOut(throwK)) * (throwK > 0 ? 1 : 0) - (throwK > 0 ? 0 : .3);
      const f = prog(lt, 2.1, 2.4); hball.visible = f > 0;
      const a = [1.4, 1.4, -.25], b = [.6, 1.05, -1.2];
      hball.position.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f) + Math.sin(f * Math.PI) * .5, lerp(a[2], b[2], f)); hball.rotation.y = lt * 3;
      kid.userData.armL.rotation.x = lerp(-.6, -1.3, prog(lt, 3.8, .5)); kid.userData.armR.rotation.x = kid.userData.armL.rotation.x;
      const k = easeInOut(lt / 5); cam.position.set(lerp(-1.6, -1.4, k), 1.7, lerp(1.9, 1.6, k)); cam.lookAt(lerp(1.0, .7, k), 1.15, -.9); return hos; }],
    [35, 37.6, t => { const lt = t - 35; hosLight(); hball.visible = true; hball.position.set(.6, 1.05, -1.2); hball.rotation.y = lt * .3;
      kid.userData.armL.rotation.x = -1.3; kid.userData.armR.rotation.x = -1.3;
      cam.position.set(lerp(-.25, -.15, lt / 2.6), 1.35, lerp(-.85, -1.0, lt / 2.6)); cam.lookAt(.6, 1.1, -1.25); return hos; }],
    [37.6, 40, t => { const lt = t - 37.6; corLight(false, true); rollBall(lt, -11, -6.9);
      cam.position.set(-.6, .9, -4.4); cam.lookAt(.6, .55, -7.0); return cor; }],
    [40, 42, t => cor],
    [42, 47, t => { const lt = t - 42; proLight(); reel1.rotation.y = lt * 3; reel2.rotation.y = lt * 3;
      const cut = Math.floor(lt / 1.1), ph = (lt % 1.1) / 1.1; const open = ph < .5 ? lerp(.5, 0, ph * 2) : lerp(0, .5, (ph - .5) * 2);
      pivotA.rotation.z = open / 2; pivotB.rotation.z = -open / 2;
      pieces.forEach((p, i) => { const tc = i * 1.1 + .55; const f = clamp((lt - tc) / .8); p.visible = lt > tc; p.position.set(.9 + Math.sin(i) * .1, lerp(1.1, .35, f * f), lerp(-.5, .4, f)); p.rotation.set(f * 3 + i, f * 2, i); });
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.7, 1.45, k), lerp(1.5, 1.4, k), lerp(.9, .7, k)); cam.lookAt(.9, 1.05, -.4); return pro; }],
    [47, 50, t => { const lt = t - 47; arcLight(); const k = easeInOut(lt / 3); cam.position.set(lerp(.3, 0, k), lerp(2.6, 2.2, k), lerp(1.3, .9, k)); cam.lookAt(0, 1.3, 0); return arc; }],
    [50, 55, t => { const lt = t - 50; night(); snowExt(t, .6, [0, 0, 14]); setLit(Math.min(25, 8 + Math.floor(lt * 5)));
      const k = easeInOut(lt / 5); cam.position.set(0, lerp(4.5, 6, k), lerp(14, 34, k)); cam.lookAt(0, lerp(7, 9, k), -8); return ext; }],
    [55, 58, t => { const lt = t - 55; corLight(lt > 1.6 && Math.floor(t * 14) % 3 === 0, true); rollBall(lt); cam.position.set(0, .75, -1.0); cam.lookAt(.1, .3, -8); return cor; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 3.4, t1: 8, lines: ["MAYO", "DE 1980"] },
      { t0: 11.6, t1: 14, lines: ["UN HOSPITAL"] },
      { t0: 20.4, t1: 25, lines: ["“NADA RARO”"] },
      { t0: 27, t1: 30, lines: ["NUNCA", "APARECIÓ"] },
      { t0: 36, t1: 40, lines: ["LA MISMA", "PELOTA"], accent: true, size: 130 },
      { t0: 40.2, t1: 42, lines: ["EL GERENTE", "SABÍA TODO."], center: true, stagger: .5, size: 110 },
      { t0: 44, t1: 47, lines: ["CORTADA", "Y DESTRUIDA"] },
      { t0: 50.6, t1: 55, lines: ["EL RESPLANDOR"], accent: true, size: 140, sello: "(1980) · VELA EN HBO MAX", selloT: 52 },
      { t0: 55.2, t1: 58, lines: ["¿LO HABRÍAS", "DEJADO?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Mayo de 1980. Se estrena en Estados Unidos… con una escena final que hoy casi nadie conoce."],
      [8.2, 14, "Después de todo el terror, la película no terminaba en la nieve. Terminaba en un hospital."],
      [14.2, 19, "La madre y su hijo se están recuperando. Entonces entra el gerente del hotel… con flores."],
      [19.2, 25, "Les dice que la policía revisó el hotel entero… y que no encontraron nada raro."],
      [25.2, 30, "Y que el cuerpo de su esposo… nunca apareció."],
      [30.2, 35, "Antes de irse, saca algo del bolsillo… y se lo lanza al niño."],
      [35.2, 40, "Una pelota de tenis amarilla. La misma que, en la película, lo llevó hasta la habitación 237."],
      [40.2, 42, "O sea… el gerente sabía todo."],
      [42.2, 47, "A los pocos días, el director mandó a cortar la escena de las copias que estaban en los cines… y ordenó destruirla."],
      [47.2, 50, "Hoy solo quedan unas fotos y unos trozos de película en su archivo."],
      [50.2, 55, "La película es El resplandor, de Stanley Kubrick. La puedes ver en HBO Max."],
      [55.2, 58, "¿Tú habrías dejado ese final?"],
    ],
    sfx: [[0, "drone"], [0, "heart"], [1.0, "heart"], [3, "whoosh"], [3, "wind"], [3.4, "pop"], [6, "drone"], [8, "whoosh"], [8, "wind"],
      [10.2, "impact"], [11.4, "whoosh"], [11.6, "pop"], [14, "whoosh"], [15.4, "tick"], [19, "whoosh"], [20.4, "pop"], [24, "drone"],
      [25, "whoosh"], [25, "wind"], [27, "impact"], [28.5, "heart"], [29.3, "heart"], [30, "whoosh"], [31.8, "riser"], [32.1, "whoosh"], [33.8, "heart"],
      [35, "whoosh"], [36, "impact"], [37.6, "whoosh"], [38.5, "heart"], [39.1, "heart"], [39.6, "heart"], [40, "axe"], [42, "whoosh"], [42, "drone"],
      ...Array.from({ length: 5 }, (_, i) => [42.55 + i * 1.1, "type"]), ...Array.from({ length: 40 }, (_, i) => [42 + i * .12, "tick"]),
      [44, "pop"], [47, "whoosh"], [50, "whoosh"], [50, "wind"], [50.6, "impact"], [52, "pop"], [55, "whoosh"], [55.2, "pop"], [55.5, "heart"], [56.5, "heart"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = 0;
      if (t >= 40 && t < 42) dark = 1;
      dark = Math.max(dark, t >= 10.9 && t < 11.4 ? (t - 10.9) / .5 : 0, t >= 11.4 && t < 11.8 ? 1 - (t - 11.4) / .4 : 0, t >= 42 && t < 42.3 ? 1 - (t - 42) / .3 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 50.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 36) * 6) * .25;
      return { scene, camera: cam, dark, flash };
    },
  };
}
