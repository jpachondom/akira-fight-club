"""Video explicativo animado en 2D: "¿Por qué en el cine las ruedas giran al revés?"

Genera video.mp4 (1080x1920, 30 fps) con PIL + numpy + ffmpeg.
Uso:  python3 render.py            (video completo)
      python3 render.py 10 20.5    (solo fotogramas de vista previa)
"""
import math
import random
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
W, H = 1080, 1920
SS = 2
FPS = 30
DUR = 64.0
NF = int(DUR * FPS)

BG = (16, 14, 24)
BG2 = (34, 30, 48)
WHITE = (245, 242, 235)
GREY = (150, 145, 165)
YELLOW = (255, 200, 60)
CORAL = (255, 85, 90)
TEAL = (50, 200, 185)
CREAM = (242, 232, 205)
FILM = (30, 26, 22)
TIRE = (55, 55, 62)
RIM = (200, 200, 210)

FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
_fonts = {}


def font(size):
    if size not in _fonts:
        _fonts[size] = ImageFont.truetype(FONT_B, int(size * SS))
    return _fonts[size]


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def prog(t, t0, t1):
    return clamp((t - t0) / (t1 - t0))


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
    if t < t0 or t > t1:
        return 0.0
    return min(prog(t, t0, t0 + fin), 1 - prog(t, t1 - fout, t1))


class Canvas:
    def __init__(self):
        self.img = Image.new("RGB", (W * SS, H * SS), BG)
        self.d = ImageDraw.Draw(self.img)

    def P(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def circle(self, x, y, r, fill=None, alpha=1.0, outline=None, width=0, base=BG):
        if r <= 0 or alpha <= 0:
            return
        self.d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS],
                       fill=mix(base, fill, alpha) if fill else None,
                       outline=mix(base, outline, alpha) if outline else None,
                       width=int(width * SS))

    def rrect(self, x0, y0, x1, y1, rad, fill=None, alpha=1.0, outline=None, width=0, base=BG):
        if alpha <= 0:
            return
        self.d.rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], radius=rad * SS,
                                 fill=mix(base, fill, alpha) if fill else None,
                                 outline=mix(base, outline, alpha) if outline else None,
                                 width=int(width * SS))

    def line(self, pts, color, w, alpha=1.0, base=BG):
        if alpha <= 0:
            return
        self.d.line(self.P(pts), fill=mix(base, color, alpha), width=max(1, int(w * SS)),
                    joint="curve")

    def poly(self, pts, color, alpha=1.0, base=BG):
        if alpha <= 0:
            return
        self.d.polygon(self.P(pts), fill=mix(base, color, alpha))

    def text(self, x, y, s, size, color, alpha=1.0, anchor="mm", base=BG):
        if alpha <= 0:
            return
        self.d.text((x * SS, y * SS), s, font=font(size), fill=mix(base, color, alpha),
                    anchor=anchor)

    def text_box(self, y, s, size, color, alpha=1.0, maxw=940, gap=1.25):
        if alpha <= 0:
            return
        f = font(size)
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
            self.text(W / 2, y - total / 2 + i * size * gap, ln, size, color, alpha)

    def arc_arrow(self, cx, cy, r, a0, a1, color, w, alpha=1.0):
        """Flecha curva de ángulo a0 a a1 (grados, 0 = arriba, sentido horario +)."""
        if alpha <= 0 or abs(a1 - a0) < 1:
            return
        n = max(2, int(abs(a1 - a0) / 3))
        pts = []
        for k in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * k / n)
            pts.append((cx + r * math.sin(a), cy - r * math.cos(a)))
        self.line(pts[:-1], color, w, alpha)
        a = math.radians(a1)
        tip = (cx + r * math.sin(a), cy - r * math.cos(a))
        d = 1 if a1 > a0 else -1
        tang = (math.cos(a) * d, math.sin(a) * d)
        nor = (math.sin(a), -math.cos(a))
        L = w * 2.6
        back = (tip[0] - tang[0] * L, tip[1] - tang[1] * L)
        self.poly([tip, (back[0] + nor[0] * L * 0.7, back[1] + nor[1] * L * 0.7),
                   (back[0] - nor[0] * L * 0.7, back[1] - nor[1] * L * 0.7)], color, alpha)

    def out(self):
        return self.img.resize((W, H), Image.LANCZOS)


# ------------------------------------------------------------- dibujos
CYCLE = 8  # fotos por cada rebote de la pelota


def ball_height(k):
    u = (k % CYCLE) / CYCLE
    return 1 - (2 * u - 1) ** 2  # parábola: sube y cae como una pelota real


def film_frame(cv, x0, y0, w, h, k, alpha=1.0, label=True):
    """Un fotograma: pelota saltando, foto número k."""
    cv.rrect(x0, y0, x0 + w, y0 + h, 8, CREAM, alpha, base=FILM)
    gy = y0 + h * 0.85
    cv.line([(x0 + 10, gy), (x0 + w - 10, gy)], (120, 110, 95), 3, alpha, base=CREAM)
    r = h * 0.11
    hgt = ball_height(k)
    by = gy - r - hgt * h * 0.6
    sq = 1.0 if hgt > 0.08 else 1.3
    sw = r * (1.2 - hgt * 0.6)
    cv.d.ellipse([(x0 + w / 2 - sw) * SS, (gy - sw * 0.18) * SS, (x0 + w / 2 + sw) * SS,
                  (gy + sw * 0.18) * SS], fill=mix(FILM, (190, 178, 150), alpha))
    cv.d.ellipse([(x0 + w / 2 - r * sq) * SS, (by - r / sq) * SS,
                  (x0 + w / 2 + r * sq) * SS, (by + r / sq) * SS],
                 fill=mix(FILM, CORAL, alpha))
    if label:
        cv.text(x0 + 12, y0 + 18, str(k + 1), 20, (140, 130, 110), alpha, anchor="lm", base=CREAM)


def film_strip(cv, cx, w, pos, alpha=1.0, blur=0.0, top=0, bottom=H):
    """Cinta vertical que avanza hacia arriba; pos = fotos recorridas (float)."""
    if alpha <= 0:
        return
    fw = w - 90
    fh = fw * 0.75
    pitch = fh + 26
    x0 = cx - w / 2
    cv.d.rectangle([x0 * SS, top * SS, (x0 + w) * SS, bottom * SS], fill=mix(BG, FILM, alpha))
    off = (pos % 1) * pitch
    first = int(pos)
    y = top + 40 - off
    k = first
    while y < bottom:
        if y + fh > top:
            film_frame(cv, cx - fw / 2, y, fw, fh, k, alpha * (1 - blur * 0.75))
        k += 1
        y += pitch
    # perforaciones
    hp = 34
    hoff = (pos * pitch) % hp
    yy = top - hoff
    while yy < bottom:
        for hx in (x0 + 14, x0 + w - 30):
            cv.rrect(hx, yy + 6, hx + 16, yy + 22, 4, BG, alpha, base=FILM)
        yy += hp
    # recorta lo que asoma fuera de la cinta
    if top > 0:
        cv.d.rectangle([x0 * SS, (top - 260) * SS, (x0 + w) * SS, top * SS], fill=BG)
    if bottom < H:
        cv.d.rectangle([x0 * SS, bottom * SS, (x0 + w) * SS, (bottom + 260) * SS], fill=BG)
    if blur > 0:
        for i in range(14):
            yy = top + (i * 137 + pos * 400) % (bottom - top)
            cv.line([(cx - fw / 2, yy), (cx + fw / 2, yy)], (90, 80, 70), 3, alpha * blur * 0.6)


def wheel(cv, cx, cy, r, ang, alpha=1.0, spokes=8, hl=None, hl_col=YELLOW, base=BG):
    """Rueda; ang en grados (horario). hl = índice del rayo resaltado."""
    if alpha <= 0:
        return
    cv.circle(cx, cy, r, TIRE, alpha, base=base)
    cv.circle(cx, cy, r * 0.8, (35, 35, 42), alpha, base=base)
    cv.circle(cx, cy, r * 0.8, None, alpha, outline=RIM, width=max(2, r * 0.05), base=base)
    for s in range(spokes):
        a = math.radians(ang + s * 360 / spokes)
        col = RIM
        wdt = max(2, r * 0.06)
        if hl is not None and s in (hl if isinstance(hl, (list, tuple)) else [hl]):
            col = hl_col if not isinstance(hl_col, dict) else hl_col[s]
            wdt *= 1.6
        cv.line([(cx, cy), (cx + r * 0.78 * math.sin(a), cy - r * 0.78 * math.cos(a))], col,
                wdt, alpha, base=base)
    cv.circle(cx, cy, r * 0.14, RIM, alpha, base=base)
    cv.circle(cx, cy, r * 0.06, TIRE, alpha, base=base)


def blurred_wheel(cv, cx, cy, r, t, alpha=1.0):
    cv.circle(cx, cy, r, TIRE, alpha)
    cv.circle(cx, cy, r * 0.8, (60, 60, 70), alpha)
    for k in range(5):
        rr = r * (0.2 + 0.12 * k)
        a0 = (t * 700 + k * 70) % 360
        cv.arc_arrow(cx, cy, rr, a0, a0 + 110, (110, 110, 125), 4, alpha * 0.8)
    cv.circle(cx, cy, r * 0.8, None, alpha, outline=RIM, width=max(2, r * 0.05))
    cv.circle(cx, cy, r * 0.14, RIM, alpha)


def car(cv, cx, cy, wheel_ang, alpha=1.0, sc=1.0):
    b = math.sin(wheel_ang * 0.3) * 2
    cv.rrect(cx - 300 * sc, cy - 90 * sc + b, cx + 300 * sc, cy + 40 * sc + b, 40 * sc, CORAL, alpha)
    cv.poly([(cx - 170 * sc, cy - 85 * sc + b), (cx - 100 * sc, cy - 190 * sc + b),
             (cx + 110 * sc, cy - 190 * sc + b), (cx + 190 * sc, cy - 85 * sc + b)], CORAL, alpha)
    cv.poly([(cx - 140 * sc, cy - 95 * sc + b), (cx - 90 * sc, cy - 170 * sc + b),
             (cx - 5 * sc, cy - 170 * sc + b), (cx - 5 * sc, cy - 95 * sc + b)], (140, 200, 230), alpha)
    cv.poly([(cx + 15 * sc, cy - 95 * sc + b), (cx + 15 * sc, cy - 170 * sc + b),
             (cx + 100 * sc, cy - 170 * sc + b), (cx + 160 * sc, cy - 95 * sc + b)], (140, 200, 230), alpha)
    cv.rrect(cx + 270 * sc, cy - 60 * sc + b, cx + 300 * sc, cy - 30 * sc + b, 6, YELLOW, alpha)
    for wx in (-180, 180):
        wheel(cv, cx + wx * sc, cy + 40 * sc, 78 * sc, wheel_ang, alpha)


def camera_icon(cv, x, y, sc, alpha=1.0):
    cv.rrect(x - 55 * sc, y - 35 * sc, x + 55 * sc, y + 40 * sc, 14 * sc, WHITE, alpha)
    cv.rrect(x - 25 * sc, y - 50 * sc, x + 15 * sc, y - 30 * sc, 6 * sc, WHITE, alpha)
    cv.circle(x, y + 3, 26 * sc, BG, alpha)
    cv.circle(x, y + 3, 15 * sc, TEAL, alpha)


# ------------------------------------------------------------- tiempo
def fps_rate(t):
    """Fotos por segundo de la cinta en cada momento."""
    if t < 13.5:
        return 0.7
    if t < 15.5:
        return 1.5
    return 1.5 + (24 - 1.5) * ease_in_out(prog(t, 15.5, 20.0))


_pos_cache = [0.0]
for _i in range(1, NF + 1):
    _pos_cache.append(_pos_cache[-1] + fps_rate((_i - 1) / FPS) / FPS)


def strip_pos(t):
    return _pos_cache[min(int(t * FPS), NF)]


STEP = 40   # grados que gira la rueda entre foto y foto
SPOKE = 45  # separación entre rayos (8 rayos)


# ------------------------------------------------------------- escenas
def s1_hook(cv, t):
    a = fade(t, 0.0, 5.6, 0.1)
    if a <= 0:
        return
    film_strip(cv, 540, 420, t * 0.6, a * 0.15)
    cv.text_box(760, "En el cine...", 70, WHITE, fade(t, 0.3, 5.6))
    sc = back_out(prog(t, 1.8, 2.4))
    cv.text_box(960, "NADA", int(200 * sc) + 1, YELLOW, fade(t, 1.8, 5.6, 0.1))
    cv.text_box(1130, "se mueve.", int(90 * sc) + 1, WHITE, fade(t, 1.8, 5.6, 0.1))


def s2_fotos(cv, t):
    a = fade(t, 5.6, 25.4)
    if a <= 0:
        return
    # transición: cinta del centro a la izquierda
    mv = ease_in_out(prog(t, 13.5, 14.8))
    cx = 540 + (230 - 540) * mv
    w = 460 + (360 - 460) * mv
    blur = clamp((fps_rate(t) - 6) / 12)
    film_strip(cv, cx, w, strip_pos(t), a, blur=blur, top=480, bottom=1640)

    cv.text_box(300, "Una película son solo FOTOS quietas.", 60, WHITE, fade(t, 5.8, 13.4))
    cv.text_box(1760, "Cada foto es un poquito distinta.", 46, YELLOW, fade(t, 8.5, 13.4))

    # pantalla
    sa = fade(t, 14.2, 25.4) * a
    if sa > 0:
        sx0, sy0, sx1, sy1 = 450, 830, 1030, 1265
        # haz de luz
        cv.poly([(cx + w / 2, 1000), (cx + w / 2, 1120), (sx0, sy1), (sx0, sy0)], (45, 42, 55), sa)
        cv.rrect(sx0 - 14, sy0 - 14, sx1 + 14, sy1 + 14, 12, (70, 66, 80), sa)
        film_frame(cv, sx0, sy0, sx1 - sx0, sy1 - sy0, int(strip_pos(t)), sa, label=False)
        cv.text(740, 1340, "PANTALLA", 30, GREY, sa)
        r = fps_rate(t)
        cv.text(740, 1440, f"{round(r):d} fotos por segundo", 46, TEAL if r > 20 else WHITE, sa)
    cv.text_box(300, "Si las pasas rápido...", 64, WHITE, fade(t, 13.6, 19.8))
    cv.text_box(300, "...tu cerebro une las fotos y ve MOVIMIENTO.", 56, YELLOW, fade(t, 20.0, 25.4))
    cv.text_box(1760, "¡Pero en realidad nada se mueve!", 46, WHITE, fade(t, 21.5, 25.4))


def s3_car(cv, t):
    a = fade(t, 25.6, 32.6)
    if a <= 0:
        return
    cv.text_box(330, "Por eso pasa algo rarísimo...", 60, WHITE, fade(t, 25.6, 28.8))
    cv.text_box(330, "El auto avanza... ¡pero las ruedas giran AL REVÉS!", 58, YELLOW,
                fade(t, 28.6, 32.6))
    # carretera
    ry = 1150
    cv.d.rectangle([0, ry * SS, W * SS, (ry + 200) * SS], fill=mix(BG, (45, 42, 50), a))
    for k in range(-1, 7):
        x = (k * 260 - t * 900) % (W + 260) - 130
        cv.rrect(x, ry + 95, x + 140, ry + 110, 6, YELLOW, a * 0.8, base=(45, 42, 50))
    for k in range(9):  # líneas de velocidad
        y = 700 + k * 45
        x = (k * 377 - t * 1400) % (W + 400) - 200
        cv.line([(x, y), (x + 120, y)], GREY, 4, a * 0.35)
    car(cv, 540, 1080, -t * 90, a)  # gira lento hacia atrás


def s4_why(cv, t):
    a = fade(t, 32.8, 49.0)
    if a <= 0:
        return
    cx, cy, r = 540, 1060, 300
    cv.text_box(300, "¿Por qué? Miremos UNA rueda.", 60, WHITE, fade(t, 32.9, 35.6))
    # marca fija arriba
    cv.poly([(cx - 28, cy - r - 70), (cx + 28, cy - r - 70), (cx, cy - r - 25)], TEAL, a)

    rot = STEP * ease_in_out(prog(t, 39.6, 42.0))
    ang = rot
    hl = None
    hl_col = YELLOW
    if t >= 38.6:
        hl = [0]
    if t >= 44.0:
        hl = [0, 7]
        hl_col = {0: YELLOW, 7: CORAL}
    wheel(cv, cx, cy, r, ang, a, hl=hl, hl_col=hl_col)

    # Foto 1
    cv.text_box(300, "La cámara saca la foto 1.", 60, WHITE, fade(t, 35.6, 39.4))
    # Gira
    cv.text_box(300, "Antes de la foto 2, la rueda gira CASI un rayo entero.", 56, YELLOW,
                fade(t, 39.4, 43.8))
    if 39.6 <= t < 43.8:
        cv.arc_arrow(cx, cy, r + 45, 2, max(4, rot), YELLOW, 12, fade(t, 39.6, 43.8, 0.2))
    # Lo que ve el cerebro
    cv.text_box(300, "Pero todos los rayos son iguales...", 58, WHITE, fade(t, 43.9, 46.4))
    cv.text_box(300, "...y tu cerebro ve ESTE rayo, que quedó un poquito atrás.", 54, CORAL,
                fade(t, 46.4, 49.0))
    if t >= 44.6:
        cv.arc_arrow(cx, cy, r + 45, 0, -5 - 22 * ease_out(prog(t, 44.6, 45.4)), CORAL, 12,
                     fade(t, 44.6, 49.0, 0.2))
    cv.text_box(1560, "¡Parece que giró hacia atrás!", 56, CORAL, fade(t, 46.6, 49.0))

    for tf, lab in ((35.6, "FOTO 1"), (42.4, "FOTO 2")):
        la = fade(t, tf, tf + 1.8, 0.1, 0.5)
        if la:
            camera_icon(cv, cx, 1520, 1.0, la)
            cv.text(cx, 1620, lab, 40, WHITE, la)


def s5_compare(cv, t):
    a = fade(t, 49.2, 56.2)
    if a <= 0:
        return
    cv.text_box(300, "Lo que pasa vs. lo que ves", 60, WHITE, a)
    cv.text(280, 680, "EN LA VIDA REAL", 36, TEAL, a)
    cv.text(800, 680, "EN LA PELÍCULA", 36, CORAL, a)
    blurred_wheel(cv, 280, 1000, 190, t, a)
    cv.arc_arrow(280, 1000, 235, -40, 60, TEAL, 12, a)
    # cámara: 24 fotos por segundo, cada una gira +40° => se ve -5° por foto
    k = int((t - 49.2) * 24)
    wheel(cv, 800, 1000, 190, -5 * k, a)
    cv.arc_arrow(800, 1000, 235, 40, -60, CORAL, 12, a)
    cv.text(280, 1290, "gira rapidísimo", 34, WHITE, a)
    cv.text(280, 1335, "hacia adelante", 34, WHITE, a)
    cv.text(800, 1290, "parece girar lento", 34, WHITE, a)
    cv.text(800, 1335, "hacia atrás", 34, WHITE, a)
    cv.text_box(1600, "Pasa con ruedas, hélices y ventiladores.", 46, YELLOW, fade(t, 51.5, 56.2))


def s6_outro(cv, t):
    a = fade(t, 56.4, DUR + 1, 0.5)
    if a <= 0:
        return
    sc = back_out(prog(t, 56.4, 57.1))
    cv.text_box(560, "Se llama", 52, GREY, a)
    cv.text_box(700, "efecto", int(96 * sc) + 1, YELLOW, a)
    cv.text_box(820, "estroboscópico", int(96 * sc) + 1, YELLOW, a)
    wheel(cv, 540, 1150, 130, -(t - 56.4) * 120, fade(t, 57.0, DUR + 1, 0.5))
    cv.text_box(1470, "El cine no muestra movimiento.", 50, WHITE, fade(t, 58.6, DUR + 1, 0.5))
    cv.text_box(1560, "Tu cerebro lo inventa.", 58, TEAL, fade(t, 60.0, DUR + 1, 0.5))


FLASHES = [35.6, 42.4]


def frame(i):
    t = i / FPS
    cv = Canvas()
    s1_hook(cv, t)
    s2_fotos(cv, t)
    s3_car(cv, t)
    s4_why(cv, t)
    s5_compare(cv, t)
    s6_outro(cv, t)
    cv.rrect(0, H - 10, W * t / DUR, H, 0, YELLOW, 0.8)
    img = cv.out()
    for tf in FLASHES:
        if tf <= t < tf + 0.35:
            img = Image.blend(img, Image.new("RGB", (W, H), WHITE), 0.75 * (1 - (t - tf) / 0.35))
    k = min(prog(t, 0, 0.4), 1 - prog(t, DUR - 0.8, DUR))
    if k < 1:
        img = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), img, k)
    return img


# ------------------------------------------------------------- audio
SR = 44100


def tone(f, dur, vol, decay=8.0, noise=False, seed=1):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    w = (np.random.default_rng(seed).uniform(-1, 1, n) if noise
         else np.sin(2 * np.pi * f * tt))
    return w * np.exp(-decay * tt) * np.minimum(1, tt * 500) * vol


def audio():
    n = int(SR * DUR)
    tt = np.arange(n) / SR
    out = np.zeros(n)

    def add(at, sig):
        s = int(at * SR)
        e = min(n, s + len(sig))
        if 0 <= s < n:
            out[s:e] += sig[: e - s]

    # colchón misterioso (Dm - Bb - Gm - A)
    chords = [(146.8, 174.6, 220.0), (116.5, 146.8, 174.6), (98.0, 116.5, 146.8), (110.0, 138.6, 164.8)]
    for ci in range(int(DUR / 4) + 1):
        t0 = ci * 4
        s0, s1 = int(t0 * SR), min(n, int((t0 + 4.3) * SR))
        if s0 >= n:
            break
        seg = tt[s0:s1] - t0
        env = np.minimum(1, seg / 1.0) * np.minimum(1, (4.3 - seg) / 1.0)
        for f in chords[ci % 4]:
            out[s0:s1] += 0.04 * env * (np.sin(2 * np.pi * f * seg)
                                        + 0.4 * np.sin(2 * np.pi * 2.005 * f * seg))
        for b in range(4):  # pulso grave
            add(t0 + b, tone(chords[ci % 4][0] / 2, 0.8, 0.12, 5))
    # campanita arpegiada suave
    for k in range(int(DUR / 0.5)):
        ch = chords[int(k * 0.5 / 4) % 4]
        add(k * 0.5, tone(ch[k % 3] * 4, 0.4, 0.018, 9))

    # traqueteo del proyector: un clic por cada foto que pasa (escena 2)
    last = 0
    for i in range(int(5.6 * FPS), int(25.4 * FPS)):
        p = int(_pos_cache[i])
        if p != last:
            add(i / FPS, tone(0, 0.025, 0.10, 150, noise=True, seed=p))
            last = p
    add(1.8, tone(110, 1.2, 0.35, 3) + tone(55, 1.2, 0.3, 2))  # "NADA"
    add(20.0, tone(523, 1.0, 0.12, 3) + tone(784, 1.0, 0.1, 3))  # movimiento
    # auto: rumor de motor
    s0, s1 = int(25.6 * SR), int(32.6 * SR)
    seg = tt[s0:s1] - 25.6
    env = np.minimum(1, seg / 0.5) * np.minimum(1, (7.0 - seg) / 0.5)
    out[s0:s1] += 0.07 * env * np.sign(np.sin(2 * np.pi * 55 * seg)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * seg))
    add(28.6, tone(330, 0.5, 0.15, 6) + tone(311, 0.5, 0.15, 6))  # "¿al revés?"
    for tf in FLASHES:  # obturador
        add(tf, tone(0, 0.05, 0.4, 80, noise=True, seed=5))
        add(tf + 0.07, tone(0, 0.06, 0.3, 70, noise=True, seed=6))
    add(46.6, tone(220, 0.8, 0.18, 4) + tone(207.6, 0.8, 0.18, 4))
    add(56.4, tone(293.7, 1.5, 0.15, 2.5) + tone(370, 1.5, 0.13, 2.5) + tone(440, 1.5, 0.13, 2.5))
    out *= np.minimum(1, tt / 0.5) * np.minimum(1, (DUR - tt) / 1.5)
    out = out / max(1e-9, np.abs(out).max()) * 0.85
    path = HERE / "audio.wav"
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    return path


def main():
    if len(sys.argv) > 1:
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
        if i % 300 == 0:
            print(f"frame {i}/{NF}", flush=True)
    p.stdin.close()
    p.wait()
    wav.unlink()
    print("listo:", out)


if __name__ == "__main__":
    main()
