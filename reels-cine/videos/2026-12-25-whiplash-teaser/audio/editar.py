"""Recorta pausas de la toma de ElevenLabs (voz_original.wav -> voz.wav; después atempo 1.07 con ffmpeg) y guarda el mapa de tiempos.
Pausas normales a 0,15 s; dramáticas (lista DRAMA, en segundos de la toma original) a 0,35 s."""
import wave, json, sys, numpy as np
D = sys.path[0]; SR = 48000
with wave.open(f"{D}/voz_original.wav") as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
fr = int(.02 * SR); rms = np.sqrt(np.convolve(v ** 2, np.ones(fr) / fr, "same"))
sil = rms < 10 ** (-42 / 20)
DRAMA = [2.0, 12.6, 23.0, 41.4, 55.5]       # tras "tocar", antes de Fletcher, antes de "por eso", antes de "fue así", antes de "Mándaselo"
gaps, i = [], 0
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]: j += 1
        if (j - i) / SR > .2 and i > 0 and j < len(sil): gaps.append((i, j))
        i = j
    else: i += 1
out, mapa, pos = [], [], 0
for a, b in gaps:
    t = (a + b) / 2 / SR
    keep = .35 if any(abs(t - d) < .6 for d in DRAMA) else .15
    k = int(keep * SR); ca, cb = a + k // 2, b - k // 2
    out.append(v[pos:ca]); mapa.append([pos / SR, ca / SR]); pos = cb
out.append(v[pos:]); mapa.append([pos / SR, len(v) / SR])
# empalmes con fundido de 8 ms
f = int(.008 * SR); r = out[0]
for s in out[1:]:
    x = np.linspace(0, 1, f); r = np.concatenate([r[:-f], r[-f:] * (1 - x) + s[:f] * x, s[f:]])
with wave.open(f"{D}/voz.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(r, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(mapa, open(f"{D}/mapa.json", "w"))
print(len(gaps), "pausas;", round(len(v) / SR, 2), "->", round(len(r) / SR, 2), "s")
