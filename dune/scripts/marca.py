"""Cierre de marca Videoclub 64, tal como en pianista/scripts/parte4.py (tape stop, AHORA TE TOCA A TI, cassettes,
suscribirse + like, repisa semanal y pantalla final con dos recuadros para las tarjetas de YouTube).
Los tiempos vienen en el diccionario T (segundos del video) que arma el render."""
import math, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from logo import logo_frame
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FT = os.path.join(ROOT, "assets", "fonts")
W, H, FPS = 1920, 1080, 30
T = {}; TS = 0.0
_f = {}
def font(n, s):
    if (n, s) not in _f: _f[(n, s)] = ImageFont.truetype(os.path.join(FT, n), s)
    return _f[(n, s)]
serif_i = lambda s: font("CrimsonText-Italic.ttf", s)
CREAM = (240, 232, 218)
ease = lambda p: 0.5 - 0.5 * math.cos(math.pi * min(max(p, 0), 1))
fade = lambda tn, t0, d=0.35: float(np.clip((tn - t0) / d, 0, 1))
grains = [np.random.default_rng(k).normal(0, 1, (H // 2, W // 2)).astype(np.float32) for k in range(4)]
def dibujar(fn):
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay); fn(d)
    return np.asarray(lay, np.float32) / 255
def sobre(rgb, L): return rgb * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
# ---------------------------------------------------------------- marca Videoclub 64 (cierre)
from logo import FONDO as LFONDO, _ESTRELLAS
_fi = {}
def inter(sz, w="Bold"):
    if (sz, w) not in _fi:
        f = ImageFont.truetype(os.path.join(FT, "Inter.ttf"), sz); f.set_variation_by_name(w); _fi[(sz, w)] = f
    return _fi[(sz, w)]
mono = lambda sz: font("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", sz)
YEL, ORA, PUR, WHITE, NAVYT = (247, 210, 44), (240, 140, 40), (150, 92, 214), (250, 250, 250), (22, 26, 72)
BRAND = ("turno", "pregunta", "cintas", "suscribir", "semana", "final")
_grng = np.random.default_rng(64)
def fondo_marca(tl):
    out = LFONDO.copy()
    for (x, y) in _ESTRELLAS:
        tw = 0.55 + 0.45 * math.sin(tl * 2.2 + x); out[y - 2:y + 3, x - 2:x + 3] += np.float32(0.5 * tw)
    return out
def vhs(out, tl):
    f = int(tl * FPS)
    if f < 3:     # 3 cuadros de tracking al cambiar de tarjeta (sin mover la pantalla)
        k = (3 - f) / 3
        for _ in range(3):
            y = _grng.integers(0, H - 60); h = _grng.integers(8, 36)
            out[y:y + h] = np.roll(out[y:y + h], int(_grng.integers(-36, 36) * k), axis=1)
        out[..., 0] = np.roll(out[..., 0], int(6 * k), axis=1); out[..., 2] = np.roll(out[..., 2], -int(6 * k), axis=1)
    out[::3] *= 0.93
    return out
def osd(tn):
    seg = max(0.0, tn - TS) + 2 * 3600 + 11 * 60 + 4     # contador de VCR que corre
    hh, mm, ss_ = int(seg // 3600), int(seg % 3600 // 60), int(seg % 60)
    return [("\u25b6 PLAY", mono(40), WHITE, 92, 92, 0.9, "ls"),
            (f"SP {hh}:{mm:02d}:{ss_:02d}", mono(40), WHITE, W - 92, 92, 0.9, "rs")]
def cassette(d, cx, cy, col, al, ang):
    w, h = 470, 290; x0, y0, x1, y1 = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    A_ = int(255 * al)
    d.rounded_rectangle([x0, y0, x1, y1], radius=20, fill=(26, 26, 32, A_), outline=(80, 80, 92, A_), width=3)
    d.rounded_rectangle([x0 + 24, y0 + 22, x1 - 24, y0 + 158], radius=10, fill=col + (A_,))
    d.rectangle([x0 + 24, y0 + 22, x1 - 24, y0 + 52], fill=(20, 22, 60, A_))
    d.rounded_rectangle([cx - 140, y0 + 182, cx + 140, y0 + 258], radius=12, fill=(10, 10, 12, A_))
    for rx in (cx - 82, cx + 82):
        d.ellipse([rx - 28, cy + 75 - 28, rx + 28, cy + 75 + 28], fill=(205, 205, 212, A_))
        for kk in range(3):
            a = ang + kk * 2 * math.pi / 3
            d.line([(rx, cy + 75), (rx + 24 * math.cos(a), cy + 75 + 24 * math.sin(a))], fill=(30, 30, 36, A_), width=5)
        d.ellipse([rx - 7, cy + 75 - 7, rx + 7, cy + 75 + 7], fill=(30, 30, 36, A_))
def cursor(d, x, y, al):
    pts = [(0, 0), (0, 46), (12, 35), (21, 55), (30, 51), (21, 32), (37, 32)]
    d.polygon([(x + a, y + b) for a, b in pts], fill=(255, 255, 255, int(255 * al)), outline=(0, 0, 0, int(255 * al)), width=3)
def pulgar(d, px, py, col, al):
    A_ = int(255 * al)
    d.rounded_rectangle([px - 36, py - 6, px - 22, py + 32], radius=3, fill=col + (A_,))
    d.rounded_rectangle([px - 18, py - 8, px + 24, py + 32], radius=8, fill=col + (A_,))
    d.polygon([(px - 18, py - 4), (px - 6, py - 36), (px + 6, py - 36), (px + 4, py - 6)], fill=col + (A_,))
def campana(d, bx, by, al):
    A_ = int(255 * al); c = (235, 235, 235, A_)
    d.pieslice([bx - 18, by - 24, bx + 18, by + 12], 180, 360, fill=c)
    d.rectangle([bx - 18, by - 6, bx + 18, by + 12], fill=c); d.rectangle([bx - 24, by + 10, bx + 24, by + 16], fill=c)
    d.ellipse([bx - 6, by + 16, bx + 6, by + 26], fill=c)

def marca_frame(tipo, tn, t0, t1, tl, i):
    items = []
    if tipo == "turno":
        rgb = fondo_marca(tl)
        a1 = ease(fade(tn, t0 + 0.1, 0.25)); a2 = ease(fade(tn, T['a_ti'], 0.2))
        items += [("AHORA TE TOCA", inter(130, "Black"), YEL, W / 2, H / 2 - 30 + 24 * (1 - a1), a1, "ms"),
                  ("A TI", inter(190, "Black"), WHITE, W / 2, H / 2 + 150 + 24 * (1 - a2), a2, "ms")]
    elif tipo == "pregunta":
        rgb = fondo_marca(tl)
        bx0, by0 = W / 2 - 620, H * 0.52
        ab = ease(fade(tn, t0 + 0.25, 0.3))
        def dl(d):
            d.rounded_rectangle([bx0, by0, bx0 + 1240, by0 + 150], radius=26, fill=(255, 255, 255, int(26 * ab)), outline=(255, 255, 255, int(110 * ab)), width=2)
            d.ellipse([bx0 + 34, by0 + 33, bx0 + 118, by0 + 117], fill=YEL + (int(255 * ab),))
        rgb = sobre(rgb, dibujar(dl))
        seg = 'p2' in T and tn >= T['p2']                    # si la voz hace dos preguntas, la segunda reemplaza a la primera
        items.append((T['pregunta2' if seg else 'pregunta'], inter(96, "ExtraBold"), WHITE, W / 2, H * 0.36, ease(fade(tn, T['p2'] if seg else t0, 0.25)), "ms"))
        items.append(("64", inter(40, "Black"), NAVYT, bx0 + 76, by0 + 75, ab, "mm"))
        txt = T['comentario']
        nch = int(max(0.0, tn - T['tipea']) * 22)
        if nch == 0:
            items.append(("Añade un comentario...", inter(44, "Regular"), (170, 172, 196), bx0 + 150, by0 + 75, ab, "lm"))
        else:
            cur = "|" if int(tn * 2.5) % 2 == 0 or nch < len(txt) else ""
            items.append((txt[:nch] + cur, inter(44, "Medium"), WHITE, bx0 + 150, by0 + 75, ab, "lm"))
        items.append(("yo leo todos los comentarios", serif_i(56), YEL, W / 2, by0 + 250, ease(fade(tn, T['leo'], 0.3)), "ms"))
    elif tipo == "cintas":
        rgb = fondo_marca(tl)
        cs = [(W / 2 - 530, YEL, "ALMUERZAS", T['c1']), (W / 2, ORA, "TRABAJAS", T['c2']), (W / 2 + 530, PUR, "LO QUE SEA", T['c3'])]
        def dl(d):
            for cx, col, lab, ta in cs:
                a = fade(tn, ta, 0.2); dy = 110 * (1 - ease(fade(tn, ta, 0.35)))
                if a > 0: cassette(d, cx, H * 0.6 + dy, col, a, (tn - ta) * 2.6)
        rgb = sobre(rgb, dibujar(dl))
        items.append(("PARA VER MIENTRAS...", mono(58), WHITE, W / 2, H * 0.27, ease(fade(tn, T['mientras'], 0.25)), "ms"))
        for cx, col, lab, ta in cs:
            a = fade(tn, ta, 0.2); dy = 110 * (1 - ease(fade(tn, ta, 0.35)))
            items.append(("VIDEOCLUB 64", mono(22), YEL, cx - 205, H * 0.6 + dy - 145 + 42, a, "ls"))
            items.append((lab, inter(58, "Black"), (24, 20, 40), cx, H * 0.6 + dy - 145 + 112, a, "ms"))
    elif tipo == "suscribir":
        rgb = logo_frame(tl, t1 - t0, cy=0.33, ancho=660)
        yb = H * 0.75; lx, sx = W / 2 - 330, W / 2 + 190
        c1, c2 = T['clic_sub'], T['clic_like']
        # cursor: entra, aprieta suscribirme, luego me gusta
        if tn < c1: ci = max(t0 + 0.15, c1 - 1.3); q = ease(fade(tn, ci, c1 - ci - 0.05)); cx_, cy_ = W * 0.66 + (sx - W * 0.66) * q, H * 1.05 + (yb - H * 1.05) * q
        else: q = ease(fade(tn, c1 + 0.35, c2 - c1 - 0.4)); cx_, cy_ = sx + (lx - 10 - sx) * q, yb
        sub = tn >= c1; liked = tn >= c2
        pr1 = 0.94 if c1 <= tn < c1 + 0.12 else 1.0; pr2 = 0.94 if c2 <= tn < c2 + 0.12 else 1.0
        ab = ease(fade(tn, t0 + 0.3, 0.3))
        def dl(d):
            w, h = 480 * pr1, 112 * pr1
            d.rounded_rectangle([sx - w / 2, yb - h / 2, sx + w / 2, yb + h / 2], radius=56, fill=((62, 62, 70) if sub else (214, 18, 18)) + (int(255 * ab),))
            if sub: campana(d, sx - 150, yb - 4, ab)
            w, h = 300 * pr2, 112 * pr2
            d.rounded_rectangle([lx - w / 2, yb - h / 2, lx + w / 2, yb + h / 2], radius=56, fill=(40, 42, 70, int(255 * ab)), outline=(255, 255, 255, int(90 * ab)), width=2)
            pulgar(d, lx - 96, yb - 2, YEL if liked else (235, 235, 235), ab)
            cursor(d, cx_, cy_, ab)
        rgb = sobre(rgb, dibujar(dl))
        items.append(("SUSCRITO" if sub else "SUSCRIBIRME", inter(46, "Bold"), WHITE, sx + (30 if sub else 0), yb, ab, "mm"))
        items.append(("Me gusta", inter(40, "SemiBold"), WHITE, lx + 34, yb, ab, "mm"))
        if liked:
            k = min(1, (tn - c2) / 0.8)
            items.append(("+1", inter(54, "Black"), YEL, lx - 70, yb - 80 - 60 * k, 1 - k, "mm"))
    elif tipo == "semana":
        rgb = fondo_marca(tl)
        lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
        nsp, sw, gap, sh_ = 7, 124, 26, 470; ybot = H * 0.84; x0 = W / 2 - (nsp * sw + (nsp - 1) * gap) / 2
        d.rectangle([x0 - 60, ybot, x0 + nsp * sw + (nsp - 1) * gap + 60, ybot + 20], fill=(110, 72, 40, 255))
        cols = [PUR, (60, 120, 200), ORA, YEL, (200, 60, 80), (70, 160, 120), PUR]
        for k in range(nsp):
            a = ease(fade(tn, t0 + 0.06 * k, 0.25)); 
            if a <= 0: continue
            up = 36 * ease(fade(tn, T['sube'], 0.3)) if k == 3 else 0
            xa = x0 + k * (sw + gap); ya = ybot - sh_ + 30 * (1 - a) - up
            A_ = int(255 * a)
            if k == 3:
                d.rounded_rectangle([xa, ya, xa + sw, ybot - up], radius=8, fill=YEL + (A_,))
                t = Image.new("RGBA", (sh_ - 40, sw), (0, 0, 0, 0)); ImageDraw.Draw(t).text(((sh_ - 40) / 2, sw / 2), T['peli'], font=inter(56 if len(T['peli']) < 11 else 46, "Black"), fill=NAVYT + (A_,), anchor="mm")
                t = t.rotate(90, expand=True); lay.alpha_composite(t, (int(xa), int(ya + 20)))
            else:
                d.rounded_rectangle([xa, ya, xa + sw, ybot], radius=8, fill=(28, 28, 38, A_), outline=(70, 70, 86, A_), width=2)
                d.rectangle([xa + 14, ya + 40, xa + sw - 14, ya + 120], fill=cols[k] + (A_,))
                d.text((xa + sw / 2, ya + sh_ / 2 + 60), "?", font=inter(80, "Black"), fill=(200, 200, 215, A_), anchor="mm")
        rgb = sobre(rgb, np.asarray(lay, np.float32) / 255)
        items += [("CADA SEMANA", inter(84, "Black"), YEL, W / 2, H * 0.13, ease(fade(tn, t0 + 0.05, 0.25)), "ms"),
                  ("UNA PELÍCULA DISTINTA", inter(84, "Black"), WHITE, W / 2, H * 0.13 + 100, ease(fade(tn, T['distinta'], 0.25)), "ms")]
    else:   # final: pantalla para las tarjetas de YouTube
        rgb = logo_frame(tl, t1 - t0, cy=0.19, ancho=430)
        bw, bh, by = 640, 360, H * 0.6
        g = grains[i % len(grains)]
        for k, cx in enumerate((W / 2 - 370, W / 2 + 370)):
            a = ease(fade(tn, t0 + 0.3 + 0.15 * k, 0.3))
            x0, y0 = int(cx - bw / 2), int(by - bh / 2)
            reg = rgb[y0:y0 + bh, x0:x0 + bw]
            stat = (0.05 + 0.035 * np.clip(g[:bh, :bw], -2, 2))[..., None] * np.array([0.8, 0.85, 1.2], np.float32)
            rgb[y0:y0 + bh, x0:x0 + bw] = reg * (1 - 0.85 * a) + stat * a
        def dl(d):
            for k, cx in enumerate((W / 2 - 370, W / 2 + 370)):
                a = ease(fade(tn, t0 + 0.3 + 0.15 * k, 0.3)); x0, y0 = cx - bw / 2, by - bh / 2
                for e in range(0, bw, 28):
                    d.line([(x0 + e, y0), (x0 + min(e + 16, bw), y0)], fill=YEL + (int(230 * a),), width=4)
                    d.line([(x0 + e, y0 + bh), (x0 + min(e + 16, bw), y0 + bh)], fill=YEL + (int(230 * a),), width=4)
                for e in range(0, bh, 28):
                    d.line([(x0, y0 + e), (x0, y0 + min(e + 16, bh))], fill=YEL + (int(230 * a),), width=4)
                    d.line([(x0 + bw, y0 + e), (x0 + bw, y0 + min(e + 16, bh))], fill=YEL + (int(230 * a),), width=4)
        rgb = sobre(rgb, dibujar(dl))
        for k, (cx, lab) in enumerate(((W / 2 - 370, "MIRA ESTE"), (W / 2 + 370, "Y ESTE"))):
            items.append((lab, mono(40), YEL, cx, by - bh / 2 - 34, ease(fade(tn, t0 + 0.3 + 0.15 * k, 0.3)), "ms"))
        items.append(("joyitas del cine, cada semana", serif_i(54), CREAM, W / 2, H * 0.93, ease(fade(tn, t0 + 1.0, 0.5)), "ms"))
    items += osd(tn)
    return rgb, items
