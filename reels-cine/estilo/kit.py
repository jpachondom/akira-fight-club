"""Kit de estilo reutilizable de la cuenta (Python + Pillow + FFmpeg).

Contiene: paletas A/B, fuentes, easing, figuras por rol, hotel, textos, subtítulos
palabra a palabra, efectos de sonido sintéticos (originales) y el pipeline de render.
"""
import math, os, random, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
SAFE_TOP, SAFE_BOTTOM, SAFE_RIGHT = 250, 420, 120
CONTENT_L, CONTENT_R = 80, W - SAFE_RIGHT - 40  # margen útil horizontal

STYLES = {
    "A": dict(name="EXPEDIENTE", bg=(239, 230, 210), ink=(20, 20, 20), accent=(255, 212, 0),
              ghost=(160, 150, 132), fill=True, grain=True, on_accent=(15, 15, 15)),
    "B": dict(name="SEÑAL", bg=(11, 13, 18), ink=(240, 240, 235), accent=(198, 255, 61),
              ghost=(80, 86, 98), fill=False, grain=False, on_accent=(15, 15, 15)),
}

_font_cache = {}
def font(name, size):
    size = max(8, int(size)); k = (name, size)
    if k not in _font_cache:
        _font_cache[k] = ImageFont.truetype(os.path.join(HERE, "fonts", name), size)
    return _font_cache[k]
BLACK = "InterDisplay-Black.otf"
MONO = "JetBrainsMono-ExtraBold.ttf"

# ---------------- easing ----------------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out_back(x, s=1.4):
    x = clamp(x); x -= 1; return x * x * ((s + 1) * x + s) + 1
def ease_in_out(x):
    x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def ease_out(x):
    x = clamp(x); return 1 - (1 - x) ** 3
def prog(t, t0, dur): return clamp((t - t0) / dur)
def lerp(a, b, x): return a + (b - a) * x
def mix(c1, c2, x): return tuple(int(lerp(a, b, x)) for a, b in zip(c1, c2))

# ---------------- dibujo base ----------------
def shape(d, st, kind, box_or_pts, color=None, width=10):
    col = color or st["ink"]
    fn = {"ellipse": d.ellipse, "rect": d.rectangle, "poly": d.polygon}[kind]
    if st["fill"]:
        fn(box_or_pts, fill=col)
    else:
        fn(box_or_pts, outline=col, width=width)


def figura(d, st, x, y, s=1.0, rasgo=None, color=None, smile=False, alpha_bg=None):
    """Figura del estilo: cabeza circular + cuerpo trapecio, pies en (x, y).
    rasgo: 'escritor' (lápiz), 'gerente' (corbata), 'mesero' (bandeja), 'esposa' (moño)."""
    col = color or st["ink"]
    head = [x - 38 * s, y - 230 * s, x + 38 * s, y - 154 * s]
    body = [(x - 30 * s, y - 145 * s), (x + 30 * s, y - 145 * s), (x + 62 * s, y), (x - 62 * s, y)]
    shape(d, st, "ellipse", head, col, int(10 * s) or 1)
    shape(d, st, "poly", body, col, int(10 * s) or 1)
    acc = st["accent"]
    if rasgo == "escritor":
        d.line([(x + 18 * s, y - 222 * s), (x + 82 * s, y - 262 * s)], fill=acc, width=max(3, int(15 * s)))
    elif rasgo == "gerente":
        d.polygon([(x, y - 140 * s), (x - 12 * s, y - 120 * s), (x, y - 60 * s), (x + 12 * s, y - 120 * s)], fill=acc)
    elif rasgo == "mesero":
        d.line([(x + 40 * s, y - 120 * s), (x + 75 * s, y - 120 * s)], fill=col, width=max(3, int(12 * s)))
        d.ellipse([x + 55 * s, y - 128 * s, x + 145 * s, y - 112 * s], fill=acc)
    elif rasgo == "esposa":
        d.ellipse([x - 20 * s, y - 262 * s, x + 20 * s, y - 222 * s], fill=acc)
    if smile:
        c = st["bg"] if st["fill"] else st["ink"]
        d.arc([x - 20 * s, y - 210 * s, x + 20 * s, y - 175 * s], 20, 160, fill=c, width=max(2, int(6 * s)))


def hotel(d, st, cx, base, scale=1.0, lit=(1, 5), lit_on=True, color=None):
    col = color or st["ink"]
    hw, hh = 330 * scale, 430 * scale
    x0, x1, top = cx - hw, cx + hw, base - hh
    shape(d, st, "rect", [x0, top, x1, base], col)
    shape(d, st, "poly", [(x0 - 30 * scale, top), (cx, top - 140 * scale), (x1 + 30 * scale, top)], col)
    win = st["bg"] if st["fill"] else (40, 44, 52)
    for r in range(4):
        for c in range(7):
            wx, wy = x0 + (45 + c * 86) * scale, top + (45 + r * 95) * scale
            on = lit_on and lit == (r, c)
            d.rectangle([wx, wy, wx + 48 * scale, wy + 58 * scale], fill=st["accent"] if on else win)


def nieve(d, st, t, n=140, speed=1.0, seed=3):
    rnd = random.Random(seed)
    c = st["ghost"] if st["fill"] else st["ink"]
    for _ in range(n):
        x0, y0, v = rnd.randint(0, W), rnd.randint(0, H), rnd.uniform(0.6, 1.4)
        y = (y0 + t * 160 * v * speed) % H
        x = (x0 - t * 60 * v * speed) % W
        d.line([(x, y), (x - 10, y + 22)], fill=c, width=3)


def suelo(d, st, y=1480):
    d.rectangle([0, y, W, H], fill=st["bg"])
    d.line([(0, y + 2), (W, y + 2)], fill=st["ink"], width=8)

# ---------------- texto ----------------
def text_w(d, txt, f):
    bb = d.textbbox((0, 0), txt, font=f); return bb[2] - bb[0]


def titular(d, st, lines, t_in, t, y=300, size=104, color=None, accent_words=()):
    """Titular grande arriba (bajo los 250 px). Entra con rebote leve."""
    k = ease_out_back(prog(t, t_in, 0.35))
    if k <= 0: return y
    f = font(BLACK, size)
    for i, ln in enumerate(lines):
        kk = ease_out_back(prog(t, t_in + i * 0.08, 0.35))
        while text_w(d, ln, f) > CONTENT_R - CONTENT_L and f.size > 40:
            f = font(BLACK, f.size - 4)
        w = text_w(d, ln, f)
        x = CONTENT_L + (CONTENT_R - CONTENT_L - w) / 2
        yy = y + (1 - kk) * 60
        col = color or st["ink"]
        if ln in accent_words:
            bb = d.textbbox((x, yy), ln, font=f)
            d.rectangle([bb[0] - 14, bb[1] - 10, bb[2] + 14, bb[3] + 14], fill=st["accent"]); col = st["on_accent"]
        d.text((x, yy), ln, font=f, fill=col, stroke_width=0 if ln in accent_words else 10, stroke_fill=st["bg"])
        y += f.size + 18
    return y


def sello(d, st, txt, t_in, t, y, size=42):
    k = ease_out_back(prog(t, t_in, 0.3), 2.0)
    if k <= 0: return
    f = font(MONO, int(size * (0.6 + 0.4 * k)))
    w = text_w(d, txt, f)
    x = CONTENT_L + (CONTENT_R - CONTENT_L - w) / 2
    bb = d.textbbox((x, y), txt, font=f)
    d.rectangle([bb[0] - 18, bb[1] - 12, bb[2] + 18, bb[3] + 14], fill=st["accent"])
    d.text((x, y), txt, font=f, fill=st["on_accent"])

# ---------------- subtítulos ----------------
def build_words(rows):
    """rows: [(t0, t1, frase)] -> [(t_ini, t_fin, palabra, fin_de_frase)]"""
    out = []
    for t0, t1, txt in rows:
        ws = txt.split()
        if not ws: continue
        wts = [len(w) + 3 for w in ws]
        span = (t1 - 0.15) - (t0 + 0.05)
        acc = t0 + 0.05
        for w, wt in zip(ws, wts):
            dur = span * wt / sum(wts)
            out.append((acc, acc + dur, w, w[-1] in ".,:?!…\""))
            acc += dur
    # chunks de máx 3 palabras, cortando en puntuación
    chunks, cur = [], []
    for wd in out:
        cur.append(wd)
        if len(cur) == 3 or wd[3]:
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    return chunks


def subtitulos(d, st, chunks, t, y=1150, size=76):
    for ch in chunks:
        if ch[0][0] <= t < ch[-1][1] + 0.12:
            f = font(BLACK, size)
            words = [w[2] for w in ch]
            total = text_w(d, " ".join(words), f)
            while total > CONTENT_R - CONTENT_L and f.size > 56:
                f = font(BLACK, f.size - 4); total = text_w(d, " ".join(words), f)
            x = CONTENT_L + (CONTENT_R - CONTENT_L - total) / 2
            # placa para legibilidad sobre la ilustración
            pad = 26
            d.rounded_rectangle([x - pad, y - 18, x + total + pad, y + f.size + 22], 22,
                                fill=st["bg"], outline=st["ink"], width=5)
            for (a, b, w, _) in ch:
                active = a <= t < b + 0.05
                ww = text_w(d, w, f)
                pop = ease_out_back(prog(t, a, 0.15)) if active else 1
                yy = y - (6 * (1 - pop) if active else 0)
                col = st["ink"]
                if active:
                    if st["fill"]:
                        bb = d.textbbox((x, yy), w, font=f)
                        d.rectangle([bb[0] - 8, bb[1] - 6, bb[2] + 8, bb[3] + 10], fill=st["accent"])
                    else:
                        col = st["accent"]
                d.text((x, yy), w, font=f, fill=col)
                x += ww + text_w(d, " ", f)
            return


def logo(d, st):
    d.text((W - SAFE_RIGHT - 190, 262), "JP·CINE", font=font(MONO, 34), fill=st["ink"])

# ---------------- cámara ----------------
def zoom(im, z, cx=W / 2, cy=H / 2):
    if abs(z - 1) < 1e-3: return im
    w, h = W / z, H / z
    x0, y0 = clamp(cx - w / 2, 0, W - w), clamp(cy - h / 2, 0, H - h)
    return im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))


_grain = None
def grain(im, st):
    global _grain
    if not st["grain"]: return im
    if _grain is None:
        _grain = Image.effect_noise((W, H), 28).convert("RGB")
    return Image.blend(im, _grain, 0.05)

# ---------------- audio (efectos sintéticos originales) ----------------
SR = 48000
def _env(n, a, r):
    e = np.ones(n); ai = int(a * SR); ri = int(r * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 2
    return e

def sfx(kind, rng=np.random.default_rng(1)):
    if kind == "whoosh":
        n = int(0.35 * SR); x = rng.standard_normal(n)
        # filtro paso bajo móvil para el barrido
        out = np.zeros(n); a = 0.0
        cut = np.linspace(0.02, 0.25, n) * np.hanning(n) * 2 + 0.01
        for i in range(n):
            a += cut[i] * (x[i] - a); out[i] = a
        return out / (np.abs(out).max() + 1e-9) * np.hanning(n) * 0.35
    if kind == "pop":
        n = int(0.09 * SR); tt = np.arange(n) / SR
        f = np.linspace(900, 300, n)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 0.08) * 0.35
    if kind == "impact":
        n = int(0.7 * SR); tt = np.arange(n) / SR
        low = np.sin(2 * np.pi * (55 * tt + 30 * tt * np.exp(-tt * 8)))
        return (low * np.exp(-tt * 5) + rng.standard_normal(n) * np.exp(-tt * 30) * 0.4) * 0.6
    if kind == "tick":
        n = int(0.04 * SR); tt = np.arange(n) / SR
        return np.sin(2 * np.pi * 2000 * tt) * np.exp(-tt * 120) * 0.3
    if kind == "type":
        n = int(0.05 * SR)
        return rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 90) * 0.25
    if kind == "wind":  # 6 s de viento (ruido filtrado con ráfagas)
        n = int(6 * SR); x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        gust = 0.012 + 0.01 * (np.sin(np.arange(n) / SR * 1.3) + 1)
        for i in range(n):
            a += gust[i] * (x[i] - a); out[i] = a
        out /= np.abs(out).max() + 1e-9
        return out * _env(n, 1.0, 1.0) * 0.22
    if kind == "drone":  # 6 s de tensión grave
        n = int(6 * SR); tt = np.arange(n) / SR
        s = np.sin(2 * np.pi * 55 * tt) + .6 * np.sin(2 * np.pi * 58.3 * tt) + .3 * np.sin(2 * np.pi * 110.5 * tt)
        return s * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * tt)) * _env(n, 1.5, 1.5) * 0.12
    if kind == "heart":
        n = int(0.5 * SR); tt = np.arange(n) / SR
        th = lambda d: np.where(tt >= d, np.sin(2 * np.pi * 48 * (tt - d)) * np.exp(-(tt - d) * 18), 0)
        return (th(0) + 0.7 * th(0.22)) * 0.5
    if kind == "riser":
        n = int(2 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n)
        out = np.zeros(n); a = 0.0; cut = np.linspace(0.005, 0.3, n)
        for i in range(n):
            a += cut[i] * (x[i] - a); out[i] = a
        out /= np.abs(out).max() + 1e-9
        return out * np.linspace(0, 1, n) ** 2 * 0.3
    if kind == "axe":  # golpe seco + resonancia metálica
        n = int(1.2 * SR); tt = np.arange(n) / SR
        thud = (rng.standard_normal(n) * np.exp(-tt * 40) + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 9)) * 0.7
        ring = (np.sin(2 * np.pi * 1870 * tt) + .5 * np.sin(2 * np.pi * 2630 * tt)) * np.exp(-tt * 6) * 0.08
        return thud + ring
    if kind == "hiss":  # vapor / esclusa (1,4 s)
        n = int(1.4 * SR); x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.35 * (x[i] - a); out[i] = x[i] - a
        return out / (np.abs(out).max() + 1e-9) * _env(n, 0.05, 0.9) * 0.18
    if kind == "beep":  # alarma corta de computadora
        n = int(0.18 * SR); tt = np.arange(n) / SR
        return np.sign(np.sin(2 * np.pi * 880 * tt)) * _env(n, 0.005, 0.03) * 0.07
    if kind == "sizzle":  # ácido quemando metal (2 s)
        n = int(2 * SR); x = rng.standard_normal(n) * (rng.random(n) < 0.08)
        out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.5 * (x[i] - a); out[i] = x[i] - a
        return out / (np.abs(out).max() + 1e-9) * _env(n, 0.1, 0.6) * 0.3
    if kind == "door":  # puerta pesada que se desliza
        n = int(1.2 * SR); tt = np.arange(n) / SR
        rum = np.sin(2 * np.pi * (40 + 10 * tt) * tt) * 0.5 + rng.standard_normal(n) * 0.15
        clunk = np.where(tt > 1.0, np.sin(2 * np.pi * 90 * (tt - 1.0)) * np.exp(-(tt - 1.0) * 30), 0)
        return (rum * _env(n, 0.1, 0.25) + clunk) * 0.4
    if kind == "hum":  # zumbido de nave (6 s)
        n = int(6 * SR); tt = np.arange(n) / SR
        s = np.sin(2 * np.pi * 41 * tt) + .5 * np.sin(2 * np.pi * 82.3 * tt) + .2 * np.sin(2 * np.pi * 123 * tt)
        return s * _env(n, 1.2, 1.2) * 0.1
    if kind == "party":  # 4 s de música de fiesta original (bombo, hi-hat, acordes)
        n = int(4 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for b in np.arange(0, 4, 0.5):
            i = int(b * SR); m = min(n - i, int(.25 * SR)); k = np.arange(m) / SR
            out[i:i + m] += np.sin(2 * np.pi * (50 + 80 * np.exp(-k * 30)) * k) * np.exp(-k * 12) * 0.5
            j = int((b + .25) * SR); m2 = min(n - j, int(.05 * SR))
            if m2 > 0: out[j:j + m2] += rng.standard_normal(m2) * np.exp(-np.arange(m2) / SR * 80) * 0.12
        for ci, f in enumerate([220, 246.9, 196, 261.6]):
            i = int(ci * SR); m = min(n - i, SR); k = np.arange(m) / SR
            out[i:i + m] += (np.sin(2 * np.pi * f * k) + np.sin(2 * np.pi * f * 1.26 * k) + np.sin(2 * np.pi * f * 1.5 * k)) * 0.04 * _env(m, .02, .3)
        return out * 0.6
    if kind == "glass":  # copa que se rompe
        n = int(1.0 * SR); tt = np.arange(n) / SR
        crash = rng.standard_normal(n) * np.exp(-tt * 25) * 0.4
        tink = sum(np.where(tt > d, np.sin(2 * np.pi * f * (tt - d)) * np.exp(-(tt - d) * 18), 0) for d, f in [(0, 3200), (.05, 4100), (.12, 2700), (.2, 5200), (.31, 3700)]) * 0.12
        return crash + tink
    if kind == "sea":  # olas suaves (6 s)
        n = int(6 * SR); x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.02 * (x[i] - a); out[i] = a
        out /= np.abs(out).max() + 1e-9
        return out * (0.5 + 0.5 * np.sin(2 * np.pi * np.arange(n) / SR / 3)) * _env(n, 1, 1) * 0.25
    if kind == "pad":  # 6 s de acorde cálido sostenido (original: tónica + quinta + novena, lento)
        n = int(6 * SR); tt = np.arange(n) / SR
        s = sum(a * np.sin(2 * np.pi * f * tt + .4 * np.sin(2 * np.pi * .2 * tt)) for f, a in [(110, .5), (164.8, .35), (220, .3), (246.9, .18), (329.6, .12)])
        return s * (0.75 + 0.25 * np.sin(2 * np.pi * 0.15 * tt)) * _env(n, 2.0, 2.0) * 0.09
    if kind == "rocket":  # 5 s de despegue: rugido grave + ruido que crece
        n = int(5 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.03 * (x[i] - a); out[i] = a
        out /= np.abs(out).max() + 1e-9
        rum = np.sin(2 * np.pi * (32 + 6 * tt) * tt) * 0.5
        return (out * 0.8 + rum) * np.minimum(1, tt / 1.2) * _env(n, 0.0, 1.5) * 0.45
    if kind == "page":  # hoja de papel que se da vuelta (0,4 s)
        n = int(0.4 * SR); x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.25 * (x[i] - a); out[i] = x[i] - a
        tt = np.arange(n) / SR
        return out / (np.abs(out).max() + 1e-9) * np.sin(np.pi * tt / 0.4) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * tt)) * 0.16
    if kind == "shutter":  # clic de cámara de fotos
        n = int(0.12 * SR); tt = np.arange(n) / SR
        c = lambda d: np.where(tt >= d, rng.standard_normal(n) * np.exp(-(tt - d) * 160), 0)
        return (c(0) + 0.7 * c(0.06)) * 0.22
    if kind == "creak":  # madera que cruje (1 s)
        n = int(1.0 * SR); tt = np.arange(n) / SR
        f = 180 + 60 * np.sin(2 * np.pi * 1.3 * tt)
        s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(n) < 0.35)
        return s * _env(n, 0.1, 0.4) * 0.06
    if kind == "cajita":  # 6 s de cajita musical original (vals lento, arpegios en fa mayor)
        n = int(6 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        notas = [349.2, 440, 523.3, 440, 392, 466.2, 587.3, 466.2, 349.2, 440, 523.3, 698.5, 659.3, 523.3, 392, 349.2, 440, 349.2]
        for k, f in enumerate(notas):
            d = k / 3.0; i = int(d * SR); m = min(n - i, int(1.6 * SR))
            if m <= 0: break
            q = np.arange(m) / SR
            out[i:i + m] += (np.sin(2 * np.pi * f * q) + .3 * np.sin(2 * np.pi * f * 2.01 * q) + .1 * np.sin(2 * np.pi * f * 3.98 * q)) * np.exp(-q * 3.2)
        return out * _env(n, 0.01, 1.0) * 0.07
    if kind == "breath":  # inhalación agitada (0,7 s): ruido filtrado que sube y corta
        n = int(0.7 * SR); x = rng.standard_normal(n); out = np.zeros(n); a = 0.0; b = 0.0
        for i in range(n):
            a += 0.18 * (x[i] - a); b += 0.04 * (a - b); out[i] = a - b
        tt = np.arange(n) / SR
        return out / (np.abs(out).max() + 1e-9) * np.sin(np.pi * np.minimum(tt / 0.62, 1)) ** 1.5 * 0.22
    if kind == "knock":  # puño contra vidrio grueso (0,3 s)
        n = int(0.3 * SR); tt = np.arange(n) / SR
        thud = np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 28)
        ring = (np.sin(2 * np.pi * 1450 * tt) + .6 * np.sin(2 * np.pi * 2210 * tt)) * np.exp(-tt * 35) * 0.25
        return (thud + ring + rng.standard_normal(n) * np.exp(-tt * 120) * 0.3) * 0.45
    if kind == "squeak":  # chillido corto de ratón (0,15 s)
        n = int(0.15 * SR); tt = np.arange(n) / SR
        f = 3800 + 900 * np.sin(2 * np.pi * 14 * tt)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.01, 0.06) * 0.05
    if kind in ("spot", "spotoff"):  # foco de estudio que se enciende / apaga: clac + zumbido
        n = int(0.6 * SR); tt = np.arange(n) / SR
        clack = rng.standard_normal(n) * np.exp(-tt * 90) * 0.5 + np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 25) * 0.4
        buzz = np.sin(2 * np.pi * 100 * tt) * 0.06 * (np.exp(-tt * 3) if kind == "spot" else np.exp(-tt * 12))
        return (clack + buzz) * 0.5
    if kind == "clap":  # claqueta de cine
        n = int(0.25 * SR); tt = np.arange(n) / SR
        return (rng.standard_normal(n) * np.exp(-tt * 70) + np.sin(2 * np.pi * 420 * tt) * np.exp(-tt * 40) * 0.5) * 0.55
    if kind == "grunt":  # gruñido de cerdo (0,45 s)
        n = int(0.45 * SR); tt = np.arange(n) / SR
        f = 140 + 60 * np.sin(2 * np.pi * 3 * tt)
        s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + rng.standard_normal(n) * 0.3
        return s * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * tt)) * _env(n, 0.03, 0.15) * 0.12
    if kind == "tear":  # papel que se rasga (0,6 s)
        n = int(0.6 * SR); x = rng.standard_normal(n) * (rng.random(n) < 0.5)
        tt = np.arange(n) / SR
        return x * (0.4 + 0.6 * (rng.random(n) < 0.15)) * _env(n, 0.02, 0.25) * 0.18
    if kind == "chime":  # campanitas de viento (2 s)
        n = int(2 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d, f in [(0, 2093), (.18, 2637), (.41, 3136), (.7, 2349), (1.0, 2794)]:
            out += np.where(tt >= d, np.sin(2 * np.pi * f * (tt - d)) * np.exp(-(tt - d) * 4), 0)
        return out * 0.03
    if kind == "train":  # traqueteo de tren suave (4 s)
        n = int(4 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for b in np.arange(0, 4, 0.5):
            for d in (0, 0.12):
                i = int((b + d) * SR); m = min(n - i, int(.08 * SR))
                if m > 0: out[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 60) * 0.25
        rum = np.sin(2 * np.pi * 48 * tt) * 0.08
        return (out + rum) * _env(n, 0.6, 0.8) * 0.6
    if kind == "pencil":  # lápiz sobre papel (1 s)
        n = int(1.0 * SR); x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.5 * (x[i] - a); out[i] = x[i] - a
        tt = np.arange(n) / SR
        return out / (np.abs(out).max() + 1e-9) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * tt))) * _env(n, 0.05, 0.2) * 0.07
    if kind == "applause":  # aplausos breves (2 s)
        n = int(2 * SR); out = np.zeros(n)
        for k in range(160):
            i = int(rng.random() * (n - 2000)); m = 600
            out[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 400)
        return out * _env(n, 0.2, 0.8) * 0.08
    if kind == "drums":  # 4 golpes de tambor tribal grave (1,6 s)
        n = int(1.6 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d, a in ((0, 1), (0.36, .7), (0.6, .8), (1.0, 1)):
            m = tt >= d; u = tt[m] - d
            out[m] += a * (np.sin(2 * np.pi * (70 * u + 40 * u * np.exp(-u * 20))) * np.exp(-u * 9) + rng.standard_normal(m.sum()) * np.exp(-u * 60) * .25)
        return out * 0.55
    if kind == "dice":  # dados que ruedan sobre madera (0,7 s)
        n = int(0.7 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for k, d in enumerate((0, .09, .17, .26, .33, .41, .5, .56)):
            m = (tt >= d) & (tt < d + .03); u = tt[m] - d
            out[m] += np.sin(2 * np.pi * (900 + 150 * k) * u) * np.exp(-u * 160) * (1 - k * .08) + rng.standard_normal(m.sum()) * np.exp(-u * 200) * .3
        return out * 0.4
    if kind == "roar":  # rugido de león (1,5 s): ruido grave modulado
        n = int(1.5 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n):
            a += 0.05 * (x[i] - a); out[i] = a
        out /= np.abs(out).max() + 1e-9
        env = np.minimum(tt / .2, 1) * np.exp(-np.maximum(tt - .6, 0) * 3)
        return (out * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * tt)) + 0.4 * np.sin(2 * np.pi * (90 - 20 * tt) * tt)) * env * 0.6
    if kind == "monkey":  # chillidos de mono (0,8 s)
        n = int(0.8 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d in (0, .2, .38, .55):
            m = (tt >= d) & (tt < d + .14); u = tt[m] - d
            out[m] += np.sin(2 * np.pi * (1400 * u + 2600 * u * u * 20)) * np.sin(np.pi * u / .14) * .5
        return out * 0.35
    if kind == "stampede":  # estampida (3 s): retumbe grave con golpes
        n = int(3 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d in np.arange(0, 2.9, .11) + rng.uniform(0, .05, len(np.arange(0, 2.9, .11))):
            m = (tt >= d) & (tt < d + .25); u = tt[m] - d
            out[m] += np.sin(2 * np.pi * 50 * u) * np.exp(-u * 18) + rng.standard_normal(m.sum()) * np.exp(-u * 40) * .2
        return out * np.minimum(tt / .6, 1) * np.minimum((3 - tt) / .5, 1) * 0.45
    if kind == "jungle":  # selva (6 s): insectos y pájaros suaves
        n = int(6 * SR); tt = np.arange(n) / SR
        out = rng.standard_normal(n) * 0.02 * (1 + np.sin(2 * np.pi * 7 * tt)) * (np.sin(2 * np.pi * 4200 * tt) > .6)
        for d in (0.5, 1.9, 3.2, 4.6):
            m = (tt >= d) & (tt < d + .25); u = tt[m] - d
            out[m] += np.sin(2 * np.pi * (2400 + 800 * np.sin(2 * np.pi * 9 * u)) * u) * np.sin(np.pi * u / .25) * .08
        return out
    if kind == "crash":  # pared que se rompe (1 s)
        n = int(1 * SR); tt = np.arange(n) / SR
        return (rng.standard_normal(n) * np.exp(-tt * 6) * .5 + np.sin(2 * np.pi * 45 * tt) * np.exp(-tt * 5)) * 0.6
    if kind in ("piano", "pianoq"):  # 6 s de arpegio de piano original en do sostenido menor (pianoq: más suave y quebrado)
        n = int(6 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        f = lambda m: 440 * 2 ** ((m - 69) / 12)
        seq = [(0, 49), (.5, 56), (1.0, 61), (1.5, 64), (2.0, 52), (2.5, 56), (3.0, 61), (3.5, 68), (4.0, 54), (4.5, 57), (5.0, 61), (5.4, 66)]
        if kind == "pianoq": seq = [(0, 61), (.9, 64), (2.1, 59), (3.6, 56), (4.6, 61)]
        for d, m in seq:
            k = tt >= d; u = tt[k] - d
            out[k] += sum(np.sin(2 * np.pi * f(m) * h * u) * np.exp(-u * (1.6 + h * .9)) / h for h in (1, 2, 3, 4)) * np.minimum(u / .004, 1)
        return out * (0.16 if kind == "piano" else 0.12)
    if kind == "siren":  # sirena antiaérea lejana (5 s)
        n = int(5 * SR); tt = np.arange(n) / SR
        fr = 380 + 140 * np.sin(2 * np.pi * .25 * tt - 1.5)
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * _env(n, 1.0, 1.5) * 0.05
    if kind == "steps":  # pasos de botas sobre escombros (2 s)
        n = int(2 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d in (.1, .6, 1.1, 1.6):
            m = (tt >= d) & (tt < d + .2); u = tt[m] - d
            out[m] += (np.sin(2 * np.pi * 90 * u) * np.exp(-u * 30) + rng.standard_normal(m.sum()) * np.exp(-u * 25) * .4)
        return out * 0.3
    if kind == "crickets":  # grillos de noche (4 s)
        n = int(4 * SR); tt = np.arange(n) / SR
        gate = (np.sin(2 * np.pi * 28 * tt) > 0) * (np.sin(2 * np.pi * 1.6 * tt) > -.2)
        return np.sin(2 * np.pi * 4300 * tt) * gate * _env(n, .5, .8) * 0.012
    if kind == "candy":  # caramelos cayendo (1,2 s)
        n = int(1.2 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for k in range(9):
            d = k * .12 + rng.random() * .04; f = 2400 + rng.random() * 1600
            out += np.where(tt >= d, np.sin(2 * np.pi * f * (tt - d)) * np.exp(-(tt - d) * 70), 0)
        return out * 0.05
    if kind == "fanfare":  # fanfarria corta original (1,6 s)
        n = int(1.6 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d, f, L in [(0, 523, .18), (.2, 659, .18), (.4, 784, .18), (.62, 1047, .9)]:
            m = (tt >= d) & (tt < d + L); u = tt[m] - d
            out[m] += (np.sin(2 * np.pi * f * u) + .4 * np.sin(4 * np.pi * f * u)) * np.minimum(1, u * 40) * np.exp(-u * 2)
        return out * 0.04
    if kind == "snare":  # golpe de caja (0,25 s): cuerpo de 190 Hz + bordonero (ruido)
        n = int(0.25 * SR); tt = np.arange(n) / SR
        body = np.sin(2 * np.pi * (190 * tt + 60 * tt * np.exp(-tt * 40))) * np.exp(-tt * 28)
        return (body * .6 + rng.standard_normal(n) * np.exp(-tt * 22) * .5) * 0.32
    if kind == "slap":  # cachetada (0,2 s): chasquido seco con algo de cuerpo
        n = int(0.2 * SR); tt = np.arange(n) / SR
        return (rng.standard_normal(n) * np.exp(-tt * 70) + np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 30) * .5) * 0.35
    if kind == "cymbal":  # platillo suave que se apaga (2 s), sin estridencia
        n = int(2 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); a = 0.0
        for i in range(n): a += .35 * (x[i] - a); out[i] = x[i] - a
        return out * np.exp(-tt * 2.2) * _env(n, 0.004, 0.3) * 0.07
    if kind == "clang":  # platillo que cae al suelo y vibra (1,4 s)
        n = int(1.4 * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        for d, a in ((0, 1), (.18, .55), (.33, .35), (.45, .25), (.54, .18)):
            m = tt >= d; u = tt[m] - d
            out[m] += a * (rng.standard_normal(m.sum()) * np.exp(-u * 25) * .4 + sum(np.sin(2 * np.pi * f * u) for f in (523, 811, 1263)) * np.exp(-u * 9) * .15)
        return out * 0.22
    if kind == "chairfly":  # silla metálica que pasa y choca (1,2 s)
        n = int(1.2 * SR); tt = np.arange(n) / SR; out = np.zeros(n); i0 = int(.55 * SR); u = tt[i0:] - .55
        out[i0:] = (rng.standard_normal(n - i0) * np.exp(-u * 18) * .6 + np.sin(2 * np.pi * 330 * u) * np.exp(-u * 12) * .3 + np.sin(2 * np.pi * 517 * u) * np.exp(-u * 15) * .2)
        return out * 0.25
    if kind == "swing":  # 4 s de jazz original: platillo ride en swing + contrabajo caminando (re menor), suave
        bpm = 120; b = 60 / bpm; n = int(8 * b * SR); tt = np.arange(n) / SR; out = np.zeros(n)
        hits = []
        for k in range(8):
            hits.append((k * b, 1 if k % 2 == 0 else .8))
            if k % 2 == 1: hits.append((k * b + b * 2 / 3, .55))
        for d, a in hits:
            m = (tt >= d) & (tt < d + .5); u = tt[m] - d
            out[m] += a * rng.standard_normal(m.sum()) * np.exp(-u * 9) * .05 + a * sum(np.sin(2 * np.pi * f * u) for f in (2950, 4120)) * np.exp(-u * 7) * .012
        for k, f in enumerate([73.4, 87.3, 98.0, 110.0, 116.5, 110.0, 98.0, 82.4]):
            m = (tt >= k * b) & (tt < k * b + b); u = tt[m] - k * b
            out[m] += (np.sin(2 * np.pi * f * u) + .35 * np.sin(4 * np.pi * f * u)) * np.minimum(1, u * 80) * np.exp(-u * 3.5) * .16
        for k in (1, 3, 5, 7):  # hi-hat con el pie
            m = (tt >= k * b) & (tt < k * b + .08); u = tt[m] - k * b
            out[m] += rng.standard_normal(m.sum()) * np.exp(-u * 60) * .03
        return out
    raise ValueError(kind)


def write_audio(path, dur, events, voice=None):
    """events: [(t, kind)]. voice: ruta wav opcional (se mezcla encima)."""
    buf = np.zeros(int(dur * SR) + SR)
    cache = {}
    for t, kind in events:
        s = cache.setdefault(kind, sfx(kind))
        i = int(t * SR); buf[i:i + len(s)] += s[: len(buf) - i]
    buf = buf[: int(dur * SR)]
    if voice:  # voz al frente; música/efectos bajan bajo la voz y suben en las pausas
        with wave.open(voice) as w:
            assert w.getframerate() == SR and w.getnchannels() == 1, "voz: wav mono 48 kHz"
            v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
        v = np.pad(v, (0, max(0, len(buf) - len(v))))[: len(buf)]
        def movavg(y, k):  # promedio móvil centrado (igual a np.convolve(..., "same") pero O(n))
            c = np.concatenate(([0.0], np.cumsum(y))); h = k // 2
            i = np.arange(len(y)); lo = np.clip(i - h, 0, len(y)); hi = np.clip(i - h + k, 0, len(y))
            return (c[hi] - c[lo]) / k
        env = movavg(np.abs(v), int(.12 * SR))
        env = movavg((env > .01).astype(float), int(.25 * SR))
        buf = buf * (0.55 - 0.3 * np.clip(env, 0, 1)) + v * 1.0
    buf = np.clip(buf, -1, 1)
    pcm = (buf * 32767 * 0.9).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def render(path, dur, draw_frame, audio_wav):
    n = int(round(dur * FPS))
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", audio_wav,
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-ar", "48000", "-b:a", "192k", "-shortest", "-movflags", "+faststart", path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(draw_frame(i / FPS).tobytes())
    p.stdin.close(); p.wait()
    if p.returncode: raise SystemExit("ffmpeg falló")
