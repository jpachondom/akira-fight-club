"""Recorta las pausas de la toma de ElevenLabs (voz_original.mp3 → voz.wav, mono 48 kHz). No cambia la velocidad.
Pausas normales a 0,16 s; las dramáticas (segundo de la toma original → duración) quedan más largas."""
import subprocess, sys, wave
import numpy as np
D = sys.path[0]; SR = 48000
v = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{D}/voz_original.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
DRAMA = {1.3: .34, 10.7: .50, 13.2: .26, 18.7: .26, 42.0: .16, 44.3: .26, 49.3: .24, 51.6: .34, 52.9: .34}
fr = int(.02 * SR); c = np.concatenate(([0.], np.cumsum(v ** 2))); rms = np.sqrt(np.maximum(0, c[fr:] - c[:-fr]) / fr); rms = np.pad(rms, (fr // 2, fr))[:len(v)]
sil = np.concatenate(([0], (rms < 10 ** (-42 / 20)).astype(int), [0])); d = np.diff(sil); A, B = np.where(d == 1)[0], np.where(d == -1)[0]
out, pos = [], 0
for a, b in zip(A, B):
    if b >= len(v) - 10: v = v[:a + int(.12 * SR)]; break
    if (b - a) / SR < .17 or a == 0: continue
    m = (a + b) / 2 / SR; k = min(b - a, int(next((x for t, x in DRAMA.items() if abs(t - m) < .35), .16) * SR))
    out.append(v[pos:a + k // 2]); pos = b - (k - k // 2)
out.append(v[pos:]); f = int(.008 * SR); r = out[0]; x = np.linspace(0, 1, f)
for s in out[1:]: r = np.concatenate([r[:-f], r[-f:] * (1 - x) + s[:f] * x, s[f:]])
r = r / np.abs(r).max() * .89
with wave.open(f"{D}/voz.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((r * 32767).astype(np.int16).tobytes())
print(round(len(v) / SR, 2), "->", round(len(r) / SR, 2), "s ·", len(out) - 1, "pausas recortadas")
