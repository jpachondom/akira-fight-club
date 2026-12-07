// Teaser "Casi nadie vio esta película" — Coherence (2013) · ~58 s · look N64 nocturno
import { mat, setWorld, tex, box, prism, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["CASI NADIE VIO", "ESTA PELÍCULA"], "Casi nadie vio esta película. Y empieza con una cena… la noche que pasa un cometa."],
  H2: [["SE CORTÓ LA LUZ", "MENOS EN UNA CASA"], "Se corta la luz en todo el barrio… menos en una casa."],
  H3: [["LOS ACTORES", "NO TENÍAN GUION"], "Los actores no tenían guion. Cada noche recibían una nota… y no sabían qué iba a pasar."],
  H4: [["¿IRÍAS A", "ESA CASA?"], "Se corta la luz. Solo una casa de la calle sigue prendida. ¿Irías a ver?"],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .3; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const BLUE = 0x4ab8ff, WARM = 0xffd27a;

  // ---------- texturas ----------
  const sky = (comet) => tex(64, (g, s, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#070b22"); gr.addColorStop(.6, "#1c2654"); gr.addColorStop(1, "#3a3a6a"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "#dfe8ff"; for (let i = 0; i < 46; i++) g.fillRect(R(i, 64) | 0, R(i + 40, 80) | 0, 1, 1);
    if (comet) { // cometa: cabeza brillante arriba a la derecha, cola hacia abajo a la izquierda
      g.save(); g.translate(46, 26); g.rotate(-2.3);
      const tg = g.createLinearGradient(0, 0, 0, 30); tg.addColorStop(0, "rgba(220,245,255,.9)"); tg.addColorStop(1, "rgba(120,200,255,0)");
      g.fillStyle = tg; g.beginPath(); g.moveTo(-1.5, 0); g.lineTo(1.5, 0); g.lineTo(5, 30); g.lineTo(-5, 30); g.closePath(); g.fill(); g.restore();
      g.fillStyle = "rgba(170,230,255,.5)"; g.fillRect(44, 24, 5, 5); g.fillStyle = "#ffffff"; g.fillRect(45, 25, 3, 3);
    }
  }, 128);
  const skyC = sky(true), skyN = sky(false);
  const grassT = tex(16, g => { g.fillStyle = "#3e6a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#2e5a2e"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 2); });
  const roadT = tex(32, g => { g.fillStyle = "#5a5c66"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#4c4e58"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32), R(i + 11, 32), 2, 2); g.fillStyle = "#d8d0a0"; g.fillRect(15, 2, 2, 12); });
  const sideT = tex(16, g => { g.fillStyle = "#a8a49c"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#8a867e"; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); });
  const sidingT = c => tex(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(0,0,0,.14)"; for (let y = 0; y < 32; y += 4) g.fillRect(0, y, 32, 1); });
  const roofT = tex(16, g => { g.fillStyle = "#4a3a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#3a2c2c"; for (let y = 0; y < 16; y += 3) g.fillRect(0, y, 16, 1); });
  const wallT = tex(32, g => { g.fillStyle = "#e0cfae"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d2bf9c"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); g.fillStyle = "#7a5a3a"; g.fillRect(0, 26, 32, 6); });
  const floorT = tex(32, g => { for (let y = 0; y < 32; y += 4) { g.fillStyle = y % 8 ? "#9a6e44" : "#8a6038"; g.fillRect(0, y, 32, 4); g.fillStyle = "#5a3a20"; g.fillRect(0, y, 32, 1); } });
  const clothT = tex(16, g => { g.fillStyle = "#f2eee4"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#e2dccc"; g.fillRect(0, 7, 16, 1); });
  const winNightT = tex(16, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1030"); gr.addColorStop(1, "#2a3060"); g.fillStyle = gr; g.fillRect(0, 0, s, h); g.fillStyle = "#c8d8ff"; g.fillRect(11, 3, 1, 1); g.fillRect(4, 6, 1, 1); });
  const screen = (cracked, signal) => tex(32, (g, s, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a4ab8"); gr.addColorStop(1, "#8a4ab0"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "#ffffff"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("21:47", 16, 20);
    g.font = "4px sans-serif"; g.fillText(signal ? "" : "SIN SEÑAL", 16, 27);
    for (let i = 0; i < 4; i++) { g.fillStyle = signal || i === 0 ? "#ffffff" : "rgba(255,255,255,.3)"; g.fillRect(23 + i * 2, 5 - i, 1, 2 + i); }
    if (cracked) { g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 1; const cx = 21, cy = 40;
      for (let i = 0; i < 9; i++) { const a = i * .73 + .2; let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += Math.cos(a + R(i * 4 + k, .8) - .4) * (5 + R(i + k, 5)); y += Math.sin(a + R(i * 3 + k, .8) - .4) * (5 + R(i + k + 2, 5)); g.lineTo(x, y); } g.stroke(); }
      g.fillStyle = "#ffffff"; g.fillRect(cx - 1, cy - 1, 3, 3); }
  }, 64);
  const scrOK = screen(false, true), scrCrack = screen(true, false);
  const photoFront = (k, i) => tex(32, (g, s, h) => {
    g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, s, h); g.fillStyle = ["#5a6a8a", "#7a6a5a", "#4a6a6a", "#8a7a6a"][i % 4]; g.fillRect(3, 3, 26, 26);
    const P = { em: ["#1a120c", "#2a2a34"], kevin: ["#3a2a1a", "#5a6a7a"], mike: ["#5a4a3a", "#7a3a30"], lee: ["#e0c080", "#d8c49a"], hugh: ["#2a2018", "#4a6a4a"], beth: ["#8a3a1a", "#a03a5a"], amir: ["#141010", "#c8c0b0"], laurie: ["#6a4a2a", "#6a8ac0"] }[k];
    g.fillStyle = P[1]; g.fillRect(8, 21, 16, 8); g.fillStyle = k === "amir" ? "#a8744e" : "#e0ad86"; g.fillRect(11, 9, 10, 12);
    g.fillStyle = P[0]; g.fillRect(10, 7, 12, 4); if (["em", "lee", "beth", "laurie"].includes(k)) { g.fillRect(9, 9, 2, 12); g.fillRect(21, 9, 2, 12); }
    g.fillStyle = "#222"; g.fillRect(13, 13, 2, 2); g.fillRect(17, 13, 2, 2);
  }, 38);
  const photoBack = n => tex(32, (g, s, h) => { g.fillStyle = "#ece6d8"; g.fillRect(0, 0, s, h); g.strokeStyle = "#1a1a50"; g.lineWidth = 2.2; g.font = "bold 22px serif"; g.fillStyle = "#1a1a60"; g.textAlign = "center"; g.fillText(String(n), 16, 27); }, 38);
  const cardboardT = tex(16, g => { g.fillStyle = "#b89064"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#a07c54"; g.fillRect(0, 7, 16, 2); });

  // ================= CALLE =================
  const street = new THREE.Scene(); street.background = skyC;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat(0xffffff, { map: grassT, repeat: 60 })); ground.rotation.x = -Math.PI / 2; street.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 90), mat(0xffffff, { map: roadT, repeat: 1 })); road.material.uniforms.uRepeat.value = 1; road.rotation.x = -Math.PI / 2; road.position.set(0, .02, -10); street.add(road);
  road.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 15; }); road.geometry.attributes.uv.needsUpdate = true;
  for (const x of [-4, 4]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(2, 90), mat(0xffffff, { map: sideT, repeat: 1 })); sw.rotation.x = -Math.PI / 2; sw.position.set(x, .04, -10); street.add(sw);
    sw.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 45 : v; }); sw.geometry.attributes.uv.needsUpdate = true; }
  const houses = [];
  function casa(col, w = 6.4, lit = null) {
    const g = new THREE.Group(); const wm = mat(0xffffff, { map: sidingT(col) });
    box(g, w, 3, 5, wm, 0, 1.5, 0); prism(g, w + .6, 1.7, 5.6, mat(0xffffff, { map: roofT }), 0, 3, 0);
    const winM = lit || mat(0x1c2234);
    for (const x of [-w * .27, w * .27]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), winM); p.position.set(x, 1.7, 2.52); g.add(p); box(g, 1.36, .1, .08, mat(0xf0f0f0), x, 1.15, 2.53); }
    const door = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.9), mat(0x5a3a28)); door.position.set(0, .95, 2.52); g.add(door);
    const porch = box(g, .16, .16, .1, lit ? glow(0xfff0c0) : mat(0x2a2a2a), .72, 2.2, 2.56);
    box(g, 1.6, .2, 1.2, mat(0x9a948a), 0, .1, 3.1);
    g.userData = { winM, porch }; street.add(g); houses.push(g); return g;
  }
  const cols = ["#c8c0a8", "#a8b8c8", "#d8c8b0", "#b8c8a8", "#d0b8a8", "#c0c0c8", "#c8b890", "#a8b0b8", "#d8d0c0", "#b8a898"];
  const L = [[-10, 14], [-10, 2], [-10, -10], [-10, -22], [-10, -34]], Rr = [[10, 14], [10, 2], [10, -10], [10, -22], [10, -34]];
  L.forEach(([x, z], i) => { const h = casa(cols[i]); h.position.set(x, 0, z); h.rotation.y = Math.PI / 2; });
  Rr.forEach(([x, z], i) => { const h = casa(cols[i + 5]); h.position.set(x, 0, z); h.rotation.y = -Math.PI / 2; });
  const ours = houses[1]; // casa de la cena (izquierda, z=2)
  const litWin = glow(WARM);
  const endH = casa("#d8d0bc", 8, litWin); endH.position.set(0, 0, -46); endH.scale.setScalar(1.15);
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (14 + R(i, 4)), z = 16 - i * 4.4; cone(street, 1.4, 4 + R(i, 2), 6, mat(0x1e3a26), x, 0, z); box(street, .3, 1, .3, mat(0x3a2a1a), x, .5, z); }
  const lamps = []; for (const z of [8, -6, -20, -34]) for (const x of [-5.2, 5.2]) { box(street, .14, 4, .14, mat(0x3a3a40), x, 2, z); const hd = box(street, .5, .2, .5, glow(0xffe6a8), x - Math.sign(x) * .25, 4, z); lamps.push(hd); }
  const sCast = {}; for (const k of ["em", "kevin", "mike", "lee", "hugh", "beth", "amir", "laurie"]) { sCast[k] = persona(k); street.add(sCast[k]); sCast[k].visible = false; }
  const stick = (p, on = true) => { if (!p.userData.stick) { const s = box(p.userData.armR, .06, .34, .06, glow(BLUE), 0, -.72, .08); p.userData.stick = s; } p.userData.stick.visible = on; };
  const streetLit = all => {
    street.background = skyC;
    houses.forEach(h => { if (h === endH) return; h.userData.winM.uniforms.uEmis.value.set(all ? WARM : 0x000000); h.userData.porch.material.uniforms.uEmis.value.set(all ? 0xfff0c0 : 0); });
    lamps.forEach(l => l.material.uniforms.uEmis.value.set(all ? 0xffe6a8 : 0));
    setWorld({ amb: all ? 0xa0a8cc : 0x8088b4, sunDir: [.5, -1, .3], sunCol: all ? 0x9aa8d4 : 0x8494c4, ptPos: [0, 3, -42], ptCol: 0xffc880, ptFall: .12, fogNear: 22, fogFar: 110, fogCol: 0x161c3a });
  };
  const castOff = () => Object.values(sCast).forEach(p => p.visible = false);
  const hookShot = lt => { streetLit(false); castOff(); litWin.uniforms.uEmis.value.set(WARM); const k = easeInOut(lt / 3);
    cam.position.set(lerp(.5, .3, k), lerp(1.9, 2.0, k), lerp(-4, -9, k)); cam.lookAt(0, 3.4, -46); };

  // ================= CELULAR =================
  const phoneS = new THREE.Scene(); phoneS.background = new THREE.Color(0x0a0c18);
  const phone = new THREE.Group(); phoneS.add(phone);
  box(phone, .72, 1.42, .08, mat(0x16161c), 0, 0, 0);
  const scrM = mat(0x000000, { map: scrOK, emis: 0xffffff }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.64, 1.3), scrM); scr.position.z = .045; phone.add(scr);
  const skinM = mat(0xe0ad86); box(phone, .9, .5, .2, skinM, .1, -.72, -.08); box(phone, .14, .5, .14, skinM, -.42, -.25, .02); box(phone, .1, .32, .12, skinM, .42, -.15, .0);
  const coatSleeve = box(phone, .7, .6, .5, mat(0x2a2a34), .25, -1.15, -.15);
  const bokeh = []; for (let i = 0; i < 10; i++) bokeh.push(box(phoneS, .25, .25, .02, glow([0xffc870, 0xff6a50, 0xfff0d0][i % 3]), -3 + R(i, 6), -1.5 + R(i + 5, 3.5), -6 - R(i, 3)));
  const phoneLight = () => setWorld({ amb: 0x8a86a0, sunDir: [0, -.2, -1], sunCol: 0x9aa0d0, ptPos: [0, 0, 1], ptCol: 0x6a6ac0, ptFall: .5, fogNear: 4, fogFar: 14, fogCol: 0x0a0c18 });

  // ================= COMEDOR =================
  const dine = new THREE.Scene(); dine.background = new THREE.Color(0x0a0806);
  const droom = new THREE.Mesh(roomGeo(10, 3.4, 8), mat(0xffffff, { map: wallT, repeat: 4 })); droom.position.y = 1.7; dine.add(droom);
  const dfl = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), mat(0xffffff, { map: floorT, repeat: 6 })); dfl.rotation.x = -Math.PI / 2; dfl.position.y = .01; dine.add(dfl);
  const dwin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), mat(0x000000, { map: winNightT, emis: 0xffffff })); dwin.position.set(0, 1.8, -3.97); dine.add(dwin);
  box(dine, 2.6, .1, .1, mat(0xf0f0f0), 0, 1.02, -3.95);
  box(dine, 4.8, .1, 1.7, mat(0xc8c0b0, { map: clothT, repeat: 3 }), 0, .8, 0);
  for (const [x, z] of [[-2.2, -.7], [2.2, -.7], [-2.2, .7], [2.2, .7]]) box(dine, .1, .78, .1, mat(0x5a3a20), x, .39, z);
  const lampM = glow(0xffe0a0); box(dine, .02, .9, .02, mat(0x202020), 0, 2.95, 0); cone(dine, .45, .4, 8, mat(0x3a3020), 0, 2.2, 0); const bulb = box(dine, .22, .12, .22, lampM, 0, 2.22, 0);
  const SEATS = { em: [-1.65, 1.05], kevin: [-.55, 1.05], hugh: [.55, 1.05], beth: [1.65, 1.05], mike: [-1.65, -1.05], lee: [-.55, -1.05], amir: [.55, -1.05], laurie: [1.65, -1.05] };
  const dCast = {};
  for (const [k, [x, z]] of Object.entries(SEATS)) { const p = persona(k); dine.add(p); p.position.set(x, -.38, z); look(p, x, 0); p.userData.seat = [x, z]; dCast[k] = p;
    const ch = box(dine, .6, 1.1, .1, mat(0x6a4a2a), x, .55, z + Math.sign(z) * .3);
    box(dine, .3, .02, .3, mat(0xf8f8f8), x, .86, z * .55);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.05, .03, .2, 6), mat(0xffffff, { emis: 0x4a0a14 })); gl.position.set(x + .25, .96, z * .5); dine.add(gl); }
  const bump = box(dCast.hugh.userData.head, .12, .08, .04, mat(0xb02020, { emis: 0x300000 }), .08, .38, .18); bump.visible = false;
  const candles = []; for (const x of [-2.0, 2.0]) { box(dine, .08, .3, .08, mat(0xf4f0e0), x, 1.0, 0); candles.push(box(dine, .05, .09, .05, glow(0xffb040), x, 1.2, 0)); }
  const sticks = []; for (let i = 0; i < 5; i++) { const s = box(dine, .05, .02, .34, glow(BLUE), -1.8 + i * .9, .87, (i % 2 ? .35 : -.35)); s.rotation.y = R(i, 2); sticks.push(s); }
  const cbox = new THREE.Group(); dine.add(cbox); const cbM = mat(0xffffff, { map: cardboardT });
  box(cbox, .7, .04, .5, cbM, 0, 0, 0); box(cbox, .7, .3, .04, cbM, 0, .15, .25); box(cbox, .7, .3, .04, cbM, 0, .15, -.25); box(cbox, .04, .3, .5, cbM, .35, .15, 0); box(cbox, .04, .3, .5, cbM, -.35, .15, 0);
  const paddle = new THREE.Group(); cbox.add(paddle); const pad = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .03, 10), mat(0xc02020)); paddle.add(pad); box(paddle, .06, .03, .2, mat(0x8a5a30), 0, 0, .24); paddle.position.set(.12, .08, -.05); paddle.rotation.y = .6;
  const photos = Object.keys(SEATS).map((k, i) => { const g = new THREE.Group(); dine.add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.32, .38), mat(0xffffff, { map: photoFront(k, i) })); f.rotation.x = -Math.PI / 2; g.add(f);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(.32, .38), mat(0xffffff, { map: photoBack(i + 1) })); b.rotation.x = Math.PI / 2; b.rotation.z = Math.PI; b.position.y = -.002; g.add(b);
    g.userData.base = [-.95 + (i % 4) * .5 + R(i, .12), .866, i < 4 ? -.28 : .28, R(i + 3, .5) - .25]; return g; });
  const dineOn = () => { lampM.uniforms.uEmis.value.set(0xffe0a0); candles.forEach(c => c.parent && (c.visible = false)); sticks.forEach(s => s.visible = false);
    setWorld({ amb: 0xb0a090, sunDir: [.2, -1, .3], sunCol: 0xffe2c0, ptPos: [0, 2.1, 0], ptCol: 0xffd0a0, ptFall: .06, fogNear: 6, fogFar: 22, fogCol: 0x1a1410 }); };
  const dineOff = () => { lampM.uniforms.uEmis.value.set(0x000000); candles.forEach(c => c.visible = true); sticks.forEach(s => s.visible = true);
    setWorld({ amb: 0x7c84b0, sunDir: [.2, -1, .3], sunCol: 0x404a80, ptPos: [0, 1.6, 0], ptCol: 0xffb070, ptFall: .1, fogNear: 4, fogFar: 15, fogCol: 0x06070e }); };
  const seatAll = () => { for (const p of Object.values(dCast)) { const [x, z] = p.userData.seat; p.position.set(x, -.38, z); look(p, x, 0); p.userData.head.rotation.set(0, 0, 0); still(p); p.visible = true; } };
  const showBox = (on, open = false) => { cbox.visible = on; photos.forEach(p => p.visible = open); };

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => { hookShot(t); return street; }],
    [3, 8, t => { const lt = t - 3; streetLit(true); castOff(); litWin.uniforms.uEmis.value.set(WARM);
      const em = sCast.em, kv = sCast.kevin; em.visible = kv.visible = true; stick(em, false); stick(kv, false);
      const w = easeInOut(prog(lt, 0, 4.6));
      em.position.set(lerp(-3.4, -6.2, w), 0, lerp(7.5, 3.0, w)); kv.position.set(lerp(-2.6, -5.6, w), 0, lerp(8.6, 4.0, w)); look(em, -7.4, 2); look(kv, -7.4, 2); walk(em, lt, 4.4); walk(kv, lt + .7, 4.4);
      em.userData.armR.rotation.x = -.9; // el celular en la mano
      setWorld({ ptPos: [-5.5, 2.6, 3.5], ptCol: 0xffd8a0, ptFall: .12 });
      const k = easeInOut(lt / 5); cam.position.set(lerp(-7.0, -7.2, k), lerp(2.1, 2.0, k), lerp(-.6, -1.2, k)); cam.lookAt(lerp(-3.2, -4.2, k), 1.7, 6.5); return street; }],
    [8, 13, t => { const lt = t - 8; phoneLight(); const c = lt > 2.4; scrM.uniforms.map.value = c ? scrCrack : scrOK;
      phone.position.set(0, -.1, 0); phone.rotation.set(-.15, .25 + Math.sin(lt * .7) * .03, .04 + (c ? Math.sin(Math.min(lt - 2.4, .3) * 60) * .02 * (1 - prog(lt, 2.4, .3)) : 0));
      bokeh.forEach((b, i) => { b.position.x = -3 + R(i, 6) + lt * .25; });
      const k = easeInOut(lt / 5); cam.position.set(lerp(.5, .2, k), lerp(.5, .3, k), lerp(2.9, 2.2, k)); cam.lookAt(0, -.1, 0); return phoneS; }],
    [13, 18.3, t => { const lt = t - 13; dineOn(); seatAll(); showBox(false); bump.visible = false;
      Object.values(dCast).forEach((p, i) => { p.userData.face(Math.sin(t * 1.3 + i * 1.7) > .1 ? "grin" : "smile"); p.userData.head.rotation.y = Math.sin(t * .9 + i) * .35; if (i % 3 === 0) p.userData.armR.rotation.x = -.9 - Math.sin(t * 2 + i) * .25; });
      const k = easeInOut(lt / 5.3); cam.position.set(lerp(4.8, 4.4, k), lerp(2.5, 2.3, k), lerp(.4, .2, k)); cam.lookAt(-1.2, .8, 0); return dine; }],
    [18.3, 24, t => { const lt = t - 18.3; dineOff(); seatAll(); showBox(false);
      const fl = (Math.sin(t * 23) + Math.sin(t * 37)) * .03; candles.forEach(c => c.scale.y = 1 + fl * 4);
      Object.values(dCast).forEach((p, i) => { p.userData.face("neutral"); p.userData.head.rotation.set(-.15, Math.atan2(0 - p.position.x, 4.5) * .0 + (i % 2 ? .4 : -.4) * easeInOut(prog(lt, .4 + i * .15, 1)), 0); });
      dCast.kevin.userData.armR.rotation.x = -1.3; dCast.lee.userData.armR.rotation.x = -1.2;
      const k = easeInOut(lt / 5.7); cam.position.set(lerp(-4.8, -4.4, k), lerp(2.4, 2.2, k), lerp(-.4, -.2, k)); cam.lookAt(1.2, .8, 0); return dine; }],
    [24, 30, t => { const lt = t - 24; streetLit(false); street.background = skyC; castOff(); litWin.uniforms.uEmis.value.set(WARM);
      const G = [["em", -5.4, .6], ["kevin", -4.6, 1.6], ["mike", -6.0, 2.2], ["lee", -5.0, 3.0], ["beth", -6.2, -.6]];
      G.forEach(([k, x, z], i) => { const p = sCast[k]; p.visible = true; p.position.set(x, 0, z); look(p, 0, -46); still(p); stick(p, i < 3); p.userData.armR.rotation.x = i < 3 ? -.7 : 0; p.userData.face("neutral"); });
      setWorld({ ptPos: [-5.4, 1.4, 1.4], ptCol: BLUE, ptFall: .3 });
      const k = easeInOut(lt / 6); cam.position.set(lerp(-4.6, -4.2, k), lerp(2.3, 2.2, k), lerp(7.2, 6.2, k)); cam.lookAt(lerp(-1.6, -.8, k), 2.4, -46); return street; }],
    [30, 36, t => { const lt = t - 30; streetLit(false); castOff(); litWin.uniforms.uEmis.value.set(WARM);
      const hu = sCast.hugh, am = sCast.amir; hu.visible = am.visible = true; stick(hu); stick(am);
      const z0 = lerp(2, -10, lt / 6); hu.position.set(-.7, 0, z0); am.position.set(.7, 0, z0 - .4); look(hu, -.7, -46); look(am, .7, -46); walk(hu, lt, 4); walk(am, lt + 1, 4); hu.userData.armR.rotation.x = -.6; am.userData.armR.rotation.x = -.6;
      setWorld({ ptPos: [0, 1.4, z0 - .2], ptCol: BLUE, ptFall: .2 });
      cam.position.set(1.2, 1.9, z0 + 4.6); cam.lookAt(0, 1.6, z0 - 20); return street; }],
    [36, 41, t => { const lt = t - 36; dineOff(); seatAll(); bump.visible = true; showBox(true, false);
      const hu = dCast.hugh, am = dCast.amir; const w = easeOut(prog(lt, 0, 1.6));
      hu.position.set(lerp(4.2, 2.9, w), 0, .4); am.position.set(lerp(4.4, 2.95, w), 0, -.45); look(hu, 0, 0); look(am, 0, 0); if (w < 1) { walk(hu, lt); walk(am, lt + 1); } else { still(hu); }
      am.userData.armL.rotation.x = am.userData.armR.rotation.x = -1.2 + easeInOut(prog(lt, 1.8, 1)) * .6;
      const put = easeInOut(prog(lt, 1.6, 1.2)); cbox.position.set(lerp(2.4, 1.6, put), lerp(1.22, .86, put), lerp(-.45, -.1, put)); cbox.rotation.y = .2;
      hu.userData.face("neutral"); am.userData.face("neutral");
      Object.entries(dCast).forEach(([k, p]) => { if (k === "hugh" || k === "amir") return; const tt = easeInOut(prog(lt, .3, 1.2)); p.userData.head.rotation.y = tt * (Math.atan2(3 - p.position.x, -p.position.z) - p.rotation.y) * .6; p.userData.face("neutral"); });
      const fl = (Math.sin(t * 23) + Math.sin(t * 37)) * .03; candles.forEach(c => c.scale.y = 1 + fl * 4);
      const k = easeInOut(lt / 5); cam.position.set(lerp(-1.4, -.6, k), lerp(1.9, 1.8, k), lerp(-.3, -.2, k)); cam.lookAt(2.6, 1.3, 0); return dine; }],
    [41, 46, t => { const lt = t - 41; dineOff(); seatAll(); dCast.hugh.visible = dCast.amir.visible = false; showBox(true, true);
      cbox.position.set(1.4, .86, 0); cbox.rotation.y = .2;
      photos.forEach((g, i) => { const [x, y, z, r] = g.userData.base; const d = easeOut(prog(lt, i * .18, .6)); g.position.set(lerp(1.4, x, d), y + (1 - d) * .3, lerp(0, z, d)); g.rotation.set(0, r, 0); });
      const f = photos[2]; const fl = easeInOut(prog(lt, 2.4, .9)); f.rotation.z = fl * Math.PI; f.position.y = .866 + Math.sin(fl * Math.PI) * .2;
      const k = easeInOut(lt / 5); cam.position.set(lerp(-.35, -.25, k), lerp(2.0, 1.7, k), lerp(.7, .5, k)); cam.lookAt(-.1, .86, -.1); return dine; }],
    [46, 49, t => { const lt = t - 46; streetLit(false); castOff(); const fk = lt > 2.0 && Math.floor(t * 18) % 3 === 0;
      litWin.uniforms.uEmis.value.set(fk ? 0x5a4020 : WARM); endH.userData.porch.material.uniforms.uEmis.value.set(lt > 1.6 && Math.floor(t * 14) % 2 ? 0x201810 : 0xfff0c0);
      const k = easeInOut(lt / 3); cam.position.set(lerp(-.3, -.1, k), 1.7, lerp(-8, -26, k)); cam.lookAt(0, 2.6, -46); return street; }],
    [49, 51, t => street],
    [51, 56, t => { const lt = t - 51; streetLit(false); castOff(); litWin.uniforms.uEmis.value.set(WARM); endH.userData.porch.material.uniforms.uEmis.value.set(0xfff0c0);
      const k = easeInOut(lt / 5); cam.position.set(lerp(1, 2, k), lerp(5, 11, k), lerp(-6, 4, k)); cam.lookAt(0, lerp(2, 3, k), -46); return street; }],
    [56, 57.4, t => { const lt = t - 56; streetLit(false); castOff(); litWin.uniforms.uEmis.value.set(WARM);
      cam.position.set(.3, 2.0, lerp(-22, -24, lt / 1.4)); cam.lookAt(0, 2.8, -46); return street; }],
    [57.4, 58.1, t => { hookShot(0); return street; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 10.6, t1: 13, lines: ["SE TRIZÓ", "SOLA"] },
      { t0: 18.5, t1: 22.5, lines: ["SE CORTÓ", "LA LUZ"], accent: true, size: 130 },
      { t0: 26.4, t1: 30, lines: ["MENOS", "UNA CASA"], accent: true, size: 130 },
      { t0: 38.6, t1: 41, lines: ["¿QUÉ HAY EN", "LA CAJA?"] },
      { t0: 42.2, t1: 46, lines: ["FOTOS", "DE ELLOS"], accent: true, size: 130 },
      { t0: 46.2, t1: 49, lines: ["¿QUIÉN VIVE", "EN ESA CASA?"] },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "NO ES NI LA MITAD."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 56, lines: ["COHERENCE"], accent: true, size: 140, sello: "(2013) · VELA EN PRIME VIDEO", selloT: 53 },
      { t0: 56, t1: 58.1, lines: ["¿HABRÍAS IDO", "A ESA CASA?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Ocho amigos se juntan a cenar. Esa noche, un cometa pasa muy cerca de la Tierra."],
      [8.2, 13, "En el camino, a una de ellas se le trizó la pantalla del celular. Sola."],
      [13.2, 18.2, "Comen, toman vino, se ríen del cometa. Y de pronto…"],
      [18.4, 24, "Se corta la luz. En toda la cuadra."],
      [24.2, 30, "Pero al fondo de la calle… hay una casa con las luces prendidas."],
      [30.2, 36, "Dos de ellos van a pedir un teléfono. Llevan barras de luz azules para no perderse."],
      [36.2, 41, "Vuelven. Uno con un golpe en la cabeza. Y traen una caja."],
      [41.2, 46, "Adentro hay fotos. Fotos de ellos ocho. Con números escritos atrás."],
      [46.2, 49, "¿Quién vive en esa casa?"],
      [49.2, 51, "Y eso… no es ni la mitad."],
      [51.4, 56, "La película es Coherence, de 2013. Está en Prime Video."],
      [56.1, 58, "¿Tú habrías ido a esa casa?"],
    ],
    sfx: [[0, "wind"], [0, "drone"], [3, "whoosh"], [3, "wind"], [8, "whoosh"], [8, "hum"], [10.4, "glass"], [10.4, "impact"], [11.2, "heart"], [11.9, "heart"],
      [13, "whoosh"], [13, "hum"], [18.3, "impact"], [18.3, "axe"], [19.4, "tick"], [20.1, "tick"], [20.8, "tick"], [21, "drone"],
      [24, "whoosh"], [24, "wind"], [26.4, "riser"], [27.4, "impact"], [30, "whoosh"], [30, "wind"], [30, "drone"], ...[31, 32.2, 33.4, 34.6].map(x => [x, "heart"]),
      [36, "door"], [37.7, "pop"], [38.6, "drone"], [41, "whoosh"], ...[41.1, 41.3, 41.5, 41.7, 41.9, 42.1, 42.3, 42.5].map(x => [x, "tick"]), [42.2, "impact"], [43.4, "whoosh"], [44.3, "heart"],
      [46, "drone"], [46, "riser"], [47.6, "heart"], [48.2, "heart"], [48.8, "axe"], [51, "whoosh"], [51, "wind"], [51.6, "impact"], [53, "pop"], [56, "whoosh"], [56.3, "tick"], [56.9, "tick"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 51 && t < 51.3 ? 1 - (t - 51) / .3 : 0);
      dark = Math.max(dark, t >= 18.3 && t < 18.5 ? 1 : 0); // apagón: un instante de negro total
      const flash = Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 10.4) * 8) * .25;
      return { scene, camera: cam, dark, flash };
    },
  };
}
