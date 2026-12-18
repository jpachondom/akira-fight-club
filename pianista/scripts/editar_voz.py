"""Edita la voz: se queda con los tramos indicados (saca tomas malas) y deja cada pausa en 0,4 s como máximo.
Uso: python3 editar_voz.py entrada.wav salida.wav "ini-fin,ini-fin,..."
"""
import sys, wave, numpy as np

SR = 48000
MAX_PAUSA = 0.40      # pausa máxima entre frases (s)
UMBRAL_DB = -48       # bajo esto se considera silencio (la voz mejorada tiene silencio casi digital)
MIN_SIL = 0.12        # pausas más cortas que esto no se tocan

def leer(p):
    w = wave.open(p); assert w.getframerate() == SR and w.getnchannels() == 1
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

def escribir(p, x):
    w = wave.open(p, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

def comprimir_pausas(x):
    hop = int(0.01 * SR); nf = len(x) // hop
    rms = np.sqrt((x[: nf * hop].reshape(nf, hop) ** 2).mean(1)) + 1e-9
    sil = 20 * np.log10(rms) < UMBRAL_DB
    out, i, recortado = [], 0, 0.0
    while i < nf:
        j = i
        while j < nf and sil[j] == sil[i]: j += 1
        a, b = i * hop, (j * hop if j < nf else len(x))
        dur = (b - a) / SR
        if sil[i] and dur > MAX_PAUSA and dur >= MIN_SIL:
            keep = int(MAX_PAUSA / 2 * SR)
            seg = np.concatenate([x[a:a + keep], x[b - keep:b]])
            recortado += dur - MAX_PAUSA
        else:
            seg = x[a:b]
        out.append(seg); i = j
    return np.concatenate(out), recortado

def unir(trozos):
    """Une tramos con fundidos de 15 ms para que no suenen clics."""
    f = int(0.015 * SR); res = trozos[0].copy()
    for t in trozos[1:]:
        t = t.copy(); res[-f:] *= np.linspace(1, 0, f); t[:f] *= np.linspace(0, 1, f)
        res = np.concatenate([res, t])
    return res

if __name__ == "__main__":
    src, dst, rangos = sys.argv[1], sys.argv[2], sys.argv[3]
    x = leer(src)
    trozos = [x[int(float(a) * SR):int(float(b) * SR)] for a, b in (r.split("-") for r in rangos.split(","))]
    y, rec = comprimir_pausas(unir(trozos))
    escribir(dst, y)
    print(f"{dst}: {len(y) / SR:.2f} s (pausas recortadas: {rec:.2f} s)")
