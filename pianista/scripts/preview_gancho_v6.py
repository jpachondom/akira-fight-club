"""Gancho v4 (El pianista): menos texto, imagen quieta, sonido sutil, sin pausa muerta.
Uso: python3 preview_gancho_v4.py -> previews/01_gancho_v4.mp4
"""
import subprocess, math, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, SR = 1920, 1080, 30, 48000
V_OFF = 0.0                       # voz editada (segunda toma, pausas de 0,4 s máx.)
V_END = 16.59                     # termina en "...antes de la ocupación."
DUR = (V_END - V_OFF) + 1.4
os.makedirs(A("render"), exist_ok=True); os.makedirs(A("previews"), exist_ok=True)

# tiempos del preview (= tiempo del audio - V_OFF), medidos con Whisper
T_VARSOVIA, T_1939 = 0.24, 2.42
T_PIANISTA, T_CHOPIN, T_MEDIA, T_MITAD = 3.76, 5.95, 6.96, 8.44
T_AVION, T_BOMBA, T_TRANS, T_ESA = 9.78, 10.26, 11.70, 13.08
T_FIN = V_END - V_OFF

rng = np.random.default_rng(7)
n = int(DUR * SR); t = np.arange(n) / SR

def lowpass(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def add(buf, t0, sig):
    i = int(t0 * SR); e = min(n, i + len(sig)); buf[i:e] += sig[: e - i]

def piano_note(freq, dur=2.6, vel=0.5):
    m = int(dur * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for k in range(1, 9):
        fk = freq * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        out += np.sin(2 * np.pi * fk * tt) * (1 / k ** 1.4) * np.exp(-tt * (1.0 + 0.8 * k))
    return out * np.minimum(1, tt / 0.006) * vel

midi = lambda nn: 440 * 2 ** ((nn - 69) / 12)

# ---------- voz ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(V_OFF), "-t", str(V_END - V_OFF), "-i",
                      A("audio", "voz_ed_gancho.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True).stdout
v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
f_ = int(0.15 * SR); v[-f_:] *= np.linspace(1, 0, f_)
voice = np.zeros(n); voice[: len(v)] = v

# ---------- piano (provisorio: arpegio propio en do sostenido menor, limpio, sin filtro de radio) ----------
music = np.zeros(n); notes = []
lh = [49, 56, 61, 64, 68, 64, 61, 56]
rh = {0: 76, 8: 75, 16: 73, 20: 71, 24: 73}
step = 0.36; k = 0
while T_PIANISTA - 0.1 + k * step < T_BOMBA:            # la música se corta en seco con la bomba
    tn = T_PIANISTA - 0.1 + k * step; nn = lh[k % 8] - (5 if (k // 16) % 2 else 0)
    notes.append((tn, nn)); add(music, tn, piano_note(midi(nn), 2.6, 0.20))
    if k in rh: notes.append((tn, rh[k])); add(music, tn, piano_note(midi(rh[k]), 3.0, 0.26))
    k += 1
i_b = int(T_BOMBA * SR); music[i_b:] = 0
music[i_b - 240:i_b] *= np.linspace(1, 0, 240)
# vuelve suave, lejano, con "Esa fue la última música..."
k = 0
while T_ESA + 0.2 + k * 0.5 < DUR - 0.6:
    tn = T_ESA + 0.2 + k * 0.5; add(music, tn, piano_note(midi([49, 56, 61, 64][k % 4]), 3.0, 0.11)); k += 1

# ---------- efectos sutiles ----------
fx = np.zeros(n)
def pulse(t0, amp):           # pulso grave corto para los títulos (no explosión)
    m = int(0.9 * SR); tt = np.arange(m) / SR
    add(fx, t0, np.sin(2 * np.pi * (45 + 25 * np.exp(-tt * 10)) * tt) * np.exp(-tt * 5) * amp)
pulse(T_VARSOVIA, 0.25); pulse(T_1939, 0.25)
m = int(2.2 * SR); tt = np.arange(m) / SR       # bomba: golpe sordo y lejano
thud = lowpass(rng.standard_normal(m), 120) * np.exp(-tt * 2.5) * 3.0 + np.sin(2 * np.pi * 38 * tt) * np.exp(-tt * 3) * 0.4
add(fx, T_BOMBA, thud * 0.35)
fx += lowpass(rng.standard_normal(n), 3000) * 10 ** (-60 / 20)      # ambiente de pieza muy bajo

# dron grave muy discreto que sube un poco hacia la bomba
dr = sum(a * (2 * ((t * midi(nn)) % 1) - 1) for nn, a in [(37, 0.5), (44, 0.35), (49, 0.25)])
dr = lowpass(dr, 500)
den = np.clip((t - T_MITAD) / (T_BOMBA - T_MITAD), 0, 1) ** 2 * 0.10; den[i_b:] = 0
music += dr * den

# ---------- mezcla: música siempre bastante debajo de la voz ----------
venv = lowpass(np.abs(voice), 5); duck = 1 - 0.5 * np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
mix = voice + music * duck * 0.30 + fx * 0.5
fo = int(0.8 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
mix /= np.abs(mix).max() * 1.05
tmp = A("render", "gancho_tmp.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=mix.tobytes())
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float([l for l in meas.splitlines() if " I:" in l][-1].split()[1])
wav = A("render", "gancho_mix.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={-14.5 - I:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=false", wav])

# ======================= VIDEO =======================
FT = A("assets", "fonts")
serif_b = lambda s: ImageFont.truetype(os.path.join(FT, "CrimsonText-Bold.ttf"), s)
CREAM = (237, 227, 209)
load = lambda f: Image.open(A("assets", "archivo", f)).convert("RGB")
img_heinkel = load("heinkel.jpg").crop((0, 0, 560, 420))
img_praga, img_fuego = load("praga1939.jpg"), load("fuego1939.jpg")
img_r45, img_c45 = load("ruinas1945.jpg"), load("castillo1945.jpg")

def kenburns(img, p, z0, z1, dx=0.0):
    iw, ih = img.size; base = max(W / iw, H / ih); z = base * (z0 + (z1 - z0) * p)
    cw, ch = W / z, H / z; cx = iw / 2 + dx * (iw - cw) / 2 * (2 * p - 1); cy = ih / 2
    return img.resize((W, H), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

def warm(im, gain=1.0):
    g = np.asarray(im.convert("L"), dtype=np.float32) / 255
    g = np.clip((g - 0.06) * 1.12, 0, 1) * gain
    return np.stack([g, g * 0.9, g * 0.74], -1)

def title(word, size, track):
    im = Image.new("RGB", (W, H), (6, 4, 3)); d = ImageDraw.Draw(im); f = serif_b(size)
    ws = [d.textlength(c, font=f) for c in word]; tw = sum(ws) + track * (len(word) - 1); x = (W - tw) / 2
    for c, w_ in zip(word, ws): d.text((x, H / 2 + size * 0.33), c, font=f, fill=CREAM, anchor="ls"); x += w_ + track
    return np.asarray(im, np.float32) / 255

yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.55 * (((xx - W / 2) / (W / 1.6)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2), 0, 1)[..., None].astype(np.float32)
grains = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]

def onair(level, zoom):
    """Solo una luz roja de 'al aire' en la penumbra del estudio, sin texto."""
    im = Image.new("RGB", (W, H), (12, 8, 6)); d = ImageDraw.Draw(im)
    r2 = np.random.default_rng(3)
    for _ in range(14):
        x, y, r = r2.uniform(0, W), r2.uniform(0, H), r2.uniform(30, 110); c = int(r2.uniform(18, 40))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(c + 14, c, c // 2))
    im = im.filter(ImageFilter.GaussianBlur(45)).convert("RGBA")
    cx, cy = W * 0.5, H * 0.46
    glow = Image.new("RGBA", (W, H)); dg = ImageDraw.Draw(glow)
    dg.ellipse((cx - 260, cy - 260, cx + 260, cy + 260), fill=(255, 50, 25, int(110 * level)))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    lamp = Image.new("RGBA", (W, H)); dl = ImageDraw.Draw(lamp)
    dl.ellipse((cx - 70, cy - 70, cx + 70, cy + 70), fill=(int(40 + 190 * level), int(14 + 30 * level), 10), outline=(55, 40, 30), width=8)
    dl.ellipse((cx - 30, cy - 38, cx + 6, cy - 10), fill=(255, 255, 255, int(70 * level)))
    im = Image.alpha_composite(Image.alpha_composite(im, glow), lamp).convert("RGB")
    if zoom != 1.0:
        w2, h2 = int(W * zoom), int(H * zoom); im = im.resize((w2, h2), Image.BICUBIC).crop(((w2 - W) // 2, (h2 - H) // 2, (w2 - W) // 2 + W, (h2 - H) // 2 + H))
    return np.asarray(im, np.float32) / 255

def keyboard(tnow, pan, kw=120):
    im = Image.new("RGB", (W, H), (10, 7, 5)); d = ImageDraw.Draw(im)
    first = 36; white = [m for m in range(first, first + 48) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]
    lit = {}
    for tn, nn in notes:
        if 0 <= tnow - tn < 0.9: lit[nn] = max(lit.get(nn, 0), 1 - (tnow - tn) / 0.9)
    top, x0, xpos = 260, -pan, {}
    for i, m in enumerate(white):
        x = x0 + i * kw; xpos[m] = x; l = lit.get(m, 0)
        d.rectangle((x + 3, top + int(10 * l), x + kw - 3, H), fill=(int(205 + 25 * l), int(194 + 20 * l), int(168 - 25 * l)))
    for m in range(first, first + 48):
        if m % 12 in (1, 3, 6, 8, 10) and (m - 1) in xpos:
            x = xpos[m - 1] + kw * 0.68; l = lit.get(m, 0)
            d.rectangle((x, top, x + kw * 0.62, top + 480 + int(8 * l)), fill=(int(20 + 60 * l), int(14 + 40 * l), int(10 + 15 * l)))
    arr = np.asarray(im, np.float32) / 255
    light = np.clip(1.15 - ((xx - W * 0.3) / (W * 0.9)) ** 2 - ((yy - H * 0.2) / H) ** 2, 0.15, 1)[..., None]
    return arr * light

_clip_cache = {}
def clip_frame(name, start, tl, zoom=1.0):
    """Cuadro de un clip de stock (Mixkit) a 30 fps, sin mover la pantalla."""
    key = (name, start)
    if key not in _clip_cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", "4", "-i", A("assets", "stock", name),
                              "-vf", f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        _clip_cache[key] = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    fr = _clip_cache[key]; im = Image.fromarray(fr[min(len(fr) - 1, int(tl * FPS))])
    if zoom != 1.0:
        w2, h2 = int(W * zoom), int(H * zoom); im = im.resize((w2, h2), Image.BICUBIC).crop(((w2 - W) // 2, (h2 - H) // 2, (w2 - W) // 2 + W, (h2 - H) // 2 + H))
    return im

def xfade(a, b, p): return a * (1 - p) + b * p

def frame(i):
    tn = i / FPS
    if tn < T_VARSOVIA: arr = np.zeros((H, W, 3), np.float32)
    elif tn < T_1939: arr = title("VARSOVIA", 300, 18)
    elif tn < T_PIANISTA: arr = title("1939", 440, 0)
    elif tn < T_CHOPIN: arr = warm(clip_frame("mixkit_3287.mp4", 2.0, tn - T_PIANISTA))            # manos al piano
    elif tn < T_MEDIA: arr = warm(clip_frame("mixkit_44049.mp4", 1.0, tn - T_CHOPIN))             # micrófono antiguo
    elif tn < T_MITAD: arr = warm(clip_frame("mixkit_43768.mp4", 3.0, tn - T_MEDIA))              # interior del piano
    elif tn < T_AVION: arr = warm(clip_frame("mixkit_43776.mp4", 2.0, tn - T_MITAD))              # manos, más cerca
    elif tn < T_AVION: arr = onair(1.0, 1.15 + 0.05 * (tn - T_MITAD) / (T_AVION - T_MITAD))
    elif tn < T_BOMBA: arr = warm(kenburns(img_heinkel, (tn - T_AVION) / (T_BOMBA - T_AVION), 1.02, 1.05))
    elif tn < T_TRANS: arr = warm(kenburns(img_praga, (tn - T_BOMBA) / (T_TRANS - T_BOMBA), 1.04, 1.08))
    elif tn < T_ESA: arr = warm(clip_frame("mixkit_44049.mp4", 1.0, 1.36), 0.35)   # el micrófono queda a oscuras, quieto
    else:
        p = (tn - T_ESA) / (DUR - T_ESA)
        a = warm(kenburns(img_r45, min(1, p * 1.8), 1.04, 1.09))
        b = warm(kenburns(img_c45, max(0, p * 1.8 - 0.8), 1.04, 1.08, dx=0.2))
        arr = a if p < 0.5 else b
        arr *= np.clip((DUR - tn) / 0.8, 0, 1)                   # fundido a negro final
        arr *= np.clip((tn - T_ESA) / 0.4, 0, 1)                 # entra con fundido corto
    arr = arr * vign
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    return (np.clip(arr + g * 0.03, 0, 1) * 255).astype(np.uint8)

out = A("previews", "01_gancho_v6.mp4")
proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                         "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-pix_fmt", "yuv420p",
                         "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for i in range(int(DUR * FPS)): proc.stdin.write(frame(i).tobytes())
proc.stdin.close(); proc.wait(); print("OK", out, round(DUR, 1), "s")
