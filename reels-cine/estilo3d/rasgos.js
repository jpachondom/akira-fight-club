// Rasgos v2 por personaje: lo que hace reconocible la referencia (silueta, pelo, ropa y un objeto), sin copiar la cara de ningún actor.
// Se suma a la ficha de KINDS (n64.js). Campos y valores: GUIA_3D.md.
const chaquetaAbierta = (color, o = {}) => ({ color, cuello: color, ...o });
export const RASGOS = {
  // El resplandor
  escritor: { ropa: "camisa", coat: "#4a5a3e", capas: [chaquetaAbierta("#7a2428", { solapa: "#5e1a1e" })], manga: "#7a2428", pants: "#3a4460", pelo: { estilo: "entradas", alto: .035, ruido: .014 }, cara: { edad: .4, sombraBarba: .4, cejon: 1.3, ceja: 2.4, pomulos: .5, menton: .9, boca: 1.2 } },
  esposa: { ropa: "camisa", capas: [chaquetaAbierta("#5a7aa8", { largo: .62 })], coat: "#c8a05a", manga: "#5a7aa8", cara: { ojo: 1.3, ancho: .93, mandibula: .8 } },
  nino: { pelo: { estilo: "tazon" }, ropa: "sueter" },
  gemela: { faja: "#e8a0b8", lazo: "#e8a0b8", mangaCorta: true, pelo: { estilo: "flequillo", borde: [[0, .315], [36, .305], [52, .2], [66, .02], [180, -.02]] }, moñoX: .11, moño: "#8ab8e0", moñoY: .40, moñoZ: .12, calceta: "#f2f0ea", cara: { ojo: 1.15, mirada: 0, mandibula: .88 }, blush: false },
  cocinero: { cara: { edad: .45 }, cuerpo: { panza: .5 } },
  // Alien / espacio
  capitan: { ropa: "mono", cara: { sombraBarba: .45 }, barba: "#4a3420" }, oficial: { ropa: "uniforme", capTipo: "militar", cara: { mandibula: 1.06 }, bota: true, zapato: "#141210", boton: "#a8a898" },
  kane: { ropa: "mono" }, piloto: { ropa: "mono" }, mecanico: { ropa: "mono", cuerpo: { hombros: 1.1 } }, tecnico: { ropa: "mono", insignia: "#e8d8a0" }, cientifico: { ropa: "mono", coat: "#d8d6ca" },
  astronauta: { guante: "#b8b4a6", bota: true, zapato: "#8a877c", cuerpo: { brazo: 1.4, pierna: 1.32, hombros: 1.08 } },
  // Glass Onion
  detective: { ropa: "traje", panuelo: "#d87a3a", tie: null, cinta: "#3a5a8a", pelo: { estilo: "lado" }, cara: { edad: .4 } },
  // Interestelar
  granjero: { ropa: "camisa", coat: "#7a8698", capas: [chaquetaAbierta("#8a6a44", { cuello: "#d8c49a" })], manga: "#8a6a44", pelo: { estilo: "revuelto", ruido: .016 }, cara: { sombraBarba: .5, pomulos: .5, edad: .25, mandibula: 1.04 } },
  hija: { ropa: "camisa", coat: "#8a5a4a", capas: [chaquetaAbierta("#7a8a5a")], manga: "#7a8a5a", cara: { pecas: true } },
  profesor: { pelo: { estilo: "corona" }, cara: { edad: .9 } },
  // Volver al futuro
  marty: { ropa: "camisa", coat: "#9ab0cc", manga: "#5a7eae", capas: [chaquetaAbierta("#5a7eae", { grosor: .014, largo: .72, cuello: "#5a7eae" }), chaquetaAbierta("#d0382a", { grosor: .042, largo: .82, acolchado: true, cuello: "#d0382a" })], pants: "#6a84b0", zapato: "#e8e4dc", pelo: { estilo: "tupe", alto: .07 }, cara: { ojo: 1.12, mandibula: .92 } },
  lorraine: { pelo: { estilo: "melena" }, sinManga: true, faja: "#c86a88", vuelo: 1.2, moño: "#f0c0d0", moñoY: .44, moñoZ: .08 },
  george: { ropa: "traje", coat: "#e4dcc0", lap: "#cfc6a6", tie: "#2a2a2a", glasses: true, pelo: { estilo: "tupe", alto: .05, delante: .02 }, cuerpo: { hombros: .92 }, cara: { ancho: .94, menton: 1 } },
  doc: { coat: "#ecece4", ropa: "camisa", capas: [chaquetaAbierta("#f0efe8", { largo: .40 })], manga: "#f0efe8", hair: "#f0eee6", brow: "#d8d6ce", pelo: { estilo: "entradas", g: .03, alto: .03, ruido: .015, mechones: 26, punta: .11 }, cara: { edad: .8, ojo: 1.3, ceja: 2.2 } },
  // Up
  carl: { ropa: "traje", tie: null, moñito: true, coat: "#5c4a3e", lap: "#483a30", pants: "#3c3a40", hair: "#f2f0ea", brow: "#e4e0d8", skin: "#eab896", zapato: "#2a1c14", gafaY: .205, cara: { toon: true, cuadro: 3.6, techo: 1.14, mandibula: 1.42, ancho: 1.16, menton: 0, bulbo: .062, edad: .7, ceja: 3.6, cejaY: -1, boca: 1.35, bocaY: 54, gesto: -1.6, ojo: .72, sep: 10.5, parpado: .55, oreja: 1.45 }, pelo: { estilo: "corto", alto: .05, g: .036, delante: .02, borde: [[0, .365], [36, .365], [52, .32], [66, .22], [82, .24], [100, .22], [120, .1], [180, .05]] }, lente: .056, lenteX: .066, grosorLente: .013, cuerpo: { tam: 1.08, cabeza: 1.36, torso: .80, ancho: 1.36, fondo: 1.4, piernas: .62, hombros: 1.0, brazos: .84, brazo: 1.25, pierna: 1.2, mano: 1.6, pie: 1.55, panza: .35 } },
  carlJoven: { skin: "#eab896", gafaY: .205, cara: { toon: true, cuadro: 3.2, techo: 1.1, mandibula: 1.25, ancho: 1.08, menton: .2, bulbo: .048, ceja: 3, ojo: .78, sep: 10.5, boca: 1.1, gesto: 1.5, oreja: 1.3 }, grosorLente: .011, lente: .05, lenteX: .062, pelo: { estilo: "tupe", alto: .06 }, cuerpo: { cabeza: 1.25, ancho: 1.16, piernas: .84, torso: .9 } },
  ellie: { pelo: { estilo: "melena", ruido: .04, g: .07, alto: .07 }, vuelo: 1.15, sinManga: true, skin: "#f0c0a0", cara: { toon: true, ojo: 1.0, pecas: true, bulbo: .026, gesto: 2 }, cuerpo: { cabeza: 1.24, piernas: .86, torso: .88, ancho: 1.0 } }, ellieVieja: { pelo: { estilo: "estirado", mono: .1, g: .03 }, cara: { toon: true, edad: .8, ojo: .8, bulbo: .034, gesto: 2 }, glasses: "redondo", montura: "#a88a50", cuerpo: { cabeza: 1.26, ancho: 1.2, piernas: .8, torso: .86 } },
  ellieNina: { capTipo: "piloto", pelo: { estilo: "melena", ruido: .09, g: .09 }, ropa: "overol", coat: "#d8b060", pants: "#4a6aa8", skin: "#f0c0a0", cara: { toon: true, pecas: true, ojo: 1.1, boca: 1.35, gesto: 2.5, bulbo: .026, ancho: 1.1 }, cuerpo: { tam: 1.05, cabeza: 1.45, piernas: .78, torso: .86, ancho: 1.05 } },
  russell: { ropa: "camisa", short: true, panuelo: "#e06a28", banda: "#7a4a24", mochila: "#5a6a3a", rollo: "#c84a30", coat: "#f0c040", pants: "#6a4a2a", cap: "#e8c050", capVisera: "#c89a34", insignia: "#d84028", calceta: "#c8a868", mangaCorta: true, tie: null, skin: "#e8b488", cara: { toon: true, cuadro: 2.1, ancho: 1.2, mandibula: 1.5, menton: 0, ojo: .74, sep: 9.5, ojoY: 34, bulbo: .03, boca: .9, gesto: 2, ceja: 2.2 }, cuerpo: { tam: 1.12, cabeza: 1.38, panza: 1.3, ancho: 1.34, fondo: 1.4, torso: .88, piernas: .66, brazo: 1.45, pierna: 1.35, brazos: .84, mano: 1.4, pie: 1.45, hombros: .92 } },
  // Klaus
  cartero: { ropa: "uniforme", cara: { toon: true, ancho: .88, mandibula: .72, nariz: 3, menton: 1, ojo: .9, gesto: 1 }, capTipo: "militar", cuerpo: { cabeza: 1.2, hombros: .84, cintura: .8, pierna: .8, brazo: .8, piernas: 1.08, brazos: 1.08, torso: .9, ancho: .9 }, bufanda: "#b83a30" },
  vecinoA: { cuerpo: { panza: 1.2, hombros: 1.15, ancho: 1.45, fondo: 1.4, piernas: .6, brazo: 1.5, mano: 1.8 }, bigoteTam: 1.9, cara: { toon: true, bulbo: .06, ojo: .7, mandibula: 1.15 }, ropa: "overol", coat: "#a04a3a" }, vecinoB: { barbaLargo: .12, cuerpo: { hombros: 1.2 }, cara: { nariz: 1.6 }, bufanda: "#34404a" },
  vecinaA: { cara: { nariz: 1.5 }, delantal: "#d8c8a8" }, vecinaB: { cara: { nariz: 1.4, ancho: .9 }, bufanda: "#2c3a44" },
  // E.T.
  ninoET: { ropa: "sueter", capas: [{ color: "#d0402c", cuello: "#b83424", grosor: .022 }], coat: "#8a9ab0", manga: "#d0402c", pelo: { estilo: "tazon", ruido: .014 } }, agente: { ropa: "traje", tie: "#1a1a1a", lap: "#22262e", glasses: true, lente: .042, cara: { mandibula: 1.12 } },
  // Buscando / El pianista
  padre: { ropa: "camisa", glasses: true, cara: { sombraBarba: .3, edad: .25 } },
  szpilman: { pelo: { estilo: "lado", alto: .04 }, cara: { nariz: 1.6, ancho: .92, pomulos: .4, mandibula: .92 } },
  szpilmanFlaco: { ropa: "camisa", coat: "#6a6050", capas: [chaquetaAbierta("#3e382e", { largo: .42, grosor: .03 })], manga: "#3e382e", barba: "#2a2018", barbaLargo: .06, pelo: { estilo: "selva", ruido: .03 }, cara: { nariz: 1.6, ancho: .9, pomulos: 1.2, edad: .5, mandibula: .88 }, cuerpo: { hombros: .92, cintura: .85 }, bufanda: "#6a5a48" },
  // Jumanji
  alanNino: { ropa: "traje", tie: "#7a2430", lap: "#22406a" }, alanBarba: { fem: false, ropa: "liso", coat: "#6f7a3e", sinManga: true, barba: "#7a4a28", barbaLargo: .10, pelo: { estilo: "selva" }, cara: { ojo: 1.2, nariz: 1.3, ceja: 2.4 }, capas: [{ color: "#8a6a3a", largo: .8, grosor: .03 }] },
  judy: { ropa: "sueter", pelo: { estilo: "largo", borde: [[0, .31], [36, .30], [52, .18], [68, -.08], [110, -.16], [180, -.2]] } }, peter: { cara: { pecas: true }, ropa: "sueter" }, sam: { ropa: "camisa", hat: "#c8b088", bigoteTam: 1.5, bota: true, cara: { edad: .4, mandibula: 1.1 } },
  // El viaje de Chihiro
  chihiro: { coat: "#f4f4ee", ropa: "liso", raya: "#5aa06a", mangaCorta: true, manga: "#f4f4ee", short: true, pants: "#e07a8a", zapato: "#e8c040", pelo: { estilo: "raya", cola: .34, liga: "#a050a0", borde: [[0, .35], [20, .315], [45, .25], [65, .16], [80, .14], [100, .12], [180, .04]] }, cara: { toon: true, ojo: .92, bulbo: .016, boca: .7, ancho: 1.12, mandibula: 1.15 }, cuerpo: { tam: 1.08, cabeza: 1.3, brazo: .8, pierna: .8, piernas: .95, torso: .9, ancho: .98, mano: 1.1, pie: 1.4 } },
  bruja: { dress: true, vuelo: 1.35, coat: "#2c3c8a", ruedo: "#d8b040", lazo: null, faja: "#d8b040", cuelloBlanco: "#f0ead8", aros: "#48b0d0", pelo: { estilo: "estirado", mono: .19 }, cara: { toon: true, bulbo: .066, ancho: 1.2, mandibula: 1.5, cuadro: 2.6, ojo: 1.25, edad: 1, ceja: 2.4, boca: 1.6, bocaY: 54, sep: 12.5 }, cuerpo: { cabeza: 2.0, ancho: 1.35, fondo: 1.4, torso: .74, piernas: .7, mano: 1.5 }, marca: (g, px) => px("#5a3028", 23, 12, 2, 2) },
  papa: { ropa: "camisa",  cuerpo: { panza: .8, hombros: 1.12 }, cara: { mandibula: 1.2 } }, mama: { pelo: { estilo: "melena" }, aros: "#d8b040" },
  // Oxígeno
  liz: { ropa: "liso", cara: { pomulos: .4 } }, lizLab: { capas: [chaquetaAbierta("#f4f4f0", { largo: .46 })], coat: "#a8bcc8", manga: "#f4f4f0", ropa: "camisa" },
  // Whiplash
  andrew: { ropa: "liso", coat: "#e4dfd4", pelo: { estilo: "rizos", g: .034, ruido: .022, alto: .035, borde: [[0, .335], [30, .34], [55, .28], [75, .19], [95, .2], [115, .08], [180, .04]] }, mangaCorta: true, cara: { sep: 10.2, mandibula: .95, nariz: 1.1, ojo: 1.08 }, cuerpo: { hombros: .95 }, pants: "#2c3346",  },
  fletcher: { ropa: "liso", angry: true, mangaCorta: true, coat: "#15151a", pants: "#1a1a20", cara: { edad: .85, pomulos: 1.4, cejon: 1.8, mandibula: 1.05, menton: 1, nariz: 1.35, ceja: 1.3, ancho: .97, oreja: 1.2 }, cuerpo: { hombros: 1.14, brazo: 1.35, pecho: 1.12, cintura: .9, mano: 1.25 }, pelo: { estilo: "calvo" } },
  saxofonista: { pelo: { estilo: "corto" }, cuerpo: { panza: .4 } }, bateristaViejo: { cara: { edad: .4 } },
  mesero: { ropa: "traje" }, ingeniero: { ropa: "camisa" },
};
