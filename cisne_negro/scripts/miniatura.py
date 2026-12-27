"""Miniaturas de YouTube (1280x720) para El cisne negro. Uso: python3 miniatura.py -> publicacion/miniatura_A.jpg, _B.jpg y _C.jpg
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


def encuadre(k, ancho, x, y):                    # ancho de la foto y esquina del recorte
    a = Image.open(A("assets", "film", k + ".jpg")).convert("RGB"); a = a.resize((ancho, round(a.height * ancho / a.width)), Image.LANCZOS)
    return a.crop((x, y, x + W, y + H))
def ajusta(d, xy, s, z, col, anchor, ancho, f=anton, borde=8):
    while f(z).getlength(s) > ancho: z -= 2
    texto(d, xy, s, f(z), col, anchor, borde)

# A: los ojos rojos + la polémica del Oscar, como pregunta
im = gradar(encuadre("125", 1450, 285, 20), (1.04, 1.0, 0.95), 1.05, 1.2)
im = sombra(im, "der", 0.68, 1.0); im = sombra(im, "der", 0.6, 0.75); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
ajusta(d, (W - 40, 250), "¿GANÓ EL OSCAR", 130, BLANCO, "rs", 640)
ajusta(d, (W - 40, 450), "SIN BAILAR?", 210, ROJO, "rs", 640, borde=10)
ajusta(d, (W - 42, 525), "su doble de baile habló", 58, AMBAR, "rs", 640, bebas, 4)
logo(im); im.save(A("publicacion", "miniatura_A.jpg"), quality=92)

# B: reemplazo digital de cara (dato confirmado por el equipo de efectos)
im = gradar(encuadre("000", 1600, 90, 0), (1.05, 1.0, 0.92), 0.95, 1.2)
im = sombra(im, "izq", 0.55, 0.8); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
ajusta(d, (40, 300), "ES SU CARA", 140, BLANCO, "ls", 560)
ajusta(d, (40, 490), "¿Y EL CUERPO?", 180, ROJO, "ls", 620, borde=9)
ajusta(d, (44, 562), "a una bailarina le pusieron su cara", 56, AMBAR, "ls", 600, bebas, 4)
logo(im); im.save(A("publicacion", "miniatura_B.jpg"), quality=92)

# C: el final
im = gradar(encuadre("036", 1500, 400, 0), (1.05, 1.0, 0.92), 1.0, 1.3)
im = sombra(im, "der", 0.5, 0.85); im = vineta(im, 0.3); d = ImageDraw.Draw(im)
ajusta(d, (W - 40, 290), "NO VISTE", 160, BLANCO, "rs", 560)
ajusta(d, (W - 40, 480), "EL FINAL", 200, ROJO, "rs", 560, borde=9)
ajusta(d, (W - 42, 552), "viste lo que Nina creyó ver", 56, AMBAR, "rs", 600, bebas, 4)
logo(im); im.save(A("publicacion", "miniatura_C.jpg"), quality=92)
