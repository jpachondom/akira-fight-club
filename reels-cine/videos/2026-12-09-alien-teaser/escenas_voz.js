// Versión con voz (ElevenLabs, David) — remapea la línea de tiempo original (58 s) a la voz (~71 s).
import { build as buildBase, HOOKS } from "./escenas.js";
export { HOOKS };
// [tiempo voz, tiempo escena original]
const A = [[0, 0], [6.09, 3], [13.76, 8], [18.91, 13], [25.89, 19], [29.28, 23], [33.58, 28], [38.01, 33], [40.23, 36],
  [48.35, 42], [55.47, 47], [60.64, 50], [63.76, 52], [69.75, 56], [72, 58.1]];
const map = (t, i, o) => { if (t <= A[0][i]) return t - A[0][i] + A[0][o];
  for (let k = 1; k < A.length; k++) if (t <= A[k][i]) { const [a, b] = [A[k - 1], A[k]]; return a[o] + (t - a[i]) * (b[o] - a[o]) / (b[i] - a[i]); }
  return t - A[A.length - 1][i] + A[A.length - 1][o]; };
const toScene = t => map(t, 0, 1), toVoice = t => map(t, 1, 0);
const SUBS = await (await fetch(new URL("./audio/subs.json", import.meta.url))).json();
// Solo golpes puntuales; sin viento, drone, tecleo, ticks ni whoosh (sonaban a "radio mala").
const KEEP = new Set(["impact", "axe"]);
export function build(THREE, hook = "H1") {
  const f = buildBase(THREE, hook);
  return {
    dur: 72,
    voice: new URL("./audio/voz.wav", import.meta.url).pathname,
    titles: f.titles.map(x => ({ ...x, t0: x.t0 < 0 ? x.t0 : toVoice(x.t0), t1: toVoice(x.t1), ...(x.selloT ? { selloT: toVoice(x.selloT) } : {}) })),
    subs: SUBS,
    sfx: f.sfx.filter(([, k]) => KEEP.has(k)).map(([t, k]) => [toVoice(t), k]),
    update(t) { return f.update(Math.min(toScene(t), 58.09)); },
  };
}
