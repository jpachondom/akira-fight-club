// Teaser "Te invitan a un asesinato" — Glass Onion (2022) · ~58 s · look N64 luminoso
import { mat, setWorld, TX, tex, box, cone, persona, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["TE INVITAN A", "UN ASESINATO"], "Un millonario invita a sus amigos a su isla privada… a jugar a que lo matan."],
  H2: [["NADIE INVITÓ", "AL DETECTIVE"], "El mejor detective del mundo llega a una fiesta… y nadie lo invitó."],
  H3: [["LO RESOLVIÓ", "ANTES DE EMPEZAR"], "Le prepararon un misterio de un fin de semana… y lo resolvió antes de que empezara."],
  H4: [["TODOS TIENEN", "UN MOTIVO"], "Seis invitados. Un millonario. Y todos tienen un motivo para matarlo."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .3; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };
  const face = (p, ang) => { p.rotation.y = ang; };
  const look = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };

  // texturas
  const seaT = tex(32, g => { g.fillStyle = "#1fb4c8"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#3fd0dc"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32), R(i + 50, 32), 5, 1); g.fillStyle = "#e8fbff"; for (let i = 0; i < 10; i++) g.fillRect(R(i + 9, 32), R(i + 90, 32), 3, 1); });
  const skyT = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4aa8ff"); gr.addColorStop(1, "#d8f0ff"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  const nightT = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1030"); gr.addColorStop(1, "#2a3a70"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  const cliffT = tex(32, g => { g.fillStyle = "#d8c49a"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c4ae84"; for (let i = 0; i < 30; i++) g.fillRect(R(i, 32), R(i + 30, 32), 6, 3); g.fillStyle = "#e8dab8"; for (let i = 0; i < 12; i++) g.fillRect(R(i + 70, 32), R(i + 5, 32), 4, 2); });
  const grassT = tex(16, g => { g.fillStyle = "#6aa84a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#4e8a36"; for (let i = 0; i < 20; i++) g.fillRect(R(i, 16), R(i + 7, 16), 2, 2); });
  const whiteT = tex(16, g => { g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#e2ded4"; g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); });
  const glassT = tex(32, g => { g.fillStyle = "#a8e4ff"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#e8f8ff"; for (let i = 0; i < 32; i += 8) { g.fillRect(i, 0, 1, 32); g.fillRect(0, i, 32, 1); } g.fillStyle = "#ffffff"; g.fillRect(3, 3, 3, 10); });
  const plankT = tex(32, g => { for (let y = 0; y < 32; y += 4) { g.fillStyle = y % 8 ? "#b0814e" : "#c4945e"; g.fillRect(0, y, 32, 4); g.fillStyle = "#6a4626"; g.fillRect(0, y, 32, 1); } });
  const woodT = tex(32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${150 + (R(y, 30) | 0)},${96 + (R(y + 9, 20) | 0)},${52})`; g.fillRect(0, y, 32, 1); } });
  const cardT = tex(64, g => { g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 64, 32); g.strokeStyle = "#c9a24a"; g.lineWidth = 2; g.strokeRect(3, 3, 58, 26); g.fillStyle = "#3a2a1a"; g.font = "bold 7px sans-serif"; g.textAlign = "center"; g.fillText("ESTÁS INVITADO", 32, 15); g.fillRect(16, 21, 32, 1); }, 32);
  const artT = c => tex(16, g => { g.fillStyle = c[0]; g.fillRect(0, 0, 16, 16); g.fillStyle = c[1]; g.fillRect(3, 3, 7, 9); g.fillStyle = c[2]; g.fillRect(8, 6, 6, 7); });

  // ---------- la cúpula de vidrio en capas ----------
  function cupula() {
    const g = new THREE.Group(), layers = [];
    [[3.2, 0], [2.6, .95], [2.0, 1.75], [1.4, 2.45], [.8, 3.0]].forEach(([r, y], i) => {
      const m = mat(0xffffff, { map: glassT, repeat: 3, emis: 0x103040 });
      const h = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), m); h.scale.y = .75; h.position.y = y; g.add(h); layers.push(m);
    });
    cone(g, .12, 1.6, 6, mat(0xf0f0f0), 0, 3.4, 0);
    g.userData.layers = layers; return g;
  }

  // ================= ISLA (día y noche) =================
  const isle = new THREE.Scene(); isle.background = skyT;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(0xffffff, { map: seaT, repeat: 120 })); sea.rotation.x = -Math.PI / 2; isle.add(sea);
  const island = new THREE.Group(); isle.add(island); island.position.set(0, 0, -30);
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(14, 17, 5, 10), mat(0xffffff, { map: cliffT, repeat: 4 })); cliff.position.y = 1.5; island.add(cliff);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(14.05, 14.05, .3, 10), mat(0xffffff, { map: grassT, repeat: 6 })); top.position.y = 4.1; island.add(top);
  for (let i = 0; i < 9; i++) { const a = i * .7 + .3; cone(island, .5, 3 + R(i, 2), 5, mat(0x2e6a34), Math.sin(a) * 11, 4.2, Math.cos(a) * 11 - 1); }
  const wM = mat(0xffffff, { map: whiteT, repeat: 3 });
  box(island, 16, 2.4, 9, wM, 0, 5.4, -1); box(island, 11, 2.2, 7, wM, 0, 7.7, -1.5); box(island, 6, .3, 4, mat(0x2fc8e8, { emis: 0x0a3a44 }), -5, 4.3, 5);
  const iwins = []; for (let i = 0; i < 10; i++) { const m = mat(0x2a4a6a); iwins.push(m); const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.2), m); w.position.set(-6.75 + i * 1.5, 5.4, 3.52); island.add(w); }
  const dome = cupula(); island.add(dome); dome.position.set(0, 8.8, -1.5);
  // muelle y barco
  const dock = new THREE.Group(); isle.add(dock);
  box(dock, 3, .25, 16, mat(0xffffff, { map: plankT, repeat: 4 }), 0, 1.1, -9);
  for (let z = -16; z <= -1; z += 2.5) for (const x of [-1.4, 1.4]) box(dock, .25, 1.6, .25, mat(0x6a4a2a), x, .4, z);
  const boat = new THREE.Group(); isle.add(boat);
  box(boat, 2.4, 1.1, 6, mat(0xfafafa), 0, .55, 0); box(boat, 2.0, .9, 2.6, mat(0xf0f0f0), 0, 1.5, -.6); box(boat, 2.05, .35, 2.4, mat(0x1a2a3a), 0, 1.65, -.5); box(boat, 2.5, .15, 6.1, mat(0x1a5aa0), 0, .25, 0);
  const cast = {}; for (const k of ["millonario", "socia", "detective", "influencer", "streamer", "politica", "ingeniero"]) { cast[k] = persona(k); isle.add(cast[k]); }
  const luggage = []; for (let i = 0; i < 4; i++) luggage.push(box(isle, .4, .55, .25, mat([0xd04040, 0xf0c040, 0x3a6ac0, 0xffffff][i]), 0, .275, 0));
  const day = () => { isle.background = skyT; sea.material.uniforms.uColor.value.set(0xffffff); setWorld({ amb: 0xb4bcc4, sunDir: [-.4, -1, -.6], sunCol: 0xfff4e0, ptCol: 0x000000, fogNear: 60, fogFar: 260, fogCol: 0xd8f0ff });
    dome.userData.layers.forEach(m => m.uniforms.uEmis.value.set(0x103040)); iwins.forEach(m => m.uniforms.uEmis.value.set(0)); };
  const night = (lit = 5) => { isle.background = nightT; sea.material.uniforms.uColor.value.set(0x4060a0); setWorld({ amb: 0x4a5a8a, sunDir: [.3, -1, -.4], sunCol: 0x6a7ab0, ptCol: 0x000000, fogNear: 60, fogFar: 300, fogCol: 0x1a2650 });
    dome.userData.layers.forEach((m, i) => m.uniforms.uEmis.value.set(i < lit ? 0x9ae6ff : 0x0a1a2a)); iwins.forEach((m, i) => m.uniforms.uEmis.value.set(i < lit * 2 ? 0xffd080 : 0)); };
  const placeCast = (on) => Object.values(cast).forEach(p => p.visible = on);
  const islandShot = (t, lt, d) => { day(); placeCast(false); luggage.forEach(l => l.visible = false); const k = easeInOut(lt / d);
    boat.position.set(lerp(9, 7, k), 0, lerp(14, 8, k)); boat.rotation.y = .25;
    cam.position.set(lerp(-3, -2, k), lerp(3.8, 4.4, k), lerp(36, 30, k)); cam.lookAt(0, 8, -30); };

  // ================= CAJA DE PUZZLES =================
  const boxS = new THREE.Scene(); boxS.background = new THREE.Color(0x2a1c14);
  const tbl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xe8e4dc, { map: whiteT, repeat: 8 })); tbl.rotation.x = -Math.PI / 2; boxS.add(tbl);
  const pz = new THREE.Group(); boxS.add(pz);
  const pzM = mat(0x8a5a34, { map: woodT }), pzD = mat(0xd8a868, { map: woodT, emis: 0x1a1004 });
  box(pz, 1.2, .9, 1.2, pzM, 0, .45, 0);
  const drawers = [[0, .2, .6, "z"], [.6, .45, 0, "x"], [0, .7, -.6, "-z"], [-.6, .3, 0, "-x"]].map(([x, y, z, ax]) => { const d = box(pz, ax.includes("x") ? .3 : .5, .18, ax.includes("x") ? .5 : .3, pzD, x * .9, y, z * .9); d.userData = { x: x * .9, z: z * .9, ax }; return d; });
  const lidTop = box(pz, 1.0, .12, 1.0, pzD, 0, .96, 0); for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) box(pz, .06, .92, .06, glow(0xd8b040), x, .46, z);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(.6, .3), mat(0xffffff, { map: cardT })); boxS.add(card);
  for (let i = 0; i < 6; i++) { const c = box(boxS, .35, .02, .35, mat(0xffffff, { map: artT(["#f2c94c", "#eb5757", "#2f80ed"]) }), -1.4 + R(i, 2.8), .01, -1.2 + R(i + 3, .6)); c.rotation.y = R(i, 3); }
  const boxLight = () => setWorld({ amb: 0x8a7462, sunDir: [-.5, -1, -.4], sunCol: 0xffe2b8, ptPos: [1, 2.2, 1.5], ptCol: 0xffd8a0, ptFall: .2, fogNear: 4, fogFar: 14, fogCol: 0x2a1c14 });

  // ================= SALÓN =================
  const salon = new THREE.Scene(); salon.background = new THREE.Color(0x0e0a14);
  const sroom = new THREE.Mesh(roomGeo(12, 5, 12), mat(0xffffff, { map: whiteT, repeat: 6 })); sroom.position.y = 2.5; salon.add(sroom);
  const sfl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), mat(0xe8e2d4, { map: whiteT, repeat: 10 })); sfl.rotation.x = -Math.PI / 2; sfl.position.y = .01; salon.add(sfl);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.4), mat(0x000000, { map: nightT, emis: 0xffffff })); win.position.set(0, 2.4, -5.95); salon.add(win);
  box(salon, 8.2, .15, .15, mat(0x202020), 0, 4.1, -5.9); for (let i = 0; i < 5; i++) box(salon, .1, 3.4, .12, mat(0x202020), -4 + i * 2, 2.4, -5.9);
  [[-5.95, 2.6, -2, Math.PI / 2, ["#f2c94c", "#eb5757", "#2f80ed"]], [-5.95, 2.4, 2.2, Math.PI / 2, ["#111", "#f2994a", "#ffffff"]], [5.95, 2.6, 0, -Math.PI / 2, ["#bb6bd9", "#27ae60", "#f2f2f2"]]].forEach(([x, y, z, ry, c]) => {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), mat(0xffffff, { map: artT(c) })); a.position.set(x, y, z); a.rotation.y = ry; salon.add(a); });
  const sofaM = mat(0xf4f0e6), sofaB = mat(0xd8d0c0);
  for (const [x, z, ry] of [[-1.7, .9, Math.PI / 2], [1.7, .9, -Math.PI / 2], [0, 3.0, Math.PI]]) { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; salon.add(s); box(s, 3.2, .5, 1.0, sofaM, 0, .25, 0); box(s, 3.2, .7, .25, sofaB, 0, .7, -.45); }
  box(salon, 1.0, .35, 1.6, mat(0x202020), 0, .18, .9);
  const sCast = {}; const sSeat = { millonario: [-1.6, 0], socia: [1.6, 1.8], influencer: [-1.6, .9], streamer: [-1.6, 1.8], politica: [1.6, 0], ingeniero: [1.6, .9] };
  for (const [k, [x, z]] of Object.entries(sSeat)) { const p = persona(k); salon.add(p); p.position.set(x, -.38, z); look(p, 0, z); p.userData.armR.rotation.x = -.8; sCast[k] = p;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .03, .16, 6), mat(0xffffff, { emis: 0x2a1a20 })); p.userData.armR.add(cup); cup.position.set(0, -.68, .1); }
  const sDet = persona("detective"); salon.add(sDet); sDet.position.set(0, 0, -1.5);
  const salonLight = () => setWorld({ amb: 0x9a8e86, sunDir: [.2, -1, .3], sunCol: 0xffe6c8, ptPos: [0, 3.5, 0], ptCol: 0xffd8b0, ptFall: .04, fogNear: 7, fogFar: 22, fogCol: 0x0e0a14 });

  // ================= TERRAZA (fiesta) =================
  const terr = new THREE.Scene(); terr.background = nightT;
  const tfl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xffffff, { map: whiteT, repeat: 20 })); tfl.rotation.x = -Math.PI / 2; terr.add(tfl);
  const tDome = cupula(); terr.add(tDome); tDome.position.set(0, 0, -14); tDome.scale.setScalar(2.2);
  box(terr, 14, .9, .3, mat(0xf4f0e6), 0, .45, -7);
  const bulbs = []; for (let s = 0; s < 3; s++) for (let i = 0; i < 14; i++) { const x = -6 + i * .92, y = 3.6 - Math.sin(i / 13 * Math.PI) * .6 - s * .1, z = -4 + s * 2.4;
    bulbs.push(box(terr, .1, .1, .1, glow([0xff5a5a, 0xffd84a, 0x5ad8ff, 0xff8ae0][(i + s) % 4]), x, y, z)); }
  const tCast = []; [["influencer", -1.6, -2.2], ["streamer", .6, -1.2], ["politica", 1.8, -2.6], ["ingeniero", -2.4, -.4], ["millonario", .2, -3.4], ["socia", 2.4, .2], ["detective", -.8, 1.0]].forEach(([k, x, z], i) => {
    const p = persona(k); terr.add(p); p.position.set(x, 0, z); p.rotation.y = R(i, 6.28); p.userData.kind = k; tCast.push(p); });
  const duke = tCast[1];
  const dCup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .03, .16, 6), mat(0xffffff, { emis: 0x3a1a20 })); terr.add(dCup);
  const shards = []; for (let i = 0; i < 9; i++) shards.push(box(terr, .04, .01, .03, mat(0xffffff, { emis: 0x406070 }), 0, 0, 0));
  const terrLight = (on = 1) => setWorld({ amb: on ? 0x6a6a9a : 0x10121e, sunDir: [.3, -1, -.3], sunCol: on ? 0x8080b0 : 0x101220, ptPos: [0, 3.2, -1], ptCol: on ? 0xffc890 : 0x000000, ptFall: .06, fogNear: 10, fogFar: 40, fogCol: 0x141a3a });
  const setBulbs = on => bulbs.forEach((b, i) => b.material.uniforms.uEmis.value.set(on ? [0xff5a5a, 0xffd84a, 0x5ad8ff, 0xff8ae0][i % 4] : 0));

  // ================= TOMAS =================
  const dockPos = () => { placeCast(true); luggage.forEach(l => l.visible = true);
    const P = { influencer: [-.8, -6], streamer: [.7, -6.6], politica: [-.5, -7.6], ingeniero: [.8, -8.2], millonario: [0, -12] };
    for (const [k, [x, z]] of Object.entries(P)) { cast[k].position.set(x, 1.23, z); }
    luggage.forEach((l, i) => l.position.set([-1.15, 1.15, -1.05, 1.2][i], 1.5, [-5.8, -6.4, -7.4, -8.0][i])); };
  const SH = [
    [0, 3, t => { islandShot(t, t, 3); return isle; }],
    [3, 8, t => { const lt = t - 3; boxLight(); drawers.forEach((d, i) => { const o = easeOut(prog(lt, .4 + i * .7, .5)) * .3; const { x, z, ax } = d.userData;
        d.position.x = x + (ax === "x" ? o : ax === "-x" ? -o : 0); d.position.z = z + (ax === "z" ? o : ax === "-z" ? -o : 0); });
      const lo = easeOut(prog(lt, 3.3, .7)); lidTop.position.y = .96 + lo * .25; lidTop.rotation.y = lo * .8;
      card.visible = lt > 3.6; const c = easeOut(prog(lt, 3.6, 1)); card.position.set(0, 1.0 + c * .55, 0); card.rotation.set(-.25, 0, 0);
      const a = lerp(.6, -.3, easeInOut(lt / 5)), r = lerp(3.6, 3.0, lt / 5); cam.position.set(Math.sin(a) * r, lerp(2.6, 2.2, lt / 5), Math.cos(a) * r); cam.lookAt(0, .95, 0); return boxS; }],
    [8, 13, t => { const lt = t - 8; day(); dockPos(); boat.position.set(-3.2, 0, -4); boat.rotation.y = 0;
      for (const k of ["influencer", "streamer", "politica", "ingeniero"]) { look(cast[k], 0, -14); cast[k].userData.head.rotation.y = Math.sin(t * .8 + k.length) * .3; still(cast[k]); }
      look(cast.millonario, 0, 0); cast.millonario.userData.armL.rotation.z = -.6 - Math.sin(t * 2) * .15; cast.millonario.userData.face("grin");
      cast.socia.visible = false; cast.detective.visible = false;
      const k = easeInOut(lt / 5); cam.position.set(lerp(3, 2.2, k), 2.8, lerp(-1.5, -2.6, k)); cam.lookAt(-.4, 2.2, -9); return isle; }],
    [13, 18, t => { const lt = t - 13; day(); dockPos(); boat.position.set(-3.2, 0, -4); cast.detective.visible = false; cast.socia.visible = true;
      const w = easeInOut(prog(lt, 0, 3)); cast.socia.position.set(lerp(-2.4, -.4, w), 1.23, lerp(-3.6, -4.6, w)); cast.socia.rotation.y = lerp(1.6, 2.6, w); w < 1 ? walk(cast.socia, lt, 4) : still(cast.socia);
      const turn = easeInOut(prog(lt, 1.2, 1.4)); for (const k of ["influencer", "streamer", "politica", "ingeniero"]) { const p = cast[k]; const a0 = Math.atan2(0 - p.position.x, -14 - p.position.z), a1 = Math.atan2(cast.socia.position.x - p.position.x, cast.socia.position.z - p.position.z); p.rotation.y = lerp(a0, a1, turn); p.userData.face("neutral"); }
      cast.millonario.userData.face(lt > 2.4 ? "neutral" : "grin"); cast.millonario.userData.armL.rotation.z = 0;
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.6, 1.0, k), lerp(2.4, 2.2, k), lerp(-1.0, -2.2, k)); cam.lookAt(-.6, 2.2, -5.4); return isle; }],
    [18, 23, t => { const lt = t - 18; day(); dockPos(); boat.position.set(-3.2, 0, -4); cast.socia.position.set(-.6, 1.23, -5.2); cast.detective.visible = true;
      const w = easeInOut(prog(lt, 0, 2.2)); cast.detective.position.set(lerp(-2.2, -.2, w), 1.23, lerp(-3.6, -9.6, w * .5)); look(cast.detective, 0, -12); w < 1 ? walk(cast.detective, lt, 4) : still(cast.detective); cast.detective.userData.face("smile");
      cast.millonario.position.set(0, 1.23, -11); look(cast.millonario, cast.detective.position.x, cast.detective.position.z); cast.millonario.userData.face(lt > 2.6 ? "smile" : "neutral");
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.5, 1.1, k), 2.75, lerp(-13.5, -13.2, k)); cam.lookAt(-.2, 2.55, lerp(-8, -9, k)); return isle; }],
    [23, 28, t => { const lt = t - 23; day(); dockPos(); placeCast(false); luggage.forEach(l => l.visible = false); boat.position.set(-3.2, 0, -4); cast.detective.visible = true; cast.detective.position.set(.3, 1.23, -6.6); cast.detective.rotation.y = Math.PI; still(cast.detective);
      cast.detective.userData.head.rotation.x = -.25; cast.socia.position.set(-.6, 1.23, -5.2); cast.millonario.position.set(0, 1.23, -12);
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.1, .9, k), lerp(2.5, 2.7, k), lerp(-3.8, -4.9, k)); cam.lookAt(.1, lerp(3.6, 6.5, k), -30); return isle; }],
    [28, 34, t => { const lt = t - 28; salonLight(); for (const p of Object.values(sCast)) { p.userData.face(lt > 3 ? "neutral" : "smile"); p.userData.head.rotation.x = 0; }
      sDet.position.set(0, 0, -1.5); sDet.rotation.y = 0; const g = Math.sin(lt * 2.6); sDet.userData.armR.rotation.set(-.6 - g * .3, 0, -.2); sDet.userData.armL.rotation.set(-.3, 0, .2); sDet.userData.face("smile");
      const k = easeInOut(lt / 6); cam.position.set(lerp(3.4, 2.8, k), lerp(3.9, 3.4, k), lerp(-5.2, -4.4, k)); cam.lookAt(0, .9, -.3); return salon; }],
    [34, 40, t => { const lt = t - 34; salonLight(); sDet.userData.armR.rotation.set(0, 0, 0); sDet.userData.armL.rotation.set(0, 0, 0);
      sDet.position.set(-.6, 0, -.9); look(sDet, -1.6, 0); sCast.millonario.userData.face(lt < 2 ? "neutral" : "grin");
      const order = ["millonario", "influencer", "streamer", "socia", "ingeniero", "politica"]; for (const k of order) sCast[k].userData.face("neutral");
      const seg = Math.min(5, Math.floor(lt)), p = sCast[order[seg]], q = sCast[order[Math.min(5, seg + 1)]], f = easeInOut(lt - seg);
      const target = new THREE.Vector3().lerpVectors(p.position, q.position, lt < 1 ? 0 : f);
      cam.position.set(target.x * -.25, 1.85, target.z - 1.7); cam.lookAt(target.x, 1.2, target.z); return salon; }],
    [40, 45, t => { const lt = t - 40; terrLight(1); setBulbs(true); tDome.userData.layers.forEach(m => m.uniforms.uEmis.value.set(0x9ae6ff));
      tCast.forEach((p, i) => { p.rotation.y = R(i, 6.28) + Math.sin(t * .8 + i) * .4; p.position.y = Math.abs(Math.sin(t * 6 + i)) * .06; p.userData.armL.rotation.set(-1.8 - Math.sin(t * 6 + i) * .4, 0, 0); p.userData.armR.rotation.set(-.6 + Math.sin(t * 6 + i * 2) * .5, 0, 0); p.userData.face("grin"); });
      duke.rotation.x = 0; dCup.visible = false; shards.forEach(s => s.visible = false);
      const k = easeInOut(lt / 5); cam.position.set(lerp(-3.5, -2.6, k), lerp(2.2, 1.9, k), lerp(5.5, 3.6, k)); cam.lookAt(0, 1.6, -4); return terr; }],
    [45, 47.2, t => { const lt = t - 45; terrLight(1); setBulbs(true);
      tCast.forEach((p, i) => { if (p === duke) return; p.position.y = 0; p.userData.armL.rotation.set(-.3, 0, 0); p.userData.armR.rotation.set(-.4, 0, 0); p.userData.face("neutral"); look(p, duke.position.x, duke.position.z); });
      duke.position.y = 0; still(duke); duke.rotation.y = 0; const f = easeInOut(prog(lt, .6, 1.2)); duke.rotation.x = -f * Math.PI / 2 * .95; duke.userData.face("neutral");
      dCup.visible = true; const cf = prog(lt, .8, .6); dCup.position.set(duke.position.x + .45, lerp(1.0, .08, cf * cf), duke.position.z + .3); dCup.rotation.z = cf * 2;
      cam.position.set(1.8, 1.6, 1.8); cam.lookAt(duke.position.x, .9, duke.position.z); return terr; }],
    [47.2, 49, t => { const lt = t - 47.2; const on = !(lt > 1.2 || (lt > .8 && Math.floor(t * 20) % 2)); terrLight(on); setBulbs(on);
      dCup.visible = lt < .15; shards.forEach((s, i) => { s.visible = lt >= .15; const a = i * .7, r = .1 + prog(lt, .15, .3) * (.25 + R(i, .3)); s.position.set(duke.position.x + .45 + Math.cos(a) * r, .02, duke.position.z + .3 + Math.sin(a) * r); s.rotation.y = a; });
      cam.position.set(duke.position.x + 1.1, .55, duke.position.z + 1.3); cam.lookAt(duke.position.x + .45, .05, duke.position.z + .3); return terr; }],
    [49, 51, t => terr],
    [51, 56, t => { const lt = t - 51; night(Math.min(5, Math.floor(lt * 2.2))); placeCast(false); luggage.forEach(l => l.visible = false); boat.position.set(-3.2, 0, -4);
      const k = easeInOut(lt / 5); cam.position.set(lerp(-1, -3, k), lerp(5, 7, k), lerp(14, 42, k)); cam.lookAt(0, lerp(11, 9, k), -30); return isle; }],
    [56, 57.4, t => { boxLight(); drawers.forEach(d => { d.position.x = d.userData.x; d.position.z = d.userData.z; }); lidTop.position.y = .96; lidTop.rotation.y = 0; card.visible = false;
      const lt = t - 56; cam.position.set(Math.sin(.2) * lerp(3.4, 3.0, lt / 1.4), 2.3, Math.cos(.2) * lerp(3.4, 3.0, lt / 1.4)); cam.lookAt(0, .8, 0); return boxS; }],
    [57.4, 58.1, t => { islandShot(t, 0, 3); return isle; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 14.6, t1: 18, lines: ["¿QUÉ HACE", "ELLA AQUÍ?"] },
      { t0: 20.6, t1: 23, lines: ["“YO NO", "TE INVITÉ”"], accent: true, size: 120 },
      { t0: 24, t1: 28, lines: ["¿QUIÉN", "LO INVITÓ?"] },
      { t0: 31, t1: 34, lines: ["EN MINUTOS"], accent: true, size: 130 },
      { t0: 36.6, t1: 40, lines: ["TODOS TIENEN", "UN MOTIVO"] },
      { t0: 47.3, t1: 49, lines: ["YA NO ES", "UN JUEGO"], accent: true, size: 130 },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "ES SOLO EL COMIENZO."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 56, lines: ["GLASS ONION", "UN MISTERIO DE KNIVES OUT"], accent: true, size: 130, sello: "(2022) · VELA EN NETFLIX", selloT: 53 },
      { t0: 56, t1: 58.1, lines: ["¿QUIÉN CREES", "QUE FUE?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "La invitación llega dentro de una caja de madera… llena de puzzles."],
      [8.2, 13, "Sus amigos de toda la vida aceptan. Pero cada uno le debe algo."],
      [13.2, 18, "Entre ellos aparece alguien que nadie esperaba: la socia que él echó de su propia empresa."],
      [18.2, 23, "Y también llega el mejor detective del mundo. El millonario lo mira y dice: “Yo no te invité”."],
      [23.2, 28, "Entonces… ¿quién lo invitó?"],
      [28.2, 34, "Esa noche empieza el juego. El detective lo resuelve en minutos."],
      [34.2, 40, "Y le dice al anfitrión en voz baja: “Todos los que están aquí tienen un motivo para matarte”."],
      [40.2, 45, "La fiesta sigue. Música. Risas."],
      [45.2, 49, "Hasta que alguien cae al suelo. Y esta vez… no es un juego."],
      [49.2, 51, "Y eso… es solo el comienzo."],
      [51.4, 56, "La película es Glass Onion: un misterio de Knives Out. Está en Netflix."],
      [56.1, 58, "¿Quién crees que fue?"],
    ],
    sfx: [[0, "sea"], [0, "wind"], [3, "whoosh"], ...[3.4, 4.1, 4.8, 5.5].map(x => [x, "tick"]), ...[3.45, 4.15, 4.85, 5.55].map(x => [x, "pop"]), [6.3, "riser"], [6.6, "pop"],
      [8, "whoosh"], [8, "sea"], [13, "whoosh"], [14, "sea"], [14.6, "pop"], [15.5, "heart"], [16.3, "heart"], [18, "whoosh"], [20.6, "impact"], [23, "whoosh"], [24, "pop"], [24, "drone"],
      [28, "whoosh"], [31, "impact"], [34, "whoosh"], [34, "drone"], [36.6, "pop"], ...[35, 36, 37, 38, 39].map(x => [x, "tick"]),
      [40, "whoosh"], [40, "party"], [44, "party"], [45.8, "heart"], [46.4, "heart"], [47.35, "glass"], [47.3, "impact"], [48.4, "axe"], [51, "whoosh"], [51, "sea"], [51.6, "impact"], [53, "pop"], [56, "whoosh"], [56.3, "tick"], [56.9, "tick"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 51 && t < 51.3 ? 1 - (t - 51) / .3 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 20.6) * 6) * .2 + Math.max(0, 1 - Math.abs(t - 31) * 6) * .2;
      return { scene, camera: cam, dark, flash };
    },
  };
}
