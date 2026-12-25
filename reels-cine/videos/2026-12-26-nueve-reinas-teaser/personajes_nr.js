// Personajes de Nueve reinas: referencias por ropa, peinado y objetos; sin copiar la cara de los actores.
// OJO: fichas anteriores al estándar de caricatura (GUIA_3D.md, sección 2). Falta `tipo`; se rehacen cuando llegue la voz.
import { KINDS } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
const poli = (g, c, a, ...p) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.globalAlpha = 1; };
// candado: bigote fino, comisuras y mentón (lienzo de 64 × 64, boca en y = 51)
const candado = c => g => { poli(g, c, .92, [24, 47.6], [32, 45.6], [40, 47.6], [42, 52], [39.6, 51], [38, 48.9], [32, 47.9], [26, 48.9], [24.4, 51], [22, 52]); poli(g, c, .92, [22, 51], [24.6, 51], [26.5, 55.5], [32, 56.5], [37.5, 55.5], [39.4, 51], [42, 51], [40.5, 59], [36, 63], [28, 63], [23.5, 59]); };
const K = {
  marcos: { coat: "#3a3f4c", lap: "#2b2f3a", shirt: "#a9c4de", pants: "#2e323d", hair: "#2a211c", h: 1.04, skin: "#d6a27c", eye: "#4a6a7c" },
  juan: { coat: "#e9e4d6", pants: "#4c6488", hair: "#5a3c26", h: 1.0, skin: "#e2b390", eye: "#4a3422" },
  valeria: { coat: "#7c2f3c", lap: "#5e222d", shirt: "#f2eee4", pants: "#2c2a32", hair: "#43241a", h: .96, long: true, skin: "#e6bb9c", lip: "#a83c3e", eye: "#3a4a3a" },
  comprador: { coat: "#d9cdb0", lap: "#c4b692", shirt: "#f4f0e6", pants: "#cbbd9c", hair: "#c9c5bc", h: 1.0, skin: "#dc9f7c", brow: "#9a958c", eye: "#3a4a5a" },
  cajera: { coat: "#d2523c", pants: "#34384a", hair: "#2a1a12", h: .93, long: true, skin: "#d9a680", eye: "#2a1a10", cap: "#c23c2c" },
  encargado: { coat: "#dcd6c6", pants: "#3a3a40", hair: "#1e1814", h: 1.05, skin: "#c98f68", tie: "#8a2c2a", mustache: "#1e1814", angry: true },
};
const R = {
  marcos: { ropa: "traje", tie: null, zapato: "#17120f", pelo: { estilo: "estirado", g: .02, alto: .024, borde: [[0, .372], [22, .378], [42, .40], [58, .33], [74, .205], [88, .258], [105, .25], [125, .13], [180, .04]] }, cara: { cuadro: 2.5, mandibula: 1.03, menton: .7, nariz: 1.45, cejon: 1.2, ceja: 2.1, sep: 10.2, edad: .4, sombraBarba: .35, gesto: 1.3, pomulos: .5 }, cuerpo: { cabeza: 1.12, hombros: 1.13, pecho: 1.06, cintura: .98, brazo: 1.22, mano: 1.2 }, marca: candado("#2c211b") },
  juan: { ropa: "liso", capas: [{ color: "#b98d58", cuello: "#a87c48", largo: .72, grosor: .022 }], manga: "#b98d58", zapato: "#e4dfd2", pelo: { estilo: "corto", g: .026, alto: .05, ruido: .02, delante: .018, borde: [[0, .335], [20, .342], [38, .338], [58, .29], [74, .195], [88, .25], [105, .24], [125, .12], [180, .07]] }, cara: { cuadro: 2.15, ancho: 1.02, mandibula: .92, menton: .25, nariz: .95, cejon: .3, ceja: 1.5, ojo: 1.16, sep: 10.8, gesto: .8, sombraBarba: .14 }, cuerpo: { cabeza: 1.14, hombros: .95, brazo: 1.05, piernas: .97 } },
  valeria: { ropa: "traje", tie: null, panuelo: "#e0c070", pelo: { estilo: "estirado", mono: .085, g: .022, alto: .03 }, insignia: "#e0c070", cara: { ojo: 1.18, ancho: .95, ceja: 1.3, nariz: .85 }, aros: "#e0c070" },
  comprador: { ropa: "traje", tie: null, panuelo: "#a83434", pelo: { estilo: "entradas", g: .024, alto: .02 }, bigote: "#c9c5bc", bigoteTam: 1.15, glasses: "redondo", montura: "#a8843c", cara: { cuadro: 3.7, ancho: 1.04, mandibula: 1.24, menton: .2, nariz: 1.5, edad: .75 }, cuerpo: { panza: 1.05, ancho: 1.2, fondo: 1.22, piernas: .88, hombros: 1.06, mano: 1.25 } },
  cajera: { ropa: "camisa", capVisera: "#9c2c20", mangaCorta: true, delantal: "#f0c860", pelo: { estilo: "largo", cola: .3, liga: "#f0c860" }, cara: { ojo: 1.12, ceja: 1.4 } },
  encargado: { ropa: "camisa", mangaCorta: true, pelo: { estilo: "lado" }, bigoteTam: 1.4, cara: { mandibula: 1.2, ancho: 1.06, cejon: 1.3, ceja: 2.4 }, cuerpo: { panza: .9, hombros: 1.12, brazo: 1.3 } },
};
Object.assign(KINDS, K); Object.assign(RASGOS, R);
