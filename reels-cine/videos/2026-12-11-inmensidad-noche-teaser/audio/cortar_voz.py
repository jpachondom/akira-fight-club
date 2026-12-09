# Corta la voz completa del usuario en clips por frase y acorta las pausas internas a 0,4 s como máximo.
# Uso: python3 cortar_voz.py <voz.mp3> <carpeta_salida>
import subprocess, sys, wave, numpy as np
src, out = sys.argv[1], sys.argv[2]; SR = 48000
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", src, "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
SPANS = {**{f"seg{k:02d}": v for k, v in enumerate([(0.0, 6.79), (7.86, 16.44), (17.18, 24.66), (25.48, 32.19), (33.04, 38.46), (39.33, 45.98), (46.63, 51.21),
          (52.17, 58.17), (58.8, 61.47), (62.48, 66.1), (66.96, 69.23), (70.07, 75.34)])}, "cta": (76.14, 80.17), "seg12": (81.01, 83.069)}
def compress_pauses(y, maxgap=.4, thr=10 ** (-42 / 20), win=.02):
    w = int(win * SR); n = len(y) // w
    loud = np.array([np.sqrt(np.mean(y[i * w:(i + 1) * w] ** 2)) > thr for i in range(n)])
    keep, run = np.ones(n, bool), 0
    for i in range(n):
        run = run + 1 if not loud[i] else 0
        if run * win > maxgap: keep[i] = False
    return np.concatenate([y[i * w:(i + 1) * w] for i in range(n) if keep[i]] + [y[n * w:]])
for name, (a, b) in SPANS.items():
    y = x[int(max(0, a - .06) * SR): int(min(len(x) / SR, b + .12) * SR)].copy()
    f = int(.03 * SR); y[:f] *= np.linspace(0, 1, f); g = int(.08 * SR); y[-g:] *= np.linspace(1, 0, g)
    y = compress_pauses(y)
    with wave.open(f"{out}/{name}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print(name, round(len(y) / SR, 2))
