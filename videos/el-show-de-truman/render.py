"""Video tipo "historia + revelación" en 2D: El show de Truman (1998).

Cuenta la premisa en segunda persona ("imagina que..."), da un dato real
y al final revela la película y dónde verla en Chile.
Dibujos originales y simples (no reproducen imágenes de la película).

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
DUR = 72.0
NF = int(DUR * FPS)

BLACK = (10, 10, 16)
NIGHT = (18, 20, 36)
WHITE = (250, 248, 242)
GREY = (160, 160, 175)
YELLOW = (255, 205, 70)
CORAL = (255, 85, 90)
TEAL = (40, 190, 180)
SKIN = (240, 200, 165)
HAIR = (90, 60, 40)
HOUSES = [(255, 175, 190), (170, 225, 200), (255, 220, 130), (200, 180, 240), (255, 195, 150)]

FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
_fonts = {}


def font(size, serif=False):
    k = (size, serif)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(FONT_SERIF if serif else FONT_B, int(size * SS))
    return _fonts[k]


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def prog(t, t0, t1):
    return clamp((t - t0) / (t1 - t0))


def ease_out(x):
    return 1 - (1 - x) ** 3


def ease_in(x):
    return x ** 3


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


# ------------------------------------------------------------- lienzo
class Canvas:
    """Formas opacas en self.img; textos en una capa transparente encima."""

    def __init__(self, w=W, h=H, bg=BLACK):
        self.w, self.h = w, h
        self.img = Image.new("RGB", (w * SS, h * SS), bg)
        self.d = ImageDraw.Draw(self.img)
        self.ov = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
        self.od = ImageDraw.Draw(self.ov)

    @staticmethod
    def P(pts):
        return [(x * SS, y * SS) for x, y in pts]

    def circle(self, x, y, r, fill=None, outline=None, width=0):
        if r > 0:
            self.d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS],
                           fill=fill, outline=outline, width=int(width * SS))

    def ellipse(self, x0, y0, x1, y1, fill=None, outline=None, width=0):
        self.d.ellipse([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=fill, outline=outline,
                       width=int(width * SS))

    def rect(self, x0, y0, x1, y1, fill):
        self.d.rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=fill)

    def rrect(self, x0, y0, x1, y1, rad, fill=None, outline=None, width=0):
        self.d.rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], radius=rad * SS,
                                 fill=fill, outline=outline, width=int(width * SS))

    def line(self, pts, color, w):
        self.d.line(self.P(pts), fill=color, width=max(1, int(w * SS)), joint="curve")

    def poly(self, pts, color):
        self.d.polygon(self.P(pts), fill=color)

    def arc(self, x0, y0, x1, y1, a0, a1, color, w):
        self.d.arc([x0 * SS, y0 * SS, x1 * SS, y1 * SS], a0, a1, fill=color,
                   width=max(1, int(w * SS)))

    def vgrad(self, x0, y0, x1, y1, c0, c1, step=6):
        y = y0
        while y < y1:
            self.rect(x0, y, x1, min(y1, y + step), mix(c0, c1, (y - y0) / max(1, y1 - y0)))
            y += step

    # --- texto (capa superpuesta)
    def text(self, x, y, s, size, color, alpha=1.0, anchor="mm", serif=False, stroke=6):
        if alpha <= 0:
            return
        a = int(255 * alpha)
        self.od.text((x * SS, y * SS), s, font=font(size, serif), fill=color + (a,),
                     anchor=anchor, stroke_width=int(stroke * SS), stroke_fill=(10, 10, 16, a))

    def text_box(self, y, s, size, color, alpha=1.0, maxw=930, gap=1.25, serif=False):
        if alpha <= 0:
            return
        f = font(size, serif)
        lines, cur = [], ""
        for word in s.split():
            test = (cur + " " + word).strip()
            if self.od.textlength(test, font=f) / SS > maxw and cur:
                lines.append(cur)
                cur = word
            else:
                cur = test
        lines.append(cur)
        total = (len(lines) - 1) * size * gap
        for i, ln in enumerate(lines):
            self.text(self.w / 2, y - total / 2 + i * size * gap, ln, size, color, alpha,
                      serif=serif)

    def flat(self):
        base = self.img.convert("RGBA")
        base.alpha_composite(self.ov)
        return base.convert("RGB")


# ------------------------------------------------------------- personajes
def person(cv, x, y, sc, shirt, walk=0.0, face="smile", look=0.0, hair=HAIR, up=False):
    """Persona sencilla; (x, y) = pies. walk = fase de caminata (0 = quieto)."""
    sw = math.sin(walk) * 14 * sc if walk else 0
    pants = (60, 70, 100)
    cv.line([(x - 8 * sc, y - 55 * sc), (x - 8 * sc + sw, y)], pants, 11 * sc)
    cv.line([(x + 8 * sc, y - 55 * sc), (x + 8 * sc - sw, y)], pants, 11 * sc)
    cv.rrect(x - 24 * sc, y - 120 * sc, x + 24 * sc, y - 50 * sc, 14 * sc, shirt)
    cv.line([(x - 22 * sc, y - 110 * sc), (x - 30 * sc - sw * 0.6, y - 66 * sc)], shirt, 10 * sc)
    cv.line([(x + 22 * sc, y - 110 * sc), (x + 30 * sc + sw * 0.6, y - 66 * sc)], shirt, 10 * sc)
    hx, hy, hr = x, y - 148 * sc, 30 * sc
    cv.circle(hx, hy, hr, SKIN)
    cv.d.chord([(hx - hr) * SS, (hy - hr - 2 * sc) * SS, (hx + hr) * SS, (hy + hr) * SS],
               180, 360, fill=hair)
    ey = hy + (-2 if up else 4) * sc
    for ex in (-11, 11):
        if face == "big":
            cv.circle(hx + ex * sc, ey, 7 * sc, WHITE)
            cv.circle(hx + ex * sc + look * 3 * sc, ey, 3.5 * sc, BLACK)
        else:
            cv.circle(hx + ex * sc + look * 2 * sc, ey - (4 * sc if up else 0), 3.2 * sc, BLACK)
    if face == "smile":
        cv.arc(hx - 10 * sc, hy + 4 * sc, hx + 10 * sc, hy + 18 * sc, 20, 160, BLACK, 2.5 * sc)
    elif face == "big":  # sonrisa exagerada
        cv.d.chord([(hx - 18 * sc) * SS, (hy + 2 * sc) * SS, (hx + 18 * sc) * SS,
                    (hy + 26 * sc) * SS], 0, 180, fill=(90, 20, 30))
        cv.rect(hx - 14 * sc, hy + 14 * sc, hx + 14 * sc, hy + 18 * sc, WHITE)
    elif face == "o":
        cv.circle(hx, hy + 16 * sc, 5 * sc, (90, 20, 30))
    else:
        cv.line([(hx - 7 * sc, hy + 15 * sc), (hx + 7 * sc, hy + 15 * sc)], BLACK, 2.5 * sc)


def cam_icon(cv, x, y, sc, rec=True, blink=True):
    cv.rrect(x - 30 * sc, y - 18 * sc, x + 22 * sc, y + 18 * sc, 6 * sc, (40, 40, 50))
    cv.poly([(x + 22 * sc, y - 6 * sc), (x + 40 * sc, y - 16 * sc), (x + 40 * sc, y + 16 * sc),
             (x + 22 * sc, y + 6 * sc)], (40, 40, 50))
    cv.circle(x - 6 * sc, y, 9 * sc, (90, 140, 200))
    if rec and blink:
        cv.circle(x - 22 * sc, y - 10 * sc, 5 * sc, CORAL)


def spotlight(cv, x, y, sc, ang):
    """Foco de estudio (cilindro con lente), rotado ang grados."""
    a = math.radians(ang)
    ca, sa = math.cos(a), math.sin(a)

    def R(px, py):
        return (x + (px * ca - py * sa) * sc, y + (px * sa + py * ca) * sc)

    cv.poly([R(-45, -32), R(40, -42), R(40, 42), R(-45, 32)], (70, 72, 82))
    cv.poly([R(40, -46), R(56, -46), R(56, 46), R(40, 46)], (50, 50, 60))
    cv.poly([R(56, -40), R(62, -40), R(62, 40), R(56, 40)], (255, 245, 200))
    cv.line([R(-20, -36), R(-20, -70), R(20, -70), R(20, -40)], (90, 90, 100), 5 * sc)


# ------------------------------------------------------------- el pueblo
TW, TH = 1080, 1000


def town(t, cams=False, mood=0.0, shake=0.0):
    """Dibuja el pueblo en un lienzo propio. mood 0 = alegre, 1 = inquietante."""
    cv = Canvas(TW, TH, (150, 205, 235))
    sky0 = mix((120, 190, 235), (70, 90, 130), mood)
    sky1 = mix((215, 238, 248), (140, 150, 170), mood)
    cv.vgrad(0, 0, TW, 640, sky0, sky1)
    cv.circle(860, 170, 70, mix((255, 225, 110), (220, 210, 170), mood))
    for k, (cx, cy, s) in enumerate([(150, 140, 1.0), (520, 90, 0.8), (760, 300, 0.7)]):
        x = (cx + t * 12 * (k + 1)) % (TW + 300) - 150
        cc = mix(WHITE, (190, 195, 205), mood)
        for dx, dy, r in ((0, 0, 40), (45, -15, 50), (95, 0, 40), (45, 15, 38)):
            cv.circle(x + dx * s, cy + dy * s, r * s, cc)
    # mar
    sea = mix((60, 160, 200), (50, 90, 120), mood)
    cv.rect(0, 560, TW, 700, sea)
    for k in range(10):
        wx = (k * 130 + t * 30) % (TW + 100) - 50
        cv.arc(wx, 590 + (k % 3) * 30, wx + 60, 620 + (k % 3) * 30, 200, 340, WHITE, 3)
    # calle
    cv.rect(0, 700, TW, TH, (235, 225, 205))
    cv.rect(0, 820, TW, 830, (215, 205, 185))
    # casas
    for i, hx in enumerate((20, 235, 450, 665, 880)):
        hh = 190 + (i * 37) % 60
        col = HOUSES[i]
        cv.rect(hx, 720 - hh, hx + 180, 720, col)
        cv.poly([(hx - 15, 720 - hh), (hx + 90, 720 - hh - 85), (hx + 195, 720 - hh)],
                mix(col, (120, 60, 60), 0.45))
        cv.rrect(hx + 70, 720 - 85, hx + 110, 720, 6, (120, 80, 60))
        for wx in (hx + 20, hx + 125):
            cv.rect(wx, 720 - hh + 40, wx + 38, 720 - hh + 85, (250, 245, 215))
            cv.line([(wx + 19, 720 - hh + 40), (wx + 19, 720 - hh + 85)], col, 3)
        # rejita blanca
        for fx in range(hx - 5, hx + 190, 18):
            cv.rect(fx, 740, fx + 8, 790, WHITE)
        cv.rect(hx - 5, 755, hx + 190, 762, WHITE)
        if cams:  # cámaras escondidas parpadeando
            blink = int(t * 2 + i) % 2 == 0
            cv.circle(hx + 155, 720 - hh + 15, 9, CORAL if blink else (120, 40, 40))
    if cams:
        for px, py in ((100, 540), (630, 470), (980, 520), (370, 880), (820, 930)):
            blink = int(t * 2 + px) % 2 == 0
            cv.circle(px, py, 9, CORAL if blink else (120, 40, 40))
    return cv


def town_people(cv, t):
    """Personajes del pueblo según el momento."""
    if t < 14.0:  # tú caminando, vecinos saludando
        x = 140 + (t - 5) * 55
        person(cv, x, 930, 1.1, TEAL, walk=t * 7)
        person(cv, 820, 900, 1.0, (240, 120, 150), face="smile")
        person(cv, 600 - (t - 5) * 25, 960, 0.95, (250, 190, 70), walk=t * 6)
    elif t < 21.0:  # cae el foco
        person(cv, 640, 930, 1.1, TEAL, face="o" if t > 16.2 else "smile", up=t > 16.2)
        t0, t1 = 15.0, 16.0
        if t >= t0:
            p = ease_in(prog(t, t0, t1))
            sx, sy = 340, -120 + (880 - -120) * p
            ang = 25 + 300 * p if t < t1 else 325
            if t >= t1:
                sy = 880
                for k in range(8):  # vidrios
                    g = prog(t, t1, t1 + 0.6)
                    a = k * 0.8
                    if g < 1:
                        cv.circle(sx + math.cos(a) * 160 * g, sy - 20 - math.sin(a) * 90 * g
                                  + 120 * g * g, 6, (230, 240, 255))
            spotlight(cv, sx, sy, 1.3, ang)
    elif t < 25.0:  # la misma persona pasa una y otra vez
        person(cv, 160, 930, 1.1, TEAL, face="flat", look=1)
        per = 1.3
        k = int((t - 21.0) / per)
        u = ((t - 21.0) % per) / per
        person(cv, 300 + u * 820, 900, 1.0, (240, 120, 150), walk=t * 9)
        if k >= 1:
            cv.text(300 + u * 820, 670, "otra vez" if k == 1 else "¿¡OTRA VEZ!?", 34, WHITE)
    elif t < 29.5:  # sonrisas exageradas
        person(cv, 130, 940, 1.0, TEAL, face="flat", look=-1)
        z = back_out(prog(t, 25.0, 25.6))
        for i, (nx, c) in enumerate(((420, (240, 120, 150)), (660, (250, 190, 70)),
                                     (900, (150, 130, 230)))):
            person(cv, nx, 980, 1.55 * z, c, face="big", look=-1)
    else:  # tú, pequeño, dentro del domo
        person(cv, 540, 930, 1.1, TEAL, walk=t * 6)


# ------------------------------------------------------------- escenas
def s_hook(cv, t):
    cv.text_box(760, "Imagina que", 70, WHITE, fade(t, 0.3, 5.0))
    cv.text_box(880, "toda tu vida", 70, WHITE, fade(t, 1.3, 5.0))
    sc = back_out(prog(t, 2.4, 2.9))
    j = (random.Random(int(t * 30)).uniform(-6, 6) if 2.4 < t < 3.2 else 0)
    cv.text(W / 2 + j, 1040, "es MENTIRA.", int(110 * sc) + 1, CORAL, fade(t, 2.4, 5.0, 0.1))


def paste_town(cv, timg, cx, cy, scale):
    im = timg.flat()
    w, h = int(TW * scale * SS), int(TH * scale * SS)
    im = im.resize((w, h), Image.LANCZOS)
    cv.img.paste(im, (int(cx * SS - w / 2), int(cy * SS - h / 2)))


def s_town(cv, t):
    """Escenas 2-4: el pueblo a pantalla completa."""
    mood = clamp(prog(t, 16.0, 22.0))
    shake = (math.sin(t * 90) * 14 * (1 - prog(t, 16.0, 16.5))) if 16.0 <= t < 16.5 else 0
    tc = town(t, mood=mood)
    town_people(tc, t)
    cv.vgrad(0, 0, W, H, (20, 22, 40), (10, 10, 16))
    paste_town(cv, tc, W / 2 + shake, 1000, 1.0)
    cv.text_box(330, "Naces en un pueblo perfecto, junto al mar.", 60, WHITE, fade(t, 5.3, 9.6))
    cv.text_box(330, "Tu familia. Tus amigos. Tu trabajo.", 58, WHITE, fade(t, 9.6, 14.0))
    cv.text_box(1640, "Todo es normal.", 60, YELLOW, fade(t, 11.0, 14.0))
    cv.text_box(330, "Pero un día... algo cae del cielo.", 60, WHITE, fade(t, 14.1, 18.2))
    cv.text_box(1640, "¿Un foco de luz... de un estudio de TV?", 54, YELLOW, fade(t, 17.0, 21.0))
    cv.text_box(330, "Empiezas a notar cosas raras.", 60, WHITE, fade(t, 21.1, 25.0))
    cv.text_box(1640, "La misma gente pasa una y otra vez.", 52, YELLOW, fade(t, 21.8, 25.0))
    cv.text_box(330, "Y todos te sonríen...", 62, WHITE, fade(t, 25.1, 29.4))
    cv.text_box(1640, "demasiado.", 80, CORAL, fade(t, 26.6, 29.4, 0.1))


def s_dome(cv, t):
    """Escena 5: el pueblo está dentro de un domo lleno de cámaras."""
    cv.vgrad(0, 0, W, H, (14, 16, 30), (6, 6, 10))
    z = ease_in_out(prog(t, 29.5, 31.8))
    scale = 1.0 - 0.22 * z
    bottom = 1500 - 250 * z
    R = 400
    Rm = 1400 + (R - 1400) * z  # radio de la máscara: de "todo" al domo
    tc = town(t, cams=t > 30.8, mood=0.3)
    town_people(tc, t)
    if z > 0:
        cv.rect(0, bottom, W, H, (25, 25, 35))
        for k in range(14):  # piso de estudio
            x = k * 100 - 110
            cv.line([(W / 2 + (x - W / 2) * 0.3, bottom), (x, H)], (40, 40, 55), 2)
        cv.ellipse(W / 2 - Rm, bottom - Rm, W / 2 + Rm, bottom + Rm, fill=(40, 60, 90))
        cv.rect(0, bottom, W, H, (25, 25, 35))
        for k in range(14):
            x = k * 100 - 110
            cv.line([(W / 2 + (x - W / 2) * 0.3, bottom), (x, H)], (40, 40, 55), 2)
    im = tc.flat()
    w, h = int(TW * scale * SS), int(TH * scale * SS)
    im = im.resize((w, h), Image.LANCZOS)
    mask = Image.new("L", (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([w / 2 - Rm * SS, h - Rm * SS, w / 2 + Rm * SS, h + Rm * SS], fill=255)
    cv.img.paste(im, (int(W / 2 * SS - w / 2), int(bottom * SS - h)), mask)
    if z > 0.5:
        a = prog(z, 0.5, 1.0)
        cv.arc(W / 2 - Rm, bottom - Rm, W / 2 + Rm, bottom + Rm, 180, 360,
               mix((25, 25, 35), (150, 190, 230), a), 5)
        cv.arc(W / 2 - Rm * 0.85, bottom - Rm * 0.92, W / 2 + Rm * 0.6, bottom + Rm, 205, 245,
               mix((25, 25, 35), (210, 230, 250), a), 5)
        cv.rect(W / 2 - Rm - 20, bottom - 4, W / 2 + Rm + 20, bottom + 16, (60, 60, 75))
    # cámaras alrededor del domo
    for k in range(9):
        tk = 31.2 + k * 0.22
        if t >= tk:
            a = math.radians(200 + k * 17.5)
            x = W / 2 + (R + 70) * math.cos(a)
            y = bottom + (R + 70) * math.sin(a)
            cam_icon(cv, x, y, back_out(prog(t, tk, tk + 0.3)) * 0.9, blink=int(t * 2 + k) % 2 == 0)
    cv.text_box(330, "Y entonces lo descubres:", 58, WHITE, fade(t, 29.6, 31.0, 0.3, 0.3))
    cv.text_box(330, "Hay cámaras. En TODAS partes.", 62, YELLOW, fade(t, 31.0, 34.6))
    cv.text_box(330, "Millones de personas te miran. Desde que naciste.", 58, WHITE,
                fade(t, 34.7, 40.0))
    # televisores
    a = fade(t, 35.4, 40.0)
    if a:
        thumb = tc.flat().resize((int(250 * SS), int(231 * SS)), Image.LANCZOS)
        for i, tx in enumerate((190, 540, 890)):
            s = back_out(prog(t, 35.4 + i * 0.2, 35.9 + i * 0.2))
            if s <= 0:
                continue
            ty = 1520
            cv.rrect(tx - 160 * s, ty - 125 * s, tx + 160 * s, ty + 125 * s, 18 * s, (55, 50, 60))
            th_ = thumb.resize((max(1, int(270 * s * SS)), max(1, int(200 * s * SS))))
            cv.img.paste(th_, (int((tx - 135 * s) * SS), int((ty - 110 * s) * SS)))
            cv.line([(tx - 50 * s, ty + 125 * s), (tx - 80 * s, ty + 165 * s)], (55, 50, 60), 8 * s)
            cv.line([(tx + 50 * s, ty + 125 * s), (tx + 80 * s, ty + 165 * s)], (55, 50, 60), 8 * s)
            if s > 0.8:
                cv.rrect(tx - 125, ty - 100, tx - 25, ty - 70, 6, CORAL)
                cv.text(tx - 75, ty - 85, "EN VIVO", 18, WHITE, stroke=0)
        n = int(1_000_000 * (1 + 40 * ease_in(prog(t, 35.6, 39.8))))
        cv.text(W / 2, 1790, f"Espectadores: {n:,}".replace(",", "."), 44, CORAL, a)


def s_sea(cv, t):
    """Escena 6: escapas por el mar y el cielo resulta ser una pared."""
    storm = fade(t, 42.6, 46.0, 0.6, 0.8)
    sky0 = mix((110, 170, 220), (40, 45, 65), storm)
    sky1 = mix((200, 225, 240), (80, 85, 105), storm)
    WALL = 900
    hit = 46.4
    cv.vgrad(0, 0, W, 1250, sky0, sky1)
    cv.circle(780, 520, 60, mix((255, 230, 140), (120, 120, 130), storm))
    for k, (cx, cy) in enumerate([(160, 420), (560, 330), (380, 640)]):
        x = cx + math.sin(t * 0.3 + k) * 30
        cc = mix(WHITE, (70, 70, 85), storm)
        for dx, dy, r in ((0, 0, 50), (55, -20, 60), (115, 0, 50)):
            cv.circle(x + dx, cy + dy, r, cc)
    if 43.5 <= t < 43.8:  # relámpago
        cv.line([(300, 0), (260, 200), (330, 260), (250, 520)], WHITE, 8)
    # la pared (revelada tras el choque)
    rv = ease_out(prog(t, hit + 0.6, hit + 2.0))
    if t >= hit:
        cv.line([(WALL, 0), (WALL, 1250)], mix(sky1, (60, 60, 70), rv), 6)
        for y in range(80, 1250, 140):
            cv.circle(WALL + 14, y, 5 * rv, (90, 90, 100))
        for k in range(6):  # grietas
            g = ease_out(prog(t, hit, hit + 0.3))
            a = math.radians(140 + k * 18)
            cv.line([(WALL, 980), (WALL + math.cos(a) * 120 * g, 980 + math.sin(a) * 120 * g)],
                    (60, 60, 70), 4)
    do = ease_out(prog(t, hit + 1.8, hit + 3.0))
    if do > 0:  # puerta en el cielo
        cv.rect(WALL - 1, 760, WALL + 120 * do, 960, (230, 225, 200))
        if do > 0.1:
            cv.rect(WALL + 4, 765, WALL + 115 * do, 955, (250, 245, 220))
        cv.rect(WALL - 1, 760, WALL + 6, 960, (60, 60, 70))
    # mar
    sea = mix((50, 140, 190), (30, 50, 70), storm)
    cv.rect(0, 1000, W, H, sea)
    amp = 10 + 30 * storm
    for row in range(8):
        y = 1010 + row * 110
        pts = [(x, y + math.sin(x / 70 + t * 3 + row) * amp) for x in range(-20, W + 40, 20)]
        cv.line(pts, mix(sea, WHITE, 0.35), 5)
    # barco
    bx = 120 + (WALL - 200 - 120) * ease_in_out(prog(t, 40.4, hit)) if t < hit else WALL - 200
    if t >= hit:
        bx -= 25 * math.sin(prog(t, hit, hit + 0.5) * math.pi)
    by = 1040 + math.sin(t * 2.5) * (6 + 22 * storm)
    tilt = math.sin(t * 2.0) * (2 + 10 * storm)
    tl = math.radians(tilt)

    def R(px, py):
        return (bx + px * math.cos(tl) - py * math.sin(tl), by + px * math.sin(tl) + py * math.cos(tl))

    cv.poly([R(-120, -10), R(150, -10), R(110, 50), R(-90, 50)], (140, 90, 60))
    cv.line([R(10, -10), R(10, -260)], (90, 60, 40), 8)
    cv.poly([R(16, -250), R(16, -30), R(150, -30)], WHITE)
    cv.poly([R(4, -230), R(4, -30), R(-90, -30)], (235, 230, 220))
    px_, py_ = R(-60, -10)
    person(cv, px_, py_, 0.55, TEAL, face="o" if t > hit else "flat", look=1)

    cv.text_box(330, "Tu única salida: el mar.", 62, WHITE, fade(t, 40.3, 43.0), serif=False)
    cv.text_box(330, "El mismo mar que siempre te enseñaron a temer.", 54, WHITE,
                fade(t, 43.0, 46.3))
    cv.text_box(330, "...hasta que tu barco choca contra el cielo.", 56, YELLOW,
                fade(t, 46.4, 49.0))
    cv.text_box(330, "El cielo es una PARED.", 70, CORAL, fade(t, 49.0, 51.4, 0.1))


def s_fact(cv, t):
    cv.vgrad(0, 0, W, H, (16, 18, 34), (8, 8, 12))
    s = back_out(prog(t, 51.6, 52.1))
    cv.rrect(W / 2 - 190 * s, 330 - 50 * s, W / 2 + 190 * s, 330 + 50 * s, 50 * s, YELLOW)
    cv.text(W / 2, 330, "DATO REAL", int(50 * s) + 1, BLACK, stroke=0)
    person(cv, W / 2, 1180, 1.6, (130, 140, 170), face="flat", look=math.sin(t * 2))
    for k in range(6):
        a = t * 0.9 + k * math.pi / 3
        cam_icon(cv, W / 2 + math.cos(a) * 280, 1000 + math.sin(a) * 120, 0.9,
                 blink=int(t * 2 + k) % 2 == 0)
    cv.text_box(560, "Desde 2002, un psiquiatra de Nueva York atendió pacientes convencidos de "
                     "vivir dentro de un reality.", 50, WHITE, fade(t, 52.0, 60.0), maxw=900)
    cv.text_box(1440, "Lo llamaron:", 50, GREY, fade(t, 55.2, 60.0))
    cv.text_box(1560, "«el delirio de Truman»", 70, YELLOW, fade(t, 55.8, 60.0), serif=True)
    cv.text_box(1700, "...por esta película.", 46, WHITE, fade(t, 57.4, 60.0))


def s_reveal(cv, t):
    cv.vgrad(0, 0, W, H, (24, 20, 44), (8, 8, 12))
    rnd = random.Random(int(t * 12))
    for _ in range(70):  # estática de TV suave
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        g = rnd.randint(25, 55)
        cv.rect(x, y, x + rnd.uniform(4, 30), y + 3, (g, g, g + 10))
    cv.text_box(600, "Esta historia es...", 56, GREY, fade(t, 60.3, 62.0, 0.3, 0.3))
    s = back_out(prog(t, 62.0, 62.7))
    a = fade(t, 62.0, DUR + 1, 0.1)
    cv.text_box(560, "EL SHOW", int(110 * s) + 1, YELLOW, a, serif=True)
    cv.text_box(690, "DE TRUMAN", int(110 * s) + 1, YELLOW, a, serif=True)
    cv.text_box(830, "The Truman Show · 1998", 40, WHITE, fade(t, 62.8, DUR + 1))
    cv.text_box(895, "con Jim Carrey · dirigida por Peter Weir", 34, GREY, fade(t, 63.3, DUR + 1))
    pa = fade(t, 64.6, DUR + 1)
    if pa:
        cv.text_box(1110, "Disponible en Chile en", 42, WHITE, pa)
        for i, name in enumerate(("Prime Video", "Apple TV")):
            k = back_out(prog(t, 65.0 + i * 0.3, 65.5 + i * 0.3))
            if k > 0:
                x = W / 2 + (i * 2 - 1) * 225
                cv.rrect(x - 200 * k, 1220 - 55 * k, x + 200 * k, 1220 + 55 * k, 28 * k, (45, 40, 70),
                         outline=TEAL, width=3)
                cv.text(x, 1220, name, int(46 * k) + 1, WHITE, pa, stroke=0)
        cv.text_box(1310, "(arriendo o compra)", 32, GREY, pa)
    cv.text_box(1560, "¿Y si tú también estuvieras en uno?", 58, CORAL, fade(t, 67.4, DUR + 1),
                maxw=860)


SCENES = [(0.0, 5.2, s_hook), (5.2, 29.5, s_town), (29.5, 40.1, s_dome),
          (40.1, 51.5, s_sea), (51.5, 60.1, s_fact), (60.1, DUR + 1, s_reveal)]


def frame(i):
    t = i / FPS
    cv = Canvas()
    for t0, t1, fn in SCENES:
        if t0 <= t < t1:
            fn(cv, t)
            dip = min(prog(t, t0, t0 + 0.35), 1 - prog(t, t1 - 0.35, t1))
            break
    img = cv.flat().resize((W, H), Image.LANCZOS)
    if t < 0.35:
        dip = 1.0
    dip = min(dip, 1 - prog(t, DUR - 0.8, DUR))
    if dip < 1:
        img = Image.blend(Image.new("RGB", (W, H), BLACK), img, clamp(dip))
    if 43.5 <= t < 43.75:  # destello del relámpago
        img = Image.blend(img, Image.new("RGB", (W, H), WHITE), 0.5)
    return img


# ------------------------------------------------------------- audio
SR = 44100


def tone(f, dur, vol, decay=6.0, noise=False, seed=1, attack=0.002):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    w = (np.random.default_rng(seed).uniform(-1, 1, n) if noise else np.sin(2 * np.pi * f * tt))
    return w * np.exp(-decay * tt) * np.minimum(1, tt / attack) * vol


def audio():
    n = int(SR * DUR)
    tt = np.arange(n) / SR
    out = np.zeros(n)

    def add(at, sig):
        s = int(at * SR)
        e = min(n, s + len(sig))
        if 0 <= s < n:
            out[s:e] += sig[: e - s]

    def pad(t0, t1, freqs, vol, det=1.003):
        s0, s1 = int(t0 * SR), min(n, int(t1 * SR))
        seg = tt[s0:s1] - t0
        L = t1 - t0
        env = np.minimum(1, seg / 0.8) * np.minimum(1, (L - seg) / 0.8)
        for f in freqs:
            out[s0:s1] += vol * env * (np.sin(2 * np.pi * f * seg) + 0.5 * np.sin(2 * np.pi * f * det * seg))

    # 0-5: latidos y zumbido grave
    pad(0, 5.4, (55, 82.4), 0.06)
    for b in (0.4, 1.3, 2.4, 3.3, 4.3):
        add(b, tone(60, 0.25, 0.5, 18))
        add(b + 0.22, tone(55, 0.25, 0.35, 18))
    # 5-14: pueblo feliz, arpegio tipo caja de música (C - Am - F - G)
    prog_major = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6),
                  (196.0, 246.9, 293.7)]
    for k in range(int((15.0 - 5.2) / 0.25)):
        t0 = 5.2 + k * 0.25
        ch = prog_major[int(k / 8) % 4]
        add(t0, tone(ch[k % 3] * 2, 0.6, 0.07, 5))
        if k % 4 == 0:
            add(t0, tone(ch[0] / 2, 1.0, 0.12, 3))
    # caída del foco: silbido descendente + golpe
    s0 = int(15.0 * SR)
    seg = np.arange(int(1.0 * SR)) / SR
    out[s0:s0 + len(seg)] += 0.12 * np.sin(2 * np.pi * (1800 - 1300 * seg) * seg)
    add(16.0, tone(0, 0.8, 0.8, 6, noise=True, seed=3))
    add(16.0, tone(70, 0.8, 0.6, 5))
    # 16-29: misma melodía pero desafinada e inquietante
    for k in range(int((29.4 - 17.0) / 0.5)):
        t0 = 17.0 + k * 0.5
        ch = prog_major[int(k / 4) % 4]
        add(t0, tone(ch[k % 3] * 2 * 0.97, 0.9, 0.06, 3))
    pad(17.0, 29.6, (110.0, 116.5), 0.035)
    add(26.6, tone(150, 1.5, 0.3, 2) + tone(159, 1.5, 0.3, 2))  # "demasiado"
    # 29.5-40: revelación del domo
    pad(29.5, 40.2, (73.4, 110.0, 146.8), 0.045)
    for k in range(9):
        add(31.2 + k * 0.22, tone(1500 + k * 60, 0.08, 0.12, 40))
    for k in range(int((40 - 35.4) / 0.25)):
        add(35.4 + k * 0.25, tone(0, 0.03, 0.05, 120, noise=True, seed=k))
    # 40-51: mar y tormenta
    s0, s1 = int(40.1 * SR), int(51.5 * SR)
    seg = tt[s0:s1] - 40.1
    wind = np.random.default_rng(9).uniform(-1, 1, s1 - s0)
    wind = np.convolve(wind, np.ones(60) / 60, mode="same")
    storm_env = np.clip((seg - 2.0) / 2.5, 0, 1) * np.clip((6.3 - seg) / 0.8, 0, 1)
    out[s0:s1] += wind * (0.4 + 1.6 * storm_env) * (0.6 + 0.4 * np.sin(seg * 1.3)) * 1.2
    pad(40.1, 46.4, (98.0, 146.8, 196.0), 0.03)
    add(43.5, tone(0, 2.0, 0.6, 2, noise=True, seed=11) + tone(45, 2.0, 0.5, 2))  # trueno
    add(46.4, tone(80, 1.0, 0.7, 4))
    add(46.4, tone(0, 0.4, 0.5, 10, noise=True, seed=4))  # choque
    pad(47.0, 51.5, (261.6, 329.6, 392.0, 523.3), 0.03)
    # 51.5-60: dato, pulso suave
    pad(51.5, 60.2, (110.0, 164.8, 220.0), 0.03)
    for k in range(int((60 - 51.6) / 0.6)):
        add(51.6 + k * 0.6, tone(880, 0.2, 0.04, 14))
    # 60-72: revelación
    add(62.0, tone(65.4, 3.0, 0.5, 1.2) + tone(130.8, 3.0, 0.3, 1.2))
    add(62.0, tone(0, 0.5, 0.3, 8, noise=True))
    pad(62.0, DUR, (130.8, 196.0, 261.6, 329.6), 0.04)
    for k in range(16):
        ch = prog_major[(k // 4) % 4]
        add(64.0 + k * 0.5, tone(ch[k % 3] * 2, 0.8, 0.05, 4))
    out *= np.minimum(1, tt / 0.3) * np.minimum(1, (DUR - tt) / 1.5)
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
