"""Miniaturas de YouTube (1280x720) para Whiplash. Uso: python3 miniatura.py -> publicacion/miniatura_A.jpg y _B.jpg
Estilo Whiplash: Anton/Bebas Neue, negro + ámbar + rojo sangre, contraste duro."""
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

# A: Fletcher le grita a Andrew en la oreja + la pregunta del video
im = gradar(cubrir(Image.open(A("assets", "film", "tmdb_063.jpg")).convert("RGB"), 0.5, 0.3))
im = sombra(im, "izq", 0.42, 0.75); im = vineta(im, 0.4); d = ImageDraw.Draw(im)
texto(d, (40, 360), "¿GENIO", anton(150), BLANCO)
texto(d, (40, 470), "O", anton(96), AMBAR)
texto(d, (40, 640), "ABUSADOR?", anton(170), ROJO, borde=9)
logo(im); im.save(A("publicacion", "miniatura_A.jpg"), quality=92)

# B: Andrew ensangrentado en la batería + el dato del gancho
im = gradar(cubrir(Image.open(A("assets", "film", "tmdb_003.jpg")).convert("RGB"), 0.6, 0.35), (1.06, 1.0, 0.9), 0.95, 1.25)
im = sombra(im, "der", 0.5, 0.85); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
texto(d, (W - 40, 300), "LA SANGRE", anton(140), BLANCO, "rs")
texto(d, (W - 40, 470), "ERA REAL", anton(170), ROJO, "rs", 9)
texto(d, (W - 44, 540), "lo que la película no te contó", bebas(54), AMBAR, "rs", 4)
logo(im); im.save(A("publicacion", "miniatura_B.jpg"), quality=92)
print("ok")
