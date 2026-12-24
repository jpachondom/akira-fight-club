"""PLANTILLA copiada de Whiplash: tiempos, planos (P), GAPS, CUTV y estilo son de Whiplash. Adaptar al llegar la voz de El cisne negro.
Uso: python3 render.py [--sheet | --audio | --chunk i n | --unir crf]
Estilo: rudo y con energía (no solemne). Anton/Bebas Neue, negro + ámbar tungsteno + rojo sangre.
Pantalla quieta: fotos con zoom lento de 2,5 % por plano, sin temblor, sin zoom de golpe, sin destellos.
Las palabras clave entran de golpe sobre los golpes de batería."""
import subprocess, math, os, sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import marca
from logo import logo_frame, sfx_vhs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, SR = 1920, 1080, 30, 48000
rng = np.random.default_rng(14)

def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
VZ = A("audio", "voz_limpia.wav")   # WPE (deconvolución lineal clásica, sin IA) + EQ fija + expansor suave
LV = dur(A("audio", "voz_ed_bruta.wav"))
VGAIN = 11.7                        # ganancia fija de la voz (dB)
CUTV = (73.22, 73.70)               # tropiezo antes de "Damien Chazelle"
T0 = 0.5
# silencios narrativos: (instante de la voz, segundos agregados)
GAPS = [(2.45, 0.5), (20.45, 0.7), (25.62, 0.8), (57.85, 1.0), (69.80, 1.0), (116.30, 1.0), (136.45, 0.6),
        (175.85, 1.0), (186.70, 0.8), (201.45, 0.4), (213.82, 0.3), (223.90, 0.3), (235.62, 0.3), (247.55, 0.5),
        (266.20, 0.8), (297.25, 0.8)]
def _c(t): return t if t < CUTV[0] else (CUTV[0] if t < CUTV[1] else t - (CUTV[1] - CUTV[0]))
def V(t): return T0 + _c(t) + sum(g for c, g in GAPS if t >= c)
def G(c): return T0 + _c(c) + sum(g for cc, g in GAPS if cc < c)
TS = G(297.25) + 0.45          # entra la marca (tape stop)
FIN = V(LV) + 0.3
DUR = FIN + 13.0

# ---------------------------------------------------------------- planos
# tipos: film (fotograma TMDB), arch (foto real, B/N duro), stock (clip Mixkit), cam (toma de Jota),
#        tarjetas: titulo, num, oscar3, donde, logo, seccion, spoiler, sundance, palabra, sillas, tachado, oscars, lalaland
# o: look, cap (rótulo abajo), cx/cy (encuadre), ss (inicio del clip)
P = [
    # ---------------- gancho
    (0.0, "film", "040", dict(look="sangre")),                                   # batería con sangre
    (V(2.68), "film", "022", dict(look="ambar")),                                # se filmó
    (V(4.86), "film", "046", dict(look="ambar", cap=("PRESUPUESTO: US$ 3,3 MILLONES", V(5.3)))),   # ni para el catering
    (V(8.30), "film", "006", dict(look="frio")),                                 # nadie quería financiarla
    (V(9.78), "oscar3", None, {}),                                               # 3 Oscar
    (V(12.02), "film", "038", dict(look="noche")),                               # no está en la pantalla
    (V(15.12), "arch", "calle52", {}),
    (V(17.82), "film", "037", dict(look="ambar")),                               # que la película te cuenta... mal
    (V(20.52), "tr", "tr_pasillo", dict(a=10.62, b=11.8)),
    (V(21.90), "titulo", "001", {}),                                             # Hoy... analizamos WHIPLASH
    # ---------------- qué es
    (V(25.72), "film", "035", dict(look="ambar", cap=("ANDREW, 19 AÑOS", V(28.0)))),
    (V(28.60), "film", "059", dict(look="ambar")),                               # mejor conservatorio
    (V(31.62), "arch", "buddy_rich", dict(cap=("BUDDY RICH", V(32.82)))),
    (V(33.68), "film", "014", dict(look="ambar", cap=("TERENCE FLETCHER", V(34.64)))),
    (V(35.68), "tr", "tr_brazos", dict(a=29.41, b=29.90)),                        # director de la banda (tráiler)
    (V(35.68) + 0.85, "film", "009", dict(look="ambar")),
    (V(38.16), "film", "029", dict(look="ambar")),                               # no enseña
    (V(39.50), "film", "063", dict(look="rojo")),                                # te humilla
    (V(40.52), "tr", "tr_grita", dict(a=89.95, b=90.85)),                         # te grita (tráiler)
    (V(41.34), "tr", "tr_silla", dict(a=36.42, b=37.46, cx=0.2)),                         # te tira sillas (tráiler)
    (V(42.76), "film", "024", dict(look="ambar")),                               # profesor que lo va a llevar
    (V(46.98), "film", "019", dict(look="sangre")),                              # o un tipo que lo va a destruir
    (V(50.42), "film", "073", dict(look="ambar")),                               # música tranquila
    (V(52.60), "film", "048", dict(look="frio")),                                # thriller
    (V(54.32), "film", "016", dict(look="ambar")),                               # cada ensayo una pelea
    (V(56.40), "tr", "tr_baquetas", dict(a=98.28, b=99.46)),                      # el arma es el tempo (tráiler)
    # ---------------- dónde verla + canal
    (G(57.85) + 0.05, "donde", None, {}),
    (V(62.62), "logo", None, {}),
    # ---------------- la historia detrás
    (G(69.80) + 0.05, "seccion", None, dict(txt="LA HISTORIA DETRÁS")),
    (V(71.24), "arch", "cooper_chazelle_teller", dict(cx=0.5)),
    (V(73.84), "arch", "chazelle", dict(cap=("DAMIEN CHAZELLE", V(74.04)))),
    (V(75.50), "tr", "tr_banda", dict(a=16.46, b=18.38)),
    (V(77.58), "film", "039", dict(look="sangre")),                              # su director lo aterraba
    (V(79.22), "arch", "chazelle_sundance2", {}),
    (V(81.62), "film", "021", dict(look="ambar")),                               # miedo en cada ensayo
    (V(83.16), "tr", "tr_cabizbajo", dict(a=46.07, b=47.74)),
    (V(85.22), "film", "052", dict(look="ambar")),                               # escribió el guion
    (V(87.52), "film", "028", dict(look="frio")),                                # nadie quiso
    (V(91.28), "film", "047", dict(look="ambar")),                               # algo muy inteligente
    (V(93.18), "film", "044", dict(look="ambar", cap=("EL CORTO: 18 MINUTOS", V(96.68)))),
    (V(98.04), "arch", "simmons2009", dict(cap=("J. K. SIMMONS", V(98.6)))),
    (V(100.42), "sundance", None, dict(anio="2013", l1="PREMIO DEL JURADO", l2="(CORTOMETRAJE)", t1=V(103.18), t2=V(103.6))),
    (V(104.70), "film", "007", dict(look="ambar")),                              # en YouTube
    (V(107.62), "film", "011", dict(look="ambar")),                              # consiguió toda la plata
    (V(109.84), "film", "010", dict(look="ambar")),                              # volvió a Sundance
    (V(113.10), "sundance", None, dict(anio="2014", l1="GRAN PREMIO DEL JURADO", l2="PREMIO DEL PÚBLICO", t1=V(114.44), t2=V(115.58))),
    # ---------------- spoilers
    (G(116.30) + 0.05, "spoiler", None, {}),
    (V(120.38), "film", "064", dict(look="noche")),                              # es momento de pausar
    (V(123.16), "film", "067", dict(look="ambar")),                              # una escena que lo explica todo
    (V(124.82), "film", "043", dict(look="ambar")),                              # Fletcher le cuenta
    (V(127.46), "arch", "parker_gottlieb", dict(cap=("CHARLIE PARKER", V(127.6)), cx=0.45)),
    (V(129.68), "arch", "parker_deuces", dict(cy=0.35)),
    (V(132.14), "arch", "jo_jones", dict(cap=("JO JONES", V(133.1)))),
    (V(134.50), "film", "030", dict(look="ambar")),                              # platillo a la cabeza
    (V(136.52), "arch", "parker_1947", {}),
    (V(138.26), "tr", "tr_practica", dict(a=63.37, b=64.43)),
    (V(140.38), "arch", "parker_carnegie1", {}),
    (V(142.20), "film", "023", dict(look="sangre")),                             # para Fletcher esa es la prueba
    (V(145.26), "film", "015", dict(look="ambar")),                              # tortura a todos sus estudiantes
    (V(147.82), "film", "070", dict(look="ambar")),                              # la nueva estrella del jazz
    (V(150.70), "film", "032", dict(look="ambar")),
    (V(152.98), "film", "003", dict(look="sangre")),                             # te hace dudar
    (V(155.16), "film", "060", dict(look="noche")),                              # el concierto final
    (V(157.94), "film", "049", dict(look="rojo")),                               # una trampa delante del público
    (V(159.76), "film", "066", dict(look="ambar")),                              # sale destruido
    (V(161.70), "tr", "tr_vuelve", dict(a=86.68, b=87.85)),                       # y vuelve (tráiler)
    (V(162.90), "film", "027", dict(look="ambar")),                              # se sienta, interrumpe
    (V(165.30), "tr", "tr_caravan", dict(a=94.55, b=96.15)),                      # arranca Caravan (tráiler)
    (V(168.14), "tr", "tr_verde", dict(a=107.46, b=108.1)),
    (V(168.14) + 1.1, "tr", "tr_verde2", dict(a=104.75, b=105.28)),
    (V(170.36), "tr", "tr_sudor", dict(a=113.46, b=115.54)),                      # solo ellos dos (tráiler)
    (V(172.82), "film", "071", dict(look="ambar")),
    (V(173.70), "film", "042", dict(look="ambar")),                              # Fletcher sonríe
    # ---------------- ¿final feliz?
    (V(175.92), "palabra", None, dict(txt="¿ES UN FINAL FELIZ?", col="rojo")),  # ¿final feliz? (escrito, con drama)
    (V(177.34), "film", "033", dict(look="ambar")),
    (V(179.68), "film", "008", dict(look="ambar")),                              # su novia
    (V(181.62), "tr", "tr_familia", dict(a=3.75, b=4.97)),                        # su familia (tráiler)
    (V(183.20), "film", "074", dict(look="noche")),                              # te deja la pregunta
    # ---------------- 7 datos
    (V(186.56) - 0.05, "tr", "tr_fletcher", dict(a=14.92, b=16.4)),
    (V(187.70), "tr", "tr_verdeazul", dict(a=64.76, b=66.06)),
    (V(189.52), "num", None, dict(n="1", linea="20 DÍAS DE RODAJE")),
    (V(193.12), "tr", "tr_ensayo", dict(a=37.5, b=38.38)),
    (V(194.98), "film", "058", dict(look="ambar")),                              # Chazelle no decía corten
    (V(198.42), "arch", "teller_2014", dict(cap=("MILES TELLER", V(198.5)))),
    (G(201.45) + 0.05, "num", None, dict(n="2", linea="LA SANGRE ES REAL")),
    (V(204.30), "tr", "tr_toca15", dict(a=19.78, b=20.9)),
    (V(206.36), "tr", "tr_toca", dict(a=69.75, b=70.65)),                         # él mismo tocó (tráiler)
    (V(207.94), "tr", "tr_dolor", dict(a=54.2, b=56.36)),
    (V(210.74), "film", "025", dict(look="sangre")),                             # la sangre es suya
    (G(213.82) + 0.05, "num", None, dict(n="3", linea="LA CACHETADA ES REAL")),
    (V(216.58), "film", "041", dict(look="ambar")),
    (V(219.74), "palabra", None, dict(txt="¡PAF!", col="rojo")),                 # le pegó de verdad
    (V(221.64), "tr", "tr_cachetada", dict(a=40.99, b=43.02)),
    (G(223.90) + 0.05, "num", None, dict(n="4", linea="EL PÚBLICO ERAN SILLAS")),
    (V(227.88), "tr", "tr_escenario", dict(a=72.29, b=74.63)),
    (V(230.18), "sillas", None, {}),                                             # sillas con poleras blancas
    (V(234.06), "film", "005", dict(look="ambar")),                              # fíjate cuando la veas
    (G(235.62) + 0.05, "num", None, dict(n="5", linea="EL CHOQUE TIENE HISTORIA")),
    (V(238.56), "arch", "chazelle_sundance1", {}),
    (V(241.88), "tr", "tr_choque", dict(a=68.95, b=69.68)),                        # el choque (tráiler)
    (V(242.84), "palabra", None, dict(txt="UNA SOLA TOMA", col="blanco")),       # el choque en una sola toma
    (G(247.55) + 0.05, "num", None, dict(n="6", linea="LOS TRES OSCAR")),
    (V(250.42), "oscars", None, dict(t0=V(250.6), t1=V(253.14), t2=V(254.58))),               # montaje y mezcla de sonido
    (V(256.98), "lalaland", None, {}),
    (V(260.18), "arch", "stone_hurwitz_chazelle", {}),
    (V(263.84), "arch", "parker_carnegie2", {}),
    (G(266.20) + 0.05, "num", None, dict(n="7", linea="LA HISTORIA DE PARKER")),
    (V(269.36), "tachado", None, dict(t1=V(270.42), t2=V(273.62))),              # a la cabeza -> a los pies
    (V(274.46), "arch", "parker_dizzy", {}),
    (V(276.48), "tr", "tr_humillado", dict(a=52.52, b=53.36)),
    (V(278.56), "tr", "tr_sombrero", dict(a=11.85, b=13.06)),
    (V(280.52), "film", "004", dict(look="ambar")),
    (V(282.74), "tr", "tr_bar", dict(a=70.7, b=71.84)),
    (V(285.04), "film", "072", dict(look="ambar")),
    (V(287.32), "tr", "tr_ojo", dict(a=83.59, b=84.68)),
    (V(289.84), "tr", "tr_andrew", dict(a=13.1, b=14.86)),
    (V(292.02), "tr", "tr_toca2", dict(a=35.0, b=36.38)),
    (V(294.50), "film", "018", dict(look="ambar")),
    # ---------------- marca Videoclub 64
    (TS, "turno", None, {}),
    (V(298.78), "tr", "tr_puno", dict(a=30.95, b=31.63)),
    (V(300.10), "tr", "tr_mano", dict(a=32.54, b=33.25)),
    (V(301.60), "pregunta", None, {}),
    (V(304.32), "cintas", None, {}),
    (V(308.40), "suscribir", None, {}),
    (V(311.80), "semana", None, {}),
    (V(314.20), "final", None, {}),
]
# fotos de Commons que aún no bajan (Commons bloquea esta IP): se cambian por fotogramas sin usar
FALLBACK = {"calle52": ("054", "bn"), "cooper_chazelle_teller": ("056", "ambar"), "chazelle_sundance2": ("026", "ambar"),
            "parker_deuces": ("036", "noche"), "parker_1947": ("053", "bn"), "parker_carnegie1": ("002", "bn"),
            "teller_2014": ("034", "ambar"), "stone_hurwitz_chazelle": ("045", "noche"), "parker_carnegie2": ("051", "ambar"),
            "parker_dizzy": ("050", "ambar")}
def _fb(x):
    t, tipo, src, o = x
    if tipo == "arch" and src in FALLBACK and not os.path.exists(A("assets", "archivo", src + ".jpg")):
        k, lk = FALLBACK[src]; o = dict(o); o["look"] = lk; return (t, "film", k, o)
    return x
P = [_fb(x) for x in P]

STARTS = [p[0] for p in P] + [DUR]

# palabras que entran de golpe (sobre el golpe de batería): (inicio, fin, texto, color, tamaño)
SLAMS = [
    (V(1.64), V(2.68), "SANGRE DE VERDAD", "rojo", 150),
    (V(6.82), V(8.30), "NI PARA EL CATERING", "blanco", 120),
    (V(16.30), V(17.82), "1937", "ambar", 260),
    (V(20.02), V(20.52), "MAL.", "rojo", 230),
    (V(39.66), V(40.52), "TE HUMILLA", "blanco", 170),
    (V(40.80), V(41.34), "TE GRITA", "blanco", 170),
    (V(41.48), V(42.76), "TE TIRA SILLAS", "rojo", 170),
    (V(53.70), V(54.32), "THRILLER", "blanco", 190),
    (V(57.18), G(57.85) + 0.05, "EL TEMPO", "ambar", 200),
    (V(135.52), V(136.40), "A LA CABEZA", "rojo", 170),
    (V(166.40), V(168.14), "CARAVAN", "ambar", 220),
    (V(193.76), V(194.98), "14 HORAS", "blanco", 190),
    (V(209.92), V(210.74), "AMPOLLAS", "rojo", 170),
]

# ---------------------------------------------------------------- estilo
FT = A("assets", "fonts")
_f = {}
def font(n, s):
    if (n, s) not in _f: _f[(n, s)] = ImageFont.truetype(os.path.join(FT, n), s)
    return _f[(n, s)]
anton = lambda s: font("Anton-Regular.ttf", s)
bebas = lambda s: font("BebasNeue-Regular.ttf", s)
BLANCO, AMBAR, ROJO, HUESO, NEGRO = (246, 242, 234), (242, 168, 40), (214, 38, 30), (220, 206, 182), (10, 8, 6)
COL = {"blanco": BLANCO, "ambar": AMBAR, "rojo": ROJO}

def curva(a, c=1.0):
    """S-curve: negros profundos, medios con cuerpo."""
    a = np.clip(a, 0, 1); s = a * a * (3 - 2 * a)
    return a + (s - a) * c
def look_fn(a, tint, sat, dark=0.0, contraste=0.9, gam=1.0):
    lum = a.mean(-1, keepdims=True); a = lum + (a - lum) * sat
    a = curva(np.clip((a - 0.035) * 1.08, 0, 1), contraste) ** gam
    return np.clip(a * np.array(tint, np.float32), 0, 1) * (1 - dark)
LOOKS = {
    "ambar": lambda a: look_fn(a, (1.10, 0.97, 0.74), 0.95),
    "sangre": lambda a: look_fn(a, (1.14, 0.90, 0.72), 1.05, 0.03, 1.0),
    "rojo": lambda a: look_fn(a, (1.16, 0.86, 0.74), 1.0, 0.04, 1.0),
    "frio": lambda a: look_fn(a, (0.88, 0.98, 1.08), 0.7, 0.05),
    "noche": lambda a: look_fn(a, (1.02, 0.95, 0.86), 0.8, 0.12, 1.0, 1.08),
    "bn": lambda a: np.repeat(curva(np.clip((a.mean(-1, keepdims=True) - 0.04) * 1.12, 0, 1), 1.1), 3, -1) * np.array([1.04, 1.0, 0.94], np.float32),
    "cam": lambda a: look_fn(a, (1.05, 1.0, 0.94), 1.18, 0.0, 0.55),
    "tr": lambda a: look_fn(a, (1.04, 1.0, 0.94), 1.0, 0.0, 0.45),
}
yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.6 * (((xx - W / 2) / (W / 1.55)) ** 2 + ((yy - H / 2) / (H / 1.25)) ** 2), 0, 1)[..., None].astype(np.float32)
grains = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(8)]
ease = lambda p: 0.5 - 0.5 * math.cos(math.pi * min(max(p, 0), 1))
fade = lambda tn, t0, d=0.3: float(np.clip((tn - t0) / d, 0, 1))
def golpe(tn, t0): return 1.0 if tn >= t0 else 0.0      # el texto entra de golpe (sin fundido, sin destello)

def text_layer(items):
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
    for s, f, c, x, y, al, anc in items:
        if al <= 0: continue
        d.text((x + 3, y + 4), s, font=f, fill=(0, 0, 0, int(170 * al)), anchor=anc)
        d.text((x, y), s, font=f, fill=c + (int(255 * al),), anchor=anc)
    return np.asarray(lay, np.float32) / 255
def dibujar(fn):
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay); fn(d)
    return np.asarray(lay, np.float32) / 255
def sobre(rgb, L): return rgb * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
def fondo_card(tono=(0.05, 0.035, 0.02)):
    g = np.exp(-(((xx - W * 0.5) / (W * 0.5)) ** 2 + ((yy - H * 0.5) / (H * 0.55)) ** 2))[..., None].astype(np.float32)
    return np.array(tono, np.float32) * (0.4 + 1.1 * g)
def ajustar(s, fnt, maxw):
    sz = fnt
    while sz > 40 and ImageDraw.Draw(Image.new("L", (1, 1))).textlength(s, font=anton(sz)) > maxw: sz -= 6
    return sz

# ---------------------------------------------------------------- imágenes
def existe(p): return os.path.exists(p) and os.path.getsize(p) > 1000
def ruta(k):
    for p in (A("assets", "film", f"tmdb_{k}.jpg"), A("assets", "archivo", f"{k}.jpg")):
        if existe(p): return p
    return None
_img = {}
def img(k):
    if k not in _img:
        im = Image.open(ruta(k)).convert("RGB")
        if max(im.size) > 2800: im.thumbnail((2800, 2800), Image.LANCZOS)
        _img[k] = im
    return _img[k]
ZOOM = 0.025
def llena(k, p, cx=0.5, cy=0.5, zin=True):
    im = img(k); iw, ih = im.size
    zf = max(W / iw, H / ih) * (1 + ZOOM * (p if zin else 1 - p))
    cw, ch = W / zf, H / zf
    x0 = min(max(iw * cx - cw / 2, 0), iw - cw); y0 = min(max(ih * cy - ch / 2, 0), ih - ch)
    return np.asarray(im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch)), np.float32) / 255
_bg = {}
def fondo_mov(k, p):
    if k not in _bg:
        im = img(k); iw, ih = im.size; zz = max(W * 1.35 / iw, H * 1.35 / ih)
        _bg[k] = im.resize((max(1, int(iw * zz / 4)), max(1, int(ih * zz / 4))), Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
    b = _bg[k]; bw, bh = b.size; cw, ch = bw / 1.35, bh / 1.35
    ox = (bw - cw) * (0.5 + 0.45 * (p - 0.5)); oy = (bh - ch) * (0.5 + 0.3 * (p - 0.5))
    return np.asarray(b.resize((W, H), Image.BILINEAR, box=(ox, oy, ox + cw, oy + ch)), np.float32) / 255
_fg = {}
def retrato(k, p, cx=0.5):
    """Foto vertical nítida y quieta (zoom lento de 2,5 %); el fondo desenfocado se mueve suave."""
    im = img(k); iw, ih = im.size
    out = fondo_mov(k, p) * 0.35
    if k not in _fg:
        hh = int(H * 0.94); ww = int(iw * hh / ih); _fg[k] = im.resize((int(ww * 1.025), int(hh * 1.025)), Image.LANCZOS)
    big = _fg[k]; s = 1 + ZOOM * p; ww, hh = int(big.size[0] / 1.025 * s), int(big.size[1] / 1.025 * s)
    fg = np.asarray(big.resize((ww, hh), Image.BILINEAR), np.float32) / 255
    x0 = int(W * cx - ww / 2); y0 = (H - hh) // 2
    ys, xs = slice(max(y0, 0), min(y0 + hh, H)), slice(max(x0, 0), min(x0 + ww, W))
    out[ys, xs] = fg[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return out
def foto(k, p, o, idx):
    iw, ih = img(k).size
    if iw / ih < 1.2: return retrato(k, p, 0.5)
    return llena(k, p, o.get("cx", 0.5), o.get("cy", 0.5), idx % 2 == 0)

# clips de video: lectura secuencial por ffmpeg (a 30 fps, 1920x1080)
class Clip:
    def __init__(self, path, ss, n, vertical=False, vf=None, t=None):
        vf = vf or ("scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30" if not vertical else
              "split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:2,eq=brightness=-0.12[bg];"
              "[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,fps=30")
        self.pr = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{ss:.3f}"] + (["-t", f"{t:.3f}"] if t else []) + ["-i", path, "-vf", vf, "-frames:v", str(n + 2),
                                    "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.last = np.zeros((H, W, 3), np.float32)
    def next(self):
        b = self.pr.stdout.read(W * H * 3)
        if len(b) == W * H * 3: self.last = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
        return self.last
_clips = {}
def clip_frame(j, tn):
    t0, tipo, src, o = P[j]; t1 = STARTS[j + 1]
    if j not in _clips:
        for k in list(_clips): _clips[k].pr.kill(); del _clips[k]
        if tipo == "tr":                       # tráiler: recorte 16:9 del cuadro 2.39, sin audio; se alarga suave si el plano es más largo
            sp = min(1.0, (o["b"] - o["a"]) / (t1 - t0)); ss = o["a"] + (tn - t0) * sp
            x0 = int((1934 - 1417) * o.get("cx", 0.5))
            vf = f"crop=1417:797:{x0}:135,setpts=(PTS-STARTPTS)/{sp:.4f}"
            if sp < 0.9: vf += ",minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1"
            vf += ",fps=30,scale=1920:1080:flags=lanczos"
            _clips[j] = Clip(A("fuente", "trailer.mov"), ss, int((t1 - tn) * FPS) + 2, vf=vf, t=o["b"] - ss + 0.05)
            return _clips[j].next()
        if tipo == "cam": path, ss = A("final", "camara", src + ".mp4"), max(0.0, tn - t0)
        else: path, ss = A("assets", "stock", src + ".mp4"), o.get("ss", 0.0) + (tn - t0)
        vert = tipo == "stock" and src in ("mk_51845", "mk_42813")
        _clips[j] = Clip(path, ss, int((t1 - tn) * FPS) + 2, vert)
    return _clips[j].next()

# ---------------------------------------------------------------- tarjetas propias
def rotulo(o, tn):
    if "cap" not in o: return [], None
    s, tt = o["cap"]; al = golpe(tn, tt)
    return [(s, bebas(64), BLANCO, 110, H - 86, al, "ls")], al
def barra(d, x, y, w, al, col=ROJO):
    if al > 0: d.rectangle([x, y, x + w, y + 8], fill=col + (int(255 * al),))

def tarjeta(tipo, tn, t0, t1, o, i):
    items = []; p = (tn - t0) / max(t1 - t0, 1e-3)
    if tipo == "titulo":
        base = LOOKS["sangre"](llena(o.get("src", "001"), p))
        rgb = base * (0.55 if tn >= V(25.08) else 1.0)
        if tn >= V(25.08):
            items += [("WHIPLASH", anton(300), BLANCO, W / 2, H / 2 + 110, 1.0, "ms"),
                      ("2014  ·  DAMIEN CHAZELLE", bebas(70), AMBAR, W / 2, H / 2 + 200, golpe(tn, V(25.08) + 0.45), "ms")]
            rgb = sobre(rgb, dibujar(lambda d: barra(d, W / 2 - 330, H / 2 + 132, 660, 1.0)))
        return rgb, items
    rgb = fondo_card()
    if tipo == "oscar3":
        items += [("3", anton(420), AMBAR, W / 2 - 60, H / 2 + 190, golpe(tn, V(10.86)), "rs"),
                  ("OSCAR", anton(200), BLANCO, W / 2 - 20, H / 2 + 120, golpe(tn, V(11.30)), "ls")]
    elif tipo == "num":
        items += [(o["n"], anton(380), AMBAR, W / 2, H / 2 + 90, 1.0, "ms"),
                  (o["linea"], bebas(110), BLANCO, W / 2, H / 2 + 230, golpe(tn, t0 + 0.45), "ms")]
        rgb = sobre(rgb, dibujar(lambda d: barra(d, W / 2 - 60, H / 2 + 120, 120, 1.0)))
    elif tipo == "donde":
        a1 = golpe(tn, t0 + 0.1); a2 = golpe(tn, V(59.10)); a3 = golpe(tn, V(60.2))
        items += [("DÓNDE VERLA", anton(150), BLANCO, W / 2, H * 0.30, a1, "ms"),
                  ("PRIME VIDEO", anton(170), AMBAR, W / 2, H * 0.55, a2, "ms"),
                  ("CANAL SONY ONE", bebas(84), BLANCO, W / 2, H * 0.55 + 105, a2, "ms"),
                  ("*VERIFICA EN TU PAÍS", bebas(54), HUESO, W / 2, H * 0.86, a3, "ms")]
        rgb = sobre(rgb, dibujar(lambda d: barra(d, W / 2 - 300, H * 0.30 + 24, 600, a1)))
    elif tipo == "logo":
        rgb = logo_frame(tn - t0, t1 - t0, cy=0.44, ancho=860)
        if tn < V(68.0):
            items.append(("JOYITAS DEL CINE CADA SEMANA", bebas(78), BLANCO, W / 2, H * 0.44 + 330, golpe(tn, V(66.34)), "ms"))
        else:
            items.append(("SHORTS TODOS LOS DÍAS", bebas(78), BLANCO, W / 2, H * 0.44 + 330, 1.0, "ms"))
        items.append(("SUSCRÍBETE  ·  DALE LIKE", anton(64), AMBAR, W / 2, H * 0.44 + 420, golpe(tn, V(64.24)), "ms"))
    elif tipo == "seccion":
        items.append((o["txt"], anton(170), BLANCO, W / 2, H / 2 + 60, 1.0, "ms"))
        rgb = sobre(rgb, dibujar(lambda d: barra(d, W / 2 - 200, H / 2 + 90, 400, 1.0, AMBAR)))
    elif tipo == "spoiler":
        rgb = fondo_card((0.10, 0.012, 0.008))
        items += [("SPOILERS", anton(300), BLANCO, W / 2, H / 2 + 80, 1.0, "ms"),
                  ("DESDE AQUÍ HABLO DEL FINAL", bebas(84), HUESO, W / 2, H / 2 + 200, golpe(tn, V(118.86)), "ms")]
    elif tipo == "sundance":
        items += [("SUNDANCE", anton(190), BLANCO, W / 2 - 30, H * 0.42, 1.0, "rs"),
                  (o["anio"], anton(190), AMBAR, W / 2 + 10, H * 0.42, 1.0, "ls"),
                  (o["l1"], bebas(100), BLANCO, W / 2, H * 0.62, golpe(tn, o["t1"]), "ms"),
                  (o["l2"], bebas(100), AMBAR if o["anio"] == "2014" else HUESO, W / 2, H * 0.62 + 110, golpe(tn, o["t2"]), "ms")]
    elif tipo == "palabra":
        if o["col"] == "rojo": rgb = fondo_card((0.12, 0.015, 0.01))
        s = o["txt"]; sz = ajustar(s, 300, W - 200)
        items.append((s, anton(sz), COL[o["col"]], W / 2, H / 2 + sz * 0.38, 1.0, "ms"))
    elif tipo == "oscars":
        y0 = H * 0.27
        for k, (cat, nom, tt) in enumerate((("MEJOR ACTOR DE REPARTO", "J. K. SIMMONS", o["t0"]),
                                            ("MEJOR MONTAJE", "TOM CROSS", o["t1"]),
                                            ("MEJOR MEZCLA DE SONIDO", "", o["t2"] + 0.3))):
            items += [(cat, bebas(96), BLANCO, W / 2, y0 + k * 250, golpe(tn, tt), "ms")]
            if nom: items.append((nom, anton(110), AMBAR, W / 2, y0 + k * 250 + 120, golpe(tn, tt + 0.25), "ms"))
    elif tipo == "lalaland":
        global _ll
        if "_ll" not in globals() or _ll is None:
            _ll = Image.open(A("assets", "film", "lalaland_tmdb.jpg")).convert("RGB").resize((int(W * 1.03), int(H * 1.03)), Image.LANCZOS)
        z = 1.0 + 0.025 * min(1.0, (tn - t0) / max(0.1, t1 - t0))      # zoom lento 2,5 %
        cw, ch = int(W * 1.03 / z), int(H * 1.03 / z); x0, y0 = (_ll.width - cw) // 2, (_ll.height - ch) // 2
        bg = np.asarray(_ll.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.BILINEAR)).astype(np.float32)
        rgb = bg / 255.0 * 0.42                                        # foto de La La Land oscurecida bajo el texto
        items += [("DESPUÉS HIZO", bebas(90), HUESO, W / 2, H * 0.40, 1.0, "ms"),
                  ("LA LA LAND", anton(230), (250, 214, 120), W / 2, H * 0.40 + 240, golpe(tn, V(259.54)), "ms"),
                  ("(2016)", bebas(70), HUESO, W / 2, H * 0.40 + 330, golpe(tn, V(259.66) + 0.3), "ms")]
    elif tipo == "tachado":
        q = ease(fade(tn, o["t1"], 0.35)); a2 = golpe(tn, o["t2"])
        s1 = "A LA CABEZA"; f1 = anton(180)
        def dl(d):
            w1 = d.textlength(s1, font=f1); x0 = W / 2 - w1 / 2; y = H * 0.40 - 70
            if q > 0: d.line([(x0 - 20, y), (x0 - 20 + (w1 + 40) * q, y)], fill=ROJO + (255,), width=16)
        items += [(s1, f1, HUESO, W / 2, H * 0.40, 1.0, "ms"),
                  ("A LOS PIES", anton(220), AMBAR, W / 2, H * 0.40 + 280, a2, "ms")]
        L = text_layer(items); rgb = sobre(rgb, L); items = []
        rgb = sobre(rgb, dibujar(dl))
    elif tipo == "sillas":
        rgb = sillas_fondo(tn, t0)
        items.append(("SILLAS CON POLERAS BLANCAS", bebas(84), BLANCO, W / 2, H * 0.14, golpe(tn, V(230.62)), "ms"))
    return rgb, items

_sillas = None
def sillas_fondo(tn, t0):
    """Platea oscura: filas de sillas, cada una con una polera blanca (de lejos parecen personas)."""
    global _sillas
    if _sillas is None:
        lay = Image.new("RGB", (W, H), (12, 9, 7)); d = ImageDraw.Draw(lay)
        for fila in range(7):
            y = 420 + fila * 95; esc = 0.55 + fila * 0.12; n = int(15 - fila); paso = W / n
            for k in range(n + 1):
                x = (k + 0.5 * (fila % 2)) * paso; w_ = 58 * esc; h_ = 70 * esc
                d.rounded_rectangle([x - w_ / 2, y - h_, x + w_ / 2, y + h_ * 0.4], radius=int(8 * esc), fill=(38, 26, 20))
                # polera blanca sobre el respaldo
                d.polygon([(x - w_ * 0.42, y - h_ * 0.95), (x + w_ * 0.42, y - h_ * 0.95), (x + w_ * 0.36, y - h_ * 0.15), (x - w_ * 0.36, y - h_ * 0.15)], fill=(214, 208, 196))
                d.polygon([(x - w_ * 0.42, y - h_ * 0.95), (x - w_ * 0.62, y - h_ * 0.7), (x - w_ * 0.42, y - h_ * 0.6)], fill=(200, 194, 182))
                d.polygon([(x + w_ * 0.42, y - h_ * 0.95), (x + w_ * 0.62, y - h_ * 0.7), (x + w_ * 0.42, y - h_ * 0.6)], fill=(200, 194, 182))
                d.ellipse([x - w_ * 0.12, y - h_ * 1.0, x + w_ * 0.12, y - h_ * 0.9], fill=(38, 26, 20))
        a = np.asarray(lay.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
        luz = np.exp(-(((xx - W * 0.5) / (W * 0.6)) ** 2 + ((yy - H * 0.2) / (H * 0.7)) ** 2))[..., None]
        _sillas = (a * (0.35 + 0.85 * luz) * np.array([1.08, 0.95, 0.78], np.float32)).astype(np.float32)
    return _sillas

def slam_items(tn, abajo=False):
    out = []
    for a, b, s, c, sz in SLAMS:
        if a <= tn < b:
            sz = ajustar(s, sz, W - 160)
            if abajo: sz = int(sz * 0.8); out.append((s, anton(sz), COL[c], W / 2, H * 0.86, 1.0, "ms"))
            else: out.append((s, anton(sz), COL[c], W / 2, H / 2 + sz * 0.38, 1.0, "ms"))
    return out

BRAND = ("turno", "pregunta", "cintas", "suscribir", "semana", "final")
def frame(i):
    tn = i / FPS; j = plano(tn); t0, tipo, src, o = P[j]; t1 = STARTS[j + 1]
    p = (tn - t0) / max(t1 - t0, 1e-3); tl = tn - t0; items = []; v = vign
    if tipo in BRAND:
        rgb, its = marca.marca_frame(tipo, tn, t0, t1, tl, i)
        arr = sobre(rgb, text_layer(its)) if its else rgb
        arr = marca.vhs(arr, tl)
    else:
        if tipo in ("film", "arch"):
            base = foto(src, p, o, j)
            rgb = LOOKS["bn"](base) if tipo == "arch" else LOOKS[o.get("look", "ambar")](base)
        elif tipo in ("stock", "cam", "tr"):
            base = clip_frame(j, tn)
            rgb = LOOKS["cam"](base) if tipo == "cam" else LOOKS["tr"](base) if tipo == "tr" else LOOKS[o.get("look", "ambar")](base)
        else:
            rgb, items = tarjeta(tipo, tn, t0, t1, o, i)
        its, al = rotulo(o, tn)
        if its:
            rgb = sobre(rgb, dibujar(lambda d: barra(d, 110, H - 160, 90, al)))
            items += its
        sl = slam_items(tn, tipo == "tr")
        if sl: rgb = rgb * (0.8 if tipo == "tr" else 0.45); items += sl   # en clips del tráiler, la acción se ve: texto abajo
        arr = rgb * (v if tipo not in ("logo",) else 1.0)
        if items: arr = sobre(arr, text_layer(items))
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * (0.035 if tipo in ("arch", "stock") else 0.026)
    arr *= min(1, tn / 0.4) * min(1, max(0, DUR - 0.8 - tn) / 1.5)
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

def plano(tn):
    for j in range(len(P)):
        if STARTS[j] <= tn < STARTS[j + 1]: return j
    return len(P) - 1

# marca: tiempos
marca.TS = TS
marca.T.update(dict(a_ti=V(298.42), tipea=V(302.30), leo=V(303.26), mientras=V(304.60), c1=V(305.66), c2=V(306.50), c3=V(307.50),
                    clic_sub=V(308.80), clic_like=V(310.10), sube=V(313.30), distinta=V(312.62), peli="WHIPLASH",
                    pregunta="¿Genio o abusador?", comentario="Genio. Y abusador. Las dos cosas."))

# ---------------------------------------------------------------- audio
import musica as M
class Sig(np.ndarray):
    """Señal que al sumarse con otra de distinto largo se rellena con ceros (para apilar golpes)."""
    def __add__(self, o):
        if np.isscalar(o): return np.asarray(self) + o
        x, y = np.asarray(self), np.asarray(o); m = max(len(x), len(y))
        return (np.pad(x, (0, m - len(x))) + np.pad(y, (0, m - len(y)))).view(Sig)
    __radd__ = __add__
def _envolver(f): return lambda *a, **k: np.asarray(f(*a, **k)).view(Sig)
for _n in ("kick", "snare", "rimshot", "tom", "ride", "crash", "hihat", "metronomo", "bajo"): setattr(M, _n, _envolver(getattr(M, _n)))
n = int(DUR * SR)
def add(buf, t0, sig, v=1.0): M.put(buf, t0, sig, v)
def leer(p, ss=0.0, d=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(ss)] + (["-t", str(d)] if d else []) + ["-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)
def clic():
    m = int(0.05 * SR); out = np.zeros(m); r = np.random.default_rng(5)
    for t0, amp in ((0.0, 1.0), (0.022, 0.6)):
        i = int(t0 * SR); L = int(0.004 * SR)
        out[i:i + L] += r.standard_normal(L) * np.exp(-np.arange(L) / (0.0012 * SR)) * amp
    out = np.diff(out, prepend=0); out = np.convolve(out, np.ones(3) / 3, "same")
    return out / np.abs(out).max() * 10 ** (-34 / 20)
def cachetada():
    m = int(0.25 * SR); t = np.arange(m) / SR
    x = M.bp(np.random.default_rng(9).standard_normal(m), 600, 5000) * np.exp(-t / 0.035) + np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.05) * 0.5
    return x / np.abs(x).max() * 0.5
def platillo_suelo():
    """Platillo que cae al suelo: golpe metálico y rebotes que se apagan."""
    m = int(2.5 * SR); out = np.zeros(m)
    for k, (t, a) in enumerate(((0.0, 1.0), (0.32, 0.55), (0.55, 0.35), (0.72, 0.22), (0.84, 0.14), (0.93, 0.09))):
        add(out, t, M.crash(a * 0.5, 2.0 - t) + M.rimshot(a * 0.3))
    return out
def tape_stop(x, t_stop, d=0.55):
    k0 = int(t_stop * SR); cola = x[k0:k0 + int(1.2 * SR)].copy(); m_ = int(d * SR)
    pos = np.cumsum(np.linspace(1, 0, m_) ** 1.4); pos = pos[pos < len(cola) - 1]
    frena = M.lp(np.interp(pos, np.arange(len(cola)), cola), 2500) * np.linspace(1, 0.2, len(pos))
    y = x.copy(); y[k0:] = 0; y[k0:k0 + len(frena)] = frena; return y

def groove_marca(d):
    """Groove retro del cierre (igual que en El pianista)."""
    sys.path.insert(0, os.path.join(ROOT, "..", "pianista", "scripts"))
    b = 60 / 96; bar = 4 * b; m = int(d * SR); out = np.zeros(m); g = np.random.default_rng(96)
    def put(t, sig, v): M.put(out, t, sig, v)
    L = int(0.3 * SR); tt = np.arange(L) / SR
    kick = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-tt / 0.025)) / SR) * np.exp(-tt / 0.13)
    sn = M.lp(g.standard_normal(L), 3500) * np.exp(-tt / 0.07) * 0.6 + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / 0.04) * 0.4
    hn = g.standard_normal(int(0.05 * SR)); hat = (hn - M.lp(hn, 6000)) * np.exp(-np.arange(len(hn)) / (0.012 * SR))
    def bajo(nn, dd):
        Mm = int(dd * SR); t_ = np.arange(Mm) / SR; f = M.mi(nn)
        y = sum(np.sin(2 * np.pi * f * k * t_) / k for k in range(1, 7))
        return M.lp(y, 700) * np.exp(-t_ / 0.6) * np.minimum(1, t_ / 0.01) * np.minimum(1, (dd - t_) / 0.03)
    def pad(notas, dd):
        Mm = int(dd * SR); t_ = np.arange(Mm) / SR; y = np.zeros(Mm)
        for nn in notas:
            for det in (-0.12, 0.12):
                f = M.mi(nn + det); y += sum(np.sin(2 * np.pi * f * k * t_) / k for k in range(1, 6))
        return M.lp(y, 1500) * np.minimum(1, t_ / 0.5) * np.minimum(1, (dd - t_) / 0.4) / len(notas)
    prog = [(38, [62, 66, 69]), (35, [59, 62, 66]), (31, [59, 62, 67]), (33, [61, 64, 69])]
    fin_d = d - 3.2; nb = int(fin_d / bar) + 1
    for bi in range(nb):
        t0 = bi * bar
        if t0 >= fin_d: break
        root, ch = prog[bi % 4]; dd = min(bar, fin_d - t0)
        put(t0, pad(ch, dd), 0.16)
        for off, ln in ((0, 1.5), (1.5, 0.5), (2, 1.5), (3.5, 0.5)):
            if off * b < dd: put(t0 + off * b, bajo(root + (12 if off == 3.5 else 0), ln * b * 0.95), 0.32)
        for bt in range(4):
            if bt * b >= dd: break
            if bt in (0, 2): put(t0 + bt * b, kick, 0.5)
            if bt == 2: put(t0 + 2.5 * b, kick, 0.25)
            if bt in (1, 3): put(t0 + bt * b, sn, 0.22)
            put(t0 + bt * b, hat, 0.10); put(t0 + (bt + 0.5) * b, hat, 0.06)
    put(fin_d, pad([50, 57, 62, 66, 69], 3.2), 0.22); put(fin_d, bajo(38, 3.0), 0.3); put(fin_d, kick, 0.4)
    out[:int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))
    return out

Dm = [(38, [53, 57, 60, 64]), (43, [53, 55, 59, 62]), (36, [52, 55, 59, 62]), (45, [55, 57, 61, 64])]     # Dm9 G13 Cmaj7 A7
Fm = [(41, [56, 60, 63, 67]), (46, [56, 58, 62, 65]), (39, [55, 58, 62, 65]), (48, [58, 60, 64, 67])]
def seccion(buf, a, b, sig, v=1.0, fi=0.05, fo=0.3):
    d = b - a; x = sig[:int(d * SR)].copy(); m = len(x)
    if fi: x[:int(fi * SR)] *= np.linspace(0, 1, int(fi * SR))
    if fo: k = int(min(fo, d / 3) * SR); x[-k:] *= np.linspace(1, 0, k)
    add(buf, a, x, v)

MUS = A("assets", "musica", "jamendo")
def pista(nombre, ss, d):
    """Trozo de una pista real, con ganancia fija para que todas queden al mismo nivel (RMS -20 dBFS)."""
    x = leer(os.path.join(MUS, nombre + ".mp3"), ss, d + 0.1)
    r = np.sqrt(np.mean(x ** 2)) + 1e-9
    return x * (10 ** (-20 / 20) / r)
def riser(d=1.8):
    """Subida suave (ruido filtrado + tono que sube) que termina justo en el corte."""
    m = int(d * SR); t = np.arange(m) / SR; p = t / d
    ruido = M.bp(np.random.default_rng(11).standard_normal(m), 900, 7000) * p ** 2.2
    tono = np.sin(2 * np.pi * np.cumsum(180 + 520 * p ** 2) / SR) * p ** 2.5 * 0.35
    x = (ruido * 0.6 + tono) * np.minimum(1, (d - t) / 0.03)
    return x / np.abs(x).max() * 10 ** (-27 / 20)
def golpe_grave():
    m = int(0.9 * SR); t = np.arange(m) / SR
    x = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.35)
    return x * 10 ** (-20 / 20)

# tramos de música: (inicio, fin, pista, desde qué segundo de la pista)
TRAMOS_MUS = [
    (0.0, V(25.08), "109284_05", 40.0),                 # gancho: cuarteto con pulso
    (V(25.08), V(57.18), "109284_02", 30.0),            # qué es: se corta en seco en "el tempo"
    (G(57.85) + 0.4, G(69.80) + 0.3, "153097_02", 10.0),  # dónde verla y canal: trío tranquilo
    (G(69.80) + 0.3, G(116.30) + 0.3, "114064_02", 20.0), # la historia detrás: balada
    (G(116.30) + 0.3, V(152.98), "109284_03", 40.0),    # spoilers / Parker: modal, oscuro
    (V(152.98), V(173.70), "153097_01", 30.0),          # concierto final: se corta en seco cuando Fletcher sonríe
    (V(175.71) - 0.3, V(186.56), "114064_06", 20.0),    # ¿final feliz?: balada lenta
    (V(186.56), G(223.90) + 0.3, "477772_01", 10.0),    # datos 1-3
    (G(223.90) + 0.3, G(266.20) + 0.3, "355218_01", 20.0),  # datos 4-6
    (G(266.20) + 0.3, TS + 0.2, "109284_04", 40.0),     # dato 7 y cierre
]

def claqueta():
    """Claqueta que se cierra, sutil: chasquido de madera (dos placas) con un poco de cuerpo."""
    m = int(0.09 * SR); t = np.arange(m) / SR; r = np.random.default_rng(21); x = np.zeros(m)
    for t0, amp in ((0.0, 0.35), (0.006, 1.0)):            # roce y golpe de la placa
        i = int(t0 * SR); L = m - i; tt = t[:L]
        x[i:] += M.bp(r.standard_normal(L), 1200, 5500) * np.exp(-tt / 0.005) * amp
    x += np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.012) * 0.35 + np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.02) * 0.4
    return x / np.abs(x).max() * 10 ** (-21 / 20)
def caja_registradora():
    """'Ka-ching': mecánica de la caja (clics y cajón) y la campanilla."""
    m = int(1.3 * SR); t = np.arange(m) / SR; r = np.random.default_rng(31); x = np.zeros(m)
    for t0, amp in ((0.0, 0.5), (0.05, 0.4), (0.10, 0.6)):  # teclas / palanca
        i = int(t0 * SR); L = int(0.03 * SR)
        x[i:i + L] += M.bp(r.standard_normal(L), 900, 4000) * np.exp(-np.arange(L) / (0.004 * SR)) * amp
    i = int(0.16 * SR); L = int(0.25 * SR)                    # cajón que sale
    x[i:i + L] += M.bp(r.standard_normal(L), 300, 2500) * np.exp(-np.arange(L) / (0.08 * SR)) * 0.25
    i = int(0.2 * SR); tb = t[:m - i]                          # campanilla
    bell = sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb / d) for f, a, d in ((2093, 1.0, 0.45), (2637, 0.6, 0.35), (4186, 0.35, 0.2), (5274, 0.2, 0.12)))
    x[i:] += bell * 0.6
    return x / np.abs(x).max() * 10 ** (-21 / 20)
def premio(corto=False):
    """Destello de premio: arpegio brillante tipo celesta, suave."""
    notas = (84, 88, 91, 96) if not corto else (88, 96)
    m = int(1.8 * SR); x = np.zeros(m)
    for k, nn in enumerate(notas):
        f = M.mi(nn); i = int(k * 0.07 * SR); tb = np.arange(m - i) / SR
        x[i:] += (np.sin(2 * np.pi * f * tb) + 0.3 * np.sin(2 * np.pi * 2 * f * tb)) * np.exp(-tb / 0.6) * np.minimum(1, tb / 0.002)
    sh = M.hp(np.random.default_rng(41).standard_normal(m), 7000) * np.exp(-np.arange(m) / (0.5 * SR)) * 0.15
    x = M.reverb(x + sh, 1.5, 0.35)
    return x / np.abs(x).max() * 10 ** ((-22 if not corto else -25) / 20)

# cortes de música en remates: (desde, hasta) la música calla en seco y después sigue
CORTES_MUS = [(V(20.02), V(20.52)),          # "...te la cuenta... mal."
              (V(219.74), V(221.0))]         # la cachetada

def audio():
    vz = leer(VZ); voice = np.zeros(n)
    cortes = sorted([0.0] + [c for c, g in GAPS] + list(CUTV) + [LV + 1])
    for a_, b_ in zip(cortes[:-1], cortes[1:]):
        if a_ == CUTV[0]: continue                  # se elimina el tropiezo
        add(voice, V(a_), vz[int(a_ * SR):int(b_ * SR)])
    vs = leer(A("audio", "voz_limpia_sin_exp.wav"))      # "cabeza": la "a" final es suave, el expansor se la comía
    p0, p1 = 135.80, 136.45; k = int(0.03 * SR); i0 = int(V(p0) * SR)
    pat = vs[int(p0 * SR):int(p1 * SR)].copy(); m = len(pat)
    w = np.ones(m); w[:k] = np.linspace(0, 1, k); w[-k:] = np.linspace(1, 0, k)
    voice[i0:i0 + m] = voice[i0:i0 + m] * (1 - w) + pat * w
    mus = np.zeros(n); sfx = np.zeros(n)
    X = 0.8                                              # fundido cruzado entre tramos
    for a_, b_, nom, ss in TRAMOS_MUS:
        t0 = max(0.0, a_ - X / 2); d = (b_ + X / 2) - t0
        x = pista(nom, ss, d)[:int(d * SR)]; k = int(X * SR)
        seco = b_ in (V(57.18), V(173.70))          # final en seco (remate)
        if seco: d = b_ - t0; x = x[:int(d * SR)]
        x[:k] *= np.linspace(0, 1, k) if t0 > 0 else 1
        kf = int(0.02 * SR) if seco else k; x[-kf:] *= np.linspace(1, 0, kf)
        add(mus, t0, x)
    for a_, b_ in CORTES_MUS:                       # silencio en seco y la música sigue
        i0, i1 = int(a_ * SR), int(b_ * SR); r = int(0.015 * SR)
        mus[i0:i1] = 0; mus[i0 - r:i0] *= np.linspace(1, 0, r); mus[i1:i1 + int(0.12 * SR)] *= np.linspace(0, 1, int(0.12 * SR))
    mus = tape_stop(mus, TS - 0.05)
    add(mus, TS, groove_marca(DUR - TS) * 0.7)
    # ---- efectos: pocos y suaves
    for t in (V(25.08), G(69.80) + 0.05, G(116.30) + 0.05, V(186.56), G(266.20) + 0.05):
        add(sfx, t - 1.8, riser())
    for t in (V(25.08), G(116.30) + 0.05): add(sfx, t, golpe_grave())
    add(sfx, V(219.74), cachetada() * 0.35)
    tt = [a_ for a_, b_, *r in SLAMS]                # textos que entran: claqueta
    pr = []                                           # premios: destello
    for t0, tipo, src, o in P:
        if tipo in ("num", "palabra", "seccion", "spoiler", "donde", "lalaland", "tachado"): tt.append(t0 + 0.05)
        if tipo == "num": tt.append(t0 + 0.45)
        if tipo == "tachado": tt.append(o["t2"])
        if tipo == "donde": tt += [V(59.10), V(60.2)]
        if tipo == "lalaland": tt.append(V(259.54))
        if tipo == "sundance": tt.append(t0 + 0.05); pr.append((o["t1"], False))
        if tipo == "oscar3": pr.append((V(10.86), False)); tt.append(V(11.30))
        if tipo == "oscars": pr += [(o["t0"], False), (o["t1"], True), (o["t2"] + 0.3, True)]
        if "cap" in o and "PRESUPUESTO" not in o["cap"][0]: tt.append(o["cap"][1])
    ct = claqueta()
    for t in sorted(set(round(x, 3) for x in tt)): add(sfx, t, ct)
    for t, c in pr: add(sfx, t, ct)                  # premios: también claqueta
    add(sfx, V(5.3), caja_registradora())             # "con un presupuesto..."
    cl = clic()
    for t0, tipo, src, o in P:
        if tipo in ("film", "arch"): add(sfx, t0, cl)
    add(sfx, TS - 0.08, sfx_vhs(SR) * 1.8)
    add(sfx, marca.T["clic_sub"], clic() * 2.0); add(sfx, marca.T["clic_like"], clic() * 2.0)
    venv = M.lp(np.abs(voice), 5); duck = 1 - 0.6 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
    bed = np.ones(n) * 0.13; bed[int(TS * SR):] = 0.75  # música de fondo baja; la marca, como en El pianista
    mix = voice * 10 ** (VGAIN / 20) + mus * duck * bed + sfx * 1.6   # voz: ganancia fija (la misma de las tomas)
    fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.05 * SR); mix[:fi] *= np.linspace(0, 1, fi)
    tmp = A("render", "mix_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.astype(np.float64).tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
    wav = A("render", "mix.wav")      # ganancia fija hasta -15 LUFS + limitador (sin normalización dinámica)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-15.0 - I:.2f}dB,alimiter=limit=0.79:attack=5:release=60:level=false", wav])
    np.save(A("render", "stems.npy"), np.stack([voice * 10 ** (VGAIN / 20), mus * duck * bed, sfx * 1.6]).astype(np.float32)[:, ::8])
    return wav

def chequeo():
    usados = [s for t, tipo, s, o in P if tipo in ("film", "arch", "stock", "cam", "tr")]
    rep = sorted({k for k in usados if usados.count(k) > 1}); print("repetidos:", rep)
    print("faltan:", [s for t, tipo, s, o in P if tipo in ("film", "arch") and not ruta(s)])
    durs = [(round(P[j][0], 1), P[j][1], P[j][2], round(STARTS[j + 1] - P[j][0], 2)) for j in range(len(P))]
    print("planos <1.5 s o >4.5 s:", [d for d in durs if (d[3] < 1.5 or d[3] > 4.5) and d[1] not in BRAND])
    print("planos:", len(P), "duración:", round(DUR, 1))

if __name__ == "__main__":
    os.makedirs(A("render"), exist_ok=True); chequeo()
    if "--chequeo" in sys.argv: sys.exit()
    if "--sheet" in sys.argv:
        ims = [Image.fromarray(frame(int((P[j][0] + min(1.2, (STARTS[j + 1] - P[j][0]) * 0.7)) * FPS))).resize((320, 180)) for j in range(len(P))]
        cols = 8; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGB", (320 * cols, 180 * rows))
        for k, im in enumerate(ims):
            sh.paste(im, ((k % cols) * 320, (k // cols) * 180)); ImageDraw.Draw(sh).text(((k % cols) * 320 + 6, (k // cols) * 180 + 4), f"{P[k][0]:.1f} {P[k][2] or P[k][1]}", fill=(255, 255, 0))
        sh.save(A("render", "sheet.jpg")); print("sheet ok"); sys.exit()
    if "--audio" in sys.argv: print(audio()); sys.exit()
    if "--chunk" in sys.argv:
        k = sys.argv.index("--chunk"); ci, cn = int(sys.argv[k + 1]), int(sys.argv[k + 2])
        nfr = int(DUR * FPS); a, b = nfr * ci // cn, nfr * (ci + 1) // cn
        out = A("render", f"p{cn}_{ci:02d}.mp4")
        pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(a, b):
            pr.stdin.write(frame(i).tobytes())
            if (i - a) % 300 == 0: print(ci, f"{i / FPS:.0f}s", flush=True)
        pr.stdin.close(); pr.wait(); print("OK", out); sys.exit()
