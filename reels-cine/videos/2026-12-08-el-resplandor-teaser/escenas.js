// Teaser "Te pagan por estar solo" — El resplandor · ~58 s · look N64
import { mat, setWorld, TX, tex, box, prism, cone, persona, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export const HOOKS = {
  H1: [["TE PAGAN POR", "ESTAR SOLO"], "Te pagan por cuidar un hotel gigante… completamente vacío… todo el invierno."],
  H2: [["NO ENTRES", "A LA 237"], "Le dieron una sola advertencia: no entres a la habitación 237."],
  H3: [["NO LA VEAS", "SOLO"], "Si nunca has visto esta película… no la veas solo. Te explico por qué."],
  H4: [["CIENTOS DE PÁGINAS.", "UNA FRASE."], "Un escritor pasa semanas escribiendo su libro… y todas las páginas dicen lo mismo."],
};

export function build(THREE, hook = "H1") {
  const [hookLines, hookVoice] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.05, 300);
  const label = (txt, w = 64, h = 32, bg = "#c9a440", fg = "#2a1a08", font = "bold 20px sans-serif") => tex(w, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 1); }, h);
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;

  // ================= EXTERIOR =================
  const ext = new THREE.Scene(); ext.background = TX.sky;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0xffffff, { map: TX.snow, repeat: 60 })); ground.rotation.x = -Math.PI / 2; ext.add(ground);
  const rockM = mat(0xffffff, { map: TX.rock, repeat: 3 }), capM = mat(0xffffff, { map: TX.snow, repeat: 2 }), pineM = mat(0xffffff, { map: TX.pine, repeat: 2 });
  for (const [x, z, r, h] of [[-60, -120, 40, 55], [-10, -140, 45, 70], [45, -125, 38, 58], [90, -100, 30, 42], [-95, -90, 28, 38]]) { cone(ext, r, h, 7, rockM, x, 0, z); cone(ext, r * .36, h * .36, 7, capM, x, h * .64, z); }
  for (let i = 0; i < 140; i++) { const x = R(i, 140) - 70, z = 60 - R(i + 99, 180); if (Math.abs(x - 6) > 5 && (Math.abs(x) > 18 || z > 10)) cone(ext, 1.2 + R(i, 1), 4 + R(i + 7, 4), 6, pineM, x, 0, z); }
  const hotel = new THREE.Group(); ext.add(hotel); hotel.position.set(0, 0, -8);
  const roofM = mat(0x3c3f46), snowRoof = mat(0xffffff, { map: TX.snow, repeat: 3 });
  box(hotel, 30, 6, 7, mat(0xffffff, { map: TX.wood, repeat: 4 }), 0, 3, 0); box(hotel, 30.2, 1, 7.2, mat(0xffffff, { map: TX.stone, repeat: 8 }), 0, .5, 0);
  prism(hotel, 31, 4.5, 8, roofM, 0, 6, 0); prism(hotel, 31.5, 1.3, 8.4, snowRoof, 0, 9.2, 0);
  box(hotel, 8, 11, 9, mat(0xffffff, { map: TX.stone, repeat: 4 }), 0, 5.5, 1.5); prism(hotel, 9, 8, 10, roofM, 0, 11, 1.5); prism(hotel, 9.4, 2.2, 10.4, snowRoof, 0, 16.6, 1.5);
  box(hotel, 1.4, 5, 1.4, mat(0xffffff, { map: TX.stone }), 2.5, 16, 1.5); box(hotel, 3, 3.2, .3, mat(0x2a1a10), 0, 1.6, 6.1);
  const wins = [];
  for (const side of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { const m = mat(0x1c2333); const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), m); w.position.set(side * (5.4 + c * 1.25), 2.2 + r * 2.2, 3.52); hotel.add(w); wins.push(m); }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const m = mat(0x1c2333); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), m); w.position.set(-2.4 + c * 2.4, 4 + r * 2.4, 6.02); hotel.add(w); wins.push(m); }
  const setLit = n => wins.forEach((m, i) => m.uniforms.uEmis.value.set(n < 0 ? (i === 37 ? 0xffcf70 : 0) : ((i * 7) % wins.length < n ? 0xffcf70 : 0x000000)));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 120), mat(0xffffff, { map: TX.road })); road.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 20; });
  road.rotation.x = -Math.PI / 2; road.position.set(6, .03, 50); ext.add(road);
  const car = new THREE.Group(); ext.add(car); const yel = mat(0xf0bf2a);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.9, .95, 3, 8, 1), yel); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, .62); body.position.y = .75; car.add(body);
  const roof = new THREE.Mesh(new THREE.SphereGeometry(.85, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), yel); roof.scale.set(1, .75, 1.1); roof.position.set(0, 1.1, -.1); car.add(roof);
  box(car, 1.3, .45, .05, mat(0x22303f), 0, 1.3, .8); box(car, 1.3, .45, .05, mat(0x22303f), 0, 1.3, -1.0);
  for (const [x, z] of [[-.85, .95], [.85, .95], [-.85, -.95], [.85, -.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .22, 8), mat(0x161616)); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); car.add(w); }
  box(car, .26, .16, .05, mat(0x000000, { emis: 0xff3020 }), -.55, .8, -1.52); box(car, .26, .16, .05, mat(0x000000, { emis: 0xff3020 }), .55, .8, -1.52);
  const snowExt = nieve(ext, 900, [50, 22, 50], 2.6);
  const night = (fogFar = 140) => setWorld({ amb: 0x6875a0, sunDir: [-.5, -.6, -1], sunCol: 0xb4c2e2, ptCol: 0x000000, fogNear: 15, fogFar, fogCol: 0x4b5f86 });
  const hotelShot = (t, lt, d) => { night(); snowExt(t, 1, [0, 0, 14]); setLit(-1); car.position.set(6, 0, -50); const k = easeInOut(lt / d);
    cam.position.set(lerp(-2, 0, k), lerp(3.5, 4, k), lerp(34, 29, k)); cam.lookAt(0, 7.5, -8); };

  // ================= GRAN SALÓN =================
  const hall = new THREE.Scene(); hall.background = new THREE.Color(0x14100c);
  const hfl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xffffff, { map: TX.stone, repeat: 12 })); hfl.rotation.x = -Math.PI / 2; hall.add(hfl);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), mat(0xffffff, { map: TX.carpet, repeat: 3 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .01, 1); hall.add(rug);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), mat(0xffffff, { map: TX.stone, repeat: 8 })); back.position.set(0, 6, -8); hall.add(back);
  const hwins = []; for (let i = -2; i <= 2; i++) { const m = mat(0x000000, { emis: 0xf3ead2 }); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6), m); w.position.set(i * 3.2, 5, -7.95); hall.add(w); hwins.push(m); }
  for (const x of [-7, 7]) box(hall, 1, 10, 1, mat(0xffffff, { map: TX.wood, repeat: 3 }), x, 5, -4);
  const table = new THREE.Group(); hall.add(table); table.position.set(0, 0, -2);
  box(table, 2.4, .1, 1.2, mat(0xffffff, { map: TX.wood }), 0, 1.05, 0);
  for (const [x, z] of [[-1.1, -.5], [1.1, -.5], [-1.1, .5], [1.1, .5]]) box(table, .08, 1.05, .08, mat(0x3a2414), x, .52, z);
  const tw = new THREE.Group(); table.add(tw); tw.position.set(0, 1.1, .1);
  box(tw, .6, .18, .45, mat(0x2a2a2a), 0, .09, 0); box(tw, .62, .1, .12, mat(0x1a1a1a), 0, .25, -.18);
  const paper = box(tw, .42, .45, .01, mat(0xffffff, { map: TX.paper }), 0, .45, -.2); paper.rotation.x = -.2;
  const pile = box(table, .45, .1, .6, mat(0xffffff, { map: TX.paper }), .8, 1.15, 0);
  const chair = box(hall, .7, .5, .7, mat(0x5a2a1a), 0, .25, -1.0);
  const writer = persona("escritor"); hall.add(writer);
  const wife = persona("esposa"); hall.add(wife);
  const son = persona("nino"); hall.add(son);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(.42, .55), mat(0xffffff, { map: TX.paper })); hall.add(sheet);
  const hallLight = (k = 0) => setWorld({ amb: 0x786654, sunDir: [.2, -.5, 1], sunCol: [0xf6e8c8, 0xf2b87a, 0x8090c0][Math.min(2, Math.floor(k * 3))], ptPos: [0, 2.6, .5], ptCol: 0xffd08a, ptFall: .06, fogNear: 9, fogFar: 32, fogCol: 0x14100c });
  const walk = (p, lt, s = 6) => { const sw = Math.sin(lt * s) * .35; p.userData.armL.rotation.x = sw; p.userData.armR.rotation.x = -sw; };
  const still = p => { p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); };

  // ================= COCINA =================
  const kit = new THREE.Scene(); kit.background = new THREE.Color(0x10141a);
  const kroom = new THREE.Mesh(new THREE.BoxGeometry(12, 4, 12), mat(0xffffff, { map: tex(16, g => { g.fillStyle = "#d9dde0"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#b4babe"; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); }), repeat: 10, side: THREE.BackSide }));
  kroom.position.y = 2; kit.add(kroom);
  const kf = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), mat(0xffffff, { map: tex(8, g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#2a2a2e" : "#c8c8c4"; g.fillRect(x, y, 1, 1); } }), repeat: 6 }));
  kf.rotation.x = -Math.PI / 2; kf.position.y = .01; kit.add(kf);
  const steel = mat(0xb8c0c8);
  for (let i = 0; i < 4; i++) { box(kit, 2, 1, .8, steel, -4 + i * 2.2, .5, -5.4); box(kit, .9, .9, .05, mat(0x8a929a), -4 + i * 2.2, .5, -4.98); }
  for (let i = 0; i < 6; i++) box(kit, .35, .5, .35, mat(0x9aa2aa), -4.4 + i * 1.6, 1.25, -5.4);
  box(kit, 4, .9, 1.2, steel, 0, .45, -2.2);
  for (let i = 0; i < 4; i++) box(kit, .6, .05, .6, mat(0x000000, { emis: 0xdde8f0 }), -3 + i * 2, 3.95, -1);
  const cook = persona("cocinero"); kit.add(cook); cook.position.set(.3, -.35, -.6); cook.rotation.y = -.82;
  const kid2 = persona("nino"); kit.add(kid2); kid2.position.set(-.45, 0, .1); kid2.rotation.y = 2.32;
  const kitLight = () => setWorld({ amb: 0x7c8692, sunDir: [-.2, -1, -.3], sunCol: 0xc8d4e0, ptPos: [0, 3.5, -.5], ptCol: 0x606870, ptFall: .05, fogNear: 6, fogFar: 22, fogCol: 0x10141a });

  // ================= PASILLO =================
  const cor = new THREE.Scene(); cor.background = new THREE.Color(0x0b0807);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 44), mat(0xffffff, { map: TX.carpet }));
  fl.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 22 : v * 2; }); fl.rotation.x = -Math.PI / 2; fl.position.z = -18; cor.add(fl);
  for (const side of [-1, 1]) {
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(44, 3.4), mat(0xffffff, { map: TX.wall, repeat: 11 })); wl.rotation.y = side * -Math.PI / 2; wl.position.set(side * 2, 1.7, -18); cor.add(wl);
    for (let z = -2; z > -38; z -= 5) { if (!(side > 0 && z === -7)) box(cor, .1, 2.3, 1.1, mat(0xffffff, { map: TX.wood }), side * 1.96, 1.15, z); box(cor, .08, .08, .2, mat(0xd8b040), side * 1.9, 1.1, z + .35);
      box(cor, .2, .3, .15, mat(0x000000, { emis: 0xffe0a0 }), side * 1.9, 2.55, z - 2.5); }
  }
  // puerta 237 con bisagra (para que se entreabra)
  const door237 = new THREE.Group(); cor.add(door237); door237.position.set(1.96, 0, -7.55);
  box(door237, .1, 2.3, 1.1, mat(0xffffff, { map: TX.wood }), 0, 1.15, .55); box(door237, .08, .08, .2, mat(0xd8b040), -.06, 1.1, .9);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), mat(0xffffff, { map: label("237"), emis: 0x222222 })); plate.rotation.y = -Math.PI / 2; plate.position.set(-.07, 1.75, .55); door237.add(plate);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.2, 2.2), mat(0x000000, { emis: 0xfff2c8 })); glow.rotation.y = -Math.PI / 2; glow.position.set(1.99, 1.15, -6.55); cor.add(glow);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 44), mat(0xd8cdb4)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, -18); cor.add(ceil);
  const g1 = persona("gemela"), g2 = persona("gemela"); g1.position.set(-.3, 0, -20); g2.position.set(.3, 0, -20); cor.add(g1, g2);
  g1.userData.armR.rotation.z = .35; g2.userData.armL.rotation.z = -.35;
  // triciclo + niño
  const trike = new THREE.Group(); cor.add(trike);
  const red = mat(0xc4231c), blk = mat(0x161616);
  const fw = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .12, 10), blk); fw.rotation.z = Math.PI / 2; fw.position.set(0, .32, -.55); trike.add(fw);
  for (const x of [-.32, .32]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .1, 8), blk); w.rotation.z = Math.PI / 2; w.position.set(x, .16, .25); trike.add(w); }
  box(trike, .7, .06, .12, red, 0, .2, .25); box(trike, .12, .08, .8, red, 0, .32, -.1); box(trike, .36, .08, .3, red, 0, .4, .1); box(trike, .5, .05, .05, red, 0, .7, -.5);
  const rider = persona("nino"); trike.add(rider); rider.position.set(0, .18, .05); rider.rotation.y = Math.PI;
  rider.userData.armL.rotation.x = -1.2; rider.userData.armR.rotation.x = -1.2;
  const corLight = (flick = false, z = -8) => setWorld({ amb: flick ? 0x16120e : 0x7a6a58, sunDir: [0, -1, -.2], sunCol: 0x40382c, ptPos: [0, 2.8, z], ptCol: flick ? 0x000000 : 0xfff0d0, ptFall: .01, fogNear: 4, fogFar: 30, fogCol: 0x0b0807 });

  // ================= TOMAS =================
  const SH = [
    [0, 3, t => { hotelShot(t, t, 3); return ext; }],
    [3, 8, t => { const lt = t - 3, k = lt / 5; night(lerp(140, 45, k)); snowExt(t, 1.6, [6, 0, 30]); setLit(-1);
      car.position.set(6, 0, lerp(52, 36, k)); car.rotation.y = Math.PI;
      cam.position.set(lerp(9, 8, k), lerp(4.2, 4.6, k), car.position.z + lerp(14, 12, k)); cam.lookAt(3, 5, -8); return ext; }],
    [8, 13, t => { const lt = t - 8; hallLight(0); writer.visible = wife.visible = son.visible = true; chair.visible = true; pile.scale.y = 1; sheet.visible = false;
      const w = easeInOut(prog(lt, 0, 3.6));
      writer.position.set(-2.2, 0, lerp(-6.5, -2.6, w)); wife.position.set(-3.2, 0, lerp(-7.1, -3.2, w)); son.position.set(-2.7, 0, lerp(-6.8, -2.9, w));
      for (const p of [writer, wife, son]) { p.rotation.y = 0; w < 1 ? walk(p, lt) : still(p); }
      writer.userData.head.rotation.y = lerp(0, 1.2, prog(lt, 3.6, .8));
      const k = easeInOut(lt / 5); cam.position.set(lerp(1.8, 1.4, k), lerp(2.0, 1.8, k), lerp(4.2, 3.0, k)); cam.lookAt(-1.4, 1.2, -3.2); return hall; }],
    [13, 19, t => { const lt = t - 13; kitLight(); cook.userData.face("neutral");
      cook.userData.head.rotation.x = .15; cook.userData.armR.rotation.x = -.4 + Math.sin(lt * 1.5) * .1;
      const k = easeInOut(lt / 6); cam.position.set(lerp(2.6, 1.8, k), lerp(1.5, 1.3, k), lerp(2.9, 2.0, k)); cam.lookAt(-.07, .85, -.25); return kit; }],
    [19, 21, t => { kitLight(); const lt = t - 19; cam.position.set(-.55, 1.55, lerp(.55, .45, lt / 2)); cam.lookAt(.3, 1.5, -.6); cook.userData.head.rotation.x = 0; return kit; }],
    [21, 26, t => { const lt = t - 21; corLight(lt > 3 && Math.floor(t * 14) % 3 === 0, -5); trike.visible = false; door237.rotation.y = 0; glow.visible = false;
      const k = easeInOut(lt / 5); cam.position.set(lerp(-.6, .2, k), 1.6, lerp(-2.5, -4.6, k)); cam.lookAt(1.9, 1.5, -7); return cor; }],
    [26, 31, t => { const lt = t - 26; corLight(false, lerp(-1, -9, lt / 5)); trike.visible = true; g1.visible = g2.visible = false; door237.rotation.y = 0; glow.visible = false;
      const z = lerp(0, -9, lt / 5); trike.position.set(0, 0, z); trike.rotation.y = 0; fw.rotation.x = -lt * 8;
      rider.userData.head.rotation.y = Math.sin(lt * 1.3) * .2; // bamboleo
      cam.position.set(.25, .95, z + 3.2); cam.lookAt(0, .6, z - 6); return cor; }],
    [31, 36, t => { const lt = t - 31; corLight(false, -12); trike.visible = true; g1.visible = g2.visible = true; const stop = easeOut(prog(lt, 0, 1.2));
      const z = lerp(-9, -10.4, stop); trike.position.set(0, 0, z); fw.rotation.x = -(5 * 8) - stop * 4;
      const k = easeInOut(prog(lt, 1, 4)); cam.position.set(lerp(.5, .7, k), lerp(1.0, 1.25, k), lerp(z + 2.4, z + 1.6, k)); cam.lookAt(0, lerp(.8, 1.0, k), -20); return cor; }],
    [36, 41, t => { const lt = t - 36; hallLight(lt / 5); writer.visible = true; wife.visible = false; son.visible = false; chair.visible = true; sheet.visible = false;
      writer.position.set(0, -.3, -1.1); writer.rotation.y = Math.PI; writer.userData.head.rotation.y = 0;
      const tap = Math.floor(t * 9) % 2; writer.userData.armL.rotation.set(-1.15 - (tap ? .1 : 0), 0, 0); writer.userData.armR.rotation.set(-1.15 - (tap ? 0 : .1), 0, 0);
      pile.scale.y = 1 + lt * 1.2; pile.position.y = 1.15 + .05 * lt * 1.2;
      const a = lerp(-.5, .3, easeInOut(lt / 5)); cam.position.set(Math.sin(a) * 2.4, 2.4, -1.1 + Math.cos(a) * 2.4); cam.lookAt(0, 1.2, -2); return hall; }],
    [41, 46, t => { const lt = t - 41; hallLight(.6); writer.visible = false; son.visible = false; wife.visible = true; chair.visible = true; pile.scale.y = 7; pile.position.y = 1.45;
      const w = easeInOut(prog(lt, 0, 3.2)); wife.position.set(lerp(-3.5, -.9, w), 0, lerp(1.5, -1.3, w)); wife.rotation.y = lerp(2.4, 2.0, w);
      w < 1 ? walk(wife, lt, 4) : still(wife);
      const pick = prog(lt, 3.4, 1); wife.userData.armR.rotation.x = -1.2 * easeOut(pick);
      sheet.visible = pick > .3; sheet.position.set(-.6, 1.35 + pick * .1, -1.65); sheet.rotation.set(-.3, .5, 0);
      const k = easeInOut(lt / 5); cam.position.set(lerp(2.6, 2.0, k), lerp(1.9, 1.7, k), lerp(2.8, 1.8, k)); cam.lookAt(-1.0, 1.1, -1.0); return hall; }],
    [46, 49, t => { const lt = t - 46; hallLight(.95); writer.visible = son.visible = false; wife.visible = true; sheet.visible = true;
      sheet.position.set(0, 1.4, 0); sheet.rotation.set(0, 0, .05); wife.position.set(0, 0, -.9); wife.rotation.y = 0;
      const k = easeInOut(lt / 3); cam.position.set(0, 1.42, lerp(.95, .62, k)); cam.lookAt(0, 1.4, 0); return hall; }],
    [49, 51, t => hall],
    [51, 56, t => { const lt = t - 51; night(); snowExt(t, .6, [0, 0, 14]); setLit(Math.min(25, Math.floor(lt * 6))); car.position.set(6, 0, -50);
      const k = easeInOut(lt / 5); cam.position.set(0, lerp(4.5, 6, k), lerp(22, 40, k)); cam.lookAt(0, lerp(7, 8, k), -8); return ext; }],
    [56, 57.4, t => { const lt = t - 56; corLight(false, -5); trike.visible = false; door237.rotation.y = lerp(0, -.25, easeOut(lt / 1.2)); glow.visible = true;
      cam.position.set(-.5, 1.5, -4.2); cam.lookAt(1.9, 1.3, -6.8); return cor; }],
    [57.4, 58.1, t => { hotelShot(t, 0, 3); return ext; }],
  ];

  return {
    dur: 58,
    titles: [
      { t0: -1, t1: 3, lines: hookLines },
      { t0: 4.6, t1: 8, lines: ["NADIE VA", "A SUBIR"] },
      { t0: 19.3, t1: 23, lines: ["NO ENTRES", "A LA 237"], accent: true, size: 130 },
      { t0: 23.4, t1: 26, lines: ["¿POR QUÉ?"] },
      { t0: 26.3, t1: 31, lines: ["SEMANAS", "DESPUÉS"] },
      { t0: 46.5, t1: 49, lines: ["LA MISMA", "FRASE"], accent: true, size: 130 },
      { t0: 49.2, t1: 51, lines: ["Y ESO…", "NO ES NI LA MITAD."], center: true, stagger: .6, size: 110 },
      { t0: 51.6, t1: 56, lines: ["EL RESPLANDOR"], accent: true, size: 140, sello: "(1980) · VELA EN HBO MAX", selloT: 53 },
      { t0: 56, t1: 58.1, lines: ["¿QUÉ HAY", "EN LA 237?"] },
    ],
    subs: [
      [0, 3, hookVoice],
      [3.1, 8, "Arriba en la montaña. La nieve cierra el único camino. Nadie va a subir hasta la primavera."],
      [8.2, 13, "Un escritor acepta el trabajo. Sube con su esposa y su hijo. Él solo quiere silencio para escribir."],
      [13.2, 19, "Antes de irse, el cocinero del hotel se queda a solas con el niño… y le dice una sola cosa:"],
      [19.2, 23, "No entres a la habitación 237."],
      [23.2, 26, "¿Por qué? Nadie le responde."],
      [26.2, 31, "Pasan las semanas. El niño recorre los pasillos vacíos en su triciclo…"],
      [31.2, 36, "hasta que, al fondo de un pasillo… hay dos niñas. Y lo invitan a jugar."],
      [36.2, 41, "Mientras tanto, el padre escribe. Todos los días. Horas y horas."],
      [41.2, 46, "Hasta que un día, su esposa se acerca a leer lo que lleva escrito…"],
      [46.2, 49, "Cientos de páginas. Todas… con la misma frase."],
      [49.2, 51, "Y eso… no es ni la mitad."],
      [51.4, 56, "La película es El resplandor, de Stanley Kubrick. Está en HBO Max."],
      [56.1, 58, "Y cuando la veas… me cuentas qué hay en la 237."],
    ],
    sfx: [[0, "wind"], [0, "drone"], [3, "whoosh"], [3, "wind"], [4.6, "pop"], [6, "drone"], [8, "whoosh"], [8.4, "tick"], [8.9, "tick"], [9.4, "tick"], [9.9, "tick"], [10.4, "tick"], [10.9, "tick"],
      [13, "whoosh"], [13, "drone"], [17.5, "heart"], [18.4, "heart"], [19, "whoosh"], [19.3, "impact"], [21, "whoosh"], [23.4, "pop"], [24, "heart"], [25, "heart"],
      [26, "whoosh"], [26.3, "pop"], ...Array.from({ length: 16 }, (_, i) => [26.2 + i * .3, i % 2 ? "type" : "tick"]),
      [31, "drone"], [32.2, "heart"], [33, "heart"], [33.7, "heart"], [34.3, "heart"], [34.8, "heart"], [35.2, "heart"], [34, "riser"],
      [36, "whoosh"], ...Array.from({ length: 40 }, (_, i) => [36.1 + i * .11, "type"]), [41, "whoosh"], [41, "drone"], [44.4, "tick"],
      [46, "whoosh"], [46.5, "impact"], [49, "axe"], [51, "whoosh"], [51, "wind"], [51.6, "impact"], [53, "pop"], [56, "whoosh"], [56.3, "heart"], [57, "heart"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = (t >= 49 && t < 51) ? 1 : 0;
      dark = Math.max(dark, t >= 51 && t < 51.3 ? 1 - (t - 51) / .3 : 0);
      const flash = Math.max(0, 1 - Math.abs(t - 51.6) * 6) * .35 + Math.max(0, 1 - Math.abs(t - 46.5) * 6) * .25 + Math.max(0, 1 - Math.abs(t - 19.3) * 6) * .2;
      return { scene, camera: cam, dark, flash };
    },
  };
}
