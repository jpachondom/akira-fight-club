"""Cama musical ORIGINAL (sintética): vals lento en re menor, cuerdas graves y campana. No cita la música de la película.
Uso: python3 cama.py salida.wav duracion giro"""
import sys, wave, numpy as np
SR = 48000; out, dur, giro = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); n = int(dur * SR); t = np.arange(n) / SR; b = np.zeros(n + SR * 6)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pon(t0, s): i = int(t0 * SR); e = min(len(b), i + len(s)); b[i:e] += s[:e - i]
def cuerda(m, d, a): x = np.arange(int(d * SR)) / SR; env = np.minimum(1, x / .5) * np.minimum(1, (d - x) / .7); v = 1 + .0025 * np.sin(2 * np.pi * 5 * x); return a * env * sum(np.sin(2 * np.pi * f(m) * k * x * 1.0 + .6 * np.sin(2 * np.pi * 4.7 * x) * .25 * k) / k ** 1.7 for k in (1, 2, 3, 4, 5))
def tecla(m, a, d=2.2): x = np.arange(int(d * SR)) / SR; return a * np.minimum(1, x / .006) * np.exp(-x * 2.1) * (np.sin(2 * np.pi * f(m) * x) + .4 * np.sin(4 * np.pi * f(m) * x) * np.exp(-x * 2) + .15 * np.sin(6.01 * np.pi * f(m) * x) * np.exp(-x * 4))
P = .62; C = 3 * P  # pulso y compás de 3/4
ac = [(38, (62, 65, 69)), (34, (62, 65, 70)), (31, (62, 67, 70)), (33, (61, 64, 69)), (38, (62, 65, 69)), (41, (60, 65, 69)), (39, (63, 67, 70)), (33, (61, 64, 67))]
mel = [81, None, 77, 82, None, 81, 79, None, 74, 76, None, 73, 77, None, 74, 81, None, 77, 79, None, 75, 73, None, 76]
c = 0
while c * C < dur:
    x0 = c * C; bajo, tr = ac[c % 8]
    pon(x0, cuerda(bajo, C + .5, .13)); pon(x0, cuerda(bajo + 12, C + .5, .06)); [pon(x0, cuerda(m - 12, C + .5, .022)) for m in tr]
    for q in (1, 2): [pon(x0 + q * P, tecla(m, .028, 1.2)) for m in tr]
    for q in range(3):
        m = mel[(c * 3 + q) % 24]
        if m: pon(x0 + q * P, tecla(m, .055))
    c += 1
b = b[:n]; hueco = np.clip(np.abs(t - giro) / .5, .12, 1); b *= hueco * np.minimum(1, (dur - t) / .15); b = b / np.abs(b).max() * .6
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype(np.int16).tobytes()); w.close()
