// Prueba de estilo 3D PS1 — El resplandor (15 s). Escenas de referencia, no copias.
import { mat, setWorld, TX, box, prism, cone, persona, nieve, sepia, prog, easeInOut, lerp, clamp } from "/estilo3d/ps1.js";

const HOOKS = {
  H1: [["¿ACEPTAS", "ESTE TRABAJO?"], "EL ANTERIOR MATÓ A SU FAMILIA", "Te ofrecen el trabajo perfecto. Pero el último que lo tuvo mató a su familia."],
};

export function build(THREE, hook = "H1") {
  const [hl, hs, hv] = HOOKS[hook] || HOOKS.H1;
  const cam = new THREE.PerspectiveCamera(55, 270 / 480, 0.1, 200);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- 1. exterior: el hotel en la montaña ----------
  const ext = new THREE.Scene();
  const extBg = new THREE.Color(0x3a4a6a); ext.background = extBg;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat(0xffffff, { map: TX.snow, repeat: 30 }));
  ground.rotation.x = -Math.PI / 2; ext.add(ground);
  const rock = mat(0x4b5568), cap = mat(0xe8eef5), pine = mat(0x1f3a2c), roofM = mat(0x3b3e44), wood = mat(0xffffff, { map: TX.wood, repeat: 3 });
  for (const [x, z, r, h] of [[-40, -70, 25, 34], [-5, -85, 30, 44], [35, -75, 26, 36], [65, -60, 20, 26]]) {
    cone(ext, r, h, 5, rock, x, 0, z); cone(ext, r * .35, h * .35, 5, cap, x, h * .65, z);
  }
  for (let i = 0; i < 40; i++) { const x = (i * 37 % 90) - 45, z = -18 - (i * 13 % 30); if (Math.abs(x) > 14) cone(ext, 1.3, 4 + (i % 3), 5, pine, x, 0, z); }
  const hotel = new THREE.Group(); ext.add(hotel);
  box(hotel, 26, 5, 6, mat(0xffffff, { map: TX.windows, repeat: 2 }), 0, 2.5, 0);
  box(hotel, 26, .9, 6, mat(0xffffff, { map: TX.stone, repeat: 6 }), 0, .45, .02);
  prism(hotel, 27, 4.5, 7, roofM, 0, 5, 0).rotation.y = 0;
  prism(hotel, 27.4, 4.6, 7.4, cap, 0, 5.15, 0).scale.set(1, .25, 1);
  // cuerpo central con techo muy empinado (referencia de lodge de montaña)
  box(hotel, 7, 9, 8, mat(0xffffff, { map: TX.stone, repeat: 4 }), 0, 4.5, 1);
  prism(hotel, 8, 7, 9, roofM, 0, 9, 1);
  box(hotel, 1.2, 4, 1.2, mat(0xffffff, { map: TX.stone }), 2, 13, 1);
  const lit = new THREE.Mesh(new THREE.PlaneGeometry(26, 5), mat(0x000000, { map: TX.windowsLit, repeat: 2, emis: 0xffffff }));
  lit.position.set(0, 2.5, 3.02); hotel.add(lit);
  hotel.position.set(0, 0, -6);
  // camino + auto amarillo (referencia)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4, 60), mat(0x8b8f99)); road.rotation.x = -Math.PI / 2; road.position.set(6, .02, 24); ext.add(road);
  const car = new THREE.Group(); ext.add(car);
  const yel = mat(0xf2c12e);
  box(car, 1.6, .7, 2.8, yel, 0, .55, 0); const cab = box(car, 1.3, .6, 1.4, yel, 0, 1.15, -.1);
  box(car, 1.32, .4, .05, mat(0x22303f, { emis: 0x111a22 }), 0, 1.15, .62);
  for (const [x, z] of [[-.8, .9], [.8, .9], [-.8, -.9], [.8, -.9]]) box(car, .2, .5, .5, mat(0x111111), x, .25, z);
  box(car, .3, .15, .05, mat(0x000000, { emis: 0xfff2b0 }), -.5, .6, 1.41); box(car, .3, .15, .05, mat(0x000000, { emis: 0xfff2b0 }), .5, .6, 1.41);
  const snowExt = nieve(ext, 700, [60, 25, 60]);

  // ---------- 2. oficina: la entrevista ----------
  const off = new THREE.Scene(); off.background = new THREE.Color(0x1b1510);
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 10), mat(0xffffff, { map: TX.wall, repeat: 4, side: THREE.BackSide }));
  room.position.y = 2.5; off.add(room);
  const offFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xffffff, { map: TX.wood, repeat: 5 })); offFloor.rotation.x = -Math.PI / 2; offFloor.position.y = .01; off.add(offFloor);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), mat(0x000000, { emis: 0x9fb4cf })); view.position.set(0, 2.6, -4.98); off.add(view);
  box(off, 4.2, .15, 2.4, mat(0x111111), 0, 3.72, -4.95); box(off, .12, 2.4, .1, mat(0x111111), 0, 2.6, -4.94);
  box(off, 3.2, .12, 1.4, mat(0xffffff, { map: TX.wood }), 0, 1.1, -1.5);
  box(off, 3.0, 1.0, .1, mat(0xffffff, { map: TX.wood }), 0, .55, -2.1);
  box(off, .5, .05, .7, mat(0xf1ede2), .5, 1.2, -1.4);
  const ger = persona("gerente"); ger.position.set(0, 0, -2.6); off.add(ger);
  const esc1 = persona("escritor"); esc1.position.set(.3, -.35, .2); esc1.rotation.y = Math.PI; off.add(esc1);
  box(off, .8, .5, .8, mat(0x5a2a1a), .3, .25, .35);

  // ---------- 3. pasillo: las gemelas ----------
  const cor = new THREE.Scene(); cor.background = new THREE.Color(0x090706);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 40), mat(0xffffff, { map: TX.carpet, repeat: 1 }));
  fl.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * 20 : v * 2; }); fl.rotation.x = -Math.PI / 2; fl.position.z = -15; cor.add(fl);
  for (const side of [-1, 1]) {
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.4), mat(0xffffff, { map: TX.wall, repeat: 10 }));
    wl.rotation.y = side * -Math.PI / 2; wl.position.set(side * 2, 1.7, -15); cor.add(wl);
    for (let z = -2; z > -34; z -= 6) {
      box(cor, .1, 2.3, 1.1, mat(0xffffff, { map: TX.wood }), side * 1.96, 1.15, z);
      box(cor, .12, .1, .2, mat(0xc9a440), side * 1.9, 1.1, z + .35);
      box(cor, .3, .3, .15, mat(0x000000, { emis: 0xffe0a0 }), side * 1.9, 2.6, z - 3);
    }
  }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 40), mat(0xd8cdb4)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, -15); cor.add(ceil);
  const g1 = persona("gemela"), g2 = persona("gemela");
  g1.position.set(-.33, 0, -16); g2.position.set(.33, 0, -16); cor.add(g1, g2);

  // ---------- 4. salón: la máquina de escribir ----------
  const hall = new THREE.Scene(); hall.background = new THREE.Color(0x14100c);
  const hfl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xffffff, { map: TX.stone, repeat: 12 })); hfl.rotation.x = -Math.PI / 2; hall.add(hfl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), mat(0xffffff, { map: TX.stone, repeat: 8 })); back.position.set(0, 6, -8); hall.add(back);
  for (let i = -2; i <= 2; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6), mat(0x000000, { emis: 0xf3ead2 })); w.position.set(i * 3.2, 5, -7.95); hall.add(w); }
  box(hall, 2.4, .1, 1.2, mat(0xffffff, { map: TX.wood }), 0, 1.05, 0);
  for (const [x, z] of [[-1.1, -.5], [1.1, -.5], [-1.1, .5], [1.1, .5]]) box(hall, .08, 1.05, .08, mat(0x3a2414), x, .52, z);
  const tw = new THREE.Group(); hall.add(tw); tw.position.set(0, 1.1, .1);
  box(tw, .6, .18, .45, mat(0x2a2a2a), 0, .09, 0); box(tw, .62, .1, .12, mat(0x1a1a1a), 0, .25, -.18);
  const paper = box(tw, .42, .45, .01, mat(0xffffff, { map: TX.paper }), 0, .45, -.2); paper.rotation.x = -.2;
  for (let i = 0; i < 4; i++) box(tw, .5, .03, .05, mat(0xdddddd), 0, .19 + i * .0, .12 - i * .06);
  const esc2 = persona("escritor"); esc2.position.set(0, -.45, .9); esc2.rotation.y = Math.PI; hall.add(esc2);
  esc2.userData.armL.rotation.x = -1.1; esc2.userData.armR.rotation.x = -1.1;
  esc2.userData.armL.position.z -= .25; esc2.userData.armR.position.z -= .25;
  box(hall, .7, .5, .7, mat(0x5a2a1a), 0, .25, 1.1);
  const esp = persona("esposa"); esp.position.set(-1.8, 0, 3.2); esp.rotation.y = Math.PI - .4; hall.add(esp);

  // ---------- 5. la foto de 1921 ----------
  const pho = new THREE.Scene(); pho.background = new THREE.Color(0x120d09);
  const pw = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mat(0xffffff, { map: TX.wood, repeat: 6 })); pw.position.set(0, 2.5, -.2); pho.add(pw);
  box(pho, 4.6, 3.3, .2, mat(0x1a120c), 0, 2.4, 0);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.9), mat(0xcbb48a, { sepia: 1 })); inner.position.set(0, 2.4, .11); pho.add(inner);
  const crowd = new THREE.Group(); crowd.position.set(0, 1.2, .2); crowd.scale.setScalar(.55); pho.add(crowd);
  const kinds = ["mesero", "gerente", "esposa", "gerente", "mesero", "esposa", "gerente"];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) {
    const p = persona(kinds[(c + r * 3) % 7]); p.position.set((c - 3) * .95, r * .35, -r * .6); sepia(p, 1); crowd.add(p);
  }
  const star = persona("escritor"); star.position.set(0, -.15, .6); sepia(star, 1); crowd.add(star);
  box(pho, 2.6, .32, .05, mat(0xd8c29a, { sepia: .7 }), 0, 1.05, .25);
  const label = { at: [0, 1.05, .3] };

  // ---------- timeline ----------
  const SHOTS = [
    [0, 3.2, t => {
      setWorld({ amb: 0x6a7598, sunDir: [-.5, -.6, -1], sunCol: 0xb8c4e0, ptCol: 0x000000, fogNear: 25, fogFar: 120, fogCol: 0x3a4a6a });
      snowExt(t);
      const k = easeInOut(t / 3.2);
      car.position.set(6, 0, lerp(16, 6, k));
      cam.position.set(lerp(-3, 3, k), lerp(2.2, 3.0, k), lerp(36, 28, k)); cam.lookAt(1, 7.5, -6);
      return ext;
    }],
    [3.2, 6.2, t => {
      setWorld({ amb: 0x4a3c30, sunDir: [.3, -.6, .8], sunCol: 0xd9e3f0, ptPos: [1, 3.5, 1], ptCol: 0xffc98a, ptFall: .08, fogNear: 6, fogFar: 18, fogCol: 0x1b1510 });
      const lt = t - 3.2;
      if (lt < 1.5) { cam.position.set(lerp(1.4, 1.1, lt / 1.5), 2.0, 1.8); cam.lookAt(0, 1.6, -2.6); }
      else { const k = easeInOut((lt - 1.5) / 1.5); cam.position.set(lerp(-.7, -.5, k), 1.6, lerp(-1.7, -1.4, k)); cam.lookAt(.3, 1.3, .2); }
      ger.userData.head.rotation.y = Math.sin(t * 2) * .08;
      return off;
    }],
    [6.2, 9.2, t => {
      const lt = t - 6.2;
      const flick = lt > 1.5 && lt < 2.1 && Math.floor(lt * 14) % 2 === 0;
      setWorld({ amb: flick ? 0x0c0a08 : 0x3a302a, sunCol: 0x000000, ptPos: [0, 3, -14], ptCol: flick ? 0x000000 : 0xffd9a0, ptFall: .03, fogNear: 4, fogFar: 26, fogCol: 0x090706 });
      cam.position.set(0, 1.45, lerp(0, -7, easeInOut(lt / 3))); cam.lookAt(0, 1.2, -16);
      return cor;
    }],
    [9.2, 12.2, t => {
      setWorld({ amb: 0x5a4c3e, sunDir: [.2, -.5, 1], sunCol: 0xf6e8c8, ptPos: [0, 2.6, -1.5], ptCol: 0xffd08a, ptFall: .06, fogNear: 9, fogFar: 32, fogCol: 0x14100c });
      const lt = t - 9.2;
      const tap = Math.floor(t * 9) % 2;
      esc2.userData.armL.position.y = 1.15 - (tap ? .04 : 0); esc2.userData.armR.position.y = 1.15 - (tap ? 0 : .04);
      if (lt < 1.5) { const a = Math.PI + lerp(-.45, -.15, easeInOut(lt / 1.5)); cam.position.set(Math.sin(a) * 3.6, 2.1, Math.cos(a) * 3.6 + .6); cam.lookAt(0, 1.4, 1.2); }
      else { const k = easeInOut((lt - 1.5) / 1.5); cam.position.set(lerp(.5, .3, k), 1.75, lerp(-1.3, -1.05, k)); cam.lookAt(0, 1.45, .2); }
      return hall;
    }],
    [12.2, 15.2, t => {
      setWorld({ amb: 0x5a4a38, sunDir: [-.3, -.5, -1], sunCol: 0xe8c99a, ptPos: [0, 3.5, 3], ptCol: 0x6a5030, ptFall: .05, fogNear: 6, fogFar: 20, fogCol: 0x120d09 });
      const lt = t - 12.2, k = easeInOut(clamp(lt / 3));
      const target = V(0, 1.05 + 1.72 * .55 - .15 * .55 - .05, .5);
      cam.position.set(0, lerp(2.4, target.y + .02, k), lerp(5.5, 1.1, k)); cam.lookAt(0, lerp(2.3, target.y, k), 0);
      return pho;
    }],
  ];

  return {
    dur: 15.2,
    titles: [
      { t0: -1, t1: 3.2, lines: hl, sello: hs, selloT: 1.2 },
      { t0: 3.2, t1: 6.2, lines: ["LA ENTREVISTA"] },
      { t0: 6.2, t1: 9.2, lines: ["INVIERNO", "DE 1970"] },
      { t0: 9.2, t1: 12.2, lines: ["“LES VA A", "ENCANTAR”"] },
      { t0: 12.2, t1: 13.7, lines: ["1921"], accent: true, size: 150 },
      { t0: 13.7, t1: 15.2, lines: ["ESTÁ ÉL"], accent: true, size: 150 },
    ],
    subs: [
      [0, 3.2, hv],
      [3.2, 6.2, "En la entrevista le cuentan que el cuidador anterior mató a su familia."],
      [6.2, 9.2, "A su esposa y a sus dos hijas. El encierro lo volvió loco."],
      [9.2, 12.2, "Y él responde que a su familia le va a encantar."],
      [12.2, 15.2, "Al final, una foto de 1921… y en primera fila, está él."],
    ],
    sfx: [[1.2, "pop"], [3.2, "whoosh"], [3.25, "pop"], [4.7, "whoosh"], [6.2, "whoosh"], [6.25, "pop"], [7.7, "impact"],
      [9.2, "whoosh"], [9.25, "pop"], [10.7, "whoosh"], ...Array.from({ length: 24 }, (_, i) => [9.3 + i * .11, "type"]),
      [12.2, "whoosh"], [12.25, "pop"], [13.7, "impact"]],
    update(t) {
      const s = SHOTS.find(([a, b]) => t >= a && t < b) || SHOTS[SHOTS.length - 1];
      const scene = s[2](t);
      const flash = Math.max(0, 1 - Math.abs(t - 7.7) * 6) * .5 + Math.max(0, 1 - Math.abs(t - 13.7) * 6) * .4;
      return { scene, camera: cam, flash };
    },
  };
}
