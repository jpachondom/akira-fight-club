"""voz_original.wav -> voz.wav: pausas normales a 0,17 s y dramáticas a 0,34 s. Imprime los tramos de habla resultantes. No cambia la velocidad."""
import wave, sys, re, subprocess, numpy as np
D = sys.path[0]; SR = 48000
with wave.open(f"{D}/voz_original.wav") as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{D}/voz_original.wav", "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
S = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", e)), map(float, re.findall(r"silence_end: ([\d.]+)", e))))
DRAMA = [1.8, 10.4, 11.6, 13.0, 41.4, 42.3, 48.4, 49.7]
out, pos, tr = [], int((S[0][1] - .06) * SR), []; ini = .06; L = 0
for a, b in S[1:-1]:
    k = min(b - a, .34 if any(a - .1 < d < b + .1 for d in DRAMA) else .17); ca, cb = int((a + k / 2) * SR), int((b - k / 2) * SR)
    s = v[pos:ca]; out.append(s); L += len(s); tr.append((ini, L / SR - k / 2)); ini = L / SR + k / 2; pos = cb
s = v[pos:int((S[-1][0] + .1) * SR)]; out.append(s); L += len(s); tr.append((ini, L / SR - .1))
f = int(.006 * SR)
out = [s.copy() for s in out]
for s in out: s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
r = np.concatenate(out)
with wave.open(f"{D}/voz.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(r, -1, 1) * 32767).astype(np.int16).tobytes())
print(len(r) / SR); [print(i, round(a, 2), round(b, 2)) for i, (a, b) in enumerate(tr)]
