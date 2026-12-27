// Motor de estilo N64 para los reels (three.js) — look "adaptación de película en N64".
// Render 320x568 escalado con suavizado, texturas chicas con filtro bilineal (borrosas),
// iluminación por vértice (Gouraud), niebla espesa de color, caras pintadas en textura.
import * as THREE from "three";
import { persona as personaV2, vida, sentar, caminar, loft, PELOS, sombra } from "./personajes.js";
export { THREE, vida, sentar, caminar, loft, PELOS, sombra };
// Un solo acabado: "videoclub" = 3D de PS1 con mano de pixel art, luminoso. "clasico" queda para comparar con videos viejos.
// gama: cuánto se aclaran los escenarios (1 = nada). film.brillo (1 por defecto) lo sube o baja por película.
export const LOOKS = {
  videoclub: { w: 360, h: 640, suave: false, filtro: 1, niveles: 32, trama: .5, snap: 0, afin: 0, sat: 1.12, gama: .64, gamaP: .82, bandas: 6 },
  clasico: { w: 320, h: 568, suave: true, filtro: 0, niveles: 0, trama: 0, snap: 0, afin: 0, sat: 1, gama: 1, gamaP: 1, bandas: 0 },
};
export const LOOK_BASE = "videoclub";
export const LOW_W = 320, LOW_H = 568, SMOOTH = true;
export const AJUSTES = { personajes: "v2" };

const VERT = /* glsl */`
uniform vec3 uAmb, uSunDir, uSunCol, uPtPos, uPtCol;
uniform float uBase, uPtFall, uFogNear, uFogFar, uRepeat, uRim; uniform vec3 uPant;
varying vec2 vUv; varying vec3 vUvA; varying vec3 vLight; varying float vFog;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * wp;
  gl_Position = projectionMatrix * mv;
  if (uPant.z > 0.0 && gl_Position.w > 0.0) { vec2 r = uPant.xy * 0.5; gl_Position.xy = floor(gl_Position.xy / gl_Position.w * r + 0.5) / r * gl_Position.w; } // vértices a la grilla (PS1)
  vUv = uv * uRepeat; float aw = max(gl_Position.w, 0.001); vUvA = vec3(vUv * aw, aw);
  #ifndef USE_COLOR
  vUvA = vec3(vUv, 1.0); // la deformación afín solo va en personajes y utilería: en pisos y techos grandes marea
  #endif
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vec3 l = uAmb + uSunCol * max(dot(n, normalize(-uSunDir)), 0.0);
  vec3 L = uPtPos - wp.xyz; float d = length(L);
  l += uPtCol * max(dot(n, L / d), 0.0) / (1.0 + d * d * uPtFall);
  if (abs(n.y) < 0.6) l *= mix(1.0 - uBase, 1.0, clamp(wp.y / 0.7, 0.0, 1.0)); // sombra pintada donde las cosas tocan el suelo
  if (uRim > 0.0) { vec3 v = normalize(cameraPosition - wp.xyz); float r = 1.0 - max(dot(n, v), 0.0); l += uRim * r * r * r * (uAmb + uSunCol * .5 + uPtCol * .25) * 2.0; }
  #ifdef USE_COLOR
  l *= color;
  #endif
  vLight = l;
  vFog = clamp((-mv.z - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
}`;
const FRAG = /* glsl */`
uniform sampler2D map; uniform float uHasMap, uSepia, uFiltro, uAfin, uGama, uGamaP, uBandas, uFiel;
uniform vec3 uColor, uEmis, uFogCol;
varying vec2 vUv; varying vec3 vUvA; varying vec3 vLight; varying float vFog;
vec4 lee(vec2 uv){
  vec2 dx = dFdx(uv), dy = dFdy(uv), sz = vec2(textureSize(map, 0));
  if (max(length(dx * sz), length(dy * sz)) > 1.0) return textureGrad(map, uv, dx, dy); // de lejos: mipmap normal, sin rayas
  if (uFiltro > 1.5) return textureGrad(map, (floor(uv * sz) + 0.5) / sz, dx, dy);          // PS1: píxel duro
  if (uFiltro < 0.5) return texture2D(map, uv);
  vec2 p = uv * sz - 0.5, f = fract(p), b = (floor(p) + 0.5) / sz, e = 1.0 / sz;              // N64: filtro de 3 puntos
  vec4 c1 = textureGrad(map, b + vec2(e.x, 0.0), dx, dy), c2 = textureGrad(map, b + vec2(0.0, e.y), dx, dy);
  if (f.x + f.y < 1.0) { vec4 c0 = textureGrad(map, b, dx, dy); return c0 + f.x * (c1 - c0) + f.y * (c2 - c0); }
  vec4 c3 = textureGrad(map, b + e, dx, dy); return c3 + (1.0 - f.x) * (c2 - c3) + (1.0 - f.y) * (c1 - c3);
}
void main(){
  vec4 tx = uHasMap > 0.5 ? lee(mix(vUv, vUvA.xy / vUvA.z, uAfin)) : vec4(1.0);
  if (tx.a < 0.5) discard;
  vec3 lz = vLight;
  #ifdef USE_COLOR
  if (uBandas > 0.0) { float m = max(max(lz.r, lz.g), max(lz.b, .001)), mm = min(.30 + .72 * m, 1.1), q = floor(mm * uBandas + .5) / uBandas; lz = mix(lz, vec3(dot(lz, vec3(.3, .59, .11))), .35); lz *= mix(mm, q, 0.0) / max(max(lz.r, lz.g), max(lz.b, .001)); lz += vec3(.0, .012, .05) * (1.0 - min(q, 1.0)); } // sombras por escalones, algo frías
  #endif
  vec3 c = tx.rgb * uColor * lz + tx.rgb * uEmis;
  if (uSepia > 0.0) { float g = dot(c, vec3(.3,.59,.11)); c = mix(c, vec3(g*1.12, g*0.92, g*0.66), uSepia); }
  c = mix(c, uFogCol, vFog * vFog * (3.0 - 2.0 * vFog));
  #ifdef USE_COLOR
  c = pow(max(c, 0.0), vec3(uGamaP));
  #else
  c = pow(max(c, 0.0), vec3(uFiel > 0.5 ? uGamaP : uGama));
  #endif
  gl_FragColor = vec4(c, 1.0);
}`;

export const WORLD = {
  uAmb: { value: new THREE.Color(0.35, 0.35, 0.4) },
  uSunDir: { value: new THREE.Vector3(-0.4, -1, -0.5) },
  uSunCol: { value: new THREE.Color(0.8, 0.78, 0.7) },
  uPtPos: { value: new THREE.Vector3(0, 3, 0) },
  uPtCol: { value: new THREE.Color(0, 0, 0) },
  uPtFall: { value: 0.05 },
  uFogNear: { value: 10 }, uFogFar: { value: 60 },
  uFogCol: { value: new THREE.Color(0.1, 0.1, 0.15) },
  uGama: { value: 1 }, uGamaP: { value: 1 }, uBandas: { value: 0 }, uBase: { value: 0 }, uFiltro: { value: 0 }, uAfin: { value: 0 }, uPant: { value: new THREE.Vector3(320, 568, 0) },
};
export function aplicarLook(L, brillo = 1) { WORLD.uGama.value = Math.pow(L.gama, brillo); WORLD.uGamaP.value = Math.pow(L.gamaP, brillo); WORLD.uBandas.value = L.bandas; WORLD.uFiltro.value = L.filtro; WORLD.uBase.value = L.niveles ? .22 : 0; WORLD.uAfin.value = L.afin; WORLD.uPant.value.set(L.w, L.h, L.snap); }

export function mat(color = 0xffffff, { map = null, emis = 0x000000, repeat = 1, sepia = 0, side = THREE.FrontSide, vc = false, rim = 0 } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side, vertexColors: vc,
    uniforms: { ...WORLD, map: { value: map }, uHasMap: { value: map ? 1 : 0 },
      uColor: { value: new THREE.Color(color) }, uEmis: { value: new THREE.Color(emis) },
      uRepeat: { value: repeat }, uSepia: { value: sepia }, uRim: { value: rim }, uFiel: { value: map && map.colorSpace === THREE.NoColorSpace ? 1 : 0 } },
  });
}
export function setWorld({ amb, sunDir, sunCol, ptPos, ptCol, ptFall, fogNear, fogFar, fogCol }) {
  if (amb !== undefined) WORLD.uAmb.value.set(amb);
  if (sunDir) WORLD.uSunDir.value.set(...sunDir);
  if (sunCol !== undefined) WORLD.uSunCol.value.set(sunCol);
  if (ptPos) WORLD.uPtPos.value.set(...ptPos);
  if (ptCol !== undefined) WORLD.uPtCol.value.set(ptCol);
  if (ptFall) WORLD.uPtFall.value = ptFall;
  if (fogNear !== undefined) WORLD.uFogNear.value = fogNear;
  if (fogFar !== undefined) WORLD.uFogFar.value = fogFar;
  if (fogCol !== undefined) WORLD.uFogCol.value.set(fogCol);
}

// ---------- texturas (bilineales, chicas → borrosas como N64) ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function tex(size, draw, h = size) {
  const c = document.createElement("canvas"); c.width = size; c.height = h;
  const g = c.getContext("2d"); draw(g, size, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const noise = (g, s, h, cols, n, R, w = 2, hh = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(R() * s | 0, R() * h | 0, w, hh); } };
export const TX = {};
export function buildTextures() {
  const R = rng(7);
  TX.snow = tex(32, (g, s) => { g.fillStyle = "#e6edf5"; g.fillRect(0, 0, s, s); noise(g, s, s, ["#cdd7e4", "#f7fbff"], 120, R); });
  TX.road = tex(32, (g, s) => { g.fillStyle = "#6e7078"; g.fillRect(0, 0, s, s); noise(g, s, s, ["#5e6068", "#80828a"], 80, R); g.fillStyle = "#e8d35a"; g.fillRect(15, 0, 2, 10); g.fillRect(15, 18, 2, 10); });
  TX.wood = tex(32, (g, s) => { for (let y = 0; y < s; y++) { g.fillStyle = `rgb(${120 + (R() * 26 | 0)},${72 + (R() * 18 | 0)},${38})`; g.fillRect(0, y, s, 1); } g.fillStyle = "#4a2a14"; for (let x = 0; x < s; x += 8) g.fillRect(x, 0, 1, s); });
  TX.stone = tex(32, (g, s) => { g.fillStyle = "#77736d"; g.fillRect(0, 0, s, s); noise(g, s, s, ["#5f5b56", "#8b8781", "#6d6964"], 16, R, 9, 6); });
  TX.carpet = tex(32, (g, s) => { g.fillStyle = "#7c2c10"; g.fillRect(0, 0, s, s); g.strokeStyle = "#e57a1e"; g.lineWidth = 3;
    for (const [cx, cy] of [[8, 8], [24, 24], [24, 8], [8, 24]]) { g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 7); g.lineTo(cx - 7, cy); g.closePath(); g.stroke(); }
    g.fillStyle = "#2b130a"; for (const [cx, cy] of [[8, 8], [24, 24], [24, 8], [8, 24]]) g.fillRect(cx - 2, cy - 2, 4, 4); });
  TX.wall = tex(32, (g, s) => { g.fillStyle = "#cdb88d"; g.fillRect(0, 0, s, s); g.fillStyle = "#b8a175"; for (let x = 0; x < s; x += 6) g.fillRect(x, 0, 2, s); g.fillStyle = "#6b4a2a"; g.fillRect(0, s - 5, s, 5); });
  TX.facade = tex(64, (g, s) => { g.fillStyle = "#5a4130"; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 4) { g.fillStyle = y % 8 ? "#4e382a" : "#634836"; g.fillRect(0, y, s, 2); }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { g.fillStyle = "#1d2433"; g.fillRect(c * 8 + 2, r * 16 + 4, 4, 8); g.fillStyle = "#e8e2d0"; g.fillRect(c * 8 + 1, r * 16 + 3, 6, 1); } });
  TX.lit = tex(64, (g, s) => { g.clearRect(0, 0, s, s); for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r * 8 + c) % 7 === 3) { g.fillStyle = "#ffd27a"; g.fillRect(c * 8 + 2, r * 16 + 4, 4, 8); } });
  TX.paper = tex(32, (g, s) => { g.fillStyle = "#f3efe4"; g.fillRect(0, 0, s, s); g.fillStyle = "#444"; for (let y = 5; y < s; y += 3) g.fillRect(3, y, 20 + (R() * 6 | 0), 1); });
  TX.pine = tex(16, (g, s) => { g.fillStyle = "#24452f"; g.fillRect(0, 0, s, s); noise(g, s, s, ["#1a3524", "#2f5a3c", "#e9eef3"], 30, R); });
  TX.rock = tex(32, (g, s) => { g.fillStyle = "#5a6275"; g.fillRect(0, 0, s, s); noise(g, s, s, ["#4b5263", "#6b7387", "#dde4ee"], 60, R, 3, 2); });
  TX.sky = tex(8, (g, s, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#141c33"); gr.addColorStop(1, "#4b5f86"); g.fillStyle = gr; g.fillRect(0, 0, s, h); }, 64);
}

export function box(parent, w, h, d, material, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
export function prism(parent, w, h, d, material, x = 0, y = 0, z = 0) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(g, material); m.position.set(x, y, z); parent.add(m); return m;
}
export function cone(parent, r, h, seg, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), material); m.position.set(x, y + h / 2, z); parent.add(m); return m;
}

// ---------- caras pintadas (estilo N64: la cara es una textura) ----------
const SK = { a: "#e0ad86", b: "#c98f68", pale: "#efd2bd" };
function face(spec, expr) {
  return tex(64, (g, s) => {
    const skin = spec.skin || SK.a;
    g.fillStyle = skin; g.fillRect(0, 0, s, s);
    g.fillStyle = "rgba(0,0,0,.10)"; g.fillRect(0, 0, 7, s); g.fillRect(s - 7, 0, 7, s);   // sombreado lateral
    // pelo frontal
    g.fillStyle = spec.hair;
    if (spec.hl === "receding") { g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(64, 16); g.lineTo(46, 9); g.lineTo(32, 14); g.lineTo(18, 9); g.lineTo(0, 16); g.fill(); }
    if (spec.hl === "part") { g.fillRect(0, 0, 64, 9); g.beginPath(); g.moveTo(32, 0); g.lineTo(0, 22); g.lineTo(0, 0); g.fill(); g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 22); g.lineTo(64, 0); g.fill(); g.fillStyle = skin; g.fillRect(31, 0, 2, 6); }
    if (spec.hl === "bangs") { g.fillRect(0, 0, 64, 17); g.fillRect(0, 0, 8, 40); g.fillRect(56, 0, 8, 40); }
    if (spec.hl === "side") { g.fillRect(0, 0, 64, 11); g.fillRect(0, 0, 22, 14); }
    if (spec.hl === "bowl") { g.fillRect(0, 0, 64, 18); }
    // cejas
    g.fillStyle = spec.brow || "#2a1a12";
    const by = spec.hl === "bangs" ? 19 : 21;
    if (spec.angry) { g.save(); g.translate(21, by + 1); g.rotate(.38); g.fillRect(-8, -2, 16, 4); g.restore(); g.save(); g.translate(43, by + 1); g.rotate(-.38); g.fillRect(-8, -2, 16, 4); g.restore(); }
    else { g.fillRect(14, by, 14, 3); g.fillRect(36, by, 14, 3); }
    // ojos
    const ey = 28;
    if (expr === "shock") { for (const ex of [21, 43]) { g.fillStyle = "#f4f1ea"; g.fillRect(ex - 7, ey - 5, 14, 11); g.fillStyle = spec.eye || "#3b2a1e"; g.fillRect(ex - 2, ey - 2, 4, 4); } }
    else if (expr === "love") { g.fillStyle = "#e0306a"; for (const ex of [21, 43]) { g.fillRect(ex - 6, ey - 3, 5, 4); g.fillRect(ex + 1, ey - 3, 5, 4); g.fillRect(ex - 5, ey + 1, 10, 3); g.fillRect(ex - 2, ey + 4, 4, 2); } }
    else if (expr === "closed") { g.fillStyle = "rgba(60,30,20,.8)"; g.fillRect(15, ey + 1, 12, 2); g.fillRect(37, ey + 1, 12, 2); }
    else for (const ex of [21, 43]) { g.fillStyle = "#f4f1ea"; g.fillRect(ex - 6, ey - 2, 12, 6); g.fillStyle = spec.eye || "#3b2a1e"; g.fillRect(ex - 3, ey - 2, 6, 6); g.fillStyle = "#000"; g.fillRect(ex - 1, ey, 2, 2); }
    if (spec.glasses) { g.strokeStyle = "#1b1b1b"; g.lineWidth = 2; g.strokeRect(12, 23, 18, 12); g.strokeRect(34, 23, 18, 12); g.fillStyle = "#1b1b1b"; g.fillRect(30, 27, 4, 2); }
    // nariz y mejillas
    g.fillStyle = "rgba(90,40,20,.35)"; g.fillRect(30, 33, 5, 10); g.fillRect(28, 42, 9, 2);
    if (spec.blush) { g.fillStyle = "rgba(220,90,90,.3)"; g.fillRect(11, 38, 9, 5); g.fillRect(44, 38, 9, 5); }
    if (spec.beard) { g.fillStyle = spec.beard; g.fillRect(4, 38, 56, 26); g.fillRect(4, 24, 8, 16); g.fillRect(52, 24, 8, 16); }
    // boca
    g.fillStyle = spec.lip || "#7a3a2c";
    if (expr === "shock") { g.fillStyle = "#3a1410"; g.fillRect(27, 47, 10, 11); }
    else if (expr === "love") { g.fillStyle = "rgba(230,80,110,.45)"; g.fillRect(9, 37, 12, 6); g.fillRect(43, 37, 12, 6); g.fillStyle = spec.lip || "#7a3a2c"; g.fillRect(23, 51, 18, 2); g.fillRect(21, 49, 3, 2); g.fillRect(40, 49, 3, 2); }
    else if (expr === "grin") { g.fillStyle = "#3a1410"; g.beginPath(); g.moveTo(18, 49); g.quadraticCurveTo(32, 62, 46, 49); g.closePath(); g.fill(); g.fillStyle = "#f2efe6"; g.fillRect(21, 50, 22, 3); }
    else if (expr === "smile") { g.fillRect(23, 51, 18, 2); g.fillRect(21, 49, 3, 2); g.fillRect(40, 49, 3, 2); }
    else g.fillRect(24, 51, 16, 3);
    if (spec.mustache) { g.fillStyle = typeof spec.mustache === "string" ? spec.mustache : "#e0e0e0"; g.fillRect(21, 45, 22, 4); }
  });
}
const plain = c => tex(8, g => { g.fillStyle = c; g.fillRect(0, 0, 8, 8); });
function cloth(base, { lapels = null, shirt = "#e8e1cf", tie = null, collar = null, sweaterMark = false } = {}) {
  return tex(32, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    g.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < s; y += 3) g.fillRect(0, y, s, 1);
    if (lapels) { g.fillStyle = shirt; g.beginPath(); g.moveTo(10, 0); g.lineTo(22, 0); g.lineTo(16, 18); g.fill();
      g.fillStyle = lapels; g.beginPath(); g.moveTo(8, 0); g.lineTo(16, 18); g.lineTo(12, 20); g.lineTo(6, 0); g.fill(); g.beginPath(); g.moveTo(24, 0); g.lineTo(16, 18); g.lineTo(20, 20); g.lineTo(26, 0); g.fill(); }
    if (tie) { g.fillStyle = tie; g.fillRect(15, 1, 3, 14); }
    if (collar) { g.fillStyle = collar; g.fillRect(4, 0, 24, 5); }
    if (sweaterMark) { g.fillStyle = "#f2f2f2"; g.fillRect(14, 8, 4, 12); g.beginPath(); g.moveTo(12, 9); g.lineTo(16, 3); g.lineTo(20, 9); g.fill(); g.fillRect(11, 18, 3, 4); g.fillRect(18, 18, 3, 4); }
  });
}

export const KINDS = {
  escritor: { coat: "#6e2128", lap: "#5a1a20", shirt: "#d9cba6", pants: "#2c2a30", hair: "#1e1510", hl: "receding", angry: true, h: 1 },
  esposa: { coat: "#6d8db3", shirt: "#eadfc4", pants: "#3a3f55", hair: "#2b1b10", hl: "part", h: .95, long: true, eye: "#2a3a55" },
  nino: { coat: "#b8322c", pants: "#2f4a7a", hair: "#5b3a1e", hl: "bowl", h: .62, sweater: true, blush: true },
  gemela: { coat: "#9fc4e6", pants: "#f0f0f0", hair: "#6b4a2a", hl: "bangs", h: .64, dress: true, skin: SK.pale, blush: true },
  gerente: { coat: "#5a5d63", lap: "#4a4d52", shirt: "#ffffff", tie: "#7a1d2a", pants: "#4a4d52", hair: "#3a2a1f", hl: "side", h: 1, glasses: true },
  cocinero: { coat: "#f2f2ee", lap: "#e2e2dc", shirt: "#ffffff", pants: "#efefe8", hair: "#2a2a2a", hl: "side", h: 1, skin: "#7a4e34", chef: true, mustache: true, brow: "#d8d8d8" },
  oficial: { coat: "#86805f", pants: "#6f6a50", shirt: "#d8d0b0", hair: "#3a2418", hl: "part", h: .97, curly: true, eye: "#4a3a2a" },
  capitan: { coat: "#55584a", pants: "#4a4b40", shirt: "#c9c2a8", hair: "#5a3e22", hl: "side", h: 1, cap: "#2e3a4a" },
  kane: { coat: "#8a8a7a", pants: "#6a6a5e", shirt: "#cfcab6", hair: "#3b2b20", hl: "receding", h: 1 },
  piloto: { coat: "#7a6e5a", pants: "#5a5244", hair: "#d0a868", hl: "part", h: .95 },
  mecanico: { coat: "#6a5a40", pants: "#4a4232", hair: "#1a1a1a", hl: "side", h: 1, skin: "#6b4630", cap: "#3a3a3a", mustache: "#1a1a1a" },
  tecnico: { coat: "#7a6a50", pants: "#5a4e3c", hair: "#4a3828", hl: "side", h: 1, cap: "#7a2020" },
  cientifico: { coat: "#e4e2d6", pants: "#cfcdc0", hair: "#c8b48a", hl: "receding", h: 1, skin: "#ecd0b6" },
  astronauta: { coat: "#d8d4c6", pants: "#c8c4b6", hair: "#333", hl: "side", h: 1, suit: true },
  millonario: { coat: "#ece6d6", pants: "#c8b89a", shirt: "#f4f0e4", hair: "#3a2a1a", hl: "side", h: 1, eye: "#3a5a7a" },
  socia: { coat: "#1c1c22", pants: "#1c1c22", shirt: "#2a2a30", hair: "#141010", hl: "part", h: .95, long: true, skin: "#b07a58" },
  detective: { coat: "#efe6cf", lap: "#ddd0b0", shirt: "#ffffff", tie: "#c03a3a", pants: "#efe6cf", hair: "#8a7a6a", hl: "side", h: 1, eye: "#3a6a9a", hat: "#e6d8b8" },
  influencer: { coat: "#ff7ab0", pants: "#ff9ac4", shirt: "#ffd0e4", hair: "#f0d890", hl: "part", h: .95, long: true, blush: true, lip: "#c03060" },
  streamer: { coat: "#c8302a", pants: "#2a2a2a", hair: "#2a1a10", hl: "side", h: 1.05, mustache: "#2a1a10" },
  politica: { coat: "#3a5a9a", lap: "#2e4a80", shirt: "#ffffff", pants: "#3a5a9a", hair: "#c8a070", hl: "part", h: .95, long: true },
  ingeniero: { coat: "#7a9ac0", pants: "#d8d0b8", hair: "#1a1a1a", hl: "receding", h: 1.02, skin: "#6b4630", glasses: true },
  granjero: { coat: "#6a7a8a", pants: "#4a5060", shirt: "#c8b898", hair: "#5a4430", hl: "side", h: 1.02, collar: "#8a6a4a" },
  hija: { coat: "#7a8a5a", pants: "#3e4a5e", hair: "#6a4426", hl: "part", h: .64, long: true, blush: true, eye: "#4a3a2a" },
  profesor: { coat: "#4a4a50", lap: "#3a3a40", shirt: "#e8e4d8", tie: "#5a2a2a", pants: "#3a3a40", hair: "#d8d4cc", hl: "receding", h: .98, glasses: true, brow: "#bdb8b0" },
  mesero: { coat: "#e9e4d8", lap: "#d4cebf", shirt: "#ffffff", tie: "#8a0f15", pants: "#1a1a1a", hair: "#4a4a4a", hl: "side", h: 1, skin: SK.b },
  // Coherence (2013): ocho amigos en una cena
  em: { coat: "#2a2a34", pants: "#2a2a34", shirt: "#3a3a46", hair: "#1a120c", hl: "part", h: .95, long: true, eye: "#3a2a1e" },
  kevin: { coat: "#5a6a7a", pants: "#2e3440", hair: "#3a2a1a", hl: "side", h: 1.02 },
  mike: { coat: "#7a3a30", pants: "#2a2a2a", hair: "#5a4a3a", hl: "receding", h: 1, mustache: "#4a3a2a" },
  lee: { coat: "#d8c49a", pants: "#4a4a5a", hair: "#e0c080", hl: "part", h: .95, long: true, lip: "#a04050" },
  hugh: { coat: "#4a6a4a", pants: "#3a3a30", hair: "#2a2018", hl: "receding", h: 1, glasses: true, mustache: "#2a2018" },
  beth: { coat: "#a03a5a", pants: "#2a2a30", hair: "#8a3a1a", hl: "part", h: .93, curly: true, blush: true },
  amir: { coat: "#c8c0b0", pants: "#3a4a6a", hair: "#141010", hl: "side", h: 1.02, skin: "#a8744e" },
  laurie: { coat: "#6a8ac0", pants: "#e8e0d0", hair: "#6a4a2a", hl: "part", h: .93, long: true },
  // Volver al futuro (1985): referencias, no copias
  doc: { coat: "#f0efe8", pants: "#6a6258", hair: "#f0eee6", hl: "side", h: 1.03 },
  marty: { coat: "#c8282a", lap: "#4a6a9a", shirt: "#8aa0c0", pants: "#5a6e94", hair: "#5a3a20", hl: "side", h: .98, vest: true },
  lorraine: { coat: "#e8a0b8", pants: "#e8a0b8", hair: "#6a3a1e", hl: "part", h: .93, long: true, dress: true, lip: "#c04050", eye: "#4a6a3a" },
  george: { coat: "#d8d0b0", pants: "#4a4a4a", shirt: "#f0f0e8", hair: "#2a2018", hl: "side", h: 1.02, glasses: true },
  hermano: { coat: "#8a7a5a", pants: "#3a3a40", hair: "#4a3020", hl: "side", h: .96 },
  hermana: { coat: "#a05a8a", pants: "#3a3a40", hair: "#7a4a20", hl: "part", h: .92, long: true },
  // Up (2009): referencias, no copias
  carl: { coat: "#6e6a66", lap: "#5a5652", shirt: "#f0ede4", tie: "#1a1a1a", pants: "#4a4846", hair: "#ecebe6", hl: "receding", h: .9, glasses: true, brow: "#d8d6d0", skin: SK.pale },
  carlJoven: { coat: "#8a6e52", lap: "#74593f", shirt: "#f2eee2", tie: "#2a1a12", pants: "#4a3a2e", hair: "#3a2a1c", hl: "side", h: .98, glasses: true },
  ellie: { coat: "#e07a5a", pants: "#e07a5a", hair: "#9a4a22", hl: "part", h: .93, long: true, dress: true, lip: "#b84040", blush: true },
  ellieVieja: { coat: "#9a7ab0", pants: "#9a7ab0", hair: "#d8d4cc", hl: "part", h: .9, long: true, dress: true, lip: "#a05050", blush: true, skin: SK.pale, brow: "#bdb8b0" },
  ellieNina: { coat: "#4a6aa8", pants: "#3a5488", hair: "#9a4a22", hl: "bangs", h: .62, cap: "#7a5434", blush: true, eye: "#3a2a1e" },
  russell: { coat: "#e0b04a", pants: "#4a5a3a", tie: "#e06020", hair: "#1a1410", hl: "bowl", h: .62, skin: "#d8a878", cap: "#c8a868", blush: true, eye: "#2a1a10" },
  // Moon (2009): referencias, no copias
  // Klaus (2019): referencias, no copias
  cartero: { coat: "#3a5a9a", lap: "#2c4678", shirt: "#f0e8d8", tie: "#c89a3a", pants: "#2c3a5a", hair: "#c89a5a", hl: "side", h: .98, cap: "#2c4678", eye: "#3a5a7a", blush: true },
  vecinoA: { coat: "#a04a3a", pants: "#4a3a34", hair: "#c8622a", hl: "receding", h: 1.04, angry: true, mustache: "#c8622a", blush: true },
  vecinaA: { coat: "#b86a4a", pants: "#4a3a34", hair: "#a84a20", hl: "part", h: .92, long: true, angry: true, blush: true },
  vecinoB: { coat: "#4a7a6a", pants: "#34404a", hair: "#2a2a30", hl: "side", h: 1.08, angry: true, beard: "#4a4a50", skin: "#efd2bd" },
  vecinaB: { coat: "#5a8a8a", pants: "#34404a", hair: "#3a3a40", hl: "bangs", h: .92, angry: true, skin: "#efd2bd" },
  // E.T. (1982): referencias, no copias
  ninoET: { coat: "#c8402e", pants: "#3a4a6a", hair: "#5a3a22", hl: "bowl", h: .72, eye: "#3a2a1a", blush: true },
  agente: { coat: "#2c3038", pants: "#2c3038", shirt: "#d8d8d8", hair: "#2a2a2a", hl: "side", h: 1.05, eye: "#1a1a1a" },
  // Buscando (2018): referencias, no copias
  padre: { coat: "#6a7a90", pants: "#3a3a44", shirt: "#d8d8d8", hair: "#141414", hl: "side", h: 1, skin: "#d8a880", eye: "#1a1410" },
  // El pianista (2002): referencias, no copias
  szpilman: { coat: "#26262c", lap: "#16161a", shirt: "#ecebe6", tie: "#4a2a2a", pants: "#26262c", hair: "#1a1410", hl: "part", h: 1, eye: "#2a2018" },
  szpilmanFlaco: { coat: "#4a4238", pants: "#3a342c", hair: "#1a1410", hl: "part", h: 1, beard: "#9a7458", skin: "#d8b098", eye: "#2a2018" },
  oficial: { coat: "#5a6050", lap: "#4a5042", shirt: "#c8c4b0", pants: "#4a5042", hair: "#8a6a40", hl: "side", h: 1.05, cap: "#4a5042", eye: "#4a6a8a" },
  // Jumanji (1995): referencias, no copias
  alanNino: { coat: "#2a4a7a", pants: "#3a3a4a", shirt: "#e8e2d0", hair: "#6a4426", hl: "side", h: .62, blush: true, eye: "#3a2a1e" },
  alanBarba: { coat: "#7a8a4a", pants: "#6a5a3a", hair: "#7a5030", hl: "side", h: 1, long: true, beard: "#8a5a34", brow: "#2a1a10", eye: "#3a2a1e" },
  judy: { coat: "#7a2a3a", pants: "#2a2a3a", hair: "#c89050", hl: "bangs", h: .66, long: true, blush: true, eye: "#3a5a7a" },
  peter: { coat: "#3a6a4a", pants: "#4a4a5a", hair: "#a84a20", hl: "bowl", h: .58, blush: true, eye: "#3a2a1e" },
  sam: { coat: "#d8d2c0", pants: "#c8c2b0", shirt: "#e8e2d0", hair: "#5a3a22", hl: "side", h: 1, mustache: "#4a2e1a", eye: "#3a4a5a" },
  director: { coat: "#4a5a7a", pants: "#3a3a44", hair: "#3a2a1a", hl: "side", h: 1.02, eye: "#3a5a7a" },
  // El viaje de Chihiro (2001): referencias, no copias
  chihiro: { coat: "#a8d0a0", pants: "#e8a0b0", hair: "#3a2414", hl: "part", h: .62, blush: true, eye: "#2a1a10", long: true },
  papa: { coat: "#e4dcc4", pants: "#6a6e78", shirt: "#f4f0e4", hair: "#2a1e14", hl: "side", h: 1.04, glasses: true },
  mama: { coat: "#b89a6a", pants: "#d8c8a8", hair: "#4a2e1a", hl: "part", h: .96, long: true, lip: "#a04040" },
  bruja: { coat: "#2a3a7a", pants: "#2a3a7a", hair: "#e8e6e0", hl: "part", h: .9, dress: true, lip: "#c03040", skin: SK.pale, blush: true, brow: "#bdb8b0", eye: "#3a2a5a" },
  // Oxígeno (2021): referencias, no copias
  liz: { coat: "#c8d4dc", pants: "#b8c4cc", shirt: "#dfe8ee", hair: "#c8a46a", hl: "part", h: .95, long: true, skin: SK.pale, eye: "#3a5a7a", lip: "#b86a6a" },
  lizLab: { coat: "#f2f2ee", lap: "#e2e2dc", shirt: "#c8d4dc", pants: "#5a6070", hair: "#c8a46a", hl: "part", h: .95, long: true, skin: SK.pale, eye: "#3a5a7a", lip: "#b86a6a" },
  actrizA: { coat: "#2a2a3a", pants: "#2a2a3a", hair: "#4a2e1a", hl: "part", h: .95, long: true, eye: "#3a2a1e", lip: "#a04050" },
  actrizB: { coat: "#3a3a40", pants: "#1e1e22", hair: "#1a1410", hl: "part", h: .95, long: true, skin: SK.pale, eye: "#3a4a5a" },
  // Whiplash (2014): referencias, no copias
  andrew: { coat: "#e6e1d6", pants: "#2a2c34", shirt: "#e6e1d6", hair: "#2a1c14", hl: "side", h: .98, eye: "#2a2018" },
  fletcher: { coat: "#18181c", pants: "#18181c", hair: "#c99a78", hl: "none", h: 1.02, skin: "#d8a888", angry: true, brow: "#6a5a4a", eye: "#3a3a3a" },
  saxofonista: { coat: "#3a3048", lap: "#2a2234", shirt: "#f0ece0", tie: "#8a2a2a", pants: "#3a3048", hair: "#141010", hl: "side", h: 1, skin: "#7a4e34", eye: "#1a1410" },
  bateristaViejo: { coat: "#4a4038", lap: "#3a3028", shirt: "#ece6d4", tie: "#2a2a2a", pants: "#3a3028", hair: "#1a1410", hl: "receding", h: 1.02, skin: "#6a4430", mustache: "#1a1410", eye: "#1a1410" },
  musicoA: { coat: "#ece8de", pants: "#1e1e22", hair: "#3a2a1c", hl: "side", h: 1, eye: "#2a2018" },
  musicoB: { coat: "#26262c", pants: "#1e1e22", hair: "#141010", hl: "part", h: .97, long: true, eye: "#2a2018" },
  musicoC: { coat: "#5a6070", pants: "#2a2a30", hair: "#6a4a2a", hl: "receding", h: 1.03, glasses: true, skin: "#a8744e" },
};

export function persona(kind, opciones) { return AJUSTES.personajes === "v1" ? personaV1(kind) : personaV2(kind, KINDS[kind], opciones); }
export function personaV1(kind) {
  const P = KINDS[kind], s = P.h, g = new THREE.Group();
  const hairM = mat(0xffffff, { map: plain(P.hair) }), skinM = mat(0xffffff, { map: plain(P.skin || SK.a) });
  const faces = { neutral: face(P, "neutral"), smile: face(P, "smile"), grin: face(P, "grin"), closed: face(P, "closed"), shock: face(P, "shock"), love: face(P, "love") };
  const faceM = mat(0xffffff, { map: faces.neutral });
  const coatM = mat(0xffffff, { map: cloth(P.coat) });
  const frontM = mat(0xffffff, { map: cloth(P.coat, { lapels: P.lap, shirt: P.shirt, tie: P.tie, sweaterMark: P.sweater, collar: P.dress ? "#ffffff" : null }) });
  const pantsM = mat(0xffffff, { map: cloth(P.pants) });
  const hd = new THREE.Group(); g.add(hd);
  let headY;
  if (P.dress) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(.2, .46, .95, 8), mat(0xffffff, { map: cloth(P.coat) })); d.position.y = .88; g.add(d);
    const top = new THREE.Mesh(new THREE.BoxGeometry(.4, .34, .26), [coatM, coatM, coatM, coatM, frontM, coatM]); top.position.y = 1.4; g.add(top);
    box(g, .1, .45, .1, mat(0xf2f2f2), -.1, .2, 0); box(g, .1, .45, .1, mat(0xf2f2f2), .1, .2, 0);
    box(g, .14, .1, .2, mat(0x1a1a1a), -.1, .03, .03); box(g, .14, .1, .2, mat(0x1a1a1a), .1, .03, .03);
    headY = 1.58;
  } else {
    box(g, .17 * s, .8 * s, .19 * s, pantsM, -.11 * s, .4 * s, 0); box(g, .17 * s, .8 * s, .19 * s, pantsM, .11 * s, .4 * s, 0);
    box(g, .2 * s, .1 * s, .3 * s, mat(0x1a1410), -.11 * s, .05 * s, .05); box(g, .2 * s, .1 * s, .3 * s, mat(0x1a1410), .11 * s, .05 * s, .05);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(.54 * s, .74 * s, .3 * s), [coatM, coatM, coatM, coatM, frontM, coatM]);
    torso.position.y = 1.17 * s; g.add(torso);
    headY = 1.55 * s;
  }
  const armY = P.dress ? 1.32 : 1.18 * s, sh = P.dress ? .27 : .34 * s;
  const arm = x => { const a = new THREE.Group(); a.position.set(x, armY + .28 * s, 0); g.add(a);
    box(a, .14 * s, .6 * s, .15 * s, P.dress ? skinM : coatM, 0, -.3 * s, 0); box(a, .11 * s, .12 * s, .12 * s, skinM, 0, -.64 * s, 0); return a; };
  const aL = arm(-sh), aR = arm(sh);
  // cabeza tipo "caja con cara" (look de adaptación de cine en N64)
  const hs = P.dress || s < .8 ? .9 : 1;
  hd.position.y = headY;
  const head = new THREE.Mesh(new THREE.BoxGeometry(.34 * hs, .42 * hs, .34 * hs), [skinM, skinM, hairM, skinM, faceM, hairM]);
  head.position.y = .21 * hs; hd.add(head);
  box(hd, .36 * hs, .1 * hs, .36 * hs, hairM, 0, .44 * hs, 0);
  if (P.long) { box(hd, .4, .8, .1, hairM, 0, .05, -.2); box(hd, .05, .62, .3, hairM, -.195, .12, -.02); box(hd, .05, .62, .3, hairM, .195, .12, -.02); }
  if (P.hl === "bangs") { box(hd, .05, .36, .34, hairM, -.18 * hs, .22, 0); box(hd, .05, .36, .34, hairM, .18 * hs, .22, 0); box(hd, .36, .4, .06, hairM, 0, .22, -.18); }
  box(hd, .1 * hs, .08 * hs, .06, skinM, 0, .18 * hs, .19 * hs); // nariz
  if (P.curly) { box(hd, .46, .34, .44, hairM, 0, .4, -.04); box(hd, .08, .4, .36, hairM, -.21, .2, -.04); box(hd, .08, .4, .36, hairM, .21, .2, -.04); }
  if (P.cap) { const c = mat(0xffffff, { map: plain(P.cap) }); box(hd, .38, .1, .38, c, 0, .47, 0); box(hd, .3, .03, .16, c, 0, .44, .25); }
  if (P.suit) { const sm = mat(0xffffff, { map: cloth(P.coat) });
    box(g, .7, .5, .42, sm, 0, 1.2, -.02); box(g, .44, .4, .2, mat(0x8a8a80), 0, 1.25, -.3);
    box(g, .1, .06, .05, mat(0x000000, { emis: 0xff4020 }), -.12, 1.32, .2); box(g, .1, .06, .05, mat(0x000000, { emis: 0x40ff60 }), .12, 1.32, .2);
    const hel = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), mat(0xe8e6dc)); hel.position.y = .22; hd.add(hel);
    const vis = new THREE.Mesh(new THREE.CircleGeometry(.22, 10), mat(0x0c1218, { emis: 0x16222c })); vis.position.set(0, .22, .355); hd.add(vis);
    box(hd, .08, .08, .08, mat(0x000000, { emis: 0xfff4c0 }), .3, .32, .12);
    g.userData_visor = vis; }
  if (P.hat) { const hm = mat(0xffffff, { map: plain(P.hat) }); box(hd, .58, .04, .58, hm, 0, .47, 0); box(hd, .38, .2, .38, hm, 0, .58, 0); box(hd, .39, .05, .39, mat(0x6a4a2a), 0, .5, 0); }
  if (P.chef) { const w = mat(0xf7f7f2); box(hd, .38, .06, .38, w, 0, .48, 0); box(hd, .34, .32, .34, w, 0, .66, 0); }
  g.userData = { visor: g.userData_visor, armL: aL, armR: aR, head: hd, face: e => { faceM.uniforms.map.value = faces[e] || faces.neutral; } };
  return g;
}
export function sepia(obj, v = 1) {
  obj.traverse(o => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material];
    const cl = ms.map(m => { const c = m.clone(); Object.assign(c.uniforms, WORLD); c.uniforms.map = { value: m.uniforms.map.value }; c.uniforms.uSepia.value = v; return c; });
    o.material = Array.isArray(o.material) ? cl : cl[0]; } });
}

export function nieve(scene, n = 600, area = [40, 20, 40], size = 2.2) {
  const pos = new Float32Array(n * 3), base = [], R = rng(3);
  for (let i = 0; i < n; i++) base.push([R() * area[0] - area[0] / 2, R() * area[1], R() * area[2] - area[2] / 2, .6 + R() * .8]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: false, transparent: true, opacity: .85 })));
  return (t, speed = 1, center = [0, 0, 0]) => {
    for (let i = 0; i < n; i++) { const [x, y, z, v] = base[i];
      pos[i * 3] = center[0] + x + Math.sin(t * v + i) * .3 - t * .4 * speed; pos[i * 3 + 1] = ((y - t * 1.1 * v * speed) % area[1] + area[1]) % area[1]; pos[i * 3 + 2] = center[2] + z; }
    geo.attributes.position.needsUpdate = true;
  };
}

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const easeInOut = x => (x = clamp(x), x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const easeOut = x => 1 - (1 - clamp(x)) ** 3;
export const easeOutBack = (x, s = 1.6) => (x = clamp(x) - 1, x * x * ((s + 1) * x + s) + 1);
export const lerp = (a, b, x) => a + (b - a) * x;
