// Prueba v2 — look N64 + ritmo pausado (≈25 s). Inicio de historia con cliffhanger.
import { mat, setWorld, TX, box, prism, cone, persona, nieve, prog, easeInOut, easeOut, lerp, clamp } from "/estilo3d/n64.js";

export function build(THREE) {
  const cam = new THREE.PerspectiveCamera(50, 320 / 568, 0.1, 300);

  // ================= EXTERIOR =================
  const ext = new THREE.Scene(); ext.background = TX.sky;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0xffffff, { map: TX.snow, repeat: 60 }));
  ground.rotation.x = -Math.PI / 2; ext.add(ground);
  const rockM = mat(0xffffff, { map: TX.rock, repeat: 3 }), capM = mat(0xffffff, { map: TX.snow, repeat: 2 }), pineM = mat(0xffffff, { map: TX.pine, repeat: 2 });
  for (const [x, z, r, h] of [[-60, -120, 40, 55], [-10, -140, 45, 70], [45, -125, 38, 58], [90, -100, 30, 42], [-95, -90, 28, 38]]) {
    cone(ext, r, h, 7, rockM, x, 0, z); cone(ext, r * .36, h * .36, 7, capM, x, h * .64, z);
  }
  const R = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
  for (let i = 0; i < 120; i++) { const x = R(i, 140) - 70, z = 30 - R(i + 99, 150); if (Math.abs(x - 6) > 6 && Math.abs(x) > 16 || z > 8) cone(ext, 1.2 + R(i, 1), 4 + R(i + 7, 4), 6, pineM, x, 0, z); }
  // hotel
  const hotel = new THREE.Group(); ext.add(hotel); hotel.position.set(0, 0, -8);
  const facadeM = mat(0xffffff, { map: TX.facade, repeat: 1 });
  box(hotel, 30, 6, 7, mat(0xffffff, { map: TX.wood, repeat: 4 }), 0, 3, 0);
  box(hotel, 30.2, 1, 7.2, mat(0xffffff, { map: TX.stone, repeat: 8 }), 0, .5, 0);
  const roofM = mat(0x3c3f46), snowRoof = mat(0xffffff, { map: TX.snow, repeat: 3 });
  prism(hotel, 31, 4.5, 8, roofM, 0, 6, 0); prism(hotel, 31.5, 1.3, 8.4, snowRoof, 0, 9.2, 0);
  box(hotel, 8, 11, 9, mat(0xffffff, { map: TX.stone, repeat: 4 }), 0, 5.5, 1.5);
  prism(hotel, 9, 8, 10, roofM, 0, 11, 1.5); prism(hotel, 9.4, 2.2, 10.4, snowRoof, 0, 16.6, 1.5);
  box(hotel, 1.4, 5, 1.4, mat(0xffffff, { map: TX.stone }), 2.5, 16, 1.5);
  box(hotel, 3, 3.2, .3, mat(0x2a1a10), 0, 1.6, 6.1); // puerta
  const wins = [];
  for (const side of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) {
    const m = mat(0x1c2333, { emis: 0x000000 });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), m);
    w.position.set(side * (5.4 + c * 1.25), 2.2 + r * 2.2, 3.52); hotel.add(w); wins.push(m);
  }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const m = mat(0x1c2333, { emis: 0x000000 }); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), m);
    w.position.set(-2.4 + c * 2.4, 4 + r * 2.4, 6.02); hotel.add(w); wins.push(m);
  }
  const litOrder = wins.map((_, i) => i).sort((a, b) => R(a + 3, 1) - R(b + 3, 1));
  const setLit = n => wins.forEach((m, i) => m.uniforms.uEmis.value.set(litOrder.indexOf(i) < n ? 0xffcf70 : 0x000000));
  // camino + auto amarillo
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 120), mat(0xffffff, { map: TX.road, repeat: 1 }));
  road.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 20; }); road.rotation.x = -Math.PI / 2; road.position.set(6, .03, 50); ext.add(road);
  const car = new THREE.Group(); ext.add(car);
  const yel = mat(0xf0bf2a);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.9, .95, 3, 8, 1), yel); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, .62); body.position.y = .75; car.add(body);
  const roof = new THREE.Mesh(new THREE.SphereGeometry(.85, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), yel); roof.scale.set(1, .75, 1.1); roof.position.set(0, 1.1, -.1); car.add(roof);
  box(car, 1.3, .45, .05, mat(0x22303f), 0, 1.3, .8);
  box(car, 1.3, .45, .05, mat(0x22303f), 0, 1.3, -1.0);
  for (const [x, z] of [[-.85, .95], [.85, .95], [-.85, -.95], [.85, -.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .22, 8), mat(0x161616)); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); car.add(w); }
  box(car, .26, .2, .05, mat(0x000000, { emis: 0xfff0b0 }), -.55, .75, 1.52); box(car, .26, .2, .05, mat(0x000000, { emis: 0xfff0b0 }), .55, .75, 1.52);
  box(car, .26, .16, .05, mat(0x000000, { emis: 0xff3020 }), -.55, .8, -1.52); box(car, .26, .16, .05, mat(0x000000, { emis: 0xff3020 }), .55, .8, -1.52);
  const snowExt = nieve(ext, 900, [50, 22, 50], 2.6);

  // ================= OFICINA =================
  const off = new THREE.Scene(); off.background = new THREE.Color(0x1b1510);
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 10), mat(0xffffff, { map: TX.wall, repeat: 4, side: THREE.BackSide })); room.position.y = 2.5; off.add(room);
  const of = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xffffff, { map: TX.carpet, repeat: 6 })); of.rotation.x = -Math.PI / 2; of.position.y = .01; off.add(of);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), mat(0x000000, { map: TX.sky, emis: 0xffffff })); view.position.set(0, 2.6, -4.97); off.add(view);
  box(off, 4.3, .16, .2, mat(0x2a1a10), 0, 3.75, -4.9); box(off, 4.3, .16, .2, mat(0x2a1a10), 0, 1.45, -4.9); box(off, .14, 2.4, .12, mat(0x2a1a10), 0, 2.6, -4.9);
  box(off, 3.4, .12, 1.5, mat(0xffffff, { map: TX.wood }), 0, 1.1, -1.5); box(off, 3.2, 1.0, .1, mat(0xffffff, { map: TX.wood }), 0, .55, -2.15);
  box(off, .55, .04, .75, mat(0xffffff, { map: TX.paper }), .55, 1.18, -1.35);
  const lamp = box(off, .3, .4, .3, mat(0x000000, { emis: 0xffe2a8 }), -1.3, 1.4, -1.8);
  const flag = box(off, .02, .9, .5, mat(0xb02020), 1.9, 2.3, -4.6);
  const ger = persona("gerente"); ger.position.set(0, 0, -2.7); off.add(ger);
  const esc1 = persona("escritor"); esc1.position.set(.45, -.35, .3); esc1.rotation.y = Math.PI; off.add(esc1);
  box(off, .9, .5, .9, mat(0x5a2a1a), .45, .25, .45);

  // ================= PASILLO =================
  const cor = new THREE.Scene(); cor.background = new THREE.Color(0x0b0807);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 44), mat(0xffffff, { map: TX.carpet }));
  fl.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 22 : v * 2; }); fl.rotation.x = -Math.PI / 2; fl.position.z = -18; cor.add(fl);
  for (const side of [-1, 1]) {
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(44, 3.4), mat(0xffffff, { map: TX.wall, repeat: 11 })); wl.rotation.y = side * -Math.PI / 2; wl.position.set(side * 2, 1.7, -18); cor.add(wl);
    for (let z = -2; z > -38; z -= 5) { box(cor, .1, 2.3, 1.1, mat(0xffffff, { map: TX.wood }), side * 1.96, 1.15, z); box(cor, .08, .08, .2, mat(0xd8b040), side * 1.9, 1.1, z + .35);
      box(cor, .2, .3, .15, mat(0x000000, { emis: 0xffe0a0 }), side * 1.9, 2.55, z - 2.5); }
  }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 44), mat(0xd8cdb4)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, -18); cor.add(ceil);
  const g1 = persona("gemela"), g2 = persona("gemela"); g1.position.set(-.3, 0, -17); g2.position.set(.3, 0, -17); cor.add(g1, g2);
  g1.userData.armR.rotation.z = .35; g2.userData.armL.rotation.z = -.35;

  // ================= GUION DE TOMAS =================
  const night = (k = 1) => setWorld({ amb: 0x6875a0, sunDir: [-.5, -.6, -1], sunCol: 0xb4c2e2, ptCol: 0x000000, fogNear: 20, fogFar: 140, fogCol: 0x4b5f86 });
  const SH = [
    // A · el auto sube a la montaña (cámara detrás, muy lenta)
    [0, 5, t => { night(); snowExt(t, 1, [6, 0, 30]); setLit(9);
      const k = t / 5; car.position.set(6, 0, lerp(52, 38, k)); car.rotation.y = Math.PI;
      cam.position.set(lerp(8.5, 7.5, k), lerp(4.2, 4.6, k), car.position.z + lerp(14, 12, k)); cam.lookAt(3, 5.5, -8); return ext; }],
    // B · la entrevista: push-in sobre el hombro del escritor
    [5, 10, t => { const lt = t - 5;
      setWorld({ amb: 0x6a5a4a, sunDir: [.2, -.4, .9], sunCol: 0xd8e2f4, ptPos: [-.8, 2.4, -1.2], ptCol: 0xffd09a, ptFall: .08, fogNear: 7, fogFar: 22, fogCol: 0x1b1510 });
      const k = easeInOut(lt / 5);
      cam.position.set(lerp(1.2, .75, k), lerp(2.05, 1.95, k), lerp(1.2, -.2, k)); cam.lookAt(0, 1.9, -2.7);
      ger.userData.head.rotation.y = Math.sin(lt * 1.7) * .1; ger.userData.head.rotation.x = Math.sin(lt * 3.1) * .04;
      ger.userData.armR.rotation.x = -.9 + Math.sin(lt * 2.2) * .25; ger.userData.armR.rotation.z = .25;
      return off; }],
    // C · el pasillo: dolly lento hacia las gemelas
    [10, 14.5, t => { const lt = t - 10;
      const flick = lt > 3.4 && Math.floor(lt * 16) % 3 === 0;
      setWorld({ amb: flick ? 0x0a0806 : 0x4c4238, sunCol: 0x000000, ptPos: [0, 2.6, -14.5], ptCol: flick ? 0x000000 : 0xfff0d0, ptFall: .015, fogNear: 3, fogFar: 24, fogCol: 0x0b0807 });
      cam.position.set(0, lerp(1.5, 1.2, easeInOut(lt / 4.5)), lerp(-1, -10.5, easeInOut(lt / 4.5))); cam.lookAt(0, 1.15, -17);
      return cor; }],
    // D · negro (el golpe)
    [14.5, 17, t => { return cor; }],
    // E · plano inverso: el escritor escucha… y sonríe
    [17, 21.5, t => { const lt = t - 17;
      setWorld({ amb: 0x50443a, sunDir: [.2, -.4, .9], sunCol: 0xc8d4ea, ptPos: [-1.3, 2.2, -1.4], ptCol: 0xffc98a, ptFall: .12, fogNear: 7, fogFar: 22, fogCol: 0x1b1510 });
      const k = easeInOut(lt / 4.5);
      cam.position.set(lerp(-.3, .25, k), lerp(1.55, 1.45, k), lerp(-1.9, -.95, k)); cam.lookAt(.45, 1.45, .3);
      esc1.userData.face(lt > 3.3 ? "grin" : lt > 2.4 ? "smile" : "neutral");
      esc1.userData.head.rotation.z = lt > 3.3 ? .08 : 0;
      return off; }],
    // F · el hotel de noche: se encienden las ventanas, la cámara se aleja
    [21.5, 25.2, t => { const lt = t - 21.5; night(); snowExt(t, .6, [0, 0, 14]);
      setLit(Math.floor(lt * 7)); car.position.set(6, 0, 8); car.rotation.y = Math.PI;
      const k = easeInOut(lt / 3.7);
      cam.position.set(0, lerp(4.5, 5.5, k), lerp(16, 30, k)); cam.lookAt(0, lerp(7, 8.5, k), -8); return ext; }],
  ];

  return {
    dur: 25.2,
    titles: [
      { t0: -1, t1: 5, lines: ["¿ACEPTARÍAS", "ESTE TRABAJO?"], sello: "EL ANTERIOR MATÓ A SU FAMILIA", selloT: 2.6 },
      { t0: 7.4, t1: 10, lines: ["INVIERNO", "DE 1970"] },
      { t0: 11.6, t1: 14.5, lines: ["SU ESPOSA", "Y SUS DOS HIJAS"] },
      { t0: 14.8, t1: 17, lines: ["Y UN DÍA…", "TOMÓ UN HACHA."], center: true, stagger: .9, size: 120 },
      { t0: 17.6, t1: 21.5, lines: ["¿Y ÉL", "QUÉ HACE?"] },
      { t0: 21.7, t1: 25.2, lines: ["ACEPTA."], accent: true, size: 150, sello: "LA RAZÓN ESTÁ EN LA ÚLTIMA ESCENA", selloT: 23.2 },
    ],
    subs: [
      [0, 2.4, "Te ofrecen el trabajo perfecto."],
      [2.5, 5, "Pero el último que lo tuvo… mató a su familia."],
      [5.2, 7.6, "En la entrevista, el gerente le cuenta"],
      [7.6, 10, "lo que pasó con el cuidador anterior."],
      [10.2, 14.3, "Pasó el invierno aquí, encerrado con su esposa y sus dos hijas."],
      [17.2, 19.2, "Cualquiera saldría corriendo."],
      [19.4, 21.4, "Pero él…"],
      [21.7, 25, "acepta. Sonriendo. Y la razón está al final de la película."],
    ],
    sfx: [[0, "wind"], [0, "drone"], [2.6, "pop"], [5, "whoosh"], [5.5, "drone"], [6, "wind"], [7.4, "pop"],
      [8.3, "heart"], [9.3, "heart"], [10, "whoosh"], [10.6, "heart"], [11.4, "heart"], [11.6, "pop"], [12.1, "heart"], [12.6, "heart"], [12.5, "riser"],
      [13.0, "heart"], [13.4, "heart"], [13.8, "heart"], [14.5, "axe"], [15.7, "impact"], [17, "whoosh"], [17, "drone"], [17.6, "pop"],
      [20.3, "impact"], [21.5, "whoosh"], [21.5, "wind"], [21.7, "impact"], [23.2, "pop"]],
    update(t) {
      const s = SH.find(([a, b]) => t >= a && t < b) || SH[SH.length - 1];
      const scene = s[2](t);
      let dark = 0;
      if (t >= 14.5 && t < 17) dark = 1;
      dark = Math.max(dark, clamp(1 - (t - 17) * 4) * (t >= 17 ? 1 : 0));  // sale del negro suave
      const flash = Math.max(0, 1 - Math.abs(t - 14.5) * 8) * .0 + Math.max(0, 1 - Math.abs(t - 21.7) * 7) * .35;
      return { scene, camera: cam, dark, flash };
    },
  };
}
