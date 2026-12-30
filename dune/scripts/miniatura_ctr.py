"""Miniatura A, segunda ronda (más CTR). Uso: python3 miniatura_ctr.py -> publicacion/miniatura_A2.jpg (recorte cercano) y miniatura_A3.jpg (más cerca)
Mismo fotograma original que miniatura_A.jpg. Solo recorte, luz, contraste, color y desenfoque del fondo: la cara no se retoca ni se genera."""
import io, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = lambda *p: os.path.join(ROOT, *p); W, H = 1280, 720
png = subprocess.run(["ffmpeg", "-v", "error", "-ss", "103.0", "-i", A("assets", "video", "b3.mkv"), "-frames:v", "1", "-vf", "crop=1920:1010:0:35", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True).stdout
BASE = Image.open(io.BytesIO(png)).convert("RGB"); K = 1920 / 1560   # las coordenadas de abajo están en el espacio de miniatura_A
# silueta de capucha y hombros, para separar el fondo
SIL = [(240, 720), (245, 600), (330, 540), (430, 440), (450, 300), (500, 170), (590, 50), (690, 0), (870, 0), (960, 60), (1030, 170), (1090, 290), (1160, 420), (1210, 540), (1235, 720), (1235, 822), (200, 822)]
def mascara(fn, borde):
    m = Image.new("L", BASE.size); fn(ImageDraw.Draw(m)); return np.asarray(m.filter(ImageFilter.GaussianBlur(borde * K)), np.float32)[..., None] / 255
el = lambda x, y, a, b: (lambda d: d.ellipse([(x - a) * K, (y - b) * K, (x + a) * K, (y + b) * K], fill=255))
def luz():
    a = np.asarray(BASE, np.float32) / 255
    b = np.asarray(BASE.filter(ImageFilter.GaussianBlur(11)), np.float32) / 255
    s = mascara(lambda d: d.polygon([(x * K, y * K) for x, y in SIL], fill=255), 7)
    a = a * s + b * .66 * (1 - s)                                                  # fondo: desenfocado y más oscuro
    tela = s * (1 - mascara(el(790, 445, 150, 185), 26)); a = a * (1 - .28 * tela)  # la tela baja un poco para que mande la cara
    def sube(a, m, g, k): return a * (1 - m) + np.clip(a ** g * k, 0, 1) * m
    a = sube(a, mascara(el(790, 450, 142, 172), 30), .72, 1.10)
    for x, y, g in ((728, 328, .92), (872, 334, .66)): a = sube(a, mascara(el(x, y, 44, 24), 12), g, 1.0 if x < 800 else 1.15)
    a = np.clip(a, 0, 1); a = a + .22 * (a * a * (3 - 2 * a) - a)                   # contraste suave
    return Image.fromarray((np.clip(a * np.array([1.05, 1, .93], np.float32), 0, 1) * 255).astype(np.uint8))
def anton(s): return ImageFont.truetype(A("assets", "fonts", "Anton-Regular.ttf"), s)
def hace(img, z, cx, ey, ancho, nombre):  # z = acercamiento, cx = centro de la cara, ey = altura de los ojos
    x0, y0 = 790 - cx / z, 330 - ey / z; im = img.crop([round(v * K) for v in (x0, y0, x0 + W / z, y0 + H / z)]).resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    x = np.linspace(0, 1, W)[None, :, None]; im = Image.fromarray((np.asarray(im, np.float32) * (1 - .82 * np.clip((.58 - x) / .30, 0, 1))).astype(np.uint8))
    d = ImageDraw.Draw(im); y = None; L = []
    for s, c in (("¿EL HÉROE", (255, 255, 255)), ("ES EL VILLANO?", (240, 28, 28))):
        t = 400
        while anton(t).getlength(s) > ancho: t -= 1
        L.append((s, c, anton(t)))
    b1, b2 = (d.textbbox((0, 0), s, font=f, anchor="ls") for s, _, f in L); sep = 34; alto = (b1[3] - b1[1]) + sep + (b2[3] - b2[1]); y = (H - alto) / 2
    for (s, c, f), b in zip(L, (b1, b2)): d.text((34 - b[0], y - b[1]), s, font=f, fill=c, anchor="ls", stroke_width=13, stroke_fill=(0, 0, 0)); y += b[3] - b[1] + sep
    im.save(A("publicacion", nombre), quality=93, subsampling=0)
if __name__ == "__main__":
    g = luz(); hace(g, 1.42, 985, 250, 690, "miniatura_A2.jpg"); hace(g, 1.80, 1010, 215, 690, "miniatura_A3.jpg")
