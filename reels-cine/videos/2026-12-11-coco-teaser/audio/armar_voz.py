# Corta la voz de ElevenLabs (una sola toma, voz "David") en frases, acorta pausas internas a 0,45 s como máximo
# (sin acelerar), arma voz_H1.wav con los espacios del video y escribe ../voz_tiempos.js con los cortes reales.
# Uso: python3 armar_voz.py voz_usuario_david.mp3
import json, subprocess, sys, wave, numpy as np
SR = 48000; src = sys.argv[1]
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", src, "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
# frases medidas con silencedetect (-40 dB) sobre la toma del usuario
SPANS = [(0.0, 7.91), (9.32, 14.78), (15.54, 21.08), (22.11, 27.46), (28.50, 35.75), (36.62, 39.89), (40.73, 48.97), (49.89, 56.42),
         (57.43, 60.57), (61.06, 65.02), (65.87, 68.04), (68.95, 74.47), (75.04, 78.98), (80.03, len(x) / SR)]
TEXTS = ["En la familia de Miguel hay una sola regla: nada de música. Y él solo quiere… tocar guitarra.",
 "Su familia hace zapatos… y odia la música desde hace cuatro generaciones.",
 "Así que él toca a escondidas, en el entretecho, con una guitarra que se armó solo.",
 "Su ídolo es el músico más famoso de México… que murió hace muchos años.",
 "En el altar de muertos de su familia encuentra una foto vieja, con la cara rota… y la misma guitarra de su ídolo.",
 "Su abuela lo descubre. Y le rompe la guitarra.",
 "Esa noche, en pleno Día de Muertos, se mete al mausoleo de su ídolo… y toca su guitarra. Una sola vez.",
 "Y de repente, nadie lo puede ver. Pero él sí puede verlos a ellos: a los muertos.",
 "Un puente de pétalos lo lleva al mundo de los muertos.",
 "Pero si no vuelve antes del amanecer… se queda ahí para siempre.",
 "Y eso… es solo el comienzo.",
 "La película es Coco, de Pixar. Ganó dos Óscar. Está en Disney Plus.",
 "Más joyas que casi nadie vio… en Videoclub 64.",
 "¿A quién pondrías tú en tu altar?"]
def compress_pauses(y, maxgap=.45, thr=10 ** (-42 / 20), win=.02):
    w = int(win * SR); n = len(y) // w
    loud = np.array([np.sqrt(np.mean(y[i * w:(i + 1) * w] ** 2)) > thr for i in range(n)])
    keep, run = np.ones(n, bool), 0
    for i in range(n):
        run = run + 1 if not loud[i] else 0
        if run * win > maxgap: keep[i] = False
    return np.concatenate([y[i * w:(i + 1) * w] for i in range(n) if keep[i]] + [y[n * w:]])
clips = []
for a, b in SPANS:
    y = x[int(max(0, a - .05) * SR): int(min(len(x) / SR, b + .12) * SR)].copy()
    f = int(.02 * SR); y[:f] *= np.linspace(0, 1, f); g = int(.08 * SR); y[-g:] *= np.linspace(1, 0, g)
    clips.append(compress_pauses(y))
L = [len(c) / SR for c in clips]
# Cortes del video en tiempo original O: 0 hook | 3 zapatos | 8 escondite | 13 estatua | 18 ofrenda | 23 guitarra rota | 28 mausoleo
# | 34 cementerio | 40 puente | 45 mano | 49 negro | 51 recompensa | 55,6 invitación | 58,1 pregunta + loop | 60,5 fin
st = [0.1]
for k in range(1, 10): st.append(st[-1] + L[k - 1] + (.25 if k == 9 else .35))
N = [0] + [round(s - .15, 3) for s in st[1:10]]
dark = st[9] + L[9] + .35; N.append(round(dark, 3)); st.append(dark + .1)            # "Y eso…" en negro
rew = max(dark + 2.0, st[10] + L[10] + .15); N.append(round(rew, 3)); st.append(rew + .2)   # recompensa
cta = st[11] + L[11] + .3; N.append(round(cta, 3)); st.append(cta + .1)                  # invitación a seguir
fin = max(cta + 2.5, st[12] + L[12] + .3); N.append(round(fin, 3)); st.append(fin + .1)   # pregunta final + loop
T = round(st[13] + L[13] + .9, 2); N.append(T)
buf = np.zeros(int(T * SR) + SR, np.float32)
for s, c in zip(st, clips): i = int(s * SR); buf[i:i + len(c)] += c
buf = buf[: int(T * SR)]
with wave.open("voz_H1.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())
subs = [[round(s, 2), round(s + l, 2), TEXTS[k]] for k, (s, l) in enumerate(zip(st, L))]
open("../voz_tiempos.js", "w").write("// Generado por audio/armar_voz.py con la voz David de ElevenLabs que subió el usuario\nexport const VOZ = "
    + json.dumps({"H1": {"T": T, "N": N, "subs": subs}}, ensure_ascii=False) + ";\n")
print("T", T); print("N", N); print("L", [round(l, 2) for l in L])
