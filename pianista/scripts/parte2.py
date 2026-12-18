"""Parte 2 completa: sin spoilers (ficha, cómo es la película, 3 cosas antes del play) + puente a spoilers.
Uso: python3 parte2.py [--sheet]  -> render/02_sin_spoilers.mp4
Arco: cada sección tiene su propio color y su propia música:
  1 ficha (color, piano luminoso en mi mayor) -> 2 cómo es la película (archivo monocromo + ventanas, notas sueltas)
  -> 3 "no hay música que te avise cuando llorar" (SILENCIO) -> 4 tres cosas (tic-tac suave + motivo en la menor)
  -> 5 ciudad destruida (una nota grave, vacío) -> 6 aviso de spoilers (latido grave) y cierre cálido.
"""
import subprocess, math, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from logo import logo_frame, sfx_vhs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, SR = 1920, 1080, 30, 48000
rng = np.random.default_rng(21)

# ---------------------------------------------------------------- voz (ya editada) y pausas narrativas
def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
VA, VB = A("audio", "voz_ed_p2a.wav"), A("audio", "voz_ed_p2b.wav")
T0 = 0.4                    # entra la voz
CUT1 = 11.55                # en voz_ed_p2a: fin de la ficha ("mejor actor"), antes de "No esperes..."
GAP1, GAP2 = 0.8, 2.0       # respiro tras la ficha / silencio antes del aviso de spoilers
LA, LB = dur(VA), dur(VB)
TB = T0 + LA + GAP1 + GAP2  # entra la voz del aviso
DUR = TB + LB + 1.6
def V(t):                   # tiempo en voz_ed_p2a -> tiempo de video
    return t + T0 + (GAP1 if t >= CUT1 else 0)
B = lambda t: TB + t        # tiempo en voz_ed_p2b -> video

# ---------------------------------------------------------------- planos
# (inicio, tipo, fuente, opciones). tipo: titulo, retrato, llena, oscar, foto(archivo, lista alternativas), clip, card, play, spoiler, canal
P = [
    (0.0, "titulo", "brody", {}),
    (V(2.1), "retrato", "brody", dict(name=("Adrien Brody", V(2.9)), sub=("Cannes, 2002", V(3.4)))),
    (V(6.0), "llena", "palma", dict(gold=("PALMA DE ORO", V(6.8)), sub=("Cannes", V(7.4)))),
    (V(8.0), "oscar", "oscar", {}),
    # 2. cómo es la película: archivo real en monocromo cálido
    (V(11.7), "foto", ["muro_swieto", "tramwaj"], dict(z=(1.03, 1.09))),       # no esperes una película de guerra
    (V(14.4), "foto", ["calle_bund", "gesia"], {}),                            # Spilman no lucha...
    (V(17.8), "foto", ["ninos05", "pawiak"], dict(z=(1.08, 1.03))),            # intentar seguir vivo
    (V(20.1), "foto", ["tramwaj", "sienna"], {}),                          # eso la hace tan dura
    # alguien que mira / a través de una ventana (color frío, apagado)
    (V(22.4), "clip", "mixkit_3978.mp4", dict(ss=0.5, look="frio")),
    (V(26.0), "clip", "mixkit_2846.mp4", dict(ss=2.0, look="frio")),
    # 3. "no te explica qué sentir / no hay música": silencio, imagen quieta
    (V(30.9), "foto", ["gesia", "pawiak"], dict(z=(1.02, 1.05))),
    (V(34.8), "foto", ["pawiak", "sienna"], dict(z=(1.05, 1.02))),
    # 4. tres cosas antes del play: gráfico limpio + relojes
    (V(37.7), "play", None, {}),
    (V(40.1), "clip", "mixkit_28889.mp4", dict(ss=1.0, num=("1", V(40.1)), big=("2 h 30 min", V(41.0)))),
    (V(42.2), "clip", "mixkit_28901.mp4", dict(ss=1.0)),
    (V(44.7), "clip", "mixkit_28897.mp4", dict(ss=1.0)),
    (V(46.9), "card", None, dict(num=("2", V(46.9)), linea=("Violencia sin espectáculo", V(49.2)))),
    (V(50.3), "foto", ["schultz", "sienna"], dict(z=(1.03, 1.08))),
    (V(54.1), "card", None, dict(num=("3", V(54.1)), linea=("La última hora, casi sin diálogo", V(54.7)))),
    # 5. ciudad destruida
    (V(56.3), "foto", ["muranow1945", "sienna", "gesia"], dict(z=(1.02, 1.10))),
    # 6. puente a los spoilers
    (V(LA - 0.2) + 0.9, "negro", None, {}),
    (B(0.0), "spoiler", None, {}),
    (B(7.6), "canal", None, {}),
]
STARTS = [p[0] for p in P] + [DUR]

# ---------------------------------------------------------------- estilo
FT = A("assets", "fonts")
_f = {}
def font(n, s):
    if (n, s) not in _f: _f[(n, s)] = ImageFont.truetype(os.path.join(FT, n), s)
    return _f[(n, s)]
serif = lambda s: font("CrimsonText-SemiBold.ttf", s)
serif_b = lambda s: font("CrimsonText-Bold.ttf", s)
serif_i = lambda s: font("CrimsonText-Italic.ttf", s)
GOLD, CREAM, RED = (226, 190, 120), (240, 232, 218), (196, 72, 56)
TINT = np.array([1.0, 0.9, 0.74], np.float32)

def warm(a, dark=0.0):
    g = a.mean(-1, keepdims=True)
    g = np.clip((g - 0.04) * 1.08, 0, 1) ** 1.08
    return g * TINT * (1 - dark)
def grade(a, dark=0.0, sat=0.82):
    lum = a.mean(-1, keepdims=True); a = lum + (a - lum) * sat
    a = a * np.array([1.06, 1.0, 0.86], np.float32) + (1 - lum) * np.array([-0.01, 0.012, 0.02], np.float32) * 0.6
    return np.clip((a - 0.03) * 1.05, 0, 1) ** 1.05 * (1 - dark)
def frio(a, dark=0.0):
    lum = a.mean(-1, keepdims=True); a = lum + (a - lum) * 0.35
    a = a * np.array([0.92, 0.98, 1.04], np.float32)
    return np.clip((a - 0.02) * 1.04, 0, 1) * (1 - dark)

yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.55 * (((xx - W / 2) / (W / 1.6)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2), 0, 1)[..., None].astype(np.float32)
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
    for d in ("p2", "archivo", "ctx"):
        p = A("assets", d, k + ".jpg")
        if existe(p): return p
    return None
FOTO_KEYS = {"brody": "brody2002", "palma": "palma_web", "oscar": "oscar_web"}
_img = {}
def img(k):
    k = FOTO_KEYS.get(k, k)
    if k not in _img:
        im = Image.open(ruta(k)).convert("RGB")
        if max(im.size) > 2800: im.thumbnail((2800, 2800), Image.LANCZOS)
        _img[k] = im
    return _img[k]
def resolver(src):
    for k in (src if isinstance(src, list) else [src]):
        if ruta(FOTO_KEYS.get(k, k)): return k
    return None

ZOOM = 0.025   # zoom total por plano: mínimo, parejo, sin paneo
def llena(k, p, z=(1.0, 1.0), cy=0.5, idx=0):
    im = img(k); iw, ih = im.size
    p = min(max(p, 0.0), 1.0); q = p if z[1] >= z[0] else 1 - p
    zf = max(W / iw, H / ih) * (1 + ZOOM * q)
    cw, ch = W / zf, H / zf
    x0 = (iw - cw) / 2; y0 = min(max(ih * cy - ch / 2, 0), ih - ch)
    return np.asarray(im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch)), np.float32) / 255

_bg = {}
def fondo_mov(k, p, sgn=1):
    """Fondo desenfocado que se desliza lento y parejo (sin saltos de píxel)."""
    p = min(max(p, 0.0), 1.0)
    if k not in _bg:
        im = img(k); iw, ih = im.size; zz = max(W * 1.35 / iw, H * 1.35 / ih)
        _bg[k] = im.resize((max(1, int(iw * zz / 4)), max(1, int(ih * zz / 4))), Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
    b = _bg[k]; bw, bh = b.size; cw, ch = bw / 1.35, bh / 1.35
    ox = (bw - cw) * (0.5 + 0.45 * sgn * (p - 0.5)); oy = (bh - ch) * (0.5 + 0.3 * (p - 0.5))
    return np.asarray(b.resize((W, H), Image.BILINEAR, box=(ox, oy, ox + cw, oy + ch)), np.float32) / 255
_fg = {}
def retrato(k, p, cx=0.60):
    """Foto nítida quieta; solo se mueve el fondo."""
    im = img(k); iw, ih = im.size
    out = fondo_mov(k, p) * 0.45
    if k not in _fg:
        hh = int(min(H * 0.95, ih * 3.4)); ww = int(iw * hh / ih)
        _fg[k] = np.asarray(im.resize((ww, hh), Image.LANCZOS), np.float32) / 255
    fg = _fg[k]; hh, ww = fg.shape[:2]
    x0 = int(W * cx - ww / 2); y0 = (H - hh) // 2
    ys, xs = slice(max(y0, 0), min(y0 + hh, H)), slice(max(x0, 0), min(x0 + ww, W))
    out[ys, xs] = fg[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return out
def foto_auto(k, p, o, idx):
    iw, ih = img(k).size
    if iw / ih < 1.25 or iw < 1000: return retrato(k, p, 0.5)
    return llena(k, p, o.get("z", (1.03, 1.08)), o.get("cy", 0.5), idx)

_vid = {}
def vframe(name, ss, tl, d):
    path = A("assets", "stock", name); key = (name, ss)
    if key not in _vid:
        ss = max(0.0, min(ss, dur(path) - d - 0.1))
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(d + 0.4), "-i", path,
                              "-vf", f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        _vid[key] = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    fr = _vid[key]; return fr[min(len(fr) - 1, int(tl * FPS))].astype(np.float32) / 255

# ---------------------------------------------------------------- frame
def plano(tn):
    for j in range(len(P)):
        if STARTS[j] <= tn < STARTS[j + 1]: return j
    return len(P) - 1

def frame(i):
    tn = i / FPS; j = plano(tn); t0, tipo, src, o = P[j]; t1 = STARTS[j + 1]
    p = (tn - t0) / (t1 - t0); tl = tn - t0; items = []; pop = 0.0
    entra_foto = int(tl * FPS) < 3
    if tipo == "titulo":
        rgb = grade(fondo_mov("brody", tn / 6.0, -1), 0.6)
        items += [("El pianista", serif(170), CREAM, W / 2, H / 2 + 20, fade(tn, 0.15, 0.5), "ms"),
                  ("2002", serif(76), GOLD, W / 2, H / 2 + 120, fade(tn, V(1.0), 0.35), "ms")]
    elif tipo == "retrato":
        rgb = grade(retrato(src, p)); pop = [0.06, 0.035, 0.015][int(tl * FPS)] if entra_foto else 0
        items += [(o["name"][0], serif(120), CREAM, W * 0.215, H / 2 + 40, fade(tn, o["name"][1], 0.4), "ms"),
                  (o["sub"][0], serif_i(52), GOLD, W * 0.215, H / 2 + 115, fade(tn, o["sub"][1], 0.4), "ms")]
    elif tipo == "llena":
        rgb = grade(llena(src, p), 0.15); pop = [0.06, 0.035, 0.015][int(tl * FPS)] if entra_foto else 0
        items += [(o["gold"][0], serif(110), GOLD, W / 2, H - 170, fade(tn, o["gold"][1], 0.3), "ms"),
                  (o["sub"][0], serif_i(58), CREAM, W / 2, H - 95, fade(tn, o["sub"][1], 0.3), "ms")]
    elif tipo == "oscar":
        rgb = grade(llena(src, p, (1.03, 1.07)), 0.3); pop = [0.06, 0.035, 0.015][int(tl * FPS)] if entra_foto else 0
        for s, f, c, y, tt in (("3 ÓSCAR", serif(160), GOLD, H / 2 - 40, V(8.06)), ("Mejor director", serif(60), CREAM, H / 2 + 60, V(8.8)),
                               ("Mejor guion adaptado", serif(60), CREAM, H / 2 + 135, V(9.8)), ("Mejor actor", serif(60), CREAM, H / 2 + 210, V(11.1))):
            items.append((s, f, c, W * 0.20, y, fade(tn, tt, 0.3), "ms"))
    elif tipo == "foto":
        k = resolver(src)
        if k:
            rgb = warm(foto_auto(k, p, o, j)); pop = [0.06, 0.035, 0.015][int(tl * FPS)] if entra_foto else 0
        else:
            rgb = np.zeros((H, W, 3), np.float32) + 0.03
    elif tipo == "clip":
        a = vframe(src, o.get("ss", 0), tl, t1 - t0)
        rgb = frio(a, 0.1) if o.get("look") == "frio" else grade(a, 0.25, 0.6)
    elif tipo == "play":
        q = ease(fade(tn, t0 + 0.3, 0.9))
        lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
        cx, cy, r = W / 2, H / 2 - 20, 150
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CREAM + (int(220 * q),), width=6)
        d.polygon([(cx - 45, cy - 75), (cx - 45, cy + 75), (cx + 80, cy)], fill=GOLD + (int(255 * q),))
        L = np.asarray(lay, np.float32) / 255
        base = np.zeros((H, W, 3), np.float32) + 0.035
        rgb = base * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
        items.append(("antes de darle play", serif_i(64), CREAM, W / 2, H / 2 + 230, fade(tn, t0 + 0.9, 0.4), "ms"))
    elif tipo == "card":
        rgb = np.zeros((H, W, 3), np.float32) + 0.035
        items.append((o["linea"][0], serif_i(72), CREAM, W / 2, H / 2 + 120, fade(tn, o["linea"][1], 0.4), "ms"))
    elif tipo == "negro":
        rgb = np.zeros((H, W, 3), np.float32)
    elif tipo == "spoiler":
        rgb = np.zeros((H, W, 3), np.float32) + 0.02
        q = ease(fade(tn, t0 + 1.3, 0.8))
        lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
        lw = int(700 * q); d.line([(W / 2 - lw, H / 2 + 70), (W / 2 + lw, H / 2 + 70)], fill=RED + (230,), width=4)
        L = np.asarray(lay, np.float32) / 255; rgb = rgb * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
        items += [("SPOILERS", serif_b(200), CREAM, W / 2, H / 2 + 30, fade(tn, B(2.9), 0.25), "ms"),
                  ("guarda este video y vuelve cuando la veas", serif_i(54), (200, 190, 175), W / 2, H / 2 + 160, fade(tn, B(4.8), 0.4), "ms")]
    elif tipo == "canal":
        rgb = logo_frame(tl, t1 - t0, cy=0.42, ancho=860)
        items += [("joyitas del cine", serif_i(66), CREAM, W / 2, H * 0.42 + 330, fade(tn, B(10.6), 0.5), "ms")]
    # número grande de la lista (1, 2, 3) + cifra
    if "num" in o:
        n_, tt = o["num"]; al = fade(tn, tt, 0.3)
        if tipo == "card": items.append((n_, serif_b(260), GOLD, W / 2, H / 2 + 20, al, "ms"))
        else: items.append((n_, serif_b(170), GOLD, 150, H - 120, al, "ls"))
    if "big" in o:
        s_, tt = o["big"]; items.append((s_, serif(120), CREAM, 290, H - 128, fade(tn, tt, 0.4), "ls"))
    arr = rgb * vign * (1 + pop)
    if items:
        L = text_layer(items); arr = arr * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * 0.028
    arr *= min(1, tn / 0.4) * min(1, (DUR - tn) / 1.2)
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

# ---------------------------------------------------------------- audio
n = int(DUR * SR); TT = np.arange(n) / SR
def lowpass(x, fc):
    from scipy.signal import lfilter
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
def clic():
    m = int(0.05 * SR); out = np.zeros(m)
    for t0, amp in ((0.0, 1.0), (0.022, 0.6)):
        i = int(t0 * SR); L = int(0.004 * SR)
        out[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (0.0012 * SR)) * amp
    out = np.diff(out, prepend=0); out = np.convolve(out, np.ones(3) / 3, "same")
    return out / np.abs(out).max() * 10 ** (-34 / 20)
def tic(acento=False):
    m = int(0.03 * SR); tt = np.arange(m) / SR
    s = np.sin(2 * np.pi * (2400 if acento else 1900) * tt) * np.exp(-tt / 0.004)
    return s * 10 ** (-42 / 20)
def latido():
    m = int(0.5 * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for d0, a in ((0.0, 1.0), (0.24, 0.7)):
        t2 = np.clip(tt - d0, 0, None)
        out += np.sin(2 * np.pi * 52 * t2) * np.exp(-t2 / 0.09) * (tt >= d0) * a
    return out * 0.16

def audio():
    def leer(p):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
        return np.frombuffer(raw, np.float32).astype(np.float64)
    va, vb = leer(VA), leer(VB); c = int(CUT1 * SR)
    voice = np.zeros(n); add(voice, T0, va[:c]); add(voice, T0 + CUT1 + GAP1, va[c:]); add(voice, TB, vb)
    mus = np.zeros(n)
    # 1 ficha: mi mayor, luminoso, con brillo arriba en los premios
    E = [[52, 59, 64, 68], [49, 56, 61, 64], [45, 52, 57, 61], [47, 54, 59, 63]]
    k = 0
    while 0.1 + k * 0.38 < V(11.4):
        ch = E[(k // 8) % 4]; add(mus, 0.1 + k * 0.38, nota(mi(ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 2.6, 0.15, 1.2)); k += 1
    for t, nn in ((V(6.0), 80), (V(8.0), 83), (V(8.06), 76)): add(mus, t, nota(mi(nn), 3.0, 0.07, 1.4))
    for nn in (40, 52, 59, 64, 68): add(mus, V(11.5), nota(mi(nn), 4.0, 0.11))   # cierre de la ficha
    # 2 cómo es la película: notas sueltas, graves, mucho aire (do# menor)
    sueltas = [(0.0, [37, 56]), (2.2, [61]), (4.6, [44, 59]), (7.2, [64]), (9.4, [42, 57]), (12.0, [61]), (14.6, [45, 56]), (17.0, [52])]
    for d0, notas in sueltas:
        for nn in notas: add(mus, V(12.2) + d0, nota(mi(nn), 4.5, 0.12, 0.9))
    # 3 "no hay música que te avise cuando llorar": SILENCIO entre V(31.4) y V(37.6)
    # 4 tres cosas: tic-tac suave + motivo en la menor, avanza
    tk = np.zeros(n); t = V(40.1); kk = 0
    while t < V(54.0):
        add(tk, t, tic(kk % 4 == 0)); t += 0.5; kk += 1
    Am = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]]
    k = 0
    while V(38.0) + k * 0.5 < V(54.0):
        ch = Am[(k // 8) % 4]; add(mus, V(38.0) + k * 0.5, nota(mi(ch[[0, 2, 1, 3, 1, 2, 0, 3][k % 8]]), 1.6, 0.11)); k += 1
    # 5 ciudad destruida: una nota grave y una quinta lejana
    for nn, v_ in ((25, 0.2), (37, 0.14), (56, 0.05)): add(mus, V(56.3), nota(mi(nn), 6.0, v_, 0.8))
    # 6 aviso: latido grave bajo "con spoilers", luego acorde cálido para el canal
    for t in (B(1.4), B(2.4), B(3.4)): add(mus, t, latido())
    for d0, ch in ((7.6, [50, 57, 62, 66]), (9.6, [55, 59, 62, 67]), (10.6, [50, 57, 62, 66, 74])):
        for nn in ch: add(mus, B(d0), nota(mi(nn), 3.5, 0.09, 1.1))
    amb = lowpass(np.random.default_rng(3).standard_normal(n), 2500) * 10 ** (-60 / 20)
    sfx = np.zeros(n); cl = clic()
    for t0, tipo, src, o in P:
        if tipo in ("retrato", "llena", "oscar") or (tipo == "foto" and resolver(src)): add(sfx, t0, cl)
    add(sfx, B(7.6), sfx_vhs(SR))
    venv = lowpass(np.abs(voice), 5); duck = 1 - 0.5 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
    mix = voice + mus * duck * 0.32 + tk + amb * 0.5 + sfx
    fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.3 * SR); mix[:fi] *= np.linspace(0, 1, fi)
    mix /= np.abs(mix).max() * 1.05
    tmp = A("render", "p2_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.tobytes())
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
    wav = A("render", "p2_mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-13.3 - I:.2f}dB,alimiter=limit=0.8:attack=5:release=60:level=false", wav])
    return wav

if __name__ == "__main__":
    os.makedirs(A("render"), exist_ok=True)
    print("faltan fotos:", [(round(t, 1), s) for t, tipo, s, o in P if tipo == "foto" and not resolver(s)])
    if "--sheet" in sys.argv:
        ims = [Image.fromarray(frame(int((P[j][0] + min(1.2, (STARTS[j + 1] - P[j][0]) * 0.6)) * FPS))).resize((384, 216)) for j in range(len(P))]
        cols = 6; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGB", (384 * cols, 216 * rows))
        for k, im in enumerate(ims): sh.paste(im, ((k % cols) * 384, (k // cols) * 216))
        sh.save(A("render", "p2_sheet.jpg")); print("sheet ok"); sys.exit()
    wav = audio()
    out = A("render", "02_sin_spoilers.mp4")
    pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        pr.stdin.write(frame(i).tobytes())
        if i % 300 == 0: print(f"{i / FPS:.0f}s", flush=True)
    pr.stdin.close(); pr.wait(); print("OK", out, round(DUR, 1), "s")
