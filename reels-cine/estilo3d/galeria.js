// Ficha de personajes: node estilo3d/render.mjs estilo3d/galeria.js <carpeta> andrew,carl,fletcher,ellie --stills=0,1,2,3
// t=0 cuerpo entero · t=1 tres cuartos · t=2 cara · t=3 perfil · t=4 espalda · t=5 expresiones (grin) · t=6 rabia · t=7 shock
import { setWorld, persona, mat, TX, KINDS } from "/estilo3d/n64.js";
export function build(THREE, hook) {
  const ks = hook === "H1" ? ["andrew", "fletcher"] : hook === "todos" ? Object.keys(KINDS) : hook.split(/[ +,]/), sc = new THREE.Scene(); sc.background = new THREE.Color(0x5f7076);
  const cam = new THREE.PerspectiveCamera(32, 360 / 640, .05, 100), n = ks.length;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), mat(0x8890b0, { map: TX.stone, repeat: 10 })); f.rotation.x = -Math.PI / 2; sc.add(f);
  setWorld({ amb: new THREE.Color(.55, .55, .62), sunDir: [-.5, -.8, -.9], sunCol: new THREE.Color(.95, .88, .75), ptPos: [-2, 2, -1], ptCol: new THREE.Color(.3, .3, .8), ptFall: .1, fogNear: 900, fogFar: 999, fogCol: 0x5f7076 });
  const ps = ks.map((k, i) => { const p = persona(k); sc.add(p); p.position.set(0, 0, 0); return p; });
  const C = Math.max(1, n < 2 ? 1 : n < 9 ? 2 : Math.round(Math.sqrt(n * .9))), R = Math.ceil(n / C);
  return { dur: 8, subs: [], titles: [], sfx: [], update(t) {
    const m = Math.floor(t), cer = m === 2 || m === 3 || m >= 5, dx = cer ? .66 : 1.12, dy = cer ? .82 : 2.15;
    ps.forEach((p, i) => { p.children.forEach(h => h.visible = !cer || h === p.userData.head); const c = i % C, r = Math.floor(i / C); p.position.set((c - (C - 1) / 2) * dx, -r * dy - (cer ? p.userData.head.position.y : 0), 0); p.rotation.y = [0, .7, .25, 1.57, Math.PI, .2, .2, .2][m]; p.userData.face(["neutral", "neutral", "neutral", "neutral", "neutral", "grin", "rabia", "shock"][m]); });
    f.position.y = n === 1 && !cer ? 0 : -999; const H = R * dy, W = C * dx, h = Math.max(H, W * 640 / 360), y = cer ? .2 - (R - 1) * dy / 2 : 1.05 - (R - 1) * dy / 2; const d = h * 1.03 / 2 / Math.tan(16 * Math.PI / 180); cam.position.set(0, y, d); cam.lookAt(0, y, 0); return { scene: sc, camera: cam }; } };
}
