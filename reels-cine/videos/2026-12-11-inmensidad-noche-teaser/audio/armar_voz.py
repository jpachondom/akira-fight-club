# Arma voz_H1..H4.wav a partir de audio/clips/*.wav (ElevenLabs, voz "Juan", silencios recortados)
# y escribe voz_tiempos.js con los cortes reales (N), la duración total (T) y los subtítulos.
import json, subprocess, sys, wave, numpy as np
# Uso: python3 armar_voz.py <dir_audio> [carpeta_clips=clips] [atempo=1.15] [hooks=H1,H2,H3,H4]
D = sys.argv[1]; CL = sys.argv[2] if len(sys.argv) > 2 else "clips"; A = float(sys.argv[3]) if len(sys.argv) > 3 else 1.15
HOOKS = (sys.argv[4] if len(sys.argv) > 4 else "H1,H2,H3,H4").split(","); SR = 48000
def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-af", f"atempo={A}" if A != 1 else "anull", "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
TEXTS = ["", "Años cincuenta. Un pueblo chico de Nuevo México. Esta noche hay partido de básquetbol… y casi todo el pueblo está en el gimnasio.",
 "Afuera quedan dos. Fay, de dieciséis, que atiende la central telefónica… y Everett, el locutor de la radio.",
 "Fay escucha el programa mientras trabaja. Y de pronto, la radio se corta. Entra un sonido.",
 "Entra una llamada. Nadie habla. Solo ese sonido. Otra vez.",
 "Fay corre a la radio. Everett graba el sonido… y hace algo que nadie haría: lo pone al aire.",
 "Y le pide a todo el pueblo: si alguien sabe qué es esto, que llame.",
 "Suena el teléfono. Un hombre dice que ya oyó ese sonido. Hace años. En el ejército.",
 "Y que le ordenaron no hablar nunca de eso.", "Afuera, el cielo sigue en silencio… por ahora.", "Y eso… es solo el comienzo.",
 "Se llama The Vast of Night. La inmensidad de la noche. Está en Prime Video.", "¿Tú habrías puesto ese sonido al aire?"]
import os, re
CTA_TXT = "Más joyas que casi nadie vio, en Videoclub 64."
VT = f"{D}/../voz_tiempos.js"
out = json.loads(re.search(r"VOZ = (.*);", open(VT).read()).group(1)) if os.path.exists(VT) else {}
for h in HOOKS:
    clips = [load(f"{D}/{CL}/{'seg00' if h == 'H1' else 'hook' + h}.wav")] + [load(f"{D}/{CL}/seg{k:02d}.wav") for k in range(1, 13)]
    L = [len(c) / SR for c in clips]
    st = [0.1]
    for k in range(1, 10): st.append(st[-1] + L[k - 1] + .25 + (.8 if k == 9 else 0))
    dark = st[9] + L[9] + .35
    st.append(dark + .05)                       # "Y eso… es solo el comienzo." en negro
    title = max(dark + 2.4, st[10] + L[10] + .2)
    st.append(title + .1)                       # recompensa
    # Invitación a seguir la cuenta: audio/<clips>/cta.wav si existe; si no, un espacio de 2,3 s solo con el texto en pantalla
    cp = f"{D}/{CL}/cta.wav"; cta_clip = load(cp) if os.path.exists(cp) else np.zeros(int(2.3 * SR), np.float32)
    Lc = len(cta_clip) / SR
    cta = max(title + 4.2, st[11] + L[11] + .3)
    final = cta + max(2.6, Lc + .45)
    st.append(final + .1)                       # pregunta final
    T = round(st[12] + L[12] + .35, 2)
    buf = np.zeros(int(T * SR) + SR, np.float32)
    for s, c in zip(st + [cta + .1], clips + [cta_clip]): i = int(s * SR); buf[i:i + len(c)] += c
    buf = buf[: int(T * SR)]
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"{D}/voz_{h}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    N = [0] + [round(s - .15, 3) for s in st[1:10]] + [round(dark, 3), round(title, 3), round(cta, 3), round(final, 3), T]
    subs = [[round(s, 2), round(s + l, 2), TEXTS[k]] for k, (s, l) in enumerate(zip(st, L))]
    if os.path.exists(cp): subs.insert(12, [round(cta + .1, 2), round(cta + .1 + Lc, 2), CTA_TXT])
    out[h] = {"T": T, "N": N, "subs": subs}
    print(h, "T", T, "N", N)
open(VT, "w").write("// Generado por audio/armar_voz.py: tiempos reales de la voz de cada versión (H1 = voz David de ElevenLabs que subió el usuario)\nexport const VOZ = " + json.dumps(out, ensure_ascii=False) + ";\n")
