"""Preview 'sin spoilers' (El pianista): la ficha de la película, A COLOR.
Uso: python3 preview_sin_spoilers.py -> previews/03_sin_spoilers.mp4
"""
import subprocess, math, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, SR = 1920, 1080, 30, 48000
V_OFF, V_END = 0.0, 12.23              # voz editada: sin el tropiezo "la protagonista, bueno..." y pausas de 0,4 s máx.
DUR = (V_END - V_OFF) + 1.2
rng = np.random.default_rng(11)

# tiempos (= audio - V_OFF), Whisper sobre la voz mejorada
T_TIT, T_2002 = 0.10, 1.34
T_PROT, T_BRODY = 2.40, 3.20
T_PELI, T_PALMA_W, T_OSCAR = 6.30, 7.16, 8.20
T_DIR, T_GUION, T_ACTOR = 9.20, 10.14, 11.44
T_MAQ2 = 10.10

# ---------------- audio ----------------
n = int(DUR * SR); t = np.arange(n) / SR
def lowpass(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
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

raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(V_OFF), "-t", str(V_END - V_OFF), "-i",
                      A("audio", "voz_ed_sin_spoilers.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); f_ = int(0.12 * SR); v[-f_:] *= np.linspace(1, 0, f_)
voice = np.zeros(n); voice[: len(v)] = v

# piano provisorio, más luminoso (mi mayor), suave y lento
music = np.zeros(n)
prog = [[52, 59, 64, 68], [49, 56, 61, 64], [45, 52, 57, 61], [47, 54, 59, 63]]  # E, C#m, A, B
k = 0
while 0.1 + k * 0.42 < DUR - 0.8:
    ch = prog[(k // 8) % 4]; add(music, 0.1 + k * 0.42, piano_note(midi(ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 3.0, 0.16)); k += 1
amb = lowpass(rng.standard_normal(n), 3000) * 10 ** (-60 / 20)
venv = lowpass(np.abs(voice), 5); duck = 1 - 0.5 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
mix = voice + music * duck * 0.28 + amb * 0.5
fo = int(0.9 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(0.3 * SR); mix[:fi] *= np.linspace(0, 1, fi)
mix /= np.abs(mix).max() * 1.05
os.makedirs(A("render"), exist_ok=True); os.makedirs(A("previews"), exist_ok=True)
tmp = A("render", "ns_tmp.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.tobytes())
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
wav = A("render", "ns_mix.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-14.5 - I:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=false", wav])

# ---------------- video ----------------
FT = A("assets", "fonts")
serif = lambda s: ImageFont.truetype(os.path.join(FT, "CrimsonText-SemiBold.ttf"), s)
serif_i = lambda s: ImageFont.truetype(os.path.join(FT, "CrimsonText-Italic.ttf"), s)
def sans(s, wght=500):
    f = ImageFont.truetype(os.path.join(FT, "IBMPlexSans.ttf"), s)
    try: f.set_variation_by_axes([100, wght])
    except Exception: pass
    return f
GOLD, CREAM = (226, 190, 120), (240, 232, 218)

_cache = {}
def clip(name, start, tl):
    key = (name, start)
    if key not in _cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", "7", "-i", A("assets", "stock", name),
                              "-vf", f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        _cache[key] = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    fr = _cache[key]; return fr[min(len(fr) - 1, int(tl * FPS))].astype(np.float32) / 255

def grade(a, dark=0.0):
    """Color cinematográfico: cálido en luces, algo verdoso-azulado en sombras, saturación contenida."""
    lum = a.mean(-1, keepdims=True)
    a = lum + (a - lum) * 0.82
    a = a * np.array([1.06, 1.0, 0.86], np.float32) + (1 - lum) * np.array([-0.01, 0.012, 0.02], np.float32) * 0.6
    a = np.clip((a - 0.03) * 1.05, 0, 1) ** 1.05
    return a * (1 - dark)

yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.5 * (((xx - W / 2) / (W / 1.6)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2), 0, 1)[..., None].astype(np.float32)
grains = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]

def text_layer(items):
    """items: (texto, fuente, color, x, y, alpha, anchor). Devuelve RGBA."""
    lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
    for s, f, c, x, y, al, anc in items:
        if al <= 0: continue
        d.text((x + 2, y + 3), s, font=f, fill=(0, 0, 0, int(140 * al)), anchor=anc)
        d.text((x, y), s, font=f, fill=c + (int(255 * al),), anchor=anc)
    return np.asarray(lay, np.float32) / 255

def tracked(word, f, track):
    d = ImageDraw.Draw(Image.new("RGB", (8, 8))); return "".join(word)  # tracking simple vía espacios finos abajo

def _foto(nombre): return Image.open(A("assets", "archivo", nombre)).convert("RGB")
FOTOS = {k: _foto(v) for k, v in [("brody", "brody2002.jpg"), ("oscar", "oscar_web.jpg"), ("palma", "palma_web.jpg")]}
_bg = {}
def foto_llena(k, p, z0=1.03, z1=1.07, cy=0.5):
    """Foto horizontal a pantalla completa con acercamiento muy lento (sin mover la pantalla)."""
    im = FOTOS[k]; iw, ih = im.size; z = max(W / iw, H / ih) * (z0 + (z1 - z0) * p)
    cw, ch = W / z, H / z; x0 = (iw - cw) / 2; y0 = min(max(ih * cy - ch / 2, 0), ih - ch)
    return np.asarray(im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch)), np.float32) / 255
def foto_retrato(k, p):
    """Foto vertical: fondo desenfocado de la misma foto + la foto nítida a la derecha."""
    im = FOTOS[k]
    if k not in _bg:
        iw, ih = im.size; z = max(W / iw, H / ih)
        b = im.resize((int(iw * z), int(ih * z)), Image.BICUBIC); b = b.crop(((b.width - W) // 2, (b.height - H) // 3, (b.width - W) // 2 + W, (b.height - H) // 3 + H))
        _bg[k] = np.asarray(b.filter(ImageFilter.GaussianBlur(40)), np.float32) / 255 * 0.45
    hh = int(H * (0.96 + 0.03 * p)); ww = int(im.width * hh / im.height)
    fg = np.asarray(im.resize((ww, hh), Image.LANCZOS), np.float32) / 255
    out = _bg[k].copy(); x0 = int(W * 0.60 - ww / 2); y0 = (H - hh) // 2
    ys, xs = slice(max(y0, 0), min(y0 + hh, H)), slice(max(x0, 0), min(x0 + ww, W))
    out[ys, xs] = fg[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    return out

fade = lambda tn, t0, d=0.35: float(np.clip((tn - t0) / d, 0, 1))

def frame(i):
    tn = i / FPS; items = []; dark = 0.0
    oscar = [("3 ÓSCAR", serif(160), GOLD, W / 2, H / 2 - 40, fade(tn, T_OSCAR + 0.06, 0.3), "ms"),
             ("Mejor director", serif(60), CREAM, W / 2, H / 2 + 60, fade(tn, T_DIR), "ms"),
             ("Mejor guion adaptado", serif(60), CREAM, W / 2, H / 2 + 135, fade(tn, T_GUION), "ms"),
             ("Mejor actor", serif(60), CREAM, W / 2, H / 2 + 210, fade(tn, T_ACTOR), "ms")]
    if tn < T_PROT:
        a = clip("mixkit_2860.mp4", 1.0, tn); dark = 0.45
        items += [("El pianista", serif(170), CREAM, W / 2, H / 2 + 20, fade(tn, T_TIT, 0.5), "ms"),
                  ("2002", serif(76), GOLD, W / 2, H / 2 + 120, fade(tn, T_2002), "ms")]
    elif tn < T_PELI:
        a = foto_retrato("brody", (tn - T_PROT) / (T_PELI - T_PROT)); dark = 0.0
        items += [("Adrien Brody", serif(120), CREAM, W * 0.215, H / 2 + 40, fade(tn, T_BRODY, 0.4), "ms"),
                  ("Cannes, 2002", serif_i(52), GOLD, W * 0.215, H / 2 + 115, fade(tn, T_BRODY + 0.5, 0.4), "ms")]
    elif tn < T_OSCAR:
        a = foto_llena("palma", (tn - T_PELI) / (T_OSCAR - T_PELI)); dark = 0.15
        items += [("PALMA DE ORO", serif(110), GOLD, W / 2, H - 170, fade(tn, T_PALMA_W, 0.3), "ms"),
                  ("Cannes", serif_i(58), CREAM, W / 2, H - 95, fade(tn, T_PALMA_W + 0.6, 0.3), "ms")]
    else:
        a = foto_llena("oscar", (tn - T_OSCAR) / (DUR - T_OSCAR)); dark = 0.30
        items += [(s_, f_, c_, W * 0.20, y_, al_, "ms") for (s_, f_, c_, _x, y_, al_, _a) in oscar]
    arr = grade(a, dark) * vign
    if items:
        L = text_layer(items); arr = arr * (1 - L[..., 3:]) + L[..., :3] * L[..., 3:]
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * 0.025
    arr *= min(1, tn / 0.3) * min(1, (DUR - tn) / 0.9)
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

out = A("previews", "03_sin_spoilers_v3.mp4")
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-pix_fmt", "yuv420p",
                      "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for i in range(int(DUR * FPS)): p.stdin.write(frame(i).tobytes())
p.stdin.close(); p.wait(); print("OK", out, round(DUR, 1), "s")
