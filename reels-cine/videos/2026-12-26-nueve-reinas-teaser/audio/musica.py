"""Música original de Nueve reinas (sintética, sin citas de la película): intriga porteña con contrabajo pizzicato, escobillas y fuelle.
Uso: python3 musica.py musica.wav"""
import sys, wave
import numpy as np
SR = 48000; DUR = 49.6; BPM = 104; B = 60 / BPM
rng = np.random.default_rng(9); out = np.zeros(int((DUR + 3) * SR))
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pon(t, s, g=1.0):
    i = int(t * SR); s = s[:max(0, len(out) - i)]; out[i:i + len(s)] += s * g
def bajo(m, d=.5):
    n = int(d * SR); t = np.arange(n) / SR; h = f(m)
    return (np.sin(2 * np.pi * h * t) + .45 * np.sin(4 * np.pi * h * t) * np.exp(-t * 7) + .18 * np.sin(6 * np.pi * h * t) * np.exp(-t * 14)) * np.minimum(1, t * 250) * np.exp(-t * 4.2) * np.minimum(1, (d - t) * 60)
def pizz(m, d=.35):
    n = int(d * SR); t = np.arange(n) / SR; h = f(m)
    return sum(a * np.sin(2 * np.pi * h * k * t) * np.exp(-t * (9 + 5 * k)) for k, a in ((1, 1), (2, .5), (3, .25), (4, .12))) * np.minimum(1, t * 500)
def fuelle(ms, d, corta=False):  # dos lengüetas desafinadas y aire
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        for det in (-1.6, 1.6):
            h = f(m) * 2 ** (det * 4 / 1200)
            s += sum(np.sin(2 * np.pi * h * k * t + k) * a for k, a in ((1, 1), (2, .55), (3, .42), (4, .2), (5, .16), (7, .07)))
    e = np.minimum(1, t * (90 if corta else 9)) * (np.exp(-t * 9) if corta else np.minimum(1, (d - t) * 7))
    return s * e / (2.4 * len(ms))
def escobilla(d=.16):
    n = int(d * SR); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(9) / 9, "same"); t = np.arange(n) / SR
    return x * np.sin(np.pi * t / d) ** 1.5
def palo():
    n = int(.06 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 1650 * t) * np.exp(-t * 90)
def golpe():
    n = int(1.6 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (46 * t + 24 * t * np.exp(-t * 9))) * np.exp(-t * 3)
# la menor con sexta y sensible: línea de contrabajo
LIN = [45, 52, 57, 56, 53, 52, 47, 44]; ACO = [(57, 60, 64), (57, 60, 65), (56, 59, 62), (56, 59, 64)]
def groove(a, b, mel=False, suave=False):
    k = 0; t = a
    while t < b - .05:
        pon(t, bajo(LIN[k % 8]), .30); pon(t + B / 2, escobilla(), .035)
        if k % 2: pon(t, escobilla(.22), .055); pon(t, palo(), .05)
        if not suave and k % 4 == 2: pon(t + B / 2, fuelle(ACO[(k // 4) % 4], .3, True), .17)
        if not suave and k % 4 == 3: pon(t, fuelle(ACO[(k // 4) % 4], .22, True), .11)
        t += B; k += 1
    if mel:
        M = [(0, 76, 1), (1, 75, .5), (1.5, 76, 1.5), (3, 72, 1), (4, 74, 1.5), (5.5, 72, .5), (6, 71, 1), (7, 68, 1), (8, 69, 3), (12, 77, 1), (13, 76, .5), (13.5, 74, 1.5), (15, 72, 1), (16, 71, 3)]
        for q, m, d in M:
            if a + (q + d) * B < b: pon(a + q * B, fuelle((m,), d * B * .96), .10)
def tictac(a, b, notas, paso, g=.16):
    t, k = a, 0
    while t < b - .02: pon(t, pizz(notas[k % len(notas)]), g); t += paso; k += 1
# cortes medidos sobre la voz (tiempos.js)
tictac(0, 6.6, [57, 64, 60, 64, 56, 64, 59, 64], B / 2); pon(0, golpe(), .3); pon(0, fuelle((45, 52), 2.4), .10); pon(2.36, fuelle((41, 53), 2.3), .10); pon(4.8, fuelle((40, 56, 59), 1.9), .12)
tictac(6.7, 9.2, [57, 60, 64, 68], B / 4, .13); pon(6.7, fuelle((56, 59, 62, 65), 2.5), .12)
pon(9.54, golpe(), .55); pon(9.54, fuelle((45, 57, 60, 63), 2.8), .17); pon(11.88, golpe(), .4)
groove(12.5, 20.0)
pon(20.14, fuelle((57, 60, 63, 66), .8), .13); pon(20.98, golpe(), .6); pon(20.98, fuelle((44, 56, 62, 65), 1.9), .2)
groove(23.0, 34.9, mel=True); tictac(35.02, 37.5, [69, 68], .22, .12); pon(35.02, fuelle((53, 56, 59, 62), 2.5), .13)
groove(37.58, 41.7, suave=True); pon(37.58, fuelle((57, 60), 2.0), .08); pon(39.3, fuelle((56, 59, 65), 2.4), .10)
pon(41.84, golpe(), .4); pon(41.84, fuelle((45, 57, 61, 64, 69), 3.0), .19); [pon(42.2 + i * B, bajo(m), .28) for i, m in enumerate((45, 49, 52, 57))]
tictac(44.88, 48.0, [57, 64, 60, 64], B / 2, .16); pon(46.06, golpe(), .3); pon(46.98, golpe(), .35); pon(48.06, fuelle((56, 59, 62, 65), 1.5), .13); tictac(48.06, 49.5, [57, 60, 64, 68], B / 4, .1)
eco = int(.19 * SR); out[eco:] += out[:-eco] * .14; out[2 * eco:] += out[:-2 * eco] * .06
x = out[:int(DUR * SR)]; x = np.tanh(x * 1.25) * .8
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32000).astype(np.int16).tobytes())
