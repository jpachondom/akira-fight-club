// Tiempos MEDIDOS sobre audio/voz.wav (toma de ElevenLabs con las pausas recortadas, 49,0 s): palabras con Whisper, bordes con silencedetect.
// Cada fila es un subtítulo (máx. 3 palabras). *asteriscos* = palabra clave en amarillo. Sin imports del navegador: también lo lee render.sh para el audio.
export const VOZ = [
  [0.0, .58, "¿Cuál es la"], [.58, 1.12, "*falsa*?"], [1.31, 2.2, "Míralas *bien*."],
  [2.4, 3.68, "Con estas *estampillas*,"], [3.79, 4.7, "hay en juego"], [4.81, 5.95, "*medio* *millón* de"], [5.95, 6.62, "*dólares*."],
  [6.77, 7.4, "Pero lo difícil"], [7.4, 8.52, "no es encontrar"], [8.52, 9.28, "la *falsa*…"],
  [9.72, 10.56, "es saber cuál"], [10.56, 11.6, "de *ellos* *dos*…"], [11.86, 12.46, "*miente*."],
  [12.56, 13.42, "Juan estafa a"], [13.42, 14.1, "una cajera…"], [14.22, 15.1, "y lo *atrapan*."], [15.23, 15.98, "Un *policía* se"], [15.98, 16.5, "lo lleva."],
  [16.7, 17.44, "Pero *no* es"], [17.44, 18.08, "policía."], [18.2, 18.97, "Es Marcos:"], [19.1, 20.1, "*otro* estafador."],
  [20.21, 20.6, "Y en esta"], [20.6, 20.94, "ciudad,"], [20.94, 22.1, "*cualquiera* puede ser"], [22.1, 22.95, "el próximo."],
  [23.07, 25.1, "Esto es *Videoclub64*:"], [25.21, 26.36, "joyitas del cine."], [26.48, 26.95, "*Sígueme*."],
  [27.04, 28.04, "Marcos le propone"], [28.04, 28.86, "ser socios."], [29.0, 29.92, "Un solo *día*."],
  [30.04, 30.6, "Y ahí les"], [30.6, 31.42, "cae el *golpe*"], [31.42, 32.24, "de sus vidas:"], [32.37, 33.92, "venderle estampillas *falsas*"], [33.92, 34.97, "a un *millonario*."],
  [35.08, 35.8, "Pero el comprador"], [35.8, 36.24, "se va del"], [36.24, 37.5, "país… *mañana*."],
  [37.65, 38.28, "Así que Juan"], [38.28, 39.3, "tiene *horas* para"], [39.3, 40.02, "decidir…"], [40.22, 40.92, "si confía"], [40.92, 41.78, "en un *mentiroso*."],
  [41.88, 42.34, "Se llama:"], [42.34, 43.47, "*Nueve* *reinas*."], [43.62, 44.1, "Y está en"], [44.1, 44.74, "*Disney* *Plus*."],
  [44.94, 46.0, "¿En quién confiarías:"], [46.12, 46.76, "en *Juan*…"], [47.07, 47.86, "o en *Marcos*?"], [48.16, 48.95, "Y ahora *dime*…"],
];
export const PL = 48.95, DUR = 49.6;
// inicio de cada toma, en el orden de SH (escenas.js)
export const C = [0, 2.36, 4.72, 6.7, 9.54, 12.5, 14.16, 15.16, 16.6, 18.12, 20.14, 23.0, 25.14, 26.98, 29.96, 32.3, 35.02, 37.58, 39.28, 41.82, 44.88, 46.06, 46.98, 48.06];
const rango = (a, b, p) => { const r = []; for (let x = a; x < b; x += p) r.push(x); return r; };
export const SFX = [
  [0, "impact"], [.1, "page"], [1.4, "tick"], ...C.slice(1).map(c => [c - .08, "whoosh"]),
  [2.5, "page"], [2.9, "pop"], [4.75, "door"], [5.1, "impact"], ...rango(5.2, 6.6, .3).map(x => [x, "page"]),
  [7.6, "riser"], [9.54, "impact"], [9.54, "axe"], [11.0, "tick"], [11.88, "impact"],
  [12.6, "beep"], [13.2, "page"], [14.16, "slap"], [14.2, "impact"], [15.2, "steps"], [15.55, "pop"],
  [16.65, "wind"], [17.35, "clang"], [18.2, "pop"], [19.12, "tick"],
  [19.0, "riser"], [20.98, "impact"], [20.98, "axe"], [21.0, "drone"], [23.05, "steps"], [25.2, "pop"], [25.1, "steps"],
  [28.3, "slap"], [29.02, "pop"], [30.0, "chime"], [30.0, "steps"], [32.8, "tick"], [34.3, "heart"], [34.75, "heart"],
  ...rango(35.05, 37.4, .22).map(x => [x, "tick"]), [36.56, "impact"], [37.8, "heart"], [38.4, "heart"], [39.0, "heart"], [39.3, "wind"], [41.12, "impact"],
  [41.86, "impact"], [43.64, "pop"], [46.1, "pop"], [47.0, "pop"], [46.6, "riser"], [48.1, "page"],
];
