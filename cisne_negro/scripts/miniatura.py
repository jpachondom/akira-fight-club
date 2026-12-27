"""Miniaturas de YouTube (1280x720). Uso: miniatura.py -> publicacion/miniatura_A.jpg y _B.jpg. Tipografía Archivo, blanco, negro y rojo."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = lambda *p: os.path.join(R, *p); W, H = 1280, 720
RO, BL, NE = (226, 24, 40), (255, 255, 255), (10, 10, 12)
def arc(z):
    f = ImageFont.truetype(A("assets/fonts/Archivo.ttf"), z); f.set_variation_by_axes([900 if b"eight" in a["name"] else 105 for a in f.get_variation_axes()]); return f
def foto(k, z, dx, dy):                                     # z = ancho de la foto; dx, dy = esquina
    a = Image.open(A("assets/film", k+".jpg")).convert("RGB"); a = a.resize((z, round(a.height*z/a.width)), Image.LANCZOS); im = Image.new("RGB", (W, H), a.getpixel((8, 8))); im.paste(a, (dx, dy)); return ImageEnhance.Contrast(im).enhance(1.12)
def txt(d, x, y, t, z, col, ancho=None, borde=0, cb=NE):
    while ancho and arc(z).getlength(t) > ancho: z -= 2
    d.text((x, y), t, font=arc(z), fill=col, anchor="ls", stroke_width=borde, stroke_fill=cb)
def logo(im, x):
    l = Image.open(A("assets/marca/logo_vhs.png")).convert("RGBA"); l = l.resize((165, round(l.height*165/l.width)), Image.LANCZOS); im.paste(l, (x, 24), l)
# A: el maquillaje del cisne negro sobre fondo claro: resalta en la lista oscura de YouTube
im = foto("061", 1900, -40, -150); d = ImageDraw.Draw(im); d.rectangle([0, 0, 560, H], fill=RO)
txt(d, 44, 350, "¿QUIÉN", 170, BL, 480); txt(d, 44, 530, "BAILÓ?", 170, NE, 480); logo(im, 44); im.save(A("publicacion/miniatura_A.jpg"), quality=93)
# B: el rostro agrietado y la pregunta del final
im = foto("071", 1700, -60, -60); d = ImageDraw.Draw(im); txt(d, 640, 380, "¿NINA", 190, BL, 600, 8); txt(d, 640, 540, "SE MUERE?", 190, RO, 600, 8); logo(im, 1090); im.save(A("publicacion/miniatura_B.jpg"), quality=93)
