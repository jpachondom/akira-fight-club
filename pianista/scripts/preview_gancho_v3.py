"""Preview del gancho (El pianista). Audio de prueba: solo para revisar ritmo y sincronía.
Uso: python3 preview_gancho.py  -> previews/01_gancho.mp4
"""
import subprocess, math, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H, FPS, DUR = 1920, 1080, 30, 17.3
SR = 48000
V_OFF = 26.80         # segunda toma del gancho, versión mejorada por el usuario
os.makedirs(A("render"), exist_ok=True); os.makedirs(A("previews"), exist_ok=True)

# ---- tiempos (segundos del preview, sacados de Whisper) ----
T_VARSOVIA, T_23, T_1939 = 0.46, 1.36, 2.54
T_PIANISTA, T_CHOPIN, T_MEDIA, T_MITAD = 4.26, 6.70, 8.06, 10.14
T_AVION, T_BOMBA, T_CORTE, T_NEGRO = 11.98, 12.54, 15.32, 15.80

# ======================= AUDIO =======================
n = int(DUR * SR); t = np.arange(n) / SR
rng = np.random.default_rng(7)

def env_at(t0, dur):
    i0 = int(t0 * SR); m = int(dur * SR); return i0, m

def lowpass(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def boom(t0, amp=1.0, dur=2.2):
    i0, m = env_at(t0, dur); tt = np.arange(m) / SR
    f = 32 + 50 * np.exp(-tt * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 2.2)
    click = rng.standard_normal(m) * np.exp(-tt * 60) * 0.5
    out = (s + lowpass(click, 900)) * amp
    seg = slice(i0, min(n, i0 + m)); return seg, out[: seg.stop - seg.start]

def explosion(t0):
    i0, m = env_at(t0, 4.5); tt = np.arange(m) / SR
    nz = rng.standard_normal(m)
    body = lowpass(nz, 400) * np.exp(-tt * 1.1) * 4.0
    crack = nz * np.exp(-tt * 18) * 0.6
    rumble = np.sin(2 * np.pi * np.cumsum(28 + 20 * np.exp(-tt * 3)) / SR) * np.exp(-tt * 0.9)
    out = body + crack + rumble * 0.9
    seg = slice(i0, min(n, i0 + m)); return seg, out[: seg.stop - seg.start]

def piano_note(freq, dur=2.5, vel=0.5):
    m = int(dur * SR); tt = np.arange(m) / SR; out = np.zeros(m)
    for k in range(1, 9):
        fk = freq * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        out += np.sin(2 * np.pi * fk * tt) * (1 / k ** 1.3) * np.exp(-tt * (1.2 + 0.7 * k))
    att = np.minimum(1, tt / 0.004)
    return out * att * vel

def midi(nn): return 440 * 2 ** ((nn - 69) / 12)

mix_voice = np.zeros(n); mix_music = np.zeros(n); mix_fx = np.zeros(n)

# voz de prueba
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(V_OFF), "-t", str(15.88), "-i",
                      A("audio", "voz_mejorada48k.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True).stdout
v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
fade = int(0.08 * SR); v[-fade:] *= np.linspace(1, 0, fade)
mix_voice[: len(v)] += v

# piano "en la radio": arpegio lento en do sostenido menor (provisorio, no es el Nocturno)
notes = []  # (tiempo, midi) para iluminar el teclado
lh = [49, 56, 61, 64, 68, 64, 61, 56]       # C#3 G#3 C#4 E4 G#4 ...
rh = {0: 76, 8: 75, 16: 73, 20: 71, 24: 73}  # melodía escueta E5 D#5 C#5 B4 C#5
step = 0.34; tt0 = 4.10; k = 0
while tt0 + k * step < T_CORTE:
    tn = tt0 + k * step; nn = lh[k % 8] - (5 if (k // 16) % 2 else 0)
    notes.append((tn, nn))
    s = piano_note(midi(nn), 2.4, 0.22); i = int(tn * SR); e = min(n, i + len(s)); mix_music[i:e] += s[: e - i]
    if k in rh:
        notes.append((tn, rh[k])); s = piano_note(midi(rh[k]), 3.0, 0.32); e = min(n, i + len(s)); mix_music[i:e] += s[: e - i]
    k += 1
# sonido de radio antigua: banda 300-3400 Hz + leve saturación
from numpy.fft import rfft, irfft, rfftfreq
F = rfft(mix_music); fr = rfftfreq(n, 1 / SR); F[(fr < 300) | (fr > 3400)] *= 0.08
mix_music = np.tanh(irfft(F, n) * 2.2) * 0.5
# tras la bomba el piano tiembla (wow) y muere en el corte
wob = np.ones(n); i_b = int(T_BOMBA * SR); i_c = int(T_CORTE * SR)
wob[i_b:i_c] = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 7 * t[i_b:i_c]))
mix_music *= wob; mix_music[i_c:] = 0

# dron de tensión (cuerdas graves) que crece hacia la bomba
dr = np.zeros(n)
for f0, a in [(midi(37), 0.5), (midi(44), 0.35), (midi(49), 0.25), (midi(50), 0.10)]:
    dr += a * (2 * ((t * f0 + 0.3 * np.sin(2 * np.pi * 0.2 * t)) % 1) - 1)
dr = lowpass(dr, 700)
dren = np.clip((t - 4.0) / 5, 0, 1) * 0.15 + np.clip((t - T_MITAD) / (T_BOMBA - T_MITAD), 0, 1) ** 2 * 0.30
dren[i_b:] = 0
mix_music += dr * dren

# golpes, explosión, estática
for tb, amp in [(T_VARSOVIA, 0.35), (T_1939, 0.35)]:
    seg, o = boom(tb, amp); mix_fx[seg] += o
seg, o = explosion(T_BOMBA); mix_fx[seg] += lowpass(o, 180) * 0.35  # bomba lejana y apagada
i0, m = int(T_CORTE * SR), int(0.62 * SR)
st = rng.standard_normal(m); st = st - lowpass(st, 1500)
crack = (rng.random(m) > 0.9985) * rng.standard_normal(m) * 4
mix_fx[i0:i0 + m] += (st * 0.18 + crack * 0.25) * np.linspace(1, 0.2, m)
mix_fx[i0 + m:] *= np.linspace(1, 0, n - i0 - m) ** 3  # cola de la explosión se apaga en silencio

# ducking de la música bajo la voz
venv = np.abs(mix_voice); venv = lowpass(venv, 6); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
mix = mix_voice * 1.0 + mix_music * duck * 0.55 + mix_fx * 0.45
mix += lowpass(rng.standard_normal(n), 3000) * 10 ** (-58 / 20)  # ambiente de pieza muy bajo
mix /= np.abs(mix).max() * 1.05
_tmp = A("render", "gancho_tmp.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", _tmp], input=mix.tobytes())
_m = subprocess.run(["ffmpeg", "-hide_banner", "-i", _tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
_I = float([l for l in _m.splitlines() if " I:" in l][-1].split()[1])
GAIN = -14.0 - _I
wav = A("render", "gancho_mix.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-af", f"volume={GAIN:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=false", "-ar", str(SR), wav], input=mix.astype(np.float64).tobytes())

# ======================= VIDEO =======================
FT = A("assets", "fonts")
serif_b = lambda s: ImageFont.truetype(os.path.join(FT, "CrimsonText-Bold.ttf"), s)
serif_i = lambda s: ImageFont.truetype(os.path.join(FT, "CrimsonText-Italic.ttf"), s)
def sans(s, wght=600):
    f = ImageFont.truetype(os.path.join(FT, "IBMPlexSans.ttf"), s)
    try: f.set_variation_by_axes([100, wght])
    except Exception: pass
    return f
CREAM = (237, 227, 209); RED = (225, 45, 30)

def load(name): return Image.open(A("assets", "archivo", name)).convert("RGB")
img_heinkel = load("heinkel.jpg").crop((0, 0, 560, 420))   # avión y bombas
img_praga = load("praga1939.jpg"); img_fuego = load("fuego1939.jpg")

def kenburns(img, p, z0=1.05, z1=1.18, dx=0.0, dy=0.0):
    iw, ih = img.size; base = max(W / iw, H / ih); z = base * (z0 + (z1 - z0) * p)
    cw, ch = W / z, H / z; cx = iw / 2 + dx * (iw - cw) / 2 * (2 * p - 1); cy = ih / 2 + dy * (ih - ch) / 2 * (2 * p - 1)
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    return img.resize((W, H), Image.BICUBIC, box=box)

def bw_warm(im):
    g = np.asarray(im.convert("L"), dtype=np.float32) / 255
    g = np.clip((g - 0.06) * 1.15, 0, 1)
    return np.stack([g * 1.0, g * 0.9, g * 0.74], -1)

def text_center(d, s, font, y, fill, track=0):
    if track:
        ws = [d.textlength(c, font=font) for c in s]; tw = sum(ws) + track * (len(s) - 1); x = (W - tw) / 2
        for c, w_ in zip(s, ws): d.text((x, y), c, font=font, fill=fill, anchor="ls"); x += w_ + track
    else:
        d.text((W / 2, y), s, font=font, fill=fill, anchor="ms")

def scaled_layer(layer, sc):
    if abs(sc - 1) < 1e-3: return layer
    w2, h2 = int(W * sc), int(H * sc); L = layer.resize((w2, h2), Image.BICUBIC)
    out = Image.new("RGBA", (W, H)); out.paste(L, ((W - w2) // 2, (H - h2) // 2)); return out

def punch(dt, a=0.0, k=14):  # sin golpes de zoom (pedido: pantalla quieta)
    return 1

yy, xx = np.mgrid[0:H, 0:W]
vign = np.clip(1 - 0.55 * (((xx - W / 2) / (W / 1.6)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2), 0, 1)[..., None].astype(np.float32)
grains = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]

def studio_bg(p, zoom=1.0, flick=1.0):
    """Estudio de radio a oscuras con la lámpara AL AIRE (gráfico propio)."""
    im = Image.new("RGB", (W, H), (14, 9, 6)); d = ImageDraw.Draw(im)
    # bokeh cálido
    r2 = np.random.default_rng(3)
    for _ in range(16):
        x, y, r = r2.uniform(0, W), r2.uniform(0, H * 0.7), r2.uniform(30, 110)
        c = int(r2.uniform(25, 55)); d.ellipse((x - r, y - r, x + r, y + r), fill=(c + 20, c, c // 2))
    im = im.filter(ImageFilter.GaussianBlur(40))
    lamp = Image.new("RGBA", (W, H)); dl = ImageDraw.Draw(lamp)
    bw, bh = 620, 210; x0, y0 = (W - bw) / 2, (H - bh) / 2 - 40
    glow = Image.new("RGBA", (W, H)); dg = ImageDraw.Draw(glow)
    dg.rounded_rectangle((x0 - 40, y0 - 40, x0 + bw + 40, y0 + bh + 40), 60, fill=(255, 60, 30, int(150 * flick)))
    glow = glow.filter(ImageFilter.GaussianBlur(60))
    dl.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), 26, fill=(int(150 * flick) + 40, 20, 12), outline=(60, 40, 30), width=10)
    dl.text((W / 2, y0 + bh / 2 + 4), "AL AIRE", font=sans(120, 700), fill=(255, int(200 * flick) + 40, int(170 * flick) + 30), anchor="mm")
    im = Image.alpha_composite(im.convert("RGBA"), glow); im = Image.alpha_composite(im, lamp)
    if zoom != 1.0: im = scaled_layer(im, zoom)
    return im.convert("RGB")

def keyboard(tnow, pan):
    im = Image.new("RGB", (W, H), (10, 7, 5)); d = ImageDraw.Draw(im)
    kw = 120; first = 36  # C2
    white = [m for m in range(first, first + 48) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]
    lit = {}
    for tn, nn in notes:
        if 0 <= tnow - tn < 0.9: lit[nn] = max(lit.get(nn, 0), 1 - (tnow - tn) / 0.9)
    x0 = -pan; top, bot = 260, 1080
    xpos = {}
    for i, m in enumerate(white):
        x = x0 + i * kw; xpos[m] = x; l = lit.get(m, 0)
        c = (int(200 + 40 * l), int(190 + 30 * l), int(165 - 40 * l))
        d.rectangle((x + 3, top + (14 if l else 0), x + kw - 3, bot), fill=c)
    for m in range(first, first + 48):
        if m % 12 in (1, 3, 6, 8, 10) and (m - 1) in xpos:
            x = xpos[m - 1] + kw * 0.68; l = lit.get(m, 0)
            d.rectangle((x, top, x + kw * 0.62, top + 480 + (10 if l else 0)), fill=(int(20 + 120 * l), int(14 + 70 * l), int(10 + 20 * l)))
    # luz lateral cálida
    arr = np.asarray(im, dtype=np.float32) / 255
    light = np.clip(1.15 - ((xx - W * 0.3) / (W * 0.9)) ** 2 - ((yy - H * 0.2) / H) ** 2, 0.15, 1)[..., None]
    return Image.fromarray((np.clip(arr * light, 0, 1) * 255).astype(np.uint8))

def waves(tnow, p):
    im = Image.new("RGB", (W, H), (12, 9, 7)); d = ImageDraw.Draw(im)
    cx, cy = W * 0.52, H * 0.5
    for i in range(7):
        r = ((tnow * 260 + i * 160) % 1150)
        a = max(0, 1 - r / 1150)
        c = tuple(int(v * a) for v in (225, 180, 120))
        d.ellipse((cx - r, cy - r * 0.62, cx + r, cy + r * 0.62), outline=c, width=3)
    d.ellipse((cx - 14, cy - 14, cx + 14, cy + 14), fill=RED)
    d.text((cx + 34, cy + 10), "VARSOVIA", font=sans(44, 600), fill=CREAM, anchor="ls")
    d.text((W / 2, H - 110), "MEDIA POLONIA ESCUCHA", font=sans(40, 500), fill=(170, 155, 135), anchor="ms")
    return scaled_layer(im.convert("RGBA"), 1 + 0.02 * p).convert("RGB")

def frame(i):
    tnow = i / FPS
    shake = (0, 0); flash = 0.0; arr = None; overlay = None
    if tnow < T_VARSOVIA:
        arr = np.zeros((H, W, 3), np.float32)
    elif tnow < T_23:
        lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
        text_center(d, "VARSOVIA", serif_b(300), H / 2 + 105, CREAM, track=18)
        lay = scaled_layer(lay, punch(tnow - T_VARSOVIA) * 1)
        bg = Image.new("RGBA", (W, H), (6, 4, 3, 255)); arr = np.asarray(Image.alpha_composite(bg, lay).convert("RGB"), np.float32) / 255
        dt = tnow - T_VARSOVIA; shake = (int(14 * math.exp(-dt * 10) * math.sin(dt * 90)), 0)
    elif tnow < T_PIANISTA:
        p = (tnow - T_23) / (T_PIANISTA - T_23)
        bg = bw_warm(kenburns(img_praga, p, 1.08, 1.12)) * 0.28
        lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
        a = int(255 * min(1, (tnow - T_23) / 0.3))
        text_center(d, "VARSOVIA", serif_b(96), 250, CREAM + (a,), track=14)
        text_center(d, "23 DE SEPTIEMBRE", sans(46, 600), 340, (210, 170, 110, a), track=10)
        if tnow >= T_1939:
            l2 = Image.new("RGBA", (W, H)); d2 = ImageDraw.Draw(l2)
            text_center(d2, "1939", serif_b(440), H / 2 + 300, CREAM)
            l2 = scaled_layer(l2, punch(tnow - T_1939, 0.3) * 1)
            lay = Image.alpha_composite(lay, l2)
            dt = tnow - T_1939; shake = (int(18 * math.exp(-dt * 9) * math.sin(dt * 80)), int(8 * math.exp(-dt * 9) * math.cos(dt * 70)))
        base = Image.fromarray((bg * 255).astype(np.uint8)).convert("RGBA")
        arr = np.asarray(Image.alpha_composite(base, lay).convert("RGB"), np.float32) / 255
    elif tnow < T_CHOPIN:
        p = (tnow - T_PIANISTA) / (T_CHOPIN - T_PIANISTA)
        im = studio_bg(p, 1.0 + 0.04 * p, 1.0)
        d = ImageDraw.Draw(im); d.text((110, H - 110), "POLSKIE RADIO · VARSOVIA", font=sans(38, 600), fill=(190, 160, 120))
        arr = np.asarray(im, np.float32) / 255
    elif tnow < T_MEDIA:
        p = (tnow - T_CHOPIN) / (T_MEDIA - T_CHOPIN)
        im = keyboard(tnow, 700 + 160 * p); d = ImageDraw.Draw(im)
        d.text((110, 150), "Chopin, en vivo", font=serif_i(86), fill=CREAM)
        arr = np.asarray(im, np.float32) / 255
    elif tnow < T_MITAD:
        p = (tnow - T_MEDIA) / (T_MITAD - T_MEDIA)
        arr = np.asarray(waves(tnow, p), np.float32) / 255
    elif tnow < T_AVION:
        p = (tnow - T_MITAD) / (T_AVION - T_MITAD)
        fl = 1.0 if (int(tnow * 17) % 7) else 0.55
        im = studio_bg(p, 1.08 + 0.06 * p, 1.0)
        arr = np.asarray(im, np.float32) / 255
    elif tnow < T_BOMBA:
        p = (tnow - T_AVION) / (T_BOMBA - T_AVION)
        arr = bw_warm(kenburns(img_heinkel, p, 1.02, 1.06))
        shake = (int(rng.normal(0, 3)), int(rng.normal(0, 3)))
    elif tnow < T_CORTE:
        dt = tnow - T_BOMBA
        img = img_praga if dt < 1.0 else img_fuego
        p = dt / (T_CORTE - T_BOMBA)
        arr = bw_warm(kenburns(img, p, 1.06, 1.10)) * 0.95
        amp = 40 * math.exp(-dt * 2.2) + 4
        shake = (int(rng.normal(0, amp)), int(rng.normal(0, amp * 0.6)))
        flash = max(0, 1 - dt / 0.18)
    elif tnow < T_NEGRO:
        g = rng.random((H // 4, W // 4)).astype(np.float32)
        g = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.NEAREST), np.float32) / 255
        arr = np.stack([g, g * 0.95, g * 0.88], -1) * 0.7
        arr *= 0.5
    else:
        arr = np.zeros((H, W, 3), np.float32)
    # sin temblor de pantalla
    # grado: viñeta, grano, destello
    arr = arr * vign
    g = grains[i % len(grains)]; g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:H, :W, None]
    arr = arr + g * 0.035
    # sin destello blanco
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

out = A("previews", "01_gancho_v3.mp4")
proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                         "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-pix_fmt", "yuv420p",
                         "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for i in range(int(DUR * FPS)):
    proc.stdin.write(frame(i).tobytes())
proc.stdin.close(); proc.wait(); print("OK", out)
