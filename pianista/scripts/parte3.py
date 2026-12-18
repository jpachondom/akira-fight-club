"""Parte 3 completa: con spoilers + opinión.
Uso: python3 parte3.py [--sheet]  -> render/03_con_spoilers.mp4
Arco (cada sección con su color y su música; piano real de Chopin, grabaciones Musopen CC0):
  A familia (color cálido, Nocturno en do# menor)            B café / hambre (el nocturno se apaga "afuera")
  C Umschlagplatz (color lavado, zumbido grave, caramelo)    D "nadie se despide" (oscuro, acordes del nocturno)
  E escondite y 1943 (archivo monocromo, pulso tenso)        F piano en el aire (luz suave, el nocturno como recuerdo)
  G 1944, ruinas (archivo + viento)                          H la escena (noche, casi silencio)
  I "toque" -> Balada n.º 1 (la de la película)              J el abrigo (lavado, tensión)
  K Hosenfeld (archivo, nocturno grave)                      L opinión: silencio en "no hay música triunfal", cierre del nocturno
"""
import subprocess, math, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, SR = 1920, 1080, 30, 48000
rng = np.random.default_rng(33)

# ---------------------------------------------------------------- voz (ya editada) y pausas narrativas
def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
VZ = A("audio", "voz_ed_p3.wav")
LV = dur(VZ)
T0 = 1.0
# (punto de corte en la voz editada, segundos de silencio que se agregan)
GAPS = [(22.66, 0.5), (45.70, 1.3), (62.25, 0.8), (91.86, 0.8), (103.59, 1.2), (117.18, 2.0),
        (129.93, 0.6), (138.63, 0.6), (147.05, 1.0), (152.20, 0.5)]
def V(t):   # tiempo en la voz -> video (después de la pausa si cae justo en un corte)
    return T0 + t + sum(g for c, g in GAPS if t >= c)
def G(c):   # inicio de la pausa que se abre en el corte c
    return T0 + c + sum(g for cc, g in GAPS if cc < c)
DUR = V(LV) + 6.5

# ---------------------------------------------------------------- planos
# (inicio, tipo, fuente(s), opciones). tipo: film (fotograma, color), arch (archivo, monocromo), caramelo, negro
# look: calido, color, lavado, oscuro, luz, noche, ambar. cap: texto chico abajo a la izquierda
P = [
    # A familia
    (0.0, "film", "tmdb_11", dict(look="calido", z=(1.04, 1.10))),
    (V(2.46), "film", "tmdb_33", dict(look="calido")),
    (V(4.66), "arch", "szpilmanowie", {}),
    (V(7.30), "film", "tmdb_14", dict(look="calido", z=(1.08, 1.03))),
    # B café y hambre
    (V(11.40), "film", "tmdb_7", dict(look="color")),
    (V(13.10), "film", "tmdb_1", dict(look="color", z=(1.03, 1.09))),
    (V(14.90), "arch", "u_szp_piano", {}),
    (V(17.70), "film", "tmdb_22", dict(look="color")),
    (V(19.70), "film", "tmdb_25", dict(look="lavado", z=(1.09, 1.03))),
    # C Umschlagplatz
    (G(22.66), "film", "tmdb_23", dict(look="lavado", cap=("Umschlagplatz, agosto de 1942", V(23.0)))),
    (V(25.00), "film", "pc_multitud", dict(look="lavado")),
    (V(28.00), "film", "tmdb_27", dict(look="lavado", z=(1.03, 1.10))),
    (V(30.70), "caramelo", None, {}),
    (V(34.30), "arch", "s26537", dict(z=(1.02, 1.10))),
    (V(40.75), "film", "pc_rostro", dict(look="oscuro", z=(1.02, 1.07))),
    (V(43.80), "negro", None, {}),
    # D nadie se despide
    (V(45.95), "film", "tmdb_2", dict(look="oscuro", z=(1.03, 1.08))),
    (V(49.70), "film", "tmdb_6", dict(look="oscuro", z=(1.02, 1.09))),
    (V(53.70), "film", "tmdb_8", dict(look="oscuro")),
    (V(58.00), "film", "tmdb_21", dict(look="oscuro", z=(1.08, 1.03))),
    # E escondite y levantamiento del gueto
    (G(62.25), "arch", "u_stroop_calle", {}),
    (V(66.10), "film", "tmdb_26", dict(look="oscuro", z=(1.03, 1.09))),
    (V(70.60), "arch", "s26534", dict(cap=("Levantamiento del gueto, 1943", V(71.2)))),
    (V(74.30), "arch", "s10501", dict(z=(1.02, 1.12))),
    # F piano en el aire
    (V(80.65), "film", "pc_teclas", dict(look="luz", z=(1.02, 1.08))),
    (V(84.75), "film", "tmdb_17", dict(look="luz")),
    (V(87.90), "film", "pc_manos", dict(look="luz", z=(1.02, 1.07), cy=0.45)),
    # G 1944
    (G(91.86), "arch", "u_prudential1944", dict(cap=("Varsovia, 1944", V(92.3)))),
    (V(95.00), "arch", "u_prudential_ruina", {}),
    (V(97.50), "film", "tmdb_4", dict(look="frio")),
    (V(99.90), "film", "pc_ruinas", dict(look="frio", z=(1.02, 1.08))),
    # H la escena
    (G(103.59), "negro", None, {}),
    (V(103.59) - 0.3, "film", "tmdb_12", dict(look="noche", z=(1.02, 1.07))),
    (V(106.40), "film", "u_lata", dict(look="noche")),
    (V(108.60), "film", "tmdb_19", dict(look="noche", cx=0.74, cy=0.36, z=(1.3, 1.5), cap=("Wilm Hosenfeld", V(110.3)))),
    (V(112.56), "film", "tmdb_29", dict(look="noche", z=(1.02, 1.06))),
    # I "toque" -> Balada n.º 1
    (G(117.18), "film", "pc_piano_oficial", dict(look="ambar", z=(1.02, 1.08))),
    (V(120.24), "film", "tmdb_5", dict(look="ambar")),
    (V(122.83), "film", "pc_toca", dict(look="ambar")),
    (V(126.84), "arch", "sienna", dict(cap=("Varsovia, enero de 1945", V(127.2)))),
    # J el abrigo
    (G(129.93), "film", "tmdb_9", dict(look="lavado", z=(1.02, 1.10))),
    # K Hosenfeld
    (G(138.63), "film", "u_hosenfeld_prisionero", dict(look="lavado", z=(1.02, 1.08))),
    (V(141.50), "arch", "u_hosenfeld", dict(cap=("Wilm Hosenfeld (1895-1952)", V(141.9)))),
    (V(144.43), "arch", "u_szp_piano_posguerra", {}),
    # L opinión
    (G(147.05), "film", "u_polanski_set", dict(look="color")),
    (V(150.40), "film", "u_polanski_calle", dict(look="color")),
    (G(152.20), "negro", None, {}),
    (V(154.50), "film", "pc_dos", dict(look="oscuro", z=(1.03, 1.08))),
    (V(158.60), "film", "tmdb_31", dict(look="oscuro", z=(1.02, 1.10))),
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
    for d in ("film", "p3", "p2", "archivo", "ctx"):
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

# ---------------------------------------------------------------- frame
def plano(tn):
    for j in range(len(P)):
        if STARTS[j] <= tn < STARTS[j + 1]: return j
    return len(P) - 1

TC = V(30.70)
PIEZAS = [V(31.10) + 0.22 * k for k in range(6)]

def frame(i):
    tn = i / FPS; j = plano(tn); t0, tipo, src, o = P[j]; t1 = STARTS[j + 1]
    p = (tn - t0) / (t1 - t0); tl = tn - t0; items = []; pop = 0.0; v = vign
    entra = int(tl * FPS) < 3
    if tipo in ("film", "arch"):
        k = resolver(src)
        if k:
            base = foto_auto(k, p, o, j)
            rgb = warm(base) if tipo == "arch" else LOOKS[o.get("look", "color")](base)
            if o.get("look") == "luz":       # halo suave
                bl = np.asarray(Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).resize((W // 8, H // 8), Image.BILINEAR)
                                .filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.BILINEAR), np.float32) / 255
                rgb = 1 - (1 - rgb) * (1 - bl * 0.28)
            if o.get("look") in ("oscuro", "noche"): v = vign_fuerte
            pop = [0.06, 0.035, 0.015][int(tl * FPS)] if entra else 0
        else:
            rgb = np.zeros((H, W, 3), np.float32) + 0.03
        its, al = caption(tn, o)
        if its:
            lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
            d.line([(120, H - 140), (120 + int(70 * ease(al)), H - 140)], fill=GOLD + (int(220 * al),), width=3)
            L = np.asarray(lay, np.float32) / 255; rgb = rgb * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
            items += its
    elif tipo == "caramelo":
        # seis pedacitos que aparecen uno a uno, se separan un poco y se apagan con "es lo último que comparte"
        rgb = np.zeros((H, W, 3), np.float32) + 0.03
        lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
        sep = 120 + 50 * ease(fade(tn, V(32.10), 0.9)); dim = 1 - 0.45 * ease(fade(tn, V(33.20), 1.2))
        for k, ta in enumerate(PIEZAS):
            a = ease(fade(tn, ta, 0.25)) * dim
            if a <= 0: continue
            cx = W / 2 + (k - 2.5) * sep; cy = H / 2 - 10
            d.rounded_rectangle([cx - 38, cy - 30, cx + 38, cy + 30], radius=12, fill=(196, 132, 58, int(235 * a)))
            d.rounded_rectangle([cx - 26, cy - 22, cx + 6, cy - 12], radius=5, fill=(238, 196, 128, int(140 * a)))
        L = np.asarray(lay.filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255
        rgb = rgb * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
    else:
        rgb = np.zeros((H, W, 3), np.float32)
    arr = rgb * v * (1 + pop)
    if items:
        L = text_layer(items); arr = arr * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * (0.03 if tipo == "arch" else 0.026)
    # transiciones suaves a negro alrededor de los negros y al final
    arr *= min(1, tn / 0.8) * min(1, max(0, DUR - 1.0 - tn) / 3.0)
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

# ---------------------------------------------------------------- audio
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

def audio():
    vz = leer(VZ); voice = np.zeros(n)
    cortes = [0.0] + [c for c, g in GAPS] + [LV + 1]
    for a_, b_ in zip(cortes[:-1], cortes[1:]):
        seg = vz[int(a_ * SR):int(b_ * SR)]; add(voice, V(a_), seg)
    mus = np.zeros(n)
    # A+B: Nocturno (melodía) que se apaga "afuera, en la calle"
    t_a, t_out = 0.25, V(19.65)
    x = tramo("nocturno_1.mp3", 21.9, G(22.66) - t_a + 0.6, 0.6, 1.4) * 1.0
    i0 = int((t_out - t_a) * SR); y = x.copy(); far = lowpass(lowpass(x[i0:], 700), 700) * 0.55
    k = np.clip(np.arange(len(far)) / (0.8 * SR), 0, 1); y[i0:] = x[i0:] * (1 - k) + far * k
    add(mus, t_a, y)
    # C: zumbido grave y caramelo (notitas), tren lejano
    add(mus, G(22.66) + 0.2, drone(V(43.8) - G(22.66) + 1.0, [25, 32], 0.55, 0.09))
    for k_, ta in enumerate(PIEZAS): add(mus, ta, nota(mi([73, 76, 78, 80, 83, 85][k_]), 2.2, 0.05, 1.3))
    tren = lowpass(lowpass(rng.standard_normal(int(5.5 * SR)), 160), 220); tt = np.arange(len(tren)) / SR
    tren *= np.minimum(1, tt / 2.0) * np.clip((5.5 - tt) / 2.5, 0, 1) * (1 + 0.3 * np.sin(2 * np.pi * 1.7 * tt))
    add(mus, V(40.9), tren / np.abs(tren).max() * 0.18)
    # D: acordes del nocturno (otra grabación), tras un silencio
    add(mus, V(45.95) - 0.2, tramo("nocturno_2.mp3", 0.9, G(62.25) - V(45.95) + 0.9, 0.3, 1.2) * 0.9)
    # E: pulso grave que crece, se corta en "no puede hacer nada"
    t = G(62.25) + 0.3; kk = 0
    while t < V(80.0):
        add(mus, t, pulso(0.10 + 0.10 * min(1, kk / 22))); t += 0.75; kk += 1
    add(mus, G(62.25), drone(V(80.4) - G(62.25), [25, 37], 0.25, 0.2))
    # F: el nocturno como recuerdo (filtrado y con aire)
    x = tramo("nocturno_2.mp3", 84.0, G(91.86) - V(80.65) + 1.0, 1.0, 1.5)
    add(mus, V(80.65) - 0.3, reverb(lowpass(x, 2600), 1.8, 0.45) * 0.85)
    # G: viento y un grave lejano
    add(mus, G(91.86), ruido_viento(G(103.59) - G(91.86) + 1.0, 0.10))
    add(mus, G(91.86) + 0.5, drone(G(103.59) - G(91.86), [21, 28], 0.35, 0.07))
    # H: casi silencio; una sola nota grave cuando aparece el oficial
    for nn, v_ in ((25, 0.22), (37, 0.12)): add(mus, V(108.6), nota(mi(nn), 5.0, v_, 0.8))
    # I: "toque" -> Balada n.º 1 (largo + tema), hasta el abrigo
    tb = G(117.18) + 0.35
    add(mus, tb, tramo("balada1.mp3", 0.9, 10.6, 0.05, 0.5) * 1.1)
    add(mus, tb + 10.1, tramo("balada1.mp3", 26.0, G(129.93) - (tb + 10.1) + 1.2, 0.5, 1.2) * 1.1)
    # J: tensión grave que sube
    add(mus, G(129.93) + 0.3, drone(G(138.63) - G(129.93) + 0.5, [26, 33, 38], 0.5, 0.35))
    # K: Hosenfeld, pasaje grave y quieto del nocturno
    add(mus, G(138.63) + 0.1, tramo("nocturno_1.mp3", 128.0, G(147.05) - G(138.63) + 0.6, 0.5, 1.4) * 0.85)
    # L: cierre del nocturno; se corta en "no hay música triunfal" y vuelve para el acorde final
    add(mus, G(147.05) + 0.2, tramo("nocturno_1.mp3", 205.0, G(152.20) - G(147.05) + 0.1, 0.6, 0.45))
    t_res = V(154.50) - 0.3; t_acorde = V(LV) + 0.35
    ss = 226.0 - (t_acorde - t_res)
    add(mus, t_res, tramo("nocturno_1.mp3", ss, DUR - t_res, 1.0, 2.5) * 1.05)
    amb = lowpass(np.random.default_rng(3).standard_normal(n), 2500) * 10 ** (-60 / 20)
    sfx = np.zeros(n); cl = clic()
    for t0, tipo, src, o in P:
        if tipo in ("film", "arch") and resolver(src): add(sfx, t0, cl)
    venv = lowpass(np.abs(voice), 5); duck = 1 - 0.45 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
    mix = voice + mus * duck * 0.30 + amb * 0.5 + sfx
    fo = int(3.0 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.3 * SR); mix[:fi] *= np.linspace(0, 1, fi)
    mix /= np.abs(mix).max() * 1.05
    tmp = A("render", "p3_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
    wav = A("render", "p3_mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-13.3 - I:.2f}dB,alimiter=limit=0.8:attack=5:release=60:level=false", wav])
    return wav

if __name__ == "__main__":
    os.makedirs(A("render"), exist_ok=True)
    print("faltan:", [(round(t, 1), s) for t, tipo, s, o in P if tipo in ("film", "arch") and not resolver(s)])
    usados = [resolver(s) for t, tipo, s, o in P if tipo in ("film", "arch") and resolver(s)]
    print("repetidos:", sorted({k for k in usados if usados.count(k) > 1}))
    if "--sheet" in sys.argv:
        ims = [Image.fromarray(frame(int((P[j][0] + min(1.2, (STARTS[j + 1] - P[j][0]) * 0.6)) * FPS))).resize((384, 216)) for j in range(len(P))]
        cols = 6; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGB", (384 * cols, 216 * rows))
        for k, im in enumerate(ims):
            sh.paste(im, ((k % cols) * 384, (k // cols) * 216)); ImageDraw.Draw(sh).text(((k % cols) * 384 + 6, (k // cols) * 216 + 4), f"{P[k][0]:.1f}", fill=(255, 255, 0))
        sh.save(A("render", "p3_sheet.jpg")); print("sheet ok"); sys.exit()
    if "--audio" in sys.argv:
        print(audio()); sys.exit()
    wav = audio()
    out = A("render", "03_con_spoilers.mp4")
    pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        pr.stdin.write(frame(i).tobytes())
        if i % 300 == 0: print(f"{i / FPS:.0f}s", flush=True)
    pr.stdin.close(); pr.wait(); print("OK", out, round(DUR, 1), "s")
