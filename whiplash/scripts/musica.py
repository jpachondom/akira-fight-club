"""Instrumentos de jazz sintetizados (sin samples ni grabaciones con derechos): batería, contrabajo, piano.
Todo devuelve arrays float64 mono a 48 kHz."""
import math, numpy as np
from scipy.signal import lfilter, butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)
mi = lambda nn: 440 * 2 ** ((nn - 69) / 12)

def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
def env_exp(m, tau): return np.exp(-np.arange(m) / (tau * SR))
def put(buf, t, sig, v=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(sig) <= 0: return
    a = max(0, -i); e = min(len(buf), i + len(sig)); buf[max(i, 0):e] += sig[a:e - i] * v

# ------------------------------------------------------------ batería
def kick(v=1.0):
    m = int(0.35 * SR); t = np.arange(m) / SR
    f = 46 + 80 * np.exp(-t / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * v
def snare(v=1.0, tono=185):
    m = int(0.25 * SR); t = np.arange(m) / SR
    cuerpo = np.sin(2 * np.pi * tono * t) * np.exp(-t / 0.03)
    ruido = bp(rng.standard_normal(m), 1500, 7000) * np.exp(-t / 0.06)
    return (cuerpo * 0.5 + ruido * 0.9) * v
def rimshot(v=1.0):
    m = int(0.12 * SR); t = np.arange(m) / SR
    return (np.sin(2 * np.pi * 1700 * t) * 0.6 + bp(rng.standard_normal(m), 2500, 9000)) * np.exp(-t / 0.012) * v
def tom(nn=45, v=1.0):
    m = int(0.6 * SR); t = np.arange(m) / SR; f = mi(nn) * (1 + 0.15 * np.exp(-t / 0.03))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22) + bp(rng.standard_normal(m), 200, 2000) * np.exp(-t / 0.03) * 0.3) * v
_parc = [(1.0, 1.0), (1.47, 0.8), (2.09, 0.7), (2.56, 0.6), (3.21, 0.45), (3.89, 0.4), (4.53, 0.3), (5.37, 0.25)]
def _metal(m, f0, tau, brillo=1.0):
    t = np.arange(m) / SR; x = np.zeros(m)
    for r, a in _parc:
        x += np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6.28)) * a * np.exp(-t / (tau / (0.6 + 0.4 * r)))
    return x
def ride(v=1.0, campana=False):
    m = int(1.6 * SR); t = np.arange(m) / SR
    x = _metal(m, 420, 1.2) * 0.35 + hp(rng.standard_normal(m), 5000) * np.exp(-t / 0.5) * 0.25
    x += hp(rng.standard_normal(m), 3000) * np.exp(-t / 0.008) * 0.8      # el palo
    if campana: x += _metal(m, 900, 0.6) * 0.3
    return hp(x, 300) * v
def crash(v=1.0, d=3.0):
    m = int(d * SR); t = np.arange(m) / SR
    x = hp(rng.standard_normal(m), 2500) * np.exp(-t / (d / 4)) + _metal(m, 330, d / 2) * 0.3
    return x * np.minimum(1, t / 0.003) * v
def hihat(v=1.0, abierto=False):
    m = int((0.35 if abierto else 0.06) * SR); t = np.arange(m) / SR
    return hp(rng.standard_normal(m) + _metal(m, 2500, 0.1) * 0.3, 7000) * np.exp(-t / (0.12 if abierto else 0.012)) * v
def pedal_hh(v=1.0):
    m = int(0.05 * SR); t = np.arange(m) / SR
    return hp(rng.standard_normal(m), 5000) * np.exp(-t / 0.006) * v
def escobilla(d=0.4, v=1.0):
    """Barrido de escobilla: ruido filtrado con envolvente que sube y baja."""
    m = int(d * SR); t = np.arange(m) / SR
    e = np.sin(np.pi * t / d) ** 1.5
    return bp(rng.standard_normal(m), 2000, 9000) * e * v
def golpe_escobilla(v=1.0):
    m = int(0.15 * SR); t = np.arange(m) / SR
    return bp(rng.standard_normal(m), 1500, 8000) * np.exp(-t / 0.035) * v
def metronomo(v=1.0, alto=False):
    m = int(0.03 * SR); t = np.arange(m) / SR
    return np.sin(2 * np.pi * (2400 if alto else 1800) * t) * np.exp(-t / 0.004) * v

# ------------------------------------------------------------ contrabajo (Karplus-Strong)
def bajo(nn, d=0.5, v=1.0):
    f = mi(nn); N = int(SR / f); m = int((d + 0.15) * SR)
    buf = lp(rng.standard_normal(N), 900); out = np.zeros(m)
    for i in range(m):
        out[i] = buf[i % N]
        buf[i % N] = 0.5 * (buf[i % N] + buf[(i + 1) % N]) * 0.996
    t = np.arange(m) / SR
    out = lp(out, 1200) * np.minimum(1, t / 0.004)
    rel = np.ones(m); k = int(d * SR); rel[k:] = np.linspace(1, 0, m - k)
    return out / (np.abs(out).max() + 1e-9) * rel * v

# ------------------------------------------------------------ piano (aditivo, como en El pianista)
def nota(nn, d=3.0, v=0.5, brillo=1.0):
    freq = mi(nn); m = int(d * SR); t = np.arange(m) / SR; out = np.zeros(m)
    for k in range(1, 9):
        fk = freq * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        out += np.sin(2 * np.pi * fk * t) * (1 / k ** (1.4 / brillo)) * np.exp(-t * (0.7 + 0.8 * k))
    return out * np.minimum(1, t / 0.006) * v
def acorde(notas, d=3.0, v=0.3, brillo=1.0, rasgueo=0.012):
    m = int((d + rasgueo * len(notas)) * SR); out = np.zeros(m)
    for k, nn in enumerate(notas): put(out, k * rasgueo, nota(nn, d, v / len(notas) ** 0.5, brillo))
    return out
def drone(d, notas, v=0.1, lfo=0.13):
    m = int(d * SR); t = np.arange(m) / SR; out = np.zeros(m)
    for nn in notas:
        f = mi(nn)
        for k, a in ((1, 1.0), (2, 0.35), (3, 0.12)):
            out += np.sin(2 * np.pi * f * k * t + 0.3 * np.sin(2 * np.pi * lfo * t)) * a
    e = np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5)
    return out * e * v / len(notas)
def reverb(x, rt=1.4, mix=0.3):
    from scipy.signal import fftconvolve
    m = int(rt * SR); ir = rng.standard_normal(m) * np.exp(-np.arange(m) / (rt / 6.9 * SR))
    ir = lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
    return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix * 0.9

# ------------------------------------------------------------ patrones
def swing(d, bpm, prog, v=1.0, escobillas=False, bajo_v=0.5, piano_v=0.0, ride_v=0.30, fill_final=False):
    """Swing: ride 'ding ding-da ding', pedal en 2 y 4, contrabajo caminando, piano comping opcional.
    prog: lista de (raíz_midi, [notas del acorde]) por compás."""
    b = 60 / bpm; m = int(d * SR); out = np.zeros(m); sw = 2 / 3
    nb = int(d / (4 * b)) + 1
    for bi in range(nb):
        t0 = bi * 4 * b; root, ch = prog[bi % len(prog)]
        for beat in range(4):
            tb = t0 + beat * b
            if tb >= d: break
            if escobillas:
                put(out, tb, escobilla(b * 0.95, 0.10 * v))
                if beat in (1, 3): put(out, tb, golpe_escobilla(0.16 * v))
            else:
                put(out, tb, ride(ride_v * v, campana=False))
                if beat in (1, 3): put(out, tb + b * sw, ride(ride_v * 0.6 * v)); put(out, tb, pedal_hh(0.25 * v))
            # contrabajo caminando: raíz, 3.ª/5.ª, aproximación cromática
            camino = [root, root + (4 if 64 in ch or (ch[1] - ch[0]) % 12 == 4 else 3), root + 7, root + (6 if bi % 2 else 8)]
            put(out, tb, bajo(camino[beat] - 12, b * 0.9, bajo_v * v))
        if piano_v > 0:
            for off in ((1.0 + sw, 2.0 + sw) if bi % 2 else (0.0 + sw, 2.0)):
                if t0 + off * b < d: put(out, t0 + off * b, acorde(ch, b * 1.2, piano_v * v, 0.9, 0.006))
        if fill_final and bi == nb - 2:
            for k in range(8): put(out, t0 + 2 * b + k * b / 4, snare(0.25 * v * (0.6 + k / 14)))
    fo = int(min(0.6, d / 4) * SR); out[-fo:] *= np.linspace(1, 0, fo)
    return out

def solo_bateria(d, bpm0, bpm1, v=1.0, seed=3):
    """Solo que acelera (bpm0 -> bpm1) y crece: redobles, toms, bombo y platillos. Para el concierto final."""
    g = np.random.default_rng(seed); m = int(d * SR); out = np.zeros(m); t = 0.0
    toms = [52, 47, 43, 40]
    while t < d:
        p = t / d; bpm = bpm0 + (bpm1 - bpm0) * p ** 1.5; sub = 60 / bpm / 4
        vel = (0.35 + 0.65 * p) * v; k = int(t / sub)
        c = g.random()
        if p < 0.35:
            put(out, t, ride(0.25 * vel)) if k % 2 == 0 else None
            if k % 4 == 2: put(out, t, snare(0.25 * vel * g.uniform(0.6, 1)))
        else:
            if c < 0.45: put(out, t, snare(0.4 * vel * g.uniform(0.7, 1)))
            elif c < 0.75: put(out, t, tom(toms[k // 2 % 4], 0.45 * vel))
            else: put(out, t, ride(0.3 * vel))
        if k % 4 == 0: put(out, t, kick(0.5 * vel))
        if k % 16 == 0 and p > 0.5: put(out, t, crash(0.18 * vel, 1.5))
        t += sub
    e = np.minimum(1, np.arange(m) / (1.5 * SR)); return out * e

def redoble(d, v=1.0, crece=True):
    m = int(d * SR); out = np.zeros(m); t = 0.0; k = 0
    while t < d:
        p = t / d; put(out, t, snare((0.08 + (0.5 * p if crece else 0.3)) * v * (0.85 + 0.15 * (k % 2)))); t += 0.045; k += 1
    return out

def latido(d, bpm=62, v=1.0):
    m = int(d * SR); out = np.zeros(m); b = 60 / bpm; t = 0.0
    while t < d: put(out, t, kick(0.55 * v)); put(out, t + 0.28, kick(0.35 * v)); t += b
    return out
