"""Lista silencios (>= min s) de un wav mono 48 kHz, para cortar en pausas reales y no a mitad de palabra."""
import sys, wave, numpy as np
w = wave.open(sys.argv[1]); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
hop = int(0.01 * sr); nf = len(x) // hop
db = 20 * np.log10(np.sqrt((x[:nf * hop].reshape(nf, hop) ** 2).mean(1)) + 1e-9)
thr = float(sys.argv[2]) if len(sys.argv) > 2 else -45; mn = float(sys.argv[3]) if len(sys.argv) > 3 else 0.15
print(f"percentiles dB p5={np.percentile(db,5):.1f} p20={np.percentile(db,20):.1f} p50={np.percentile(db,50):.1f} p90={np.percentile(db,90):.1f}")
s = db < thr; i = 0
while i < nf:
    j = i
    while j < nf and s[j] == s[i]: j += 1
    if s[i] and (j - i) / 100 >= mn: print(f"{i/100:.2f}-{j/100:.2f}", end="  ")
    i = j
print()
