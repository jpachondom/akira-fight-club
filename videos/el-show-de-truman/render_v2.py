"""El show de Truman, versión 2: más rápida, con voz en off y subtítulos dinámicos.

Reutiliza los dibujos de render.py (v1) remapeando su línea de tiempo a la
duración de cada frase narrada. La voz se genera gratis y sin conexión con
Piper (voz en español latino es_MX).

Requisitos: pip install piper-tts, y el modelo de voz en VOICE_DIR:
  es_MX-claude-high.onnx + .onnx.json (huggingface.co/rhasspy/piper-voices)

Uso:  python3 render_v2.py            (video completo -> video_v2.mp4)
      python3 render_v2.py 3 10.5     (fotogramas de vista previa)
"""
import math
import os
import random
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import render as r

HERE = Path(__file__).parent
VOICE_DIR = Path(os.environ.get("VOICE_DIR", "/tmp/voices"))
VOICE = os.environ.get("VOICE", "es_MX-claude-high")
W, H, FPS, SS = r.W, r.H, r.FPS, r.SS
SR = 22050  # Piper entrega 22,05 kHz
CLIPS = HERE / "voz"

# (texto en pantalla, texto para la voz con ayudas de pronunciación)
LINES = [
    ("¿Y si te dijera que toda tu vida… es un show de televisión?",
     "¿Y si te dijera que toda tu vida... es un chou de televisión?"),
    ("Naces en un pueblo perfecto. Sol, mar, y vecinos que te saludan cada mañana.",
     "Naces en un pueblo perfecto. Sol, mar, y vecinos que te saludan cada mañana."),
    ("Hasta que un día… ¡pum! Del cielo despejado cae un foco. Un foco de estudio de tele.",
     "Hasta que un día... ¡pum! Del cielo despejado, cae un foco. Un foco de estudio de tele."),
    ("Y empiezas a fijarte. La misma señora pasa frente a tu casa… una y otra vez. "
     "Todos te sonríen. Demasiado.",
     "Y empiezas a fijarte. La misma señora pasa frente a tu casa... una y otra vez. "
     "Todos te sonríen. Demasiado."),
    ("Entonces lo descubres: hay cámaras. En todas partes. Vives dentro de una cúpula gigante… "
     "y millones de personas te miran. Desde el día en que naciste.",
     "Entonces lo descubres: hay cámaras. En todas partes. Vives dentro de una cúpula gigante... "
     "y millones de personas te miran. Desde el día en que naciste."),
    ("Así que haces lo único que te queda: escapas por el mar. "
     "Ese mar al que siempre te enseñaron a tenerle miedo.",
     "Así que haces lo único que te queda: escapas por el mar. "
     "Ese mar al que siempre te enseñaron a tenerle miedo."),
    ("Y tu barco… choca contra el cielo. Porque el cielo… era una pared.",
     "Y tu barco... choca contra el cielo. Porque el cielo... era una pared."),
    ("Y lo más loco: hay personas reales que creen vivir así. "
     "Los psiquiatras lo llamaron «el delirio de Truman».",
     "Y lo más loco: hay personas reales que creen vivir así. "
     "Los psiquiatras lo llamaron, el delirio de Truman."),
    ("Por esta película: El show de Truman, con Jim Carrey. Está en Prime Video y Apple TV.",
     "Por esta película: El chou de Truman, con Yim Quéri. Está en Praim Video, y Ápol ti vi."),
    ("Y ahora dime… ¿estás seguro de que a ti no te están grabando?",
     "Y ahora dime... ¿estás seguro de que a ti, no te están grabando?"),
]
LEAD, GAP, TAIL = 0.35, 0.18, 1.6


# ------------------------------------------------------------- voz
def make_voice():
    CLIPS.mkdir(exist_ok=True)
    model = VOICE_DIR / f"{VOICE}.onnx"
    for i, (_, say) in enumerate(LINES):
        out = CLIPS / f"{i + 1:02d}.wav"
        if out.exists():
            continue
        subprocess.run([sys.executable, "-m", "piper", "-m", str(model), "-f", str(out),
                        "--length-scale", "0.86", "--sentence-silence", "0.12"],
                       input=say.encode(), check=True, capture_output=True)


def load(path):
    with wave.open(str(path)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    # recorta silencios al inicio y al final
    env = np.convolve(np.abs(a), np.ones(400) / 400, mode="same")
    idx = np.where(env > 0.01)[0]
    a = a[max(0, idx[0] - 600): idx[-1] + 1200] if len(idx) else a
    return a


make_voice()
VOX = [load(CLIPS / f"{i + 1:02d}.wav") for i in range(len(LINES))]
DURS = [len(v) / SR for v in VOX]
STARTS = []
_t = LEAD
for d in DURS:
    STARTS.append(_t)
    _t += d + GAP
DUR = _t - GAP + TAIL
NF = int(DUR * FPS)


# ------------------------------------------------------------- tiempos de palabras
def word_times(text, dur):
    """Reparte la duración de la frase entre sus palabras (aprox. por letras y pausas)."""
    words = text.split()
    wts = []
    for w in words:
        k = len(w.strip("¿?¡!.,:;«»…")) + 1.5
        pause = 0.0
        if w.endswith("…"):
            pause = 7
        elif w[-1] in ".?!:":
            pause = 5
        elif w[-1] in ",;»":
            pause = 2.5
        wts.append((k, pause))
    total = sum(k + p for k, p in wts)
    out, t = [], 0.0
    for w, (k, p) in zip(words, wts):
        t0 = t
        t += k / total * dur
        out.append((w, t0, t))
        t += p / total * dur
    return out


WORDS = [word_times(txt, d) for (txt, _), d in zip(LINES, DURS)]


def wt(line, needle, nth=0):
    """Momento local en que empieza la palabra que contiene needle."""
    hits = [t0 for w, t0, _ in WORDS[line] if needle.lower() in w.lower()]
    return hits[nth] if hits else 0.0


def chunks(line):
    """Agrupa palabras en bloques cortos para los subtítulos."""
    out, cur = [], []
    for item in WORDS[line]:
        cur.append(item)
        w = item[0]
        if len(cur) >= 4 or w[-1] in ".?!:,…»":
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


CHUNKS = [chunks(i) for i in range(len(LINES))]


# ------------------------------------------------------------- remapeo a la línea de tiempo v1
def pmap(x, anchors):
    for (a0, b0), (a1, b1) in zip(anchors, anchors[1:]):
        if x <= a1 or (a1, b1) == anchors[-1]:
            return b0 + (b1 - b0) * (x - a0) / max(1e-6, a1 - a0)
    return anchors[-1][1]


def anchors_for(i):
    d = DURS[i]
    A = {
        1: [(0, 5.6), (d, 13.6)],
        2: [(0, 14.4), (wt(2, "pum"), 16.0), (d, 19.6)],
        3: [(0, 21.0), (wt(3, "Todos"), 25.0), (d, 29.4)],
        4: [(0, 29.5), (wt(4, "cámaras"), 31.2), (wt(4, "millones"), 35.4), (d, 40.0)],
        5: [(0, 40.2), (d, 45.9)],
        6: [(0, 45.6), (wt(6, "choca"), 46.4), (d, 51.4)],
        7: [(0, 51.6), (d, 59.9)],
        8: [(0, 61.0), (wt(8, "show"), 62.0), (wt(8, "Prime"), 65.0), (d, 66.5)],
    }
    return A.get(i)


def line_at(t):
    """Índice de frase activa y tiempo local dentro de ella."""
    i = 0
    for k, s in enumerate(STARTS):
        if t >= s - (LEAD if k == 0 else GAP):
            i = k
    return i, t - STARTS[i]


# eventos clave en tiempo global
T_PUM = STARTS[2] + wt(2, "pum")
T_CHOCA = STARTS[6] + wt(6, "choca")
T_PARED = STARTS[6] + wt(6, "pared")
T_CAMS = STARTS[4] + wt(4, "cámaras")
T_SHOW = STARTS[0] + wt(0, "show")
T_TITLE = STARTS[8] + wt(8, "show")
T_DELIRIO = STARTS[7] + wt(7, "delirio")
T_DEMASIADO = STARTS[3] + wt(3, "Demasiado")
T_GRAB = STARTS[9] + wt(9, "grabando")
PUNCHES = [(T_SHOW, 0.0), (T_PUM, 0.16), (T_DEMASIADO, 0.12), (T_CAMS, 0.08),
           (T_CHOCA, 0.16), (T_PARED, 0.1), (T_DELIRIO, 0.1), (T_TITLE, 0.12), (T_GRAB, 0.14)]
SHAKES = [(T_PUM, 0.5, 22), (T_CHOCA, 0.6, 26)]


# ------------------------------------------------------------- lienzo v2
class V2Canvas(r.Canvas):
    allow_box = False

    def text_box(self, *a, **k):  # los textos narrativos de v1 se reemplazan por subtítulos
        if self.allow_box:
            super().text_box(*a, **k)


def tv_hook(cv, lt):
    """Frase 1: el pueblo a pantalla completa... que resulta estar en un televisor EN VIVO."""
    cv.vgrad(0, 0, W, H, (24, 20, 44), (8, 8, 12))
    tc = r.town(7.0 + lt * 0.8)
    r.town_people(tc, 7.0 + lt * 0.8)
    s_show = wt(0, "show")
    k = 1.25 - 0.55 * r.ease_out(r.prog(lt, s_show - 0.15, s_show + 0.45))
    sw, sh = 1000 * k, 925 * k
    cx, cy = W / 2, 980
    cv.rrect(cx - sw / 2 - 60 * k, cy - sh / 2 - 60 * k, cx + sw / 2 + 60 * k, cy + sh / 2 + 140 * k,
             50 * k, (70, 60, 75))
    im = tc.flat().resize((int(sw * SS), int(sh * SS)), Image.LANCZOS)
    cv.img.paste(im, (int((cx - sw / 2) * SS), int((cy - sh / 2) * SS)))
    for kx in (-1, 1):
        cv.circle(cx + kx * 120 * k, cy + sh / 2 + 75 * k, 26 * k, (40, 35, 45))
    if lt > s_show:
        cv.rrect(cx - sw / 2 + 30, cy - sh / 2 + 30, cx - sw / 2 + 250, cy - sh / 2 + 95, 12, r.CORAL)
        cv.text(cx - sw / 2 + 140, cy - sh / 2 + 63, "EN VIVO", 38, r.WHITE, stroke=0)


def ending(cv, lt):
    """Frase 10: una cámara te apunta a ti."""
    cv.vgrad(0, 0, W, H, (24, 20, 44), (8, 8, 12))
    rnd = random.Random(int(lt * 12))
    for _ in range(70):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        g = rnd.randint(25, 55)
        cv.rect(x, y, x + rnd.uniform(4, 30), y + 3, (g, g, g + 10))
    z = 2.0 + 4.5 * r.ease_in(r.prog(lt, 0, DURS[9]))
    r.cam_icon(cv, W / 2, 960, z, blink=int(lt * 3) % 2 == 0)
    cv.circle(W / 2 - 6 * z, 960, 9 * z * 0.75, (30, 50, 80))
    cv.circle(W / 2 - 6 * z - 2 * z, 960 - 3 * z, 2.2 * z, (220, 235, 255))


def scene(cv, i, lt):
    if i == 0:
        tv_hook(cv, lt)
    elif i == 9:
        ending(cv, lt)
    else:
        v1t = pmap(lt, anchors_for(i))
        fn = {1: r.s_town, 2: r.s_town, 3: r.s_town, 4: r.s_dome, 5: r.s_sea, 6: r.s_sea,
              7: r.s_fact, 8: r.s_reveal}[i]
        fn(cv, v1t)
        if i == 7:  # dato: nombre del delirio en grande
            a = r.prog(lt, wt(7, "delirio") - 0.1, wt(7, "delirio") + 0.2)
            s = r.back_out(a)
            if a > 0:
                cv.rrect(90, 1380 - 70 * s, 990, 1380 + 70 * s, 35, (60, 45, 20))
                cv.text(W / 2, 1380, "EL DELIRIO DE TRUMAN", int(60 * s) + 1, r.YELLOW, serif=True,
                        stroke=0)
        if i == 8:  # revelación: título y plataformas
            cv.allow_box = True
            s = r.back_out(r.prog(v1t, 62.0, 62.6))
            if v1t >= 62.0:
                cv.text_box(520, "EL SHOW", int(110 * s) + 1, r.YELLOW, serif=True)
                cv.text_box(650, "DE TRUMAN", int(110 * s) + 1, r.YELLOW, serif=True)
                cv.text_box(790, "The Truman Show · 1998", 40, r.WHITE, r.prog(v1t, 62.5, 63.0))
                cv.text_box(855, "con Jim Carrey · dirigida por Peter Weir", 34, r.GREY,
                            r.prog(v1t, 62.8, 63.3))
            else:
                cv.text_box(700, "Esta historia es...", 60, r.GREY, r.prog(v1t, 61.0, 61.3))
            if v1t >= 64.6:
                cv.text_box(1110, "Disponible en Chile en", 42, r.WHITE, r.prog(v1t, 64.6, 65.0))
                cv.text_box(1310, "(arriendo o compra)", 32, r.GREY, r.prog(v1t, 65.0, 65.4))
            cv.allow_box = False


# ------------------------------------------------------------- cámara y subtítulos
CAP_FONT = ImageFont.truetype(r.FONT_B, 66)


def camera_scale(t, i, lt):
    s = 1.0 + 0.06 * r.clamp(lt / max(0.1, DURS[i]))
    for tp, mag in PUNCHES:
        if tp <= t < tp + 0.6:
            s += mag * (1 - r.ease_out((t - tp) / 0.6))
    # golpe de zoom al entrar a cada escena
    if i > 0 and 0 <= lt + GAP < 0.35:
        s += 0.12 * (1 - (lt + GAP) / 0.35)
    return s


def camera_shift(t):
    dx = dy = 0.0
    for tp, dur, amp in SHAKES:
        if tp <= t < tp + dur:
            k = 1 - (t - tp) / dur
            dx += math.sin(t * 95) * amp * k
            dy += math.cos(t * 77) * amp * k
    return dx, dy


def apply_camera(img, s, dx, dy):
    bw, bh = W * SS / s, H * SS / s
    cx, cy = W * SS / 2 + dx * SS, H * SS / 2 + dy * SS
    box = (cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2)
    return img.resize((W, H), Image.LANCZOS, box=box)


def draw_captions(img, i, lt):
    d = ImageDraw.Draw(img)
    for ch in CHUNKS[i]:
        if ch[0][1] - 0.05 <= lt < (ch[-1][2] + 0.6):
            nxt = [c for c in CHUNKS[i] if c[0][1] > ch[0][1]]
            if nxt and lt >= nxt[0][0][1] - 0.05:
                continue
            words = [w for w, _, _ in ch]
            pop = r.back_out(r.prog(lt, ch[0][1] - 0.05, ch[0][1] + 0.12))
            f = CAP_FONT if pop > 0.98 else ImageFont.truetype(r.FONT_B, max(8, int(66 * pop)))
            line = " ".join(words)
            maxw = 960
            # partir en dos renglones si no cabe
            rows = [words]
            if d.textlength(line, font=f) > maxw and len(words) > 1:
                h = (len(words) + 1) // 2
                rows = [words[:h], words[h:]]
            y0 = 1600 - (len(rows) - 1) * 40
            wi = 0
            for row in rows:
                widths = [d.textlength(w + " ", font=f) for w in row]
                x = W / 2 - sum(widths) / 2
                for w, wd in zip(row, widths):
                    _, t0, t1 = ch[wi]
                    cur = max([k for k, c in enumerate(ch) if c[1] - 0.03 <= lt] or [-1])
                    col = r.YELLOW if wi == cur else r.WHITE
                    d.text((x, y0), w, font=f, fill=col, anchor="lm", stroke_width=7,
                           stroke_fill=(10, 10, 16))
                    x += wd
                    wi += 1
                y0 += 82
            break


def draw_rec(img, t, i):
    if i in (0, 7, 8, 9):
        return
    d = ImageDraw.Draw(img)
    if int(t * 2) % 2 == 0:
        d.ellipse([50, 60, 78, 88], fill=r.CORAL)
    f = ImageFont.truetype(r.FONT_B, 30)
    secs = int(t * 37) + 946_080_000  # reloj del "show" que lleva años al aire
    hh, rem = divmod(secs, 3600)
    mm, ss = divmod(rem, 60)
    d.text((92, 74), f"REC   DÍA {hh // 24:,}  {hh % 24:02d}:{mm:02d}:{ss:02d}".replace(",", "."),
           font=f, fill=r.WHITE, anchor="lm", stroke_width=3, stroke_fill=(10, 10, 16))


def frame(fi):
    t = fi / FPS
    i, lt = line_at(t)
    cv = V2Canvas()
    scene(cv, i, lt)
    img = cv.flat()
    dx, dy = camera_shift(t)
    img = apply_camera(img, camera_scale(t, i, lt), dx, dy)
    draw_rec(img, t, i)
    if t < STARTS[-1] + DURS[-1] + 0.3:
        draw_captions(img, i, lt)
    else:  # cierre con nombre de la película
        d = ImageDraw.Draw(img)
        a = r.prog(t, STARTS[-1] + DURS[-1] + 0.3, STARTS[-1] + DURS[-1] + 0.6)
        d.rectangle([0, 0, W, H], fill=None)
        f = ImageFont.truetype(r.FONT_SERIF, 84)
        d.text((W / 2, 1600), "EL SHOW DE TRUMAN", font=f, fill=r.YELLOW + (int(255 * a),),
               anchor="mm", stroke_width=6, stroke_fill=(10, 10, 16))
    # destello blanco en cada corte
    for s in STARTS[1:]:
        cut = s - GAP
        if cut <= t < cut + 0.12:
            img = Image.blend(img, Image.new("RGB", (W, H), r.WHITE), 0.6 * (1 - (t - cut) / 0.12))
    if T_PUM <= t < T_PUM + 0.1 or T_CHOCA <= t < T_CHOCA + 0.1:
        img = Image.blend(img, Image.new("RGB", (W, H), r.WHITE), 0.5)
    # barra de progreso
    ImageDraw.Draw(img).rectangle([0, H - 10, W * t / DUR, H], fill=r.YELLOW)
    k = min(r.prog(t, 0, 0.2), 1 - r.prog(t, DUR - 0.5, DUR))
    if k < 1:
        img = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), img, r.clamp(k))
    return img


# ------------------------------------------------------------- audio
ASR = 44100


def tone(f, dur, vol, decay=6.0, noise=False, seed=1):
    n = int(ASR * dur)
    tt = np.arange(n) / ASR
    w = np.random.default_rng(seed).uniform(-1, 1, n) if noise else np.sin(2 * np.pi * f * tt)
    return w * np.exp(-decay * tt) * np.minimum(1, tt / 0.003) * vol


def whoosh(dur=0.35, vol=0.25, seed=2):
    n = int(ASR * dur)
    x = np.random.default_rng(seed).uniform(-1, 1, n)
    out = np.zeros(n)
    tt = np.arange(n) / ASR
    a = 0.0
    for k in range(n):  # filtro paso bajo que se abre y se cierra
        c = 0.02 + 0.25 * math.sin(math.pi * k / n)
        a += c * (x[k] - a)
        out[k] = a
    return out * np.sin(np.pi * tt / dur) * vol * 3


def audio():
    n = int(ASR * DUR)
    tt = np.arange(n) / ASR
    music = np.zeros(n)
    sfx = np.zeros(n)
    voice = np.zeros(n)

    def add(buf, at, sig):
        s = int(at * ASR)
        e = min(n, s + len(sig))
        if 0 <= s < n:
            buf[s:e] += sig[: e - s]

    # voz: remuestreo 22,05 -> 44,1 kHz
    for st, v in zip(STARTS, VOX):
        up = np.interp(np.arange(len(v) * 2) / 2, np.arange(len(v)), v)
        add(voice, st, up / max(1e-6, np.abs(up).max()) * 0.9)

    # música: pulso tenso (Dm - Bb - Gm - A) a 110 bpm con hi-hat
    beat = 60 / 110
    chords = [(146.8, 174.6, 220.0), (116.5, 146.8, 174.6), (98.0, 116.5, 146.8),
              (110.0, 138.6, 164.8)]
    nb = int(DUR / beat)
    for b in range(nb):
        t0 = b * beat
        ch = chords[(b // 8) % 4]
        add(music, t0, tone(ch[0] / 2, beat * 0.9, 0.35, 5))           # bajo
        add(music, t0 + beat / 2, tone(0, 0.05, 0.06, 90, noise=True, seed=b))  # hi-hat
        if b % 2 == 0:
            add(music, t0, tone(ch[(b // 2) % 3] * 2, beat * 1.5, 0.07, 4))
        if b % 4 == 0:
            add(music, t0, tone(55, 0.3, 0.4, 14))                       # bombo
    # colchón
    for b in range(0, nb, 8):
        ch = chords[(b // 8) % 4]
        seg_len = 8 * beat
        s0, s1 = int(b * beat * ASR), min(n, int((b * beat + seg_len) * ASR))
        seg = tt[s0:s1] - b * beat
        env = np.minimum(1, seg / 0.4) * np.minimum(1, (seg_len - seg) / 0.4)
        for f in ch:
            music[s0:s1] += 0.05 * env * np.sin(2 * np.pi * f * seg)

    # efectos
    for s in STARTS[1:]:
        add(sfx, s - GAP - 0.2, whoosh(seed=int(s * 10)))
    add(sfx, T_SHOW, tone(80, 1.0, 0.6, 4))
    add(sfx, T_PUM, tone(55, 1.2, 0.9, 3))
    add(sfx, T_PUM, tone(0, 0.6, 0.6, 7, noise=True, seed=3))
    add(sfx, T_DEMASIADO, tone(150, 1.2, 0.3, 2) + tone(159, 1.2, 0.3, 2))
    for k in range(9):
        add(sfx, T_CAMS + k * 0.15, tone(1500 + k * 60, 0.08, 0.15, 40))
    add(sfx, STARTS[5] + DURS[5] * 0.55, tone(0, 2.0, 0.5, 2, noise=True, seed=11))  # trueno
    add(sfx, T_CHOCA, tone(70, 1.0, 0.9, 4))
    add(sfx, T_CHOCA, tone(0, 0.5, 0.6, 9, noise=True, seed=4))
    add(sfx, T_TITLE, tone(65.4, 2.5, 0.8, 1.5) + tone(130.8, 2.5, 0.4, 1.5))
    add(sfx, T_GRAB, tone(1000, 0.15, 0.3, 10))
    add(sfx, T_GRAB + 0.2, tone(1000, 0.15, 0.3, 10))

    # la música baja cuando hay voz (ducking) y se corta antes del "¡pum!" y el choque
    env = np.convolve(np.abs(voice), np.ones(4410) / 4410, mode="same")
    duck = 1 - 0.6 * np.clip(env / 0.05, 0, 1)
    duck = np.convolve(duck, np.ones(2205) / 2205, mode="same")
    for tp in (T_PUM, T_CHOCA, T_TITLE):
        s0, s1 = int((tp - 0.5) * ASR), int((tp + 0.05) * ASR)
        duck[s0:s1] *= np.linspace(1, 0.05, s1 - s0)
    mix_ = music * duck * 0.55 + sfx * 0.5 + voice
    mix_ *= np.minimum(1, tt / 0.2) * np.minimum(1, (DUR - tt) / 1.0)
    mix_ = np.tanh(mix_ * 1.2) / np.tanh(1.2)
    mix_ = mix_ / max(1e-9, np.abs(mix_).max()) * 0.9
    path = HERE / "audio_v2.wav"
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(ASR)
        w.writeframes((mix_ * 32767).astype(np.int16).tobytes())
    return path


def main():
    if len(sys.argv) > 1:
        for s in sys.argv[1:]:
            frame(int(float(s) * FPS)).save(HERE / f"preview_{s}.png")
        return
    wav = audio()
    out = HERE / "video_v2.mp4"
    p = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", str(wav),
         "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE)
    for fi in range(NF):
        p.stdin.write(frame(fi).tobytes())
        if fi % 300 == 0:
            print(f"frame {fi}/{NF}", flush=True)
    p.stdin.close()
    p.wait()
    wav.unlink()
    print("listo:", out, f"({DUR:.1f} s)")


if __name__ == "__main__":
    main()
