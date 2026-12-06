// Motor de estilo PS1 para los reels (three.js).
// Look: render a 270x480 escalado 4x sin suavizado, vértices "temblorosos" (snap),
// texturas afines (warping), iluminación por vértice, niebla, dithering y color de 15 bits.
import * as THREE from "three";
export { THREE };

export const LOW_W = 270, LOW_H = 480;

// ---------- material PS1 ----------
const VERT = /* glsl */`
uniform vec2 uSnapRes;
uniform vec3 uAmb, uSunDir, uSunCol, uPtPos, uPtCol;
uniform float uPtFall, uFogNear, uFogFar, uRepeat;
varying vec3 vUvW;
varying vec3 vLight;
varying float vFog;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * wp;
  vec4 p = projectionMatrix * mv;
  // snap de vértices a una grilla de pantalla gruesa
  vec2 ndc = p.xy / p.w;
  ndc = floor(ndc * uSnapRes + 0.5) / uSnapRes;
  p.xy = ndc * p.w;
  gl_Position = p;
  vUvW = vec3(uv * uRepeat * p.w, p.w);           // mapeo afín
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vec3 l = uAmb + uSunCol * max(dot(n, normalize(-uSunDir)), 0.0);
  vec3 L = uPtPos - wp.xyz; float d = length(L);
  l += uPtCol * max(dot(n, L / d), 0.0) / (1.0 + d * d * uPtFall);
  vLight = l;
  vFog = clamp((-mv.z - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
}`;
const FRAG = /* glsl */`
uniform sampler2D map;
uniform float uHasMap;
uniform vec3 uColor, uEmis, uFogCol;
uniform float uSepia;
varying vec3 vUvW;
varying vec3 vLight;
varying float vFog;
float bayer(ivec2 p){
  int i = (p.x % 4) + 4 * (p.y % 4);
  float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
  return m[i] / 16.0;
}
void main(){
  vec2 uv = vUvW.xy / vUvW.z;
  vec4 tx = uHasMap > 0.5 ? texture2D(map, uv) : vec4(1.0);
  if (tx.a < 0.5) discard;
  vec3 c = tx.rgb * uColor * vLight + tx.rgb * uEmis;
  if (uSepia > 0.0) { float g = dot(c, vec3(.3,.59,.11)); c = mix(c, vec3(g*1.1, g*0.9, g*0.65), uSepia); }
  c = mix(c, uFogCol, vFog);
  c += (bayer(ivec2(gl_FragCoord.xy)) - 0.5) / 24.0;
  c = floor(clamp(c, 0.0, 1.0) * 31.0 + 0.5) / 31.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export const WORLD = {  // uniforms compartidos (iluminación/niebla de la escena)
  uSnapRes: { value: new THREE.Vector2(LOW_W / 2, LOW_H / 2) },
  uAmb: { value: new THREE.Color(0.35, 0.35, 0.4) },
  uSunDir: { value: new THREE.Vector3(-0.4, -1, -0.5) },
  uSunCol: { value: new THREE.Color(0.8, 0.78, 0.7) },
  uPtPos: { value: new THREE.Vector3(0, 3, 0) },
  uPtCol: { value: new THREE.Color(0, 0, 0) },
  uPtFall: { value: 0.05 },
  uFogNear: { value: 10 }, uFogFar: { value: 60 },
  uFogCol: { value: new THREE.Color(0.1, 0.1, 0.15) },
};

export function mat(color = 0xffffff, { map = null, emis = 0x000000, repeat = 1, sepia = 0, side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side,
    uniforms: {
      ...WORLD,
      map: { value: map }, uHasMap: { value: map ? 1 : 0 },
      uColor: { value: new THREE.Color(color) }, uEmis: { value: new THREE.Color(emis) },
      uRepeat: { value: repeat }, uSepia: { value: sepia },
    },
  });
}

export function setWorld({ amb, sunDir, sunCol, ptPos, ptCol, ptFall, fogNear, fogFar, fogCol }) {
  if (amb) WORLD.uAmb.value.set(amb);
  if (sunDir) WORLD.uSunDir.value.set(...sunDir);
  if (sunCol) WORLD.uSunCol.value.set(sunCol);
  if (ptPos) WORLD.uPtPos.value.set(...ptPos);
  if (ptCol !== undefined) WORLD.uPtCol.value.set(ptCol);
  if (ptFall) WORLD.uPtFall.value = ptFall;
  if (fogNear !== undefined) WORLD.uFogNear.value = fogNear;
  if (fogFar !== undefined) WORLD.uFogFar.value = fogFar;
  if (fogCol) WORLD.uFogCol.value.set(fogCol);
}

// ---------- texturas procedurales (64x64, nearest) ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function tex(size, draw) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d"); draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export const TX = {};
export function buildTextures() {
  const R = rng(7);
  TX.snow = tex(32, (g, s) => { g.fillStyle = "#dfe6ee"; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) { g.fillStyle = R() > .5 ? "#c7d0dc" : "#f4f8fb"; g.fillRect(R() * s | 0, R() * s | 0, 2, 1); } });
  TX.wood = tex(32, (g, s) => { for (let y = 0; y < s; y++) { g.fillStyle = `rgb(${110 + (R() * 30 | 0)},${66 + (R() * 20 | 0)},${36})`; g.fillRect(0, y, s, 1); }
    g.fillStyle = "#4a2a14"; for (let x = 0; x < s; x += 8) g.fillRect(x, 0, 1, s); });
  TX.stone = tex(32, (g, s) => { g.fillStyle = "#6d6a66"; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 14; i++) { g.fillStyle = ["#5a5753", "#807c77", "#73706b"][i % 3]; g.fillRect(R() * s | 0, R() * s | 0, 8 + R() * 8, 5 + R() * 5); } });
  // alfombra de referencia: geometría naranja/rojo/café, pero con rombos (no la original)
  TX.carpet = tex(32, (g, s) => { g.fillStyle = "#7a2e12"; g.fillRect(0, 0, s, s);
    g.strokeStyle = "#e0761d"; g.lineWidth = 3;
    for (const [cx, cy] of [[8, 8], [24, 24], [24, 8], [8, 24]]) { g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 7); g.lineTo(cx - 7, cy); g.closePath(); g.stroke(); }
    g.fillStyle = "#2b130a"; for (const [cx, cy] of [[8, 8], [24, 24], [24, 8], [8, 24]]) g.fillRect(cx - 2, cy - 2, 4, 4); });
  TX.wall = tex(32, (g, s) => { g.fillStyle = "#c9b48a"; g.fillRect(0, 0, s, s); g.fillStyle = "#b39c70"; for (let x = 0; x < s; x += 6) g.fillRect(x, 0, 2, s); });
  TX.windows = tex(64, (g, s) => { g.fillStyle = "#3b2a1d"; g.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r * 8 + c) % 11 === 3 ? "#ffd36a" : "#1a2230"; g.fillRect(c * 8 + 2, r * 16 + 4, 4, 8); } });
  TX.windowsLit = tex(64, (g, s) => { g.clearRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r * 8 + c) % 11 === 3) { g.fillStyle = "#ffcf5a"; g.fillRect(c * 8 + 2, r * 16 + 4, 4, 8); } });
  TX.paper = tex(32, (g, s) => { g.fillStyle = "#f1ede2"; g.fillRect(0, 0, s, s); g.fillStyle = "#555"; for (let y = 5; y < s; y += 3) g.fillRect(3, y, 18 + (R() * 8 | 0), 1); });
  TX.redwall = tex(16, (g, s) => { g.fillStyle = "#b3121b"; g.fillRect(0, 0, s, s); g.fillStyle = "#8d0d14"; g.fillRect(0, 0, s, 1); g.fillRect(0, 0, 1, s); });
}

// ---------- primitivas ----------
export function box(parent, w, h, d, material, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
export function prism(parent, w, h, d, material, x = 0, y = 0, z = 0) { // techo a dos aguas
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(g, material); m.position.set(x, y, z); parent.add(m); return m;
}
export function cone(parent, r, h, seg, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), material); m.position.set(x, y + h / 2, z); parent.add(m); return m;
}

// ---------- personajes de referencia (low-poly, sin rostro de actores) ----------
function head(g, skin, hair, { y, s = 1, hairStyle = "short", brows = false }) {
  const h = new THREE.Group(); h.position.y = y; g.add(h);
  box(h, .34 * s, .4 * s, .34 * s, skin, 0, 0, 0);
  const eye = mat(0x111111);
  box(h, .05 * s, .05 * s, .02, eye, -.08 * s, .03 * s, .175 * s); box(h, .05 * s, .05 * s, .02, eye, .08 * s, .03 * s, .175 * s);
  if (brows) { // cejas en ángulo: el rasgo de referencia del "escritor"
    const b1 = box(h, .12 * s, .03 * s, .02, eye, -.08 * s, .1 * s, .176 * s); b1.rotation.z = -.45;
    const b2 = box(h, .12 * s, .03 * s, .02, eye, .08 * s, .1 * s, .176 * s); b2.rotation.z = .45;
  }
  if (hairStyle === "receding") { box(h, .36 * s, .12 * s, .3 * s, hair, 0, .2 * s, -.04 * s); box(h, .36 * s, .25 * s, .08 * s, hair, 0, .05 * s, -.16 * s); }
  if (hairStyle === "long") { box(h, .38 * s, .1 * s, .38 * s, hair, 0, .22 * s, 0); box(h, .4 * s, .85 * s, .1 * s, hair, 0, -.2 * s, -.18 * s);
    box(h, .06 * s, .7 * s, .3 * s, hair, -.19 * s, -.15 * s, 0); box(h, .06 * s, .7 * s, .3 * s, hair, .19 * s, -.15 * s, 0); }
  if (hairStyle === "bob") { box(h, .4 * s, .12 * s, .4 * s, hair, 0, .2 * s, 0); box(h, .4 * s, .35 * s, .1 * s, hair, 0, .02 * s, -.18 * s);
    box(h, .06 * s, .3 * s, .36 * s, hair, -.2 * s, 0, 0); box(h, .06 * s, .3 * s, .36 * s, hair, .2 * s, 0, 0); box(h, .36 * s, .06 * s, .04, hair, 0, .13 * s, .18 * s); }
  if (hairStyle === "bowl") { box(h, .38 * s, .14 * s, .38 * s, hair, 0, .19 * s, 0); box(h, .38 * s, .1 * s, .05, hair, 0, .12 * s, .17 * s); }
  if (hairStyle === "side") { box(h, .36 * s, .1 * s, .36 * s, hair, 0, .22 * s, 0); box(h, .1 * s, .1 * s, .36 * s, hair, -.15 * s, .15 * s, 0); }
  return h;
}

export function persona(kind) {
  const g = new THREE.Group();
  const skin = mat(0xd9a57e);
  const P = {
    escritor: { coat: 0x6b1f26, shirt: 0xd8c9a3, pants: 0x2c2a30, hair: 0x1c1410, style: "receding", brows: true, h: 1 },
    esposa: { coat: 0x5f7fa6, shirt: 0xe9dcc0, pants: 0x3a3f55, hair: 0x2a1a10, style: "long", h: .95 },
    nino: { coat: 0xb8322c, shirt: 0xb8322c, pants: 0x2f4a7a, hair: 0x5b3a1e, style: "bowl", h: .6 },
    gemela: { coat: 0x9fc4e6, shirt: 0xffffff, pants: 0xe8e8e8, hair: 0x6b4a2a, style: "bob", h: .62, dress: true },
    gerente: { coat: 0x5a5d63, shirt: 0xffffff, pants: 0x4a4d52, hair: 0x3a2a1f, style: "side", h: 1, tie: 0x7a1d2a, glasses: true },
    mesero: { coat: 0xe9e4d8, shirt: 0xffffff, pants: 0x1a1a1a, hair: 0x3a3a3a, style: "side", h: 1, tie: 0x8a0f15 },
  }[kind];
  const s = P.h;
  const coat = mat(P.coat), pants = mat(P.pants), hair = mat(P.hair);
  if (P.dress) { // vestido con cuello blanco
    const d = new THREE.Mesh(new THREE.CylinderGeometry(.18 * s * 1.3, .42 * s * 1.3, .75 * s * 1.3, 6), coat);
    d.position.y = .75 * s; g.add(d);
    box(g, .3 * s * 1.3, .05, .2 * s * 1.3, mat(0xffffff), 0, 1.22 * s * 1.06, .02);
    box(g, .1 * s, .55 * s, .1 * s, mat(0xf2f2f2), -.1 * s, .25 * s, 0); box(g, .1 * s, .55 * s, .1 * s, mat(0xf2f2f2), .1 * s, .25 * s, 0);
  } else {
    box(g, .16 * s, .8 * s, .18 * s, pants, -.11 * s, .4 * s, 0); box(g, .16 * s, .8 * s, .18 * s, pants, .11 * s, .4 * s, 0);
    box(g, .5 * s, .7 * s, .28 * s, coat, 0, 1.15 * s, 0);
    box(g, .16 * s, .4 * s, .02, mat(P.shirt), 0, 1.3 * s, .145 * s);
    if (P.tie) box(g, .06 * s, .32 * s, .02, mat(P.tie), 0, 1.25 * s, .16 * s);
    if (kind === "nino") { // suéter con un cohete (referencia, sin texto)
      box(g, .08 * s, .24 * s, .02, mat(0xf1f1f1), 0, 1.15 * s, .15 * s); box(g, .16 * s, .05 * s, .02, mat(0xf1f1f1), 0, 1.05 * s, .15 * s);
    }
  }
  const armY = P.dress ? 1.0 * s * 1.15 : 1.15 * s;
  const aL = box(g, .13 * s, .62 * s, .14 * s, P.dress ? mat(0xf2e2d0) : coat, -.33 * s, armY, 0);
  const aR = box(g, .13 * s, .62 * s, .14 * s, P.dress ? mat(0xf2e2d0) : coat, .33 * s, armY, 0);
  const hY = P.dress ? 1.48 * s * 1.08 : 1.72 * s;
  const hd = head(g, skin, hair, { y: hY, s: P.dress ? 1.0 : s < .8 ? .9 : 1, hairStyle: P.style, brows: P.brows });
  if (P.glasses) { const gl = mat(0x222222); box(hd, .3, .04, .02, gl, 0, .04, .18); }
  g.userData = { armL: aL, armR: aR, head: hd };
  return g;
}
export function sepia(obj, v = 1) {
  obj.traverse(o => { if (o.material && o.material.uniforms) { o.material = o.material.clone(); Object.assign(o.material.uniforms, WORLD); o.material.uniforms.uSepia.value = v; } });
}

// ---------- nieve (puntos determinísticos según t) ----------
export function nieve(scene, n = 600, area = [40, 20, 40]) {
  const pos = new Float32Array(n * 3), base = [];
  const R = rng(3);
  for (let i = 0; i < n; i++) base.push([R() * area[0] - area[0] / 2, R() * area[1], R() * area[2] - area[2] / 2, .6 + R() * .8]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false }));
  scene.add(pts);
  return (t, speed = 1) => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, v] = base[i];
      pos[i * 3] = x + Math.sin(t * v + i) * .3 - t * .6 * speed;
      pos[i * 3 + 1] = ((y - t * 1.5 * v * speed) % area[1] + area[1]) % area[1];
      pos[i * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;
  };
}

// ---------- easing ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const easeInOut = x => (x = clamp(x), x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const easeOutBack = (x, s = 1.6) => (x = clamp(x) - 1, x * x * ((s + 1) * x + s) + 1);
export const lerp = (a, b, x) => a + (b - a) * x;
