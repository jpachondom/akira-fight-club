// Videoclub64 · "¿Por qué está desapareciendo esta foto?" — Volver al futuro (1985) · 50 s · look N64
// Voz: David (ElevenLabs v3) · audio/voz.mp3 sin editar (49,0 s). Tiempos MEDIDOS con silencedetect.
import { mat, setWorld, tex, box, prism, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

const PLATAFORMA = "HBO MAX";
const VOICE = "videos/2026-12-14-volver-al-futuro-teaser/audio/voz.wav";
const VOZ = [
  [0.0, 2.27, "¿Por qué está desapareciendo esta *foto*?"],
  [2.74, 6.12, "Porque el chico que la tiene viajó *treinta años* al pasado…"],
  [6.54, 9.43, "y sin querer, evitó que sus papás se *conocieran*."],
  [9.97, 11.48, "Pero lo peor no era eso…"],
  [12.03, 14.2, "su propia *mamá*, de joven…"],
  [14.42, 15.65, "se *enamoró* de él."],
  [16.01, 18.2, "Si no logra que sus papás se besen en el *baile*…"],
  [18.3, 20.62, "él y sus hermanos dejan de *existir*."],
  [21.01, 22.14, "Y su única salida:"],
  [22.45, 23.11, "un *rayo*…"],
  [23.42, 24.82, "que va a caer en un *reloj*,"],
  [25.0, 26.38, "a una hora *exacta*."],
  [26.78, 28.82, "Esto es *Videoclub64*:"],
  [29.04, 30.11, "joyitas del cine."],
  [30.39, 30.81, "*Sígueme*."],
  [31.17, 32.02, "Y el dato loco:"],
  [32.3, 35.24, "durante seis semanas, Marty fue *otro actor*."],
  [35.52, 36.69, "Ya estaban filmando…"],
  [36.93, 37.81, "y lo *despidieron*."],
  [38.14, 41.41, "Michael J. Fox lo reemplazó grabando una serie de tele de *día*…"],
  [41.61, 43.28, "y esta película de *noche*."],
  [43.52, 45.84, "Mándaselo a quien la vio *mil veces* de niño…"],
  [46.21, 49.0, "porque esta foto todavía se está *borrando*."],
];
const PL = 49.0, DUR = 50.0;

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const glow = c => mat(0x000000, { emis: c });
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: false });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .3; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.head.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const plane = (parent, w, h, m, x, y, z, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };

  // ================= FOTO (gancho y cierre) =================
  // b = cuánto se borró el hermano (0..1, de la cabeza hacia abajo), s = lo mismo para la hermana
  const KID = [[14, "#8a7a5a", "#4a3020", 13], [32, "#c8282a", "#5a3a20", 12], [50, "#a05a8a", "#7a4a20", 11]];
  const photoTex = (b, s) => tex(64, (g, w, h) => {
    g.fillStyle = "#f2ecdc"; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 3, 0, 44); gr.addColorStop(0, "#9ac4e0"); gr.addColorStop(.5, "#d8e8ee"); gr.addColorStop(.52, "#5a8aa8"); gr.addColorStop(1, "#4a6a5a");
    g.fillStyle = gr; g.fillRect(3, 3, 58, 41); g.fillStyle = "#3a5a3a"; g.fillRect(3, 20, 58, 3);
    KID.forEach(([x, coat, hair, top], i) => {
      g.fillStyle = coat; g.fillRect(x - 6, top + 11, 12, 20); g.fillStyle = "#e0ad86"; g.fillRect(x - 4, top, 8, 10); g.fillStyle = hair; g.fillRect(x - 4, top - 2, 8, 4);
      g.fillStyle = "#222"; g.fillRect(x - 2, top + 4, 1, 1); g.fillRect(x + 1, top + 4, 1, 1);
      const k = i === 0 ? b : i === 2 ? s : 0;
      if (k > 0) { const cut = top - 2 + k * 34; const lg = g.createLinearGradient(0, cut - 6, 0, cut + 2);
        g.save(); g.beginPath(); g.rect(x - 7, 0, 14, Math.min(44, cut + 2)); g.clip();
        g.fillStyle = gr; g.fillRect(x - 7, 3, 14, Math.min(41, cut - 4)); g.fillStyle = "#3a5a3a"; if (cut > 20) g.fillRect(x - 7, 20, 14, 3);
        lg.addColorStop(0, "rgba(255,255,255,.75)"); lg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(x - 7, cut - 6, 14, 8); g.restore(); }
    });
  }, 48);
  const N = 12; const PH_B = [...Array(N + 1)].map((_, i) => photoTex(i / N, 0)), PH_S = [...Array(N + 1)].map((_, i) => photoTex(1, i / N));
  const photoS = new THREE.Scene(); photoS.background = new THREE.Color(0x06070e);
  const photo = new THREE.Group(); photoS.add(photo);
  const phM = mat(0x000000, { map: PH_B[0], emis: 0xb8b4aa }); plane(photo, 1.6, 1.2, phM, 0, 0, 0);
  const rim = basic(0xffe6a0, .5); const rimP = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.32), rim); rimP.position.z = -.01; photo.add(rimP);
  const skin = mat(0xe0ad86); const sleeve = mat(0xc8282a);
  box(photo, .3, .5, .16, skin, -.85, -.42, .06); box(photo, .1, .28, .1, skin, -.74, -.05, .1); // pulgar sobre la foto
  box(photo, .38, .6, .34, sleeve, -1.05, -.95, -.05);
  const sparks = []; for (let i = 0; i < 14; i++) sparks.push(box(photoS, .03, .03, .03, glow(0xfff0c0), 0, 0, 0));
  const photoSet = (b, s) => { phM.uniforms.map.value = s > 0 ? PH_S[Math.round(clamp(s) * N)] : PH_B[Math.round(clamp(b) * N)]; };
  const photoShot = (lt, b, s = 0, dz = 0) => {
    setWorld({ amb: 0x9090a0, sunDir: [.3, -.4, -1], sunCol: 0xffe2b0, ptPos: [0, .4, 1.6], ptCol: 0xffd090, ptFall: .4, fogNear: 6, fogFar: 20, fogCol: 0x06070e });
    photoSet(b, s); const tr = Math.sin(lt * 9) * .008; photo.position.set(0, tr, 0); photo.rotation.set(-.06, .08 + Math.sin(lt * .8) * .03, -.03 + tr);
    rim.opacity = .35 + Math.sin(lt * 5) * .1;
    sparks.forEach((p, i) => { const a = (lt * .25 + R(i, 1)) % 1; p.position.set(-.85 + R(i + 3, .7) + (s > 0 ? 1.0 : 0), .1 + a * .9, .05); p.visible = (b > 0 && b < 1) || (s > 0 && s < 1); });
    cam.position.set(lerp(.2, .05, clamp(lt / 3)), lerp(-.05, -.1, clamp(lt / 3)), lerp(3.7, 3.15, clamp(lt / 3)) - dz); cam.lookAt(-.05, -.1, 0); return photoS;
  };

  // ================= PUEBLO 1955 (plaza con torre del reloj) =================
  const town = new THREE.Scene();
  const skyDay = tex(64, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4a8ad0"); gr.addColorStop(1, "#cfe4f2"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 6; i++) g.fillRect(R(i, 54) | 0, 10 + R(i + 4, 40) | 0, 12, 3); }, 128);
  const skyStorm = tex(64, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#08060f"); gr.addColorStop(1, "#2a2440"); g.fillStyle = gr; g.fillRect(0, 0, s, h);
    g.fillStyle = "rgba(90,80,120,.5)"; for (let i = 0; i < 10; i++) g.fillRect(R(i, 54) | 0, R(i + 4, 60) | 0, 16, 4); }, 128);
  const grassT = tex(16, g => { g.fillStyle = "#4a7a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#3a6a2e"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 2); });
  const roadT = tex(32, g => { g.fillStyle = "#4a4a50"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3e3e44"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32), R(i + 11, 32), 2, 2); g.fillStyle = "#e0d8a0"; g.fillRect(2, 15, 12, 2); });
  const brickT = c => tex(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < 32; y += 4) { g.fillRect(0, y, 32, 1); for (let x = (y / 4) % 2 * 4; x < 32; x += 8) g.fillRect(x, y, 1, 4); } });
  const clockT = tex(32, g => { g.fillStyle = "#f4f0e0"; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#1a1a1a"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(16 + Math.sin(a) * 12 - 1, 16 - Math.cos(a) * 12 - 1, 2, 2); }
    g.lineWidth = 2; g.beginPath(); g.moveTo(16, 16); g.lineTo(16 + Math.sin(10.07 / 12 * 6.283) * 7, 16 - Math.cos(10.07 / 12 * 6.283) * 7); g.stroke(); // 10:04
    g.lineWidth = 1.4; g.beginPath(); g.moveTo(16, 16); g.lineTo(16 + Math.sin(4 / 60 * 6.283) * 11, 16 - Math.cos(4 / 60 * 6.283) * 11); g.stroke(); });
  const signT = (txt, bg, fg) => tex(64, g => { g.fillStyle = bg; g.fillRect(0, 0, 64, 16); g.fillStyle = fg; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.fillText(txt, 32, 12); }, 16);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat(0xffffff, { map: grassT, repeat: 60 })); gnd.rotation.x = -Math.PI / 2; town.add(gnd);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 8), mat(0xffffff, { map: roadT })); road.rotation.x = -Math.PI / 2; road.position.set(0, .02, 6); town.add(road);
  road.geometry.attributes.uv.array.forEach((v, i, a) => { if (!(i % 2)) a[i] = v * 30; }); road.geometry.attributes.uv.needsUpdate = true;
  // juzgado con torre (fachada hacia +z)
  const hall = new THREE.Group(); town.add(hall); hall.position.set(0, 0, -6);
  box(hall, 14, 6, 6, mat(0xffffff, { map: brickT("#b8a888"), repeat: 3 }), 0, 3, 0); prism(hall, 14.6, 1.6, 6.6, mat(0x5a4a3a), 0, 6, 0);
  for (let i = 0; i < 6; i++) box(hall, .5, 4.6, .5, mat(0xeee8d8), -5 + i * 2, 2.3, 3.3);
  box(hall, 3.6, 7, 3.6, mat(0xffffff, { map: brickT("#c8b898"), repeat: 2 }), 0, 9.5, 0);
  const clockM = mat(0x000000, { map: clockT, emis: 0xe0dccc }); plane(hall, 2.6, 2.6, clockM, 0, 11.2, 1.82);
  prism(hall, 4.2, 2.6, 4.2, mat(0x4a3a2a), 0, 13, 0); box(hall, .12, 2, .12, mat(0x2a2a2a), 0, 15.2, 0);
  // tiendas de los 50 a los lados
  const shops = [["CINE", "#c83a3a", "#fff0a0"], ["CAFÉ", "#3a7ac8", "#ffffff"], ["TIENDA", "#3a9a5a", "#fff"], ["DISCOS", "#e0a020", "#2a1a10"]];
  shops.forEach(([n, c, f], i) => { const g = new THREE.Group(); town.add(g); const x = (i < 2 ? -1 : 1) * (12 + (i % 2) * 7);
    box(g, 6.6, 4 + (i % 2), 5, mat(0xffffff, { map: brickT(["#c89a7a", "#d8c8a8", "#a8b8c8", "#e0c0a0"][i]), repeat: 2 }), 0, 2 + (i % 2) / 2, 0);
    plane(g, 5, 1.2, mat(0x000000, { map: signT(n, c, f), emis: 0xffffff }), 0, 3.4, 2.52); plane(g, 4.4, 1.6, mat(0x2a3448, { emis: 0x101820 }), 0, 1.3, 2.52);
    g.position.set(x, 0, -4); });
  for (let i = 0; i < 10; i++) { const x = -26 + i * 5.8; if (Math.abs(x) < 8) continue; cone(town, 1.3, 3.6, 6, mat(0x2e5a2e), x, 0, 1.4); box(town, .3, .9, .3, mat(0x4a3420), x, .45, 1.4); }
  // poste y cable (para la escena del rayo)
  box(town, .25, 9, .25, mat(0x3a2a1a), 0, 4.5, 11.5); const cable = box(town, .05, .05, 20, mat(0x1a1a1a), 0, 9.6, 2.6); cable.rotation.x = -.2;
  const bolt = new THREE.Group(); town.add(bolt); { let x = 0, y = 40; for (let i = 0; i < 9; i++) { const nx = (R(i, 1) - .5) * 4, ny = y - 3; const len = Math.hypot(nx - x, 3);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(.35, len, .35), basic(0xf0f4ff)); seg.position.set((x + nx) / 2, (y + ny) / 2, 0); seg.rotation.z = Math.atan2(nx - x, 3); bolt.add(seg);
    const halo = new THREE.Mesh(new THREE.BoxGeometry(1.4, len, 1.4), basic(0x8aa8ff, .35)); halo.position.copy(seg.position); halo.rotation.z = seg.rotation.z; bolt.add(halo); x = nx; y = ny; } }
  bolt.position.set(0, -24, -6); bolt.visible = false;
  // el auto plateado (referencia, no copia): cuña baja, puertas tipo ala, conductos traseros
  const car = new THREE.Group(); town.add(car); const steel = mat(0xc8ccd0), dark = mat(0x1a1a1e);
  box(car, 1.8, .5, 4.2, steel, 0, .55, 0); prism(car, 1.6, .55, 1.9, steel, 0, .8, -.2);
  const winM = mat(0x1a2230, { emis: 0x0a1018 }); plane(car, 1.3, .42, winM, 0, 1.0, .72); car.children.at(-1).rotation.x = -.9;
  const doorL = new THREE.Group(), doorR = new THREE.Group(); doorL.position.set(-.1, 1.32, -.2); doorR.position.set(.1, 1.32, -.2); car.add(doorL, doorR);
  box(doorL, .8, .06, 1.5, steel, -.4, 0, 0); box(doorR, .8, .06, 1.5, steel, .4, 0, 0);
  for (const x of [-.85, .85]) for (const z of [1.35, -1.35]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .24, 10), dark); w.rotation.z = Math.PI / 2; w.position.set(x, .34, z); car.add(w); }
  box(car, 1.5, .3, .3, dark, 0, .9, -2.0); for (const x of [-.45, .45]) box(car, .3, .2, .1, glow(0xff5020), x, .9, -2.16);
  for (const x of [-.6, .6]) box(car, .3, .12, .06, glow(0xfff8d8), x, .62, 2.12);
  const coil = []; for (let i = 0; i < 16; i++) coil.push(box(car, .05, .05, .05, glow(0x9ad8ff), 0, 0, 0));
  const trails = [-.85, .85].map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.45, 1), basic(0xff7a20, .9)); m.rotation.x = -Math.PI / 2; m.position.set(x, .05, 0); town.add(m);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.2, 1), basic(0xfff0a0)); f.rotation.x = -Math.PI / 2; f.position.set(x, .06, 0); town.add(f); return [m, f]; });
  const flames = []; for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.16, .7, 5), basic(i % 2 ? 0xff8a2a : 0xffd060, .85)); town.add(f); flames.push(f); }
  const setTrails = (x0, x1, on, t = 0) => { trails.forEach(([m, f], j) => { [m, f].forEach(o => { o.visible = on; o.scale.y = Math.max(.01, x1 - x0); o.position.x = (x0 + x1) / 2; o.position.z = 6 + (j ? 1 : -1) * .85; o.rotation.z = Math.PI / 2; }); });
    flames.forEach((f, i) => { f.visible = on && x1 - x0 > 1; const u = R(i, 1); f.position.set(lerp(x0, x1, u), .3 + Math.sin(t * 20 + i) * .08, 6 + (i % 2 ? .85 : -.85)); f.scale.y = .7 + Math.abs(Math.sin(t * 13 + i * 2)) * .8; }); };
  const coilFx = (t, on) => coil.forEach((c, i) => { c.visible = on && Math.sin(t * 40 + i * 3) > 0; c.position.set((R(i + Math.floor(t * 20), 2.2) - 1.1), .3 + R(i + 5 + Math.floor(t * 17), 1.1), R(i + 9 + Math.floor(t * 23), 4.4) - 2.2); });
  const tCast = { marty: persona("marty"), george: persona("george"), lorraine: persona("lorraine") };
  Object.values(tCast).forEach(p => { town.add(p); p.visible = false; });
  const day = () => { town.background = skyDay; bolt.visible = false; setTrails(0, 0, false); coilFx(0, false); doorL.rotation.z = doorR.rotation.z = 0;
    setWorld({ amb: 0xb8b8b0, sunDir: [-.4, -1, -.5], sunCol: 0xfff0d0, ptPos: [0, 3, 8], ptCol: 0x000000, ptFall: .1, fogNear: 30, fogFar: 120, fogCol: 0xcfe4f2 }); };
  const storm = (fl = 0) => { town.background = skyStorm; setTrails(0, 0, false);
    setWorld({ amb: fl ? 0xd0d8ff : 0x6a6890, sunDir: [.3, -1, -.4], sunCol: fl ? 0xe8f0ff : 0x504c80, ptPos: [0, 2, 6], ptCol: 0xff8a3a, ptFall: .15, fogNear: 20, fogFar: 90, fogCol: 0x141020 }); };
  const castOff = () => Object.values(tCast).forEach(p => p.visible = false);

  // ================= PRIMEROS PLANOS (fondo neutro) =================
  const closeS = new THREE.Scene(); closeS.background = new THREE.Color(0x1a1018);
  const bgPlane = plane(closeS, 20, 20, mat(0x000000, { emis: 0x3a1a2a }), 0, 0, -4);
  const cM = persona("marty"), cL = persona("lorraine"); closeS.add(cM, cL);
  const bubbles = []; for (let i = 0; i < 8; i++) { const h = box(closeS, .07, .07, .02, glow(0xff5a8a), 0, 0, 0); bubbles.push(h); }
  const closeLight = (warm) => setWorld({ amb: 0x8a8088, sunDir: [-.5, -.4, -1], sunCol: warm ? 0xd8b8b0 : 0xa8b0d8, ptPos: [.6, 1.8, 1.2], ptCol: warm ? 0x7a4a58 : 0x4a5a8a, ptFall: .5, fogNear: 6, fogFar: 20, fogCol: 0x1a1018 });

  // ================= BAILE =================
  const gym = new THREE.Scene(); gym.background = new THREE.Color(0x05040a);
  const gfl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), mat(0xffffff, { map: tex(32, g => { for (let x = 0; x < 32; x += 4) { g.fillStyle = x % 8 ? "#b8844a" : "#a8743e"; g.fillRect(x, 0, 4, 32); } }), repeat: 5 }));
  gfl.rotation.x = -Math.PI / 2; gym.add(gfl);
  const groom = new THREE.Mesh(roomGeo(14, 6, 12), mat(0x2a2050)); groom.position.y = 3; gym.add(groom);
  box(gym, 8, .8, 2.6, mat(0x3a2a6a), 0, .4, -4.6); plane(gym, 8, 2.4, mat(0x000000, { map: signT("BAILE ENCANTADO", "#1a2a6a", "#9ad8ff"), emis: 0xffffff }), 0, 4.2, -5.9);
  const lights = []; for (let i = 0; i < 18; i++) lights.push(box(gym, .14, .14, .14, glow([0xff6ab0, 0x6ad0ff, 0xfff08a][i % 3]), -6.5 + i * .76, 5.2 - Math.abs(Math.sin(i * .6)) * .8, -5 + (i % 3) * 3.5));
  const couples = []; for (let i = 0; i < 6; i++) { const a = persona(i % 2 ? "george" : "hermano"), b = persona(i % 2 ? "hermana" : "lorraine"); gym.add(a, b);
    const x = -3.5 + (i % 3) * 3.4, z = -.6 + Math.floor(i / 3) * 2.6; a.position.set(x - .25, 0, z); b.position.set(x + .25, 0, z); look(a, x + 1, z); look(b, x - 1, z); couples.push([a, b, x, z]); }
  const gM = persona("marty"); gym.add(gM); gM.position.set(0, .8, -4.4);
  const guitar = new THREE.Group(); gM.userData.armR.add(guitar); box(guitar, .36, .5, .08, mat(0xb02020), 0, -.62, .22); box(guitar, .06, .5, .04, mat(0x2a1a10), .18, -.3, .24); guitar.rotation.z = .9;
  const gymLight = () => setWorld({ amb: 0xaaa0d0, sunDir: [0, -1, -.3], sunCol: 0xb0a0e0, ptPos: [0, 3.2, -3.2], ptCol: 0xffb0d8, ptFall: .08, fogNear: 6, fogFar: 22, fogCol: 0x0a0818 });
  const gymAnim = t => { lights.forEach((l, i) => l.material.uniforms.uEmis.value.set(Math.sin(t * 3 + i) > -.3 ? [0xff6ab0, 0x6ad0ff, 0xfff08a][i % 3] : 0x101010));
    couples.forEach(([a, b, x, z], i) => { const r = t * .6 + i; a.position.set(x + Math.cos(r) * .26, 0, z + Math.sin(r) * .26); b.position.set(x - Math.cos(r) * .26, 0, z - Math.sin(r) * .26); look(a, b.position.x, b.position.z); look(b, a.position.x, a.position.z);
      a.userData.armL.rotation.x = b.userData.armL.rotation.x = -1.1; a.userData.face("smile"); b.userData.face("smile"); }); };

  // ================= SET DE FILMACIÓN =================
  const set = new THREE.Scene(); set.background = new THREE.Color(0x050506);
  const sfl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0x2a2a2e)); sfl.rotation.x = -Math.PI / 2; set.add(sfl);
  const backT = (sun) => tex(64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); if (sun) { gr.addColorStop(0, "#5a9ae0"); gr.addColorStop(1, "#f0d8a8"); } else { gr.addColorStop(0, "#04061a"); gr.addColorStop(1, "#1a2050"); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h); if (!sun) { g.fillStyle = "#e8ecff"; for (let i = 0; i < 30; i++) g.fillRect(R(i, 64) | 0, R(i + 30, 40) | 0, 1, 1); } }, 64);
  const BK = [backT(true), backT(false)]; const backM = mat(0x000000, { map: BK[0], emis: 0xffffff }); plane(set, 16, 8, backM, 0, 4, -6);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), basic(0xfff0a0)); set.add(orb);
  const coneL = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5, 12, 1, true), basic(0xfff4d8, .08)); coneL.position.set(0, 3.6, 0); set.add(coneL);
  box(set, .12, 6.4, .12, mat(0x3a3a3a), 0, 6.3, 0); const lampS = box(set, .6, .3, .6, glow(0xfff4d8), 0, 6.1, 0);
  const camRig = new THREE.Group(); set.add(camRig); camRig.position.set(2.6, 0, 3.2); camRig.rotation.y = -2.5;
  for (const a of [0, 2.1, 4.2]) { const l = box(camRig, .06, 1.6, .06, mat(0x1a1a1a), Math.sin(a) * .35, .75, Math.cos(a) * .35); l.rotation.set(Math.cos(a) * .22, 0, -Math.sin(a) * .22); }
  box(camRig, .5, .5, .9, mat(0x2a2a2e), 0, 1.75, 0); for (const z of [-.2, .3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .1, 12), mat(0x1a1a1a)); r.rotation.z = Math.PI / 2; r.position.set(0, 2.25, z); camRig.add(r); }
  box(camRig, .3, .3, .3, mat(0x111111), 0, 1.75, .6);
  const chair = new THREE.Group(); set.add(chair); chair.position.set(-2.6, 0, 2.4); chair.rotation.y = .7; const cw = mat(0x6a4a2a), cv = mat(0x1a1a1a);
  for (const x of [-.3, .3]) { box(chair, .06, 1, .06, cw, x, .5, .25); box(chair, .06, 1, .06, cw, x, .5, -.25); box(chair, .06, 1.4, .06, cw, x, .7, -.25); }
  box(chair, .66, .05, .55, cv, 0, .9, 0); plane(chair, .66, .3, mat(0x000000, { map: signT("DIRECTOR", "#1a1a1a", "#f0f0f0"), emis: 0xffffff }), 0, 1.25, -.22, Math.PI);
  const sA = persona("marty"), sB = persona("marty"); set.add(sA, sB);
  const clap = new THREE.Group(); set.add(clap); box(clap, .5, .36, .04, mat(0x1a1a1a), 0, 0, 0); const clTop = box(clap, .5, .08, .04, mat(0xf0f0f0), 0, .22, 0);
  const setLight = (on = 1, k = 1) => { lampS.material.uniforms.uEmis.value.set(on ? 0xfff4d8 : 0x000000); coneL.visible = !!on;
    setWorld({ amb: on ? 0x9a9aa4 : 0x24242c, sunDir: [0, -1, .2], sunCol: on ? 0xfff0d8 : 0x202028, ptPos: [0, 4.5, .4], ptCol: on ? 0xffe8c0 : 0, ptFall: .08 * k, fogNear: 8, fogFar: 26, fogCol: 0x050506 }); };

  // ================= TOMAS =================
  const SH = [
    // 0–2,3 · GANCHO: la foto en la mano; el hermano se borra de la cabeza hacia abajo
    [0, 2.3, t => photoShot(t, .12 + prog(t, 0, 2.2) * .6)],
    // 2,3–4,5 · Marty en la plaza de 1955 mira la foto, preocupado (la cámara lo rodea)
    [2.3, 4.5, t => { const lt = t - 2.3; day(); castOff(); car.visible = true; car.position.set(-6, 0, 6); car.rotation.y = Math.PI / 2;
      const m = tCast.marty; m.visible = true; m.position.set(0, 0, 4.2); still(m); look(m, 0, 10); m.userData.armR.rotation.x = -1.1; m.userData.head.rotation.x = .35; m.userData.face("neutral");
      const a = lerp(-.5, .3, easeInOut(lt / 2.2)); cam.position.set(Math.sin(a) * 3.4, 1.9, 4.2 + Math.cos(a) * 3.4); cam.lookAt(0, 1.5, 4.2); return town; }],
    // 4,5–6,5 · "treinta años al pasado": el auto llega entre chispas a la plaza (flash en 4,6)
    [4.5, 6.5, t => { const lt = t - 4.5; day(); castOff(); car.visible = true; const k = easeOut(prog(lt, 0, 1.2)); car.position.set(lerp(-26, -3, k), 0, 6); car.rotation.y = Math.PI / 2;
      coilFx(t, lt < 1.0); setTrails(-30, car.position.x - 2, lt < 1.6, t); setWorld({ ptPos: [car.position.x, 1, 6], ptCol: lt < 1 ? 0x6ab0ff : 0x000000, ptFall: .2 });
      cam.position.set(lerp(4, 3, k), lerp(.9, 1.3, k), lerp(11.5, 10.5, k)); cam.lookAt(car.position.x * .6, 1.2, 6); return town; }],
    // 6,5–9,9 · "evitó que sus papás se conocieran": George mira a Lorraine… y ella mira a Marty
    [6.5, 9.9, t => { const lt = t - 6.5; day(); castOff(); car.visible = false; const { marty: m, george: g, lorraine: l } = tCast; m.visible = g.visible = l.visible = true;
      l.position.set(-1.0, 0, 3.4); g.position.set(1.2, 0, 3.0); still(g); still(l); m.position.set(lerp(-3.2, .1, easeInOut(prog(lt, .2, 1.4))), 0, 4.0); still(m);
      if (lt < 1.6) walk(m, lt); look(m, 1.2, 3.0); look(g, -1.0, 3.4); look(l, m.position.x, 4.0); g.userData.face("smile"); l.userData.face(lt > 1.7 ? "love" : "neutral");
      if (lt > 1.9) { look(g, 6, 3); g.position.x = 1.2 + easeInOut(prog(lt, 2.0, 1.4)) * 2.2; walk(g, lt); g.userData.face("neutral"); }
      const k = easeInOut(lt / 3.4); cam.position.set(lerp(-.5, .3, k), 1.9, lerp(10.4, 9.6, k)); cam.lookAt(lerp(-.3, .3, k), 1.1, 3.4); return town; }],
    // 9,9–12,0 · "pero lo peor no era eso…": Marty, primer plano oscuro
    [9.9, 12.0, t => { const lt = t - 9.9; closeLight(false); bgPlane.material.uniforms.uEmis.value.set(0x0a0a1a); cL.visible = false; cM.visible = true; bubbles.forEach(b => b.visible = false);
      cM.position.set(0, 0, 0); cM.rotation.y = 0; still(cM); cM.userData.face("neutral"); cM.userData.head.rotation.y = Math.sin(lt * .8) * .15;
      const k = easeInOut(lt / 2.1); cam.position.set(.15, 1.72, lerp(1.6, 1.15, k)); cam.lookAt(0, 1.72, 0); return closeS; }],
    // 12,0–14,4 · "su propia mamá, de joven…": Lorraine en el umbral de la ventana, sonrisa
    [12.0, 14.4, t => { const lt = t - 12; closeLight(true); bgPlane.material.uniforms.uEmis.value.set(0x3a1a2a); cM.visible = false; cL.visible = true; bubbles.forEach(b => b.visible = false);
      cL.position.set(0, 0, 0); cL.rotation.y = .3; still(cL); cL.userData.face("smile"); cL.userData.head.rotation.z = Math.sin(lt * 1.2) * .06;
      const k = easeInOut(lt / 2.4); cam.position.set(lerp(-.4, -.2, k), 1.65, lerp(1.7, 1.25, k)); cam.lookAt(0, 1.62, 0); return closeS; }],
    // 14,4–15,2 · GIRO: "se enamoró" → ojos de corazón + punch-in
    [14.4, 15.2, t => { const lt = t - 14.4; closeLight(true); cM.visible = false; cL.visible = true; cL.position.set(0, 0, 0); cL.rotation.y = .3; still(cL); cL.userData.face("love");
      cL.userData.head.rotation.z = .12; bubbles.forEach((b, i) => { b.visible = true; const a = (lt * .8 + R(i, 1)) % 1; b.position.set(-.5 + R(i + 2, 1), 1.5 + a * .9, .4); });
      cam.position.set(-.2, 1.65, 1.1); cam.lookAt(0, 1.62, 0); return closeS; }],
    // 15,2–16,1 · contraplano: Marty horrorizado
    [15.2, 16.1, t => { const lt = t - 15.2; closeLight(false); bgPlane.material.uniforms.uEmis.value.set(0x1a0a14); cL.visible = false; cM.visible = true; bubbles.forEach(b => b.visible = false);
      cM.position.set(0, 0, 0); cM.rotation.y = 0; still(cM); cM.userData.face("shock"); cM.userData.head.rotation.x = -.08 * easeOut(prog(lt, 0, .2));
      cam.position.set(lerp(.1, -.05, lt), 1.72, lerp(1.05, .95, lt)); cam.lookAt(0, 1.72, 0); return closeS; }],
    // 16,1–18,3 · el baile
    [16.1, 18.3, t => { const lt = t - 16.1; gymLight(); gymAnim(t); gM.visible = true; still(gM); guitar.visible = false; gM.userData.face("neutral");
      const k = easeInOut(lt / 2.2); cam.position.set(lerp(-3, -.6, k), lerp(2.2, 1.8, k), lerp(4.6, 3.8, k)); cam.lookAt(0, 1.2, -1.0); return gym; }],
    // 18,3–19,6 · la foto: el hermano ya no está; la hermana empieza a borrarse
    [18.3, 19.6, t => photoShot(t - 18.3 + .6, 1, prog(t, 18.4, 1.2) * .6)],
    // 19,6–21,0 · "dejan de existir": la mano de Marty parpadea en el escenario
    [19.6, 21.0, t => { const lt = t - 19.6; gymLight(); gymAnim(t); gM.visible = true; still(gM); guitar.visible = false; gM.userData.face("shock");
      gM.userData.armR.rotation.x = -1.3; gM.userData.armR.visible = Math.floor(lt * 9) % 3 !== 0; gM.userData.head.rotation.x = .3;
      cam.position.set(.7, 2.75, lerp(-2.4, -2.8, lt / 1.4)); cam.lookAt(.2, 2.0, -4.3); return gym; }],
    // 21,0–23,3 · tormenta: la torre del reloj, la cámara sube; RAYO en 22,45
    [21.0, 23.3, t => { const lt = t - 21; gM.userData.armR.visible = true; const fl = t >= 22.45 && t < 22.9; storm(fl); castOff(); car.visible = false;
      bolt.visible = fl && Math.floor(t * 30) % 3 !== 2; bolt.position.set(0, -24 + 15.2, -6);
      const k = easeInOut(lt / 2.3); cam.position.set(lerp(-3, -1.5, k), lerp(2, 5, k), lerp(16, 13, k)); cam.lookAt(0, lerp(8, 11.5, k), -6); return town; }],
    // 23,3–26,6 · WOW: el auto pasa bajo el cable y deja dos rieles de fuego; la cámara sube en grúa
    [23.3, 26.6, t => { const lt = t - 23.3; const fl = t >= 24.8 && t < 25.1; storm(fl); castOff(); car.visible = true; car.rotation.y = Math.PI / 2;
      const x = lerp(-34, 30, easeInOut(prog(lt, 0, 2.8))); car.position.set(x, 0, 6); coilFx(t, lt < 1.6);
      bolt.visible = fl; bolt.position.set(0, -24 + 15.2, -6); setTrails(-40, Math.min(x - 2, 40), true, t);
      const k = easeInOut(prog(lt, .9, 2.4)); cam.position.set(lerp(-6, -2, k), lerp(1.2, 16, k), lerp(14, 30, k)); cam.lookAt(lerp(clamp(x, -14, 6) * .7, 0, k), lerp(1.2, 5, k), lerp(6, 0, k)); return town; }],
    // 26,6–31,0 · CTA: los rieles de fuego siguen ardiendo, la cámara avanza entre ellos
    [26.6, 31.0, t => { const lt = t - 26.6; storm(false); castOff(); car.visible = false; bolt.visible = false; setTrails(-40, 40, true, t);
      cam.position.set(lerp(-14, -6, lt / 4.4), lerp(.8, 1.1, lt / 4.4), 6); cam.lookAt(10, .6, 6); return town; }],
    // 31,0–33,6 · "el dato loco": set de filmación, un Marty bajo el foco (de espaldas a cámara: no sabemos quién es)
    [31.0, 33.6, t => { const lt = t - 31; setLight(1); backM.uniforms.map.value = BK[1]; orb.visible = false; sA.visible = true; sB.visible = false; clap.visible = false;
      sA.position.set(0, 0, 0); sA.rotation.y = Math.PI; still(sA);
      const k = easeInOut(lt / 2.6); cam.position.set(lerp(-3.5, -2.2, k), lerp(3.2, 2.4, k), lerp(6.5, 4.8, k)); cam.lookAt(0, 1.4, 0); return set; }],
    // 33,6–35,5 · "otro actor": la claqueta, el foco
    [33.6, 35.5, t => { const lt = t - 33.6; setLight(1); backM.uniforms.map.value = BK[1]; orb.visible = false; sA.visible = true; sB.visible = false; clap.visible = true; sA.position.set(0, 0, 0); sA.rotation.y = Math.PI; still(sA);
      clap.position.set(.55, 1.25, .7); clap.rotation.set(0, .3, 0); clTop.rotation.z = lt < .5 ? .5 : 0;
      const k = easeInOut(lt / 1.9); cam.position.set(lerp(-.4, -.2, k), 1.6, lerp(3.4, 2.9, k)); cam.lookAt(.2, 1.4, 0); return set; }],
    // 35,5–38,0 · "ya estaban filmando… y lo despidieron": se va caminando; el foco se apaga en 37,2
    [35.5, 38.0, t => { const lt = t - 35.5; setLight(t < 37.2 ? 1 : 0); backM.uniforms.map.value = BK[1]; orb.visible = false; clap.visible = false; sA.visible = true; sB.visible = false;
      sA.rotation.y = Math.PI; sA.position.set(0, 0, -lerp(0, 3.2, easeInOut(prog(lt, .6, 2.2)))); still(sA); if (lt > .6) walk(sA, lt, 4); sA.userData.head.rotation.x = .25;
      cam.position.set(0, 1.7, lerp(4, 3.4, lt / 2.5)); cam.lookAt(0, 1.3, -3); return set; }],
    // 38,0–41,5 · "de día…": el nuevo Marty frente a cámara, el sol cruza el fondo
    [38.0, 41.5, t => { const lt = t - 38; setLight(1, .7); backM.uniforms.map.value = BK[0]; orb.visible = true; orb.material.color.set(0xfff0a0);
      const a = lerp(-1.2, 1.2, lt / 3.5); orb.position.set(Math.sin(a) * 6, 4 + Math.cos(a) * 2.6, -5.8);
      sA.visible = false; sB.visible = true; sB.position.set(0, 0, 0); sB.rotation.y = .25; still(sB); sB.userData.face("grin"); sB.userData.armR.rotation.x = -.5 + Math.sin(lt * 3) * .3;
      const k = easeInOut(lt / 3.5); cam.position.set(lerp(2.2, 1.2, k), 1.7, lerp(4.2, 3.4, k)); cam.lookAt(0, 1.8, -2); return set; }],
    // 41,5–43,4 · "…y de noche": luna, el mismo Marty con ojos cansados
    [41.5, 43.4, t => { const lt = t - 41.5; setLight(1, .7); backM.uniforms.map.value = BK[1]; orb.visible = true; orb.material.color.set(0xe8ecff);
      const a = lerp(-1.0, .4, lt / 1.9); orb.position.set(Math.sin(a) * 6, 4.6 + Math.cos(a) * 2, -5.8);
      sA.visible = false; sB.visible = true; sB.position.set(0, 0, 0); sB.rotation.y = -.2; still(sB); sB.userData.face(Math.floor(lt * 2.2) % 2 ? "closed" : "neutral"); sB.userData.head.rotation.x = .15;
      const k = easeInOut(lt / 1.9); cam.position.set(lerp(-1.6, -1.1, k), 1.75, lerp(3, 2.4, k)); cam.lookAt(0, 1.75, -1); return set; }],
    // 43,4–46,1 · "mándaselo…": Marty toca la guitarra en el escenario, la cámara gira
    [43.4, 46.1, t => { const lt = t - 43.4; gymLight(); gymAnim(t); gM.visible = true; still(gM); gM.userData.armR.visible = true; guitar.visible = true; gM.userData.face("grin");
      gM.userData.armL.rotation.x = -.9 + Math.sin(lt * 14) * .2; gM.userData.head.rotation.z = Math.sin(lt * 4) * .1;
      const a = lerp(-.7, .5, easeInOut(lt / 2.7)); cam.position.set(Math.sin(a) * 4, 2.2, -4.4 + Math.cos(a) * 4); cam.lookAt(0, 2.0, -4.4); return gym; }],
    // 46,1–49 · CIERRE: vuelve la foto; el hermano se borra otra vez (empalma con el cuadro 1)
    [46.1, PL, t => photoShot(t - 46.1, prog(t, 46.1, 2.9) * .1)],
    // placa final + LOOP: mismo encuadre del cuadro 1
    [PL, 99, t => photoShot(0, .1)],
  ];

  // punch-ins (máx. 1 cada 3 s) en las palabras fuertes
  const PUNCH = [[0.0, .4], [4.6, 5.4], [14.45, 15.2], [19.6, 20.6], [22.45, 23.3], [32.9, 33.6], [36.95, 37.8], [47.6, 49.0]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .15)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };
  const cuts = SH.slice(1, -1).map(s => s[0]);

  const TITLES = [
    { t0: -1, t1: 2.3, lines: ["¿POR QUÉ SE BORRA", "ESTA FOTO?"] },
    { t0: 4.6, t1: 6.5, lines: ["30 AÑOS", "AL PASADO"], accent: true, size: 130 },
    { t0: 12.4, t1: 14.4, lines: ["SU MAMÁ"] },
    { t0: 14.45, t1: 16.1, lines: ["SE ENAMORÓ", "DE ÉL"], accent: true, size: 130 },
    { t0: 19.6, t1: 21.0, lines: ["DEJAN DE", "EXISTIR"], accent: true, size: 130 },
    { t0: 22.45, t1: 23.3, lines: ["UN RAYO"], accent: true, size: 150 },
    { t0: 26.7, t1: 31.0, lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: 29.0 },
    { t0: 31.1, t1: 33.5, lines: ["VOLVER AL FUTURO"], size: 110, sello: `(1985) · EN ${PLATAFORMA}`, selloT: 31.4 },
    { t0: 33.6, t1: 35.5, lines: ["6 SEMANAS CON", "OTRO MARTY"], accent: true, size: 110 },
    { t0: 38.2, t1: 41.5, lines: ["DE DÍA:", "SERIE"] },
    { t0: 41.6, t1: 43.4, lines: ["DE NOCHE:", "PELÍCULA"], accent: true },
    { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
  ];
  const SFX = [
    ...range(0, DUR - 2, 5).map(x => [x, "pad"]), ...range(0, DUR - 3, 6).map(x => [x, "drone"]),
    [0, "impact"], [0, "hum"], [.1, "whoosh"],
    ...cuts.map(c => [c - .08, "whoosh"]),
    [2.3, "wind"], [4.55, "riser"], [4.6, "impact"], [4.6, "hiss"], [5.0, "sizzle"],
    [8.2, "pop"], [10.0, "heart"], [10.7, "heart"], [12.0, "party"],
    [14.45, "impact"], [14.45, "axe"],                                        // STING del giro
    [15.2, "pop"], [16.1, "party"], [18.3, "hum"], [19.6, "heart"], [20.2, "heart"],
    [21.0, "wind"], [21.6, "riser"], [22.45, "impact"], [22.45, "axe"], [23.3, "rocket"], [24.8, "impact"], [25.1, "sizzle"], [26.6, "sizzle"], [28.6, "sizzle"],
    [31.0, "door"], [33.65, "tick"], [34.0, "type"], [37.2, "impact"],
    ...range(38.0, 43.4, .5).map(x => [x, "tick"]), [41.5, "wind"],
    [43.4, "party"], [46.1, "hum"], [46.1, "riser"], [PL, "impact"],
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
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(4.6, 5, .6) + fl(14.45, 6, .3) + fl(22.5, 4, .8) + fl(24.9, 5, .5);
      const dark = t >= 37.2 && t < 38.0 ? prog(t, 37.2, .3) * .6 : 0;
      return { scene, camera: cam, dark, flash, zoom: zoomAt(t) };
    },
  };
}
