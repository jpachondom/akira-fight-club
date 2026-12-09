// Teaser "En su familia la música está prohibida" — Coco (2017) · ~60,5 s · look N64 luminoso (cempasúchil, papel picado)
import { mat, setWorld, tex, box, prism, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";
import { VOZ } from "./voz_tiempos.js";

export const HOOKS = {
  H1: [["EN SU FAMILIA", "LA MÚSICA", "ESTÁ PROHIBIDA"], "En la familia de Miguel hay una sola regla: nada de música. Y él solo quiere tocar guitarra."],
  H2: [["TOCÓ UNA GUITARRA", "Y DESAPARECIÓ"], "Un niño toca la guitarra de un muerto… y los vivos dejan de verlo."],
  H3: [["TIENE HASTA", "EL AMANECER"], "Si no vuelve antes del amanecer… se queda con los muertos para siempre."],
  H4: [["SUS TATARABUELOS", "LO CASTIGAN"], "Viajas al mundo de los muertos… y tu familia te castiga igual."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  // La animación está escrita en el tiempo "original" O; la voz real (audio/armar_voz.py) define los cortes N. fw: O→N, inv: N→O.
  const V = VOZ.H1, O = [0, 3, 8, 13, 18, 23, 28, 34, 40, 45, 49, 51, 55.6, 58.1, 60.5], N = V.N, M = O.length - 2;
  const fw = x => { for (let k = 0; k <= M; k++) if (x < O[k + 1] || k === M) return N[k] + (x - O[k]) / (O[k + 1] - O[k]) * (N[k + 1] - N[k]); };
  const inv = t => { for (let k = 0; k <= M; k++) if (t < N[k + 1] || k === M) return O[k] + (t - N[k]) / (N[k + 1] - N[k]) * (O[k + 1] - O[k]); };
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .35; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; p.position.y = Math.abs(Math.sin(lt * s)) * .03; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const COLS = ["#ff3f9a", "#ff8a1e", "#8a3fd8", "#25c46a", "#2a9df4", "#ffd23a"];

  // ---------- texturas ----------
  const grad = (stops) => tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  const duskT = grad([[0, "#5a3ab0"], [.45, "#ff6a8a"], [.8, "#ffb060"], [1, "#ffe0a0"]]);
  const nightT = tex(64, (g, s) => { const gr = g.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, "#160a3a"); gr.addColorStop(.7, "#4a1a7a"); gr.addColorStop(1, "#a03a8a"); g.fillStyle = gr; g.fillRect(0, 0, s, s);
    g.fillStyle = "#fff6d0"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 64), R(i + 40, 40), 1, 1); });
  const papelT = c => tex(16, (g) => { g.fillStyle = c; g.fillRect(0, 0, 16, 20);
    for (const [x, y] of [[3, 4], [10, 4], [6, 8], [3, 12], [10, 12]]) { g.clearRect(x, y, 3, 3); }
    g.clearRect(7, 2, 2, 2); g.clearRect(7, 13, 2, 2); for (let x = 0; x < 16; x += 4) { g.clearRect(x, 18, 2, 2); } }, 20);
  const plaster = c => tex(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 24; i++) g.fillRect(R(i, 32), R(i + 11, 32), 4, 2);
    g.fillStyle = "rgba(0,0,0,.10)"; for (let i = 0; i < 18; i++) g.fillRect(R(i + 5, 32), R(i + 60, 32), 3, 2); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 28, 32, 4); });
  const cobbleT = tex(32, g => { g.fillStyle = "#9a8a7a"; g.fillRect(0, 0, 32, 32); for (let y = 0; y < 32; y += 6) for (let x = (y / 6 % 2) * 3; x < 32; x += 6) { g.fillStyle = ["#b8a690", "#a89480", "#c4b49e"][(x + y) % 3]; g.fillRect(x, y, 5, 5); } });
  const tileT = tex(32, g => { for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x += 8) { g.fillStyle = (x + y) % 16 ? "#c8623a" : "#d8764a"; g.fillRect(x, y, 8, 8); g.fillStyle = "#8a3a20"; g.fillRect(x, y, 8, 1); g.fillRect(x, y, 1, 8); } });
  const woodT = tex(32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${150 + (R(y, 30) | 0)},${96 + (R(y + 9, 20) | 0)},52)`; g.fillRect(0, y, 32, 1); } g.fillStyle = "#5a3418"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); });
  const stoneT = tex(32, g => { g.fillStyle = "#c8c0d0"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 20; i++) { g.fillStyle = ["#b0a8bc", "#d8d0e0", "#a8a0b4"][i % 3]; g.fillRect(R(i, 32), R(i + 30, 32), 8, 4); } g.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < 32; y += 8) g.fillRect(0, y, 32, 1); });
  const grassN = tex(16, g => { g.fillStyle = "#2a5a4a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#3a7a5a"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 2); });
  const tvT = tex(32, g => { g.fillStyle = "#3a5a8a"; g.fillRect(0, 0, 32, 24); g.fillStyle = "#8ab0e0"; g.fillRect(0, 16, 32, 8); g.fillStyle = "#f4f0e6"; g.fillRect(13, 6, 6, 11); g.fillStyle = "#1a1410"; g.fillRect(12, 4, 8, 2); g.fillRect(14, 2, 4, 3); g.fillStyle = "#ffffff"; g.fillRect(17, 10, 7, 4);
    g.fillStyle = "rgba(255,255,255,.15)"; for (let y = 0; y < 24; y += 2) g.fillRect(0, y, 32, 1); }, 24);
  // foto vieja con la cara arrancada (el hombre sostiene una guitarra blanca)
  const photoT = tex(64, g => { g.fillStyle = "#3a2412"; g.fillRect(0, 0, 64, 80); g.fillStyle = "#e0cc9e"; g.fillRect(5, 5, 54, 70);
    g.fillStyle = "#5a3e26"; g.fillRect(9, 30, 14, 40); g.fillRect(11, 18, 10, 11); g.fillStyle = "#3a2414"; g.fillRect(10, 15, 12, 6);   // mujer
    g.fillStyle = "#f4ead8"; g.fillRect(19, 40, 9, 9); g.fillStyle = "#c8a078"; g.fillRect(21, 36, 6, 5);                               // bebé
    g.fillStyle = "#4a3220"; g.fillRect(36, 30, 14, 40); g.fillStyle = "#c8a078"; g.fillRect(38, 70, 4, 1);                              // hombre
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(46, 52, 7, 0, 7); g.fill(); g.fillRect(48, 34, 4, 18); g.fillRect(47, 29, 6, 6); g.fillStyle = "#1a1410"; g.beginPath(); g.arc(46, 52, 2, 0, 7); g.fill(); // guitarra blanca
    g.fillStyle = "#fbf8f0"; g.beginPath(); g.moveTo(32, 5); g.lineTo(59, 5); g.lineTo(59, 26); g.lineTo(54, 31); g.lineTo(49, 25); g.lineTo(44, 31); g.lineTo(38, 26); g.lineTo(33, 29); g.lineTo(31, 18); g.fill(); }, 80);
  const portraitT = c => tex(16, g => { g.fillStyle = "#6a4422"; g.fillRect(0, 0, 16, 20); g.fillStyle = "#d8c49a"; g.fillRect(2, 2, 12, 16); g.fillStyle = c; g.fillRect(5, 9, 6, 9); g.fillRect(6, 5, 4, 4); }, 20);
  const cityT = (c, w) => tex(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); for (let y = 2; y < 32; y += 6) for (let x = 2; x < 32; x += 5) { g.fillStyle = R(x * 7 + y + w, 1) > .35 ? ["#ffe07a", "#ffb04a", "#7ae0ff", "#ff8ad8"][(x + y + w) % 4] : "#1a1030"; g.fillRect(x, y, 3, 3); } });
  const boneT = tex(16, g => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#d8d0bc"; g.fillRect(0, 7, 16, 2); });

  // ---------- objetos ----------
  function guitarra(white = false) {
    const g = new THREE.Group(), body = mat(white ? 0xf4f0e6 : 0xd8a060, { map: white ? null : woodT }), dark = mat(white ? 0x1a1410 : 0x5a3418);
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .08, 10), body); b1.rotation.x = Math.PI / 2; b1.position.y = -.16; g.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .08, 10), body); b2.rotation.x = Math.PI / 2; b2.position.y = .08; g.add(b2);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.06, 8), mat(0x140c08)); hole.position.set(0, -.04, .045); g.add(hole);
    box(g, .07, .5, .04, dark, 0, .4, .01); box(g, .12, .14, .04, white ? mat(0xf4f0e6) : dark, 0, .7, .01);
    if (white) for (const x of [-.1, .1]) box(g, .03, .03, .05, mat(0xd8b040, { emis: 0x403010 }), x, -.16, .04);
    return g;
  }
  function perro() {
    const g = new THREE.Group(), m = mat(0x4a4650), d = mat(0x34303a);
    box(g, .22, .2, .5, m, 0, .32, 0); for (const [x, z] of [[-.08, .18], [.08, .18], [-.08, -.18], [.08, -.18]]) box(g, .06, .24, .06, d, x, .12, z);
    const hd = new THREE.Group(); hd.position.set(0, .5, .28); g.add(hd);
    box(hd, .2, .17, .2, m, 0, 0, 0); box(hd, .1, .08, .14, m, 0, -.04, .14); box(hd, .04, .03, .03, mat(0x111111), 0, -.01, .21);
    box(hd, .05, .06, .02, mat(0xff7a9a), 0, -.1, .17);
    for (const x of [-.07, .07]) { box(hd, .05, .14, .03, d, x, .14, -.02); box(hd, .03, .03, .01, mat(0xffffff), x * .9, .03, .1); }
    const tail = box(g, .03, .03, .25, d, 0, .42, -.33); tail.rotation.x = -.6;
    g.userData = { hd, tail }; return g;
  }
  function flor(parent, x, y, z, s = 1, lit = 0) {
    const c = [0xff8a1e, 0xffa020, 0xff6a10][(x * 7 + z * 3 & 7) % 3];
    const m = mat(c, { emis: lit ? 0x6a2a00 : 0x000000 });
    for (let i = 0; i < 3; i++) box(parent, .14 * s, .12 * s, .14 * s, m, x + Math.cos(i * 2.1) * .07 * s, y + (i % 2) * .05 * s, z + Math.sin(i * 2.1) * .07 * s);
  }
  function vela(parent, x, y, z, h = .22) {
    box(parent, .07, h, .07, mat(0xfff6e0, { emis: 0x302010 }), x, y + h / 2, z);
    const f = box(parent, .04, .07, .04, glow(0xffc040), x, y + h + .04, z); return f;
  }
  function papelString(parent, x0, x1, y, z, n, sag = .35) {
    const flags = []; box(parent, Math.abs(x1 - x0), .015, .015, mat(0x2a2a2a), (x0 + x1) / 2, y, z);
    for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = lerp(x0, x1, f);
      const m = mat(0xffffff, { map: papelT(COLS[(i + Math.round(z)) % COLS.length]), emis: 0x202020, side: THREE.DoubleSide });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(.55, .7), m); p.geometry.translate(0, -.35, 0);
      p.position.set(x, y - Math.sin(f * Math.PI) * sag, z); parent.add(p); flags.push(p); }
    return flags;
  }
  function petalos(scene, n, area, center, col = 0xffa030, size = 3) {
    const pos = new Float32Array(n * 3), base = []; for (let i = 0; i < n; i++) base.push([R(i, area[0]) - area[0] / 2, R(i + 300, area[1]), R(i + 600, area[2]) - area[2] / 2, .4 + R(i + 900, .8)]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size, sizeAttenuation: false })); scene.add(pts);
    const upd = (t, rise = 1) => { for (let i = 0; i < n; i++) { const [x, y, z, v] = base[i];
      pos[i * 3] = center[0] + x + Math.sin(t * v * 1.3 + i) * .4; pos[i * 3 + 1] = center[1] + (((y + t * .35 * v * rise) % area[1]) + area[1]) % area[1]; pos[i * 3 + 2] = center[2] + z + Math.cos(t * v + i) * .3; }
      geo.attributes.position.needsUpdate = true; };
    return { pts, upd };
  }

  // ================= CALLE DEL PUEBLO + PLAZA (atardecer) =================
  const calle = new THREE.Scene(); calle.background = duskT;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(40, 120), mat(0xffffff, { map: cobbleT, repeat: 30 })); street.rotation.x = -Math.PI / 2; street.position.z = -30; calle.add(street);
  const HC = ["#f06aa0", "#ffc83a", "#2ac0b0", "#ff8a3a", "#4a8ad8", "#9ad040", "#c070e0", "#ff5a5a"];
  for (let i = 0; i < 9; i++) for (const side of [-1, 1]) { const z = 4 - i * 4.6, h = 3.2 + R(i * 2 + side + 5, 1.6), c = HC[(i * 3 + (side > 0 ? 1 : 4)) % HC.length];
    box(calle, 4, h, 4.4, mat(0xffffff, { map: plaster(c), repeat: 1 }), side * 4.6, h / 2, z);
    box(calle, 4.2, .2, 4.6, mat(0xffffff, { map: plaster("#f4ece0") }), side * 4.6, h + .05, z);
    box(calle, .08, 1.8, .9, mat(0x5a3418, { map: woodT }), side * 2.58, .9, z + .6);
    box(calle, .08, .8, .7, mat(0x3a5a8a, { emis: 0x10203a }), side * 2.58, 2.0, z - 1.1);
    for (let k = 0; k < 2; k++) { box(calle, .3, .3, .3, mat(0xb0502a), side * 2.35, .15, z - .2 + k * 1.6); flor(calle, side * 2.35, .38, z - .2 + k * 1.6, 1.4); } }
  const flagsCalle = []; for (let i = 0; i < 8; i++) flagsCalle.push(...papelString(calle, -2.6, 2.6, 3.4 + R(i, .4), 2 - i * 4, 7));
  // plaza con estatua
  const plaza = new THREE.Group(); plaza.position.set(0, 0, -46); calle.add(plaza);
  box(plaza, 3, 1.6, 3, mat(0xffffff, { map: stoneT }), 0, .8, 0); box(plaza, 3.4, .25, 3.4, mat(0xffffff, { map: stoneT }), 0, 1.7, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; flor(plaza, Math.cos(a) * 2.1, .1, Math.sin(a) * 2.1, 2.2); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; vela(plaza, Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8, .3); }
  const idol = persona("idolo"); plaza.add(idol); idol.position.y = 1.83; idol.scale.setScalar(3.4);
  idol.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.uniforms.uColor.value.set(0xe8dcc8); m.uniforms.uSepia.value = .85; }); });
  idol.userData.armR.rotation.set(-2.9, 0, -.2); idol.userData.armL.rotation.set(-.9, 0, .3);
  const idolG = guitarra(true); idol.add(idolG); idolG.position.set(-.05, 1.05, .25); idolG.rotation.set(0, 0, -.9);
  idolG.traverse(o => { if (o.material) { o.material.uniforms.uColor.value.set(0xe8dcc8); o.material.uniforms.uSepia.value = .85; } });
  for (let i = 0; i < 4; i++) papelString(calle, -6, 6, 6.5, -40 - i * 2.2, 11, .5).forEach(f => flagsCalle.push(f));
  const miguel = persona("miguel"); calle.add(miguel);
  const migG = guitarra(false); miguel.add(migG); migG.position.set(.05, .78, -.16); migG.rotation.set(0, 0, .5);
  const calleLight = () => setWorld({ amb: 0xb8a4ac, sunDir: [.6, -.7, -.5], sunCol: 0xffd0a0, ptCol: 0x000000, fogNear: 25, fogFar: 85, fogCol: 0xf0a0a0 });
  const flutter = (fl, t) => fl.forEach((f, i) => { f.rotation.x = Math.sin(t * 2.4 + i * .7) * .35; });
  const hookShot = (t, lt) => { calleLight(); flutter(flagsCalle, t); migG.visible = true;
    const mz = lerp(-4, -2.2, lt / 3); miguel.position.set(-.3, 0, mz); miguel.rotation.y = 0; walk(miguel, lt, 6); miguel.userData.face("smile");
    cam.position.set(.15, 1.0, mz + 3.3); cam.lookAt(-.3, 1.55, mz - 4); };

  // ================= CASA: TALLER + OFRENDA =================
  const casa = new THREE.Scene(); casa.background = new THREE.Color(0x1a0c08);
  const room = new THREE.Mesh(roomGeo(9, 3.6, 9), mat(0xffffff, { map: plaster("#f0b49a"), repeat: 3 })); room.position.y = 1.8; casa.add(room);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), mat(0xffffff, { map: tileT, repeat: 8 })); fl.rotation.x = -Math.PI / 2; fl.position.y = .01; casa.add(fl);
  // repisas con zapatos (pared del fondo)
  for (let r = 0; r < 4; r++) { box(casa, 6, .06, .4, mat(0xffffff, { map: woodT }), 0, .7 + r * .6, -4.25);
    for (let i = 0; i < 11; i++) { const c = [0x5a3418, 0x1a1a1a, 0x8a4a22, 0xc84a2a, 0x3a2418][(i + r * 2) % 5], x = -2.7 + i * .54;
      box(casa, .12, .12, .3, mat(c), x - .07, .79 + r * .6, -4.2); box(casa, .12, .12, .3, mat(c), x + .07, .79 + r * .6, -4.2); } }
  // mesa de trabajo
  box(casa, 2.2, .1, 1, mat(0xffffff, { map: woodT }), 0, .62, -1.6); for (const [x, z] of [[-1, -2], [1, -2], [-1, -1.2], [1, -1.2]]) box(casa, .08, .75, .08, mat(0x4a2a14), x, .37, z);
  const zap = box(casa, .14, .14, .34, mat(0x8a4a22), .1, .74, -1.7);
  // ofrenda (pared izquierda)
  const ofr = new THREE.Group(); ofr.position.set(-4.1, 0, 0); ofr.rotation.y = Math.PI / 2; casa.add(ofr);
  const cloth = mat(0xffffff, { map: plaster("#f4ece0") });
  [[3, .7, .9, .35, .55], [2.3, .5, .6, .95, .25], [1.5, .4, .4, 1.4, .05]].forEach(([w, h, d, y, z]) => box(ofr, w, h, d, cloth, 0, y, z));
  const torn = new THREE.Mesh(new THREE.PlaneGeometry(.5, .62), mat(0xffffff, { map: photoT, emis: 0x605040 })); torn.position.set(0, 1.95, .12); ofr.add(torn);
  [[-.75, 1.4, "#3a6ac0"], [.75, 1.4, "#c04a3a"], [-.4, 1.8, "#6a3a8a"], [.42, 1.82, "#2a8a5a"], [-1.15, .95, "#a06a2a"], [1.15, .95, "#3a3a3a"]].forEach(([x, y, c], i) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.24, .3), mat(0xffffff, { map: portraitT(c), emis: 0x181008 })); p.position.set(x, y, i < 4 ? .45 : .95); ofr.add(p); });
  const casaFlames = []; for (let i = 0; i < 14; i++) casaFlames.push(vela(ofr, -1.35 + i * .21, .7, .9 + (i % 2) * .08, .14 + (i % 3) * .06));
  for (let i = 0; i < 6; i++) casaFlames.push(vela(ofr, -1 + i * .4, 1.2, .55, .16));
  for (let i = 0; i < 16; i++) flor(ofr, -1.45 + i * .19, .74, 1.05 + (i % 2) * .1, 1.1, 1);
  for (let i = 0; i < 9; i++) flor(ofr, -1.05 + i * .26, 1.22, .72, 1, 1);
  papelString(ofr, -1.6, 1.6, 3.35, .3, 6, .15); papelString(casa, -4, 4, 3.3, -2.5, 12, .4); papelString(casa, -4, 4, 3.3, 1.5, 12, .4);
  const abuela = persona("abuela"); casa.add(abuela); box(abuela.userData.head, .2, .2, .16, mat(0xcfcac4), 0, .44, -.2);
  const casaMig = persona("miguel"); casa.add(casaMig);
  // guitarra rota (pedazos en el suelo)
  const broken = new THREE.Group(); casa.add(broken); broken.position.set(.3, .03, .9);
  { const bm = mat(0xd8a060, { map: woodT }), dm = mat(0x5a3418); const p1 = box(broken, .36, .06, .3, bm, -.1, 0, .05); p1.rotation.y = .4; const p2 = box(broken, .26, .06, .2, bm, .22, 0, -.1); p2.rotation.y = -.7;
    const nk = box(broken, .07, .04, .55, dm, .05, .02, -.4); nk.rotation.y = 1.1; for (let i = 0; i < 6; i++) { const s = box(broken, .08, .03, .05, bm, R(i, .6) - .3, 0, R(i + 9, .5) - .2); s.rotation.y = R(i, 3); }
    for (let i = 0; i < 3; i++) { const s = box(broken, .005, .005, .7, mat(0xe0e0e0), -.05 + i * .03, .05, 0); s.rotation.set(.1, .3 + i * .2, 0); } }
  const casaLight = (warm = 1) => setWorld({ amb: warm ? 0xd0b8a8 : 0xa898a8, sunDir: [.3, -1, -.4], sunCol: 0xffe2c0, ptPos: [-2.6, 2.2, 0], ptCol: 0xffb070, ptFall: .08, fogNear: 6, fogFar: 18, fogCol: 0x2a140c });
  const flick = (arr, t) => arr.forEach((f, i) => { const k = .75 + .25 * Math.sin(t * 13 + i * 2.3); f.material.uniforms.uEmis.value.setRGB(1 * k, .75 * k, .25 * k); f.scale.y = .8 + .4 * k; });

  // ================= ESCONDITE (entretecho) =================
  const atico = new THREE.Scene(); atico.background = new THREE.Color(0x120804);
  const aroom = new THREE.Mesh(roomGeo(5, 2.4, 5), mat(0xffffff, { map: woodT, repeat: 3 })); aroom.position.y = 1.2; atico.add(aroom);
  const afl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat(0xffffff, { map: woodT, repeat: 4 })); afl.rotation.x = -Math.PI / 2; afl.position.y = .01; atico.add(afl);
  box(atico, .7, .5, .5, mat(0xffffff, { map: woodT }), .9, .25, -1.6);
  box(atico, .62, .46, .44, mat(0x6a5a4a), .9, .73, -1.6); const tv = new THREE.Mesh(new THREE.PlaneGeometry(.48, .36), mat(0x000000, { map: tvT, emis: 0xffffff })); tv.position.set(.9, .74, -1.37); atico.add(tv);
  const aFlames = []; [[-1.6, -1.8], [-1.3, -1.9], [1.7, -1.7], [1.9, -.6], [-1.9, -.4], [-1.7, .8], [1.6, 1.2], [.2, -2.1], [-.6, -2.1]].forEach(([x, z], i) => aFlames.push(vela(atico, x, 0, z, .18 + (i % 3) * .1)));
  for (let i = 0; i < 6; i++) flor(atico, -2 + R(i, 4), .07, -2.1 + R(i + 5, .3), 1.2, 1);
  papelString(atico, -2.3, 2.3, 2.1, -1, 8, .15);
  const aMig = persona("miguel"); atico.add(aMig); const aG = guitarra(false); aMig.add(aG); aG.position.set(.04, .8, .17); aG.rotation.set(-.1, 0, 1.15);
  const aDog = perro(); atico.add(aDog);
  const aticoLight = () => setWorld({ amb: 0xb89080, sunDir: [-.3, -1, -.6], sunCol: 0x6a4a3a, ptPos: [.2, 1.1, .6], ptCol: 0xffb060, ptFall: .2, fogNear: 4, fogFar: 10, fogCol: 0x1a0c06 });

  // ================= CEMENTERIO (noche de Día de Muertos) =================
  const pante = new THREE.Scene(); pante.background = nightT;
  const pfl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat(0xffffff, { map: grassN, repeat: 30 })); pfl.rotation.x = -Math.PI / 2; pante.add(pfl);
  const pFlames = [];
  for (let i = 0; i < 26; i++) { const x = -9 + (i % 7) * 3 + R(i, .8), z = 3 - Math.floor(i / 7) * 3.4 - R(i + 4, .8); if (Math.abs(x) < 1.6 && z > -4) continue;
    const tm = mat(0xffffff, { map: stoneT }); box(pante, 1, .5, 1.8, tm, x, .25, z); const hs = box(pante, .9, 1.1, .2, tm, x, .55, z - .9);
    if (i % 3 === 0) { box(pante, .1, .7, .1, tm, x, 1.4, z - .9); box(pante, .45, .1, .1, tm, x, 1.5, z - .9); }
    for (let k = 0; k < 4; k++) { pFlames.push(vela(pante, x - .35 + k * .23, .5, z + .6, .14)); flor(pante, x - .3 + k * .2, .55, z + .2 - k * .25, 1, 1); } }
  // mausoleo del ídolo
  const mau = new THREE.Group(); mau.position.set(0, 0, -9); pante.add(mau); const mm = mat(0xffffff, { map: stoneT });
  box(mau, 4.4, 3.4, 4, mm, 0, 1.7, 0); prism(mau, 5, 1.2, 4.4, mm, 0, 3.4, 0); box(mau, 1.4, 2.2, .1, mat(0x0a0614, { emis: 0x2a1406 }), 0, 1.1, 2.01);
  for (const x of [-1.7, -1, 1, 1.7]) box(mau, .3, 3.2, .3, mm, x, 1.6, 2.1);
  for (let k = 0; k < 10; k++) { pFlames.push(vela(pante, -1.6 + k * .36, 0, -6.6, .2 + (k % 3) * .08)); flor(pante, -1.7 + k * .38, .08, -6.3, 1.6, 1); }
  papelString(pante, -5, 5, 4.2, -6.4, 14, .5);
  const calacas = [["calavera", -1.9, -.5, 1], ["calavera2", -2.8, -2.2, 1], ["calavera3", 2.4, -1.4, -1], ["calavera", 3.4, -3.2, -1], ["calavera2", -4.2, -4.4, 1]].map(([k, x, z, dir], i) => {
    const p = persona(k); pante.add(p); p.userData.x0 = x; p.userData.z0 = z; p.userData.dir = dir;
    p.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.uniforms.uEmis.value.set(0x6a5a7a)); }); return p; });
  const pMig = persona("miguel"); pante.add(pMig); const pG = guitarra(true); pMig.add(pG); pG.position.set(.04, .8, .17); pG.rotation.set(-.1, 0, 1.15);
  const pPet = petalos(pante, 160, [24, 6, 20], [0, 0, -3], 0xffa030, 3);
  const panteLight = () => setWorld({ amb: 0xb098d0, sunDir: [.4, -1, .5], sunCol: 0x8a7ac0, ptPos: [0, 1.6, -.5], ptCol: 0xffa040, ptFall: .03, fogNear: 10, fogFar: 34, fogCol: 0x3a1a5a });

  // ================= MAUSOLEO (interior) =================
  const mauso = new THREE.Scene(); mauso.background = new THREE.Color(0x0a0612);
  const mroom = new THREE.Mesh(roomGeo(5, 3.6, 6), mat(0xffffff, { map: stoneT, repeat: 3 })); mroom.position.y = 1.8; mauso.add(mroom);
  const mfl = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), mat(0xffffff, { map: stoneT, repeat: 4 })); mfl.rotation.x = -Math.PI / 2; mfl.position.y = .01; mauso.add(mfl);
  const port = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), mat(0xffffff, { map: portraitT("#f4f0e6"), emis: 0x181008 })); port.position.set(0, 2.1, -2.94); mauso.add(port);
  box(mauso, 2.6, .9, .7, mm, 0, .45, -2.6);
  const mFlames = []; for (let i = 0; i < 9; i++) { mFlames.push(vela(mauso, -1.1 + i * .28, .9, -2.45 + (i % 2) * .1, .14 + (i % 3) * .07)); flor(mauso, -1.15 + i * .29, .93, -2.75, 1.1, 1); }
  for (let i = 0; i < 8; i++) flor(mauso, -2 + R(i, 4), .07, -2.2 + R(i + 3, 1.5), 1.5, 1);
  const wallG = guitarra(true); mauso.add(wallG); wallG.scale.setScalar(1.15);
  const mMig = persona("miguel"); mauso.add(mMig);
  const burst = petalos(mauso, 220, [3, 3, 3], [0, 0, 0], 0xffa030, 4);
  const mausoLight = (f = 0) => setWorld({ amb: f ? 0xffd8b0 : 0xb0a0b8, sunDir: [0, -1, -.2], sunCol: 0x403050, ptPos: [0, 1.6, -1.6], ptCol: f ? 0xffe0a0 : 0xffa050, ptFall: .12, fogNear: 4, fogFar: 12, fogCol: 0x120a18 });

  // ================= PUENTE + MUNDO DE LOS MUERTOS =================
  const mundo = new THREE.Scene(); mundo.background = nightT;
  const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0x2a0a4a, { emis: 0x0a0418 })); sea2.rotation.x = -Math.PI / 2; sea2.position.y = -6; mundo.add(sea2);
  const bridge = []; const BL = 46;
  for (let i = 0; i < BL * 3; i++) { const z = 6 - i / 3, x = ((i % 3) - 1) * .8, y = Math.sin(clamp((6 - z) / BL) * Math.PI) * 5 - .1;
    const c = [0xff8a1e, 0xffa020, 0xff6a10, 0xffc040][i % 4]; const b = box(mundo, .8, .25, .36, mat(c, { emis: 0x7a3000 }), x, y, z); b.userData.c = c; bridge.push(b); }
  for (let i = 0; i < BL; i += 1.5) { const z = 6 - i, y = Math.sin(clamp(i / BL) * Math.PI) * 5; for (const x of [-1.35, 1.35]) { flor(mundo, x, y + .1, z, 1.3, 1); } }
  const bridgeY = z => Math.sin(clamp((6 - z) / BL) * Math.PI) * 5 + .03;
  // ciudad vertical
  const city = new THREE.Group(); city.position.set(0, -6, -70); mundo.add(city);
  const TC = ["#d84a8a", "#ff8a3a", "#7a4ad8", "#2ab0a0", "#e8c040", "#4a7ae0", "#c03a5a"];
  for (let i = 0; i < 60; i++) { const x = (R(i, 1) - .5) * 70, z = -R(i + 50, 30), w = 3 + R(i + 7, 5), h = 8 + R(i + 3, 26) * (1 - Math.abs(x) / 60), c = TC[i % TC.length];
    box(city, w, h, w, mat(0xffffff, { map: cityT(c, i), emis: 0x7a7a7a, repeat: Math.max(1, Math.round(h / 8)) }), x, h / 2, z);
    box(city, w * .7, h * .35, w * .7, mat(0xffffff, { map: cityT(TC[(i + 3) % TC.length], i + 1), emis: 0x7a7a7a }), x + R(i, 1), h + h * .17, z + .5); }
  const tower = box(city, 6, 46, 6, mat(0xffffff, { map: cityT("#ff5a9a", 99), emis: 0x8a8a8a, repeat: 6 }), 0, 23, -10);
  const cityLights = []; for (let i = 0; i < 70; i++) cityLights.push(box(city, .5, .5, .5, glow([0xffe07a, 0xff8ad8, 0x7ae0ff, 0xffa040][i % 4]), (R(i + 20, 1) - .5) * 60, 6 + R(i + 40, 30), -R(i + 60, 25) + 4));
  const wPet = petalos(mundo, 260, [16, 10, 40], [0, -1, -12], 0xffa030, 3);
  const wMig = persona("miguel"); mundo.add(wMig); const wDog = perro(); mundo.add(wDog);
  const mundoLight = () => setWorld({ amb: 0xa080c0, sunDir: [.2, -1, .4], sunCol: 0x8a6ac0, ptPos: [0, 2, 0], ptCol: 0xffa040, ptFall: .06, fogNear: 30, fogFar: 140, fogCol: 0x4a1a7a });
  const sparkle = t => bridge.forEach((b, i) => { const k = .55 + .45 * Math.max(0, Math.sin(t * 3 + i * 1.7)); b.material.uniforms.uEmis.value.setRGB(.55 * k + .15, .22 * k, 0); });
  // mano que se vuelve hueso
  const hand = new THREE.Group(); mundo.add(hand);
  const skinH = mat(0xffffff, { map: tex(8, g => { g.fillStyle = "#b9784f"; g.fillRect(0, 0, 8, 8); }) }), boneM = mat(0xffffff, { map: boneT, emis: 0x8a8a80 });
  const sleeve = box(hand, .5, .5, 1.4, mat(0xc62a24), 0, -.05, .95);
  const palm = box(hand, .55, .2, .55, skinH, 0, 0, 0); const palmBone = []; for (let k = 0; k < 4; k++) palmBone.push(box(hand, .07, .16, .5, boneM, -.18 + k * .12, .04, 0));
  const segs = []; [[-.2, .42], [-.07, .48], [.07, .46], [.2, .4]].forEach(([x, L], fi) => { for (let s = 0; s < 3; s++) { const z = -.3 - s * L / 3 - L / 6;
    const sk = box(hand, .11, .13, L / 3 - .01, skinH, x, 0, z), bn = box(hand, .06, .08, L / 3 - .05, boneM, x, 0, z); segs.push({ sk, bn, at: (2 - s) * .5 + fi * .25 }); } });
  for (let s = 0; s < 2; s++) { const sk = box(hand, .12, .12, .16, skinH, -.33 - s * .1, 0, -.05 - s * .14), bn = box(hand, .07, .07, .12, boneM, -.33 - s * .1, 0, -.05 - s * .14); sk.rotation.y = .7; bn.rotation.y = .7; segs.push({ sk, bn, at: (1 - s) * .5 + 1.1 }); }
  hand.visible = false;

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => { hookShot(t, t); return calle; }],
    // taller: Miguel martilla; la abuela vigila con los brazos cruzados
    [3, 8, t => { const lt = t - 3; casaLight(); flick(casaFlames, t); broken.visible = false;
      casaMig.position.set(.1, 0, -2.45); casaMig.rotation.y = 0; casaMig.userData.face("neutral"); casaMig.userData.head.rotation.x = .3;
      const hm = Math.abs(Math.sin(lt * 5)); casaMig.userData.armR.rotation.set(-1.3 - hm * .6, 0, 0); casaMig.userData.armL.rotation.set(-1.1, 0, -.2);
      abuela.position.set(1.5, 0, -.9); look(abuela, .1, -2.45); abuela.userData.armL.rotation.set(-1.4, 0, -.9); abuela.userData.armR.rotation.set(-1.4, 0, .9); abuela.userData.face("neutral");
      abuela.userData.head.rotation.y = Math.sin(lt * .8) * .15;
      const k = easeInOut(lt / 5); cam.position.set(lerp(-.9, -.5, k), lerp(1.7, 1.55, k), lerp(2.2, 1.4, k)); cam.lookAt(.55, 1.0, -1.8); return casa; }],
    // escondite: toca a escondidas
    [8, 13, t => { const lt = t - 8; aticoLight(); flick(aFlames, t);
      aMig.position.set(-.3, -.28, -.4); aMig.rotation.y = .35; aMig.userData.face(lt > 2.5 ? "closed" : "smile");
      aMig.userData.armL.rotation.set(-1.25, 0, .55); aMig.userData.armR.rotation.set(-.85 + Math.sin(lt * 9) * .18, 0, -.35);
      aDog.position.set(.55, 0, .25); look(aDog, -.3, -.4); aDog.userData.tail.rotation.y = Math.sin(t * 12) * .6; aDog.userData.hd.rotation.z = Math.sin(t * 1.3) * .2;
      const k = easeInOut(lt / 5); cam.position.set(lerp(.5, .3, k), lerp(1.05, .95, k), lerp(2.3, 1.6, k)); cam.lookAt(.1, .6, -.6); return atico; }],
    // plaza: la estatua del ídolo, Miguel chiquitito
    [13, 18, t => { const lt = t - 13; calleLight(); flutter(flagsCalle, t); migG.visible = false;
      miguel.position.set(.5, 0, -41.2); still(miguel); look(miguel, 0, -46); miguel.userData.face("smile"); miguel.position.y = 0;
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.6, 2.0, k), lerp(.8, .6, k), lerp(-35.4, -36.6, k)); cam.lookAt(.2, lerp(2.6, 5.2, k), -46); return calle; }],
    // ofrenda: la foto con la cara rota
    [18, 23, t => { const lt = t - 18; casaLight(); flick(casaFlames, t); broken.visible = false; casaMig.position.set(0, 0, 9); abuela.position.set(0, 0, 9);
      const k = easeInOut(lt / 5); cam.position.set(lerp(-1.2, -2.85, k), lerp(1.55, 1.95, k), lerp(1.0, .02, k)); cam.lookAt(-4.0, lerp(1.4, 1.93, k), lerp(.4, 0, k)); return casa; }],
    // la abuela rompe la guitarra
    [23, 28, t => { const lt = t - 23; casaLight(0); flick(casaFlames, t); broken.visible = true;
      abuela.position.set(.75, 0, -.5); look(abuela, .3, .9); abuela.userData.armL.rotation.set(-.2, 0, 0); abuela.userData.armR.rotation.set(-.2, 0, 0); abuela.userData.face("neutral"); abuela.userData.head.rotation.y = 0;
      casaMig.position.set(-.3, 0, .55); look(casaMig, .3, .9); casaMig.userData.face("closed"); casaMig.userData.head.rotation.x = .35; still(casaMig);
      const k = easeInOut(lt / 5); cam.position.set(lerp(.45, .3, k), lerp(.6, .75, k), lerp(3.5, 3.2, k)); cam.lookAt(.1, lerp(.6, 1.0, k), 0); return casa; }],
    // mausoleo: toma la guitarra y la toca una vez
    [28, 34, t => { const lt = t - 28; const s = prog(lt, 3.6, .08), boom = lt > 3.6 ? Math.max(0, 1 - (lt - 3.6) / 1.2) : 0; mausoLight(boom > .3); flick(mFlames, t);
      mMig.position.set(-.1, 0, -.9); mMig.userData.face(lt > 3.6 ? "neutral" : "smile");
      const take = easeInOut(prog(lt, .6, 1.8));
      if (lt < 2.5) { mMig.rotation.y = Math.PI; mMig.userData.armL.rotation.set(-2.6 * Math.min(1, lt / .8) * (1 - take * .4), 0, 0); mMig.userData.armR.rotation.set(-2.6 * Math.min(1, lt / .8) * (1 - take * .4), 0, 0);
        wallG.position.set(lerp(0, -.1, take), lerp(2.0, 1.3, take), lerp(-2.85, -1.25, take)); wallG.rotation.set(0, 0, lerp(0, .3, take)); }
      else { const turn = easeInOut(prog(lt, 2.5, .9)); mMig.rotation.y = lerp(Math.PI, Math.PI * .25 + Math.PI * 2 * 0, turn) ; mMig.rotation.y = lerp(Math.PI, .5, turn);
        mMig.userData.armL.rotation.set(-1.25, 0, .55); mMig.userData.armR.rotation.set(lt > 3.5 ? -.6 - prog(lt, 3.5, .12) * .5 : -.9, 0, -.35);
        const gp = new THREE.Vector3(.04, .8, .17).applyAxisAngle(new THREE.Vector3(0, 1, 0), mMig.rotation.y).add(mMig.position);
        wallG.position.copy(gp); wallG.rotation.set(-.1, mMig.rotation.y, 1.15); }
      burst.pts.visible = lt > 3.6; if (lt > 3.6) { burst.pts.position.copy(wallG.position); burst.upd(0); const e = easeOut(prog(lt, 3.6, 1.6)); burst.pts.scale.setScalar(.05 + e * 1.4); burst.pts.position.y -= .7 * e; }
      const k = easeInOut(lt / 6); cam.position.set(lerp(1.5, 1.2, k), lerp(1.35, 1.1, k), lerp(1.4, 1.0, k)); cam.lookAt(-.2, lerp(1.3, .95, k), -1.3); return mauso; }],
    // cementerio: los muertos caminan entre las tumbas; él los puede ver
    [34, 40, t => { const lt = t - 34; panteLight(); flick(pFlames, t); pPet.upd(t);
      calacas.forEach((p, i) => { const x = p.userData.x0 + p.userData.dir * (i === 0 ? Math.min(lt, 3.2) : lt) * .55; p.position.set(x, 0, p.userData.z0); p.rotation.y = p.userData.dir > 0 ? Math.PI / 2 : -Math.PI / 2; walk(p, t + i, 4); p.userData.face(i % 2 ? "smile" : "neutral"); if (i === 0 && lt > 3.2) { still(p); p.position.y = 0; p.userData.face("grin"); p.userData.armR.rotation.set(-2.4 + Math.sin(t * 6) * .3, 0, 0); }
        if (i === 0) { const tw = easeInOut(prog(lt, 3.2, .8)); p.rotation.y = lerp(Math.PI / 2, Math.atan2(pMig.position.x - x, pMig.position.z - p.position.z), tw); } });
      const back = easeOut(prog(lt, 1.5, 1.5)); pMig.position.set(-.3, 0, 1.5 + back * .4); look(pMig, -.8 + lt * .3, -1.2); pMig.userData.face(lt > 1.4 ? "grin" : "neutral");
      pMig.userData.armL.rotation.set(-1.25, 0, .55); pMig.userData.armR.rotation.set(-.9, 0, -.35);
      const k = easeInOut(lt / 6); cam.position.set(lerp(.55, .45, k), lerp(1.5, 1.4, k), lerp(5.2, 4.7, k)); cam.lookAt(.1, 1.0, -2); return pante; }],
    // el puente de pétalos
    [40, 45, t => { const lt = t - 40; mundoLight(); sparkle(t); wPet.upd(t); hand.visible = false; wMig.visible = wDog.visible = true;
      const z = lerp(3.4, 1.0, lt / 5); wMig.position.set(-.3, bridgeY(z), z); wMig.rotation.y = Math.PI; walk(wMig, lt, 5); wMig.position.y += bridgeY(z);
      wMig.position.y = bridgeY(z) + Math.abs(Math.sin(lt * 5)) * .03; wDog.position.set(.45, bridgeY(z - .5), z - .5); wDog.rotation.y = Math.PI; wDog.userData.tail.rotation.y = Math.sin(t * 12) * .6;
      const k = easeInOut(lt / 5); cam.position.set(lerp(.9, .5, k), lerp(1.0, 1.6, k), lerp(6.6, 4.8, k)); cam.lookAt(0, lerp(2.4, 3.2, k), -30); return mundo; }],
    // la mano: los dedos se vuelven hueso
    [45, 49, t => { const lt = t - 45; mundoLight(); sparkle(t); wPet.upd(t); wMig.visible = wDog.visible = false; hand.visible = true;
      hand.position.set(0, 1.35, 4.1); hand.rotation.set(1.2, 0, 0); hand.position.y += Math.sin(lt * 1.5) * .02;
      segs.forEach(s => { const b = lt > .5 + s.at; s.sk.visible = !b; s.bn.visible = b; }); const pb = lt > 2.9; palm.visible = true; palm.material = pb ? boneM : skinH; palmBone.forEach(p => p.visible = pb);
      cam.position.set(.12, 1.65, 6.0); cam.lookAt(0, 1.6, 4.0); return mundo; }],
    [49, 51, t => mundo],
    // recompensa: la ciudad de los muertos de noche
    [51, 58.1, t => { const lt = t - 51; mundoLight(); sparkle(t); wPet.upd(t); hand.visible = false; wMig.visible = wDog.visible = true;
      const z = -1 - lt * .25; wMig.position.set(-.3, bridgeY(z), z); wMig.rotation.y = Math.PI; still(wMig); wDog.position.set(.45, bridgeY(z - .4), z - .4); wDog.rotation.y = Math.PI;
      cityLights.forEach((l, i) => l.visible = (i / cityLights.length) < lt / 2.5);
      const k = easeInOut(lt / 7.1); cam.position.set(lerp(2, 6, k), lerp(2.5, 9.5, k), lerp(6, 17, k)); cam.lookAt(0, lerp(4, 6.5, k), -45); return mundo; }],
    // cierre: la ofrenda
    [58.1, 59.5, t => { const lt = t - 58.1; casaLight(); flick(casaFlames, t); broken.visible = false; casaMig.position.set(0, 0, 9); abuela.position.set(0, 0, 9);
      cam.position.set(lerp(-1.2, -1.6, lt / 1.4), 1.6, lerp(1.4, 1.2, lt / 1.4)); cam.lookAt(-4.0, 1.25, 0); return casa; }],
    [59.5, 60.6, t => { hookShot(t, 0); return calle; }],
  ];

  const OUT = {
    dur: V.T,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 20, t1: 23, lines: ["LA MISMA", "GUITARRA"] },
      { t0: 31.4, t1: 34, lines: ["UNA SOLA VEZ"] },
      { t0: 36, t1: 40, lines: ["LOS PUEDE", "VER"], accent: true, size: 130 },
      { t0: 46.2, t1: 49, lines: ["ANTES DEL", "AMANECER"], accent: true, size: 130 },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "ES SOLO EL COMIENZO."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 55.6, lines: ["COCO"], accent: true, size: 170, sello: "(2017) · 2 ÓSCAR · VELA EN DISNEY+", selloT: 53 },
      { t0: 55.6, t1: 58.1, lines: ["SÍGUEME EN", "VIDEOCLUB 64"], accent: true, size: 110, sello: "MÁS JOYAS QUE CASI NADIE VIO", selloT: 55.8 },
      { t0: 58.1, t1: 60.6, lines: ["¿A QUIÉN PONDRÍAS", "EN TU ALTAR?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Su familia hace zapatos… y odia la música desde hace cuatro generaciones."],
      [8.2, 13, "Así que él toca a escondidas, en el entretecho, con una guitarra que se armó solo."],
      [13.2, 18, "Su ídolo es el músico más famoso de México… que murió hace muchos años."],
      [18.2, 23, "En el altar de muertos encuentra una foto vieja, con la cara rota… y la misma guitarra de su ídolo."],
      [23.2, 28, "Su abuela lo descubre. Y le rompe la guitarra."],
      [28.2, 34, "Esa noche, en pleno Día de Muertos, se mete al mausoleo de su ídolo… y toca su guitarra. Una sola vez."],
      [34.2, 40, "Y de repente, nadie lo puede ver. Pero él sí puede verlos a ellos: a los muertos."],
      [40.2, 45, "Un puente de pétalos lo lleva al mundo de los muertos."],
      [45.2, 49, "Pero si no vuelve antes del amanecer… se queda ahí para siempre."],
      [49.2, 51, "Y eso… es solo el comienzo."],
      [51.4, 55.6, "La película es Coco, de Pixar. Ganó dos Óscar. Está en Disney Plus."],
      [55.7, 58, "Más joyas que casi nadie vio… en Videoclub 64."],
      [58.2, 60.5, "¿A quién pondrías tú en tu altar?"],
    ],
    sfx: [[0, "brisa"], [.3, "strum"], [3, "whoosh"], ...[3.5, 4.1, 4.7, 5.3, 5.9, 6.5, 7.1].map(x => [x, "tick"]),
      [8, "whoosh"], [8.6, "strum"], [10.4, "strum"], [12, "strum"], [13, "whoosh"], [13, "brisa"], [15, "riser"], [17, "pop"],
      [18, "whoosh"], [18.4, "drone"], [20, "pop"], [21.5, "heart"], [22.1, "heart"], [23, "whoosh"], [23.6, "axe"], [24.2, "impact"],
      [28, "whoosh"], [28, "drone"], [29.2, "tick"], [31.6, "riser"], [31.6, "strum"], [31.65, "sparkle"], [31.7, "impact"],
      [34, "whoosh"], [34, "brisa"], [35.5, "heart"], [36, "pop"], [36.1, "sparkle"], [37.2, "heart"],
      [40, "whoosh"], [40, "sparkle"], [41.5, "strum"], [42.5, "sparkle"], [44, "riser"], [45, "whoosh"], [45, "drone"], [45.6, "tick"], [46.1, "tick"], [46.2, "impact"], [46.6, "tick"], [47.1, "tick"], [47.6, "tick"], [48.1, "heart"],
      [51, "whoosh"], [51, "sparkle"], [51.6, "impact"], [51.7, "strum"], [53, "pop"], [53.5, "sparkle"], [55.8, "pop"], [58.1, "whoosh"], [58.4, "strum"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 51 && t < 51.3 ? 1 - (t - 51) / .3 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 31.65) * 4) * .5 + Math.max(0, 1 - Math.abs(t - 46.2) * 6) * .15;
      return { scene, camera: cam, dark, flash };
    },
  };
  OUT.titles = OUT.titles.map(x => ({ ...x, t0: x.t0 < 0 ? x.t0 : fw(x.t0), t1: fw(x.t1), selloT: x.selloT != null ? fw(x.selloT) : undefined }));
  OUT.sfx = OUT.sfx.map(([t, k]) => [+fw(t).toFixed(3), k]);
  OUT.subs = V.subs.map((r, i) => i === 0 ? [r[0], r[1], hookVoice] : r);
  const upd = OUT.update; OUT.update = t => upd(inv(t));
  return OUT;
}
