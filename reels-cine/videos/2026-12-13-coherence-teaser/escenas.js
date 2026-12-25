// Videoclub64 · "¿Quién sacó estas fotos?" — Coherence (2013) · ~44 s · look N64 nocturno · Guía viral v3
// Tiempos de la voz ESTIMADOS (V/HV). Cuando llegue audio/voz.wav: reemplaza V y HV por los medidos y pon VOICE.
import { mat, setWorld, tex, box, prism, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

// Plataforma en Chile (⚠️ confirmar en la app). Solo aparece en la placa, nunca en la voz.
const PLATAFORMA = "PRIME VIDEO";
// Voz David (ElevenLabs) · audio/voz.mp3 → voz_editada.wav (pausas recortadas + 12 % más rápida).
// Las variantes H2–H4 usan voz_cuerpo.wav (sin el gancho H1) hasta que existan sus ganchos grabados.
const VOICE = { H1: "videos/2026-12-13-coherence-teaser/audio/voz_editada.wav" };
const VOICE_CUERPO = "videos/2026-12-13-coherence-teaser/audio/voz_cuerpo.wav";
// Frases MEDIDAS en voz_editada.wav [inicio, fin, texto]
const VOZ = [
  [0.0, 1.43, "¿Quién les sacó estas *fotos*?"],
  [1.56, 3.01, "Estaban en una casa *vecina*."],
  [3.14, 4.62, "Ocho amigos cenan la noche…"],
  [4.76, 5.79, "que pasa un *cometa*."],
  [5.92, 9.15, "En el camino, a una se le rompe la pantalla del celular."],
  [9.28, 9.85, "*Sola*."],
  [9.98, 12.76, "Hasta que se corta la *luz*… en todo el barrio."],
  [12.89, 14.48, "Menos en *una casa*."],
  [14.97, 16.77, "Dos de ellos van a pedir un *teléfono*."],
  [16.9, 18.26, "Con barras de luz *azules*,"],
  [18.4, 19.26, "para no perderse."],
  [19.39, 22.1, "Arriba, el *cometa* cruza todo el cielo."],
  [22.23, 24.15, "Esto es *Videoclub64*:"],
  [24.28, 25.4, "joyitas del cine."],
  [25.54, 26.0, "*Sígueme*."],
  [26.13, 27.99, "Pero vuelven con un golpe en la *cabeza*…"],
  [28.13, 29.79, "y con una caja de esa casa."],
  [29.92, 31.51, "Adentro hay *fotos*."],
  [31.65, 32.95, "Fotos de ellos *ocho*."],
  [33.08, 34.66, "Con *números* escritos atrás."],
  [34.79, 36.36, "Y ahí empiezan las preguntas."],
  [36.5, 37.73, "¿Quién vive en esa *casa*?"],
  [37.87, 39.48, "¿Y por qué tiene fotos *suyas*?"],
  [39.62, 41.46, "Y eso… no es ni la *mitad*."],
  [42.13, 43.69, "Se llama *Coherence*."],
  [43.96, 45.29, "¿Tú habrías ido a esa *casa*?"],
];
// Mapa de tiempos: el montaje se diseñó sobre una lectura estimada (OLD); la voz real manda (NEW).
const ANCHOR = [[0, 0], [3.0, 3.06], [3.1, 3.14], [4.4, 4.76], [5.6, 5.92], [8.0, 9.28], [8.8, 9.98], [9.4, 10.95], [9.9, 11.27], [10.0, 11.45], [11.0, 12.89],
  [12.3, 14.97], [14.3, 16.9], [15.5, 18.4], [16.7, 19.39], [19.9, 22.23], [21.1, 24.28], [22.0, 25.54], [23.0, 26.13], [24.9, 28.13], [26.7, 29.92], [27.7, 31.65],
  [29.0, 33.08], [30.8, 34.79], [32.4, 36.5], [33.9, 37.87], [35.7, 39.62], [37.45, 41.5], [38.0, 42.05], [38.1, 42.13], [39.6, 43.96], [41.4, 45.4], [42.2, 46.2], [99, 103]];
const lin = (t, A, i, j) => { for (let k = 1; k < A.length; k++) if (t <= A[k][i]) { const [a, b] = [A[k - 1], A[k]]; return a[j] + (t - a[i]) * (b[j] - a[j]) / (b[i] - a[i]); } return t; };
const fwd = t => lin(t, ANCHOR, 0, 1), inv = t => lin(t, ANCHOR, 1, 0);

// [texto en pantalla, frases de la voz [[t0,t1,texto]]]
export const HOOKS = {
  H1: [["¿QUIÉN SACÓ", "ESTAS FOTOS?"], [[0.1, 1.5, "¿Quién les sacó estas *fotos*?"], [1.6, 2.9, "Estaban en una casa *vecina*."]]],
  H2: [["NO ERA UN", "APAGÓN NORMAL"], [[0.1, 1.1, "Se corta la *luz*."], [1.2, 2.9, "Pero no es un apagón *normal*."]]],
  H3: [["NO VAYAS", "A ESA CASA"], [[0.1, 1.8, "Si solo esa casa tiene luz…"], [1.9, 2.8, "*no vayas*."]]],
  H4: [["A OSCURAS BAJO", "UN COMETA"], [[0.1, 1.9, "Ocho amigos se quedan a oscuras…"], [2.0, 2.9, "bajo un *cometa*."]]],
};

// Voz del cuerpo (igual para las 4 variantes)
const V = [
  [3.1, 4.3, "Ocho amigos cenan la noche…"], [4.4, 5.4, "que pasa un *cometa*."],
  [5.6, 7.9, "En el camino, a una se le rompe la pantalla del celular."], [8.0, 8.5, "*Sola*."],
  [8.8, 9.9, "Hasta que se corta la *luz*…"], [10.0, 10.8, "en todo el barrio."], [11.0, 12.0, "Menos en *una casa*."],
  [12.3, 14.1, "Dos de ellos van a pedir un *teléfono*."], [14.3, 15.4, "Con barras de luz *azules*,"], [15.5, 16.4, "para no perderse."],
  [16.7, 19.0, "Arriba, el *cometa* cruza todo el cielo."],
  [19.9, 21.0, "Esto es *Videoclub64*:"], [21.1, 21.9, "joyitas del cine."], [22.0, 22.6, "*Sígueme*."],
  [23.0, 24.8, "Pero vuelven con un golpe en la *cabeza*…"], [24.9, 26.4, "y con una caja de esa casa."],
  [26.7, 27.6, "Adentro hay *fotos*."], [27.7, 28.8, "Fotos de ellos *ocho*."], [29.0, 30.4, "Con *números* escritos atrás."],
  [30.8, 32.2, "Y ahí empiezan las preguntas."], [32.4, 33.7, "¿Quién vive en esa *casa*?"], [33.9, 35.4, "¿Y por qué tiene fotos *suyas*?"],
  [35.7, 37.3, "Y eso… no es ni la *mitad*."],
  [38.1, 39.3, "Se llama *Coherence*."],
  [39.6, 41.2, "¿Tú habrías ido a esa *casa*?"],
];
const BLACK = [37.45, 38.0];          // única pausa dramática (0,55 s)
const PL = 41.4, DUR = 42.2;           // placa final + loop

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
  const skyN = tex(64, (g, s, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#070b22"); gr.addColorStop(.6, "#1c2654"); gr.addColorStop(1, "#3a3a6a"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "#dfe8ff"; for (let i = 0; i < 46; i++) g.fillRect(R(i, 64) | 0, R(i + 40, 80) | 0, 1, 1);
  }, 128);
  const grassT = tex(16, g => { g.fillStyle = "#3e6a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#2e5a2e"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 2); });
  const roadT = tex(32, g => { g.fillStyle = "#5a5c66"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#4c4e58"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32), R(i + 11, 32), 2, 2); g.fillStyle = "#d8d0a0"; g.fillRect(15, 2, 2, 12); });
  const sideT = tex(16, g => { g.fillStyle = "#a8a49c"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#8a867e"; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); });
  const sidingT = c => tex(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(0,0,0,.14)"; for (let y = 0; y < 32; y += 4) g.fillRect(0, y, 32, 1); });
  const roofT = tex(16, g => { g.fillStyle = "#4a3a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#3a2c2c"; for (let y = 0; y < 16; y += 3) g.fillRect(0, y, 16, 1); });
  const wallT = tex(32, g => { g.fillStyle = "#e0cfae"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d2bf9c"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); g.fillStyle = "#7a5a3a"; g.fillRect(0, 26, 32, 6); });
  const floorT = tex(32, g => { for (let y = 0; y < 32; y += 4) { g.fillStyle = y % 8 ? "#9a6e44" : "#8a6038"; g.fillRect(0, y, 32, 4); g.fillStyle = "#5a3a20"; g.fillRect(0, y, 32, 1); } });
  const clothT = tex(16, g => { g.fillStyle = "#f2eee4"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#e2dccc"; g.fillRect(0, 7, 16, 1); });
  const winNightT = tex(32, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1030"); gr.addColorStop(1, "#2a3060"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "#c8d8ff"; for (let i = 0; i < 12; i++) g.fillRect(R(i + 70, 32) | 0, R(i + 90, 14) | 0, 1, 1);
    g.save(); g.translate(22, 5); g.rotate(-2.3); const tg = g.createLinearGradient(0, 0, 0, 16); tg.addColorStop(0, "rgba(220,245,255,.95)"); tg.addColorStop(1, "rgba(120,200,255,0)");
    g.fillStyle = tg; g.beginPath(); g.moveTo(-1, 0); g.lineTo(1, 0); g.lineTo(3, 16); g.lineTo(-3, 16); g.closePath(); g.fill(); g.restore(); g.fillStyle = "#fff"; g.fillRect(21, 4, 2, 2); }, 20);
  const screen = (cracked) => tex(32, (g, s, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a4ab8"); gr.addColorStop(1, "#8a4ab0"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "#ffffff"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("21:47", 16, 20);
    for (let i = 0; i < 4; i++) { g.fillStyle = !cracked || i === 0 ? "#ffffff" : "rgba(255,255,255,.3)"; g.fillRect(23 + i * 2, 5 - i, 1, 2 + i); }
    if (cracked) { g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 1; const cx = 21, cy = 40;
      for (let i = 0; i < 9; i++) { const a = i * .73 + .2; let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += Math.cos(a + R(i * 4 + k, .8) - .4) * (5 + R(i + k, 5)); y += Math.sin(a + R(i * 3 + k, .8) - .4) * (5 + R(i + k + 2, 5)); g.lineTo(x, y); } g.stroke(); }
      g.fillStyle = "#ffffff"; g.fillRect(cx - 1, cy - 1, 3, 3); }
  }, 64);
  const scrOK = screen(false), scrCrack = screen(true);
  const PCOL = { em: ["#1a120c", "#2a2a34"], kevin: ["#3a2a1a", "#5a6a7a"], mike: ["#5a4a3a", "#7a3a30"], lee: ["#e0c080", "#d8c49a"], hugh: ["#2a2018", "#4a6a4a"], beth: ["#8a3a1a", "#a03a5a"], amir: ["#141010", "#c8c0b0"], laurie: ["#6a4a2a", "#6a8ac0"] };
  const photoFront = (k, i) => tex(32, (g, s, h) => {
    g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, s, h); g.fillStyle = ["#5a6a8a", "#7a6a5a", "#4a6a6a", "#8a7a6a"][i % 4]; g.fillRect(3, 3, 26, 26);
    const P = PCOL[k]; g.fillStyle = P[1]; g.fillRect(8, 21, 16, 8); g.fillStyle = k === "amir" ? "#a8744e" : "#e0ad86"; g.fillRect(11, 9, 10, 12);
    g.fillStyle = P[0]; g.fillRect(10, 7, 12, 4); if (["em", "lee", "beth", "laurie"].includes(k)) { g.fillRect(9, 9, 2, 12); g.fillRect(21, 9, 2, 12); }
    g.fillStyle = "#222"; g.fillRect(13, 13, 2, 2); g.fillRect(17, 13, 2, 2);
  }, 38);
  const photoBack = n => tex(32, (g, s, h) => { g.fillStyle = "#ece6d8"; g.fillRect(0, 0, s, h); g.font = "bold 22px serif"; g.fillStyle = "#1a1a60"; g.textAlign = "center"; g.fillText(String(n), 16, 27); }, 38);
  const cardboardT = tex(16, g => { g.fillStyle = "#b89064"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#a07c54"; g.fillRect(0, 7, 16, 2); });

  // ---------- cometa 3D (material básico: no le afecta la niebla) ----------
  function cometa(s = 1) {
    const g = new THREE.Group();
    const add = (geo, c, o, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: false, fog: false })); m.position.set(x, y, z); g.add(m); return m; };
    add(new THREE.SphereGeometry(1.2 * s, 10, 8), 0xffffff, 1);
    add(new THREE.SphereGeometry(2.6 * s, 10, 8), 0x9ad8ff, .35);
    const t1 = add(new THREE.ConeGeometry(2.4 * s, 34 * s, 10, 1, true), 0x8acfff, .28, 0, 17 * s, 0);
    const t2 = add(new THREE.ConeGeometry(1.1 * s, 26 * s, 8, 1, true), 0xe8f6ff, .45, 0, 13 * s, 0);
    t1.rotation.x = t2.rotation.x = Math.PI; // la base del cono queda en la cabeza
    g.children.forEach(m => m.renderOrder = 5); return g;
  }

  // ================= CALLE =================
  const street = new THREE.Scene(); street.background = skyN;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat(0xffffff, { map: grassT, repeat: 70 })); ground.rotation.x = -Math.PI / 2; street.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 90), mat(0xffffff, { map: roadT })); road.rotation.x = -Math.PI / 2; road.position.set(0, .02, -10); street.add(road);
  road.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 15; }); road.geometry.attributes.uv.needsUpdate = true;
  for (const x of [-4, 4]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(2, 90), mat(0xffffff, { map: sideT })); sw.rotation.x = -Math.PI / 2; sw.position.set(x, .04, -10); street.add(sw);
    sw.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 45; }); sw.geometry.attributes.uv.needsUpdate = true; }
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
  const Ls = [[-10, 14], [-10, 2], [-10, -10], [-10, -22], [-10, -34]], Rs = [[10, 14], [10, 2], [10, -10], [10, -22], [10, -34]];
  Ls.forEach(([x, z], i) => { const h = casa(cols[i]); h.position.set(x, 0, z); h.rotation.y = Math.PI / 2; });
  Rs.forEach(([x, z], i) => { const h = casa(cols[i + 5]); h.position.set(x, 0, z); h.rotation.y = -Math.PI / 2; });
  const litWin = glow(WARM);
  const endH = casa("#d8d0bc", 8, litWin); endH.position.set(0, 0, -46); endH.scale.setScalar(1.15);
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (14 + R(i, 4)), z = 16 - i * 4.4; cone(street, 1.4, 4 + R(i, 2), 6, mat(0x1e3a26), x, 0, z); box(street, .3, 1, .3, mat(0x3a2a1a), x, .5, z); }
  // barrio de fondo para el WOW (casitas bajas a ambos lados)
  for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, x = side * (24 + R(i, 40)), z = 20 - R(i + 9, 110);
    const g = new THREE.Group(); box(g, 5, 2.6, 4.4, mat(0xffffff, { map: sidingT(cols[i % 10]) }), 0, 1.3, 0); prism(g, 5.6, 1.4, 5, mat(0xffffff, { map: roofT }), 0, 2.6, 0); g.position.set(x, 0, z); g.rotation.y = R(i, 3); street.add(g); }
  const lamps = []; for (const z of [8, -6, -20, -34]) for (const x of [-5.2, 5.2]) { box(street, .14, 4, .14, mat(0x3a3a40), x, 2, z); lamps.push(box(street, .5, .2, .5, glow(0xffe6a8), x - Math.sign(x) * .25, 4, z)); }
  const comet = cometa(2.6); street.add(comet); comet.position.set(16, 40, -92); comet.rotation.z = -.8;
  const sCast = {}; for (const k of ["em", "kevin", "mike", "lee", "hugh", "beth", "amir", "laurie"]) { sCast[k] = persona(k); street.add(sCast[k]); sCast[k].visible = false; }
  const stick = (p, on = true) => { if (!p.userData.stick) p.userData.stick = box(p.userData.armR, .06, .34, .06, glow(BLUE), 0, -.72, .08); p.userData.stick.visible = on; };
  const sideOff = (on) => houses.forEach(h => { if (h === endH) return; h.userData.winM.uniforms.uEmis.value.set(on ? WARM : 0); h.userData.porch.material.uniforms.uEmis.value.set(on ? 0xfff0c0 : 0); });
  const streetLit = all => {
    sideOff(all); lamps.forEach(l => l.material.uniforms.uEmis.value.set(all ? 0xffe6a8 : 0));
    litWin.uniforms.uEmis.value.set(WARM); endH.userData.porch.material.uniforms.uEmis.value.set(0xfff0c0);
    setWorld({ amb: all ? 0xa0a8cc : 0x8088b4, sunDir: [.5, -1, .3], sunCol: all ? 0x9aa8d4 : 0x8494c4, ptPos: [0, 3, -42], ptCol: 0xffc880, ptFall: .12, fogNear: 22, fogFar: 110, fogCol: 0x161c3a });
  };
  const castOff = () => Object.values(sCast).forEach(p => p.visible = false);

  // ================= CELULAR =================
  const phoneS = new THREE.Scene(); phoneS.background = new THREE.Color(0x0a0c18);
  const phone = new THREE.Group(); phoneS.add(phone);
  box(phone, .72, 1.42, .08, mat(0x16161c), 0, 0, 0);
  const scrM = mat(0x000000, { map: scrOK, emis: 0xffffff }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.64, 1.3), scrM); scr.position.z = .045; phone.add(scr);
  const skinM = mat(0xe0ad86); box(phone, .9, .5, .2, skinM, .1, -.72, -.08); box(phone, .14, .5, .14, skinM, -.42, -.25, .02); box(phone, .1, .32, .12, skinM, .42, -.15, .0);
  box(phone, .7, .6, .5, mat(0x2a2a34), .25, -1.15, -.15);
  const bokeh = []; for (let i = 0; i < 10; i++) bokeh.push(box(phoneS, .25, .25, .02, glow([0xffc870, 0xff6a50, 0xfff0d0][i % 3]), -3 + R(i, 6), -1.5 + R(i + 5, 3.5), -6 - R(i, 3)));
  const phoneLight = () => setWorld({ amb: 0x8a86a0, sunDir: [0, -.2, -1], sunCol: 0x9aa0d0, ptPos: [0, 0, 1], ptCol: 0x6a6ac0, ptFall: .5, fogNear: 4, fogFar: 14, fogCol: 0x0a0c18 });

  // ================= COMEDOR =================
  const dine = new THREE.Scene(); dine.background = new THREE.Color(0x0a0806);
  const droom = new THREE.Mesh(roomGeo(10, 3.4, 8), mat(0xffffff, { map: wallT, repeat: 4 })); droom.position.y = 1.7; dine.add(droom);
  const dfl = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), mat(0xffffff, { map: floorT, repeat: 6 })); dfl.rotation.x = -Math.PI / 2; dfl.position.y = .01; dine.add(dfl);
  // ventana en la cabecera (x = -5) con el cometa
  const dwin = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), mat(0x000000, { map: winNightT, emis: 0xffffff })); dwin.position.set(-4.97, 1.85, 0); dwin.rotation.y = Math.PI / 2; dine.add(dwin);
  box(dine, .1, .1, 2.8, mat(0xf0f0f0), -4.95, 1.0, 0); box(dine, .08, 1.7, .08, mat(0xf0f0f0), -4.95, 1.85, 0);
  box(dine, 4.8, .1, 1.7, mat(0xc8c0b0, { map: clothT, repeat: 3 }), 0, .8, 0);
  for (const [x, z] of [[-2.2, -.7], [2.2, -.7], [-2.2, .7], [2.2, .7]]) box(dine, .1, .78, .1, mat(0x5a3a20), x, .39, z);
  const lampM = glow(0xffe0a0); box(dine, .02, .9, .02, mat(0x202020), 0, 2.95, 0); cone(dine, .45, .4, 8, mat(0x3a3020), 0, 2.2, 0); box(dine, .22, .12, .22, lampM, 0, 2.22, 0);
  const SEATS = { em: [-1.65, 1.05], kevin: [-.55, 1.05], hugh: [.55, 1.05], beth: [1.65, 1.05], mike: [-1.65, -1.05], lee: [-.55, -1.05], amir: [.55, -1.05], laurie: [1.65, -1.05] };
  const dCast = {};
  for (const [k, [x, z]] of Object.entries(SEATS)) { const p = persona(k); dine.add(p); p.position.set(x, -.38, z); look(p, x, 0); p.userData.seat = [x, z]; dCast[k] = p;
    box(dine, .6, 1.1, .1, mat(0x6a4a2a), x, .55, z + Math.sign(z) * .3); box(dine, .3, .02, .3, mat(0xf8f8f8), x, .86, z * .55);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.05, .03, .2, 6), mat(0xffffff, { emis: 0x4a0a14 })); gl.position.set(x + .25, .96, z * .5); dine.add(gl); }
  const bump = box(dCast.hugh.userData.head, .12, .08, .04, mat(0xb02020, { emis: 0x400000 }), .08, .38, .18); bump.visible = false;
  const candles = []; for (const x of [-2.0, 2.0, -.15]) { const b = box(dine, .08, .3, .08, mat(0xf4f0e0), x, 1.0, x === -.15 ? .45 : 0); const f = box(dine, .05, .09, .05, glow(0xffb040), x, 1.2, x === -.15 ? .45 : 0); candles.push(b, f); }
  const sticks = []; for (let i = 0; i < 5; i++) { const s = box(dine, .05, .02, .34, glow(BLUE), -1.8 + i * .9, .87, (i % 2 ? .35 : -.35)); s.rotation.y = R(i, 2); sticks.push(s); }
  const cbox = new THREE.Group(); dine.add(cbox); const cbM = mat(0xffffff, { map: cardboardT });
  box(cbox, .7, .04, .5, cbM, 0, 0, 0); box(cbox, .7, .3, .04, cbM, 0, .15, .25); box(cbox, .7, .3, .04, cbM, 0, .15, -.25); box(cbox, .04, .3, .5, cbM, .35, .15, 0); box(cbox, .04, .3, .5, cbM, -.35, .15, 0);
  const paddle = new THREE.Group(); cbox.add(paddle); paddle.add(new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .03, 10), mat(0xc02020))); box(paddle, .06, .03, .2, mat(0x8a5a30), 0, 0, .24); paddle.position.set(.12, .08, -.05); paddle.rotation.y = .6;
  const photos = Object.keys(SEATS).map((k, i) => { const g = new THREE.Group(); dine.add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.32, .38), mat(0xffffff, { map: photoFront(k, i) })); f.rotation.x = -Math.PI / 2; g.add(f);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(.32, .38), mat(0xffffff, { map: photoBack(i + 1) })); b.rotation.x = Math.PI / 2; b.rotation.z = Math.PI; b.position.y = -.002; g.add(b);
    g.userData.base = [-.95 + (i % 4) * .5 + R(i, .12), .866, i < 4 ? -.28 : .28, R(i + 3, .5) - .25]; return g; });
  const flick = t => { const fl = (Math.sin(t * 23) + Math.sin(t * 37)) * .12; candles.forEach((c, i) => { if (i % 2) c.scale.y = 1 + fl; }); };
  const dineOn = () => { lampM.uniforms.uEmis.value.set(0xffe0a0); candles.forEach(c => c.visible = false); sticks.forEach(s => s.visible = false);
    setWorld({ amb: 0xb0a090, sunDir: [.2, -1, .3], sunCol: 0xffe2c0, ptPos: [0, 2.1, 0], ptCol: 0xffd0a0, ptFall: .06, fogNear: 6, fogFar: 22, fogCol: 0x1a1410 }); };
  const dineOff = (t = 0) => { lampM.uniforms.uEmis.value.set(0x000000); candles.forEach(c => c.visible = true); sticks.forEach(s => s.visible = true); flick(t);
    setWorld({ amb: 0x7c84b0, sunDir: [.2, -1, .3], sunCol: 0x404a80, ptPos: [0, 1.6, 0], ptCol: 0xffb070, ptFall: .1, fogNear: 4, fogFar: 15, fogCol: 0x06070e }); };
  const seatAll = () => { for (const p of Object.values(dCast)) { const [x, z] = p.userData.seat; p.position.set(x, -.38, z); look(p, x, 0); p.userData.head.rotation.set(0, 0, 0); still(p); p.visible = true; p.userData.face("neutral"); } bump.visible = false; };
  const showBox = (on, open = false) => { cbox.visible = on; photos.forEach(p => p.visible = open); };
  const layPhotos = (d = 1) => photos.forEach((g, i) => { const [x, y, z, r] = g.userData.base; const k = easeOut(clamp(d * 8 - i * .9)); g.position.set(lerp(1.4, x, k), y + (1 - k) * .3, lerp(0, z, k)); g.rotation.set(0, r, 0); });

  // ================= GANCHOS (cuadro 1 con movimiento; el último plano repite su lt=0) =================
  const hookShots = {
    // H1: fotos sobre la mesa a la luz de la vela; una entra deslizándose
    H1: lt => { dineOff(lt); seatAll(); Object.values(dCast).forEach(p => p.visible = false); showBox(true, true); cbox.position.set(1.4, .86, 0); cbox.rotation.y = .2; layPhotos(1);
      const s = photos[0]; const k = easeOut(prog(lt, 0, 1.1)); s.position.set(lerp(-.25, -.62, k), .87, lerp(-.75, -.12, k)); s.rotation.set(0, lerp(.9, .15, k), 0);
      cam.position.set(lerp(-.42, -.38, lt / 3), lerp(1.55, 1.42, lt / 3), lerp(.42, .36, lt / 3)); cam.lookAt(-.42, .86, -.1); return dine; },
    // H2: las ventanas se apagan una por una hacia el fondo, menos la última casa
    H2: lt => { streetLit(true); castOff(); const order = [0, 5, 1, 6, 2, 7, 3, 8, 4, 9];
      order.forEach((hi, n) => { const on = lt < .25 + n * .22; houses[hi].userData.winM.uniforms.uEmis.value.set(on ? WARM : 0); houses[hi].userData.porch.material.uniforms.uEmis.value.set(on ? 0xfff0c0 : 0); });
      lamps.forEach((l, i) => l.material.uniforms.uEmis.value.set(lt < .3 + i * .2 ? 0xffe6a8 : 0)); const k = easeInOut(lt / 3);
      cam.position.set(.3, lerp(1.9, 2.0, k), lerp(4, -2, k)); cam.lookAt(0, 3.0, -46); return street; },
    // H3: la casa encendida, grande; la luz de la puerta parpadea
    H3: lt => { streetLit(false); castOff(); endH.userData.porch.material.uniforms.uEmis.value.set(Math.floor(lt * 9) % 4 === 1 ? 0x201810 : 0xfff0c0); const k = easeInOut(lt / 3);
      cam.position.set(lerp(.6, .3, k), lerp(1.8, 1.9, k), lerp(-28, -31, k)); cam.lookAt(0, 3.0, -46); return street; },
    // H4: comedor a oscuras, velas, todos miran hacia la ventana del cometa
    H4: lt => { dineOff(lt); seatAll(); showBox(false);
      Object.values(dCast).forEach((p, i) => { const a = Math.atan2(-5 - p.position.x, -p.position.z) - p.rotation.y; p.userData.head.rotation.y = clamp(a, -1.2, 1.2) * easeOut(prog(lt, .1 + i * .08, .6)); p.userData.head.rotation.x = -.15; });
      const k = easeInOut(lt / 3); cam.position.set(lerp(3.4, 2.9, k), lerp(1.75, 1.65, k), lerp(.35, .25, k)); cam.lookAt(-5, 1.6, 0); return dine; },
  };
  const hookShot = hookShots[hook] || hookShots.H1;

  // ================= TOMAS (tiempos absolutos, calzan con V) =================
  const SH = [
    [0, 3.0, t => hookShot(t)],
    // 3–5,5 · comedor cálido, ríen; por la ventana, el cometa
    [3.0, 5.5, t => { const lt = t - 3; dineOn(); seatAll(); showBox(false);
      Object.values(dCast).forEach((p, i) => { p.userData.face(Math.sin(t * 1.3 + i * 1.7) > .1 ? "grin" : "smile"); p.userData.head.rotation.y = Math.sin(t * .9 + i) * .35; if (i % 3 === 0) p.userData.armR.rotation.x = -.9 - Math.sin(t * 2 + i) * .25; });
      const k = easeInOut(lt / 2.5); cam.position.set(lerp(4.7, 4.2, k), lerp(2.3, 2.1, k), lerp(.4, .2, k)); cam.lookAt(-3, 1.2, 0); return dine; }],
    // 5,5–8,7 · celular: la pantalla se rompe sola en "Sola"
    [5.5, 8.7, t => { const lt = t - 5.5; phoneLight(); const c = t > 8.0; scrM.uniforms.map.value = c ? scrCrack : scrOK;
      phone.position.set(0, -.1, 0); phone.rotation.set(-.15, .25 + Math.sin(lt * .7) * .03, .04 + (c ? Math.sin((t - 8) * 60) * .02 * (1 - prog(t, 8, .3)) : 0));
      bokeh.forEach((b, i) => { b.position.x = -3 + R(i, 6) + lt * .25; });
      const k = easeInOut(lt / 3.2); cam.position.set(lerp(.5, .2, k), lerp(.5, .3, k), lerp(2.9, 2.2, k)); cam.lookAt(0, -.1, 0); return phoneS; }],
    // 8,7–10,6 · se corta la luz (en "luz", 9,4)
    [8.7, 10.6, t => { const lt = t - 8.7; const off = t > 9.4; off ? dineOff(t) : dineOn(); seatAll(); showBox(false);
      Object.values(dCast).forEach((p, i) => { p.userData.face(off ? "neutral" : "smile"); if (off) { p.userData.head.rotation.x = -.2 * easeOut(prog(t, 9.5, .4)); p.userData.head.rotation.y = (i % 2 ? .5 : -.5) * easeOut(prog(t, 9.5 + i * .06, .5)); } });
      const k = easeInOut(lt / 1.9); cam.position.set(lerp(-4.4, -4.0, k), lerp(2.2, 2.0, k), lerp(-.3, -.2, k)); cam.lookAt(1.2, .9, 0); return dine; }],
    // 10,6–12,2 · calle negra; al fondo, una sola casa (sting + punch-in en "una casa")
    [10.6, 12.2, t => { const lt = t - 10.6; streetLit(false); castOff(); const k = easeInOut(lt / 1.6);
      cam.position.set(lerp(-.4, -.2, k), lerp(2.0, 1.9, k), lerp(-4, -8, k)); cam.lookAt(0, 3.0, -46); return street; }],
    // 12,2–14,2 · antejardín: el grupo con barras azules; dos avanzan
    [12.2, 14.2, t => { const lt = t - 12.2; streetLit(false); castOff();
      const G = [["em", -5.6, .2], ["kevin", -4.8, 1.4], ["mike", -6.0, 2.4], ["lee", -5.0, 3.0], ["hugh", -4.2, -.2], ["amir", -3.6, .8]];
      G.forEach(([k, x, z], i) => { const p = sCast[k]; p.visible = true; p.position.set(x, 0, z); look(p, 0, -46); still(p); stick(p, true); p.userData.armR.rotation.x = -.7; p.userData.face("neutral"); });
      const w = easeInOut(prog(lt, .4, 1.6)); sCast.hugh.position.x = lerp(-4.2, -2.4, w); sCast.amir.position.x = lerp(-3.6, -1.6, w); if (w > 0 && w < 1) { walk(sCast.hugh, lt); walk(sCast.amir, lt + 1); }
      sCast.em.userData.head.rotation.y = .5 * easeOut(prog(lt, .5, .6)); // lo mira irse
      setWorld({ ptPos: [-4.4, 1.4, 1.2], ptCol: BLUE, ptFall: .25 });
      const k = easeInOut(lt / 2); cam.position.set(lerp(-6.8, -6.4, k), lerp(2.3, 2.2, k), lerp(5.6, 4.8, k)); cam.lookAt(-1.4, 1.6, -12); return street; }],
    // 14,2–16,6 · caminan por la calle oscura (cámara detrás)
    [14.2, 16.6, t => { const lt = t - 14.2; streetLit(false); castOff(); const hu = sCast.hugh, am = sCast.amir; hu.visible = am.visible = true; stick(hu); stick(am);
      const z0 = lerp(0, -6, lt / 2.4); hu.position.set(-.7, 0, z0); am.position.set(.7, 0, z0 - .4); look(hu, -.7, -46); look(am, .7, -46); walk(hu, lt, 4); walk(am, lt + 1, 4); hu.userData.armR.rotation.x = am.userData.armR.rotation.x = -.6;
      setWorld({ ptPos: [0, 1.4, z0 - .2], ptCol: BLUE, ptFall: .2 }); cam.position.set(1.1, 1.9, z0 + 4.2); cam.lookAt(0, 1.8, z0 - 20); return street; }],
    // 16,6–19,9 · WOW: la cámara sube y se aleja; el barrio a oscuras y el cometa enorme
    [16.6, 19.9, t => { const lt = t - 16.6; streetLit(false); castOff(); const hu = sCast.hugh, am = sCast.amir; hu.visible = am.visible = true; stick(hu); stick(am);
      const z0 = lerp(-6, -9, lt / 3.3); hu.position.set(-.7, 0, z0); am.position.set(.7, 0, z0 - .4); look(hu, -.7, -46); look(am, .7, -46); walk(hu, lt, 4); walk(am, lt + 1, 4);
      setWorld({ ptPos: [0, 1.4, z0 - .2], ptCol: BLUE, ptFall: .2 });
      const k = easeInOut(lt / 3.3); cam.position.set(lerp(1.2, 0, k), lerp(2.2, 14, k), lerp(z0 + 4, 22, k)); cam.lookAt(lerp(0, 5, k), lerp(1.8, 15, k), lerp(z0 - 20, -60, k)); return street; }],
    // 19,9–23 · CTA: los dos caminan de frente, la cámara los rodea
    [19.9, 23.0, t => { const lt = t - 19.9; streetLit(false); castOff(); const hu = sCast.hugh, am = sCast.amir; hu.visible = am.visible = true; stick(hu); stick(am);
      const z0 = lerp(-10, -13, lt / 3.1); hu.position.set(-.6, 0, z0); am.position.set(.5, 0, z0 - .9); look(hu, -.6, -46); look(am, .5, -46); walk(hu, lt, 4); walk(am, lt + 1, 4); hu.userData.armR.rotation.x = am.userData.armR.rotation.x = -.9;
      hu.userData.face("neutral"); am.userData.face("neutral"); setWorld({ amb: 0x9aa4d0, ptPos: [0, 1.7, z0 - 1.4], ptCol: 0x7ad0ff, ptFall: .08 });
      const a = lerp(-.5, .5, easeInOut(lt / 3.1)); cam.position.set(Math.sin(a) * 6, 2.1, z0 - .4 - Math.cos(a) * 6); cam.lookAt(0, 1.2, z0 - .4); return street; }],
    // 23–24,9 · vuelven: él con un golpe en la frente (punch-in en "cabeza")
    [23.0, 24.9, t => { const lt = t - 23; dineOff(t); seatAll(); showBox(true, false); bump.visible = true;
      const hu = dCast.hugh, am = dCast.amir; const w = easeOut(prog(lt, 0, 1.2)); hu.position.set(lerp(4.2, 2.9, w), 0, .3); am.position.set(lerp(4.6, 3.3, w), 0, -.6); look(hu, 0, 0); look(am, 0, 0);
      if (w < 1) { walk(hu, lt); walk(am, lt + 1); } am.userData.armL.rotation.x = am.userData.armR.rotation.x = -1.2; cbox.position.set(am.position.x - .55, 1.22, -.6); cbox.rotation.y = .2;
      Object.entries(dCast).forEach(([k, p]) => { if (k === "hugh" || k === "amir") return; p.userData.head.rotation.y = easeInOut(prog(lt, .2, .8)) * (Math.atan2(3 - p.position.x, -p.position.z) - p.rotation.y) * .7; });
      const k = easeInOut(lt / 1.9); cam.position.set(lerp(1.4, 1.75, k), lerp(1.95, 1.9, k), lerp(.9, .7, k)); cam.lookAt(2.9, 1.95, .3); return dine; }],
    // 24,9–26,6 · la caja cae sobre la mesa; todos la miran
    [24.9, 26.6, t => { const lt = t - 24.9; dineOff(t); seatAll(); showBox(true, false); bump.visible = true;
      const hu = dCast.hugh, am = dCast.amir; hu.position.set(2.9, 0, .3); am.position.set(3.3, 0, -.6); look(hu, 0, 0); look(am, 0, 0); am.userData.armL.rotation.x = am.userData.armR.rotation.x = -1.2 + easeInOut(prog(lt, .3, .8)) * .6;
      const put = easeInOut(prog(lt, .1, .7)); cbox.position.set(lerp(2.75, 1.6, put), lerp(1.22, .86, put), lerp(-.6, -.1, put)); cbox.rotation.y = .2;
      Object.entries(dCast).forEach(([k, p]) => { if (k === "hugh" || k === "amir") return; p.userData.head.rotation.x = -.25 * easeOut(prog(lt, .7, .4)); p.userData.head.rotation.y = (Math.atan2(1.6 - p.position.x, -p.position.z) - p.rotation.y) * .6; });
      const k = easeInOut(lt / 1.7); cam.position.set(lerp(-3.6, -3.1, k), lerp(2.1, 1.9, k), lerp(-.5, -.35, k)); cam.lookAt(1.6, 1.0, 0); return dine; }],
    // 26,6–29 · cenital: las fotos se reparten
    [26.6, 29.0, t => { const lt = t - 26.6; dineOff(t); seatAll(); dCast.hugh.visible = dCast.amir.visible = false; showBox(true, true); cbox.position.set(1.4, .86, 0); cbox.rotation.y = .2;
      layPhotos(prog(lt, 0, 1.6)); photos[2].rotation.z = 0;
      const k = easeInOut(lt / 2.4); cam.position.set(lerp(-.1, -.25, k), lerp(2.3, 1.95, k), lerp(.6, .5, k)); cam.lookAt(-.1, .86, -.05); return dine; }],
    // 29–30,8 · una foto se da vuelta: "3" (punch-in en "números")
    [29.0, 30.8, t => { const lt = t - 29; dineOff(t); seatAll(); dCast.hugh.visible = dCast.amir.visible = false; showBox(true, true); cbox.position.set(1.4, .86, 0); layPhotos(1);
      const f = photos[2]; const fl = easeInOut(prog(lt, .1, .7)); f.rotation.z = fl * Math.PI; f.position.y = .866 + Math.sin(fl * Math.PI) * .2;
      const [x, , z] = f.userData.base; cam.position.set(x - .05, lerp(1.6, 1.45, lt / 1.8), z + .42); cam.lookAt(x, .86, z - .02); return dine; }],
    // 30,8–32,4 · ella mira las fotos y levanta la vista
    [30.8, 32.4, t => { const lt = t - 30.8; dineOff(t); seatAll(); dCast.hugh.visible = dCast.amir.visible = false; showBox(true, true); cbox.position.set(1.4, .86, 0); layPhotos(1); photos[2].rotation.z = Math.PI;
      const em = dCast.em; em.userData.head.rotation.x = lerp(.35, -.1, easeInOut(prog(lt, .6, .6))); em.userData.armR.rotation.x = -.9;
      dCast.kevin.userData.head.rotation.y = -.5 * easeOut(prog(lt, .9, .5));
      const k = easeInOut(lt / 1.6); cam.position.set(lerp(-1.9, -1.7, k), lerp(1.55, 1.5, k), lerp(-.35, -.15, k)); cam.lookAt(-1.65, 1.35, 1.05); return dine; }],
    // 32,4–34 · avance por la calle hacia la casa encendida
    [32.4, 34.0, t => { const lt = t - 32.4; streetLit(false); castOff(); const k = easeInOut(lt / 1.6);
      cam.position.set(lerp(-.3, -.1, k), 1.7, lerp(-14, -22, k)); cam.lookAt(0, 2.6, -46); return street; }],
    // 34–35,8 · la ventana de esa casa parpadea
    [34.0, 35.8, t => { const lt = t - 34; streetLit(false); castOff(); litWin.uniforms.uEmis.value.set(lt > 1.0 && Math.floor(t * 18) % 3 === 0 ? 0x5a4020 : WARM);
      cam.position.set(lerp(-2.6, -2.2, lt / 1.8), 2.0, lerp(-31, -33, lt / 1.8)); cam.lookAt(-2.4, 2.1, -46); return street; }],
    // 35,8–37,45 · la casa desde lejos, la cámara retrocede
    [35.8, 37.45, t => { const lt = t - 35.8; streetLit(false); castOff(); const k = easeInOut(lt / 1.65);
      cam.position.set(.3, lerp(2.2, 3.2, k), lerp(-18, -6, k)); cam.lookAt(0, 2.8, -46); return street; }],
    [37.45, 38.0, t => street], // negro
    // NOMBRE: "Se llama Coherence" · barrio y cometa desde arriba
    [38.0, 39.5, t => { const lt = t - 38; streetLit(false); castOff(); const k = easeInOut(lt / 1.5);
      cam.position.set(lerp(-3, -1.5, k), lerp(13, 14, k), lerp(24, 21.5, k)); cam.lookAt(5, 15, -60); return street; }],
    // CIERRE: la casa encendida, la cámara se acerca
    [39.5, 41.4, t => { const lt = t - 39.5; streetLit(false); castOff(); const k = easeInOut(lt / 1.9);
      cam.position.set(.3, lerp(2.0, 2.1, k), lerp(-20, -27, k)); cam.lookAt(0, 3.0, -46); return street; }],
    // placa final + LOOP: mismo encuadre del cuadro 1
    [41.4, 99, t => hookShot(0)],
  ];

  // punch-ins (máx. 1 cada 3 s) en las palabras fuertes
  const PUNCH = [[8.0, 8.7], [11.2, 12.2], [24.3, 24.9], [29.3, 30.8], [38.5, 39.5], [40.6, 41.4]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]).filter(c => c !== 37.45 && c !== 38.0);

  const TITLES = [
      { t0: -1, t1: 3.0, lines: hookLines },
      { t0: 11.1, t1: 12.2, lines: ["MENOS", "UNA CASA"], accent: true, size: 130 },
      { t0: 12.4, t1: 15.6, lines: ["COHERENCE"], size: 150, sello: `(2013) · VELA EN ${PLATAFORMA}`, selloT: 12.8 },
      { t0: 19.9, t1: 23.0, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 20.4 },
      { t0: 27.7, t1: 30.8, lines: ["FOTOS", "DE ELLOS"], accent: true, size: 130 },
      { t0: 32.4, t1: 35.8, lines: ["¿QUIÉN VIVE", "EN ESA CASA?"] },
      { t0: 38.0, t1: PL, lines: ["COHERENCE"], accent: true, size: 170, sello: `(2013) · VELA EN ${PLATAFORMA}`, selloT: 38.4 },
      { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
    ];
  const SFX = [
      // cama musical bajita y continua (se baja sola bajo la voz)
      ...range(0, DUR - 2, 5).map(x => [x, "pad"]), ...range(0, DUR - 3, 6).map(x => [x, "drone"]),
      [0, "impact"], ...(hook === "H1" ? [[.1, "whoosh"]] : hook === "H2" ? [.25, .69, 1.13, 1.57].map(x => [x, "tick"]) : hook === "H3" ? [[.4, "heart"], [1.2, "heart"]] : [[.2, "wind"]]),
      ...cuts.map(c => [c - .08, "whoosh"]),
      [3.0, "hum"], [8.0, "glass"], [8.0, "pop"], [9.4, "impact"], [9.45, "axe"],
      [10.0, "riser"], [11.2, "impact"], [11.2, "axe"],                               // STING del giro
      [12.2, "wind"], [12.6, "tick"], [13.0, "tick"], [16.6, "hum"], [16.6, "riser"], [17.4, "drone"], [19.9, "pop"], [20.4, "pop"],
      [23.0, "door"], [24.3, "pop"], [25.6, "impact"], ...[26.7, 26.9, 27.1, 27.3, 27.5, 27.7].map(x => [x, "tick"]), [29.3, "pop"], [29.4, "heart"],
      [31.0, "heart"], [31.6, "heart"], [32.4, "wind"], [34.0, "drone"], [35.0, "heart"], [35.6, "heart"], [37.45, "axe"],
      [38.0, "impact"], [38.0, "hum"], [38.4, "pop"], [39.5, "riser"], [40.6, "tick"], [PL, "impact"],
    ];

  return {
    dur: fwd(DUR),
    voice: VOICE[hook] || VOICE_CUERPO,
    watermark: "Videoclub64",
    subStyle: { y: 1130, size: 92, maxWords: 3 },
    titles: TITLES.map(x => ({ ...x, t0: x.t0 < 0 ? x.t0 : fwd(x.t0), t1: fwd(x.t1), selloT: x.selloT === undefined ? undefined : fwd(x.selloT) })),
    subs: (hook === "H1" ? VOZ : VOZ.slice(2)).map(([a, b, s], i, all) => [a - .05, Math.min(b + .15, i < all.length - 1 ? all[i + 1][0] - .02 : b + .3), s]),
    sfx: SFX.map(([t, k]) => [fwd(t), k]),
    update(t) {
      const tn = t; t = inv(t);
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      const dark = (t >= BLACK[0] && t < BLACK[1]) || (t >= 9.4 && t < 9.55) ? 1 : 0;
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(8.0, 8, .3) + fl(11.2, 6, .3) + fl(20.0, 6, .2);
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
