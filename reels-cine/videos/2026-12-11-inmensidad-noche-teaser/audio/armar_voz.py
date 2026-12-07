# Arma voz_H1..H4.wav (58 s) a partir de los clips recortados y escribe los tiempos en voz_tiempos.js
import json, subprocess, sys, wave, numpy as np
D = sys.argv[1]
SR = 48000
def load(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
TEXTS = ["", "Años cincuenta. Un pueblo chico de Nuevo México. Esta noche hay partido de básquetbol… y casi todo el pueblo está en el gimnasio.",
 "Afuera quedan dos. Fay, de dieciséis, que atiende la central telefónica… y Everett, el locutor de la radio.",
 "Fay escucha el programa mientras trabaja. Y de pronto, la radio se corta. Entra un sonido.",
 "Entra una llamada. Nadie habla. Solo ese sonido. Otra vez.",
 "Fay corre a la radio. Everett graba el sonido… y hace algo que nadie haría: lo pone al aire.",
 "Y le pide a todo el pueblo: si alguien sabe qué es esto, que llame.",
 "Suena el teléfono. Un hombre dice que ya oyó ese sonido. Hace años. En el ejército.",
 "Y que le ordenaron no hablar nunca de eso.", "Afuera, el cielo sigue en silencio… por ahora.", "Y eso… es solo el comienzo.",
 "Se llama The Vast of Night. La inmensidad de la noche. Está en Prime Video.", "¿Tú habrías puesto ese sonido al aire?"]
out = {}
for h in ["H1", "H2", "H3", "H4"]:
    clips = [load(f"{D}/clips/{'seg00' if h == 'H1' else 'hook' + h}.wav")] + [load(f"{D}/clips/seg{k:02d}.wav") for k in range(1, 13)]
    L = [len(c) / SR for c in clips]
    slack = 49.7 - 0.1 - sum(L[:10]); extra = min(1.0, slack * .4); g = (slack - extra) / 9
    st = [0.1]
    for k in range(1, 10): st.append(st[-1] + L[k - 1] + g + (extra if k == 9 else 0))
    st += [49.97, 52.05, 56.05]
    assert st[9] + L[9] <= 49.75 and st[12] + L[12] <= 58, (h, st)
    buf = np.zeros(58 * SR, np.float32)
    for s, c in zip(st, clips): i = int(s * SR); buf[i:i + len(c)] += c
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"{D}/voz_{h}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    out[h] = {"N": [0] + [round(s - .15, 3) for s in st[1:10]] + [50, 52, 56, 58], "subs": [[round(s, 2), round(s + l, 2), TEXTS[k]] for k, (s, l) in enumerate(zip(st, L))]}
    print(h, "gap", round(g, 2), "extra", round(extra, 2), [round(s, 2) for s in st])
open(f"{D}/../voz_tiempos.js", "w").write("// Generado por audio/armar_voz.py: tiempos reales de la voz (Higgsfield, voz Juan)\nexport const VOZ = " + json.dumps(out, ensure_ascii=False) + ";\n")
