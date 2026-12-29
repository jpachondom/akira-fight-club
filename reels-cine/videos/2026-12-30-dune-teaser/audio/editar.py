"""voz_original.mp3 -> voz.wav: pausas normales a 0,17 s, dramáticas a 0,36 s y +8 % de velocidad (mismo tono). Imprime los tramos de habla."""
import wave, sys, re, subprocess, numpy as np
D = sys.path[0]; SR = 48000; VEL = 1.08
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{D}/voz_original.mp3", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
def sil(x, d=.15):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"silencedetect=n=-38dB:d={d}", "-f", "null", "-"], input=(np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes(), capture_output=True).stderr.decode()
    return list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", p)), map(float, re.findall(r"silence_end: ([\d.]+)", p))))
DRAMA = [1.7, 13.7, 26.9, 29.2, 37.2, 39.0, 56.6]
out, pos = [], 0
for a, b in sil(v):
    if b > len(v) / SR - .08: v = v[:int((a + .12) * SR)]; break
    k = min(b - a, .38 if any(a - .1 < d < b + .1 for d in DRAMA) else .18)
    out.append(v[pos:int((a + k / 2) * SR)]); pos = int((b - k / 2) * SR)
out.append(v[pos:]); f = int(.006 * SR); out = [s.copy() for s in out]
for s in out: s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
r = (np.clip(np.concatenate(out), -1, 1) * 32767).astype(np.int16).tobytes()
r = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={VEL}:formant=preserved", "-f", "s16le", "-"], input=r, capture_output=True)
if not r.stdout: sys.exit(r.stderr.decode())
r = np.frombuffer(r.stdout, np.int16)
with wave.open(f"{D}/voz.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(r.tobytes())
print(len(r) / SR); print([(round(a, 2), round(b, 2)) for a, b in sil(r / 32768, .1)])
