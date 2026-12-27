"""Frames de prueba de estilo (1080x1920). Uso: python3 frame_prueba.py
Genera estilo/prueba_A.png, prueba_B.png y comparacion.png (con zona segura marcada).
"""
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
F = lambda n, s: ImageFont.truetype(os.path.join(HERE, "fonts", n), s)
W, H = 1080, 1920
SAFE = dict(top=250, bottom=420, right=120)

STYLES = {
    "A": dict(  # EXPEDIENTE: papel crema, tinta negra, marcador amarillo
        name="EXPEDIENTE", bg=(239, 230, 210), ink=(20, 20, 20), accent=(255, 212, 0),
        fill_figures=True, grain=True),
    "B": dict(  # SEÑAL: noche, figuras de línea blanca, verde ácido
        name="SEÑAL", bg=(11, 13, 18), ink=(240, 240, 235), accent=(198, 255, 61),
        fill_figures=False, grain=False),
}


def figura(d, x, y, s, st, rasgo=None):
    """Figura simple: cabeza circular + cuerpo trapecio. rasgo = elemento del rol."""
    ink, fill = st["ink"], st["fill_figures"]
    w = 10
    head = [x - 38 * s, y - 230 * s, x + 38 * s, y - 154 * s]
    body = [(x - 30 * s, y - 145 * s), (x + 30 * s, y - 145 * s), (x + 62 * s, y), (x - 62 * s, y)]
    if fill:
        d.ellipse(head, fill=ink); d.polygon(body, fill=ink)
    else:
        d.ellipse(head, outline=ink, width=w); d.polygon(body, outline=ink, width=w)
    if rasgo == "escritor":  # lápiz detrás de la oreja, en color de acento
        d.line([(x + 20 * s, y - 225 * s), (x + 80 * s, y - 260 * s)], fill=st["accent"], width=int(14 * s))


def hotel(d, st, cx, base, lit=True):
    ink = st["ink"]
    x0, x1, top = cx - 330, cx + 330, base - 430
    if st["fill_figures"]:
        d.rectangle([x0, top, x1, base], fill=ink)
        d.polygon([(x0 - 30, top), (cx, top - 140), (x1 + 30, top)], fill=ink)
    else:
        d.rectangle([x0, top, x1, base], outline=ink, width=10)
        d.polygon([(x0 - 30, top), (cx, top - 140), (x1 + 30, top)], outline=ink, width=10)
    win = st["bg"] if st["fill_figures"] else (40, 44, 52)
    for r in range(4):
        for c in range(7):
            wx, wy = x0 + 45 + c * 86, top + 45 + r * 95
            on = lit and (r, c) == (1, 5)
            d.rectangle([wx, wy, wx + 48, wy + 58], fill=st["accent"] if on else win)


def texto_centrado(d, y, txt, font, fill, max_w=W - 2 * 90 - SAFE["right"]):
    bb = d.textbbox((0, 0), txt, font=font)
    x = 90 + (max_w - (bb[2] - bb[0])) / 2
    d.text((x, y), txt, font=font, fill=fill)
    return bb[3] - bb[1]


def frame(key):
    st = STYLES[key]
    im = Image.new("RGB", (W, H), st["bg"])
    d = ImageDraw.Draw(im)
    # nieve diagonal (sensación de movimiento en el frame 0)
    rnd = random.Random(3)
    for _ in range(140):
        x, y = rnd.randint(0, W), rnd.randint(0, H)
        c = st["ink"] if not st["fill_figures"] else (160, 150, 130)
        d.line([(x, y), (x - 10, y + 22)], fill=c, width=3)
    hotel(d, st, 420, 1480)
    d.rectangle([0, 1480, W, H], fill=st["bg"])
    d.line([(0, 1482), (W, 1482)], fill=st["ink"], width=8)
    figura(d, 850, 1478, 1.0, st, "escritor")
    # titular (bajo los 250 px)
    f1 = F("InterDisplay-Black.otf", 104)
    y = 290
    for linea, col in [("¿ACEPTAS", st["ink"]), ("ESTE TRABAJO?", st["ink"])]:
        y += texto_centrado(d, y, linea, f1, col) + 30
    # etiqueta tipo sello / marcador
    fl = F("JetBrainsMono-ExtraBold.ttf", 40)
    tag = "EL ANTERIOR MATÓ A SU FAMILIA"
    bb = d.textbbox((0, 0), tag, font=fl)
    tx = 90 + (W - 180 - SAFE["right"] - (bb[2] - bb[0])) / 2
    d.rectangle([tx - 18, y + 4, tx + bb[2] + 18, y + bb[3] + 26], fill=st["accent"])
    d.text((tx, y + 12), tag, font=fl, fill=(15, 15, 15))
    # subtítulo palabra a palabra (tercio medio) — ejemplo con palabra activa
    fs = F("InterDisplay-Black.otf", 76)
    words = [("y", False), ("nadie", False), ("te", False), ("avisa", True)]
    x = 130; ys = 700
    for w_, act in words:
        col = st["accent"] if act else st["ink"]
        if st["fill_figures"] and act:  # en papel, el resalte es un marcador detrás
            bb = d.textbbox((x, ys), w_, font=fs)
            d.rectangle([bb[0] - 8, bb[1] - 6, bb[2] + 8, bb[3] + 10], fill=st["accent"]); col = st["ink"]
        d.text((x, ys), w_, font=fs, fill=col,
               stroke_width=0 if st["fill_figures"] else 4, stroke_fill=st["bg"])
        x += d.textbbox((0, 0), w_ + " ", font=fs)[2]
    # logo propio pequeño (dentro de zona segura)
    d.text((W - SAFE["right"] - 190, 262), "JP·CINE", font=F("JetBrainsMono-ExtraBold.ttf", 34), fill=st["ink"])
    if st["grain"]:
        n = Image.effect_noise((W, H), 28).convert("RGB")
        im = Image.blend(im, n, 0.06)
    return im


def con_guias(im):
    g = im.copy(); d = ImageDraw.Draw(g, "RGBA")
    red = (255, 0, 80, 70)
    d.rectangle([0, 0, W, SAFE["top"]], fill=red)
    d.rectangle([0, H - SAFE["bottom"], W, H], fill=red)
    d.rectangle([W - SAFE["right"], 0, W, H], fill=red)
    d.rectangle([0, H / 3, W, 2 * H / 3], outline=(0, 160, 255, 200), width=4)
    return g


if __name__ == "__main__":
    ims = {}
    for k in STYLES:
        ims[k] = frame(k); ims[k].save(os.path.join(HERE, f"prueba_{k}.png"))
    comp = Image.new("RGB", (W * 2 + 60, H + 140), (255, 255, 255))
    dc = ImageDraw.Draw(comp); fl = F("InterDisplay-Black.otf", 70)
    for i, k in enumerate(STYLES):
        comp.paste(con_guias(ims[k]), (i * (W + 60), 140))
        dc.text((i * (W + 60) + 20, 30), f"{k} · {STYLES[k]['name']}", font=fl, fill=(0, 0, 0))
    comp.resize((comp.width // 2, comp.height // 2)).save(os.path.join(HERE, "comparacion.png"))
    print("ok")
