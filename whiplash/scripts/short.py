"""Short vertical (1080x1920) de Whiplash: gancho ("...una historia de jazz de 1937 que la película te cuenta... mal.")
+ dato 7 (la historia real de Parker) + tarjeta final con la marca.
Uso: python3 short.py -> publicacion/short_whiplash.mp4 (lee render/p16_*.mp4 y render/mix.wav)"""
import os, sys, json, math, subprocess, unicodedata, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R
from logo import sfx_vhs, _logo, FONDO as _F
A = R.A
W, H, FPS, SR = 1080, 1920, 30, 48000
TRAMOS = [(0.0, 21.75), (R.G(266.20) - 0.05, R.V(280.52) - 0.2)]       # (inicio, fin) en el video largo
CARD = 4.4
LT = sum(b - a for a, b in TRAMOS); DUR = LT + CARD
CORTES = list(np.cumsum([b - a for a, b in TRAMOS]))
AMBAR, ROJO, BLANCO, HUESO = (250, 190, 70), (225, 30, 30), (255, 250, 240), (236, 226, 208)
anton = lambda s: ImageFont.truetype(A("assets", "fonts", "Anton-Regular.ttf"), s)
bebas = lambda s: ImageFont.truetype(A("assets", "fonts", "BebasNeue-Regular.ttf"), s)
S = A("render", "short_src.mkv")

# 1) tramos del video largo (render a crf 17 + mezcla final), unidos
if not os.path.exists(S) or "--rehacer" in sys.argv:
    partes = []
    for k, (a, b) in enumerate(TRAMOS):                 # cada tramo por separado (un solo filtro con los dos se queda sin memoria)
        p = A("render", f"short_t{k}.mkv"); partes.append(p)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", A("render", "lista16.txt"), "-i", A("render", "mix.wav"),
                        "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-map", "0:v", "-map", "1:a",    # -ss de salida: corte exacto en video y audio
                        "-af", f"afade=t=in:d=0.03,afade=t=out:st={b - a - 0.05:.3f}:d=0.05", "-c:v", "libx264", "-crf", "14", "-preset", "fast",
                        "-c:a", "pcm_s16le", p], check=True)
    open(A("render", "short_lista.txt"), "w").write("".join(f"file '{p}'\n" for p in partes))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", A("render", "short_lista.txt"), "-c", "copy", S], check=True)

# 2) subtítulos por palabra (tiempos de la voz -> tiempo del short)
FIX = {unicodedata.normalize("NFC", k): v for k, v in {"Joe": "Jo", "Catherine.": "catering.", "Óscars.": "Óscar."}.items()}
ws = []
off = 0.0
for a, b in TRAMOS:
    for seg in json.load(open(A("audio", "voz_ed_words.json"))):
        for w in seg["words"]:
            s, e = R.V(w["s"]), R.V(w["e"])
            if a <= s and e <= b + 0.05: k_ = unicodedata.normalize("NFC", w["w"].strip()); ws.append([FIX.get(k_, k_), s - a + off, e - a + off])
    off += b - a
grupos, g = [], []
for w, s, e in ws:
    if g and (len(g) >= 3 or s - g[-1][2] > 0.45 or g[-1][0][-1] in ".,?"): grupos.append(g); g = []
    g.append([w, s, e])
grupos.append(g)

def cubrir(im, w, h):
    sc = max(w / im.width, h / im.height); im = im.resize((math.ceil(im.width * sc), math.ceil(im.height * sc)), Image.BILINEAR)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
VY, VH, VW = 640, 608, 1080      # cuadro completo: no se cortan los rótulos de los lados
yy, xx = np.mgrid[0:H, 0:W]
vig = np.clip(1 - 0.5 * (((xx - W / 2) / (W * 0.7)) ** 2 + ((yy - H / 2) / (H * 0.6)) ** 2), 0, 1)[..., None].astype(np.float32)

def titulo(d):
    d.text((W / 2, 360), "LA HISTORIA QUE", font=anton(96), fill=BLANCO, anchor="ms", stroke_width=6, stroke_fill=(0, 0, 0))
    d.text((W / 2, 490), "WHIPLASH TE MINTIÓ", font=anton(104), fill=ROJO, anchor="ms", stroke_width=7, stroke_fill=(0, 0, 0))

def subt(d, t):
    act = None
    for k, gr in enumerate(grupos):
        fin = grupos[k + 1][0][1] if k + 1 < len(grupos) else gr[-1][2] + 0.5
        lim = next((c for c in CORTES if c > gr[0][1]), DUR)          # el subtítulo no cruza al otro tramo
        if gr[0][1] - 0.05 <= t < min(fin, gr[-1][2] + 0.9, lim): act = gr
    if not act: return
    f = anton(88); esp = d.textlength(" ", font=f)
    total = sum(d.textlength(w.upper(), font=f) for w, s, e in act) + esp * (len(act) - 1); x = W / 2 - total / 2
    for w, s, e in act:
        c = AMBAR if s - 0.03 <= t else BLANCO
        d.text((x, 1500), w.upper(), font=f, fill=c, anchor="ls", stroke_width=7, stroke_fill=(0, 0, 0)); x += d.textlength(w.upper(), font=f) + esp

def marco(fr, t):
    im = Image.fromarray(fr)
    bg = cubrir(im.resize((240, 135), Image.BILINEAR), 270, 480).filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR)
    out = Image.fromarray((np.asarray(bg, np.float32) / 255 * 0.38 * vig * 255).astype(np.uint8))
    out.paste(im.resize((VW, VH), Image.LANCZOS).crop(((VW - W) // 2, 0, (VW - W) // 2 + W, VH)), (0, VY))
    d = ImageDraw.Draw(out); d.line([(0, VY - 2), (W, VY - 2)], fill=(0, 0, 0), width=4)
    titulo(d); subt(d, t)
    return np.asarray(out)

LG = _logo(820); FONDO = np.asarray(Image.fromarray((np.clip(_F, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) / 255
def tarjeta(tl):
    a = min(1, tl / 0.3); out = FONDO.copy()
    lh, lw = LG.shape[:2]; x0, y0 = W // 2 - lw // 2, 560 - lh // 2
    reg = out[y0:y0 + lh, x0:x0 + lw]; out[y0:y0 + lh, x0:x0 + lw] = reg * (1 - LG[..., 3:] * a) + LG[..., :3] * LG[..., 3:] * a
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    b = min(1, max(0, (tl - 0.35) / 0.3)); c = min(1, max(0, (tl - 0.9) / 0.3))
    d.text((W / 2, 1000), "EL ANÁLISIS COMPLETO", font=bebas(80), fill=HUESO + (int(255 * b),), anchor="ms")
    d.text((W / 2, 1125), "WHIPLASH", font=anton(140), fill=AMBAR + (int(255 * b),), anchor="ms")
    if c > 0:
        d.rounded_rectangle([W / 2 - 330, 1200, W / 2 + 330, 1310], radius=55, fill=(214, 18, 18, int(255 * c)))
        d.text((W / 2, 1257), "▶  VER EL VIDEO", font=bebas(70), fill=BLANCO, anchor="mm")
    d.text((W / 2, 1400), "en el canal · Videoclub 64", font=bebas(58), fill=HUESO, anchor="ms")
    arr = np.asarray(im).astype(np.float32); f = int(tl * FPS)
    if f < 4:
        k = (4 - f) / 4; r = np.random.default_rng(f)
        for _ in range(3):
            y = r.integers(0, H - 80); h = r.integers(10, 50); arr[y:y + h] = np.roll(arr[y:y + h], int(r.integers(-40, 40) * k), axis=1)
    arr[::3] *= 0.93
    return np.clip(arr, 0, 255).astype(np.uint8)

# 3) audio: los tramos + la música del dato 7 sigue bajo la tarjeta + clunk VHS
def leer(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(np.float64)
au = np.zeros(int(DUR * SR) + SR); x = leer(S); au[:len(x)] = x
b1 = TRAMOS[-1][1]
st = np.load(A("render", "stems.npy"))[1]                 # música sola del video largo (ya con su nivel), 6 kHz
seg_m = st[int((b1) * len(st) / R.DUR):int((b1 + CARD) * len(st) / R.DUR)]
mus = np.interp(np.linspace(0, len(seg_m) - 1, int(CARD * SR)), np.arange(len(seg_m)), seg_m)
mus *= 0.3 * np.sqrt((x ** 2).mean()) / (np.sqrt((mus ** 2).mean()) + 1e-9)   # música a ~-10 dB de la voz bajo la tarjeta
mus *= np.minimum(1, np.linspace(CARD, 0, len(mus)) / 1.8)
i0 = int(LT * SR); au[i0:i0 + len(mus)] += mus
v = sfx_vhs(SR) * 1.6; au[i0:i0 + len(v)] += v
au = au[:int(DUR * SR)]; au[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
au /= max(1.0, np.abs(au).max() / 0.95)
wav = A("render", "short_tmp.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", wav], input=au.tobytes())

out = A("publicacion", "short_whiplash.mp4")
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", S, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
                        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ac", "2",
                        "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
fsz = 1920 * 1080 * 3; fr = None
for i in range(int(DUR * FPS)):
    t = i / FPS
    if t < LT:
        b = dec.stdout.read(fsz)
        if len(b) == fsz: fr = np.frombuffer(b, np.uint8).reshape(1080, 1920, 3)
        enc.stdin.write(marco(fr, t).tobytes())
    else:
        enc.stdin.write(tarjeta(t - LT).tobytes())
    if "--sheet" in sys.argv and i % 60 == 0:
        Image.fromarray(marco(fr, t) if t < LT else tarjeta(t - LT)).resize((270, 480)).save(f"{sys.argv[sys.argv.index('--sheet') + 1]}/f{i:04d}.jpg")
enc.stdin.close(); enc.wait(); dec.terminate(); os.remove(wav); print("OK", out, round(DUR, 1))
