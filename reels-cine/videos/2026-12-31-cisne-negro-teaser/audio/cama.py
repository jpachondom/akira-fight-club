"""Cama musical ORIGINAL (sintética): caja de música y cuerdas en si menor, en 3/4. No cita a Chaikovski ni la música de la película.
Uso: python3 cama.py salida.wav duracion giro"""
import sys, wave, numpy as np
SR = 48000; out, dur, giro = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); n = int(dur * SR); t = np.arange(n) / SR; b = np.zeros(n + SR * 6)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pon(t0, s): i = int(t0 * SR); e = min(len(b), i + len(s)); b[i:e] += s[:e - i]
def cuerda(m, d, a, trem=0): x = np.arange(int(d * SR)) / SR; env = np.minimum(1, x / .35) * np.minimum(1, (d - x) / .5) * (1 - trem * (.5 + .5 * np.sin(2 * np.pi * 8 * x))); return a * env * sum(np.sin(2 * np.pi * f(m) * k * x + .3 * k * np.sin(2 * np.pi * 4.9 * x)) / k ** 1.7 for k in range(1, 6))
def caja(m, a, d=1.8): x = np.arange(int(d * SR)) / SR; return a * np.minimum(1, x / .003) * (np.exp(-x * 2.6) * np.sin(2 * np.pi * f(m) * x) + .35 * np.exp(-x * 7) * np.sin(2 * np.pi * f(m) * 3.01 * x) + .15 * np.exp(-x * 12) * np.sin(2 * np.pi * f(m) * 5.4 * x))
P = .46; C = 3 * P
ac = [(35, (59, 62, 66)), (43, (59, 62, 67)), (40, (59, 64, 67)), (42, (58, 61, 66)), (35, (59, 62, 66)), (38, (57, 62, 66)), (43, (59, 62, 67)), (42, (58, 61, 64))]
mel = [83, 90, 86, 83, None, 79, 88, 86, 83, 85, None, 82, 90, 88, 86, 85, 81, None, 83, 79, 86, 82, 85, None]
c = 0
while c * C < dur:
    x0 = c * C; bajo, tr = ac[c % 8]; tenso = x0 < 16 or 25.5 < x0 < 31 or 40 < x0 < 43
    pon(x0, cuerda(bajo, C + .4, .11)); [pon(x0, cuerda(m, C + .4, .030, .7 if tenso else 0)) for m in tr]
    for q in (1, 2): [pon(x0 + q * P, caja(m + 12, .020, .9)) for m in tr]
    for q in range(3):
        m = mel[(c * 3 + q) % 24]
        if m: pon(x0 + q * P, caja(m, .06)); pon(x0 + q * P + P / 2, caja(m, .012))
    c += 1
b = b[:n]; b *= np.clip(np.abs(t - giro) / .5, .12, 1) * np.minimum(1, (dur - t) / .15); b = b / np.abs(b).max() * .6
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype(np.int16).tobytes()); w.close()
