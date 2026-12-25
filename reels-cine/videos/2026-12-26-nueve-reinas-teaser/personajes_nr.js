// Personajes de Nueve reinas en la caricatura estándar (GUIA_3D.md, sección 2): cada uno parte de un molde (`tipo`) y su ficha exagera la diferencia.
// Referencias por ropa, peinado y objetos; sin copiar la cara de los actores.
import { KINDS } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
const poli = (g, c, a, ...p) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.globalAlpha = 1; };
// candado grueso: mentón y comisuras, sin tapar la boca (lienzo de 64 × 64, boca en y = 53). El bigote va aparte, en volumen
const candado = c => g => { for (const s of [-1, 1]) poli(g, c, .95, [32 + s * 9, 48], [32 + s * 12.5, 48.5], [32 + s * 12.5, 56], [32 + s * 9.4, 57]); poli(g, c, .95, [19.5, 55], [23, 56], [27, 58.4], [32, 59], [37, 58.4], [41, 56], [44.5, 55], [43, 61], [39, 64], [25, 64], [21, 61]); };
Object.assign(KINDS, {
  marcos: { coat: "#3a3f4c", lap: "#2b2f3a", shirt: "#a9c4de", pants: "#2e323d", hair: "#2a211c", h: 1.02, skin: "#d9a67f", eye: "#4a6a7c" },
  juan: { coat: "#e9e4d6", pants: "#4c6488", hair: "#5a3c26", h: 1.0, skin: "#e6b794", eye: "#4a3422" },
  valeria: { coat: "#7c2f3c", lap: "#5e222d", shirt: "#f2eee4", pants: "#2c2a32", hair: "#43241a", h: .96, long: true, skin: "#e9bfa0", lip: "#a83c3e", eye: "#3a4a3a" },
  comprador: { coat: "#d9cdb0", lap: "#c4b692", shirt: "#f4f0e6", pants: "#cbbd9c", hair: "#c9c5bc", h: 1.0, skin: "#e0a583", brow: "#9a958c", eye: "#3a4a5a" },
  cajera: { coat: "#d2523c", pants: "#34384a", hair: "#2a1a12", h: .93, long: true, skin: "#dcaa84", eye: "#2a1a10", cap: "#c23c2c" },
  encargado: { coat: "#dcd6c6", pants: "#3a3a40", hair: "#1e1814", h: 1.02, skin: "#cb926b", tie: "#8a2c2a", mustache: "#1e1814", angry: true },
});
Object.assign(RASGOS, {
  marcos: { tipo: "hombre", ropa: "traje", tie: null, zapato: "#17120f", bigote: "#2c211b", bigoteTam: .85, pelo: { estilo: "estirado", g: .024, alto: .03, borde: [[0, .372], [22, .380], [42, .405], [58, .33], [74, .205], [88, .258], [105, .25], [125, .13], [180, .04]] }, cara: { parpado: .72, gesto: 1.8, bocaY: 53 }, cuerpo: { hombros: 1.08 }, marca: candado("#2c211b") },
  juan: { tipo: "flaco", ropa: "liso", capas: [{ color: "#b98d58", cuello: "#a87c48", largo: .72, grosor: .022 }], manga: "#b98d58", zapato: "#e4dfd2", pelo: { estilo: "corto", g: .034, alto: .075, ruido: .026, delante: .03, borde: [[0, .335], [20, .342], [38, .338], [58, .29], [74, .195], [88, .25], [105, .24], [125, .12], [180, .07]] } },
  valeria: { tipo: "mujer", ropa: "traje", tie: null, panuelo: "#e0c070", pelo: { estilo: "estirado", mono: .11, g: .026, alto: .035 }, aros: "#e0c070", cara: { gesto: -.6 } },
  comprador: { tipo: "ancho", ropa: "traje", tie: null, panuelo: "#a83434", pelo: { estilo: "entradas", g: .026, alto: .022 }, bigote: "#c9c5bc", bigoteTam: 1.5, glasses: "redondo", montura: "#a8843c", lente: .05, lenteX: .064, grosorLente: .009, gafaY: .207, cara: { edad: .7, gesto: -1 } },
  cajera: { tipo: "mujer", ropa: "camisa", capVisera: "#9c2c20", mangaCorta: true, delantal: "#f0c860", pelo: { estilo: "largo", cola: .3, liga: "#f0c860" } },
  encargado: { tipo: "ancho", ropa: "camisa", mangaCorta: true, pelo: { estilo: "lado" }, bigoteTam: 1.8 },
});
