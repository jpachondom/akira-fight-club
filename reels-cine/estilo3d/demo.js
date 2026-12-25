// Demostración del motor v2 (12 s): node estilo3d/render.mjs estilo3d/demo.js /ruta/demo.mp4 H1 --look=ps1|n64|vapor
import { THREE, mat, setWorld, persona, vida, caminar, sombra, easeInOut, easeOut, prog, lerp, box, TX } from "/estilo3d/n64.js";
import { baldosas, pared, estante, neon, tele, mostrador, afiche } from "/estilo3d/escenarios.js";
export function build() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x120a24); const cam = new THREE.PerspectiveCamera(46, 360 / 640, .05, 60), mira = (p, l) => { cam.position.set(...p); cam.lookAt(...l); };
  const C = (r, g, b) => new THREE.Color().setRGB(r, g, b);
  const pl = (w, h, m, p, r) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h, Math.ceil(w), Math.ceil(h)), m); q.position.set(...p); q.rotation.set(...r); s.add(q); return q; };
  pl(8, 10, mat(0xc8c8d0, { map: baldosas(), repeat: 6 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); const pm = mat(0xffffff, { map: pared() });
  pl(8, 3, pm, [0, 1.5, -3.2], [0, 0, 0]); pl(10, 3, pm, [-3, 1.5, 0], [0, Math.PI / 2, 0]); pl(10, 3, pm, [3, 1.5, 0], [0, -Math.PI / 2, 0]); pl(8, 10, mat(0x2a2040), [0, 3, 0], [Math.PI / 2, 0, 0]);
  for (const z of [-2, 0, 2]) { estante(s, -2.75, z, Math.PI / 2); estante(s, 2.75, z, -Math.PI / 2); } estante(s, -1.0, -3); estante(s, 1.75, -3, 0, 1.4);
  const nm = neon(s, "VIDEOCLUB 64", .1, 2.45, -3.12, "#ff50b0", 3); afiche(s, .38, 1.35, -3.15, 0, 0, "LA CINTA"); 
  mostrador(s, .9, -1.35, 0, 1.7); const tv = tele(s, 1.45, 1.03, -1.35, -.35);
  const carl = persona("carl"), doc = persona("doc"), marty = persona("marty"), fl = persona("fletcher"), rus = persona("russell"), and = persona("andrew"); const elenco = [carl, doc, marty, fl, rus, and], so = elenco.map(p => { s.add(p); return sombra(s); });
  doc.position.set(.72, 0, -1.95); carl.position.set(-1.1, 0, -.9); carl.rotation.y = .7; rus.position.set(-.62, 0, -.75); rus.rotation.y = .1;
  const pose = p => { const d = p.userData; for (const k of ["armL", "armR", "codoL", "codoR", "piernaL", "piernaR", "rodillaL", "rodillaR", "head"]) d[k].rotation.set(0, 0, 0); d.armL.rotation.z = -.07; d.armR.rotation.z = .07; d.codoL.rotation.x = d.codoR.rotation.x = -.18; };
  return { dur: 12, subs: [], titles: [], sfx: [], watermark: "Videoclub64", update(t) {
    setWorld({ amb: C(.50, .42, .62), sunDir: [-.35, -1, -.55], sunCol: C(.62, .54, .5), ptPos: [0, 2.3, -2.4], ptCol: C(1.15, .32, .85), ptFall: .28, fogNear: 6, fogFar: 14, fogCol: 0x120a24 });
    nm.material.opacity = (t * 7 | 0) % 23 === 5 ? .35 : 1; tv.userData.tick(t); elenco.forEach(pose); fl.visible = and.visible = t >= 8.6; marty.visible = t < 8.6; carl.visible = rus.visible = t < 8.6 ;
    if (t < 3.4) { const u = easeInOut(prog(t, 0, 3.4)), k = Math.min(1, t / 3); marty.position.set(.45, 0, lerp(2.6, -.35, k)); marty.rotation.y = Math.PI; if (k < 1) caminar(marty, t, 7, .5); vida(marty, t); vida(doc, t, { expr: "grin", hablando: true }); vida(carl, t, { fase: 2 }); vida(rus, t, { expr: "smile", fase: 4 }); mira([lerp(-.5, -.15, u), lerp(1.9, 1.65, u), lerp(4.3, 2.9, u)], [.15, 1.25, -1.6]); }
    else if (t < 6) { const u = t - 3.4; marty.position.set(.45, 0, -.35); marty.rotation.y = Math.PI; doc.userData.armR.rotation.x = -1.1 + Math.sin(t * 6) * .2; doc.userData.codoR.rotation.x = -1.2; doc.userData.head.rotation.x = -.05; vida(doc, t, { expr: u < 1.5 ? "neutral" : "shock", hablando: u < 1.5 }); mira([.52 + u * .02, 1.66, -.62 - u * .06], [.72, 1.72, -1.95]); }
    else if (t < 8.6) { const u = t - 6; carl.userData.armR.rotation.x = -.5; carl.userData.codoR.rotation.x = -1.1; vida(carl, t, { expr: "rabia", hablando: true }); rus.userData.head.rotation.x = -.35; rus.userData.head.rotation.y = -.5; vida(rus, t, { expr: "smile" }); mira([-.55 + u * .06, 1.28, 1.35 - u * .12], [-.88, 1.22, -.9]); }
    else { const u = t - 8.6; fl.position.set(-.2, 0, -.25); fl.rotation.y = .1; and.position.set(.38, 0, -.6); and.rotation.y = -.25; fl.userData.head.rotation.y = .1; fl.userData.armL.rotation.x = -1.2; fl.userData.codoL.rotation.x = -1.1 + Math.sin(t * 9) * .12; vida(fl, t, { expr: "rabia", hablando: u > .8 }); vida(and, t, { expr: "shock" }); const z = 1.9 - easeOut(prog(u, 0, 3)) * .5; mira([-.1, 1.62, z], [.05, 1.55, 0]); }
    elenco.forEach((p, i) => { so[i].visible = p.visible; so[i].position.x = p.position.x; so[i].position.z = p.position.z; });
    return { scene: s, camera: cam }; } };
}
