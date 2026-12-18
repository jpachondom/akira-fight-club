"""Parte 4: datos que no sabías + cierre y suscríbete.
Uso: python3 parte4.py [--sheet|--audio]  -> render/04_datos_cierre.mp4
Arco:
  dato 1 el nocturno suena "por radio" y se corta con la bomba; retoma limpio justo donde se cortó ("El mismo nocturno")
  dato 2 nocturno vs Balada (libro / película)        datos 3-6 curiosidades: lecho liviano, cada uno con su color
  dato 4 piano al revés ("la filmaron al revés")       dato 5 arpegio luminoso (el récord)    dato 6 cajita de música (memoria)
  dato 7 silencio, grave; Yad Vashem: acorde cálido     cierre: final del nocturno (2.ª grabación) cae en "y la música"
  suscríbete: acordes cálidos + logo VHS
"""
import subprocess, math, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from logo import logo_frame, sfx_vhs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, SR = 1920, 1080, 30, 48000
rng = np.random.default_rng(44)

def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
VZ = A("audio", "voz_ed_p4.wav")
LV = dur(VZ)
T0 = 0.8
GAPS = [(1.66, 0.6), (16.48, 1.2), (19.84, 0.5), (36.0, 0.5), (53.86, 0.4), (64.83, 0.4), (71.19, 0.4),
        (81.01, 1.0), (85.19, 0.6), (116.3, 1.3), (129.82, 1.0)]
def V(t): return T0 + t + sum(g for c, g in GAPS if t >= c)
def G(c): return T0 + c + sum(g for cc, g in GAPS if cc < c)
FIN = V(LV) + 0.3          # pantalla final con logo
DUR = FIN + 5.0

# tipos: titulo, num (número + línea), film, arch, años, compara, lista, alreves, nombre, logo, negro
P = [
    (0.0, "titulo", None, {}),
    # 1 la misma canción, dos veces
    (G(1.66) + 0.25, "num", None, dict(n="1", linea="La misma canción, dos veces")),
    (V(4.45), "arch", ["radio_ulotka"], {}),
    (V(6.85), "arch", ["cytadela1939", "barykada1939"], dict(cap=("Varsovia, septiembre de 1939", V(7.2)))),
    (V(8.55), "obra", None, dict(l1="Nocturno en do sostenido menor", l2="Frédéric Chopin")),
    (V(11.65), "años", None, {}),
    (G(16.48), "negro", None, {}),
    (V(16.6), "arch", ["chopin"], {}),
    # 2 la película cambió la música
    (G(19.84) + 0.15, "num", None, dict(n="2", linea="La película cambió la música")),
    (V(22.4), "film", ["u_libro"], dict(look="color")),
    (V(24.1), "compara", None, {}),
    (V(31.4), "arch", ["polanski2002"], {}),
    # 3 Brody se quedó sin nada
    (G(36.0) + 0.15, "num", None, dict(n="3", linea="Adrien Brody se quedó sin nada")),
    (V(38.6), "lista", None, {}),
    (V(45.5), "film", ["u_brody_flaco"], dict(look="color", big=("−13 kg", V(48.1)))),
    (V(50.8), "film", ["brody_hoy"], dict(look="oscuro")),
    # 4 la filmaron al revés
    (G(53.86) + 0.15, "num", None, dict(n="4", linea="La filmaron al revés")),
    (V(55.9), "alreves", None, {}),
    # 5 un récord
    (G(64.83) + 0.15, "num", None, dict(n="5", linea="Un récord")),
    (V(66.6), "film", ["u_brody_oscar"], dict(look="color", big=("29 años", V(66.75)))),
    # 6 Polanski dirigió de memoria
    (G(71.19) + 0.15, "num", None, dict(n="6", linea="Polanski dirigió de memoria")),
    (V(74.2), "arch", ["krakow1942"], dict(cap=("Gueto de Cracovia, 1942", V(74.6)))),
    (V(78.55), "arch", ["u_polanski_nino"], dict(cap=("Roman Polanski, niño", V(78.8)))),
    # 7 el nombre del oficial
    (G(81.01), "negro", None, {}),
    (V(82.7), "num", None, dict(n="7", linea="El nombre del oficial")),
    (V(85.5), "arch", ["u_hosenfeld_nino"], {}),
    (V(91.5), "nombre", None, dict(l1="Wilm Hosenfeld", l2="1895 - 1952")),
    (V(95.7), "film", ["medallas"], dict(look="oscuro")),
    (V(99.2), "anio", None, dict(y="1998")),
    (V(103.2), "film", ["justos_muro"], dict(look="color", cap=("Justo entre las Naciones, 2008", V(105.8)))),
    (V(111.5), "film", ["grob_szpilman"], dict(look="oscuro", cap=("Władysław Szpilman (1911 - 2000)", V(111.9)))),
    # cierre
    (G(116.3), "negro", None, {}),
    (V(116.4), "film", ["u_yadvashem"], dict(look="oscuro")),
    (V(124.3), "caramelo", None, {}),
    (V(129.0) - 0.2, "teclas", None, {}),
    # suscríbete
    (G(129.82) + 0.4, "cta", None, {}),
    (FIN, "logo", None, {}),
]
STARTS = [p[0] for p in P] + [DUR]

# ---------------------------------------------------------------- estilo
FT = A("assets", "fonts")
_f = {}
def font(n, s):
    if (n, s) not in _f: _f[(n, s)] = ImageFont.truetype(os.path.join(FT, n), s)
    return _f[(n, s)]
serif_i = lambda s: font("CrimsonText-Italic.ttf", s)
GOLD, CREAM = (226, 190, 120), (240, 232, 218)
TINT = np.array([1.0, 0.9, 0.74], np.float32)

def warm(a, dark=0.0):
    g = a.mean(-1, keepdims=True)
    g = np.clip((g - 0.04) * 1.08, 0, 1) ** 1.08
    return g * TINT * (1 - dark)
def grade(a, dark=0.0, sat=0.82, tint=(1.06, 1.0, 0.86), gam=1.05):
    lum = a.mean(-1, keepdims=True); a = lum + (a - lum) * sat
    a = a * np.array(tint, np.float32) + (1 - lum) * np.array([-0.01, 0.012, 0.02], np.float32) * 0.6
    return np.clip((a - 0.03) * 1.05, 0, 1) ** gam * (1 - dark)
LOOKS = {
    "calido": lambda a: grade(a, 0.0, 0.92, (1.09, 1.0, 0.82)),
    "color": lambda a: grade(a, 0.05, 0.8),
    "lavado": lambda a: grade(a, 0.08, 0.42, (0.98, 1.0, 1.0), 1.12),
    "oscuro": lambda a: grade(a, 0.22, 0.55, (1.0, 0.98, 0.94), 1.15),
    "luz": lambda a: grade(a, 0.0, 0.75, (1.08, 1.0, 0.86), 0.95),
    "frio": lambda a: grade(a, 0.1, 0.3, (0.93, 0.98, 1.04), 1.08),
    "noche": lambda a: grade(a, 0.18, 0.55, (0.92, 0.97, 1.06), 1.18),
    "ambar": lambda a: grade(a, 0.08, 0.85, (1.1, 0.99, 0.8), 1.08),
}

yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.55 * (((xx - W / 2) / (W / 1.6)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2), 0, 1)[..., None].astype(np.float32)
vign_fuerte = (vign ** 1.6).astype(np.float32)
grains = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(8)]
ease = lambda p: 0.5 - 0.5 * math.cos(math.pi * min(max(p, 0), 1))
fade = lambda tn, t0, d=0.35: float(np.clip((tn - t0) / d, 0, 1))

def text_layer(items):
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
    for s, f, c, x, y, al, anc in items:
        if al <= 0: continue
        d.text((x + 2, y + 3), s, font=f, fill=(0, 0, 0, int(150 * al)), anchor=anc)
        d.text((x, y), s, font=f, fill=c + (int(255 * al),), anchor=anc)
    return np.asarray(lay, np.float32) / 255

# ---------------------------------------------------------------- imágenes
def existe(p): return os.path.exists(p) and os.path.getsize(p) > 1000
def ruta(k):
    for d in ("p4", "film", "p3", "p2", "archivo", "ctx"):
        for ext in (".jpg", ".jpeg", ".png"):
            p = A("assets", d, k + ext)
            if existe(p): return p
    return None
_img = {}
def img(k):
    if k not in _img:
        im = Image.open(ruta(k)).convert("RGB")
        if max(im.size) > 2800: im.thumbnail((2800, 2800), Image.LANCZOS)
        _img[k] = im
    return _img[k]
def resolver(src):
    for k in (src if isinstance(src, list) else [src]):
        if ruta(k): return k
    return None

ZOOM = 0.025   # zoom total por plano: mínimo, parejo, sin paneo
def llena(k, p, z=(1.0, 1.0), cy=0.5, cx=0.5, idx=0):
    im = img(k); iw, ih = im.size
    zb = min(z) if min(z) > 1.1 else 1.0          # encuadres recortados a propósito (ej. tmdb_19)
    q = p if z[1] >= z[0] else 1 - p             # acerca o aleja según el plano
    zf = max(W / iw, H / ih) * zb * (1 + ZOOM * q)
    cw, ch = W / zf, H / zf
    x0 = min(max(iw * cx - cw / 2, 0), iw - cw); y0 = min(max(ih * cy - ch / 2, 0), ih - ch)
    return np.asarray(im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch)), np.float32) / 255

_bg = {}
def fondo_mov(k, p, sgn=1):
    """Fondo desenfocado que se desliza lento y parejo (posición con decimales: sin saltos de píxel)."""
    if k not in _bg:
        im = img(k); iw, ih = im.size; zz = max(W * 1.35 / iw, H * 1.35 / ih)
        sm = im.resize((max(1, int(iw * zz / 4)), max(1, int(ih * zz / 4))), Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
        _bg[k] = sm
    b = _bg[k]; bw, bh = b.size; cw, ch = bw / 1.35, bh / 1.35
    ox = (bw - cw) * (0.5 + 0.45 * sgn * (p - 0.5)); oy = (bh - ch) * (0.5 + 0.3 * (p - 0.5))
    return np.asarray(b.resize((W, H), Image.BILINEAR, box=(ox, oy, ox + cw, oy + ch)), np.float32) / 255
_fg = {}
def retrato(k, p, cx=0.5):
    """Foto nítida quieta al centro; solo se mueve el fondo."""
    im = img(k); iw, ih = im.size
    out = fondo_mov(k, p) * 0.45
    if k not in _fg:
        hh = int(min(H * 0.92, ih * 3.4)); ww = int(iw * hh / ih)
        _fg[k] = np.asarray(im.resize((ww, hh), Image.LANCZOS), np.float32) / 255
    fg = _fg[k]; hh, ww = fg.shape[:2]
    x0 = int(W * cx - ww / 2); y0 = (H - hh) // 2
    ys, xs = slice(max(y0, 0), min(y0 + hh, H)), slice(max(x0, 0), min(x0 + ww, W))
    out[ys, xs] = fg[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return out
def foto_auto(k, p, o, idx):
    iw, ih = img(k).size
    if iw / ih < 1.25 or iw < 1000: return retrato(k, p, 0.5)
    return llena(k, p, o.get("z", (1.0, 1.0)), o.get("cy", 0.5), o.get("cx", 0.5), idx)

def caption(tn, o):
    if "cap" not in o: return [], None
    s, tt = o["cap"]; al = fade(tn, tt, 0.5)
    return [(s, serif_i(46), CREAM, 120, H - 92, al, "ls")], al

# ---------------------------------------------------------------- gráficos propios
serif = lambda s: font("CrimsonText-SemiBold.ttf", s)
serif_b = lambda s: font("CrimsonText-Bold.ttf", s)
RED = (196, 72, 56)
def fondo_card(tn, t0, tono=(0.045, 0.038, 0.03)):
    # negro cálido con una luz muy suave que respira (no se mueve la pantalla)
    g = np.exp(-(((xx - W * 0.5) / (W * 0.55)) ** 2 + ((yy - H * 0.48) / (H * 0.6)) ** 2))[..., None].astype(np.float32)
    return np.array(tono, np.float32) * (0.6 + 0.9 * g)
def dibujar(fn):
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay); fn(d)
    return np.asarray(lay, np.float32) / 255
def sobre(rgb, L): return rgb * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
def tachar(d, x0, x1, y, q, al):
    if q > 0: d.line([(x0, y), (x0 + (x1 - x0) * q, y)], fill=RED + (int(230 * al),), width=5)

LISTA = [("su auto", 40.2), ("su departamento en Nueva York", 41.0), ("el teléfono", 42.3)]
NUEVO = [("2 maletas", 44.1), ("1 teclado", 44.7)]
TECLAS_T = None

def frame(i):
    tn = i / FPS; j = plano(tn); t0, tipo, src, o = P[j]; t1 = STARTS[j + 1]
    p = (tn - t0) / (t1 - t0); tl = tn - t0; items = []; pop = 0.0; v = vign
    entra = int(tl * FPS) < 3
    if tipo in ("film", "arch"):
        k = resolver(src)
        if k:
            base = foto_auto(k, p, o, j)
            rgb = warm(base) if tipo == "arch" else LOOKS[o.get("look", "color")](base)
            if o.get("look") in ("oscuro", "noche"): v = vign_fuerte
            pop = [0.06, 0.035, 0.015][int(tl * FPS)] if entra else 0
        else:
            rgb = np.zeros((H, W, 3), np.float32) + 0.03
        its, al = caption(tn, o)
        if its:
            L = dibujar(lambda d: d.line([(120, H - 140), (120 + int(70 * ease(al)), H - 140)], fill=GOLD + (int(220 * al),), width=3))
            rgb = sobre(rgb, L); items += its
        if "big" in o:
            s_, tt = o["big"]; al = fade(tn, tt, 0.4)
            items.append((s_, serif_b(150), GOLD, 140, H - 130, al, "ls"))
    elif tipo == "titulo":
        rgb = fondo_card(tn, t0)
        items.append(("Datos que no sabías", serif(120), CREAM, W / 2, H / 2 + 30, fade(tn, 0.15, 0.5), "ms"))
    elif tipo == "num":
        rgb = fondo_card(tn, t0)
        items += [(o["n"], serif_b(260), GOLD, W / 2, H / 2 + 20, fade(tn, t0 + 0.05, 0.3), "ms"),
                  (o["linea"], serif_i(72), CREAM, W / 2, H / 2 + 125, fade(tn, t0 + 0.35, 0.4), "ms")]
    elif tipo == "obra":
        rgb = fondo_card(tn, t0)
        items += [(o["l1"], serif_i(84), CREAM, W / 2, H / 2, fade(tn, t0 + 0.2, 0.5), "ms"),
                  (o["l2"], serif(54), GOLD, W / 2, H / 2 + 90, fade(tn, V(11.0), 0.5), "ms")]
    elif tipo == "años":
        rgb = fondo_card(tn, t0)
        q = ease(fade(tn, V(12.3), 1.6))
        L = dibujar(lambda d: d.line([(W / 2 - 330, H / 2 - 30), (W / 2 - 330 + 660 * q, H / 2 - 30)], fill=GOLD + (200,), width=3))
        rgb = sobre(rgb, L)
        items += [("1939", serif_b(150), CREAM, W / 2 - 480, H / 2 + 20, fade(tn, t0 + 0.1, 0.4), "ms"),
                  ("1945", serif_b(150), GOLD, W / 2 + 480, H / 2 + 20, fade(tn, V(14.0), 0.4), "ms")]
    elif tipo == "compara":
        rgb = fondo_card(tn, t0)
        a1, a2 = fade(tn, t0 + 0.1, 0.5), fade(tn, V(26.75), 0.5)
        L = dibujar(lambda d: d.line([(W / 2, H / 2 - 150), (W / 2, H / 2 + 150)], fill=GOLD + (int(150 * a1),), width=2))
        rgb = sobre(rgb, L)
        items += [("El libro", serif_i(56), (200, 190, 175), W / 4 + 40, H / 2 - 70, a1, "ms"),
                  ("Nocturno en do# menor", serif(70), CREAM, W / 4 + 40, H / 2 + 30, fade(tn, V(25.4), 0.5), "ms"),
                  ("La película", serif_i(56), (200, 190, 175), 3 * W / 4 - 40, H / 2 - 70, a2, "ms"),
                  ("Balada n.º 1", serif(70), GOLD, 3 * W / 4 - 40, H / 2 + 30, fade(tn, V(28.0), 0.5), "ms")]
    elif tipo == "lista":
        rgb = fondo_card(tn, t0)
        f = serif(70); y0 = H / 2 - 170
        def dl(d):
            for k_, (s_, tt) in enumerate(LISTA):
                al = fade(tn, V(tt), 0.3); y = y0 + k_ * 105
                d.text((W / 2 - 520, y), s_, font=f, fill=CREAM + (int(255 * al),), anchor="ls")
                w_ = d.textlength(s_, font=f); tachar(d, W / 2 - 530, W / 2 - 510 + w_, y - 22, ease(fade(tn, V(tt) + 0.35, 0.35)), al)
            for k_, (s_, tt) in enumerate(NUEVO):
                al = fade(tn, V(tt), 0.3)
                d.text((W / 2 + 200, y0 + 52 + k_ * 115), s_, font=serif_b(80), fill=GOLD + (int(255 * al),), anchor="ls")
        rgb = sobre(rgb, dibujar(dl))
    elif tipo == "alreves":
        rgb = fondo_card(tn, t0)
        a0 = fade(tn, t0 + 0.1, 0.5); a1 = fade(tn, V(58.2), 0.4); a2 = fade(tn, V(60.6), 0.4)
        xa, xb, y = W / 2 - 420, W / 2 + 420, H / 2 + 40
        def dl(d):
            d.line([(xa, y), (xb, y)], fill=(200, 190, 175, int(160 * a0)), width=3)
            for x in (xa, xb): d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=CREAM + (int(230 * a0),))
            q = ease(fade(tn, V(60.6), 1.2))   # flecha del rodaje: de derecha a izquierda
            if q > 0:
                pts = [(xb - (xb - xa) * u, y - 120 - 70 * math.sin(math.pi * u)) for u in np.linspace(0, q, 40)]
                d.line(pts, fill=GOLD + (230,), width=4)
        rgb = sobre(rgb, dibujar(dl))
        items += [("el principio", serif_i(60), CREAM, xa, y + 85, a0, "ms"), ("el final", serif_i(60), CREAM, xb, y + 85, a0, "ms"),
                  ("antes de la guerra", serif(40), (180, 170, 155), xa, y + 140, a0, "ms"), ("el hambre", serif(40), (180, 170, 155), xb, y + 140, a0, "ms"),
                  ("1.º", serif_b(110), GOLD, xb, y - 40, a1, "ms"), ("2.º", serif_b(110), GOLD, xa, y - 40, a2, "ms")]
    elif tipo == "nombre":
        rgb = fondo_card(tn, t0)
        items += [(o["l1"], serif(120), CREAM, W / 2, H / 2 + 10, fade(tn, t0 + 0.1, 0.5), "ms"),
                  (o["l2"], serif_i(66), GOLD, W / 2, H / 2 + 110, fade(tn, V(94.0), 0.5), "ms")]
    elif tipo == "anio":
        rgb = fondo_card(tn, t0)
        items.append((o["y"], serif_b(200), GOLD, W / 2, H / 2 + 60, fade(tn, V(99.6), 0.4), "ms"))
    elif tipo == "caramelo":
        rgb = np.zeros((H, W, 3), np.float32) + 0.03
        piezas = [V(124.5) + 0.14 * k for k in range(6)]
        def dl(d):
            for k_, ta in enumerate(piezas):
                a = ease(fade(tn, ta, 0.3)) * (1 - 0.5 * ease(fade(tn, V(126.4), 1.5)))
                if a <= 0: continue
                cx = W / 2 + (k_ - 2.5) * 150; cy = H / 2 - 10
                d.rounded_rectangle([cx - 38, cy - 30, cx + 38, cy + 30], radius=12, fill=(196, 132, 58, int(235 * a)))
                d.rounded_rectangle([cx - 26, cy - 22, cx + 6, cy - 12], radius=5, fill=(238, 196, 128, int(140 * a)))
        rgb = sobre(rgb, dibujar(dl))
    elif tipo == "teclas":
        rgb = np.zeros((H, W, 3), np.float32) + 0.02
        al = ease(fade(tn, t0, 0.6)) * (1 - ease(fade(tn, t1 - 0.6, 0.6)))
        def dl(d):
            n_ = 22; kw = W / n_; y0 = H * 0.30
            for k_ in range(n_ + 1):
                d.rounded_rectangle([k_ * kw + 3, y0, (k_ + 1) * kw - 3, H * 0.95], radius=8, fill=(214, 204, 186, int(235 * al)))
            for k_ in range(n_):
                if k_ % 7 in (2, 6): continue
                x = (k_ + 1) * kw
                d.rounded_rectangle([x - kw * 0.3, y0 - 4, x + kw * 0.3, H * 0.66], radius=6, fill=(14, 12, 10, int(250 * al)))
        L = dibujar(dl); rgb = sobre(rgb, L)
        luz = np.exp(-(((xx - W * 0.5) / (W * 0.35)) ** 2 + ((yy - H * 0.55) / (H * 0.5)) ** 2))[..., None].astype(np.float32)
        rgb = rgb * (0.35 + 0.75 * luz) * np.array([1.05, 0.95, 0.8], np.float32)
    elif tipo == "cta":
        rgb = fondo_card(tn, t0, (0.05, 0.04, 0.035))
        a1 = fade(tn, V(132.3), 0.5) * (1 - fade(tn, V(141.7), 0.5))
        items.append(("¿Qué escena te marcó más?", serif_i(84), CREAM, W / 2, H / 2 + 10, a1, "ms"))
        a2 = fade(tn, V(142.4), 0.35)
        if a2 > 0:
            q = 0.94 + 0.06 * ease(fade(tn, V(142.4), 0.35))
            def dl(d):
                bw, bh = 520 * q, 120 * q
                d.rounded_rectangle([W / 2 - bw / 2, H / 2 - bh / 2, W / 2 + bw / 2, H / 2 + bh / 2], radius=18, fill=RED + (int(240 * a2),))
            rgb = sobre(rgb, dibujar(dl))
            items.append(("Suscríbete", serif_b(80), (250, 244, 236), W / 2, H / 2 + 26, a2, "ms"))
            items.append(("y dale like", serif_i(54), (210, 200, 185), W / 2, H / 2 + 140, fade(tn, V(144.1), 0.4), "ms"))
    elif tipo == "logo":
        rgb = logo_frame(tl, t1 - t0, cy=0.42, ancho=860)
        items.append(("joyitas del cine, cada semana", serif_i(60), CREAM, W / 2, H * 0.42 + 330, fade(tn, t0 + 1.2, 0.5), "ms"))
    else:
        rgb = np.zeros((H, W, 3), np.float32)
    arr = rgb * (v if tipo not in ("logo",) else 1.0) * (1 + pop)
    if items:
        L = text_layer(items); arr = sobre(arr, L)
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * (0.03 if tipo == "arch" else 0.024)
    arr *= min(1, tn / 0.6) * min(1, max(0, DUR - 0.8 - tn) / 1.5)
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

def plano(tn):
    for j in range(len(P)):
        if STARTS[j] <= tn < STARTS[j + 1]: return j
    return len(P) - 1

n = int(DUR * SR)
from scipy.signal import lfilter
def lowpass(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def add(buf, t0, sig):
    i = int(t0 * SR); e = min(n, i + len(sig)); buf[i:e] += sig[: e - i]
def nota(freq, d=3.0, vel=0.5, brillo=1.0):
    m = int(d * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for k in range(1, 9):
        fk = freq * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        out += np.sin(2 * np.pi * fk * tt) * (1 / k ** (1.4 / brillo)) * np.exp(-tt * (0.7 + 0.8 * k))
    return out * np.minimum(1, tt / 0.006) * vel
mi = lambda nn: 440 * 2 ** ((nn - 69) / 12)
def leer(p, ss=0.0, d=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(ss)] + (["-t", str(d)] if d else []) + ["-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)
MUS = lambda f: A("assets", "musica", f)
def tramo(f, ss, d, fi=0.4, fo=1.0):
    x = leer(MUS(f), ss, d); m = len(x)
    env = np.ones(m); a = int(fi * SR); b = int(fo * SR)
    if a: env[:a] = np.linspace(0, 1, a)
    if b: env[-b:] *= np.linspace(1, 0, b)
    return x * env
def reverb(x, rt=1.4, mix=0.3):
    m = int(rt * SR); ir = rng.standard_normal(m) * np.exp(-np.arange(m) / (rt / 6.9 * SR))
    ir = lowpass(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
    from scipy.signal import fftconvolve
    w = fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + w * mix * 0.9
def drone(d, notas, vel=0.1, lfo=0.13):
    m = int(d * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for nn in notas:
        f = mi(nn)
        for k, amp in ((1, 1.0), (2, 0.35), (3, 0.12)):
            out += np.sin(2 * np.pi * f * k * tt + 0.3 * np.sin(2 * np.pi * lfo * tt)) * amp
    env = np.minimum(1, tt / 2.0) * np.minimum(1, (d - tt) / 2.0)
    return out * env * (1 + 0.25 * np.sin(2 * np.pi * lfo * tt)) * vel / len(notas)
def ruido_viento(d, vel):
    m = int(d * SR); tt = np.arange(m) / SR
    x = lowpass(lowpass(rng.standard_normal(m), 500), 900)
    env = (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt + 1) * np.sin(2 * np.pi * 0.07 * tt))
    env *= np.minimum(1, tt / 2.5) * np.minimum(1, (d - tt) / 2.5)
    return x / (np.abs(x).max() + 1e-9) * env * vel
def clic():
    m = int(0.05 * SR); out = np.zeros(m)
    for t0, amp in ((0.0, 1.0), (0.022, 0.6)):
        i = int(t0 * SR); L = int(0.004 * SR)
        out[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (0.0012 * SR)) * amp
    out = np.diff(out, prepend=0); out = np.convolve(out, np.ones(3) / 3, "same")
    return out / np.abs(out).max() * 10 ** (-34 / 20)
def pulso(vel):
    m = int(0.6 * SR); tt = np.arange(m) / SR
    return (np.sin(2 * np.pi * 46 * tt) + 0.4 * np.sin(2 * np.pi * 92 * tt)) * np.exp(-tt / 0.16) * np.minimum(1, tt / 0.01) * vel
def bandpass_radio(x):
    y = lowpass(x, 2800); y = y - lowpass(y, 350)
    return np.tanh(y * 2.5) / 2.5
def crepitar(d, vel):
    m = int(d * SR); out = lowpass(rng.standard_normal(m), 3000) * 0.25
    for _ in range(int(d * 14)):
        i = rng.integers(0, m - 200); out[i:i + 60] += rng.standard_normal(60) * 3
    return out * vel
def tic(vel=1.0):
    m = int(0.03 * SR); tt = np.arange(m) / SR
    return np.sin(2 * np.pi * 2100 * tt) * np.exp(-tt / 0.004) * 10 ** (-42 / 20) * vel

def audio():
    vz = leer(VZ); voice = np.zeros(n)
    cortes = [0.0] + [c for c, g in GAPS] + [LV + 1]
    for a_, b_ in zip(cortes[:-1], cortes[1:]): add(voice, V(a_), vz[int(a_ * SR):int(b_ * SR)])
    mus = np.zeros(n)
    # título
    for nn, v_ in ((37, 0.14), (49, 0.08)): add(mus, 0.1, nota(mi(nn), 3.5, v_, 0.9))
    # dato 1: el nocturno "por radio" desde que se nombra la radio; se corta con la bomba
    t_r, t_b = V(4.6) - 1.0, V(7.25)
    ss0 = 21.9; dr = t_b - t_r
    x = tramo("nocturno_1.mp3", ss0, dr + 0.05, 0.8, 0.04)
    add(mus, t_r, bandpass_radio(x) * 1.4 + crepitar(len(x) / SR, 0.02))
    add(mus, t_b, lowpass(lowpass(rng.standard_normal(int(1.6 * SR)), 90), 120) * np.exp(-np.arange(int(1.6 * SR)) / (0.5 * SR)) * 0.5)
    add(mus, V(8.6), drone(V(16.4) - V(8.6), [25, 32], 0.18, 0.08))
    # "El mismo nocturno": retoma limpio justo donde se cortó
    add(mus, V(16.6) - 0.05, tramo("nocturno_1.mp3", ss0 + dr, G(19.84) - V(16.6) + 1.4, 0.15, 1.2) * 1.05)
    # dato 2: el nocturno del libro / la Balada de la película / la escena que "explota"
    add(mus, V(22.4), tramo("nocturno_2.mp3", 22.0, V(26.9) - V(22.4), 0.6, 0.8) * 0.8)
    add(mus, V(26.6), tramo("balada1.mp3", 140.0, V(33.9) - V(26.6), 0.5, 0.6) * 0.75)
    add(mus, V(33.7), tramo("balada1.mp3", 589.0, G(36.0) - V(33.7) + 0.6, 0.15, 1.6) * 0.75)
    # dato 3: notas graves sueltas; tic al tachar
    for d0, nn in ((0.0, 45), (2.4, 52), (4.8, 48), (7.2, 43), (9.6, 45), (12.0, 40)):
        add(mus, V(38.6) + d0, nota(mi(nn), 3.0, 0.12, 0.9))
    for s_, tt in LISTA: add(mus, V(tt) + 0.35, tic(1.2))
    add(mus, V(48.1), nota(mi(33), 4.0, 0.2, 0.8))
    # dato 4: el nocturno al revés
    x = tramo("nocturno_2.mp3", 40.0, V(64.5) - V(55.6) + 0.5, 0.6, 0.6)[::-1]
    add(mus, V(55.6), reverb(x, 1.5, 0.35) * 0.7)
    # dato 5: arpegio luminoso en mi mayor (el récord)
    E = [[52, 59, 64, 68], [49, 56, 61, 64], [45, 52, 57, 61], [47, 54, 59, 63]]
    k = 0
    while V(66.3) + k * 0.3 < G(71.19):
        ch = E[(k // 8) % 4]; add(mus, V(66.3) + k * 0.3, nota(mi(ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 2.0, 0.12, 1.2)); k += 1
    add(mus, V(66.75), nota(mi(76), 3.0, 0.07, 1.4))
    # dato 6: cajita de música, recuerdo de infancia
    caja = [88, 85, 81, 83, 80, 76, 78, 81]
    for k_, nn in enumerate(caja * 2):
        t = V(72.0) + k_ * 0.55
        if t > G(81.01) - 0.5: break
        add(mus, t, reverb(nota(mi(nn), 1.8, 0.05, 1.6), 1.2, 0.5))
    # dato 7: silencio y luego grave; Hosenfeld con un pasaje quieto del nocturno
    add(mus, V(82.7), drone(V(85.6) - V(82.7) + 1.0, [26, 33], 0.3, 0.1))
    add(mus, V(85.5), tramo("nocturno_2.mp3", 126.0, V(103.2) - V(85.5) + 0.8, 1.0, 1.2) * 0.85)
    for d0, ch in ((0.0, [50, 57, 62, 66]), (2.6, [55, 59, 62, 67]), (5.2, [50, 57, 62, 66, 74])):   # Justo entre las Naciones
        for nn in ch: add(mus, V(103.2) + d0, nota(mi(nn), 4.0, 0.07, 1.1))
    add(mus, V(111.5), nota(mi(26), 5.0, 0.2, 0.8))
    # cierre: el final del nocturno; su último acorde fuerte cae en "y la música"
    t_c = V(116.4) - 0.3; ss = 212.2 - (V(129.4) - t_c)
    add(mus, t_c, tramo("nocturno_2.mp3", ss, 224.0 - ss, 1.2, 0.5) * 1.05)
    # suscríbete: acordes cálidos
    for d0, ch in ((V(137.2), [50, 57, 62, 66]), (V(141.0), [47, 54, 59, 62]), (V(144.6), [55, 59, 62, 67]), (V(147.2), [50, 57, 62, 66, 74])):
        for nn in ch: add(mus, d0, nota(mi(nn), 4.2, 0.07, 1.1))
    for nn in (38, 50, 57, 62, 66, 69): add(mus, FIN + 0.1, nota(mi(nn), 5.0, 0.08, 1.1))
    amb = lowpass(np.random.default_rng(3).standard_normal(n), 2500) * 10 ** (-60 / 20)
    sfx = np.zeros(n); cl = clic()
    for t0, tipo, src, o in P:
        if tipo in ("film", "arch") and resolver(src): add(sfx, t0, cl)
    add(sfx, FIN, sfx_vhs(SR))
    venv = lowpass(np.abs(voice), 5); duck = 1 - 0.45 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
    mix = voice + mus * duck * 0.30 + amb * 0.5 + sfx
    fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.2 * SR); mix[:fi] *= np.linspace(0, 1, fi)
    mix /= np.abs(mix).max() * 1.05
    tmp = A("render", "p4_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
    wav = A("render", "p4_mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-13.3 - I:.2f}dB,alimiter=limit=0.8:attack=5:release=60:level=false", wav])
    return wav

if __name__ == "__main__":
    os.makedirs(A("render"), exist_ok=True)
    print("faltan:", [(round(t, 1), s) for t, tipo, s, o in P if tipo in ("film", "arch") and not resolver(s)])
    usados = [resolver(s) for t, tipo, s, o in P if tipo in ("film", "arch") and resolver(s)]
    print("repetidos:", sorted({k for k in usados if usados.count(k) > 1}))
    if "--sheet" in sys.argv:
        ims = [Image.fromarray(frame(int((P[j][0] + min(2.5, (STARTS[j + 1] - P[j][0]) * 0.8)) * FPS))).resize((384, 216)) for j in range(len(P))]
        cols = 6; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGB", (384 * cols, 216 * rows))
        for k, im in enumerate(ims):
            sh.paste(im, ((k % cols) * 384, (k // cols) * 216)); ImageDraw.Draw(sh).text(((k % cols) * 384 + 6, (k // cols) * 216 + 4), f"{P[k][0]:.1f}", fill=(255, 255, 0))
        sh.save(A("render", "p4_sheet.jpg")); print("sheet ok"); sys.exit()
    if "--audio" in sys.argv:
        print(audio()); sys.exit()
    wav = audio()
    out = A("render", "04_datos_cierre.mp4")
    pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        pr.stdin.write(frame(i).tobytes())
        if i % 300 == 0: print(f"{i / FPS:.0f}s", flush=True)
    pr.stdin.close(); pr.wait(); print("OK", out, round(DUR, 1), "s")
