"""Edita la voz: deja los tramos de cortes.py (corte ajustado al punto de menos energía cercano),
une con fundidos de 15 ms y deja cada pausa en 0,4 s como máximo.
Uso: python3 editar_voz.py entrada.wav salida.wav  (mono 48 kHz)"""
import sys, wave, json, numpy as np
from cortes import TRAMOS
SR = 48000; MAX_PAUSA = 0.40; UMBRAL_DB = -43   # sobre la voz con pasa-altos (ruido de fondo ~ -49 dB, voz ~ -26 dB); MIN_SIL = 0.12
MIN_SIL = 0.12

def leer(p):
    w = wave.open(p); assert w.getframerate() == SR and w.getnchannels() == 1
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
def escribir(p, x):
    w = wave.open(p, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
def db_env(x):
    hop = int(0.01 * SR); nf = len(x) // hop
    return 20 * np.log10(np.sqrt((x[:nf * hop].reshape(nf, hop) ** 2).mean(1)) + 1e-9)
def ajustar(env, t, antes, despues):
    a, b = int((t - antes) * 100), int((t + despues) * 100)
    return (a + int(np.argmin(env[a:b]))) / 100
def comprimir_pausas(x):
    env = np.convolve(db_env(x), np.ones(5) / 5, "same"); sil = env < UMBRAL_DB; hop = int(0.01 * SR); nf = len(env)
    out, i, rec = [], 0, 0.0
    while i < nf:
        j = i
        while j < nf and sil[j] == sil[i]: j += 1
        a, b = i * hop, (j * hop if j < nf else len(x)); d = (b - a) / SR
        if sil[i] and d > MAX_PAUSA and d >= MIN_SIL:
            k = int(MAX_PAUSA / 2 * SR); out.append(np.concatenate([x[a:a + k], x[b - k:b]])); rec += d - MAX_PAUSA
        else: out.append(x[a:b])
        i = j
    return np.concatenate(out), rec
def unir(trozos):
    f = int(0.015 * SR); res = trozos[0].copy()
    for t in trozos[1:]:
        t = t.copy(); res[-f:] *= np.linspace(1, 0, f); t[:f] *= np.linspace(0, 1, f); res = np.concatenate([res, t])
    return res
if __name__ == "__main__":
    x = leer(sys.argv[1]); env = db_env(x); reales = []
    for a, b in TRAMOS:
        a2, b2 = ajustar(env, a, 0.25, 0.08), ajustar(env, b, 0.08, 0.25); reales.append((a2, b2))
        print(f"{a:7.2f}->{a2:7.2f} ({env[int(a2*100)]:.0f} dB)   {b:7.2f}->{b2:7.2f} ({env[int(b2*100)]:.0f} dB)")
    y, rec = comprimir_pausas(unir([x[int(a * SR):int(b * SR)] for a, b in reales]))
    escribir(sys.argv[2], y); json.dump(reales, open(sys.argv[2] + ".tramos.json", "w"))
    print(f"{sys.argv[2]}: {len(y) / SR:.2f} s (pausas recortadas {rec:.2f} s)")
