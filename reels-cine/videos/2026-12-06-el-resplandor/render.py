"""Reel: El resplandor (1980) · DILEMA.
Uso:
  python3 render.py --hook H1 --out render/principal.mp4
  python3 render.py --hook H1 --stills 0,1,2,33,65.9   (QC: guarda PNG en render/qc/)
  python3 render.py --hook H1 --portada render/portada.png
"""
import argparse, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "estilo"))
from kit import *  # noqa
HERE = os.path.dirname(os.path.abspath(__file__))

DUR = 66.0
HOOKS = {
    "H1": (["¿ACEPTAS", "ESTE TRABAJO?"], "EL ANTERIOR MATÓ A SU FAMILIA",
           "Te ofrecen el trabajo perfecto. Pero el último que lo tuvo mató a su familia."),
    "H2": (["NUNCA DIGAS", "QUE SÍ"], "HOTEL VACÍO · INVIERNO",
           "Si te ofrecen cuidar un hotel vacío… pregunta qué le pasó al anterior."),
    "H3": (["LE CONTARON.", "ACEPTÓ IGUAL."], "EL ANTERIOR USÓ UN HACHA",
           "Le dijeron que el anterior usó un hacha. Y aceptó sin pestañear."),
    "H4": (["TE PERDISTE", "ESTA ENTREVISTA"], "NO ES LA ESCENA DEL HACHA",
           "Todos recuerdan el hacha. Casi nadie recuerda la entrevista de trabajo."),
}

# (t0, t1, voz) — tiempos estimados del guion; se reemplazan con los de whisper al grabar
BODY = [
    (3, 5, "Colorado. Un hotel enorme en la montaña."),
    (5, 7, "En invierno cierra, y la nieve corta el camino."),
    (7, 10, "Buscan a alguien que lo cuide. Meses solos: él, su esposa y su hijo."),
    (10, 12, "Él es escritor. Necesita silencio."),
    (12, 14, "Es perfecto… hasta que el gerente le cuenta algo."),
    (14, 17, "En el invierno de 1970, el cuidador anterior, Charles Grady,"),
    (17, 20, "se volvió loco con el encierro."),
    (20, 23, "Y mató a su esposa y a sus dos hijas con un hacha. Después, se mató él."),
    (23, 26, "Pausa. Tú estás en esa silla. ¿Qué haces?"),
    (26, 28, "Él no duda."),
    (28, 31, "Dice que a su familia le va a encantar."),
    (31, 34, "Que su esposa ama las historias de fantasmas."),
    (34, 37, "Firma. Y suben a la montaña."),
    (37, 40, "Lo que pasa después, ya lo sabes."),
    (40, 43, "Pero hay algo que casi nadie nota."),
    (43, 46, "Ya adentro, un mesero le dice:"),
    (46, 50, "\"Usted siempre ha sido el cuidador.\""),
    (50, 53, "La última imagen de la película es una foto vieja del hotel."),
    (53, 56, "Una fiesta del 4 de julio… de 1921."),
    (56, 59, "Y en primera fila, sonriendo, está él."),
    (59, 61, "Kubrick dijo que esa foto sugiere una reencarnación."),
    (61, 64, "Yo creo que el hotel no lo contrató: lo estaba esperando."),
    (64, 66, "Ahora que lo sabes: ¿aceptas? ¿A o B?"),
]

WIN = (589, 1219)  # centro de la ventana encendida del hotel (cx=420, base=1480)

# ---------------- escenas: f(d, st, lt, t) -> cámara (z, cx, cy) ----------------
def esc_hook(d, st, lt, t, x_from=900, x_to=780, dur=3):
    nieve(d, st, t)
    hotel(d, st, 420, 1480)
    suelo(d, st)
    x = lerp(x_from, x_to, ease_in_out(lt / dur))
    bob = abs(math.sin(lt * 7)) * 8
    figura(d, st, x, 1478 - bob, 1.0, "escritor")
    return 1.0 + 0.015 * lt, W / 2, 1100


def esc_colorado(d, st, lt, t):
    nieve(d, st, t, 80)
    k = ease_out(prog(lt, 0, .8))
    for side, base_x in ((-1, 160), (1, 920)):
        ox = side * (1 - k) * 600
        shape(d, st, "poly", [(base_x - 330 + ox, 1480), (base_x + ox, 980), (base_x + 330 + ox, 1480)],
              st["ghost"])
    hotel(d, st, 540, 1480, lerp(1.0, 0.55, ease_in_out(prog(lt, 0, 1.2))))
    if lt > 1.2:  # pin de ubicación
        p = ease_out_back(prog(lt, 1.2, .3))
        y = 1080 - 120 * p
        d.ellipse([515, y - 50, 565, y], fill=st["accent"], outline=st["ink"], width=5)
        d.polygon([(520, y - 15), (560, y - 15), (540, y + 30)], fill=st["accent"])
    suelo(d, st)
    return 1.0, W / 2, H / 2


def esc_camino(d, st, lt, t):
    nieve(d, st, t, 160, 1.6)
    hotel(d, st, 700, 900, 0.35)
    pts = [(200, 1480), (420, 1300), (300, 1150), (560, 1020), (650, 905)]
    d.line(pts, fill=st["ink"], width=46, joint="curve")
    d.line(pts, fill=st["bg"], width=30, joint="curve")
    snow = (255, 255, 255)
    for i, (x, y) in enumerate(pts[1:4]):
        r = 70 * ease_out(prog(lt, 0.2 + i * 0.25, .6))
        if r > 1:
            d.ellipse([x - r, y - r * .6, x + r, y + r * .6], fill=snow, outline=st["ink"], width=5)
    # cartel CERRADO que cae con rebote
    k = ease_out_back(prog(lt, 0.8, .45), 2.2)
    if k > 0:
        y = lerp(500, 1250, k)
        d.line([(240, y), (240, y + 200)], fill=st["ink"], width=14)
        d.rectangle([90, y - 70, 470, y + 30], fill=st["accent"], outline=st["ink"], width=6)
        f = font(MONO, 52)
        d.text((280 - text_w(d, "CERRADO", f) / 2, y - 58), "CERRADO", font=f, fill=st["on_accent"])
    suelo(d, st)
    return 1.0 + 0.02 * lt, W / 2, 1200


def esc_familia(d, st, lt, t):
    nieve(d, st, t, 60)
    suelo(d, st)
    for i, (x, s, r) in enumerate([(280, 1.3, "escritor"), (520, 1.2, "esposa"), (740, 0.75, None)]):
        k = ease_out_back(prog(lt, i * 0.7, .35))
        if k > 0:
            figura(d, st, x, 1478, s * k, r)
    if lt > 2.2:  # cero vecinos: casas vacías tachadas
        k = ease_out_back(prog(lt, 2.2, .3))
        for x in (140, 900):
            shape(d, st, "rect", [x - 40 * k, 760, x + 40 * k, 840], st["ghost"])
            d.line([(x - 55, 745), (x + 55, 855)], fill=st["accent"], width=int(12 * k) or 1)
    return 1.0 + 0.02 * lt, W / 2, 1200


def esc_maquina(d, st, lt, t):
    # máquina de escribir simple
    shape(d, st, "rect", [250, 1100, 830, 1420], st["ink"])
    hoja_h = 120 + 180 * ease_out(prog(lt, 0, 1.6))
    d.rectangle([340, 1100 - hoja_h, 740, 1110], fill=(255, 255, 255), outline=st["ink"], width=6)
    lines = int(lt / 0.25)
    for i in range(min(lines, 6)):
        y = 1100 - hoja_h + 40 + i * 30
        if y < 1090:
            d.line([(370, y), (370 + (300 if i % 3 else 220), y)], fill=st["ghost"], width=8)
    kc = st["bg"] if st["fill"] else st["ink"]
    for r in range(3):
        for c in range(8):
            press = 6 if int(lt * 12) % 8 == c and r == 1 else 0
            d.ellipse([290 + c * 64, 1200 + r * 64 + press, 330 + c * 64, 1240 + r * 64 + press], fill=kc)
    suelo(d, st)
    return 1.04 + 0.03 * lt, W / 2, 1200


def esc_gerente(d, st, lt, t):
    figura(d, st, 300, 1330, 1.25, "gerente")
    figura(d, st, 780, 1330, 1.25, "escritor")
    d.rectangle([120, 1240, 960, 1300], fill=st["ink"])
    d.rectangle([160, 1300, 200, 1480], fill=st["ink"]); d.rectangle([880, 1300, 920, 1480], fill=st["ink"])
    if lt > 1.0:  # carpeta que se desliza
        k = ease_out_back(prog(lt, 1.0, .35))
        x = lerp(300, 520, k)
        d.rectangle([x - 70, 1200, x + 70, 1240], fill=st["accent"], outline=st["ink"], width=5)
    suelo(d, st)
    return 1.0 + 0.05 * ease_in_out(lt / 2), W / 2, 1200


def esc_1970(d, st, lt, t):
    shape(d, st, "rect", [200, 820, 760, 1340], st["ink"] if not st["fill"] else (255, 255, 255))
    d.rectangle([200, 820, 760, 820 + 0] if False else [200, 820, 760, 920], fill=st["accent"])
    d.rectangle([200, 820, 760, 1340], outline=st["ink"], width=8)
    spin = prog(lt, 0, 0.9)
    year = 1970 if spin >= 1 else 1979 - int(spin * 9)
    k = ease_out_back(prog(lt, 0.9, .3), 2) if spin >= 1 else 1
    f = font(BLACK, 150 * (0.6 + 0.4 * k))
    s = str(year)
    d.text((480 - text_w(d, s, f) / 2, 1030), s, font=f, fill=st["ink"] if st["fill"] else st["bg"])
    if lt > 1.5:
        a = ease_out(prog(lt, 1.5, .6))
        figura(d, st, lerp(1100, 860, a), 1478, 1.1, None, color=st["ghost"])
    suelo(d, st)
    return 1.0 + 0.02 * lt, W / 2, 1150


def esc_encierro(d, st, lt, t):
    nieve(d, st, t, 200, 2.2)
    side = lerp(760, 380, ease_in_out(prog(lt, 0, 2.6)))
    cx, cy = 480, 1120
    figura(d, st, cx, cy + 150, 1.0, None, color=st["ghost"])
    d.rectangle([cx - side / 2, cy - side / 2 - 60, cx + side / 2, cy + side / 2 - 30], outline=st["ink"], width=14)
    if lt > 1.5:  # segundo marco: se cierra aún más
        s2 = side * lerp(1.3, 1.1, ease_out(prog(lt, 1.5, .5)))
        d.rectangle([cx - s2 / 2, cy - s2 / 2 - 60, cx + s2 / 2, cy + s2 / 2 - 30], outline=st["accent"], width=8)
    return 1.0 + 0.04 * lt, cx, cy


def esc_hacha(d, st, lt, t):
    xs = [(380, 1.2), (580, 0.7), (720, 0.6)]
    for i, (x, s) in enumerate(xs):
        fade = ease_in_out(prog(lt, 0.7 + i * 0.6, .5))
        col = mix(st["ghost"], st["bg"], fade * 0.85)
        figura(d, st, x, 1478, s, "esposa" if i == 0 and fade < .5 else None, color=col)
    # sombra de hacha que cruza
    k = ease_in_out(prog(lt, 0.15, .7))
    if 0 < k < 1:
        ang = lerp(-1.2, 1.0, k)
        px, py = 540, 600
        L = 900
        ex, ey = px + math.sin(ang) * L, py + math.cos(ang) * L
        d.line([(px, py), (ex, ey)], fill=st["ink"], width=26)
        nx, ny = math.cos(ang), -math.sin(ang)
        hx, hy = px + math.sin(ang) * (L - 40), py + math.cos(ang) * (L - 40)
        d.polygon([(hx - nx * 20, hy - ny * 20), (hx + nx * 170 - math.sin(ang) * 70, hy + ny * 170 - math.cos(ang) * 70),
                   (hx + nx * 170 + math.sin(ang) * 90, hy + ny * 170 + math.cos(ang) * 90),
                   (hx - nx * 20 + math.sin(ang) * 60, hy - ny * 20 + math.cos(ang) * 60)], fill=st["ink"])
    suelo(d, st)
    return 1.0 + 0.03 * lt, W / 2, 1200


def tarjeta(d, st, x, y, letra, txt, k=1.0, on=False, dy=0, fade=0.0):
    w, h = 380 * k, 420 * k
    bg = st["accent"] if on else (st["bg"] if not st["fill"] else (255, 255, 255))
    ink = mix(st["ink"], st["bg"], fade)
    d.rounded_rectangle([x - w / 2, y - h / 2 + dy, x + w / 2, y + h / 2 + dy], 30, fill=mix(bg, st["bg"], fade),
                        outline=ink, width=10)
    f = font(BLACK, int(200 * k) or 1); col = st["on_accent"] if on else ink
    d.text((x - text_w(d, letra, f) / 2, y - h / 2 + 30 * k + dy), letra, font=f, fill=col)
    f2 = font(MONO, int(48 * k) or 1)
    d.text((x - text_w(d, txt, f2) / 2, y + h / 2 - 110 * k + dy), txt, font=f2, fill=col)


def esc_pausa(d, st, lt, t):
    ka, kb = ease_out_back(prog(lt, 0, .35)), ease_out_back(prog(lt, .2, .35))
    if ka > 0: tarjeta(d, st, 290, 1050, "A", "ACEPTO", ka)
    if kb > 0: tarjeta(d, st, 710, 1050, "B", "ME VOY", kb)
    # reloj de 3 s
    rest = 1 - prog(lt, 0, 3)
    d.arc([440, 1300, 640, 1500], -90, -90 + 360 * rest, fill=st["accent"], width=26)
    f = font(BLACK, 90); n = str(max(1, 3 - int(lt)))
    d.text((540 - text_w(d, n, f) / 2, 1345), n, font=f, fill=st["ink"])
    return 1.0, W / 2, H / 2


def esc_decide(d, st, lt, t):
    k = ease_out_back(prog(lt, 0.1, .35))
    fall = ease_in_out(prog(lt, 0.3, .8))
    tarjeta(d, st, 710, 1050, "B", "ME VOY", 1.0, dy=fall * 700, fade=fall)
    tarjeta(d, st, lerp(290, 540 if lt > 1.2 else 290, ease_out(prog(lt, 1.0, .6))), 1050, "A", "ACEPTO",
            1 + 0.15 * k, on=True)
    return 1.0, W / 2, H / 2


def bubble(d, st, x, y, w, h, txt, k, size=70, tail="left"):
    if k <= 0: return
    w, h = w * k, h * k
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], 40, fill=(255, 255, 255) if st["fill"] else st["bg"],
                        outline=st["ink"], width=8)
    tx = x - w / 4 if tail == "left" else x + w / 4
    d.polygon([(tx - 25, y + h / 2 - 4), (tx + 25, y + h / 2 - 4), (tx - 40 if tail == "left" else tx + 40, y + h / 2 + 60)],
              fill=st["ink"])
    f = font(BLACK, int(size * k) or 1)
    d.text((x - text_w(d, txt, f) / 2, y - size * k * 0.62), txt, font=f, fill=st["ink"])


def esc_encantar(d, st, lt, t):
    figura(d, st, 720, 1478, 0.95, "esposa", color=st["ghost"])
    figura(d, st, 880, 1478, 0.6, None, color=st["ghost"])
    figura(d, st, 380, 1478, 1.5, "escritor", smile=True)
    bubble(d, st, 420, 930, 420, 190, "¡SÍ!", ease_out_back(prog(lt, 1.4, .35)), 110)
    suelo(d, st)
    return 1.0 + 0.03 * lt, 400, 1200


def fantasma(d, st, x, y, s, col):
    d.pieslice([x - 60 * s, y - 60 * s, x + 60 * s, y + 60 * s], 180, 360, fill=col)
    d.rectangle([x - 60 * s, y, x + 60 * s, y + 60 * s], fill=col)
    for i in range(3):
        d.ellipse([x - 60 * s + i * 40 * s, y + 40 * s, x - 20 * s + i * 40 * s, y + 80 * s], fill=st["bg"])
    for ex in (-22, 22):
        d.ellipse([x + (ex - 10) * s, y - 20 * s, x + (ex + 10) * s, y + 5 * s], fill=st["ink"])


def esc_fantasmas(d, st, lt, t):
    figura(d, st, 420, 1478, 1.5, "esposa", smile=True)
    # libro
    d.rectangle([470, 1180, 690, 1330], fill=st["accent"], outline=st["ink"], width=8)
    d.line([(580, 1180), (580, 1330)], fill=st["ink"], width=6)
    if lt > 1.2:
        k = ease_out_back(prog(lt, 1.2, .5))
        fy = lerp(1200, 860, k) + math.sin(lt * 4) * 12
        fantasma(d, st, 640, fy, 1.4 * k, (255, 255, 255) if st["fill"] else st["ink"])
    suelo(d, st)
    return 1.0 + 0.03 * lt, 500, 1200


def esc_firma(d, st, lt, t):
    if lt < 1.5:
        d.rectangle([180, 700, 900, 1420], fill=(255, 255, 255), outline=st["ink"], width=8)
        f = font(MONO, 44); d.text((240, 750), "CONTRATO", font=f, fill=st["ink"])
        for i in range(6):
            d.line([(240, 860 + i * 60), (820 if i % 2 else 700, 860 + i * 60)], fill=st["ghost"], width=8)
        k = ease_in_out(prog(lt, 0.1, 1.0))
        pts = [(260 + i * 4, 1300 - 40 * math.sin(i * 0.18) - 20 * math.sin(i * 0.05)) for i in range(int(130 * k))]
        if len(pts) > 1: d.line(pts, fill=st["ink"], width=10, joint="curve")
        if pts:
            px, py = pts[-1]
            d.line([(px, py), (px + 60, py - 140)], fill=st["accent"], width=24)
        return 1.0, W / 2, H / 2
    lt2 = lt - 1.5
    nieve(d, st, t, 100)
    hotel(d, st, 720, 860, 0.35)
    pts = [(120, 1480), (500, 1350), (300, 1150), (640, 1000), (700, 870)]
    d.line(pts, fill=st["ink"], width=46, joint="curve")
    d.line(pts, fill=st["bg"], width=30, joint="curve")
    # auto subiendo
    k = ease_in_out(prog(lt2, 0, 1.5)) * (len(pts) - 1)
    i = min(int(k), len(pts) - 2); fr = k - i
    cx, cy = lerp(pts[i][0], pts[i + 1][0], fr), lerp(pts[i][1], pts[i + 1][1], fr)
    d.rounded_rectangle([cx - 55, cy - 55, cx + 55, cy - 5], 12, fill=st["accent"], outline=st["ink"], width=5)
    for wx in (-30, 30): d.ellipse([cx + wx - 15, cy - 20, cx + wx + 15, cy + 10], fill=st["ink"])
    suelo(d, st)
    return 1.0, W / 2, H / 2


def esc_sabes(d, st, lt, t):
    nieve(d, st, t, 220, 3.0)
    on = int(lt * 6) % 3 != 0
    hotel(d, st, 420, 1480, lit_on=on)
    if lt > 1.5:
        hotel(d, st, 420, 1480, lit=(2, 2), lit_on=int(lt * 5) % 2 == 0)
    suelo(d, st)
    z = 1.0 + 0.35 * ease_in_out(lt / 3)
    return z, WIN[0], WIN[1]


def pasillo(d, st, flick=False):
    vx, vy = 480, 1080
    d.rectangle([vx - 60, vy - 90, vx + 60, vy + 90], fill=st["ink"])
    for (x, y) in ((0, 640), (W, 640), (0, 1480), (W, 1480)):
        d.line([(x, y), (vx + (60 if x else -60), vy + (90 if y > vy else -90))], fill=st["ink"], width=8)
    for i, f_ in enumerate((0.25, 0.5, 0.7)):
        for side in (-1, 1):
            x = lerp(0 if side < 0 else W, vx + side * 60, f_)
            hh = lerp(560, 120, f_)
            col = st["accent"] if (flick and i == 1 and side > 0) else st["ink"]
            d.rectangle([x - 10 * (1 - f_) * 4, vy - hh * 0.5, x + 10 * (1 - f_) * 4, vy + hh * 0.6], fill=col)


def esc_pasillo(d, st, lt, t):
    pasillo(d, st, flick=lt > 1.5 and int(lt * 8) % 2 == 0)
    return 1.0 + 0.25 * ease_in_out(lt / 3), 480, 1080


def esc_mesero(d, st, lt, t):
    pasillo(d, st)
    d.rectangle([0, 1480, W, H], fill=st["bg"])
    figura(d, st, 300, 1478, 1.4, "escritor")
    x = lerp(1150, 720, ease_out(prog(lt, 0, .9)))
    figura(d, st, x, 1478, 1.4, "mesero")
    bubble(d, st, 680, 920, 260, 150, "…", ease_out_back(prog(lt, 1.6, .3)), 90, tail="right")
    return 1.0 + 0.02 * lt, W / 2, 1200


def esc_siempre(d, st, lt, t):
    back = ease_in_out(prog(lt, 2.0, .6))
    figura(d, st, lerp(300, 190, back), 1478, 1.7, "escritor")
    figura(d, st, 680, 1478, 1.7, "mesero")
    k = ease_out_back(prog(lt, 0.2, .35))
    bubble(d, st, 560, 920, 620, 200, "SIEMPRE", k, 110, tail="right")
    return 1.0 + 0.06 * ease_in_out(lt / 4), W / 2, 1150


def marco(d, st, cx, cy, w, h):
    d.rectangle([cx - w / 2 - 30, cy - h / 2 - 30, cx + w / 2 + 30, cy + h / 2 + 30], fill=st["ink"])
    d.rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], fill=mix(st["ghost"], st["bg"], .55))


def multitud(d, st, cx, cy, w, h, lit=0.0):
    pos = None
    for r in range(3):
        for c in range(5):
            x = cx - w / 2 + w * (c + 0.5) / 5
            y = cy - h / 2 + h * (0.42 + r * 0.24)
            s = 0.42 + r * 0.06
            if r == 2 and c == 2:
                pos = (x, y)
                figura(d, st, x, y, s, "escritor", color=mix(st["ghost"], st["ink"], lit))
            else:
                figura(d, st, x, y, s, None, color=st["ghost"])
    return pos


def esc_foto(d, st, lt, t):
    marco(d, st, 500, 1060, 600, 440)
    multitud(d, st, 500, 1060, 600, 440)
    if lt > 1.5:
        k = ease_out_back(prog(lt, 1.5, .3))
        d.rectangle([360, 1340, 360 + 280 * k, 1400], fill=st["accent"], outline=st["ink"], width=5)
    return 1.0 + 0.25 * ease_in_out(lt / 3), 500, 1100


def esc_1921(d, st, lt, t):
    marco(d, st, 500, 1000, 760, 520)
    multitud(d, st, 500, 1000, 760, 520)
    d.rectangle([180, 1300, 820, 1390], fill=st["accent"], outline=st["ink"], width=6)
    txt = "4 DE JULIO · 1921"
    n = int(len(txt) * prog(lt, 0.2, 1.6))
    f = font(MONO, 50)
    d.text((500 - text_w(d, txt, f) / 2, 1318), txt[:n], font=f, fill=st["on_accent"])
    return 1.0 + 0.03 * lt, W / 2, 1150


def esc_esta(d, st, lt, t):
    marco(d, st, 500, 1000, 760, 520)
    lit = ease_in_out(prog(lt, 0.6, .5))
    pos = multitud(d, st, 500, 1000, 760, 520, lit)
    if lit > 0:
        x, y = pos
        r = 120 + 30 * math.sin(lt * 6)
        d.ellipse([x - r, y - 170 - r * .8, x + r, y - 170 + r * .8], outline=st["accent"], width=10)
    z = 1.0 + 0.9 * ease_in_out(prog(lt, 1.5, 1.4))
    return z, pos[0], pos[1] - 90


def esc_reenc(d, st, lt, t):
    s = 4.0
    figura(d, st, 480, 2150, s, "escritor")
    for i in range(3):  # ondas desde el lápiz
        r = ((lt * 300 + i * 120) % 360)
        d.ellipse([780 - r, 1000 - r, 780 + r, 1000 + r], outline=st["accent"], width=8)
    return 1.0 + 0.04 * lt, W / 2, H / 2


def esc_esperaba(d, st, lt, t):
    nieve(d, st, t)
    hotel(d, st, 420, 1480)
    suelo(d, st)
    z = lerp(9.0, 1.0, ease_in_out(prog(lt, 0, 2.6)))
    return z, WIN[0], WIN[1]


def esc_loop(d, st, lt, t):
    return esc_hook(d, st, lt, t, x_from=1020, x_to=900, dur=2)


SCENES = [  # t0, t1, función, titular, sello, sfx de entrada
    (0, 3, esc_hook, None, None, None),
    (3, 5, esc_colorado, ["COLORADO"], None, "whoosh"),
    (5, 7, esc_camino, ["CAMINO", "CERRADO"], None, "whoosh"),
    (7, 10, esc_familia, ["3 PERSONAS", "0 VECINOS"], None, "whoosh"),
    (10, 12, esc_maquina, ["SILENCIO ✓"], None, "whoosh"),
    (12, 14, esc_gerente, ["…HASTA QUE"], None, "whoosh"),
    (14, 17, esc_1970, ["INVIERNO 1970"], None, "whoosh"),
    (17, 20, esc_encierro, ["EL ENCIERRO"], None, "whoosh"),
    (20, 23, esc_hacha, None, None, "whoosh"),
    (23, 26, esc_pausa, ["¿QUÉ HACES?"], None, "impact"),
    (26, 28, esc_decide, ["NO DUDA"], None, "whoosh"),
    (28, 31, esc_encantar, ["“LES VA A", "ENCANTAR”"], None, "whoosh"),
    (31, 34, esc_fantasmas, ["FANTASMAS ✓"], None, "whoosh"),
    (34, 37, esc_firma, ["FIRMADO"], None, "whoosh"),
    (37, 40, esc_sabes, ["YA LO SABES"], None, "whoosh"),
    (40, 43, esc_pasillo, ["CASI NADIE", "LO NOTA"], None, "whoosh"),
    (43, 46, esc_mesero, None, None, "whoosh"),
    (46, 50, esc_siempre, ["“SIEMPRE HA SIDO", "EL CUIDADOR”"], None, "whoosh"),
    (50, 53, esc_foto, ["LA ÚLTIMA", "IMAGEN"], None, "whoosh"),
    (53, 56, esc_1921, ["1921"], None, "whoosh"),
    (56, 59, esc_esta, ["ESTÁ ÉL"], None, "whoosh"),
    (59, 61, esc_reenc, ["REENCARNACIÓN"], None, "whoosh"),
    (61, 64, esc_esperaba, ["NO LO CONTRATÓ.", "LO ESPERABA."], None, "whoosh"),
    (64, 66, esc_loop, ["¿ACEPTAS", "ESTE TRABAJO?"], "A · ACEPTO    B · ME VOY", "whoosh"),
]

# efectos extra dentro de escenas (t absoluto, tipo)
EXTRA_SFX = [(1.5, "pop"), (3.0 + 1.2, "pop"), (5.8, "impact"), (7.0, "pop"), (7.7, "pop"), (8.4, "pop"),
             (9.2, "pop"), (13.0, "pop"), (14.9, "pop"), (15.5, "pop"), (18.5, "pop"), (20.4, "impact"),
             (24, "tick"), (25, "tick"), (26.3, "pop"), (29.4, "pop"), (32.2, "pop"), (35.5, "whoosh"),
             (38.5, "pop"), (41.5, "tick"), (44.6, "pop"), (46.2, "pop"), (48.0, "whoosh"), (51.5, "pop"),
             (56.6, "impact"), (57.5, "whoosh"), (64.2, "pop")]
EXTRA_SFX += [(10 + i * 0.25, "type") for i in range(8)] + [(53.2 + i * 0.1, "type") for i in range(17)]


def make_draw(hook, style):
    st = STYLES[style]
    h_lines, h_sello, h_voice = HOOKS[hook]
    chunks = build_words([(0, 3, h_voice)] + BODY)

    def draw(t):
        for t0, t1, fn, tit, sel, _ in SCENES:
            if t0 <= t < t1 or (t1 == DUR and t >= t0):
                break
        lt = t - t0
        im = Image.new("RGB", (W, H), st["bg"])
        d = ImageDraw.Draw(im)
        z, cx, cy = fn(d, st, lt, t)
        im = zoom(im, z, cx, cy)
        d = ImageDraw.Draw(im)
        if fn is esc_hook:
            tit, sel = h_lines, h_sello
            y = titular(d, st, tit, -1, t)          # visible desde el frame 0
            sello(d, st, sel, 1.2, t, y + 10)        # cambio a los 1,2 s
        elif tit:
            y = titular(d, st, tit, t0 + 0.02, t,
                        accent_words=("1921", "ESTÁ ÉL", "LO ESPERABA."))
            if sel: sello(d, st, sel, t0 + 0.3, t, y + 10)
        subtitulos(d, st, chunks, t, y=690)
        logo(d, st)
        return grain(im, st)
    return draw


def sfx_events():
    ev = [(t0, s) for t0, _, _, _, _, s in SCENES if s]
    return ev + EXTRA_SFX


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--hook", default="H1"); ap.add_argument("--style", default="A")
    ap.add_argument("--out"); ap.add_argument("--stills"); ap.add_argument("--portada")
    a = ap.parse_args()
    draw = make_draw(a.hook, a.style)
    if a.stills:
        os.makedirs(os.path.join(HERE, "render", "qc"), exist_ok=True)
        for s in a.stills.split(","):
            draw(float(s)).save(os.path.join(HERE, "render", "qc", f"{a.hook}_{float(s):05.1f}.png"))
    if a.portada:
        st = STYLES[a.style]
        im = Image.new("RGB", (W, H), st["bg"]); d = ImageDraw.Draw(im)
        nieve(d, st, 0); hotel(d, st, 420, 1480); suelo(d, st); figura(d, st, 800, 1478, 1.0, "escritor")
        lines, sel, _ = HOOKS[a.hook]
        y = titular(d, st, lines, -1, 0, y=320, size=130)
        sello(d, st, sel, -1, 0, y + 20, size=46)
        logo(d, st)
        grain(im, st).save(a.portada)
    if a.out:
        wav = a.out.replace(".mp4", ".wav")
        write_audio(wav, DUR, sfx_events())
        render(a.out, DUR, draw, wav)
        os.remove(wav)
        print("ok", a.out)
