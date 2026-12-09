// Teaser "Casi nadie vio esta película" — The Vast of Night (2019) · ~58 s · look N64 nocturno
import { mat, setWorld, TX, tex, box, prism, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";
import { VOZ } from "./voz_tiempos.js";

export const HOOKS = {
  H1: [["CASI NADIE VIO", "ESTA PELÍCULA"], "Casi nadie vio esta película. Y empieza con un sonido en la radio que nadie sabe explicar."],
  H2: [["¿LO PONDRÍAS", "AL AIRE?"], "Escuchas un sonido extraño en la línea. ¿Lo pondrías al aire para que lo oiga todo el pueblo?"],
  H3: [["TODO EL PUEBLO", "ESTÁ EN EL PARTIDO"], "Todo el pueblo está en el partido. Solo dos chicos se quedaron afuera… y escucharon algo."],
  H4: [["LE ORDENARON", "NO HABLAR"], "Un hombre llama a la radio. Dice que ya oyó ese sonido… y que le ordenaron no hablar nunca de eso."],
};

// hook = "H1".."H4" para Instagram (@videoclub_64); con sufijo "yt" ("H1yt") es la versión de YouTube (@videoclub64).
export function build(THREE, hookArg = "H1") {
  const yt = /yt$/.test(hookArg), hook = hookArg.replace(/yt$/, ""), HANDLE = yt ? "@VIDEOCLUB64" : "@VIDEOCLUB_64";
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  // La animación está escrita en el tiempo "original" O; la voz real define los cortes N. fw: O→N, inv: N→O.
  const V = VOZ[hook] || VOZ.H1, O = [0, 3, 8, 13, 18, 24, 30, 35, 41, 47, 50, 52, 54.8, 56, 58], N = V.N, M = O.length - 2;
  const fw = x => { for (let k = 0; k <= M; k++) if (x < O[k + 1] || k === M) return N[k] + (x - O[k]) / (O[k + 1] - O[k]) * (N[k + 1] - N[k]); };
  const inv = t => { for (let k = 0; k <= M; k++) if (t < N[k + 1] || k === M) return O[k] + (t - N[k]) / (N[k + 1] - N[k]) * (O[k + 1] - O[k]); };
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const walk = (p, lt, s = 5, a = .3) => { const sw = Math.sin(lt * s) * a; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
  const setEmis = (m, c) => m.material.uniforms.uEmis.value.set(c);

  // ---------- texturas ----------
  const woodT = tex(32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${128 + (R(y, 30) | 0)},${80 + (R(y + 9, 20) | 0)},${44})`; g.fillRect(0, y, 32, 1); } g.fillStyle = "#4a2c16"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); });
  const wallT = tex(32, g => { g.fillStyle = "#c8b48c"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#b49e74"; for (let x = 0; x < 32; x += 6) g.fillRect(x, 0, 2, 32); g.fillStyle = "#6b4a2a"; g.fillRect(0, 27, 32, 5); });
  const greenWallT = tex(32, g => { g.fillStyle = "#8aa494"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#7a9484"; for (let y = 0; y < 32; y += 8) g.fillRect(0, y, 32, 1); g.fillStyle = "#4a5a50"; g.fillRect(0, 27, 32, 5); });
  const dirtT = tex(32, g => { g.fillStyle = "#6a5c48"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 80; i++) { g.fillStyle = ["#5a4c3a", "#7a6c56", "#625440"][i % 3]; g.fillRect(R(i, 32), R(i + 40, 32), 3, 2); } });
  const roadT = tex(32, g => { g.fillStyle = "#4a4a50"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? "#3e3e44" : "#58585e"; g.fillRect(R(i, 32), R(i + 60, 32), 2, 2); } g.fillStyle = "#d8c860"; g.fillRect(15, 0, 2, 12); });
  const sidingT = c => tex(32, g => { g.fillStyle = c; g.fillRect(0, 0, 32, 32); g.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < 32; y += 4) g.fillRect(0, y, 32, 1); });
  const roofT = tex(16, g => { g.fillStyle = "#4a3a34"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#3a2c28"; for (let y = 0; y < 16; y += 3) g.fillRect(0, y, 16, 1); });
  const brickT = tex(32, g => { g.fillStyle = "#8a4a34"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#6a3a2a"; for (let y = 0; y < 32; y += 4) { g.fillRect(0, y, 32, 1); for (let x = (y % 8 ? 4 : 0); x < 32; x += 8) g.fillRect(x, y, 1, 4); } });
  const boardT = tex(64, g => { g.fillStyle = "#2a1e14"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#4a3624"; g.fillRect(0, 0, 64, 3); g.fillRect(0, 0, 3, 64); g.fillRect(61, 0, 3, 64);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { const x = 5 + c * 6.5, y = 6 + r * 8; g.fillStyle = "#b89a5a"; g.fillRect(x, y, 4, 4); g.fillStyle = "#0a0806"; g.fillRect(x + 1, y + 1, 2, 2); g.fillStyle = (r * 9 + c) % 5 === 2 ? "#ffcf6a" : "#5a4a30"; g.fillRect(x + .5, y + 5, 3, 1.5); } });
  const onAirT = tex(64, g => { g.fillStyle = "#2a0402"; g.fillRect(0, 0, 64, 32); g.fillStyle = "#ff4a2a"; g.font = "bold 15px sans-serif"; g.textAlign = "center"; g.fillText("AL AIRE", 32, 21); }, 32);
  const dialT = tex(32, g => { g.fillStyle = "#e8c070"; g.fillRect(0, 0, 32, 16); g.fillStyle = "#5a3a1a"; for (let x = 2; x < 32; x += 3) g.fillRect(x, 3, 1, x % 6 ? 3 : 6); g.fillStyle = "#c0201a"; g.fillRect(15, 1, 2, 14); }, 16);
  const nightWinT = tex(32, g => { g.fillStyle = "#0c1430"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#ffffff"; for (let i = 0; i < 18; i++) g.fillRect(R(i + 3, 32), R(i + 77, 22), 1, 1); g.fillStyle = "#1a1a22"; g.fillRect(0, 24, 32, 8); g.fillStyle = "#3a2c20"; g.fillRect(15, 0, 2, 32); g.fillRect(0, 15, 32, 2); });
  const staticT = [0, 1, 2, 3].map(k => tex(32, g => { for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) { const v = 90 + (R(x * 31 + y * 17 + k * 997, 1) * 150 | 0); g.fillStyle = `rgb(${v * .9 | 0},${v | 0},${v * 1.1 > 255 ? 255 : v * 1.1 | 0})`; g.fillRect(x, y, 1, 1); } g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0, (k * 7) % 24, 32, 2); }, 24));
  const tapeT = tex(32, g => { g.fillStyle = "#3a2a1c"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c8c8c0"; g.beginPath(); g.arc(16, 16, 6, 0, 7); g.fill(); g.fillStyle = "#1a1a1a"; for (let a = 0; a < 3; a++) { g.beginPath(); g.arc(16 + Math.cos(a * 2.1) * 3.5, 16 + Math.sin(a * 2.1) * 3.5, 1.6, 0, 7); g.fill(); } g.fillStyle = "#000"; g.fillRect(15, 15, 2, 2); });

  // ---------- cielo de estrellas ----------
  const stars = (scene, n = 1200) => { const geo = new THREE.BufferGeometry(), p = [];
    for (let i = 0; i < n; i++) { const H = k => { const x = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }; const a = H(i) * 6.283, b = Math.acos(.05 + H(i + 5000) * .93), r = 400; p.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b) - 10, r * Math.sin(b) * Math.sin(a)); }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xdde6ff, size: 2, sizeAttenuation: false }))); };

  // ================= LIVING CON TELEVISOR =================
  const tvRoom = new THREE.Scene(); tvRoom.background = new THREE.Color(0x05070c);
  const tr = new THREE.Mesh(roomGeo(6, 3, 6), mat(0xffffff, { map: wallT, repeat: 3 })); tr.position.y = 1.5; tvRoom.add(tr);
  const tf = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), mat(0xffffff, { map: woodT, repeat: 5 })); tf.rotation.x = -Math.PI / 2; tf.position.y = .01; tvRoom.add(tf);
  const tvG = new THREE.Group(); tvRoom.add(tvG); tvG.position.set(0, 0, -1.8);
  const wd = mat(0xffffff, { map: woodT });
  box(tvG, 1.3, 1.0, .7, wd, 0, .75, 0); for (const x of [-.55, .55]) box(tvG, .07, .3, .07, mat(0x2a1a10), x, .12, .2);
  box(tvG, .95, .7, .04, mat(0x1a1410), -.08, .8, .36);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.78, .56), mat(0x000000, { map: staticT[0], emis: 0xc8d8ff })); screen.position.set(-.08, .8, .385); tvG.add(screen);
  for (const y of [.95, .75]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .05, 8), mat(0xc8b080)); k.rotation.x = Math.PI / 2; k.position.set(.52, y, .37); tvG.add(k); }
  box(tvG, .02, .5, .02, mat(0x8a8a8a), -.25, 1.5, 0).rotation.z = .4; box(tvG, .02, .5, .02, mat(0x8a8a8a), .1, 1.5, 0).rotation.z = -.4; // antena de conejo
  const chair = new THREE.Group(); tvRoom.add(chair); chair.position.set(.75, 0, .7);
  const chM = mat(0x6a3a30); box(chair, .9, .45, .8, chM, 0, .3, 0); box(chair, .9, .8, .2, chM, 0, .75, .4); box(chair, .15, .3, .8, chM, -.45, .6, 0); box(chair, .15, .3, .8, chM, .45, .6, 0);
  box(tvRoom, .5, .7, .5, wd, -1.9, .35, -1.6); cone(tvRoom, .25, .4, 6, mat(0xd8c8a0), -1.9, .9, -1.6);
  const tvLight = k => setWorld({ amb: 0x4a5878, sunDir: [0, -1, -.3], sunCol: 0x30384a, ptPos: [0, .9, -.9], ptCol: 0x8ab0ff, ptFall: .35 * k, fogNear: 2, fogFar: 9, fogCol: 0x05070c });

  // ================= PUEBLO DE NOCHE =================
  const town = new THREE.Scene(); town.background = new THREE.Color(0x14203e);
  stars(town);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), mat(0xffffff, { map: dirtT, repeat: 90 })); gnd.rotation.x = -Math.PI / 2; town.add(gnd);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 200), mat(0xffffff, { map: roadT, repeat: 1 })); road.material.uniforms.uRepeat.value = 1; road.rotation.x = -Math.PI / 2; road.position.set(0, .02, -50); town.add(road);
  road.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 40; }); road.geometry.attributes.uv.needsUpdate = true;
  const houseCols = ["#c8b890", "#9ab0b8", "#d0a888", "#b8c0a0", "#e0d8c8"];
  const winOn = glow(0xffc870), winOff = mat(0x1a2030);
  const house = (x, z, i, ry) => { const h = new THREE.Group(); town.add(h); h.position.set(x, 0, z); h.rotation.y = ry;
    const w = 3 + R(i, 1.5), d = 3 + R(i + 4, 1);
    box(h, w, 2.2, d, mat(0xffffff, { map: sidingT(houseCols[i % 5]), repeat: 2 }), 0, 1.1, 0);
    prism(h, w + .4, 1.3, d + .3, mat(0xffffff, { map: roofT, repeat: 3 }), 0, 2.2, 0);
    box(h, .8, .7, .05, i % 3 ? winOn : winOff, -w / 4, 1.3, d / 2 + .02); box(h, .8, .7, .05, i % 4 ? winOff : winOn, w / 4, 1.3, d / 2 + .02);
    box(h, .6, 1.4, .05, mat(0x4a3020), 0, .7, d / 2 + .02); return h; };
  let hi = 0;
  for (let z = 6; z > -110; z -= 8) { if (z < -28 && z > -52) continue; house(-7.5, z, hi++, Math.PI / 2); if (!(z < -12 && z > -30)) house(7.5, z + 3, hi++, -Math.PI / 2); }
  // gimnasio iluminado
  const gym = new THREE.Group(); town.add(gym); gym.position.set(-12, 0, -40);
  box(gym, 10, 5, 18, mat(0xffffff, { map: brickT, repeat: 4 }), 0, 2.5, 0);
  const gymRoof = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 18.4, 10, 1, false, 0, Math.PI), mat(0xffffff, { map: roofT, repeat: 4 })); gymRoof.rotation.set(Math.PI / 2, 0, -Math.PI / 2); gymRoof.position.y = 5; gymRoof.scale.set(1, 1, .35); gym.add(gymRoof);
  for (let i = 0; i < 6; i++) box(gym, .1, 1.4, 1.6, glow(0xffdc90), 5.02, 3.2, -7 + i * 2.8);
  box(gym, .1, 2.2, 2.4, glow(0xfff0c0), 5.02, 1.1, 7.5); box(gym, .1, .8, 4, glow(0xffe8a0), 5.06, 4.3, 0);
  const cars = [];
  for (let i = 0; i < 9; i++) { const c = new THREE.Group(); town.add(c); c.position.set(-5.3 + (i % 2) * .2, 0, -33 - i * 2.2); c.rotation.y = Math.PI / 2 + (R(i, .3) - .15);
    const cm = mat(["#7a2a2a", "#2a4a6a", "#d8d0b8", "#3a5a3a", "#8a7a3a"][i % 5]); box(c, 1.6, .55, 3.6, cm, 0, .5, 0); box(c, 1.4, .45, 1.8, cm, 0, 1.0, -.2); box(c, 1.42, .3, 1.6, mat(0x1a2a3a), 0, 1.0, -.2);
    for (const [x, z] of [[-.75, 1.1], [.75, 1.1], [-.75, -1.1], [.75, -1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .2, 8), mat(0x141414)); w.rotation.z = Math.PI / 2; w.position.set(x, .3, z); c.add(w); } cars.push(c); }
  // radio y torre
  const station = new THREE.Group(); town.add(station); station.position.set(9, 0, -24);
  box(station, 5, 3, 4, mat(0xffffff, { map: sidingT("#d8d0bc"), repeat: 2 }), 0, 1.5, 0); box(station, 5.4, .3, 4.4, mat(0x3a3430), 0, 3.1, 0);
  box(station, .05, .9, 1.4, winOn, -2.52, 1.6, .6); box(station, .05, 1.6, .8, mat(0x4a3020), -2.52, .8, -1.0);
  const sign = box(station, .1, .5, 2.6, glow(0xff4a2a), -2.56, 2.6, 0);
  const tower = new THREE.Group(); town.add(tower); tower.position.set(13, 0, -27);
  const tm = mat(0xd84a3a), tw = mat(0xe8e4dc);
  for (let k = 0; k < 9; k++) { const y0 = k * 2.4, s0 = lerp(1.2, .25, k / 9), s1 = lerp(1.2, .25, (k + 1) / 9);
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.45, 4), k % 2 ? tw : tm); p.position.set(x * (s0 + s1) / 2, y0 + 1.2, z * (s0 + s1) / 2); tower.add(p); }
    for (const r of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(s0 * 2.2, .05, .05), k % 2 ? tw : tm); b.position.set(Math.sin(r) * s0, y0 + .1, Math.cos(r) * s0); b.rotation.y = r; tower.add(b); } }
  const beacon = box(tower, .35, .35, .35, glow(0xff2010), 0, 21.8, 0); const beacon2 = box(tower, .25, .25, .25, glow(0xff2010), 0, 11, 0);
  const waves = [0, 1, 2].map(() => { const pts = []; for (let i = 0; i <= 48; i++) pts.push(new THREE.Vector3(Math.cos(i / 48 * 6.283), 0, Math.sin(i / 48 * 6.283))); const w = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff7a5a })); w.position.set(13, 21.8, -27); town.add(w); return w; });
  // faroles
  const lamps = [];
  for (let z = 4; z > -100; z -= 9) for (const x of [-3.2, 3.2]) { const lp = new THREE.Group(); town.add(lp); lp.position.set(x, 0, z + (x > 0 ? 4 : 0));
    box(lp, .12, 4, .12, mat(0x2a2a2a), 0, 2, 0); box(lp, .8, .08, .1, mat(0x2a2a2a), -Math.sign(x) * .4, 3.95, 0);
    const b = box(lp, .3, .2, .3, glow(0xffe0a0), -Math.sign(x) * .75, 3.82, 0); lamps.push(b);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.6, 10), mat(0x000000, { emis: 0x6a5838 })); pool.rotation.x = -Math.PI / 2; pool.position.set(-Math.sign(x) * .75, .03, 0); lp.add(pool); }
  const fayRun = persona("telefonista"); town.add(fayRun);
  const townLight = (pp = [0, 4, 0], pc = 0xffd890) => setWorld({ amb: 0x8a9cc8, sunDir: [-.3, -1, -.6], sunCol: 0x7888c0, ptPos: pp, ptCol: pc, ptFall: .03, fogNear: 25, fogFar: 140, fogCol: 0x14203e });

  // ================= CENTRAL TELEFÓNICA =================
  const sw = new THREE.Scene(); sw.background = new THREE.Color(0x0a0806);
  const swr = new THREE.Mesh(roomGeo(5, 3, 5), mat(0xffffff, { map: greenWallT, repeat: 3 })); swr.position.y = 1.5; sw.add(swr);
  const swf = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat(0xffffff, { map: woodT, repeat: 5 })); swf.rotation.x = -Math.PI / 2; swf.position.y = .01; sw.add(swf);
  // tablero en la pared izquierda (x = -2), mirando a +x
  const board = new THREE.Group(); sw.add(board); board.position.set(0, 0, -2.1);
  box(board, 2.6, 2.0, .35, mat(0xffffff, { map: woodT }), 0, 1.6, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.5), mat(0xffffff, { map: boardT, emis: 0x201408 })); face.position.set(0, 1.75, .18); board.add(face);
  box(board, 2.6, .08, .8, mat(0xffffff, { map: woodT }), 0, .82, .45); box(board, 2.6, .8, .1, mat(0x3a2a1a), 0, .4, .2);
  const callLamp = box(board, .09, .07, .03, glow(0x221808), .35, 1.62, .2);
  const plugs = []; for (let i = 0; i < 8; i++) { const p = box(board, .05, .14, .05, mat(0xc8a050), -.9 + i * .26, .93, .55); plugs.push(p); }
  const cords = []; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 4), mat([0x1a1a1a, 0xa02a1a, 0x1a1a1a, 0x2a2a6a][i])); board.add(c); cords.push(c); }
  const cordTo = (c, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); c.position.copy(A).add(B).multiplyScalar(.5); c.scale.y = A.distanceTo(B); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
  cordTo(cords[0], [-.6, .95, .55], [-.75, 1.7, .2]); cordTo(cords[1], [-.1, .95, .55], [.2, 2.1, .2]); cordTo(cords[2], [.6, .95, .55], [.7, 1.3, .2]);
  const myPlug = cords[3];
  // radio de mesa (al lado derecho de Fay)
  const radio = new THREE.Group(); sw.add(radio); radio.position.set(.78, .72, -.72); radio.rotation.y = -Math.PI / 2 - .35; box(sw, .5, .72, .5, mat(0xffffff, { map: woodT }), .8, .36, -.72);
  box(radio, .5, .32, .24, mat(0x6a3a20), 0, .16, 0); const dial = new THREE.Mesh(new THREE.PlaneGeometry(.3, .1), mat(0x000000, { map: dialT, emis: 0xffd890 })); dial.position.set(0, .22, .125); radio.add(dial);
  box(radio, .32, .1, .02, mat(0x2a1a10), 0, .08, .125);
  const chairF = new THREE.Group(); sw.add(chairF); chairF.position.set(0, 0, -.6); box(chairF, .5, .45, .5, mat(0x5a3a2a), 0, .225, 0); box(chairF, .5, .6, .08, mat(0x5a3a2a), 0, .75, .26);
  const fay = persona("telefonista"); sw.add(fay); fay.position.set(0, -.36, -.72); fay.rotation.y = Math.PI;
  const headset = new THREE.Group(); fay.userData.head.add(headset); box(headset, .42, .04, .06, mat(0x1a1a1a), 0, .46, 0); box(headset, .06, .14, .14, mat(0x1a1a1a), -.19, .22, 0); box(headset, .06, .14, .14, mat(0x1a1a1a), .19, .22, 0);
  box(headset, .03, .03, .22, mat(0x1a1a1a), -.2, .12, .14).rotation.y = -.3;
  box(sw, .5, .05, .5, glow(0xffe8b0), .6, 2.97, -.6);
  const swLight = (k = 1) => setWorld({ amb: 0x9a9480, sunDir: [.3, -1, -.4], sunCol: 0x8a7a5e, ptPos: [.8, 2.0, -.2], ptCol: 0xffd8a0, ptFall: .1 / k, fogNear: 4, fogFar: 14, fogCol: 0x0a0806 });

  // ================= CABINA DE RADIO =================
  const booth = new THREE.Scene(); booth.background = new THREE.Color(0x060506);
  const bm = new THREE.Mesh(roomGeo(5, 3, 5), mat(0xffffff, { map: wallT, repeat: 3 })); bm.position.y = 1.5; booth.add(bm);
  const acT = tex(16, g => { g.fillStyle = "#b8a888"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#8a7a60"; for (let y = 1; y < 16; y += 4) for (let x = 1; x < 16; x += 4) g.fillRect(x, y, 2, 2); });
  box(booth, 5, 1.8, .05, mat(0xffffff, { map: acT, repeat: 6 }), 0, 1.9, -2.46);
  const bf = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat(0xffffff, { map: woodT, repeat: 5 })); bf.rotation.x = -Math.PI / 2; bf.position.y = .01; booth.add(bf);
  box(booth, 2.8, .08, 1.0, mat(0xffffff, { map: woodT }), 0, .85, -1.0); box(booth, 2.6, .8, .1, mat(0x3a2a1a), 0, .4, -.55);
  const onAir = new THREE.Mesh(new THREE.PlaneGeometry(.9, .45), mat(0x000000, { map: onAirT, emis: 0xffffff })); onAir.position.set(0, 2.45, -2.42); booth.add(onAir);
  const mic = new THREE.Group(); booth.add(mic); mic.position.set(.32, .89, -.85);
  box(mic, .2, .03, .2, mat(0x2a2a2a), 0, 0, 0); box(mic, .03, .45, .03, mat(0x8a8a8a), 0, .22, 0); box(mic, .14, .2, .08, mat(0xc8c8c8), 0, .5, 0); box(mic, .16, .03, .1, mat(0x8a8a8a), 0, .41, 0);
  const deck = new THREE.Group(); booth.add(deck); deck.position.set(.95, .89, -1.05); deck.rotation.y = -.35;
  box(deck, .8, .16, .55, mat(0x4a4a48), 0, .08, 0); box(deck, .8, .5, .08, mat(0x5a5a58), 0, .35, -.2);
  const reels = [-.2, .2].map(x => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .03, 12), mat(0xffffff, { map: tapeT })); r.rotation.x = Math.PI / 2; r.position.set(x, .42, -.14); deck.add(r); return r; });
  const tapeLamp = box(deck, .05, .05, .02, glow(0x200000), .3, .2, .28);
  const phone = new THREE.Group(); booth.add(phone); phone.position.set(-.85, .89, -.9); phone.rotation.y = .4;
  box(phone, .28, .12, .3, mat(0x141414), 0, .06, 0); const dialP = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .02, 10), mat(0xd8d0c0)); dialP.position.set(0, .13, .04); phone.add(dialP);
  const handset = box(phone, .32, .07, .08, mat(0x141414), 0, .18, -.06);
  const handHeld = box(new THREE.Group(), .08, .32, .07, mat(0x141414), 0, 0, 0);
  const winB = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), mat(0x000000, { map: nightWinT, emis: 0xe0e8ff })); winB.position.set(2.42, 1.7, .3); winB.rotation.y = -Math.PI / 2; booth.add(winB);
  box(booth, .05, 1.2, 1.5, mat(0x3a2a1c), 2.49, 1.7, .3);
  const ev = persona("locutor"); booth.add(ev); ev.position.set(0, -.38, -1.75); ev.rotation.y = 0;
  ev.userData.head.add(handHeld); handHeld.position.set(-.21, .18, .08); handHeld.rotation.z = -.2;
  const chairE = box(booth, .5, .45, .5, mat(0x5a3a2a), 0, .225, -1.75);
  const fay2 = persona("telefonista"); booth.add(fay2);
  const boothLight = (k = 1) => setWorld({ amb: Math.round(lerp(0x58, 0x86, k)) * 0x10101, sunDir: [-.2, -1, -.4], sunCol: 0x5a4e40, ptPos: [0, 2.2, -.6], ptCol: k < .7 ? 0xd8b080 : 0xffd8a0, ptFall: .15, fogNear: 3, fogFar: 12, fogCol: 0x060506 });

  // ================= TOMAS =================
  const tvStatic = t => { screen.material.uniforms.map.value = staticT[Math.floor(t * 14) % 4]; };
  const tvShot = (t, lt, d, from = 2.6, to = -.2) => { tvLight(1 + Math.sin(t * 30) * .05); tvStatic(t); const k = easeInOut(lt / d);
    cam.position.set(lerp(.5, 0, k) - .08 * k, lerp(1.35, .85, k), lerp(from, to, k)); cam.lookAt(-.08, .8, -1.4); return tvRoom; };
  const lampFlick = t => lamps.forEach((l, i) => setEmis(l, i === 6 && Math.sin(t * 23) + Math.sin(t * 7.3) > .9 ? 0x201810 : 0xffe0a0));
  const blink = t => { const on = Math.floor(t * 1.2) % 2 === 0; setEmis(beacon, on ? 0xff2010 : 0x300400); setEmis(beacon2, on ? 0x300400 : 0xff2010); };
  const hideWaves = () => waves.forEach(w => w.visible = false);
  const spin = (t, sp) => reels.forEach((r, i) => r.rotation.y = t * sp * (i ? 1.1 : 1));
  const evDesk = () => { still(ev); ev.userData.armL.rotation.x = -1.0; ev.userData.armR.rotation.x = -1.0; handHeld.visible = false; handset.visible = true; ev.userData.head.rotation.set(0, 0, 0); };

  const SH = [
    [0, 3, t => tvShot(t, t, 3)],
    [3, 8, t => { const lt = t - 3, k = easeInOut(lt / 5); townLight([-7, 5, -36], 0xffd890); lampFlick(t); blink(t); hideWaves(); fayRun.visible = false;
      cam.position.set(lerp(3, 2, k), lerp(16, 5.5, k), lerp(12, -26, k)); cam.lookAt(lerp(-3, -7, k), 2.5, lerp(-25, -40, k)); return town; }],
    [8, 10.6, t => { const lt = t - 8; swLight(); setEmis(callLamp, 0x221808); setEmis(dial, 0xffd890);
      const p = easeInOut(prog(lt, .3, 1.4)); fay.userData.armR.rotation.set(lerp(-.6, -1.35, p), 0, lerp(0, .2, p)); fay.userData.armL.rotation.set(-.8, 0, .1); fay.userData.head.rotation.set(0, 0, 0);
      cordTo(myPlug, [-.9, .95, .55], [lerp(-.9, -.2, p), lerp(.95, 1.55, p), lerp(.55, .3, p)]);
      const k = easeInOut(lt / 2.6); cam.position.set(lerp(2.2, 1.95, k), lerp(1.8, 1.7, k), lerp(1.1, .8, k)); cam.lookAt(-.25, 1.25, -1.2); return sw; }],
    [10.6, 13, t => { const lt = t - 10.6; boothLight(); setEmis(onAir, 0xffffff); evDesk(); spin(t, 0); fay2.visible = false; ev.userData.face(Math.floor(t * 2) % 3 ? "smile" : "grin");
      ev.userData.head.rotation.z = Math.sin(t * 2) * .05;
      const k = easeInOut(lt / 2.4); cam.position.set(lerp(-.5, -.3, k), lerp(1.4, 1.35, k), lerp(.6, .25, k)); cam.lookAt(0, 1.3, -1.6); return booth; }],
    [13, 18, t => { const lt = t - 13; swLight(); fay.userData.armR.rotation.set(-1.35, 0, .2); fay.userData.armL.rotation.set(-.8, 0, .1); cordTo(myPlug, [-.9, .95, .55], [-.2, 1.55, .3]);
      const cut = lt > 2.6; setEmis(dial, cut ? (Math.floor(t * 9) % 2 ? 0xffd890 : 0x3a2810) : 0xffd890);
      const turn = easeInOut(prog(lt, 3.0, .8)); fay.userData.head.rotation.y = lerp(0, -.9, turn); fay.userData.face(turn > .5 ? "neutral" : "smile");
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.0, .7, k), lerp(1.5, 1.45, k), lerp(-1.75, -1.7, k)); cam.lookAt(lerp(.3, .1, k), lerp(1.15, 1.3, k), -.72); if (cut) setWorld({ ptCol: Math.floor(t * 9) % 2 ? 0xffd8a0 : 0x6a5030 }); return sw; }],
    [18, 24, t => { const lt = t - 18; swLight(lerp(1, .75, lt / 6)); setEmis(callLamp, lt < 1.6 ? (Math.floor(t * 4) % 2 ? 0xffd040 : 0x221808) : 0xffd040); setEmis(dial, 0x3a2810);
      fay.userData.head.rotation.y = lerp(-.4, 0, easeInOut(prog(lt, 0, 1))); fay.userData.face("neutral");
      const reach = easeInOut(prog(lt, 1.4, 1)), ear = easeInOut(prog(lt, 2.6, .8));
      fay.userData.armL.rotation.set(-.8, 0, .1); fay.userData.armR.rotation.set(lerp(-1.35, -1.6, reach), 0, .2);
      fay.userData.head.rotation.z = -ear * .1; fay.userData.head.rotation.x = ear * .15; cordTo(myPlug, [-.9, .95, .55], [lerp(-.2, .35, reach), lerp(1.55, 1.62, reach), .3]);
      const k = easeInOut(lt / 6); cam.position.set(lerp(.8, .5, k), lerp(1.45, 1.42, k), lerp(-1.8, -1.72, k)); cam.lookAt(0, 1.33, -.72); return sw; }],
    [24, 27, t => { const lt = t - 24; townLight([0, 4, -10 - lt * 2.2], 0xffd890); lampFlick(t); blink(t); hideWaves(); fayRun.visible = true;
      fayRun.position.set(lerp(-.6, 2.0, lt / 3), Math.abs(Math.sin(lt * 9)) * .08, -6 - lt * 3.4); fayRun.rotation.y = Math.PI - .15; walk(fayRun, lt, 9, .9); fayRun.userData.face("neutral");
      cam.position.set(-.6, 1.5, lerp(-1.5, -9, lt / 3)); cam.lookAt(5, 3.5, -26); return town; }],
    [27, 30, t => { const lt = t - 27; boothLight(); setEmis(onAir, 0xffffff); evDesk(); ev.userData.armR.rotation.set(-1.2, 0, -.5); ev.userData.face("neutral"); fay2.visible = true;
      fay2.position.set(1.45, 0, -.55); look(fay2, .9, -1.1); still(fay2); fay2.userData.face("neutral");
      const go = lt > 1.2; spin(go ? (t - 28.2) : 0, 4); setEmis(tapeLamp, go ? 0xff2010 : 0x200000);
      const k = easeInOut(lt / 3); cam.position.set(lerp(.1, .3, k), lerp(1.55, 1.45, k), lerp(.4, .05, k)); cam.lookAt(.85, 1.15, -1.05); return booth; }],
    [30, 35, t => { const lt = t - 30; townLight([13, 18, -27], 0xff6a4a); lampFlick(t); blink(t); fayRun.visible = false;
      waves.forEach((w, i) => { const ph = ((lt * .45 + i / 3) % 1); w.visible = true; w.scale.setScalar(1 + ph * 45); w.position.y = 21.8 - ph * 10; });
      const k = easeInOut(lt / 5); cam.position.set(lerp(8, 5, k), lerp(1.6, 2.2, k), lerp(-14, -10, k)); cam.lookAt(13, lerp(12, 16, k), -27); return town; }],
    [35, 41, t => { const lt = t - 35; boothLight(); setEmis(onAir, 0xffffff); spin(t, 4); setEmis(tapeLamp, 0xff2010); fay2.visible = true; fay2.position.set(1.45, 0, -.55); look(fay2, 0, -1.6); still(fay2);
      fay2.userData.armL.rotation.x = -.4; evDesk(); ev.userData.face("neutral");
      const ringing = lt < 1.8; handset.position.y = .18 + (ringing ? Math.abs(Math.sin(t * 40)) * .015 : 0);
      const pick = easeInOut(prog(lt, 1.8, 1));
      if (pick > .5) { handset.visible = false; handHeld.visible = true; }
      ev.userData.armL.rotation.set(lerp(-1.0, -2.5, pick), 0, lerp(0, .55, pick)); ev.userData.head.rotation.set(0, 0, -.15 * pick);
      const k = easeInOut(lt / 6); cam.position.set(lerp(-1.0, -.6, k), lerp(1.55, 1.5, k), lerp(.7, .2, k)); cam.lookAt(lerp(-.55, -.2, k), 1.2, -1.45); return booth; }],
    [41, 47, t => { const lt = t - 41; boothLight(lerp(1, .6, easeInOut(lt / 6))); setEmis(onAir, 0xffffff); spin(t, 4); setEmis(tapeLamp, 0xff2010); fay2.visible = true;
      evDesk(); ev.userData.armL.rotation.set(-2.5, 0, .55); ev.userData.head.rotation.set(0, 0, -.15); handset.visible = false; handHeld.visible = true; ev.userData.face("closed");
      const k = easeInOut(lt / 6); cam.position.set(lerp(.55, .2, k), lerp(1.3, 1.6, k), lerp(-.35, .6, k));
      cam.lookAt(lerp(.95, 2.47, k), lerp(1.3, 1.7, k), lerp(-1.25, .3, k)); return booth; }],
    [47, 50, t => { const lt = t - 47; townLight([2, 4, -14], 0xffd890); lampFlick(t + 3); blink(t); hideWaves(); fayRun.visible = false;
      lamps.forEach((l, i) => { if (i === 5) setEmis(l, Math.sin(t * 17) + Math.sin(t * 5.1) > .4 ? 0x1a1408 : 0xffe0a0); });
      const k = easeInOut(lt / 3); cam.position.set(.5, lerp(1.4, 1.2, k), -6); cam.lookAt(0, lerp(3, 26, k), lerp(-30, -40, k)); return town; }],
    [50, 52, t => town],
    [52, 56, t => { const lt = t - 52, k = easeInOut(lt / 4); townLight([-7, 5, -36], 0xffd890); lampFlick(t); blink(t); hideWaves();
      cam.position.set(lerp(-2, -10, k), lerp(5, 22, k), lerp(14, 40, k)); cam.lookAt(2, lerp(14, 30, k), -40); return town; }],
    [56, 57.4, t => tvShot(t, 2.4, 3)],
    [57.4, 58.1, t => tvShot(t, 0, 3)],
  ];

  const OUT = {
    dur: V.T,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 15.7, t1: 18, lines: ["UN SONIDO"] },
      { t0: 21.0, t1: 24, lines: ["NADIE HABLA"], accent: true, size: 130 },
      { t0: 31.5, t1: 35, lines: ["¿ALGUIEN SABE", "QUÉ ES?"] },
      { t0: 41.3, t1: 47, lines: ["NO HABLES", "DE ESTO"], accent: true, size: 130 },
      { t0: 50.2, t1: 52, lines: ["Y ESO…", "ES SOLO EL COMIENZO."], center: true, stagger: .6, size: 110 },
      { t0: 52.6, t1: 54.8, lines: ["LA INMENSIDAD", "DE LA NOCHE"], accent: true, size: 120, sello: "THE VAST OF NIGHT (2019) · PRIME VIDEO", selloT: 53.5 },
      // invitación a seguir la cuenta (después de la recompensa, antes de la pregunta + loop)
      { t0: 54.85, t1: 56, lines: ["SÍGUEME EN", HANDLE], accent: true, size: 110, sello: "MÁS JOYAS QUE CASI NADIE VIO", selloT: 55.05 },
      { t0: 56, t1: 58.1, lines: ["¿LO HABRÍAS PUESTO", "AL AIRE?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Años cincuenta. Un pueblo chico de Nuevo México. Esta noche hay partido de básquetbol… y casi todo el pueblo está en el gimnasio."],
      [8.1, 13, "Afuera quedan dos. Fay, de dieciséis, que atiende la central telefónica… y Everett, el locutor de la radio."],
      [13.1, 18, "Fay escucha el programa mientras trabaja. Y de pronto, la radio se corta. Entra un sonido."],
      [18.1, 24, "Entra una llamada. Nadie habla. Solo ese sonido. Otra vez."],
      [24.1, 30, "Fay corre a la radio. Everett graba el sonido… y hace algo que nadie haría: lo pone al aire."],
      [30.1, 35, "Y le pide a todo el pueblo: si alguien sabe qué es esto, que llame."],
      [35.1, 41, "Suena el teléfono. Un hombre dice que ya oyó ese sonido. Hace años. En el ejército."],
      [41.1, 47, "Y que le ordenaron no hablar nunca de eso."],
      [47.1, 50, "Afuera, el cielo sigue en silencio… por ahora."],
      [50.2, 52, "Y eso… es solo el comienzo."],
      [52.3, 56, "Se llama The Vast of Night. La inmensidad de la noche. Está en Prime Video."],
      [56.1, 58, "¿Tú habrías puesto ese sonido al aire?"],
    ],
    // Fondo: base ambiental cálida + grillos; "la señal" solo en los 4 momentos de la historia; casi sin estática.
    sfx: [...Array.from({ length: 7 }, (_, i) => [i * 8.5, "pad"]), [0, "drone"], [1.6, "signal_soft"], [3, "whoosh"], [3, "crickets"], [9, "crickets"],
      [8, "whoosh"], [9.2, "plug"], [10.6, "whoosh"], [15.3, "static"], [15.6, "signal_soft"], [15.7, "pop"], [16.5, "heart"], [17.2, "heart"],
      [18, "ring"], [19, "ring"], [19.6, "plug"], [20.4, "signal_soft"], [21, "impact"], [22.5, "heart"], [23.2, "heart"],
      [24, "whoosh"], [24, "crickets"], ...[24.3, 24.7, 25.1, 25.5, 25.9, 26.3, 26.7].map(x => [x, "tick"]), [27, "whoosh"], [28.2, "tick"], [28.4, "signal_soft"],
      [30, "whoosh"], [30, "crickets"], [31.5, "pop"], [33, "drone"],
      [35.1, "ring"], [35.9, "ring"], [36.7, "tick"],
      [41, "whoosh"], [41.3, "impact"], ...[42.5, 43.4, 44.3, 45.1, 45.9, 46.6].map(x => [x, "heart"]),
      [47, "whoosh"], [47, "crickets"], [48, "riser"], [50, "impact"], [52, "whoosh"], [52, "crickets"], [52.6, "impact"], [53.5, "pop"], [55.05, "pop"], [56, "whoosh"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 50 && t < 52) ? 1 : 0;
      dark = Math.max(dark, t >= 52 && t < 52.3 ? 1 - (t - 52) / .3 : 0, t >= 15.6 && t < 15.75 ? .8 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 52.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 21) * 6) * .2 + Math.max(0, 1 - Math.abs(t - 41.3) * 6) * .2;
      return { scene, camera: cam, dark, flash };
    },
  };
  OUT.titles = OUT.titles.map(x => ({ ...x, t0: x.t0 < 0 ? x.t0 : fw(x.t0), t1: fw(x.t1), selloT: x.selloT != null ? fw(x.selloT) : undefined }));
  OUT.sfx = OUT.sfx.map(([t, k]) => [+fw(t).toFixed(3), k]);
  OUT.subs = V.subs.map((r, i) => i === 0 ? [r[0], r[1], hookVoice] : r);
  const upd = OUT.update; OUT.update = t => upd(inv(t));
  return OUT;
}
