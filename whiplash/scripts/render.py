"""Whiplash (Videoclub 64) - video largo completo.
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
VZ = A("audio", "voz_ed_bruta.wav")
LV = dur(VZ)
T0 = 0.5
# silencios narrativos: (instante de la voz, segundos agregados)
GAPS = [(2.45, 0.5), (20.45, 0.7), (25.62, 0.8), (57.85, 1.0), (69.80, 1.0), (116.30, 1.0), (136.10, 0.6),
        (175.85, 1.0), (186.70, 0.8), (201.45, 0.4), (213.82, 0.3), (223.90, 0.3), (235.62, 0.3), (247.55, 0.5),
        (266.20, 0.8), (297.25, 0.8)]
def V(t): return T0 + t + sum(g for c, g in GAPS if t >= c)
def G(c): return T0 + c + sum(g for cc, g in GAPS if cc < c)
CAM = json.load(open(A("audio", "cam_offsets.json")))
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
    (V(15.12), "stock", "mk_50307", dict(look="bn", ss=6.0)),                    # historia de jazz de 1937
    (V(17.82), "film", "037", dict(look="ambar")),                               # que la película te cuenta... mal
    (V(20.52), "stock", "mk_3264", dict(look="ambar", ss=2.0)),                  # al final te digo por qué
    (V(21.90), "titulo", "001", {}),                                             # Hoy... analizamos WHIPLASH
    # ---------------- qué es
    (V(25.72), "film", "035", dict(look="ambar", cap=("ANDREW, 19 AÑOS", V(28.0)))),
    (V(28.60), "film", "059", dict(look="ambar")),                               # mejor conservatorio
    (V(31.62), "arch", "buddy_rich", dict(cap=("BUDDY RICH", V(32.82)))),
    (V(33.68), "film", "014", dict(look="ambar", cap=("TERENCE FLETCHER", V(34.64)))),
    (V(35.68), "film", "009", dict(look="ambar")),
    (V(38.16), "film", "029", dict(look="ambar")),                               # no enseña
    (V(39.50), "film", "063", dict(look="rojo")),                                # te humilla
    (V(40.52), "film", "041", dict(look="rojo")),                                # te grita
    (V(41.34), "film", "072", dict(look="rojo")),                                # te tira sillas
    (V(42.76), "film", "024", dict(look="ambar")),                               # profesor que lo va a llevar
    (V(46.98), "film", "019", dict(look="sangre")),                              # o un tipo que lo va a destruir
    (V(50.42), "film", "073", dict(look="ambar")),                               # música tranquila
    (V(52.60), "film", "048", dict(look="frio")),                                # thriller
    (V(54.32), "film", "016", dict(look="ambar")),                               # cada ensayo una pelea
    (V(56.40), "film", "004", dict(look="ambar")),                               # el arma es el tempo
    # ---------------- dónde verla + canal
    (G(57.85) + 0.05, "donde", None, {}),
    (V(62.62), "logo", None, {}),
    (V(66.30), "film", "045", dict(look="noche")),                               # joyitas del cine (marquesina)
    # ---------------- la historia detrás
    (G(69.80) + 0.05, "seccion", None, dict(txt="LA HISTORIA DETRÁS")),
    (V(71.24), "stock", "mk_41678", dict(look="bn", ss=2.0)),                                  # experiencia real
    (V(73.84), "arch", "chazelle", dict(cap=("DAMIEN CHAZELLE", V(74.04)))),
    (V(75.50), "stock", "mk_3280", dict(look="bn", ss=1.0)),                     # batería en la banda del colegio
    (V(77.58), "film", "039", dict(look="sangre")),                              # su director lo aterraba
    (V(79.22), "stock", "mk_42799", dict(look="bn", ss=1.0)),                    # nunca lo golpearon
    (V(81.62), "film", "021", dict(look="ambar")),                               # miedo en cada ensayo
    (V(83.16), "stock", "mk_44136", dict(look="bn", ss=2.0)),                    # equivocarse en un compás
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
    (V(129.68), "stock", "mk_50337", dict(look="bn", ss=2.0)),                   # se equivocó en un solo
    (V(132.14), "arch", "jo_jones", dict(cap=("JO JONES", V(133.1)))),
    (V(134.50), "film", "030", dict(look="ambar")),                              # platillo a la cabeza
    (V(136.18), "stock", "mk_664", dict(look="bn", ss=3.0)),                     # se fue humillado
    (V(138.26), "stock", "mk_43744", dict(look="bn", ss=6.0)),                   # practicó como loco
    (V(140.38), "stock", "mk_650", dict(look="bn", ss=4.0)),                     # leyenda
    (V(142.20), "film", "023", dict(look="sangre")),                             # para Fletcher esa es la prueba
    (V(145.26), "film", "015", dict(look="ambar")),                              # tortura a todos sus estudiantes
    (V(147.82), "film", "070", dict(look="ambar")),                              # la nueva estrella del jazz
    (V(150.70), "film", "032", dict(look="ambar")),
    (V(152.98), "film", "003", dict(look="sangre")),                             # te hace dudar
    (V(155.16), "film", "060", dict(look="noche")),                              # el concierto final
    (V(157.94), "film", "049", dict(look="rojo")),                               # una trampa delante del público
    (V(159.76), "film", "066", dict(look="ambar")),                              # sale destruido
    (V(161.70), "film", "018", dict(look="frio")),                               # y vuelve
    (V(162.90), "film", "027", dict(look="ambar")),                              # se sienta, interrumpe
    (V(165.30), "film", "033", dict(look="rojo")),                               # arranca Caravan
    (V(168.14), "stock", "mk_51841", dict(look="rojo", ss=2.0)),                 # casi 10 minutos
    (V(170.36), "stock", "mk_442", dict(look="ambar", ss=3.0)),                  # solo ellos dos
    (V(172.82), "film", "071", dict(look="ambar")),
    (V(173.70), "film", "042", dict(look="ambar")),                              # Fletcher sonríe
    # ---------------- ¿final feliz?
    (V(175.71) - 0.05, "cam", "cam3_final_feliz", {}),
    (V(177.34), "stock", "mk_41315", dict(look="ambar", ss=3.0)),                # consiguió lo que quería
    (V(179.68), "film", "008", dict(look="ambar")),                              # su novia
    (V(181.62), "film", "012", dict(look="ambar")),                              # su familia
    (V(183.20), "film", "074", dict(look="noche")),                              # te deja la pregunta
    # ---------------- 7 datos
    (V(186.56) - 0.05, "cam", "cam4_datos", {}),
    (V(189.52), "num", None, dict(n="1", linea="20 DÍAS DE RODAJE")),
    (V(193.12), "stock", "mk_42797", dict(look="ambar", ss=0.5)),                # jornadas de 14 horas
    (V(194.98), "film", "058", dict(look="ambar")),                              # Chazelle no decía corten
    (V(198.42), "stock", "mk_51840", dict(look="ambar", ss=2.0)),                # hasta agotarse
    (G(201.45) + 0.05, "num", None, dict(n="2", linea="LA SANGRE ES REAL")),
    (V(204.30), "stock", "mk_44135", dict(look="ambar", ss=4.0)),                # toca desde los 15
    (V(206.36), "stock", "mk_42788", dict(look="ambar", ss=2.0)),                # él mismo tocó
    (V(207.94), "stock", "mk_42793", dict(look="rojo", ss=1.0)),                 # ampollas
    (V(210.74), "film", "025", dict(look="sangre")),                             # la sangre es suya
    (G(213.82) + 0.05, "num", None, dict(n="3", linea="LA CACHETADA ES REAL")),
    (V(216.58), "stock", "mk_50334", dict(look="ambar", ss=2.0)),                              # solo hacía el gesto
    (V(219.74), "palabra", None, dict(txt="¡PAF!", col="rojo")),                 # le pegó de verdad
    (V(221.64), "stock", "mk_50313", dict(look="ambar", ss=2.0)),                              # la toma que quedó
    (G(223.90) + 0.05, "num", None, dict(n="4", linea="EL PÚBLICO ERAN SILLAS")),
    (V(227.88), "stock", "mk_646", dict(look="bn", ss=4.0)),                              # no había plata para extras
    (V(230.18), "sillas", None, {}),                                             # sillas con poleras blancas
    (V(234.06), "film", "005", dict(look="ambar")),                              # fíjate cuando la veas
    (G(235.62) + 0.05, "num", None, dict(n="5", linea="EL CHOQUE TIENE HISTORIA")),
    (V(238.56), "stock", "mk_42783", dict(look="frio", ss=2.0)),                 # el director tuvo un accidente
    (V(242.84), "palabra", None, dict(txt="UNA SOLA TOMA", col="blanco")),       # el choque en una sola toma
    (G(247.55) + 0.05, "num", None, dict(n="6", linea="LOS TRES OSCAR")),
    (V(250.42), "oscars", None, dict(t0=V(250.6), t1=V(253.14), t2=V(254.58))),               # montaje y mezcla de sonido
    (V(256.98), "lalaland", None, {}),
    (V(260.18), "stock", "mk_50329", dict(look="ambar", ss=1.0)),                # podríamos desmenuzarla
    (V(263.84), "stock", "mk_3283", dict(look="bn", ss=3.0)),                    # el último dato
    (G(266.20) + 0.05, "num", None, dict(n="7", linea="LA HISTORIA DE PARKER")),
    (V(269.36), "tachado", None, dict(t1=V(270.42), t2=V(273.62))),              # a la cabeza -> a los pies
    (V(274.46), "stock", "mk_427", dict(look="rojo", ss=5.0)),                   # bájate del escenario
    (V(276.48), "stock", "mk_44128", dict(look="bn", ss=3.0)),                   # una humillación
    (V(278.56), "stock", "mk_50336", dict(look="bn", ss=2.0)),                   # nadie trató de herirlo
    (V(280.52), "stock", "mk_472", dict(look="ambar", ss=4.0)),                              # la película exagera
    (V(282.74), "stock", "mk_51836", dict(look="rojo", ss=2.0)),                               # necesita que sea violenta
    (V(285.04), "stock", "mk_43763", dict(look="rojo", ss=4.0)),                              # justificar todo lo que hace
    (V(287.32), "stock", "mk_43761", dict(look="ambar", ss=3.0)),                             # se cree su propia leyenda
    (V(289.84), "stock", "mk_50335", dict(look="ambar", ss=2.0)),                # ¿te la creíste?
    (V(292.02), "stock", "mk_51835", dict(look="ambar", ss=2.0)),                             # el precio de ser grande
    (V(294.50), "stock", "mk_51845", dict(look="rojo", ss=3.0)),                 # hasta el último golpe
    # ---------------- marca Videoclub 64
    (TS, "turno", None, {}),
    (V(CAM["cam6_genio"]) - 0.05, "cam", "cam6_genio", {}),
    (V(301.60), "pregunta", None, {}),
    (V(304.32), "cintas", None, {}),
    (V(308.40), "suscribir", None, {}),
    (V(311.80), "semana", None, {}),
    (V(314.20), "final", None, {}),
]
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
    (V(135.52), V(136.18), "A LA CABEZA", "rojo", 170),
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
    def __init__(self, path, ss, n, vertical=False):
        vf = ("scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30" if not vertical else
              "split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:2,eq=brightness=-0.12[bg];"
              "[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,fps=30")
        self.pr = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{ss:.3f}", "-i", path, "-vf", vf, "-frames:v", str(n + 2),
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
        a1 = golpe(tn, t0 + 0.1); a2 = golpe(tn, V(59.10)); a3 = golpe(tn, V(59.84))
        items += [("DÓNDE VERLA", anton(150), BLANCO, W / 2, H * 0.30, a1, "ms"),
                  ("MÉXICO", anton(92), AMBAR, W / 2 - 60, H * 0.52, a2, "rs"),
                  ("PRIME VIDEO · CANALES SONY ONE O HOWDY", bebas(70), BLANCO, W / 2 - 20, H * 0.52 - 4, a2, "ls"),
                  ("CHILE", anton(92), AMBAR, W / 2 - 60, H * 0.68, a3, "rs"),
                  ("PRIME VIDEO · CANAL SONY ONE", bebas(70), BLANCO, W / 2 - 20, H * 0.68 - 4, a3, "ls")]
        rgb = sobre(rgb, dibujar(lambda d: barra(d, W / 2 - 300, H * 0.30 + 24, 600, a1)))
    elif tipo == "logo":
        rgb = logo_frame(tn - t0, t1 - t0, cy=0.44, ancho=860)
        items.append(("JOYITAS DEL CINE, CADA SEMANA", bebas(78), BLANCO, W / 2, H * 0.44 + 330, golpe(tn, V(66.0) - 0.4), "ms"))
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
        rgb = fondo_card((0.03, 0.025, 0.07))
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

def slam_items(tn):
    out = []
    for a, b, s, c, sz in SLAMS:
        if a <= tn < b:
            sz = ajustar(s, sz, W - 160); out.append((s, anton(sz), COL[c], W / 2, H / 2 + sz * 0.38, 1.0, "ms"))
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
        elif tipo in ("stock", "cam"):
            base = clip_frame(j, tn)
            rgb = LOOKS["cam"](base) if tipo == "cam" else LOOKS[o.get("look", "ambar")](base)
        else:
            rgb, items = tarjeta(tipo, tn, t0, t1, o, i)
        its, al = rotulo(o, tn)
        if its:
            rgb = sobre(rgb, dibujar(lambda d: barra(d, 110, H - 160, 90, al)))
            items += its
        sl = slam_items(tn)
        if sl: rgb = rgb * 0.45; items += sl            # la imagen se oscurece mientras está la palabra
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

def audio():
    vz = leer(VZ); voice = np.zeros(n)
    cortes = [0.0] + [c for c, g in GAPS] + [LV + 1]
    for a_, b_ in zip(cortes[:-1], cortes[1:]): add(voice, V(a_), vz[int(a_ * SR):int(b_ * SR)])
    mus = np.zeros(n); sfx = np.zeros(n)
    # ---- gancho: latido + golpes; el groove entra con "lo más loco" y se corta en seco en "mal."
    add(mus, 0.05, M.snare(0.9) + M.kick(0.8))
    add(mus, V(1.64), M.rimshot(0.7) + M.kick(0.7))
    seccion(mus, V(2.68), V(12.0), M.latido(10, 66, 0.8), 0.8, 0.5, 0.2)
    for t in (V(10.86), V(11.30)): add(mus, t, M.kick(0.9) + M.snare(0.5))
    add(mus, V(11.30), M.crash(0.35, 2.5))
    seccion(mus, V(12.02), V(20.02), M.swing(9, 176, Dm, bajo_v=0.55, piano_v=0.18, ride_v=0.32), 0.65, 0.2, 0.0)
    add(mus, V(16.30), M.kick(0.9) + M.crash(0.3, 2.0))
    add(mus, V(17.6), M.redoble(V(20.0) - V(17.6), 0.7))
    add(mus, V(20.02), M.snare(1.0) + M.kick(1.0))                     # "mal." -> silencio
    for k in range(3): add(mus, V(20.6) + k * 0.42, M.ride(0.25))
    add(mus, V(23.9), M.redoble(V(25.08) - V(23.9), 0.8))
    add(mus, V(25.08), M.crash(0.5, 3.5) + M.kick(1.0))               # WHIPLASH
    # ---- qué es: swing rápido con contrabajo y piano; acentos en humilla/grita/sillas; se corta en "el tempo"
    seccion(mus, V(25.72) - 0.3, V(57.18), M.swing(34, 224, Dm, bajo_v=0.6, piano_v=0.2, ride_v=0.34, fill_final=False), 0.6, 0.6, 0.0)
    for t in (V(39.66), V(40.80)): add(mus, t - 0.06, M.snare(0.5) + M.kick(0.6))
    add(mus, V(41.48) - 0.06, M.snare(0.5) + M.kick(0.7) + M.crash(0.15, 2.0))
    add(mus, V(53.70), M.kick(0.9) + M.tom(40, 0.8))
    add(mus, V(57.18), M.snare(1.0) + M.kick(1.0))
    for k in range(4): add(mus, V(57.5) + k * 60 / 112, M.metronomo(0.9, k == 0))
    # ---- dónde verla / canal: bajo y hi-hat livianos
    hh = np.zeros(int(13 * SR))
    for k in range(int(13 / (60 / 128 / 2))):
        add(hh, k * 60 / 128 / 2, M.hihat(0.25 if k % 2 else 0.4))
        if k % 4 == 0: add(hh, k * 60 / 128 / 2, M.bajo([38, 38, 41, 43][(k // 8) % 4] - 12, 0.4, 0.5))
    seccion(mus, G(57.85) + 0.3, V(69.8) + 0.3, hh, 0.8, 0.3, 0.6)
    # ---- la historia detrás: escobillas + piano (cool jazz), crece con Sundance
    seccion(mus, G(69.80) + 0.05, V(100.4), M.swing(33, 132, Fm, escobillas=True, bajo_v=0.5, piano_v=0.24), 0.65, 0.3, 0.6)
    add(mus, G(69.80) + 0.05, M.kick(0.8) + M.crash(0.25, 2.5))
    add(mus, V(100.42), M.crash(0.3, 3.0) + M.kick(0.7))
    seccion(mus, V(100.42), G(116.30) + 0.05, M.swing(18, 168, Dm, bajo_v=0.55, piano_v=0.22, ride_v=0.3), 0.65, 0.1, 0.4)
    for t in (V(103.18), V(114.44), V(115.58)): add(mus, t, M.kick(0.8) + M.crash(0.25, 2.0))
    # ---- spoilers: tensión (toms + drone), platillo a la cabeza, Parker
    add(mus, G(116.30) + 0.05, M.kick(1.0) + M.tom(36, 0.9))
    seccion(mus, G(116.30) + 0.05, V(135.52), M.drone(V(135.52) - G(116.3), [26, 33, 38], 0.5, 0.09), 1.0, 1.0, 0.1)
    tp = np.zeros(int(20 * SR))
    for k in range(int(20 / 0.94)): add(tp, k * 0.94, M.tom(40, 0.5) + (M.kick(0.4) if k % 2 == 0 else 0))
    seccion(mus, V(120.38), V(135.52), tp, 0.7, 1.0, 0.1)
    add(mus, V(127.46), M.drone(5, [50, 57, 62], 0.12))
    add(mus, V(135.52), M.crash(0.9, 4.0) + M.snare(0.9) + M.kick(1.0))          # el platillo
    seccion(mus, V(136.18), V(152.6), M.swing(17, 96, Fm, escobillas=True, bajo_v=0.55, piano_v=0.15), 0.65, 0.6, 0.6)
    # concierto final: solo que acelera hasta "solo ellos dos", sonrisa: platillo que queda sonando
    seccion(mus, V(152.98), V(172.82), M.solo_bateria(V(172.82) - V(152.98), 130, 330, 1.0), 1.0, 0.5, 0.05)
    add(mus, V(166.40), M.crash(0.5, 3.0) + M.kick(1.0))
    add(mus, V(172.82), M.snare(1.0) + M.kick(1.0) + M.crash(0.8, 5.0))
    # ---- ¿final feliz?: piano menor, espacioso
    for d0, ch in ((0.0, [50, 57, 60, 65]), (2.8, [46, 53, 57, 62]), (5.6, [43, 50, 55, 58]), (8.2, [45, 52, 55, 61])):
        add(mus, V(175.98) + d0, M.reverb(M.acorde(ch, 3.6, 0.35, 0.9), 1.6, 0.35))
    # ---- datos: cada uno con su color
    add(mus, V(186.80), M.redoble(V(189.52) - V(186.80), 0.6))
    add(mus, V(189.52), M.kick(1.0) + M.crash(0.35, 2.5))
    met = np.zeros(int(12 * SR))                                       # 1: metrónomo implacable + hi-hat
    for k in range(int(12 / (60 / 184 / 2))):
        add(met, k * 60 / 184 / 2, M.hihat(0.3) if k % 2 else M.metronomo(0.6, k % 8 == 0) + M.hihat(0.2))
    seccion(mus, V(189.52), G(201.45), met, 0.8, 0.1, 0.4)
    add(mus, G(201.45) + 0.05, M.kick(1.0) + M.tom(43, 0.9))          # 2: toms pesados
    tt = np.zeros(int(13 * SR))
    for k in range(int(13 / (60 / 104 / 2))):
        add(tt, k * 60 / 104 / 2, M.tom([45, 43, 40, 36][k % 4], 0.45 if k % 2 else 0.6) + (M.kick(0.5) if k % 4 == 0 else 0))
    seccion(mus, G(201.45) + 0.05, G(213.82), tt, 0.85, 0.1, 0.4)
    add(mus, G(213.82) + 0.05, M.kick(1.0) + M.snare(0.6))           # 3: casi silencio, cachetada
    add(mus, V(214.94), M.drone(V(219.7) - V(214.94), [33, 40], 0.3))
    add(sfx, V(219.74), cachetada())
    seccion(mus, V(221.64), G(223.90), M.swing(3, 180, Dm, bajo_v=0.5, ride_v=0.28), 0.8, 0.2, 0.3)
    add(mus, G(223.90) + 0.05, M.kick(0.9) + M.crash(0.2, 2.0))       # 4: sala vacía: notas sueltas con eco
    for k, nn in enumerate([69, 64, 72, 67, 76, 71, 74, 62]):
        t = V(225.0) + k * 1.25
        if t < G(235.62) - 0.5: add(mus, t, M.reverb(M.nota(nn, 2.0, 0.12, 1.3), 2.2, 0.6))
    add(mus, G(235.62) + 0.05, M.kick(1.0) + M.tom(38, 0.8))          # 5: el choque: drone grave + tic
    seccion(mus, G(235.62) + 0.05, G(247.55), M.drone(12, [26, 31], 0.55, 0.2), 1.0, 0.3, 0.6)
    for k in range(int((V(242.8) - V(238.5)) / 0.5)): add(mus, V(238.5) + k * 0.5, M.metronomo(0.35))
    add(mus, V(242.84), M.kick(1.0) + M.crash(0.5, 3.0) + M.snare(0.7))
    add(mus, G(247.55) + 0.05, M.kick(1.0) + M.crash(0.4, 2.0))       # 6: los Oscar: swing brillante
    seccion(mus, G(247.55) + 0.05, V(256.98), M.swing(10, 208, Dm, bajo_v=0.6, piano_v=0.28, ride_v=0.33), 0.65, 0.1, 0.3)
    for t in (V(251.66), V(253.80), V(255.78)): add(mus, t, M.kick(0.8) + M.crash(0.2, 1.5))
    vals = np.zeros(int(8 * SR))                                       # La La Land: vals juguetón
    for k in range(int(8 / (60 / 150))):
        bt = k % 3; root = [50, 55, 52, 45][(k // 3) % 4]
        add(vals, k * 60 / 150, M.nota(root - 12, 0.6, 0.25) if bt == 0 else M.acorde([root + 12, root + 16, root + 19], 0.35, 0.18, 1.2, 0.0))
    seccion(mus, V(256.98), V(263.70), vals, 0.9, 0.1, 0.5)
    add(mus, V(263.84), M.redoble(V(266.2) - V(263.84), 0.7))
    add(mus, G(266.20) + 0.05, M.kick(1.0) + M.crash(0.45, 3.0))     # 7: platillo al suelo, cierre que crece
    add(sfx, V(273.12), platillo_suelo() * 0.5)
    seccion(mus, V(274.46), V(287.20), M.swing(13, 120, Fm, escobillas=True, bajo_v=0.55, piano_v=0.18), 0.65, 0.5, 0.4)
    final = M.swing(V(296.66) - V(287.32) + 0.1, 232, Dm, bajo_v=0.6, piano_v=0.2, ride_v=0.36) * 0.7
    seccion(mus, V(287.32), V(296.66), final, 1.0, 0.6, 0.0)
    add(mus, V(292.02), M.crash(0.3, 2.0) + M.kick(0.8))
    add(mus, V(295.2), M.redoble(V(296.66) - V(295.2), 0.9))
    add(mus, V(296.66), M.kick(1.0) + M.snare(1.0) + M.crash(0.8, 3.0))   # el último golpe
    mus = tape_stop(mus, TS - 0.05)
    # ---- marca
    add(mus, TS, groove_marca(DUR - TS))
    # ---- efectos: clic suave de cámara cuando entra cada foto, VHS y botones en la marca
    cl = clic()
    for t0, tipo, src, o in P:
        if tipo in ("film", "arch"): add(sfx, t0, cl)
    add(sfx, TS - 0.08, sfx_vhs(SR) * 1.8)
    add(sfx, marca.T["clic_sub"], clic() * 2.0); add(sfx, marca.T["clic_like"], clic() * 2.0)
    for ta in (marca.T["c1"], marca.T["c2"], marca.T["c3"]): add(sfx, ta, M.metronomo(0.25))
    amb = M.lp(np.random.default_rng(3).standard_normal(n), 2500) * 10 ** (-62 / 20)
    venv = M.lp(np.abs(voice), 5); duck = 1 - 0.68 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
    mix = voice * 10 ** (9.5 / 20) + mus * duck * 0.42 + amb + sfx * 1.6        # voz: ganancia fija (la misma de las tomas)
    fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.05 * SR); mix[:fi] *= np.linspace(0, 1, fi)
    tmp = A("render", "mix_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.astype(np.float64).tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
    wav = A("render", "mix.wav")      # ganancia fija hasta -15 LUFS + limitador (sin normalización dinámica)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-15.0 - I:.2f}dB,alimiter=limit=0.79:attack=5:release=60:level=false", wav])
    return wav

def chequeo():
    usados = [s for t, tipo, s, o in P if tipo in ("film", "arch", "stock", "cam")]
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
        out = A("render", f"parte_{ci}.mp4")
        pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(a, b):
            pr.stdin.write(frame(i).tobytes())
            if (i - a) % 300 == 0: print(ci, f"{i / FPS:.0f}s", flush=True)
        pr.stdin.close(); pr.wait(); print("OK", out); sys.exit()
