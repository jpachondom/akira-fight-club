// Teaser "¿Quién tira estos libros?" — Interestelar (2014) · ~51 s · sincronizado con la voz · look N64 · formato Videoclub64 v2
import { mat, setWorld, TX, tex, box, prism, cone, persona, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["¿QUIÉN TIRA", "ESTOS LIBROS?"], "¿Quién está tirando estos *libros*? Su hija dice que es un *fantasma*."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 900);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  const glow = c => mat(0x000000, { emis: c });
  const roomGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).scale(-1, -1, -1);
  const uvScale = (geo, su, sv) => { const a = geo.attributes.uv.array; for (let i = 0; i < a.length; i += 2) { a[i] *= su; a[i + 1] *= sv; } return geo; };
  const gradT = (stops) => tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
  const walk = (p, lt, s = 5) => { const sw = Math.sin(lt * s) * .3; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };

  // ---------- texturas ----------
  const dirtT = tex(32, g => { g.fillStyle = "#9a7a56"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 70; i++) { g.fillStyle = ["#8a6c4a", "#ae8c64", "#7a6044"][i % 3]; g.fillRect(R(i, 32) | 0, R(i + 40, 32) | 0, 3, 2); } });
  const cornT = tex(32, (g, s, h) => { g.clearRect(0, 0, s, h);
    for (let x = 1; x < 32; x += 5) { g.fillStyle = "#6e8a2e"; g.fillRect(x, 10, 2, 54); g.fillStyle = "#8aa63a"; g.fillRect(x - 2, 22 + (x % 3) * 6, 4, 2); g.fillRect(x + 1, 34 + (x % 4) * 4, 4, 2);
      g.fillStyle = "#c8a848"; g.fillRect(x - 1, 4 + (x % 2) * 3, 4, 8); g.fillStyle = "#e0c060"; g.fillRect(x, 0 + (x % 2) * 3, 2, 5); }
    g.fillStyle = "#5e7a26"; for (let i = 0; i < 40; i++) g.fillRect(R(i, 32) | 0, 16 + R(i + 9, 46) | 0, 3, 2); }, 64);
  const dustT = tex(32, g => { g.fillStyle = "#8a6440"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 60; i++) { g.fillStyle = ["#7a5636", "#a07a52", "#6a4a30"][i % 3]; g.fillRect(R(i, 32) | 0, R(i + 21, 32) | 0, 8, 3); } });
  const sidingT = tex(32, g => { g.fillStyle = "#e8e0cc"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#c8c0aa"; for (let y = 0; y < 32; y += 4) g.fillRect(0, y, 32, 1); });
  const roofT = tex(16, g => { g.fillStyle = "#5a4a44"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#4a3c36"; for (let y = 0; y < 16; y += 3) g.fillRect(0, y, 16, 1); });
  const paperT = tex(32, g => { g.fillStyle = "#9ab0b8"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#8aa0a8"; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 3, 32); g.fillStyle = "#b8c8cc"; for (let y = 4; y < 32; y += 8) for (let x = 5; x < 32; x += 8) g.fillRect(x, y, 2, 2); });

  // ---------- piezas ----------
  function truck() {
    const t = new THREE.Group(), body = mat(0x6a8aa8), dk = mat(0x2a2a2e);
    box(t, 1.5, .55, 3.4, body, 0, .75, 0); box(t, 1.45, .6, 1.3, body, 0, 1.3, .5); box(t, 1.3, .4, .05, mat(0x1a2a3a, { emis: 0x101820 }), 0, 1.35, 1.16);
    box(t, 1.5, .4, 1.8, mat(0x4a6278), 0, 1.05, -.8);
    for (const [x, z] of [[-.75, 1.1], [.75, 1.1], [-.75, -1.1], [.75, -1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .26, 8), dk); w.rotation.z = Math.PI / 2; w.position.set(x, .36, z); t.add(w); }
    const hl = [box(t, .26, .16, .05, glow(0x000000), -.5, .85, 1.72), box(t, .26, .16, .05, glow(0x000000), .5, .85, 1.72)];
    t.userData.lights = on => hl.forEach(h => h.material.uniforms.uEmis.value.set(on ? 0xfff2c0 : 0x3a3a30));
    return t;
  }
  function rocket() {
    const r = new THREE.Group(), w = mat(0xeeeeea), k = mat(0x2a2a2e);
    const seg = (rad, h, y, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 10), m); c.position.y = y; r.add(c); return c; };
    seg(1.1, 6, 3.4, w); seg(1.12, .3, 6.5, k); seg(.9, 4, 8.6, w); seg(.92, .25, 10.7, k); seg(.7, 2.2, 11.9, w);
    cone(r, .7, 1.8, 10, w, 0, 13, 0);
    for (const a of [0, Math.PI]) { const b = new THREE.Group(); b.rotation.y = a; r.add(b); const bc = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 5, 8), w); bc.position.set(1.55, 2.9, 0); b.add(bc); cone(b, .45, .9, 8, w, 1.55, 5.4, 0); }
    for (let i = 0; i < 4; i++) { const f = box(r, .1, 1.2, .9, k, 0, .9, 0); f.rotation.y = i * Math.PI / 2 + .78; f.position.set(Math.sin(i * Math.PI / 2 + .78) * 1.1, .9, Math.cos(i * Math.PI / 2 + .78) * 1.1); }
    const flame = cone(r, .8, 3, 8, glow(0xffa030), 0, -3.2, 0); flame.rotation.x = Math.PI; flame.position.y = -1.2;
    r.userData.flame = flame; return r;
  }
  function ringShip() {
    const s = new THREE.Group(), w = mat(0xe6e6e0), g = mat(0x8a8a86);
    const tor = new THREE.Mesh(new THREE.TorusGeometry(1.6, .07, 6, 24), g); s.add(tor);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const m = box(s, .5, .4, .32, i % 3 ? w : mat(0xd0c8b0), Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0); m.rotation.z = a;
      box(m, .3, .08, .34, glow(0xffe8b0), 0, -.08, 0); }
    for (let i = 0; i < 4; i++) { const sp = box(s, 3.1, .05, .05, g, 0, 0, 0); sp.rotation.z = i * Math.PI / 4; }
    box(s, .45, .45, .6, w, 0, 0, 0); box(s, .2, .2, .2, glow(0x9ac8ff), 0, 0, -.35);
    return s;
  }

  // ================= GRANJA (atardecer / noche / día) =================
  const farm = new THREE.Scene();
  const skyDusk = gradT([[0, "#5a6a9a"], [.45, "#d88a5a"], [.75, "#e8a868"], [1, "#e0b080"]]);
  const skyNight = gradT([[0, "#06081a"], [.6, "#18204a"], [1, "#2a3258"]]);
  const skyDay = gradT([[0, "#7a98b8"], [.6, "#c8b090"], [1, "#d8b88c"]]);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0xffffff, { map: dirtT, repeat: 90 })); gnd.rotation.x = -Math.PI / 2; farm.add(gnd);
  const roadM = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(3, 120), 1, 30), mat(0xd8c4a0, { map: dirtT })); roadM.rotation.x = -Math.PI / 2; roadM.position.set(6, .02, -40); farm.add(roadM);
  const cornM = mat(0xffffff, { map: cornT, side: THREE.DoubleSide });
  for (let z = -1.4, i = 0; z > -70; z -= .75, i++) {
    const h = 2.3 + R(i, .5);
    for (const [x0, x1] of [[-60, 4.6], [7.4, 60]]) { const w = x1 - x0; const p = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(w, h), w / 1.1, 1), cornM); p.position.set((x0 + x1) / 2 + R(i + 3, .4), h / 2, z); farm.add(p); }
  }
  const house = new THREE.Group(); farm.add(house); house.position.set(-6, 0, 4.5); house.rotation.y = .5;
  box(house, 5, 3, 4, mat(0xffffff, { map: sidingT, repeat: 3 }), 0, 1.5, 0);
  const rf = prism(house, 5.6, 1.6, 4.4, mat(0xffffff, { map: roofT, repeat: 3 }), 0, 3, 0); rf.rotation.y = Math.PI / 2; rf.scale.set(.8, 1, 1.3);
  box(house, 5, .15, 1.6, mat(0xffffff, { map: TX.wood }), 0, 2.4, 2.8); for (const x of [-2.3, 0, 2.3]) box(house, .12, 2.4, .12, mat(0xf0ece0), x, 1.2, 3.5);
  box(house, 5, .25, 1.6, mat(0xffffff, { map: TX.wood }), 0, .12, 2.8);
  const winM = glow(0x000000); for (const x of [-1.4, 1.4]) box(house, .8, .8, .05, winM, x, 1.7, 2.02); box(house, .8, 1.6, .05, mat(0x5a4030), 0, .9, 2.02);
  const truck1 = truck(); farm.add(truck1);
  const coop = persona("granjero"), murph = persona("hija"); farm.add(coop, murph);
  const dustWall = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(260, 40), 8, 1.2), mat(0xffffff, { map: dustT })); farm.add(dustWall);
  const motes = nieve(farm, 500, [40, 10, 40], 2); const motesM = farm.children[farm.children.length - 1].material; motesM.color.set(0xe0c090);
  // reja + reflectores (noche)
  const gate = new THREE.Group(); farm.add(gate); gate.position.set(6, 0, -30);
  const fenceM = mat(0x8a8a88);
  for (let x = -14; x <= 14; x += 2) if (Math.abs(x) > 1.5) { box(gate, .12, 2.2, .12, fenceM, x, 1.1, 0); }
  for (const y of [.6, 1.3, 2.0]) { box(gate, 12.5, .04, .04, fenceM, -7.8, y, 0); box(gate, 12.5, .04, .04, fenceM, 7.8, y, 0); }
  const floods = [];
  for (const x of [-2.6, 2.6]) { box(gate, .25, 6, .25, fenceM, x, 3, -1.5); const f = box(gate, 1.1, .5, .3, glow(0x000000), x, 6.1, -1.3); f.rotation.x = .35; floods.push(f); }
  box(gate, 3.2, .3, .3, mat(0xc8a020), 0, 1.0, .1);
  const farmLight = mode => {
    if (mode === "dusk") { farm.background = skyDusk; setWorld({ amb: 0xb8a090, sunDir: [-.5, -.45, -.7], sunCol: 0xffd0a0, ptCol: 0x000000, fogNear: 30, fogFar: 150, fogCol: 0xe0aa78 }); winM.uniforms.uEmis.value.set(0xffc870); }
    if (mode === "day") { farm.background = skyDay; setWorld({ amb: 0xa8a090, sunDir: [-.3, -.8, -.4], sunCol: 0xe8d8b8, ptCol: 0x000000, fogNear: 15, fogFar: 90, fogCol: 0xd8b88c }); winM.uniforms.uEmis.value.set(0x504030); }
  };
  const nightLight = (tx, tz, flood) => { farm.background = skyNight;
    setWorld({ amb: flood ? 0x98a2b8 : 0x6a76a0, sunDir: [.2, -1, .3], sunCol: 0x3a4468, ptPos: flood ? [6, 7, -31] : [tx, 1.4, tz - 3.5], ptCol: flood ? 0xfff4e0 : 0xffe8b0, ptFall: flood ? .004 : .05, fogNear: 6, fogFar: 55, fogCol: 0x1a2240 }); };

  // ================= PIEZA DE MURPH =================
  const room = new THREE.Scene(); room.background = new THREE.Color(0x2a2a30);
  const rm = new THREE.Mesh(roomGeo(4.6, 2.8, 4.6), mat(0xffffff, { map: paperT, repeat: 4 })); rm.position.y = 1.4; room.add(rm);
  const rfl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), mat(0xe8d8c0, { map: TX.wood, repeat: 4 })); rfl.rotation.x = -Math.PI / 2; rfl.position.y = .01; room.add(rfl);
  const win = box(room, .05, 1.1, 1.0, glow(0xffe0b0), -2.28, 1.6, .4); box(room, .08, .06, 1.1, mat(0xf0ece0), -2.26, 1.6, .4); box(room, .08, 1.2, .06, mat(0xf0ece0), -2.26, 1.6, .4);
  box(room, 1.1, .45, 2.0, mat(0xd8c0a0, { map: TX.wood }), 1.6, .22, .9); box(room, 1.1, .14, 2.0, mat(0xe8eef4), 1.6, .52, .9); box(room, 1.12, .16, 1.4, mat(0x7a9ac0), 1.6, .6, 1.2); box(room, .7, .14, .4, mat(0xf4f4f0), 1.6, .66, .15);
  const shelf = new THREE.Group(); room.add(shelf); shelf.position.set(.6, 0, -2.05);
  const shW = mat(0xffffff, { map: TX.wood });
  box(shelf, 1.7, .06, .38, shW, 0, 2.0, 0); box(shelf, .06, 2.0, .38, shW, -.85, 1.0, 0); box(shelf, .06, 2.0, .38, shW, .85, 1.0, 0); box(shelf, 1.7, 2.0, .04, mat(0x6a4a30), 0, 1.0, -.17);
  const bookCols = [0xa83a2a, 0x3a5a8a, 0xd8b048, 0x4a7a4a, 0x8a5a9a, 0xe0d8c0, 0x2a2a2a, 0xc06a30];
  for (let s = 0; s < 4; s++) { const y = .05 + s * .5; box(shelf, 1.6, .05, .36, shW, 0, y, 0);
    let x = -.76; for (let i = 0; x < .7; i++) { const w = .07 + R(s * 13 + i, .07), h = .28 + R(s * 7 + i, .14); if (!(s === 2 && i === 4)) box(shelf, w, h, .26, mat(bookCols[(s * 3 + i) % 8]), x + w / 2, y + .025 + h / 2, .02); x += w + .01; } }
  const fallBook = box(room, .12, .38, .28, mat(0xe0382a, { emis: 0x3a0a06 }), 0, 0, 0); fallBook.scale.setScalar(1.5);
  const lines = [], pattern = [[1.6, 0], [.5, .9], [1.2, .25], [.3, 1.1], [1.6, 0], [.9, .5], [.4, .3], [1.6, 0]];
  pattern.forEach(([w, off], i) => { const l = new THREE.Group(); l.position.set(-1.0 + off, .015, -.4 + i * .17); room.add(l); box(l, w, .01, .07, mat(0xc8a070), w / 2, 0, 0); lines.push(l);
    if (w < 1) { const l2 = new THREE.Group(); l2.position.set(-1.0 + off + w + .2, .015, -.4 + i * .17); room.add(l2); box(l2, .35, .01, .07, mat(0xc8a070), .175, 0, 0); lines.push(l2); } });
  const rMurph = persona("hija"), rCoop = persona("granjero"); room.add(rMurph, rCoop);
  const watch = new THREE.Group(); room.add(watch); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .02, 10), mat(0xc0c0b8)); c.rotation.x = Math.PI / 2; watch.add(c);
    const f = new THREE.Mesh(new THREE.CircleGeometry(.04, 10), mat(0xf4f0e0)); f.position.z = .011; watch.add(f); box(watch, .005, .03, .003, mat(0x1a1a1a), 0, .012, .013); box(watch, .04, .14, .01, mat(0x3a2a1a), 0, 0, -.012); }
  const roomDust = nieve(room, 260, [3, 2.6, 3], 1.6); room.children[room.children.length - 1].material.color.set(0xf0d8a8);
  const roomLight = (warm = 1) => setWorld({ amb: warm ? 0xc8b4a0 : 0xa8acb8, sunDir: [1, -.5, -.2], sunCol: 0xffd8a0, ptPos: [-1.8, 1.6, .4], ptCol: 0xffe0b0, ptFall: .25, fogNear: 4, fogFar: 14, fogCol: 0x2a2a30 });

  // ================= BASE SECRETA (hangar) =================
  const base = new THREE.Scene(); base.background = new THREE.Color(0x0e1014);
  const concT = tex(32, g => { g.fillStyle = "#8a8c8e"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 50; i++) { g.fillStyle = ["#7a7c7e", "#9a9c9e"][i % 2]; g.fillRect(R(i, 32) | 0, R(i + 5, 32) | 0, 4, 2); } g.fillStyle = "#6a6c6e"; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); });
  const hg = new THREE.Mesh(roomGeo(28, 22, 34), mat(0xffffff, { map: concT, repeat: 10 })); hg.position.set(0, 11, -2); base.add(hg);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(28, 34), mat(0xc8c8c4, { map: concT, repeat: 14 })); hf.rotation.x = -Math.PI / 2; hf.position.set(0, .01, -2); base.add(hf);
  const rk1 = rocket(); base.add(rk1); rk1.position.set(0, 0, -6); rk1.userData.flame.visible = false; rk1.scale.setScalar(1.2);
  for (let i = 0; i < 8; i++) { box(base, .25, 18, .25, mat(0xb84a2a), -3.6, 9, -7.5 + (i % 2) * 2.6); if (i < 7) box(base, 2.6, .18, .18, mat(0xb84a2a), -3.6, 2 + i * 2.2, -6.2); }
  for (const x of [-9, -3, 3, 9]) box(base, 1.6, .2, 1.6, glow(0xe8f0ff), x, 21.8, -4);
  for (let i = 0; i < 14; i++) box(base, .8 + R(i, 1.4), .6 + R(i + 2, 1.2), .8 + R(i + 4, 1), mat(0x6a7078), (i % 2 ? 1 : -1) * (6 + R(i, 6)), .4, -14 + R(i + 6, 22));
  const bCoop = persona("granjero"), prof = persona("profesor"); base.add(bCoop, prof);
  bCoop.position.set(.7, 0, 1.6); prof.position.set(-.5, 0, 1.2); bCoop.rotation.y = Math.PI - .25; prof.rotation.y = .9;
  const baseLight = () => setWorld({ amb: 0x9098a4, sunDir: [0, -1, -.2], sunCol: 0x8890a0, ptPos: [0, 9, -1], ptCol: 0xd0d8e8, ptFall: .01, fogNear: 14, fogFar: 46, fogCol: 0x0e1014 });

  // ================= ESPACIO =================
  const space = new THREE.Scene(); space.background = new THREE.Color(0x010206);
  const starG = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 1200; i++) { const a = R(i, 6.283), b = Math.acos(R(i + 333, 2) - 1), r = 600; sp.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)); }
  starG.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  space.add(new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
  const satT = tex(64, (g, s) => { for (let y = 0; y < 64; y++) { const k = Math.sin(y * .7) * .5 + Math.sin(y * .23) * .5; g.fillStyle = `rgb(${200 + k * 30 | 0},${170 + k * 26 | 0},${118 + k * 20 | 0})`; g.fillRect(0, y, 64, 1); } });
  const saturn = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), mat(0xffffff, { map: satT })); space.add(saturn);
  const ringT = tex(64, g => { g.clearRect(0, 0, 64, 64); for (let r = 32; r > 19; r -= 1) { g.beginPath(); g.arc(32, 32, r, 0, 6.283); g.fillStyle = r === 26 ? "rgba(0,0,0,0)" : ["#d8c8a0", "#c0ac84", "#e8dcbc", "#a8987a"][r % 4]; if (r === 26) { g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fill(); g.restore(); } else g.fill(); }
    g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(32, 32, 19, 0, 6.283); g.fill(); g.restore(); });
  const ring = new THREE.Mesh(new THREE.RingGeometry(24, 44, 48, 1), mat(0xffffff, { map: ringT, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2 + .35; ring.rotation.y = .2; space.add(ring);
  const holeT = tex(64, g => { g.fillStyle = "#0a1020"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 160; i++) { g.fillStyle = ["#ffffff", "#a8c8ff", "#ffe0b0", "#6a88c8"][i % 4]; g.fillRect(R(i, 64) | 0, R(i + 77, 64) | 0, 2 + R(i + 5, 10) | 0, 1); }
    g.fillStyle = "rgba(160,200,255,.35)"; g.fillRect(0, 28, 64, 8); });
  const hole = new THREE.Group(); space.add(hole); hole.position.set(46, 8, 44);
  const holeS = new THREE.Mesh(new THREE.SphereGeometry(6, 20, 14), mat(0x000000, { map: holeT, emis: 0xffffff, repeat: 2 })); hole.add(holeS);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(6.4, .25, 6, 32), glow(0x9ac0ff)); hole.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(7.2, .12, 6, 32), glow(0x4a6aa8)); hole.add(halo2);
  const ship = ringShip(); space.add(ship);
  const spaceLight = () => setWorld({ amb: 0x5a5e6a, sunDir: [-1, -.2, -.6], sunCol: 0xfff4e0, ptPos: [46, 8, 44], ptCol: 0x6a88c0, ptFall: .002, fogNear: 700, fogFar: 900, fogCol: 0x010206 });

  // ================= DESPEGUE =================
  const launch = new THREE.Scene(); launch.background = gradT([[0, "#3a5a8a"], [.6, "#d8a078"], [1, "#e8c098"]]);
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat(0xc8a880, { map: dirtT, repeat: 120 })); lg.rotation.x = -Math.PI / 2; launch.add(lg);
  const rk2 = rocket(); launch.add(rk2);
  for (let i = 0; i < 8; i++) box(launch, .3, 20, .3, mat(0xb84a2a), -3.4, 10, (i % 2) * 2.4 - 1.2);
  box(launch, 10, .6, 10, mat(0x8a8a88), 0, .3, 0);
  const smokeG = new THREE.BufferGeometry(), smokeP = new Float32Array(400 * 3); smokeG.setAttribute("position", new THREE.BufferAttribute(smokeP, 3));
  launch.add(new THREE.Points(smokeG, new THREE.PointsMaterial({ color: 0xe8e0d8, size: 22, sizeAttenuation: false, transparent: true, opacity: .55 })));
  const launchLight = (y) => setWorld({ amb: 0xa89a8a, sunDir: [.4, -.5, -.6], sunCol: 0xffd0a0, ptPos: [0, y - 2, 2], ptCol: 0xffa040, ptFall: .01, fogNear: 30, fogFar: 160, fogCol: 0xe0b890 });

  // ================= PLANETA DE AGUA =================
  const sea = new THREE.Scene(); sea.background = gradT([[0, "#8a9aa8"], [1, "#c8d4d8"]]);
  const waterT = tex(32, g => { g.fillStyle = "#7a98a8"; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 50; i++) { g.fillStyle = ["#8aa8b8", "#9ab8c4", "#6a8898"][i % 3]; g.fillRect(R(i, 32) | 0, R(i + 9, 32) | 0, 6, 1); } });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), mat(0xffffff, { map: waterT, repeat: 120 })); water.rotation.x = -Math.PI / 2; sea.add(water);
  const lander = new THREE.Group(); sea.add(lander); lander.position.set(1.6, 0, -7); lander.rotation.y = .5;
  box(lander, 3, 1.4, 5, mat(0xe0e0da), 0, 1.0, 0); box(lander, 2.4, .5, 1.2, mat(0x2a3038, { emis: 0x101820 }), 0, 1.2, 2.5); box(lander, 4.4, .15, 1.6, mat(0xc8c8c0), 0, 1.0, -1.2);
  for (const [x, z] of [[-1.2, -2], [1.2, -2], [-1.2, 2], [1.2, 2]]) box(lander, .15, .8, .15, mat(0x5a5a5a), x, .2, z);
  const crew = [0, 1, 2].map(() => { const p = persona("astronauta"); sea.add(p); return p; });
  const seaLight = () => setWorld({ amb: 0xa8b4bc, sunDir: [.2, -1, -.3], sunCol: 0x9aa8b0, ptCol: 0x000000, fogNear: 6, fogFar: 70, fogCol: 0xb8c6cc });

  // ================= TOMAS (formato Videoclub64 v2: cortes de 2–3 s, cámara siempre en movimiento) =================
  const farmHook = (lt, d = 3) => { farmLight("dusk"); motes(lt + 3, .4, [0, 0, -4]); truck1.position.set(6, 0, 3); truck1.rotation.y = 0; truck1.userData.lights(false); dustWall.position.set(0, 18, -85); gate.visible = false;
    coop.visible = murph.visible = true; coop.position.set(.45, 0, -.55); murph.position.set(1.15, 0, -.6); coop.rotation.y = murph.rotation.y = Math.PI; still(coop); still(murph);
    coop.userData.armR.rotation.z = .25; murph.userData.armL.rotation.z = -.25; // se toman de la mano
    const k = easeInOut(lt / d); cam.position.set(lerp(1.6, 1.4, k), lerp(2.3, 2.1, k), lerp(5.6, 4.4, k)); cam.lookAt(.8, 1.2, -6); };
  const smoke = (lt, y) => { for (let i = 0; i < 400; i++) { const life = (R(i, 1) + lt * .5) % 1, a = R(i + 7, 6.283), sp = 2 + R(i + 3, 9);
    smokeP[i * 3] = Math.cos(a) * sp * life * (lt > .3 ? 1 : 0); smokeP[i * 3 + 1] = .5 + life * 3 + (i % 3 === 0 ? Math.max(0, y - 2) * (1 - life) : 0); smokeP[i * 3 + 2] = Math.sin(a) * sp * life; } smokeG.attributes.position.needsUpdate = true; };
  const roomReset = t => { roomLight(); roomDust(t, .15, [0, 0, 0]); lines.forEach(l => l.visible = false); fallBook.visible = false; watch.visible = false; rCoop.visible = false; rMurph.visible = true;
    still(rMurph); still(rCoop); rMurph.userData.face("neutral"); rCoop.userData.face("neutral"); rMurph.userData.head.rotation.set(0, 0, 0); rCoop.userData.head.rotation.set(0, 0, 0); };
  // libro que se cae solo: lt0 = segundos desde que empieza a inclinarse
  const bookFall = lt0 => { fallBook.visible = true; const p = prog(lt0, 0, .5), f = prog(lt0, .45, .55);
    fallBook.position.set(.46, 1.36 - 1.25 * f * f, lerp(-2.0, -1.72, p) + .3 * f); fallBook.rotation.set(lerp(.08, .7, p) + 1.0 * f, 0, .3 * f);
    if (f >= 1) { fallBook.position.set(.46, .1, -1.42); fallBook.rotation.set(Math.PI / 2, 0, .5); } };
  const shelfShot = (lt, d) => { const k = easeInOut(lt / d), dn = easeInOut(prog(lt, .5, .8)); cam.position.set(lerp(.8, .72, k), lerp(1.5, 1.3, dn), lerp(-.95, -.8, k)); cam.lookAt(.46, lerp(1.3, .45, dn), lerp(-2, -1.5, dn)); };

  let FLOOD_OLD = 11.0;
  const SH = [
    // GANCHO — el estante, el libro ya se está cayendo desde el cuadro 1
    [0, 1.6, t => { roomReset(t); rMurph.visible = false; bookFall(t + .05); shelfShot(t, 1.6); return room; }],
    // la niña reacciona (ojos abiertos, mira el libro en el piso)
    [1.6, 3.2, t => { const lt = t - 1.6; roomReset(t); bookFall(2); rMurph.position.set(.35, 0, -.7); rMurph.rotation.y = Math.PI;
      rMurph.userData.head.rotation.set(.3 - .15 * easeOut(prog(lt, .7, .4)), .25 * Math.sin(lt * 1.5), 0);
      cam.position.set(lerp(.15, .25, lt / 1.6), lerp(1.12, 1.16, lt / 1.6), lerp(-1.55, -1.4, lt / 1.6)); cam.lookAt(.35, 1.16, -.7); return room; }],
    // el papá en la puerta, de brazos cruzados; ella apunta al estante
    [3.2, 5.6, t => { const lt = t - 3.2, k = easeInOut(lt / 2.4); roomReset(t); bookFall(2); rCoop.visible = true;
      rCoop.position.set(-.5, 0, 1.0); rCoop.rotation.y = Math.atan2(.85, -1.7); rCoop.userData.armL.rotation.set(-.9, 0, .5); rCoop.userData.armR.rotation.set(-.9, 0, -.5);
      rCoop.userData.head.rotation.set(0, -.25 * Math.sin(lt * 2.2), 0);
      rMurph.position.set(.35, 0, -.7); rMurph.rotation.y = Math.atan2(-.85, 1.7); rMurph.userData.armR.rotation.x = -1.3 * easeOut(prog(lt, .3, .4)); rMurph.userData.armR.rotation.z = -.4;
      cam.position.set(lerp(.05, .15, k), lerp(1.7, 1.6, k), lerp(2.1, 1.9, k)); cam.lookAt(.05, .85, -.6); return room; }],
    // cenital: el polvo dibuja líneas
    [5.6, 8, t => { const lt = t - 5.6; roomReset(t); roomLight(0); roomDust(t, .35, [0, 0, 0]); rMurph.visible = false;
      lines.forEach((l, i) => { l.visible = true; l.scale.x = Math.max(.001, easeOut(prog(lt, .1 + (i % 6) * .17, .55))); });
      cam.position.set(-.1, lerp(2.55, 2.25, lt / 2.4), lerp(.95, .8, lt / 2.4)); cam.lookAt(-.1, 0, .25); return room; }],
    // GIRO — él de rodillas frente a las líneas: son coordenadas
    [8, 10.2, t => { const lt = t - 8; roomReset(t); roomLight(0); rMurph.visible = false; rCoop.visible = true; lines.forEach(l => { l.visible = true; l.scale.x = 1; });
      rCoop.position.set(-.1, -.5, 1.35); rCoop.rotation.y = Math.PI; rCoop.userData.head.rotation.x = lerp(.55, .25, easeInOut(prog(lt, .6, .8))); rCoop.userData.armR.rotation.x = -.7;
      cam.position.set(lerp(.5, .3, lt / 2.2), lerp(.6, .65, lt / 2.2), lerp(-1.1, -.85, lt / 2.2)); cam.lookAt(-.1, .5, 1.1); return room; }],
    // de noche, la camioneta llega a la reja; se encienden los reflectores (sting)
    [10.2, 12.3, t => { const lt = t - 10.2, tz = lerp(-9, -23, easeOut(clamp(lt / 1.6))); const flood = t > FLOOD_OLD; nightLight(6, tz, flood); dustWall.position.set(0, -60, 0); gate.visible = true;
      coop.visible = murph.visible = false; truck1.position.set(6, 0, tz); truck1.rotation.y = Math.PI; truck1.userData.lights(true);
      floods.forEach(f => f.material.uniforms.uEmis.value.set(flood ? 0xffffff : 0x1a1a1a));
      cam.position.set(6.3, 2.6, tz + 6.5 - lt * .3); cam.lookAt(6, 2.4, tz - 8); return farm; }],
    // la NASA escondida: el profesor le explica
    [12.3, 14.6, t => { const lt = t - 12.3, k = easeInOut(lt / 2.3); baseLight(); still(bCoop); still(prof);
      prof.userData.armR.rotation.x = -.9 + .25 * Math.sin(lt * 4); prof.userData.head.rotation.y = .15 * Math.sin(lt * 2);
      bCoop.userData.face(lt > 1.2 ? "closed" : "neutral"); bCoop.userData.head.rotation.x = lt > 1.2 ? .2 : 0;
      cam.position.set(lerp(.9, .5, k), lerp(1.75, 1.65, k), lerp(4.6, 3.9, k)); cam.lookAt(0, 1.45, 1.3); return base; }],
    // la Tierra se muere: muralla de polvo sobre el maizal
    [14.6, 17, t => { const lt = t - 14.6, k = easeInOut(lt / 2.4); farmHook(3); motes(t, 1.4, [0, 0, -4]); dustWall.position.set(0, 14, lerp(-50, -34, k));
      cam.position.set(lerp(3.5, 3, k), lerp(6.5, 5.6, k), lerp(16, 13.5, k)); cam.lookAt(-1, 2.5, -20); return farm; }],
    // WOW — Saturno, a escala
    [17, 18.6, t => { const lt = t - 17, k = easeOut(lt / 1.6); spaceLight(); ship.visible = false;
      cam.position.set(lerp(-14, -32, k), lerp(4, 14, k), lerp(42, 110, k)); cam.lookAt(0, 0, 0); return space; }],
    // ...y al lado, el agujero
    [18.6, 20, t => { const lt = t - 18.6; spaceLight(); ship.visible = false; holeS.rotation.y = t * .35; halo.rotation.z = t * .15;
      cam.position.set(lerp(70, 62, lt / 1.4), lerp(12, 10, lt / 1.4), lerp(78, 68, lt / 1.4)); cam.lookAt(46, 8, 44); return space; }],
    // LLAMADO A SEGUIR — la nave anillo gira frente al agujero
    [20, 23, t => { const lt = t - 20; spaceLight(); ship.visible = true; ship.position.set(40, 7, 62); ship.rotation.set(-.2, .4, t * .5); holeS.rotation.y = t * .35;
      const a = lerp(-.5, .2, lt / 3); cam.position.set(40 + Math.sin(a) * 6, 8.2, 62 + Math.cos(a) * 6); cam.lookAt(42, 7.3, 55); return space; }],
    // necesitan un piloto: es él (grúa hacia el cohete)
    [23, 25.5, t => { const lt = t - 23, k = easeInOut(lt / 2.5); baseLight(); still(bCoop); still(prof); bCoop.userData.face("neutral"); bCoop.userData.head.rotation.x = -.35 * k;
      cam.position.set(lerp(.6, 1.6, k), lerp(1.4, 3.4, k), lerp(5.2, 8.8, k)); cam.lookAt(0, lerp(1.8, 6, k), -6); return base; }],
    // la hija, triste
    [25.5, 28, t => { const lt = t - 25.5; roomReset(t); roomLight(); rMurph.position.set(.35, 0, -.7); rMurph.rotation.y = 0; rMurph.userData.face(lt > .7 ? "closed" : "neutral");
      rMurph.userData.head.rotation.x = .3 * easeInOut(prog(lt, .5, 1));
      cam.position.set(lerp(.55, .45, lt / 2.5), lerp(1.2, 1.17, lt / 2.5), lerp(.35, .1, lt / 2.5)); cam.lookAt(.35, 1.12, -.7); return room; }],
    // el reloj: "voy a volver"
    [28, 31, t => { const lt = t - 28, k = easeInOut(lt / 3); roomReset(t); rCoop.visible = true; watch.visible = true;
      rMurph.position.set(0, 0, -1.3); rCoop.position.set(.62, -.5, -1.3); rCoop.rotation.y = -Math.PI / 2;
      const turn = easeInOut(prog(lt, 1.9, .7)); rMurph.rotation.y = lerp(Math.PI / 2, -Math.PI / 2 + .3, turn); rMurph.userData.face(lt > 1.4 ? "closed" : "neutral");
      const off = easeInOut(prog(lt, .1, .7)); rCoop.userData.armL.rotation.x = -1.2 * off; rCoop.userData.head.rotation.x = .1; rCoop.userData.face(lt > 2.2 ? "closed" : "neutral");
      watch.position.set(lerp(.52, .2, off), lerp(.55, .86, off), -1.12); watch.rotation.set(0, Math.PI / 2 * (1 - off) + .2, 0);
      cam.position.set(lerp(-.15, -.05, k), lerp(1.2, 1.15, k), lerp(1.15, .8, k)); cam.lookAt(.35, .95, -1.4); return room; }],
    // se va; ella no sale
    [31, 33.4, t => { const lt = t - 31, tz = lerp(2, -18, easeInOut(lt / 2.4) * .8 + lt / 2.4 * .2); farmLight("day"); gate.visible = false; dustWall.position.set(0, 18, -70);
      coop.visible = murph.visible = false; truck1.position.set(6, 0, tz); truck1.rotation.y = Math.PI; truck1.userData.lights(false); motes(t * 2, 1, [6, 0, tz - 18]);
      cam.position.set(6.4, lerp(2.3, 2.6, lt / 2.4), lerp(7, 6, lt / 2.4)); cam.lookAt(6, 1.2, tz - 4); return farm; }],
    // despegue
    [33.4, 35.6, t => { const lt = t - 33.4 + .5, y = Math.max(0, lt - .6) ** 2 * 2.6; launchLight(y); rk2.position.y = .6 + y; rk2.userData.flame.scale.setScalar(.8 + Math.sin(t * 40) * .15 + Math.min(1, lt) * .6); smoke(lt, y);
      cam.position.set(lerp(5, 3, lt / 2.7), 3, 34); cam.lookAt(0, lerp(9, 16, easeInOut(lt / 2.7)) + y * .6, 0); return launch; }],
    // cruzan el agujero (flash)
    [35.6, 37.6, t => { const lt = t - 35.6, k = (clamp(lt / 2)) ** 2; spaceLight(); ship.visible = true; holeS.rotation.y = t * .35;
      ship.position.set(46, 8, lerp(78, 47, k)); ship.rotation.set(0, 0, t * .4);
      cam.position.set(47.5, 9.2, ship.position.z + 7); cam.lookAt(46, 8, 40); return space; }],
    // planeta de agua: el módulo
    [37.6, 39.4, t => { const lt = t - 37.6; seaLight(); crew.forEach((p, i) => { p.position.set(-.9 + i * .9 + 1.6, -.3, -4.2 - (i === 1 ? .7 : 0)); p.rotation.y = Math.PI; walk(p, lt * 1.3 + i, 3); });
      cam.position.set(lerp(-4, -3.2, lt / 1.8), lerp(2.4, 2.1, lt / 1.8), lerp(4, 3.2, lt / 1.8)); cam.lookAt(1.2, 1, -6); return sea; }],
    // los tres astronautas, agua a los tobillos (1 hora = 7 años)
    [39.4, 41.2, t => { const lt = t - 39.4, k = easeInOut(lt / 1.8); seaLight(); crew.forEach((p, i) => { p.position.set(-.9 + i * .9, -.3, lerp(-2.6, -3.6, lt / 1.8) - (i === 1 ? .7 : 0)); p.rotation.y = Math.PI; walk(p, lt * 1.3 + i, 3); });
      cam.position.set(lerp(-1.2, -.9, k), lerp(1.3, 1.2, k), lerp(3.2, 2.5, k)); cam.lookAt(.6, 1.0, -8); return sea; }],
    // [OPINIÓN JOTA] — 1: la nave frente a Saturno
    [41.2, 43, t => { const lt = t - 41.2, k = easeInOut(lt / 1.8); spaceLight(); ship.visible = true; ship.position.set(30, 6, 60); ship.rotation.set(-.3, .5, t * .35);
      cam.position.set(lerp(32, 35, k), lerp(6.8, 9, k), lerp(65, 74, k)); cam.lookAt(lerp(30, 22, k), lerp(6, 4, k), lerp(60, 36, k)); return space; }],
    // [OPINIÓN JOTA] — 2: padre e hija frente al maizal
    [43, 44.6, t => { farmHook(t - 43, 1.6); return farm; }],
    // CIERRE — el reloj en el estante
    [44.6, 46.2, t => { const lt = t - 44.6; roomReset(t); rMurph.visible = false; watch.visible = true; watch.position.set(.62, .58, -1.84); watch.rotation.set(-1.2, 0, 0);
      cam.position.set(.7, lerp(.8, .72, lt / 1.6), lerp(-1.2, -1.42, lt / 1.6)); cam.lookAt(.62, .56, -1.86); return room; }],
    // placa final + empalme con el inicio (mismo estante del cuadro 1)
    [46.2, 47.1, t => { roomReset(t); rMurph.visible = false; bookFall(-1); fallBook.visible = true; fallBook.position.set(.46, 1.27, -2.03); fallBook.rotation.set(0, 0, 0); shelfShot(0, 1.6); return room; }],
  ];

  // ===== sincronía con la voz (audio/voz_editada.wav): [inicio, fin] de cada frase, medidos en el audio =====
  const V = [[0.076, 1.743], [2.0, 3.762], [4.019, 5.305], [5.562, 7.514], [7.771, 8.752], [9.152, 10.667], [10.924, 12.029], [12.286, 13.81], [14.067, 14.762], [15.162, 17.162], [17.419, 18.695], [19.095, 21.152], [21.41, 23.314], [23.714, 25.686], [25.943, 27.067], [27.324, 27.781], [28.181, 29.238], [29.495, 30.067], [30.467, 32.267], [32.524, 33.0], [33.257, 33.876], [34.276, 35.19], [35.448, 37.076], [37.333, 38.762], [39.162, 39.838], [40.095, 41.086], [41.343, 43.209], [43.467, 44.333], [44.59, 46.333], [48.857, 50.133]];
  const TXT = ["¿Quién está tirando estos *libros*?", "Su hija dice que es un *fantasma*.", "Su papá no le *cree*…", "hasta que el polvo cae al piso…", "en *líneas*.",
    "Pero no es un fantasma:", "son *coordenadas*.", "Y llevan a una base secreta…", "de la *NASA*.", "Ahí le cuentan que la Tierra se *muere*.", "Ya solo queda *maíz*.",
    "Pero junto a *Saturno* apareció un agujero:", "una puerta a otra *galaxia*.", "Esto es *Videoclub64*:", "joyitas del cine.", "*Sígueme*.", "Necesitan un piloto.", "Y es *él*.",
    "Pero tiene que dejar a sus hijos…", "quizás", "para *siempre*.", "Le deja un *reloj*…", "y le promete que va a *volver*.", "Ella no sale a *despedirlo*.", "Y *despega*.",
    "Cruzan el *agujero*.", "El primer planeta tiene un problema:", "cada hora ahí…", "son *siete años* en la Tierra.", "¿Tú te habrías *ido*?"];
  const mid = i => (V[i - 1][1] + V[i][0]) / 2;
  const OPA = V[28][1] + .25, CL = V[29][0] - .15, OPB = (OPA + CL) / 2, PL = V[29][1] + .2, DUR = PL + .8;
  // inicio de cada toma en el tiempo nuevo (mismo orden que SH); cada toma se estira/encoge para calzar con su frase
  const NEW = [0, mid(1), mid(2), mid(3), mid(5), mid(7), mid(9), mid(10), mid(11), mid(12), mid(13), mid(16), mid(18), mid(21), mid(23), mid(24), mid(25), mid(26), mid(27), OPA, OPB, CL, PL, DUR];
  const n2o = t => { let i = NEW.findIndex((s, k) => k < SH.length && t >= s && t < NEW[k + 1]); if (i < 0) i = SH.length - 1;
    const [a, b] = SH[i]; return [i, a + (t - NEW[i]) * (b - a) / (NEW[i + 1] - NEW[i])]; };
  FLOOD_OLD = n2o(V[8][0])[1];

  const PUNCH = [[V[4][0], NEW[4]], [V[6][0], NEW[5]], [V[8][0], NEW[6]], [V[12][1] - .55, NEW[10]], [V[22][1] - .5, NEW[14]], [V[28][0], NEW[19]]];
  const zoomAt = t => { const p = PUNCH.find(([a, b]) => t >= a && t < b); return p ? 1 + .12 * easeOut(prog(t, p[0], .18)) : 1; };
  const range = (a, b, st) => { const r = []; for (let x = a; x < b; x += st) r.push(x); return r; };

  return {
    dur: DUR,
    voice: "videos/2026-12-11-interestelar-teaser/audio/voz_editada.wav",
    watermark: "Videoclub64",
    subStyle: { y: 1130, size: 92, maxWords: 3 },
    titles: [
      { t0: -1, t1: NEW[2], lines: hookLines },
      { t0: V[6][0], t1: NEW[5], lines: ["SON", "COORDENADAS"], accent: true, size: 120 },
      { t0: NEW[6] + .1, t1: NEW[7], lines: [], sello: "INTERESTELAR (2014) · HBO MAX", selloT: NEW[6] + .1 },
      { t0: V[12][0], t1: NEW[10], lines: ["UNA PUERTA A", "OTRA GALAXIA"] },
      { t0: NEW[10], t1: NEW[11], lines: ["VIDEOCLUB64"], center: true, size: 130, sello: "JOYITAS DEL CINE · SÍGUEME", selloT: NEW[10] + .4 },
      { t0: V[22][0], t1: NEW[14], lines: ["VOY A VOLVER"], accent: true, size: 120 },
      { t0: V[27][0], t1: OPA, lines: ["1 HORA =", "7 AÑOS EN LA TIERRA"], accent: true, size: 104 },
      { t0: CL, t1: PL, lines: ["¿TE HABRÍAS", "IDO?"] },
      { t0: PL, t1: DUR + .2, lines: ["Videoclub64"], center: true, size: 120 },
    ],
    subs: V.map(([a, b], i) => [a - .05, Math.min(b + .15, i < V.length - 1 ? V[i + 1][0] - .02 : b + .3), TXT[i]]),
    sfx: [
      // cama musical bajita y continua (el mezclador la baja bajo la voz y la sube en las pausas)
      ...range(0, DUR - 2, 5).map(x => [x, "pad"]), ...range(0, DUR - 3, 6).map(x => [x, "drone"]),
      [0, "impact"], [.85, "pop"], [NEW[1], "heart"],
      ...NEW.slice(2, -2).map(c => [c - .1, "whoosh"]),
      [NEW[2], "hum"], [NEW[3], "wind"], [V[4][0] - 1.3, "riser"], ...[.5, .9, 1.3, 1.7].map(x => [NEW[3] + x, "tick"]),
      [NEW[4] + .05, "impact"], [NEW[4] + .05, "axe"],                       // STING del giro
      [NEW[5], "hum"], [V[8][0] - .8, "heart"], [V[8][0] - .4, "heart"], [V[8][0], "axe"], [V[8][0], "impact"],
      [NEW[6], "hum"], [NEW[7], "wind"], [NEW[8], "riser"], [NEW[9], "impact"], [V[12][1] - .55, "pop"], [NEW[10], "hum"], [NEW[10] + .4, "pop"], [NEW[11], "hum"],
      ...[.3, .8, 1.3].map(x => [NEW[13] + x, "tick"]), [V[22][1] - .5, "impact"], [NEW[14], "wind"], [NEW[15], "rocket"], [NEW[16], "riser"], [NEW[17], "impact"], [NEW[17], "sea"],
      [V[28][0], "impact"], [V[28][0] + .5, "heart"], [OPA, "hum"], [OPB, "wind"], ...[.1, .6, 1.1].map(x => [CL + x, "tick"]), [PL, "impact"],
    ],
    update(t) {
      const [i, o] = n2o(t);
      const scene = SH[i][2](o);
      const fl = (x, w, a) => Math.max(0, 1 - Math.abs(t - x) * w) * a;
      const flash = fl(V[8][0], 5, .5) + fl(NEW[17], 3, .9) + fl(NEW[4] + .05, 6, .25) + fl(NEW[9], 6, .2);
      return { scene, camera: cam, dark: 0, flash, zoom: zoomAt(t) };
    },
  };
}
