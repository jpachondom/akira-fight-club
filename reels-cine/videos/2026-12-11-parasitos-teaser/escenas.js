// Teaser "Nadie puede saber que son familia" — Parásitos (2019) · ~58 s · look N64, dos mundos (abajo / arriba)
import { mat, setWorld, tex, box, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["NADIE PUEDE SABER", "QUE SON FAMILIA"], "Cuatro empleados nuevos en una mansión… y nadie puede saber que son familia."],
  H2: [["ROBAN WIFI", "DESDE EL BAÑO"], "Una familia tan pobre… que para robar wifi tiene que subirse al baño."],
  H3: [["LA PRIMERA EN", "OTRO IDIOMA"], "La primera película en otro idioma que ganó el Óscar a Mejor Película… empieza con una familia doblando cajas de pizza."],
  H4: [["¿MENTIRÍAS POR", "ESTE TRABAJO?"], "Te ofrecen trabajar en una mansión… pero solo si mientes sobre quién eres."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const setFov = f => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .35; p.userData.armL.rotation.set(sw, 0, 0); p.userData.armR.rotation.set(-sw, 0, 0); };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const plane = (parent, w, h, m, x, y, z, rx = 0, ry = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); parent.add(p); return p; };
  const seat = (p, y = -.42) => { p.position.y = y; return p; };

  // ---------- texturas ----------
  const grassT = tex(16, g => { g.fillStyle = "#5fae46"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#4e9a3a"; for (let i = 0; i < 26; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 1); g.fillStyle = "#78c45a"; for (let i = 0; i < 10; i++) g.fillRect(R(i + 40, 16), R(i + 3, 16), 1, 2); });
  const concT = tex(32, g => { g.fillStyle = "#e6e2da"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d4d0c6"; g.fillRect(0, 15, 32, 1); g.fillRect(15, 0, 1, 32); g.fillStyle = "#ccc8be"; for (let i = 0; i < 6; i++) g.fillRect(R(i, 32), R(i + 4, 32), 1, 1); });
  const floorT = tex(32, g => { for (let x = 0; x < 32; x += 8) { g.fillStyle = x % 16 ? "#b88a5c" : "#c89a68"; g.fillRect(x, 0, 8, 32); g.fillStyle = "#8a6440"; g.fillRect(x, 0, 1, 32); } });
  const warmWallT = tex(16, g => { g.fillStyle = "#efe6d6"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#e4dac8"; g.fillRect(0, 0, 16, 1); });
  const woodPanelT = tex(32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${150 + (R(y, 26) | 0)},${108 + (R(y + 9, 16) | 0)},70)`; g.fillRect(0, y, 32, 1); } g.fillStyle = "#6a4a2c"; g.fillRect(0, 0, 1, 32); g.fillRect(16, 0, 1, 32); });
  const skyT = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#6ab4f0"); gr.addColorStop(1, "#e4f2ff"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  const duskT = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a2858"); gr.addColorStop(.6, "#b0587a"); gr.addColorStop(1, "#f0a060"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  // departamento medio enterrado
  const grimeT = tex(32, g => { g.fillStyle = "#a8a48a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#948f74"; for (let i = 0; i < 26; i++) g.fillRect(R(i, 32), R(i + 11, 32), 4, 3); g.fillStyle = "#7a7660"; for (let i = 0; i < 6; i++) g.fillRect(R(i + 60, 32), 0, 1, 32); });
  const linoT = tex(32, g => { g.fillStyle = "#8a7454"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#7a6648"; for (let x = 0; x < 32; x += 8) for (let y = 0; y < 32; y += 8) if ((x + y) % 16) g.fillRect(x, y, 8, 8); });
  const streetDay = tex(64, g => { g.fillStyle = "#e8eef2"; g.fillRect(0, 0, 64, 32); g.fillStyle = "#9aa0a4"; g.fillRect(0, 20, 64, 12); g.fillStyle = "#b8bcc0"; g.fillRect(0, 20, 64, 2); g.fillStyle = "#c46a4a"; g.fillRect(4, 2, 20, 18); g.fillStyle = "#7a8a9a"; g.fillRect(40, 0, 18, 20); g.fillStyle = "#f0f0e0"; g.fillRect(44, 4, 4, 5); g.fillRect(51, 4, 4, 5); }, 32);
  const streetNight = tex(64, g => { g.fillStyle = "#1a2234"; g.fillRect(0, 0, 64, 32); g.fillStyle = "#3a3e48"; g.fillRect(0, 20, 64, 12); g.fillStyle = "#ffd88a"; g.fillRect(30, 2, 3, 3); g.fillStyle = "#e8c070"; g.fillRect(6, 8, 4, 4); g.fillRect(48, 10, 5, 4); }, 32);
  const pizzaT = tex(32, g => { g.fillStyle = "#f4f0e4"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#d03a2a"; g.beginPath(); g.arc(16, 16, 9, 0, 7); g.fill(); g.fillStyle = "#f4f0e4"; g.beginPath(); g.arc(16, 16, 5, 0, 7); g.fill(); g.fillStyle = "#2a8a3a"; g.fillRect(0, 29, 32, 3); });
  const screenT = tex(32, g => { g.fillStyle = "#f8f8f4"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#2a4a8a"; g.fillRect(4, 4, 24, 3); g.fillStyle = "#888"; for (let y = 10; y < 24; y += 3) g.fillRect(5, y, 22, 1); g.fillStyle = "#c03030"; g.beginPath(); g.arc(24, 26, 3, 0, 7); g.fill(); });
  const diplomaT = tex(32, g => { g.fillStyle = "#fbf8ee"; g.fillRect(0, 0, 32, 32); g.strokeStyle = "#b8963a"; g.lineWidth = 2; g.strokeRect(2, 2, 28, 28); g.fillStyle = "#2a3a6a"; g.fillRect(7, 7, 18, 2); g.fillStyle = "#777"; for (let y = 13; y < 22; y += 3) g.fillRect(7, y, 18, 1); g.fillStyle = "#c03030"; g.beginPath(); g.arc(23, 25, 3, 0, 7); g.fill(); });
  const peachT = tex(16, g => { const gr = g.createLinearGradient(0, 0, 16, 0); gr.addColorStop(0, "#ffd890"); gr.addColorStop(.35, "#ffb080"); gr.addColorStop(.6, "#e85a64"); gr.addColorStop(.85, "#f07a70"); gr.addColorStop(1, "#ffd090"); g.fillStyle = gr; g.fillRect(0, 0, 16, 16); g.fillStyle = "rgba(180,60,40,.5)"; g.fillRect(7, 0, 1, 16); g.fillStyle = gr; g.fillRect(0, 0, 16, 16); g.fillStyle = "rgba(255,240,220,.35)"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 5, 16), 1, 1); });
  const stoneT = tex(16, g => { g.fillStyle = "#7a7a76"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#5e5e5a"; for (let i = 0; i < 18; i++) g.fillRect(R(i, 16), R(i + 3, 16), 2, 1); g.fillStyle = "#a4a49c"; for (let i = 0; i < 8; i++) g.fillRect(R(i + 30, 16), R(i + 9, 16), 1, 2); });
  const drawT = i => tex(16, g => { g.fillStyle = "#fbfbf6"; g.fillRect(0, 0, 16, 16); g.fillStyle = ["#e03a3a", "#2a6ae0", "#e0a020"][i % 3]; g.fillRect(3, 9, 10, 3); g.fillRect(6, 4, 3, 6); g.fillStyle = "#30a040"; g.fillRect(2 + i, 2, 3, 3); });
  const artT = tex(16, g => { g.fillStyle = "#e8e2d2"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#2a3a4a"; g.fillRect(2, 2, 12, 7); g.fillStyle = "#c86a3a"; g.fillRect(4, 10, 8, 4); });

  // ---------- utilería ----------
  const apron = p => { const a = new THREE.Mesh(new THREE.BoxGeometry(.42, .6, .02), mat(0xffffff)); a.position.set(0, .98, .16); p.add(a); return a; };
  const stoneObj = () => { const g = new THREE.Group(); box(g, .34, .08, .26, mat(0x6a4426), 0, .04, 0); const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.16, 0), mat(0xffffff, { map: stoneT })); s.scale.set(1, .8, .75); s.position.y = .2; g.add(s); return g; };
  const car = () => { const g = new THREE.Group(); const k = mat(0x16181e), gl = mat(0x2a3440, { emis: 0x0a1018 });
    box(g, 1.8, .6, 4.4, k, 0, .55, 0); box(g, 1.6, .5, 2.2, gl, 0, 1.1, -.2); box(g, 1.62, .06, 2.0, k, 0, 1.37, -.2);
    for (const [x, z] of [[-.85, 1.4], [.85, 1.4], [-.85, -1.4], [.85, -1.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .2, 10), mat(0x101010)); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); g.add(w); }
    box(g, .4, .1, .05, glow(0xfff0c0), -.6, .6, 2.21); box(g, .4, .1, .05, glow(0xfff0c0), .6, .6, 2.21); return g; };

  // ================= LA MANSIÓN (exterior + living + cocina) =================
  const casa = new THREE.Scene(); casa.background = skyT;
  const lawn = plane(casa, 120, 120, mat(0xffffff, { map: grassT, repeat: 40 }), 0, 0, 10, -Math.PI / 2);
  const cM = mat(0xffffff, { map: concT, repeat: 3 });
  // living: x -6..6, z -7..0, alto 3.2 (paredes como planos mirando hacia adentro)
  plane(casa, 12, 7, mat(0xffffff, { map: floorT, repeat: 6 }), 0, .01, -3.5, -Math.PI / 2);
  plane(casa, 12, 7, mat(0xf4f0e8), 0, 3.2, -3.5, Math.PI / 2);
  plane(casa, 12, 3.2, mat(0xffffff, { map: woodPanelT, repeat: 3 }), 0, 1.6, -7);
  plane(casa, 7, 3.2, mat(0xffffff, { map: warmWallT, repeat: 3 }), -6, 1.6, -3.5, 0, Math.PI / 2);
  plane(casa, 7, 3.2, mat(0xffffff, { map: warmWallT, repeat: 3 }), 6, 1.6, -3.5, 0, -Math.PI / 2);
  // cascarón exterior: segundo piso en voladizo, muros laterales, alero
  box(casa, 15, 2.8, 9.5, cM, -.5, 4.6, -3.4); box(casa, .3, 3.2, 7.2, cM, -6.15, 1.6, -3.5); box(casa, .3, 3.2, 7.2, cM, 6.15, 1.6, -3.5);
  box(casa, 15, .25, 9.8, mat(0xd8d4cc), -.5, 6.1, -3.4);
  const upWins = []; for (let i = 0; i < 4; i++) { const m = mat(0x2a3a48, { emis: 0x0a1218 }); upWins.push(m); plane(casa, 2.4, 1.1, m, -5 + i * 3.2, 4.7, 1.36); }
  // ventanal: solo marcos (sin vidrio) para ver adentro
  const frameM = mat(0x2a2a2a); box(casa, 12.2, .12, .12, frameM, 0, 3.15, 0); box(casa, 12.2, .12, .12, frameM, 0, .06, 0);
  for (let i = 0; i <= 4; i++) box(casa, .08, 3.2, .1, frameM, -6 + i * 3, 1.6, 0);
  // muro y árboles
  box(casa, 40, 3, .5, mat(0xffffff, { map: concT, repeat: 6 }), 0, 1.5, -14);
  for (let i = 0; i < 10; i++) { const x = i < 5 ? -8.5 - R(i, 4) : 8 + R(i, 4), z = -9 + R(i + 3, 14); box(casa, .25, 1.6, .25, mat(0x5a3a22), x, .8, z); const c = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R(i, .6), 7, 5), mat(0x3a7a34)); c.position.set(x, 2.3, z); casa.add(c); }
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.8, 7, 5), mat(0x2e6a30)); c.position.set(-16 + i * 3, 3.2 + R(i, 1), -15.5); casa.add(c); }
  // living: sofá, mesa de centro, cuadro, lámpara
  const sofa = new THREE.Group(); casa.add(sofa); sofa.position.set(-1.6, 0, -6.1);
  box(sofa, 3.4, .45, 1.0, mat(0xe8e0d0), 0, .25, 0); box(sofa, 3.4, .7, .25, mat(0xd4c8b2), 0, .7, -.42); box(sofa, .25, .6, 1.0, mat(0xd4c8b2), -1.7, .4, 0); box(sofa, .25, .6, 1.0, mat(0xd4c8b2), 1.7, .4, 0);
  box(casa, 1.6, .35, .8, mat(0x3a2a1e), -1.6, .18, -4.6); box(casa, .3, .12, .3, mat(0xf2f2f2), -1.3, .41, -4.6);
  plane(casa, 2.6, 1.4, mat(0xffffff, { map: artT }), -1.6, 2.2, -6.97);
  box(casa, .08, 1.5, .08, mat(0x202020), -3.8, .75, -6.2); box(casa, .5, .35, .5, glow(0xfff0d0), -3.8, 1.6, -6.2);
  // escritorio de clase (derecha)
  const desk = [box(casa, 1.4, .08, .8, mat(0xf4f4f0), 1.0, .78, -2.7), box(casa, 1.3, .74, .7, mat(0xdedcd4), 1.0, .37, -2.7)];
  desk.push(plane(casa, .4, .3, mat(0xffffff, { map: diplomaT }), 1.0, .83, -2.7, -Math.PI / 2));
  // mesita del niño (izquierda, cerca del ventanal)
  box(casa, 1.0, .45, .7, mat(0xf0e4c8), -3.4, .22, -1.6);
  for (let i = 0; i < 6; i++) { const d = plane(casa, .4, .4, mat(0xffffff, { map: drawT(i) }), -4.6 + R(i, 2.6), .015 + i * .001, -2.6 + R(i + 6, 1.6), -Math.PI / 2); d.rotation.z = R(i, 3); }
  plane(casa, .45, .45, mat(0xffffff, { map: drawT(1) }), -3.4, .455, -1.6, -Math.PI / 2);
  // cocina (derecha): mesón
  box(casa, .8, .9, 3.2, mat(0xf8f8f6), 5.4, .45, -3.6); box(casa, .85, .06, 3.25, mat(0x2a2a2e), 5.4, .92, -3.6);
  const bowlC = box(casa, .3, .1, .3, mat(0xffffff), 5.3, 1.0, -3.0);
  // auto y entrada
  const auto = car(); casa.add(auto); auto.position.set(8.2, 0, 7.2); auto.rotation.y = .3;
  box(casa, 3.2, .02, 14, mat(0xb8b4aa), 3.6, .01, 9);
  // gente
  const P = {}; for (const k of ["kiwoo", "kijung", "chofer", "ama", "senora", "dahye", "dasong"]) { P[k] = persona(k); casa.add(P[k]); }
  apron(P.ama);
  const tray = box(P.ama.userData.armR, .45, .04, .3, mat(0xc8c8c8), 0, -.62, .22); tray.visible = false;
  const book = box(P.kiwoo.userData.armR, .22, .3, .06, mat(0x2a4a8a), 0, -.66, .1); book.visible = false;
  const brush = box(P.kijung.userData.armR, .03, .03, .3, mat(0x8a5a2a), 0, -.68, .12); brush.visible = false;
  const all = Object.values(P);
  const hideAll = () => all.forEach(p => { p.visible = false; p.position.y = 0; p.rotation.set(0, 0, 0); still(p); p.userData.face("neutral"); p.userData.head.rotation.set(0, 0, 0); });
  const show = (k, x, y, z, ry = 0) => { const p = P[k]; p.visible = true; p.position.set(x, y, z); p.rotation.y = ry; return p; };
  const deskOn = on => desk.forEach(d => d.visible = on);
  const dayHouse = () => { deskOn(true); casa.background = skyT; setWorld({ amb: 0xb6b4ae, sunDir: [-.5, -1, -.4], sunCol: 0xfff0d8, ptPos: [0, 2.8, -3.5], ptCol: 0x504030, ptFall: .08, fogNear: 30, fogFar: 140, fogCol: 0xe4f2ff });
    upWins.forEach(m => m.uniforms.uEmis.value.set(0x0a1218)); };
  const duskHouse = (k = 1) => { casa.background = duskT; setWorld({ amb: 0x6a5a7a, sunDir: [.6, -.5, -.5], sunCol: 0x9a5a6a, ptPos: [0, 2.6, -3.5], ptCol: 0xffb060, ptFall: .03, fogNear: 25, fogFar: 120, fogCol: 0x4a3a60 });
    upWins.forEach((m, i) => m.uniforms.uEmis.value.set(i % 2 ? 0xffc070 : 0x3a2a20)); };
  const hookPose = () => { hideAll(); dayHouse();
    show("kiwoo", -1.1, 0, -1.5); show("kijung", 1.15, 0, -1.9); show("ama", .05, 0, -3.3); show("chofer", -.6, 0, -4.9);
    for (const k of ["kiwoo", "kijung", "ama", "chofer"]) { P[k].rotation.y = 0; P[k].userData.face("neutral"); } };
  const hookShot = lt => { hookPose(); setFov(50); const k = easeInOut(clamp(lt / 3));
    cam.position.set(lerp(.35, .2, k), lerp(1.65, 1.6, k), lerp(8.2, 6.4, k)); cam.lookAt(.2, 1.55, -3); };

  // ================= EL DEPARTAMENTO (medio enterrado) =================
  const hogar = new THREE.Scene(); hogar.background = new THREE.Color(0x14120e);
  const gM = mat(0xffffff, { map: grimeT, repeat: 2 });
  plane(hogar, 6.4, 5, mat(0xffffff, { map: linoT, repeat: 5 }), 0, 0, -2, -Math.PI / 2);
  plane(hogar, 6.4, 5, mat(0x8a8470), 0, 2.6, -2, Math.PI / 2);
  // pared del fondo con la ventana alta a ras de calle (x -.6..2.6, y 1.9..2.5)
  plane(hogar, 2.6, 2.6, gM, -1.9, 1.3, -4.5); plane(hogar, .6, 2.6, gM, 2.9, 1.3, -4.5); plane(hogar, 3.2, 1.9, gM, 1.0, .95, -4.5); plane(hogar, 3.2, .1, gM, 1.0, 2.55, -4.5);
  const winM = mat(0x000000, { map: streetDay, emis: 0xffffff }); plane(hogar, 3.2, .6, winM, 1.0, 2.2, -4.56);
  for (let i = 0; i <= 4; i++) box(hogar, .05, .62, .06, mat(0x3a3a34), -.6 + i * .8, 2.2, -4.5); box(hogar, 3.3, .06, .06, mat(0x3a3a34), 1.0, 2.2, -4.5);
  const legs = []; for (let i = 0; i < 2; i++) { const g = new THREE.Group(); hogar.add(g); box(g, .09, .5, .09, mat(0x2a2a30), -.08, 0, 0); box(g, .09, .5, .09, mat(0x2a2a30), .08, 0, 0); g.position.set(0, 2.35, -4.62); legs.push(g); }
  plane(hogar, 5, 2.6, gM, -3.2, 1.3, -2, 0, Math.PI / 2); plane(hogar, 5, 2.6, gM, 3.2, 1.3, -2, 0, -Math.PI / 2);
  // puerta (izquierda del fondo)
  const doorD = plane(hogar, .9, 2.0, mat(0x0a0a0a), -2.2, 1.0, -4.49);
  // baño elevado (rincón derecho)
  box(hogar, 1.1, .55, 1.0, mat(0xb4b0a4), 2.6, .275, -3.95); box(hogar, .42, .4, .5, mat(0xf4f4ee), 2.6, .75, -4.05); box(hogar, .44, .4, .16, mat(0xf4f4ee), 2.6, 1.0, -4.35);
  // cajas de pizza
  const pzM = mat(0xffffff, { map: pizzaT }), pzS = mat(0xe8e2d0);
  for (let i = 0; i < 7; i++) box(hogar, .6, .07, .6, [pzS, pzS, pzM, pzS, pzS, pzS], -2.5, .04 + i * .075, -3.6 + R(i, .06));
  for (let i = 0; i < 5; i++) { const b = box(hogar, .6, .06, .6, [pzS, pzS, pzM, pzS, pzS, pzS], -1.4 + R(i, 2.6), .03, -1.0 - R(i + 4, 1.2)); b.rotation.y = R(i, 1); }
  const folds = []; for (let i = 0; i < 4; i++) { const f = box(hogar, .55, .02, .55, [pzS, pzS, pzM, pzS, pzS, pzS], 0, 0, 0); folds.push(f); }
  // escritorio con computador (pared izquierda, adelante)
  box(hogar, .7, .06, 1.2, mat(0x6a5a44), -2.8, .75, -1.0); box(hogar, .6, .72, .08, mat(0x4a3e30), -2.8, .37, -.45); box(hogar, .6, .72, .08, mat(0x4a3e30), -2.8, .37, -1.55);
  box(hogar, .12, .42, .55, mat(0x2a2a2a), -3.0, 1.0, -1.15); const scr = plane(hogar, .5, .36, mat(0x000000, { map: screenT, emis: 0xffffff }), -2.93, 1.02, -1.15, 0, Math.PI / 2);
  box(hogar, .35, .16, .4, mat(0xd8d8d0), -2.75, .86, -.6); const paper = plane(hogar, .26, .32, mat(0xffffff, { map: diplomaT, emis: 0x302820 }), -2.6, .95, -.6, -Math.PI / 2);
  // mesa baja + ampolleta + duraznos
  box(hogar, 1.4, .3, .9, mat(0x5a4a36), 0, .15, -2.2);
  const peaches = []; for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), mat(0xffffff, { map: peachT })); p.position.set(-.1 + (i % 2) * .16, .38 + (i > 1 ? .08 : 0), -2.2 + (i % 3) * .06 - .05); hogar.add(p); peaches.push(p); }
  box(hogar, .34, .06, .34, mat(0xd8d0c0), 0, .31, -2.2);
  const bulbM = glow(0xfff0b0); box(hogar, .02, .6, .02, mat(0x101010), 0, 2.3, -2.2); box(hogar, .1, .14, .1, bulbM, 0, 1.95, -2.2);
  const shelf = box(hogar, 1.0, .05, .3, mat(0x6a5a44), -1.0, 1.75, -4.35); const piedra = stoneObj(); hogar.add(piedra);
  const H = {}; for (const k of ["kiwoo", "kijung", "kitaek", "chungsook", "amigo"]) { H[k] = persona(k); hogar.add(H[k]); }
  const phone = box(H.kiwoo.userData.armR, .1, .17, .03, glow(0x9ad0ff), 0, -.7, .05);
  const hHide = () => Object.values(H).forEach(p => { p.visible = false; p.position.y = 0; p.rotation.set(0, 0, 0); still(p); p.userData.face("neutral"); p.userData.head.rotation.set(0, 0, 0); });
  const hShow = (k, x, y, z) => { const p = H[k]; p.visible = true; p.position.set(x, y, z); return p; };
  const homeDay = () => { winM.uniforms.map.value = streetDay; setWorld({ amb: 0xc4bca0, sunDir: [.2, -.7, .7], sunCol: 0xfff4d8, ptPos: [1, 2.2, -4], ptCol: 0x806a40, ptFall: .15, fogNear: 6, fogFar: 18, fogCol: 0x2a261c }); bulbM.uniforms.uEmis.value.set(0x403a30); };
  const homeNight = () => { winM.uniforms.map.value = streetNight; setWorld({ amb: 0x9a8670, sunDir: [0, -1, 0], sunCol: 0x3a3020, ptPos: [0, 1.85, -2.2], ptCol: 0xffe0a0, ptFall: .25, fogNear: 4, fogFar: 12, fogCol: 0x0a0806 }); bulbM.uniforms.uEmis.value.set(0xfff0b0); };

  // ================= ESCALERA HACIA LA MANSIÓN =================
  const sube = new THREE.Scene(); sube.background = skyT;
  const stM = mat(0xffffff, { map: concT, repeat: 1 });
  for (let i = 0; i < 30; i++) box(sube, 2.2, .18, .36, stM, 0, .09 + i * .18, -i * .36);
  box(sube, 2.2, 5.4, 11, mat(0xcac6bc), 0, -2.6 + 0, -5.2).position.y = -2.75 + 0;
  for (const x of [-1.5, 1.5]) for (let i = 0; i < 6; i++) box(sube, .8, 3.2, 2, mat(0xffffff, { map: concT, repeat: 2 }), x, 1.4 + i * 1.0, -1 - i * 2);
  // muro alto y portón
  box(sube, 2.8, 3.2, .4, mat(0xdcd8cc), -2.4, 6.9, -11); box(sube, 2.8, 3.2, .4, mat(0xdcd8cc), 2.4, 6.9, -11); box(sube, 7.6, .6, .4, mat(0xdcd8cc), 0, 8.8, -11);
  const gateM = mat(0x2a2a2e); const gL = box(sube, 1.0, 3.0, .12, gateM, -.5, 6.9, -10.9), gR = box(sube, 1.0, 3.0, .12, gateM, .5, 6.9, -10.9);
  const beyond = plane(sube, 2.2, 3.2, glow(0xfff4d8), 0, 6.9, -11.4);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.6, 7, 5), mat(0x3a7a34)); c.position.set(-4 + i * 1.6, 10 + R(i, 1), -13); sube.add(c); }
  const sKi = persona("kiwoo"); sube.add(sKi);
  const stairY = z => clamp(-z / .36, 0, 29) * .18 + .18;

  // ================= MESA (primeros planos) =================
  const mesa = new THREE.Scene(); mesa.background = new THREE.Color(0x0a0806);
  plane(mesa, 4, 4, mat(0xffffff, { map: woodPanelT, repeat: 2 }), 0, 0, 0, -Math.PI / 2);
  const bigPeach = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), mat(0xffffff, { map: peachT, emis: 0x302014 })); bigPeach.scale.set(1, .95, 1); mesa.add(bigPeach);
  box(bigPeach, .015, .05, .015, mat(0x4a3a1a), 0, .13, 0); box(bigPeach, .14, .012, .06, mat(0x3a9a3a), .07, .14, 0);
  const hand = new THREE.Group(); mesa.add(hand); box(hand, .3, .12, .26, mat(0xd4a07c), 0, 0, 0); for (let i = 0; i < 3; i++) box(hand, .06, .06, .16, mat(0xd4a07c), -.08 + i * .08, .07, .17); box(hand, .14, .14, .5, mat(0x8a5664), 0, -.02, -.36);
  const shelfS = new THREE.Group(); mesa.add(shelfS); const bigStone = stoneObj(); bigStone.scale.setScalar(2.2); shelfS.add(bigStone);
  plane(mesa, 4, 3, mat(0xffffff, { map: grimeT, repeat: 2 }), 0, 1.5, -1.2);
  const mesaNight = () => setWorld({ amb: 0x8a7a64, sunDir: [.3, -1, -.5], sunCol: 0x9a8a68, ptPos: [.4, 1.0, .6], ptCol: 0xffe0a0, ptFall: .5, fogNear: 3, fogFar: 8, fogCol: 0x0a0806 });

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => { hookShot(t); return casa; }],
    // 3–8 el departamento: de la ventana a la familia doblando cajas, y el hijo buscando wifi
    [3, 8, t => { const lt = t - 3; homeDay(); hHide(); shelf.visible = true; piedra.visible = false; paper.visible = false;
      legs.forEach((g, i) => { g.position.x = 3.2 - ((lt * .9 + i * 1.7) % 4.4); g.children[0].position.y = Math.sin(lt * 7 + i) * .05; g.children[1].position.y = -Math.sin(lt * 7 + i) * .05; });
      const fam = [["kitaek", -.8, -2.3], ["chungsook", .8, -2.3], ["kijung", 0, -3.0]];
      fam.forEach(([k, x, z], i) => { const p = hShow(k, x, -.72, z); look(p, 0, -1.6); const a = Math.sin(lt * 3 + i * 2); p.userData.armL.rotation.set(-1.1 + a * .25, 0, .2); p.userData.armR.rotation.set(-1.1 - a * .25, 0, -.2);
        const f = folds[i]; f.visible = true; f.position.set(x * .7, .1, z + .55); f.rotation.set(0, 0, Math.abs(a) * .5); });
      folds[3].visible = false;
      const ki = hShow("kiwoo", 2.55, .55, -3.7); ki.rotation.y = -Math.PI * .2; const up = easeOut(prog(lt, 2.6, 1.2)); ki.userData.armR.rotation.set(-lerp(.4, 2.9, up), 0, 0); ki.userData.head.rotation.x = -up * .35; ki.userData.face(lt > 4 ? "grin" : "neutral");
      phone.visible = true;
      const a = easeInOut(prog(lt, 1.4, 2.6)); setFov(55);
      cam.position.set(lerp(.2, .5, a), lerp(1.6, 1.75, a), lerp(.35, .1, a)); cam.lookAt(lerp(0, 1.9, a), lerp(.55, 1.6, a), lerp(-2.6, -3.9, a)); return hogar; }],
    // 8–12 el amigo trae la piedra
    [8, 12, t => { const lt = t - 8; homeDay(); hHide(); folds.forEach(f => f.visible = false); phone.visible = false; piedra.visible = true; paper.visible = false; legs.forEach(g => g.position.x = 9);
      const am = hShow("amigo", -2.2, 0, -3.5); look(am, -2.0, -1.9); am.userData.face("smile");
      const ki = hShow("kiwoo", -2.0, 0, -1.9); look(ki, -2.2, -3.5); ki.userData.face(lt > 2.6 ? "smile" : "neutral");
      const g = easeInOut(prog(lt, 1.0, 1.6)); am.userData.armR.rotation.set(-1.2 * (1 - g * .2), 0, 0); am.userData.armL.rotation.set(-1.2 * (1 - g * .2), 0, 0); ki.userData.armR.rotation.set(-g * 1.1, 0, 0); ki.userData.armL.rotation.set(-g * 1.1, 0, 0);
      piedra.position.set(-2.12, 1.0, lerp(-3.05, -2.4, g)); piedra.rotation.y = .6;
      const k = easeInOut(lt / 4); setFov(58); cam.position.set(lerp(1.3, .9, k), 1.45, lerp(-2.5, -2.7, k)); cam.lookAt(-2.1, 1.15, -2.7); return hogar; }],
    // 12–16 la hermana falsifica el diploma
    [12, 16, t => { const lt = t - 12; homeNight(); setWorld({ ptPos: [-2.6, 1.1, -1.1], ptCol: 0x9ac0ff, ptFall: 1.2, amb: 0x3a3a46 }); bulbM.uniforms.uEmis.value.set(0); hHide(); folds.forEach(f => f.visible = false); piedra.visible = false;
      const kj = hShow("kijung", -2.15, -.36, -1.15); kj.rotation.y = -Math.PI / 2; kj.userData.armR.rotation.set(-1.3, 0, .1); kj.userData.armL.rotation.set(-1.3 + Math.sin(lt * 14) * .05, 0, -.1); kj.userData.head.rotation.y = lt > 2 ? -.5 : 0;
      paper.visible = true; const pr = easeOut(prog(lt, 1.0, 1.8)); paper.position.set(-2.62, .95, lerp(-.66, -.2, pr));
      const k = easeInOut(lt / 4); setFov(48); cam.position.set(lerp(-.9, -1.3, k), lerp(1.55, 1.35, k), lerp(.4, .15, k)); cam.lookAt(-2.6, lerp(1.0, .9, k), lerp(-1.0, -.55, k)); return hogar; }],
    // 16–21 sube hasta la mansión
    [16, 21, t => { const lt = t - 16; setWorld({ amb: 0xb4b2ac, sunDir: [-.3, -1, .4], sunCol: 0xfff0d8, ptCol: 0x000000, fogNear: 15, fogFar: 60, fogCol: 0xe4f2ff });
      const z = lerp(-1.4, -8.6, easeInOut(prog(lt, 0, 4.3))); sKi.position.set(.1, stairY(z), z); sKi.rotation.y = Math.PI; lt < 4.3 ? walk(sKi, lt, 6) : still(sKi);
      const o = easeOut(prog(lt, 3.0, 1.6)); gL.position.x = -.5 - o * .95; gR.position.x = .5 + o * .95;
      const k = easeInOut(lt / 5); setFov(52); cam.position.set(.5, lerp(1.6, 2.9, k), lerp(2.6, -1.6, k)); cam.lookAt(0, lerp(3.4, 6.2, k), -10); return sube; }],
    // 21–26 la clase; la señora confía
    [21, 26, t => { const lt = t - 21; dayHouse(); hideAll(); book.visible = false; tray.visible = false; brush.visible = false;
      const s = seat(show("senora", -1.2, 0, -5.9)); s.userData.face(lt > 1.2 ? "smile" : "neutral"); s.userData.armR.rotation.set(-.4, 0, 0); s.userData.head.rotation.y = Math.sin(lt * .6) * .15;
      const d = seat(show("dahye", .55, 0, -2.7)); d.rotation.y = Math.PI / 2; d.userData.armR.rotation.set(-1.2, 0, 0); d.userData.armL.rotation.set(-1.1, 0, 0); d.userData.head.rotation.set(.25, 0, 0);
      const ki = show("kiwoo", 1.2, 0, -3.35); look(ki, .55, -2.7); ki.userData.armR.rotation.set(-1.0 - Math.sin(lt * 2) * .15, 0, .3); ki.userData.face("smile");
      const k = easeInOut(lt / 5); setFov(50); cam.position.set(lerp(2.9, 2.6, k), lerp(2.05, 1.9, k), lerp(-.35, -.6, k)); cam.lookAt(-1.0, .9, -5.0); return casa; }],
    // 26–31 el niño dibuja; entra "Jessica"
    [26, 31, t => { const lt = t - 26; dayHouse(); hideAll();
      const n = show("dasong", -3.4, 0, -2.15); n.rotation.y = 0; n.userData.armR.rotation.set(-1.0 + Math.sin(lt * 5) * .2, 0, 0);
      const w = easeInOut(prog(lt, .6, 2.6)); const kj = show("kijung", lerp(-1.6, -3.0, w), 0, lerp(-5.6, -3.3, w)); look(kj, -3.4, -2.15); w < 1 ? walk(kj, lt, 4.5) : still(kj); kj.userData.face(w >= 1 ? "smile" : "neutral");
      if (lt > 3.2) { n.rotation.y = lerp(0, Math.atan2(kj.position.x - n.position.x, kj.position.z - n.position.z), easeInOut(prog(lt, 3.2, .8))); n.userData.face("smile"); }
      const k = easeInOut(lt / 5); setFov(60); cam.position.set(lerp(-1.8, -2.0, k), 1.0, lerp(-.2, -.35, k)); cam.lookAt(-3.2, 1.0, -2.8); return casa; }],
    // 31–36 de noche, el plan
    [31, 36, t => { const lt = t - 31; homeNight(); hHide(); folds.forEach(f => f.visible = false); paper.visible = false; piedra.visible = true; piedra.position.set(-1.0, 1.78, -4.35); legs.forEach(g => g.position.x = 9);
      const fam = [["kitaek", -.95, -2.15], ["chungsook", .95, -2.15], ["kijung", -.4, -3.0], ["kiwoo", .45, -3.0]];
      fam.forEach(([k, x, z], i) => { const p = hShow(k, x, -.72, z); look(p, 0, -2.2); p.userData.armL.rotation.set(-.9, 0, .2); p.userData.armR.rotation.set(-.9, 0, -.2); p.userData.face(i === 0 && lt > 3 ? "grin" : "neutral"); p.userData.head.rotation.y = Math.sin(lt * .9 + i * 1.7) * .25; });
      const k = easeInOut(lt / 5); setFov(55); cam.position.set(lerp(1.0, .8, k), 2.45, lerp(-.7, -.9, k)); cam.lookAt(0, .3, -2.5); return hogar; }],
    // 36–40 un durazno
    [36, 40, t => { const lt = t - 36; mesaNight(); bigPeach.visible = true; hand.visible = true; shelfS.visible = false;
      const up = easeOut(prog(lt, .3, 1.4)); hand.position.set(0, lerp(.06, .3, up), lerp(.18, .18, up)); bigPeach.position.set(0, lerp(.12, .43, up), lerp(.1, .2, up)); bigPeach.rotation.y = lt * .8;
      const k = easeInOut(lt / 4); setFov(45); cam.position.set(lerp(.6, .4, k), lerp(.6, .62, k), lerp(1.5, 1.2, k)); cam.lookAt(0, lerp(.25, .42, k), .1); return mesa; }],
    // 40–45 la mamá de ama de llaves; el papá de chofer, afuera junto al auto
    [40, 45, t => { const lt = t - 40; dayHouse(); hideAll(); tray.visible = false;
      const m = show("ama", 4.5, 0, -2.6, Math.PI * .85); m.userData.armR.rotation.set(-.9 + Math.sin(lt * 3) * .2, 0, 0); m.userData.armL.rotation.set(-.8, 0, 0); m.userData.face(lt > 2.5 ? "smile" : "neutral");
      const c = show("chofer", 6.1, 0, 5.2); look(c, 4.5, -2.6); c.userData.face("neutral"); const wv = easeInOut(prog(lt, 2.2, .8)); c.userData.armR.rotation.set(-wv * 2.6, 0, 0);
      const k = easeInOut(lt / 5); setFov(50); cam.position.set(lerp(5.3, 5.1, k), lerp(1.65, 1.6, k), lerp(-6.2, -5.4, k)); cam.lookAt(lerp(4.4, 4.2, k), 1.2, 3); return casa; }],
    // 45–49 los cuatro en la casa; la señora no sospecha nada… todavía
    [45, 49, t => { const lt = t - 45; dayHouse(); hideAll(); book.visible = true; tray.visible = true; brush.visible = true;
      const dim = easeInOut(prog(lt, 2.6, 1.0)); if (dim > 0) setWorld({ amb: new THREE.Color(0xb6b4ae).lerp(new THREE.Color(0x2a2630), dim).getHex(), sunCol: new THREE.Color(0xfff0d8).lerp(new THREE.Color(0x201820), dim).getHex() });
      deskOn(false); cam.position.set(lerp(1.5, 1.4, easeInOut(lt / 4)), 2.5, lerp(1.3, .9, easeInOut(lt / 4)));
      const s = seat(show("senora", -.8, 0, -5.9)); s.userData.face("smile");
      const ki = show("kiwoo", -.13, 0, -2.05); ki.userData.armR.rotation.set(-1.0, 0, 0); look(ki, -.8, -5.9);
      const c = show("chofer", .8, 0, -3.2); look(c, -.8, -5.9);
      const kj = show("kijung", -.86, 0, -3.28); kj.userData.armR.rotation.set(-.9, 0, 0); look(kj, -.8, -5.9);
      const m = show("ama", .36, 0, -4.32); m.userData.armR.rotation.set(-1.4, 0, 0); look(m, -.8, -5.9); c.userData.armL.rotation.set(0, 0, 0);
      const turn = easeInOut(prog(lt, 2.2, .9)); for (const p of [ki, kj, m, c]) { const a0 = p.rotation.y; p.rotation.y = lerp(a0, Math.atan2(cam.position.x - p.position.x, cam.position.z - p.position.z), turn); }
      setFov(55); cam.lookAt(-.6, .6, -5); return casa; }],
    [49, 51, t => casa],
    // 51–56 recompensa: la mansión al atardecer
    [51, 56, t => { const lt = t - 51; hookPose(); duskHouse(); for (const k of ["kiwoo", "kijung", "ama", "chofer"]) P[k].visible = false;
      const s = seat(show("senora", -1.6, 0, -5.9)); s.userData.face("smile");
      const k = easeInOut(lt / 5); setFov(50); cam.position.set(lerp(1, 2.5, k), lerp(2.2, 4.2, k), lerp(11, 22, k)); cam.lookAt(0, lerp(2.6, 3.4, k), -3); return casa; }],
    // 56–57,4 la piedra en el estante
    [56, 57.4, t => { const lt = t - 56; mesaNight(); bigPeach.visible = false; hand.visible = false; shelfS.visible = true; shelfS.position.set(0, 0, 0); shelfS.rotation.y = .5; setWorld({ amb: 0xc0b098 });
      setFov(45); cam.position.set(.3, lerp(.85, .8, lt / 1.4), lerp(2.1, 1.8, lt / 1.4)); cam.lookAt(0, .4, 0); return mesa; }],
    [57.4, 58.1, t => { hookShot(0); return casa; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 13.4, t1: 16, lines: ["DIPLOMA FALSO"] },
      { t0: 28.6, t1: 31, lines: ["“UNA TAL", "JESSICA”"], accent: true, size: 120 },
      { t0: 34, t1: 36, lines: ["UNO POR UNO"] },
      { t0: 37.6, t1: 40, lines: ["UN DURAZNO"], accent: true, size: 130 },
      { t0: 47.4, t1: 49, lines: ["TODAVÍA"], accent: true, size: 140 },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "NO ES NI LA MITAD."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 56, lines: ["PARÁSITOS"], accent: true, size: 150, sello: "(2019) · VELA EN NETFLIX", selloT: 53 },
      { t0: 56, t1: 58.1, lines: ["¿TÚ MENTIRÍAS", "POR ESTE TRABAJO?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Los Kim viven medio enterrados bajo la calle. Doblan cajas de pizza… y roban el wifi del vecino."],
      [8.1, 12, "Un día, un amigo le deja al hijo su trabajo: profesor de inglés de una chica rica."],
      [12.1, 16, "Pero él nunca fue a la universidad. Su hermana le falsifica el diploma."],
      [16.1, 21, "Sube hasta la mansión… y entra a otro mundo."],
      [21.1, 26, "La señora de la casa es amable. Y cree todo lo que le dicen."],
      [26.1, 31, "Su hijo menor necesita profesora de arte. Y él conoce a la persona perfecta: “una tal Jessica”."],
      [31.1, 36, "Ella no dice que es su hermana. Y ahí nace el plan: reemplazar a los demás empleados… uno por uno."],
      [36.1, 40, "Con trucos tan simples… como un durazno."],
      [40.1, 45, "El papá termina de chofer. La mamá, de ama de llaves."],
      [45.1, 49, "Y los ricos no sospechan nada… todavía."],
      [49.2, 51, "Y eso… no es ni la mitad."],
      [51.3, 56, "La película es Parásitos, de Bong Joon-ho. Ganó el Óscar a Mejor Película. Está en Netflix."],
      [56.1, 58, "¿Tú mentirías por un trabajo así?"],
    ],
    sfx: [[0, "drone"], [0, "wind"], [3, "whoosh"], [3.6, "pop"], [4.6, "pop"], [5.6, "pop"], [6.9, "beep"],
      [8, "whoosh"], [9.4, "pop"], [10.4, "tick"], [12, "whoosh"], [12.4, "type"], [13.0, "type"], [13.4, "pop"],
      [16, "whoosh"], [16, "wind"], [19, "door"], [19.4, "riser"], [21, "whoosh"], [23.5, "tick"], [24.5, "tick"],
      [26, "whoosh"], [28.6, "impact"], [31, "whoosh"], [31, "drone"], ...[32, 33, 34, 35].map(x => [x, "tick"]), [34, "pop"],
      [36, "whoosh"], [37.6, "impact"], [38.6, "heart"], [40, "whoosh"], [42.4, "pop"],
      [45, "whoosh"], [45, "drone"], [45.8, "heart"], [46.6, "heart"], [47.4, "impact"], [48.2, "axe"],
      [51, "whoosh"], [51.6, "impact"], [53, "pop"], [56, "whoosh"], [56.3, "tick"], [56.9, "tick"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 51 && t < 51.3 ? 1 - (t - 51) / .3 : 0, t >= 48.4 && t < 49 ? (t - 48.4) / .6 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 28.6) * 6) * .2 + Math.max(0, 1 - Math.abs(t - 37.6) * 6) * .2 + Math.max(0, 1 - Math.abs(t - 47.4) * 6) * .2;
      return { scene, camera: cam, dark, flash };
    },
  };
}
