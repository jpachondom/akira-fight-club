// Personajes de Calibre (2018): referencias por ropa, peinado y objeto; no copian la cara de ningún actor. Caricatura estándar (la de Up): moldes `tipo` de GUIA_3D.md, sección 2.
import { KINDS } from "/estilo3d/n64.js";
import { RASGOS } from "/estilo3d/rasgos.js";
const F = (k, base, rasgos) => { KINDS[k] = base; RASGOS[k] = rasgos; };
// Vaughn: el que va a ser papá. Rubio arena corto, barba de días, suéter crema y parka verde.
F("vaughn", { coat: "#d8ccb0", pants: "#4a5468", hair: "#b08a52", brow: "#8a6638", hl: "side", h: 1.0, skin: "#e6b896", eye: "#3f6a8a" },
  { tipo: "flaco", ropa: "sueter", manga: "#5d6b42", capas: [{ color: "#5d6b42", cuello: "#4a5634", largo: .66, grosor: .032 }], zapato: "#4a3220", bota: true, pelo: { estilo: "lado", alto: .055, ruido: .012 }, cara: { sombraBarba: .5, gesto: -.6 } });
// Marcus: el amigo seguro. Pelo oscuro hacia atrás, barba cerrada, camisa a cuadros y chaleco acolchado marrón.
F("marcus", { coat: "#94443a", pants: "#3a3630", hair: "#2a1c14", hl: "side", h: 1.03, skin: "#d8a27c", eye: "#2a1c12" },
  { tipo: "fuerte", ropa: "camisa", manga: "#94443a", capas: [{ color: "#7a5a36", cuello: "#4a3622", largo: .80, grosor: .04, acolchado: true }], zapato: "#2a1e16", bota: true, barba: "#33221a", barbaLargo: .008, pelo: { estilo: "tupe", alto: .07 }, cara: { cejon: 1.2 } });
// El pueblo
F("jefe", { coat: "#6e6450", lap: "#5a5040", shirt: "#c8cdb8", pants: "#4a4438", hair: "#a05a30", hl: "receding", h: 1.04, skin: "#e2ac8a", eye: "#4a6a6a" },
  { tipo: "hombre", ropa: "traje", tie: "#4a5a3a", barba: "#a8623a", barbaLargo: .045, pelo: { estilo: "entradas", alto: .03 }, cara: { edad: .6, pomulos: .6, cejon: 1.2 } });
F("abuelo", { coat: "#5a6672", pants: "#4a4238", hair: "#d8d4ca", brow: "#c8c2b6", hl: "receding", h: .95, skin: "#e4b094", eye: "#4a5a6a" },
  { tipo: "viejo", ropa: "sueter", capas: [{ color: "#7a6a4c", cuello: "#66583e", largo: .7 }], manga: "#7a6a4c", pelo: { estilo: "corona" }, cara: { edad: 1, nariz: 1.3 }, cuerpo: { panza: .5 }, bigote: "#d8d4ca", bigoteTam: 1.4 });
F("tabernera", { coat: "#7a3448", pants: "#2e2e38", hair: "#8a3a22", hl: "part", h: .95, long: true, skin: "#ecc0a4", eye: "#3a6a4a", lip: "#a03c40" },
  { tipo: "mujer", ropa: "camisa", delantal: "#cfc6ac", pelo: { estilo: "melena", alto: .06 }, cara: { edad: .3 } });
F("bruto", { coat: "#46586a", pants: "#2e3038", hair: "#c99a78", hl: "none", h: 1.06, skin: "#dda488", brow: "#6a4a34", angry: true, eye: "#3a4a5a" },
  { tipo: "fuerte", ropa: "liso", pelo: { estilo: "calvo" }, cara: { sombraBarba: .5, cejon: 1.6 }, cuerpo: { panza: .5 } });
F("joven", { coat: "#c89038", pants: "#36424e", hair: "#4a3020", hl: "side", h: .99, skin: "#e2b090", eye: "#3a3a2a", cap: "#3e5648" },
  { tipo: "flaco", ropa: "liso", capas: [{ color: "#3e4a56", cuello: "#2e3842", largo: .74 }], manga: "#3e4a56", capVisera: "#33473b", cara: { sombraBarba: .25 } });
F("vecina", { coat: "#4e6a5c", pants: "#4a4048", hair: "#cfcac0", hl: "bangs", h: .92, long: true, skin: "#e8bca0", eye: "#4a5a6a", brow: "#a8a298" },
  { tipo: "viejita", ropa: "sueter", fem: true, bufanda: "#8a3a3a", pelo: { estilo: "melena", g: .05 }, cara: { edad: .8 }, glasses: "redondo", montura: "#5a4a30" });
