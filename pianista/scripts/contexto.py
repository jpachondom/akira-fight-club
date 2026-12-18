"""Parte 1 completa: intro + contexto histórico (El pianista).
Uso: python3 contexto.py [--draft]  -> render/01_contexto.mp4
Estilo: monocromo cálido, pantalla quieta (solo Ken Burns lento), cortes secos cada 2-4 s,
poco texto (solo fechas y cifras clave), clic de cámara muy suave + destello de 2-3 cuadros al entrar cada foto.
"""
import subprocess, math, os, sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from logo import logo_frame, sfx_vhs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
DRAFT = "--draft" in sys.argv
W, H, FPS, SR = 1920, 1080, 30, 48000
VOZ = A("audio", "voz_ed_contexto.wav")
V_LEN = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", VOZ],
                             capture_output=True, text=True).stdout)
DUR = V_LEN + 1.6
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- activos
def existe(p): return os.path.exists(p) and os.path.getsize(p) > 1000
def ruta_foto(k):
    for d in ("ctx", "archivo"):
        for ext in (".jpg", ".png"):
            p = A("assets", d, k + ext)
            if existe(p): return p
    return None

# ---------------------------------------------------------------- guion de planos
# (inicio_s, tipo, fuente(s), opciones). Tiempos = palabras de Whisper sobre voz_ed_contexto.wav
# tipo: clip (stock mixkit), film (archivo .webm), foto (o lista de alternativas), mapa, libro, titulo
P = [
    (0.00, "clip", "mixkit_50330.mp4", dict(ss=0.5)),                       # Esta es la historia real...
    (5.00, "film", "film_color", dict(ss=20, alt=("clip", "mixkit_43768.mp4"), cap=("1", "El contexto"))),  # 1. Entender el mundo
    (7.80, "clip", "mixkit_2860.mp4", dict(ss=3.0, cap=("2", "La película"))),        # 2. Hablar de la película
    (12.20, "clip", "mixkit_10395.mp4", dict(ss=1.0, cap=("3", "Los datos"))),        # 3. unos datos
    (15.55, "logo", None, {}),                                              # Bienvenidos a Videoclub 64
    (18.15, "titulo", None, dict(bg=("mixkit_50330.mp4", 9.0))),            # El pianista
    (19.10, "mapa", None, dict(t_fecha=21.2, t_inv=23.45)),                 # ubicarse / 1 sept 1939 / invade
    (26.65, "foto", ["fuego1939"], dict(z=(1.10, 1.04))),                   # Varsovia cae
    (29.45, "foto", ["prewar1", "leszno"], dict(z=(1.03, 1.09))),                         # no era cualquier ciudad
    (31.25, "foto", ["prewar2", "anciano"], dict()),             # comunidad judía más grande
    (33.35, "foto", ["prewar3", "sopa"], dict(dark=0.45, num=("350.000", 35.25, "personas"))),
    (37.25, "foto", ["soldados", "anciano"], dict()),                       # no pasa de un día para otro
    (40.45, "film", "film_prop", dict(ss=40, alt=("clip", "mixkit_43776.mp4"))),      # la película las muestra
    (42.55, "foto", ["brazaletes"], dict()),                                # brazalete
    (45.65, "foto", ["pan"], dict(z=(1.08, 1.03))),                         # trabajos, dinero
    (47.95, "foto", ["tranvia"], dict()),                                   # derecho a entrar
    (50.05, "foto", ["aviso1940"], dict(cy=0.3, num=("1940", 50.55, None))),  # 1940
    (52.05, "foto", ["muro1940"], dict()),                                  # levantan un muro
    (53.95, "foto", ["traslado"], dict(z=(1.08, 1.03))),                    # los encierran
    (56.85, "foto", ["calle1942", "leszno"], dict(dark=0.3, num=("+400.000", 58.05, None))),
    (59.65, "foto", ["ninos"], dict()),                                     # hambre y enfermedades
    (62.15, "clip", "mixkit_3977.mp4", dict(ss=1.0, label=("Verano de 1942", 62.8))),  # empiezan los trenes
    (65.05, "foto", ["umsch1"], dict(label=("Umschlagplatz", 66.5))),
    (67.65, "foto", ["treb2018"], dict(z=(1.02, 1.08), label=("Treblinka", 68.4))),  # memorial (sin fotos de cadáveres)
    (70.65, "foto", ["grossaktion", "umsch2"], dict(dark=0.35, num=("300.000", 72.75, "deportados"))),
    (74.25, "foto", ["szp1934"], dict(name=("Władysław Szpilman", 75.6))),
    (78.65, "foto", ["szp1940"], dict()),                                   # estrella de la radio
    (80.35, "clip", "mixkit_41678.mp4", dict(ss=0.5)),                      # componía canciones
    (83.25, "foto", ["cafe", "leszno"], dict()),                            # de un día para otro
    (85.15, "foto", ["ninos_pan", "muro1941"], dict()),                      # un número más
    (87.05, "foto", ["gesiowka1945"], dict(num=("1946", 87.9, None))),      # terminada la guerra
    (89.35, "clip", "mixkit_10396.mp4", dict(ss=0.5)),                      # escribe sus memorias
    (90.95, "libro", None, dict()),                                         # Muerte de una ciudad
    (93.45, "foto", ["columna1945"], dict(z=(1.03, 1.09))),                 # lo sacaron de circulación
    (96.35, "foto", ["szp1966"], dict()),                                   # desapareció medio siglo
    (98.85, "clip", "mixkit_10395.mp4", dict(ss=6.0)),                      # reeditó finales de los 90
    (101.35, "clip", "mixkit_2860.mp4", dict(ss=8.0)),                      # llevarlo al cine
    (103.40, "foto", ["krak_reg", "krakau"], dict()),                       # lo vivió de niño
    (107.25, "foto", ["polanski"], dict(name=("Roman Polanski", 107.4), alt_titulo="Roman Polanski", alt_no_name=True)),
    (109.35, "foto", ["krakau", "krak_reg"], dict(label=("Cracovia", 109.6))),
    (110.75, "foto", ["auschwitz"], dict(alt_titulo="Auschwitz", alt_no_name=True)),
    (112.15, "foto", ["schindler_poster"], dict()),                                    # La lista de Schindler
    (116.50, "final", None, dict()),                                        # Pero con El pianista aceptó
]
D_CORTE, T_CORTE = -0.83, 49.5          # se sacó un "voy de nuevo" antes de "En 1940"
S = lambda t: t + D_CORTE if t > T_CORTE else t
def _shift(o):
    o = dict(o)
    for k in ("num", "label", "name"):
        if k in o: o[k] = (o[k][0], S(o[k][1])) + tuple(o[k][2:])
    for k in ("t_fecha", "t_inv"):
        if k in o: o[k] = S(o[k])
    return o
P = [(S(t) if t != 50.05 else 49.55, tipo, src, _shift(o)) for t, tipo, src, o in P]
STARTS = [p[0] for p in P] + [DUR]

# ---------------------------------------------------------------- tipografía / color
FT = A("assets", "fonts")
_f = {}
def font(name, s):
    k = (name, s)
    if k not in _f: _f[k] = ImageFont.truetype(os.path.join(FT, name), s)
    return _f[k]
serif = lambda s: font("CrimsonText-SemiBold.ttf", s)
serif_b = lambda s: font("CrimsonText-Bold.ttf", s)
serif_i = lambda s: font("CrimsonText-Italic.ttf", s)
GOLD, CREAM = (226, 190, 120), (240, 232, 218)
TINT = np.array([1.0, 0.9, 0.74], np.float32)

def warm(a, dark=0.0):
    g = a.mean(-1, keepdims=True) if a.ndim == 3 else a[..., None]
    g = np.clip((g - 0.04) * 1.08, 0, 1) ** 1.08
    return g * TINT * (1 - dark)

yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.55 * (((xx - W / 2) / (W / 1.6)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2), 0, 1)[..., None].astype(np.float32)
grains = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(8)]

def text_layer(items):
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
    for s, f, c, x, y, al, anc in items:
        if al <= 0: continue
        d.text((x + 2, y + 3), s, font=f, fill=(0, 0, 0, int(150 * al)), anchor=anc)
        d.text((x, y), s, font=f, fill=c + (int(255 * al),), anchor=anc)
    return np.asarray(lay, np.float32) / 255
fade = lambda tn, t0, d=0.35: float(np.clip((tn - t0) / d, 0, 1))
ease = lambda p: 0.5 - 0.5 * math.cos(math.pi * min(max(p, 0), 1))

# ---------------------------------------------------------------- fuentes de imagen
_img = {}
def foto(k):
    if k not in _img:
        im = Image.open(ruta_foto(k)).convert("L")
        if max(im.size) > 2800: im.thumbnail((2800, 2800), Image.LANCZOS)
        _img[k] = im
    return _img[k]

ZOOM = 0.025   # zoom total por plano: mínimo, parejo, sin paneo
_bg, _fg = {}, {}
def foto_frame(k, p, z=(1.0, 1.0), cy=0.5, idx=0):
    im = foto(k); iw, ih = im.size
    p = min(max(p, 0.0), 1.0)
    if iw / ih < 1.25 or iw < 1000:   # vertical o chica: foto nítida QUIETA, solo el fondo desenfocado se mueve
        if k not in _bg:
            zz = max(W * 1.35 / iw, H * 1.35 / ih)
            _bg[k] = im.resize((max(1, int(iw * zz / 4)), max(1, int(ih * zz / 4))), Image.BICUBIC).filter(ImageFilter.GaussianBlur(9))
        b = _bg[k]; bw, bh = b.size; cw, ch = bw / 1.35, bh / 1.35
        sgn = 1 if idx % 2 == 0 else -1
        ox = (bw - cw) * (0.5 + 0.45 * sgn * (p - 0.5)); oy = (bh - ch) * (0.5 - 0.3 * (p - 0.5))
        out = np.asarray(b.resize((W, H), Image.BILINEAR, box=(ox, oy, ox + cw, oy + ch)), np.float32) / 255 * 0.42
        if k not in _fg:
            hh = int(min(H * 0.92, ih * 3.4)); ww = int(iw * hh / ih)
            if ww > W * 0.9: ww = int(W * 0.9); hh = int(ih * ww / iw)
            _fg[k] = np.asarray(im.resize((ww, hh), Image.LANCZOS), np.float32) / 255
        fg = _fg[k]; hh, ww = fg.shape
        x0 = (W - ww) // 2; y0 = (H - hh) // 2
        out[y0:y0 + hh, x0:x0 + ww] = fg
        return out
    q = p if z[1] >= z[0] else 1 - p
    zf = max(W / iw, H / ih) * (1 + ZOOM * q)
    cw, ch = W / zf, H / zf
    x0 = (iw - cw) / 2; y0 = min(max(ih * cy - ch / 2, 0), ih - ch)
    return np.asarray(im.resize((W, H), Image.BILINEAR if DRAFT else Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch)), np.float32) / 255

_vid = {}
def video_frames(path, ss, dur):
    key = (path, ss)
    if key not in _vid:
        L = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                 capture_output=True, text=True).stdout or 0)
        if L: ss = max(0.0, min(ss, L - dur - 0.1))
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(dur + 0.5), "-i", path,
                              "-vf", f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},format=gray",
                              "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
        fr = np.frombuffer(raw, np.uint8)
        _vid[key] = fr.reshape(-1, H, W) if len(fr) else None
    return _vid[key]
def video_frame(path, ss, tl, dur, zoom=(1.0, 1.04)):
    fr = video_frames(path, ss, dur)
    a = fr[min(len(fr) - 1, int(tl * FPS))].astype(np.float32) / 255
    return a

# ---------------------------------------------------------------- mapa (Natural Earth, dominio público)
GEO = json.load(open(A("assets", "mapa", "ne_50m_countries.geojson")))
LON0, LON1, LAT0, LAT1 = 2.0, 36.0, 44.0, 59.5
def proj(lon, lat, zoom, cx, cy):
    k = math.cos(math.radians(52))
    x = (lon - cx) * k * zoom + W / 2; y = -(lat - cy) * zoom + H / 2
    return x, y
def polys(feat):
    g = feat["geometry"]
    return g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
FEATS = [(f["properties"].get("ADM0_A3"), polys(f)) for f in GEO["features"]]
def mapa_frame(tn, t0, t_fecha, t_inv, t1):
    p = (tn - t0) / (t1 - t0)
    zoom = 52 + 40 * ease(min(1, (tn - t0) / 4.0))
    cx, cy = 18.5 + 2.5 * ease(min(1, (tn - t0) / 4.0)), 51.6
    img = Image.new("L", (W, H), 22); d = ImageDraw.Draw(img)
    for code, pl in FEATS:
        fill = 58 if code == "POL" else 36 if code in ("DEU", "AUT", "CZE", "SVK", "RUS") else 30
        line = 150 if code == "POL" else 82
        for poly in pl:
            pts = [proj(lon, lat, zoom, cx, cy) for lon, lat in poly[0]]
            if all(x < -200 or x > W + 200 for x, _ in pts): continue
            d.polygon(pts, fill=fill, outline=line)
    a = np.asarray(img, np.float32) / 255
    a = warm(np.repeat(a[..., None], 3, -1))
    lay = Image.new("RGBA", (W, H)); dl = ImageDraw.Draw(lay)
    wx, wy = proj(21.01, 52.23, zoom, cx, cy)
    al_lbl = fade(tn, t0 + 1.0, 0.8)
    for txt, lon, lat in (("ALEMANIA", 11.0, 51.3), ("POLONIA", 19.6, 52.9)):
        x, y = proj(lon, lat, zoom, cx, cy)
        dl.text((x, y), txt, font=serif(46), fill=CREAM + (int(170 * al_lbl),), anchor="mm")
    # flechas de invasión (1 sept 1939): desde el oeste, desde Prusia Oriental y desde Eslovaquia
    q = ease(fade(tn, t_inv, 1.6))
    if q > 0:
        RED = (190, 70, 50)
        for (lo0, la0), (lo1, la1) in (((14.2, 52.6), (20.3, 52.25)), ((20.6, 54.3), (20.95, 52.55)),
                                       ((19.3, 49.2), (20.6, 51.9)), ((16.0, 50.8), (19.9, 51.75))):
            x0, y0 = proj(lo0, la0, zoom, cx, cy); x1, y1 = proj(lo1, la1, zoom, cx, cy)
            xe, ye = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
            dl.line([(x0, y0), (xe, ye)], fill=RED + (220,), width=9)
            ang = math.atan2(ye - y0, xe - x0)
            for s in (2.6, -2.6):
                dl.line([(xe, ye), (xe + 30 * math.cos(ang + s), ye + 30 * math.sin(ang + s))], fill=RED + (220,), width=9)
    # Varsovia: punto que late
    pr = 10 + 4 * math.sin(tn * 4)
    al_w = fade(tn, t0 + 1.4, 0.6)
    dl.ellipse([wx - pr, wy - pr, wx + pr, wy + pr], fill=GOLD + (int(255 * al_w),))
    dl.text((wx + 26, wy - 8), "Varsovia", font=serif_i(52), fill=GOLD + (int(255 * al_w),), anchor="ls")
    dl.text((W / 2, H - 110), "1 de septiembre de 1939", font=serif(78), fill=CREAM + (int(255 * fade(tn, t_fecha, 0.4)),), anchor="ms")
    L = np.asarray(lay, np.float32) / 255
    return a * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]

# ---------------------------------------------------------------- tarjetas tipográficas
paper = np.asarray(Image.fromarray((rng.normal(0.5, 0.08, (H // 4, W // 4)).clip(0, 1) * 255).astype(np.uint8))
                   .resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
def libro_frame(tn, t0, t1):
    p = (tn - t0) / (t1 - t0)
    base = (0.10 + 0.05 * paper)[..., None] * np.ones(3, np.float32)
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
    s = 1.0 + 0.03 * p
    cw, ch = int(560 * s), int(800 * s); x0, y0 = W // 2 - cw // 2, H // 2 - ch // 2
    d.rectangle([x0 + 14, y0 + 18, x0 + cw + 14, y0 + ch + 18], fill=(0, 0, 0, 120))
    d.rectangle([x0, y0, x0 + cw, y0 + ch], fill=(214, 200, 172, 255))
    d.rectangle([x0 + 30, y0 + 30, x0 + cw - 30, y0 + ch - 30], outline=(90, 70, 50, 255), width=3)
    d.text((W / 2, y0 + 150 * s), "WŁADYSŁAW SZPILMAN", font=serif(int(36 * s)), fill=(70, 50, 35, 255), anchor="mm")
    d.text((W / 2, y0 + 340 * s), "Śmierć", font=serif_b(int(110 * s)), fill=(40, 28, 20, 255), anchor="mm")
    d.text((W / 2, y0 + 460 * s), "miasta", font=serif_b(int(110 * s)), fill=(40, 28, 20, 255), anchor="mm")
    d.text((W / 2, y0 + ch - 110 * s), "1946", font=serif(int(44 * s)), fill=(70, 50, 35, 255), anchor="mm")
    d.text((W / 2, H - 70), "«Muerte de una ciudad»", font=serif_i(54), fill=CREAM + (int(255 * fade(tn, t0 + 1.0, 0.4)),), anchor="ms")
    L = np.asarray(lay, np.float32) / 255
    rgb = base * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
    return warm(rgb)

# ---------------------------------------------------------------- SFX: clic de cámara MUY suave
def clic():
    m = int(0.06 * SR); out = np.zeros(m); tt = np.arange(m) / SR
    for t0, amp in ((0.0, 1.0), (0.022, 0.6)):
        i = int(t0 * SR); L = int(0.004 * SR)
        burst = rng.standard_normal(L) * np.exp(-np.arange(L) / (0.0012 * SR))
        out[i:i + L] += burst * amp
    # paso-banda simple: quitar graves (diferencia) y suavizar agudos
    out = np.diff(out, prepend=0); out = np.convolve(out, np.ones(3) / 3, "same")
    return out / np.abs(out).max() * 10 ** (-34 / 20)

# ---------------------------------------------------------------- frame
CLIC_T = []
def plano(i):
    for j in range(len(P)):
        if STARTS[j] <= i / FPS < STARTS[j + 1]: return j
    return len(P) - 1

def resolver(fuentes):
    for k in (fuentes if isinstance(fuentes, list) else [fuentes]):
        if ruta_foto(k): return k
    return None

def frame(i):
    tn = i / FPS; j = plano(i); t0, tipo, src, o = P[j]; t1 = STARTS[j + 1]
    p = (tn - t0) / (t1 - t0); tl = tn - t0; items = []; dark = o.get("dark", 0.0); pop = 0.0
    if tipo == "film":
        path = A("assets", "ctx", src + ".webm")
        if existe(path) and video_frames(path, o["ss"], t1 - t0) is not None:
            a = video_frame(path, o["ss"], tl, t1 - t0)
        else:
            tipo, src = o["alt"]
    if tipo == "clip":
        a = video_frame(A("assets", "stock", src), o.get("ss", 0), tl, t1 - t0)
        if j <= 3: dark = 0.25
    elif tipo == "foto":
        k = resolver(src)
        if k is None:
            a = np.zeros((H, W), np.float32) + 0.04
            if o.get("alt_titulo"): items.append((o["alt_titulo"], serif(120), CREAM, W / 2, H / 2 + 30, fade(tn, t0 + 0.1), "ms"))
        else:
            a = foto_frame(k, p, o.get("z", (1.03, 1.08)), o.get("cy", 0.5), j)
            pop = [0.07, 0.04, 0.02][int(tl * FPS)] if int(tl * FPS) < 3 else 0.0
    elif tipo == "mapa":
        rgb = mapa_frame(tn, t0, o["t_fecha"], o["t_inv"], t1)
    elif tipo == "libro":
        rgb = libro_frame(tn, t0, t1)
    elif tipo == "titulo":
        a = video_frame(A("assets", "stock", o["bg"][0]), o["bg"][1], tl, t1 - t0); dark = 0.6
        items += [("El pianista", serif(170), CREAM, W / 2, H / 2 + 60, fade(tn, 18.25, 0.4), "ms")]
    elif tipo == "logo":
        rgb = logo_frame(tl, t1 - t0)
    elif tipo == "schindler":
        a = video_frame(A("assets", "stock", "mixkit_2860.mp4"), 0.0, tl, t1 - t0); dark = 0.62
        items += [("La lista de Schindler", serif_i(112), CREAM, W / 2, H / 2 + 10, fade(tn, t0 + 1.2, 0.5), "ms"),
                  ("1993", serif(60), GOLD, W / 2, H / 2 + 100, fade(tn, t0 + 1.6, 0.5), "ms"),
                  ("rechazada", serif(54), (200, 120, 100), W / 2, H / 2 + 180, fade(tn, S(114.75), 0.4), "ms")]
    elif tipo == "final":
        a = video_frame(A("assets", "stock", "mixkit_50330.mp4"), 6.0, tl, t1 - t0); dark = 0.55
        items += [("El pianista", serif(170), CREAM, W / 2, H / 2 + 50, fade(tn, t0 + 0.5, 0.6), "ms")]
    if tipo not in ("mapa", "libro", "logo"):
        rgb = warm(a, dark)
    # textos de apoyo (mínimos)
    if "cap" in o:
        n_, s_ = o["cap"]; al = fade(tn, t0 + 0.15, 0.3)
        items += [(n_, serif(150), GOLD, 150, H - 130, al, "ls"), (s_, serif_i(70), CREAM, 255, H - 140, al, "ls")]
    if "num" in o:
        s_, tt_, sub = o["num"]; al = fade(tn, tt_, 0.3)
        items.append((s_, serif_b(190), GOLD, W / 2, H / 2 + 60, al, "ms"))
        if sub: items.append((sub, serif_i(64), CREAM, W / 2, H / 2 + 150, fade(tn, tt_ + 0.3, 0.3), "ms"))
    if "label" in o:
        s_, tt_ = o["label"]; items.append((s_, serif_i(76), CREAM, 120, H - 110, fade(tn, tt_, 0.35), "ls"))
    if "name" in o and not (o.get("alt_no_name") and tipo == "foto" and resolver(src) is None):
        s_, tt_ = o["name"]; items.append((s_, serif(84), CREAM, 120, H - 110, fade(tn, tt_, 0.35), "ls"))
    arr = rgb * vign * (1 + pop)
    if items:
        L = text_layer(items); arr = arr * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * 0.03
    arr *= min(1, tn / 0.4) * min(1, (DUR - tn) / 1.2)
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

# ---------------------------------------------------------------- audio
n = int(DUR * SR)
def lowpass(x, fc):
    from scipy.signal import lfilter
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def add(buf, t0, sig):
    i = int(t0 * SR); e = min(n, i + len(sig)); buf[i:e] += sig[: e - i]
def piano_note(freq, dur=3.0, vel=0.5):
    m = int(dur * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for k in range(1, 9):
        fk = freq * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        out += np.sin(2 * np.pi * fk * tt) * (1 / k ** 1.4) * np.exp(-tt * (0.9 + 0.8 * k))
    return out * np.minimum(1, tt / 0.006) * vel
midi = lambda nn: 440 * 2 ** ((nn - 69) / 12)

def audio():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOZ, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    voice = np.zeros(n); voice[: len(v)] = v
    music = np.zeros(n)
    # piano provisorio en do# menor; se apaga con los trenes y vuelve con Szpilman
    secciones = [(0.0, S(61.9), [[49, 56, 61, 64], [45, 52, 57, 61], [44, 51, 56, 60], [49, 56, 61, 64]], 0.15),
                 (S(74.0), DUR - 1.0, [[49, 56, 61, 64], [52, 59, 64, 68], [45, 52, 57, 61], [44, 51, 56, 63]], 0.14)]
    for a0, a1, prog, vel in secciones:
        k = 0
        while a0 + k * 0.45 < a1 - 0.3:
            ch = prog[(k // 8) % 4]
            add(music, a0 + k * 0.45, piano_note(midi(ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 3.0, vel)); k += 1
    # acorde final sostenido en "aceptó"
    for nn in (37, 49, 56, 61, 64): add(music, S(116.6), piano_note(midi(nn), 4.5, 0.12))
    # dron grave y oscuro bajo los trenes (62-74 s), sin golpes
    tt = np.arange(n) / SR
    drone = (np.sin(2 * np.pi * 34.65 * tt) + 0.5 * np.sin(2 * np.pi * 69.3 * tt) + 0.25 * np.sin(2 * np.pi * 51.9 * tt))
    env = np.clip((tt - S(61.6)) / 1.5, 0, 1) * np.clip((S(74.6) - tt) / 1.5, 0, 1)
    drone *= env * 0.07
    # ruido de sala muy bajo
    amb = lowpass(np.random.default_rng(3).standard_normal(n), 2500) * 10 ** (-60 / 20)
    # clic de cámara al entrar cada foto
    sfx = np.zeros(n); c = clic()
    for t0, tipo, src, o in P:
        if tipo == "foto" and resolver(src): add(sfx, t0, c)
    venv = lowpass(np.abs(voice), 5); duck = 1 - 0.5 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
    add(sfx, 15.55, sfx_vhs(SR))
    mix = voice + music * duck * 0.30 + drone + amb * 0.5 + sfx
    fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.3 * SR); mix[:fi] *= np.linspace(0, 1, fi)
    mix /= np.abs(mix).max() * 1.05
    tmp = A("render", "ctx_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
    wav = A("render", "ctx_mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-13.3 - I:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=false", wav])
    return wav

if __name__ == "__main__":
    os.makedirs(A("render"), exist_ok=True)
    falt = [(t, s) for t, tipo, s, o in P if tipo == "foto" and not resolver(s)]
    print("faltan fotos:", falt)
    wav = audio()
    if "--sheet" in sys.argv:   # hoja de contacto: un cuadro por plano
        ims = [Image.fromarray(frame(int((P[j][0] + min(1.0, (STARTS[j + 1] - P[j][0]) * 0.6)) * FPS))).resize((384, 216)) for j in range(len(P))]
        cols = 6; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGB", (384 * cols, 216 * rows))
        for k, im in enumerate(ims): sh.paste(im, ((k % cols) * 384, (k // cols) * 216))
        sh.save(A("render", "ctx_sheet.jpg")); print("sheet ok"); sys.exit()
    out = A("render", "01_contexto.mp4")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "22" if not DRAFT else "28", "-pix_fmt", "yuv420p",
                          "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i).tobytes())
        if i % 300 == 0: print(f"{i / FPS:.0f}s", flush=True)
    p.stdin.close(); p.wait(); print("OK", out, round(DUR, 1), "s")
