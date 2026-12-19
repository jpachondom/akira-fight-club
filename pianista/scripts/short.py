"""Short vertical (1080x1920) de promoción: gancho (la bomba corta a Chopin) + dato 1 (1945, el mismo nocturno) + tarjeta final.
Entrada: scratchpad/short/h.mkv (los dos tramos ya unidos) y words.json. Salida: publicacion/short_el_pianista.mp4"""
import os, sys, json, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from logo import sfx_vhs, _logo, FONDO as _F
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
SRC = sys.argv[1]; WORDS = sys.argv[2]
W, H, FPS, SR = 1080, 1920, 30, 48000
YEL, WHITE, CREAM = (247, 210, 44), (255, 255, 255), (240, 232, 218)
def inter(s, w="Black"):
    f = ImageFont.truetype(A("assets", "fonts", "Inter.ttf"), s); f.set_variation_by_name(w); return f
SERIF_I = ImageFont.truetype(A("assets", "fonts", "CrimsonText-Italic.ttf"), 54)
dur = lambda p: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
LH = dur(SRC); CARD = 4.4; DUR = LH + CARD

# subtítulos: grupos cortos, la palabra que suena en amarillo
FIX = {"Barsovia,": "Varsovia,", "1969.": "1939."}
ws = [[FIX.get(w, w), s, e] for w, s, e in json.load(open(WORDS))]
grupos, g = [], []
for k, (w, s, e) in enumerate(ws):
    if g and (len(g) >= 3 or s - g[-1][2] > 0.45 or g[-1][0][-1] in ".,?"): grupos.append(g); g = []
    g.append([w, s, e])
grupos.append(g)

def cubrir(im, w, h):
    sc = max(w / im.width, h / im.height); im = im.resize((math.ceil(im.width * sc), math.ceil(im.height * sc)), Image.BILINEAR)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
VY = 600; VH = 729; VW = 1296   # video horizontal un poco más grande; solo se pierden ~5% por lado (los textos quedan dentro)
yy, xx = np.mgrid[0:H, 0:W]
vig = np.clip(1 - 0.5 * (((xx - W / 2) / (W * 0.7)) ** 2 + ((yy - H / 2) / (H * 0.6)) ** 2), 0, 1)[..., None].astype(np.float32)

def titulo(d, a=1.0):
    A_ = int(255 * a)
    for s, y, c, f in (("LA ÚLTIMA CANCIÓN", 380, WHITE, inter(84)), ("ANTES DE LA GUERRA", 480, YEL, inter(84))):
        d.text((W / 2, y), s, font=f, fill=c + (A_,), anchor="ms", stroke_width=6, stroke_fill=(0, 0, 0, A_))

def subt(d, t):
    act = None
    for k, gr in enumerate(grupos):
        fin = grupos[k + 1][0][1] if k + 1 < len(grupos) else gr[-1][2] + 0.5
        if gr[0][1] - 0.05 <= t < min(fin, gr[-1][2] + 0.9): act = gr
    if not act: return
    f = inter(76); esp = d.textlength(" ", font=f)
    total = sum(d.textlength(w, font=f) for w, s, e in act) + esp * (len(act) - 1); x = W / 2 - total / 2
    for w, s, e in act:
        c = YEL if s - 0.03 <= t else WHITE
        d.text((x, 1490), w, font=f, fill=c, anchor="ls", stroke_width=7, stroke_fill=(0, 0, 0)); x += d.textlength(w, font=f) + esp

def marco(fr, t):
    im = Image.fromarray(fr)
    bg = cubrir(im.resize((240, 135), Image.BILINEAR), 270, 480).filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR)
    out = np.asarray(bg, np.float32) / 255 * 0.42 * vig
    out = Image.fromarray((out * 255).astype(np.uint8))
    out.paste(im.resize((VW, VH), Image.LANCZOS).crop(((VW - W) // 2, 0, (VW - W) // 2 + W, VH)), (0, VY))
    d = ImageDraw.Draw(out); d.line([(0, VY - 2), (W, VY - 2)], fill=(0, 0, 0), width=4)
    titulo(d); subt(d, t)
    return np.asarray(out)

# tarjeta final con la marca
LG = _logo(820); FONDO = np.asarray(Image.fromarray((np.clip(_F, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) / 255
def tarjeta(tl):
    a = min(1, tl / 0.3); out = FONDO.copy()
    lh, lw = LG.shape[:2]; s = 0.97 + 0.03 * a; x0, y0 = W // 2 - lw // 2, 560 - lh // 2
    reg = out[y0:y0 + lh, x0:x0 + lw]; out[y0:y0 + lh, x0:x0 + lw] = reg * (1 - LG[..., 3:] * a) + LG[..., :3] * LG[..., 3:] * a
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    b = min(1, max(0, (tl - 0.35) / 0.3)); c = min(1, max(0, (tl - 0.9) / 0.3))
    d.text((W / 2, 1000), "La historia completa", font=inter(66, "Bold"), fill=WHITE + (int(255 * b),), anchor="ms")
    d.text((W / 2, 1110), "EL PIANISTA", font=inter(120), fill=YEL + (int(255 * b),), anchor="ms")
    if c > 0:
        d.rounded_rectangle([W / 2 - 330, 1200, W / 2 + 330, 1310], radius=55, fill=(214, 18, 18, int(255 * c)))
        d.text((W / 2, 1255), "▶  VER EL VIDEO", font=inter(52, "Bold"), fill=WHITE, anchor="mm")
    d.text((W / 2, 1400), "en el canal · Videoclub 64", font=SERIF_I, fill=CREAM, anchor="ms")
    arr = np.asarray(im).astype(np.float32)
    f = int(tl * FPS)
    if f < 4:       # 4 cuadros de tracking VHS
        k = (4 - f) / 4; r = np.random.default_rng(f)
        for _ in range(3):
            y = r.integers(0, H - 80); h = r.integers(10, 50); arr[y:y + h] = np.roll(arr[y:y + h], int(r.integers(-40, 40) * k), axis=1)
    arr[::3] *= 0.93
    return np.clip(arr, 0, 255).astype(np.uint8)

# audio: el tramo + el nocturno sigue sonando bajo la tarjeta (igualado al nivel final del tramo) + clunk de cassette
def leer(p, ss=0, d=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(ss)] + (["-t", str(d)] if d else []) + ["-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)
au = np.zeros(int(DUR * SR)); x = leer(SRC); au[:len(x)] = x
ref = x[int((LH - 0.35) * SR):int((LH - 0.05) * SR)]
noc = leer(A("assets", "musica", "nocturno_1.mp3"), 29.05, CARD + 0.5)[: int(CARD * SR)]
noc *= np.sqrt((ref ** 2).mean()) / (np.sqrt((noc[: int(0.3 * SR)] ** 2).mean()) + 1e-9)
noc *= np.minimum(1, np.linspace(CARD, 0, len(noc)) / 1.8)
i0 = int((LH - 0.05) * SR); au[i0:i0 + len(noc)] += noc
v = sfx_vhs(SR) * 2.0; i1 = int(LH * SR); au[i1:i1 + len(v)] += v
au[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
au /= max(1.0, np.abs(au).max() / 0.95)
wav = A("publicacion", "short_tmp.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", wav], input=au.tobytes())

out = A("publicacion", "short_el_pianista.mp4")
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
                        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ac", "2",
                        "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
fsz = 1920 * 1080 * 3; n = int(DUR * FPS)
for i in range(n):
    t = i / FPS
    if t < LH:
        b = dec.stdout.read(fsz)
        if len(b) < fsz: last = tarjeta(t - LH + 0.0001); enc.stdin.write(last.tobytes()); continue
        fr = np.frombuffer(b, np.uint8).reshape(1080, 1920, 3); enc.stdin.write(marco(fr, t).tobytes())
    else:
        enc.stdin.write(tarjeta(t - LH).tobytes())
    if "--sheet" in sys.argv and i % 90 == 0: Image.fromarray(marco(fr, t) if t < LH else tarjeta(t - LH)).resize((270, 480)).save(f"/tmp/claude-0/s/091293920862/scratchpad/short/f{i:04d}.jpg")
enc.stdin.close(); enc.wait(); dec.terminate(); os.remove(wav); print("OK", out, round(DUR, 1))
