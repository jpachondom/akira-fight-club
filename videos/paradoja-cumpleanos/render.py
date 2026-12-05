"""Video explicativo animado en 2D: "La paradoja del cumpleaños".

Genera video.mp4 (1080x1920, 30 fps) con PIL + numpy + ffmpeg.
Uso:  python3 render.py
"""
import math
import random
import subprocess
import wave
from datetime import date, timedelta
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
W, H = 1080, 1920
SS = 2  # supersampling para bordes suaves
FPS = 30
DUR = 66.0
NF = int(DUR * FPS)

BG = (15, 18, 38)
BG2 = (28, 32, 66)
WHITE = (245, 245, 250)
GREY = (140, 145, 175)
YELLOW = (255, 204, 51)
CORAL = (255, 90, 95)
TEAL = (46, 196, 182)
PURPLE = (155, 120, 255)
PALETTE = [YELLOW, CORAL, TEAL, PURPLE, (90, 170, 255), (255, 150, 70)]

FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
_fonts = {}


def font(size, bold=True):
    key = (size, bold)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(FONT_B if bold else FONT_R, int(size * SS))
    return _fonts[key]


# ---------------------------------------------------------------- utilidades
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def prog(t, t0, t1):
    return clamp((t - t0) / (t1 - t0)) if t1 > t0 else float(t >= t0)


def ease_out(x):
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    return 3 * x * x - 2 * x * x * x


def back_out(x):
    c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def mix(c1, c2, a):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * a) for i in range(3))


def fade(t, t0, t1, fin=0.4, fout=0.4):
    """Opacidad de un elemento visible entre t0 y t1."""
    if t < t0 or t > t1:
        return 0.0
    return min(prog(t, t0, t0 + fin), 1 - prog(t, t1 - fout, t1))


class Canvas:
    def __init__(self):
        self.img = Image.new("RGB", (W * SS, H * SS), BG)
        self.d = ImageDraw.Draw(self.img)

    def s(self, v):
        return v * SS

    def circle(self, x, y, r, fill, alpha=1.0, outline=None, width=0):
        if r <= 0 or alpha <= 0:
            return
        fill = mix(BG, fill, alpha) if fill else None
        oc = mix(BG, outline, alpha) if outline else None
        self.d.ellipse([self.s(x - r), self.s(y - r), self.s(x + r), self.s(y + r)],
                       fill=fill, outline=oc, width=int(width * SS))

    def rrect(self, x0, y0, x1, y1, rad, fill, alpha=1.0, outline=None, width=0):
        if alpha <= 0:
            return
        self.d.rounded_rectangle([self.s(x0), self.s(y0), self.s(x1), self.s(y1)],
                                 radius=self.s(rad),
                                 fill=mix(BG, fill, alpha) if fill else None,
                                 outline=mix(BG, outline, alpha) if outline else None,
                                 width=int(width * SS))

    def line(self, pts, color, w, alpha=1.0, base=BG):
        if alpha <= 0:
            return
        self.d.line([(self.s(x), self.s(y)) for x, y in pts], fill=mix(base, color, alpha),
                    width=max(1, int(w * SS)), joint="curve")

    def text(self, x, y, s, size, color, alpha=1.0, bold=True, anchor="mm"):
        if alpha <= 0:
            return
        self.d.text((self.s(x), self.s(y)), s, font=font(size, bold),
                    fill=mix(BG, color, alpha), anchor=anchor)

    def text_box(self, y, s, size, color, alpha=1.0, maxw=920, gap=1.25, bold=True):
        """Texto centrado con salto de línea automático."""
        if alpha <= 0:
            return
        f = font(size, bold)
        lines, cur = [], ""
        for word in s.split():
            test = (cur + " " + word).strip()
            if self.d.textlength(test, font=f) / SS > maxw and cur:
                lines.append(cur)
                cur = word
            else:
                cur = test
        lines.append(cur)
        total = (len(lines) - 1) * size * gap
        for i, ln in enumerate(lines):
            self.text(W / 2, y - total / 2 + i * size * gap, ln, size, color, alpha, bold)

    def rich(self, y, parts, size, alpha=1.0):
        """Una línea con trozos de distinto color: [(texto, color), ...]."""
        f = font(size)
        widths = [self.d.textlength(p, font=f) / SS for p, _ in parts]
        x = W / 2 - sum(widths) / 2
        for (p, c), w in zip(parts, widths):
            self.text(x, y, p, size, c, alpha, anchor="lm")
            x += w

    def out(self):
        return self.img.resize((W, H), Image.LANCZOS)


def person(cv, x, y, sc, color, alpha=1.0, glow=0.0):
    if sc <= 0 or alpha <= 0:
        return
    if glow > 0:
        cv.circle(x, y + 10 * sc, 62 * sc, color, alpha * glow * 0.35)
    cv.rrect(x - 26 * sc, y + 2 * sc, x + 26 * sc, y + 52 * sc, 22 * sc, color, alpha)
    cv.circle(x, y - 18 * sc, 19 * sc, color, alpha)
    cv.circle(x - 6 * sc, y - 20 * sc, 3 * sc, BG, alpha)
    cv.circle(x + 6 * sc, y - 20 * sc, 3 * sc, BG, alpha)


def background(cv, t):
    # Puntos flotantes suaves
    rnd = random.Random(7)
    for _ in range(40):
        x0, y0 = rnd.uniform(0, W), rnd.uniform(0, H)
        sp, r = rnd.uniform(8, 25), rnd.uniform(2, 5)
        y = (y0 - t * sp) % H
        x = x0 + math.sin(t * 0.5 + y0) * 15
        cv.circle(x, y, r, BG2, 1.0)


# ---------------------------------------------------------------- datos
N = 23
CX, CY, RAD = 540, 1080, 330
PEOPLE = []
for i in range(N):
    a = -math.pi / 2 + 2 * math.pi * i / N
    PEOPLE.append((CX + RAD * math.cos(a), CY + RAD * math.sin(a), PALETTE[i % len(PALETTE)]))
PAIRS = [(i, j) for i in range(N) for j in range(i + 1, N)]
random.Random(3).shuffle(PAIRS)
PAIRS = [p for p in PAIRS if 0 not in p]
PAIRS = [(0, j) for j in range(1, N)] + PAIRS  # primero los de "tú"


def p_match(n):
    """Probabilidad de coincidencia; interpola entre enteros para una curva suave."""
    def exact(m):
        p = 1.0
        for k in range(m):
            p *= (365 - k) / 365
        return 1 - p
    lo = int(n)
    return exact(lo) + (exact(lo + 1) - exact(lo)) * (n - lo)


# Simulación del calendario (semilla con coincidencia en la persona 23)
SIM = []
_r, _seen = random.Random(64), {}
while True:
    d = _r.randrange(365)
    SIM.append(d)
    if d in _seen:
        SIM_HIT = (_seen[d], len(SIM) - 1)
        break
    _seen[d] = len(SIM) - 1
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def dia(d):
    x = date(2025, 1, 1) + timedelta(days=d)
    return f"{x.day} de {MESES[x.month - 1]}"


# ---------------------------------------------------------------- escenas
def scene_people(cv, t):
    """Escenas 1-4: la sala con 23 personas."""
    if t > 31.5:
        return
    out = 1 - prog(t, 30.6, 31.4)
    # Líneas de parejas (escena 4)
    if t >= 18.5:
        n_you = int(22 * ease_out(prog(t, 18.5, 21.0)))
        n_all = 22 + int((len(PAIRS) - 22) * ease_in_out(prog(t, 23.0, 28.0)))
        shown = n_you if t < 23.0 else n_all
        for k, (i, j) in enumerate(PAIRS[:shown]):
            c = YELLOW if k < 22 else TEAL
            a = (0.85 if k < 22 else 0.4) * out
            if t >= 23.0 and k < 22:
                a = 0.5 * out
            cv.line([PEOPLE[i][:2], PEOPLE[j][:2]], c, 2.5, a)
    for i, (x, y, c) in enumerate(PEOPLE):
        t0 = 0.6 + i * 0.1
        sc = back_out(prog(t, t0, t0 + 0.45)) if t >= t0 else 0
        bob = math.sin(t * 2.2 + i) * 4
        hl = 0.0
        dim = 1.0
        if 17.5 <= t < 23.0:
            if i == 0:
                hl = 1.0
            else:
                dim = 0.55
        if 12.0 <= t < 17.0:
            dim = 0.35
        if 6.5 <= t < 12.0:
            dim = 0.7
        person(cv, x, y + bob, sc * 0.95, c, dim * out, glow=hl)
        if i == 0 and 17.5 <= t < 23.0:
            cv.text(x, y - 75, "TÚ", 34, YELLOW, fade(t, 17.5, 23.0, 0.3, 0.3))


def scene_text(cv, t):
    # Escena 1: gancho
    cv.text_box(300, "Hay 23 personas en una sala.", 56, WHITE, fade(t, 0.3, 6.6))
    cv.text_box(470, "¿Qué probabilidad hay de que dos cumplan años el MISMO día?", 46,
                YELLOW, fade(t, 2.8, 6.6))
    a = fade(t, 3.2, 6.6)
    if a:
        cv.text(CX, CY + 10, "?", int(140 + 15 * math.sin(t * 4)), WHITE, a)

    # Escena 2: intuición
    cv.text_box(300, "Tu intuición dice...", 62, WHITE, fade(t, 6.8, 12.0))
    a = fade(t, 7.6, 12.0)
    if a:
        cv.rrect(190, CY - 95, 890, CY + 95, 40, BG2, a)
        cv.text(CX, CY, "23 / 365 ≈ 6%", 80, WHITE, a)
        s = ease_out(prog(t, 9.8, 10.4))
        if s > 0:
            cv.line([(220, CY + 40), (220 + 640 * s, CY - 40)], CORAL, 12, a)
    cv.text_box(1460, "Casi imposible, ¿no?", 50, GREY, fade(t, 8.6, 12.0))

    # Escena 3: revelación
    cv.text_box(300, "En realidad...", 62, WHITE, fade(t, 12.1, 17.0))
    a = fade(t, 13.0, 17.0, 0.1)
    if a:
        sc = back_out(prog(t, 13.0, 13.6))
        pulse = 1 + 0.03 * math.sin(t * 6)
        cv.circle(CX, CY, 280 * sc * pulse, CORAL, 0.25 * a)
        cv.text(CX, CY, "50%", int(230 * sc * pulse) + 1, YELLOW, a)
    cv.text_box(1500, "Lo mismo que lanzar una moneda.", 50, WHITE, fade(t, 14.3, 17.0))

    # Escena 4: las parejas
    cv.text_box(300, "El truco: no se trata solo de TI.", 50, WHITE, fade(t, 17.3, 22.9))
    cv.text_box(1560, "Tú te comparas con 22 personas.", 48, YELLOW, fade(t, 19.0, 22.9))
    cv.text_box(300, "Pero cada persona se compara con todas las demás.", 52, WHITE,
                fade(t, 23.0, 31.0))
    a = fade(t, 23.2, 31.0)
    if a:
        n = 22 + int(231 * ease_in_out(prog(t, 23.0, 28.0)))
        cv.rich(1560, [("Parejas: ", WHITE), (str(n), TEAL)], 64, a)
    a = fade(t, 28.3, 31.0)
    if a:
        cv.rich(1680, [("23 × 22 ÷ 2 = ", GREY), ("253", TEAL), (" oportunidades", GREY)], 42, a)


def scene_graph(cv, t):
    a = fade(t, 31.3, 45.0)
    if a <= 0:
        return
    cv.text_box(300, "Probabilidad de que dos coincidan", 54, WHITE, a)
    x0, y0, x1, y1 = 140, 1450, 960, 650  # origen abajo-izq, techo arriba-der
    nmax = 75

    def P(n, p):
        return x0 + (x1 - x0) * n / nmax, y0 + (y1 - y0) * p

    # ejes y rejilla
    for p in (0.25, 0.5, 0.75, 1.0):
        cv.line([P(0, p), P(nmax, p)], BG2, 2, a)
        cv.text(x0 - 20, P(0, p)[1], f"{int(p*100)}%", 28, GREY, a, anchor="rm")
    for n in (0, 10, 20, 30, 40, 50, 60, 70):
        cv.text(P(n, 0)[0], y0 + 35, str(n), 28, GREY, a)
    cv.line([(x0, y1 - 20), (x0, y0), (x1 + 20, y0)], GREY, 4, a)
    cv.text(W / 2, y0 + 95, "personas en la sala", 32, GREY, a)

    # curva
    draw = ease_in_out(prog(t, 32.3, 36.5))
    nn = draw * nmax
    pts = [P(n / 4, p_match(n / 4)) for n in range(0, int(nn * 4) + 1)]
    if len(pts) > 1:
        cv.line(pts, YELLOW, 8, a)

    marks = [(23, 37.0, "50,7%", CORAL), (41, 39.2, "90%", TEAL),
             (57, 41.4, "99%", PURPLE), (70, 43.3, "99,9%", YELLOW)]
    for n, tm, lab, c in marks:
        m = fade(t, tm, 45.0, 0.3) * a
        if m <= 0:
            continue
        px, py = P(n, p_match(n))
        cv.line([(px, y0), (px, py)], c, 3, m * 0.7)
        cv.circle(px, py, 16 * back_out(prog(t, tm, tm + 0.4)), c, m)
        ly = py - 55
        lx = px - 70 if n >= 57 else px
        if n == 23:
            lx, ly = px - 100, py - 10
        cv.text(lx, ly, lab, 38, c, m)
        if n == 23:
            cv.text(px + 85, py + 40, "con 23", 30, c, m)
    cv.text_box(1670, "Con solo 70 personas, es prácticamente seguro.", 44, WHITE,
                fade(t, 43.6, 45.0, 0.3, 0.3))


def scene_sim(cv, t):
    a = fade(t, 45.2, 58.0)
    if a <= 0:
        return
    cv.text_box(280, "Hagamos la prueba", 60, WHITE, a)
    cols, rows = 25, 15
    cell, gap = 34, 4
    gw = cols * cell + (cols - 1) * gap
    gx = (W - gw) / 2
    gy = 520
    t_start, step = 46.4, 0.38
    shown = int(clamp((t - t_start) / step, 0, len(SIM))) if t >= t_start else 0
    hit_t = t_start + step * (len(SIM) - 1)
    hit = t >= hit_t
    filled = {}
    for k in range(shown):
        filled.setdefault(SIM[k], []).append(k)
    for d in range(365):
        r_, c_ = divmod(d, cols)
        x = gx + c_ * (cell + gap)
        y = gy + r_ * (cell + gap)
        col = BG2
        if d in filled:
            k = filled[d][-1]
            col = PALETTE[k % len(PALETTE)]
            if hit and d == SIM[-1]:
                col = CORAL if int((t - hit_t) * 6) % 2 == 0 or t > hit_t + 1.5 else WHITE
        cv.rrect(x, y, x + cell, y + cell, 7, col, a)
        if hit and d == SIM[-1]:
            g = ease_out(prog(t, hit_t, hit_t + 0.5))
            cv.circle(x + cell / 2, y + cell / 2, 30 + 60 * g, CORAL, (1 - g) * a, outline=CORAL)
    cv.text(W / 2, gy + rows * (cell + gap) + 30, "Cada casilla = un día del año", 30, GREY, a)
    cnt = min(shown, len(SIM))
    cv.rich(1280, [("Persona #", WHITE), (str(max(cnt, 1)), YELLOW)], 70, a)
    if hit:
        h = fade(t, hit_t, 58.0, 0.2)
        cv.rrect(110, 1400, 970, 1640, 40, CORAL, h * 0.95)
        cv.text(W / 2, 1470, "¡COINCIDENCIA!", 66, WHITE, h)
        cv.text(W / 2, 1565, f"Personas #{SIM_HIT[0]+1} y #{SIM_HIT[1]+1}: {dia(SIM[-1])}", 40,
                WHITE, h, bold=False)


def scene_outro(cv, t):
    a = fade(t, 58.2, DUR + 1, 0.5)
    if a <= 0:
        return
    sc = back_out(prog(t, 58.2, 58.9))
    cv.text_box(520, "Se llama", 52, GREY, a)
    cv.text_box(660, "La paradoja", int(92 * sc) + 1, YELLOW, a)
    cv.text_box(780, "del cumpleaños", int(92 * sc) + 1, YELLOW, a)
    # pastel
    pa = fade(t, 59.2, DUR + 1, 0.5)
    if pa:
        bx, by = CX, 1100
        cv.rrect(bx - 170, by, bx + 170, by + 150, 30, CORAL, pa)
        cv.rrect(bx - 170, by, bx + 170, by + 45, 25, (255, 230, 235), pa)
        for k in range(3):
            fx = bx - 90 + k * 90
            cv.rrect(fx - 9, by - 80, fx + 9, by, 5, TEAL, pa)
            fl = 1 + 0.15 * math.sin(t * 12 + k)
            cv.circle(fx, by - 100, 16 * fl, YELLOW, pa)
    cv.text_box(1440, "Nuestro cerebro piensa en personas, pero la clave está en las parejas.",
                44, WHITE, fade(t, 60.3, DUR + 1, 0.5), maxw=880)
    cv.text_box(1680, "Pruébalo en tu próxima fiesta.", 48, TEAL, fade(t, 62.0, DUR + 1, 0.5))


def frame(i):
    t = i / FPS
    cv = Canvas()
    background(cv, t)
    scene_people(cv, t)
    scene_text(cv, t)
    scene_graph(cv, t)
    scene_sim(cv, t)
    scene_outro(cv, t)
    # barra de progreso
    cv.rrect(0, H - 10, W * t / DUR, H, 0, YELLOW, 0.8)
    img = cv.out()
    # fundido a negro al final y entrada
    k = min(prog(t, 0, 0.4), 1 - prog(t, DUR - 0.6, DUR))
    if k < 1:
        img = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), img, k)
    return img


# ---------------------------------------------------------------- audio
SR = 44100


def tone(f, dur, vol, decay=8.0, kind="sine"):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    if kind == "noise":
        w = np.random.default_rng(1).uniform(-1, 1, n)
    else:
        w = np.sin(2 * np.pi * f * tt)
    env = np.exp(-decay * tt) * np.minimum(1, tt * 400)
    return w * env * vol


def audio():
    n = int(SR * DUR)
    out = np.zeros(n)
    tt = np.arange(n) / SR
    # colchón musical: acordes suaves (Am - F - C - G), 4 s cada uno
    chords = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 261.6, 329.6), (196.0, 246.9, 293.7)]
    for ci in range(int(DUR / 4) + 1):
        t0 = ci * 4
        s0, s1 = int(t0 * SR), min(n, int((t0 + 4.2) * SR))
        if s0 >= n:
            break
        seg = tt[s0:s1] - t0
        env = np.minimum(1, seg / 0.8) * np.minimum(1, (4.2 - seg) / 0.8)
        for f in chords[ci % 4]:
            out[s0:s1] += 0.035 * env * (np.sin(2 * np.pi * f * seg) + 0.3 * np.sin(2 * np.pi * 2 * f * seg))
        # bajo con pulso
        for b in range(8):
            bs = int((t0 + b * 0.5) * SR)
            k = tone(chords[ci % 4][0] / 2, 0.45, 0.10, decay=7)
            e = min(n, bs + len(k))
            if bs < n:
                out[bs:e] += k[: e - bs]
    # tick suave tipo reloj
    for b in np.arange(0, DUR, 0.5):
        s = int(b * SR)
        k = tone(2400, 0.03, 0.015, decay=120)
        out[s:s + len(k)] += k[: max(0, min(len(k), n - s))]

    def add(at, sig):
        s = int(at * SR)
        e = min(n, s + len(sig))
        if s < n:
            out[s:e] += sig[: e - s]

    for i in range(N):  # pops de personas
        add(0.6 + i * 0.1, tone(600 + i * 25, 0.12, 0.12, decay=30))
    add(10.0, tone(160, 0.4, 0.25, decay=10))           # tachado
    add(13.0, tone(523, 0.8, 0.2, 4) + tone(659, 0.8, 0.15, 4) + tone(784, 0.8, 0.15, 4))  # 50%
    for k in range(22):  # líneas tuyas
        add(18.5 + 2.5 * (1 - (1 - k / 22) ** (1 / 3)), tone(900 + k * 20, 0.06, 0.05, 50))
    for k in range(0, 60):
        add(23.0 + k * 5 / 60, tone(1200 + k * 10, 0.04, 0.025, 60))
    for tm in (37.0, 39.2, 41.4, 43.3):
        add(tm, tone(880, 0.3, 0.12, 12))
    t_start, step = 46.4, 0.38
    for k in range(len(SIM) - 1):
        add(t_start + step * (k + 1), tone(700 + (SIM[k] % 12) * 40, 0.08, 0.08, 35))
    hit_t = t_start + step * (len(SIM) - 1)
    add(hit_t, tone(988, 0.9, 0.22, 4) + tone(1319, 0.9, 0.18, 4))
    add(58.2, tone(392, 1.2, 0.15, 3) + tone(523, 1.2, 0.15, 3) + tone(659, 1.2, 0.12, 3))
    # fundidos
    out *= np.minimum(1, tt / 0.5) * np.minimum(1, (DUR - tt) / 1.5)
    out = out / max(1e-9, np.abs(out).max()) * 0.85
    pcm = (out * 32767).astype(np.int16)
    path = HERE / "audio.wav"
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return path


def main():
    import sys
    if len(sys.argv) > 1:  # vista previa: python3 render.py 13.5 30 ...
        for s in sys.argv[1:]:
            frame(int(float(s) * FPS)).save(HERE / f"preview_{s}.png")
        return
    wav = audio()
    out = HERE / "video.mp4"
    p = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", str(wav),
         "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE)
    for i in range(NF):
        p.stdin.write(frame(i).tobytes())
        if i % 150 == 0:
            print(f"frame {i}/{NF}", flush=True)
    p.stdin.close()
    p.wait()
    wav.unlink()
    print("listo:", out)


if __name__ == "__main__":
    main()
