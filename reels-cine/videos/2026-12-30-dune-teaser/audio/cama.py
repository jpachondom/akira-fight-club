"""Cama musical ORIGINAL (sintética): sintetizador cálido de cinta y cuerda pulsada, sin tambor. No cita la música de ninguna película.
Uso: python3 cama.py salida.wav duracion giro"""
import sys, wave, numpy as np
SR = 48000; out, dur, giro = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); n = int(dur * SR); t = np.arange(n) / SR; b = np.zeros(n + SR * 8); rng = np.random.default_rng(64)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pon(t0, s): i = int(t0 * SR); e = min(len(b), i + len(s)); b[i:e] += s[:e - i]
def colchon(m, d, a): # tres osciladores algo desafinados, con vaivén de cinta gastada
    x = np.arange(int(d * SR)) / SR; env = np.minimum(1, x / .9) * np.minimum(1, (d - x) / 1.1); w = .004 * np.sin(2 * np.pi * .7 * x)
    return a * env * sum(np.sin(2 * np.pi * f(m) * k * (x * (1 + q) + w / 40) + q * 900) / k ** 1.9 for k in range(1, 6) for q in (-.0022, 0, .0025)) / 3
def cuerda(m, a, d=1.7): # cuerda pulsada (Karplus-Strong)
    N = int(SR / f(m)); p = rng.uniform(-1, 1, N); p = (p + np.roll(p, 1) + np.roll(p, 2)) / 3; L = int(d * SR); s = np.empty(0)
    y = []; 
    while len(y) * N < L: y.append(p); p = .4985 * (p + np.roll(p, 1))
    s = np.concatenate(y)[:L]; return a * s * np.minimum(1, np.arange(L) / 90) * np.linspace(1, 0, L) ** .6
P = .34; C = 8 * P
ac = [(38, (57, 62, 65)), (34, (58, 62, 65)), (41, (57, 60, 65)), (36, (55, 60, 64)), (38, (57, 62, 69)), (43, (58, 62, 67)), (34, (58, 62, 65)), (33, (57, 61, 64))]
mel = [[74, 0, 77, 76, 0, 74, 69, 0], [70, 0, 0, 74, 77, 0, 74, 0], [72, 0, 77, 0, 81, 79, 0, 77], [76, 0, 72, 0, 67, 0, 0, 0], [69, 74, 0, 77, 0, 81, 0, 79], [82, 0, 79, 0, 74, 0, 70, 0], [77, 0, 74, 70, 0, 0, 65, 0], [73, 0, 0, 76, 0, 69, 0, 0]]
for c in range(int(dur / C) + 1):
    x0 = c * C; bajo, tr = ac[c % 8]; suave = 26 < x0 < 31; pon(x0, colchon(bajo, C + 1, .22)); [pon(x0, colchon(m, C + 1, .07)) for m in tr]
    for q, m in enumerate(mel[c % 8]):
        if m and not (suave and q % 2): pon(x0 + q * P, cuerda(m, .26 if q == 0 else .19)); pon(x0 + (q + 1.5) * P, cuerda(m, .05))
    for q in (2, 5): pon(x0 + q * P, cuerda(tr[q % 3], .10))
b = b[:n]; b *= np.clip(np.abs(t - giro) / .5, .12, 1) * np.minimum(1, (dur - t) / .15); b = b / np.abs(b).max() * .6
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype(np.int16).tobytes()); w.close()
