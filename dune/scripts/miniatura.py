"""Miniaturas de YouTube (1280x720) para Dune 1 y 2. Uso: python3 miniatura.py -> publicacion/miniatura_A.jpg, _B.jpg y _C.jpg
Mismo estilo que Whiplash y El pianista: fotograma a pantalla completa, sombra y letra con borde; Anton/Bebas Neue, negro + ámbar + rojo sangre, contraste duro."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H = 1280, 720
anton = lambda s: ImageFont.truetype(A("assets", "fonts", "Anton-Regular.ttf"), s)
bebas = lambda s: ImageFont.truetype(A("assets", "fonts", "BebasNeue-Regular.ttf"), s)
AMBAR, ROJO, BLANCO = (250, 190, 70), (225, 30, 30), (255, 250, 240)

def cubrir(im, cx=0.5, cy=0.5):
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - W) * cx); y = int((im.height - H) * cy); return im.crop((x, y, x + W, y + H))
def gradar(im, calor=(1.08, 1.0, 0.88), sat=0.9, con=1.2):
    im = ImageEnhance.Color(im).enhance(sat); im = ImageEnhance.Contrast(im).enhance(con)
    a = np.asarray(im, np.float32) * np.array(calor, np.float32); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def sombra(im, lado, ancho=0.55, fuerza=0.9):
    a = np.asarray(im, np.float32); x = np.linspace(0, 1, W)[None, :, None]
    m = np.clip((ancho - x) / ancho, 0, 1) if lado == "izq" else np.clip((x - (1 - ancho)) / ancho, 0, 1)
    return Image.fromarray((a * (1 - fuerza * m ** 1.2)).astype(np.uint8))
def vineta(im, f=0.45):
    yy, xx = np.mgrid[0:H, 0:W]; r = ((xx - W / 2) / (W / 1.5)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2
    return Image.fromarray((np.asarray(im, np.float32) * np.clip(1 - f * r, 0, 1)[..., None]).astype(np.uint8))
def texto(d, xy, s, f, col, anchor="ls", borde=7):
    d.text(xy, s, font=f, fill=col, anchor=anchor, stroke_width=borde, stroke_fill=(0, 0, 0))
def logo(im, ancho=170):
    lg = Image.open(A("assets", "marca", "logo_vhs.png")).convert("RGBA"); lg = lg.resize((ancho, int(lg.height * ancho / lg.width)), Image.LANCZOS)
    im.paste(lg, (W - ancho - 24, H - lg.height - 18), lg)


import subprocess
def cuadro(v, t, vf, ancho, x, y):                # fotograma de assets/video, ancho final y esquina del recorte
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", A("assets", "video", v), "-frames:v", "1", "-vf", vf, "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True).stdout
    import io; a = Image.open(io.BytesIO(r)).convert("RGB"); a = a.resize((ancho, round(a.height * ancho / a.width)), Image.LANCZOS)
    return a.crop((x, y, x + W, y + H))
def ajusta(d, xy, s, z, col, anchor, ancho, f=anton, borde=8):
    while f(z).getlength(s) > ancho: z -= 2
    texto(d, xy, s, f(z), col, anchor, borde)

# A: Paul encapuchado, con los ojos azules
im = gradar(cuadro("b3.mkv", 103.0, "crop=1920:1010:0:35", 1560, 0, 0), (1.08, 1.0, 0.88), 1.05, 1.22)
im = sombra(im, "izq", 0.5, 0.95); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
ajusta(d, (40, 260), "¿Y SI EL HÉROE", 130, BLANCO, "ls", 540)
ajusta(d, (40, 455), "ES EL VILLANO?", 200, ROJO, "ls", 575, borde=10)
ajusta(d, (44, 530), "Dune te lo avisó desde el minuto uno", 52, AMBAR, "ls", 575, bebas, 4)
logo(im); im.save(A("publicacion", "miniatura_A.jpg"), quality=92)

# B: Jodorowsky y la película que nunca se filmó
im = gradar(cuadro("j2.m4v", 52.75, "crop=1500:844:210:0", 1280, 0, 0), (1.06, 1.0, 0.9), 1.0, 1.2)
im = sombra(im, "izq", 0.5, 0.95); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
ajusta(d, (40, 260), "10 HORAS DE DUNE", 130, BLANCO, "ls", 600)
ajusta(d, (40, 455), "JAMÁS FILMADAS", 200, ROJO, "ls", 640, borde=10)
ajusta(d, (44, 530), "con Dalí, Mick Jagger y Pink Floyd", 56, AMBAR, "ls", 640, bebas, 4)
logo(im); im.save(A("publicacion", "miniatura_B.jpg"), quality=92)

# C: lo que dijo Herbert
im = gradar(cuadro("b3.mkv", 7.0, "crop=1920:1010:0:35", 1560, 0, 40), (1.08, 0.98, 0.85), 1.05, 1.2)
im = sombra(im, "izq", 0.5, 0.95); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
ajusta(d, (40, 260), "TODOS VIERON", 130, BLANCO, "ls", 560)
ajusta(d, (40, 455), "MAL DUNE", 220, ROJO, "ls", 600, borde=10)
ajusta(d, (44, 530), "y su autor quedó decepcionado", 56, AMBAR, "ls", 600, bebas, 4)
logo(im); im.save(A("publicacion", "miniatura_C.jpg"), quality=92)
