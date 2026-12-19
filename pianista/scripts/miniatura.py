"""Miniatura de YouTube (1280x720) para El pianista. Uso: python3 miniatura.py -> publicacion/miniatura_*.jpg"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
W, H = 1280, 720
def inter(s, w="Black"):
    f = ImageFont.truetype(A("assets", "fonts", "Inter.ttf"), s); f.set_variation_by_name(w); return f
YEL = (247, 210, 44)

def cubrir(im, cx=0.5, cy=0.5):
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - W) * cx); y = int((im.height - H) * cy); return im.crop((x, y, x + W, y + H))
def gradar(im, calor=(1.08, 1.0, 0.86), sat=0.85, con=1.12):
    im = ImageEnhance.Color(im).enhance(sat); im = ImageEnhance.Contrast(im).enhance(con)
    a = np.asarray(im, np.float32) * np.array(calor, np.float32); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def sombra_lado(im, lado="izq", ancho=0.6, fuerza=0.88):
    a = np.asarray(im, np.float32); x = np.linspace(0, 1, W)[None, :, None]
    m = np.clip((ancho - x) / ancho, 0, 1) if lado == "izq" else np.clip((x - (1 - ancho)) / ancho, 0, 1)
    return Image.fromarray((a * (1 - fuerza * m ** 1.3)).astype(np.uint8))
def vineta(im, f=0.45):
    yy, xx = np.mgrid[0:H, 0:W]; r = ((xx - W / 2) / (W / 1.5)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2
    a = np.asarray(im, np.float32) * np.clip(1 - f * r, 0, 1)[..., None]; return Image.fromarray(a.astype(np.uint8))
def texto(d, xy, s, f, col, anchor="ls", borde=6):
    d.text(xy, s, font=f, fill=col, anchor=anchor, stroke_width=borde, stroke_fill=(0, 0, 0))
def logo(im, ancho=170, pos="br"):
    lg = Image.open(A("assets", "marca", "logo_vhs.png")).convert("RGBA"); lg = lg.resize((ancho, int(lg.height * ancho / lg.width)), Image.LANCZOS)
    x = W - ancho - 24 if pos == "br" else 24; im.paste(lg, (x, H - lg.height - 18), lg)

# A: la escena del oficial y el piano
im = gradar(cubrir(Image.open(A("assets", "film", "tmdb_28.jpg")).convert("RGB")), (1.1, 0.98, 0.82))
im = vineta(im, 0.5); d = ImageDraw.Draw(im)
texto(d, (W - 50, 120), "LO SALVÓ", inter(92), (255, 255, 255), "rs")
texto(d, (W - 50, 240), "EL ENEMIGO", inter(118), YEL, "rs", 8)
logo(im); im.save(A("publicacion", "miniatura_A.jpg"), quality=92)

# B: rostro de Brody + pregunta
im = gradar(cubrir(Image.open(A("assets", "film", "pc_rostro.jpg")).convert("RGB"), 0.7, 0.35), (1.08, 0.98, 0.84), 0.75)
im = sombra_lado(im, "izq", 0.62, 0.92); im = vineta(im, 0.35); d = ImageDraw.Draw(im)
texto(d, (60, 300), "LA HISTORIA", inter(96), (255, 255, 255))
texto(d, (60, 420), "REAL", inter(150), YEL, "ls", 8)
texto(d, (64, 500), "que la película no te contó", ImageFont.truetype(A("assets", "fonts", "CrimsonText-Italic.ttf"), 50), (240, 232, 218), "ls", 3)
logo(im, 170, "br"); im.save(A("publicacion", "miniatura_B.jpg"), quality=92)
print("ok")
