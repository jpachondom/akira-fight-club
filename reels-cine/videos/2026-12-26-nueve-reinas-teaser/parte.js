// Un tramo del video, para renderizar varios a la vez: hook = "inicio_fin" en segundos (múltiplos de 1/30).
import { build as entero } from "./escenas.js";
export function build(THREE, hook) {
  const [a, b] = hook.split("_").map(Number), f = entero(THREE), m = x => x === undefined ? undefined : x - a;
  return { ...f, dur: b - a, sfx: [], voice: null, titles: f.titles.map(x => ({ ...x, t0: m(x.t0), t1: m(x.t1), ...(x.selloT === undefined ? {} : { selloT: m(x.selloT) }) })), subs: f.subs.map(([p, q, s]) => [m(p), m(q), s]), update: t => f.update(t + a) };
}
