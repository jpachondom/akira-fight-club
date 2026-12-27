"""El cisne negro (Videoclub 64). Uso: render.py [--chequeo | --hoja | --tramo i n crf]
Estilo propio: Bodoni, negro / blanco hueso / rojo sangre. Fotos quietas con acercamiento lento; el ritmo lo dan
los cortes, las tarjetas animadas y las cortinas entre secciones. Sin 3D, sin temblor, sin zoom de golpe."""
import sys, os, subprocess, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from functools import lru_cache
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import PLAN, GAPS, V, DUR, FIN, R
from logo import logo_frame
cv2.setNumThreads(1)
W, H, FPS = 1920, 1080, 30
BL, RO, NE, GR = (244, 240, 232), (200, 22, 34), (8, 8, 10), (170, 165, 158)
P = sorted([((0.0 if t < 0 else V(t)), k, s, o) for t, k, s, o in PLAN], key=lambda x: x[0]); ST = [p[0] for p in P] + [DUR]
FT = R + "/assets/fonts/"
def ejes(f, o, w): return [w if b"eight" in a["name"] else o for a in f.get_variation_axes()]
@lru_cache(None)
def bod(s, w=800):
    f = ImageFont.truetype(FT + "BodoniModa.ttf", s); f.set_variation_by_axes(ejes(f, 24, w)); return f
@lru_cache(None)
def ital(s):
    f = ImageFont.truetype(FT + "BodoniModa-Italic.ttf", s); f.set_variation_by_axes(ejes(f, 24, 560)); return f
@lru_cache(None)
def beb(s): return ImageFont.truetype(FT + "BebasNeue-Regular.ttf", s)
ease = lambda p: 1 - (1 - min(max(p, 0), 1)) ** 3
def sm(p): p = min(max(p, 0), 1); return p * p * (3 - 2 * p)
def ruta(k):
    if ":" in k: return f"{R}/assets/extra/{k.split(':')[1]}.jpg"
    return f"{R}/assets/film/{k}.jpg"
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = np.clip(1 - .30 * (((xx - W/2)/(W/1.7))**2 + ((yy - H/2)/(H/1.35))**2), .25, 1)[..., None].repeat(3, 2)
def color(a, k):
    f = a.astype(np.float32)/255; l = f.mean(-1, keepdims=True); m = float(np.percentile(l, 90))
    if m < .50: f = f ** (.76 if m > .28 else .62); l = f.mean(-1, keepdims=True)     # fotogramas muy oscuros: se levantan los medios
    f = l + (f - l) * .88; f = f + (f*f*(3-2*f) - f) * .35
    return (np.clip(f, 0, 1)*255).astype(np.uint8)
CAPS = {s for _, k, s, o in P if k == "foto" and "cap" in o}
@lru_cache(6)
def base(k):
    im = Image.open(ruta(k)).convert("RGB")
    if k.startswith("x:"):                                   # retrato: foto enmarcada sobre su propio fondo desenfocado
        w, h = im.size; hh = 900; ww = int(w*hh/h); fg = im.resize((ww, hh), Image.LANCZOS)
        z = max(W/w, H/h); bg = im.resize((int(w*z), int(h*z))).crop((0, int(h*z)//4, W, int(h*z)//4+H)).filter(ImageFilter.GaussianBlur(40)); b = np.asarray(bg, np.float32)
        b = b.mean(-1, keepdims=True)*.38*np.array([1.02, 1, .98]); c = Image.fromarray(b.astype(np.uint8)); x = int(W*(.62 if k in CAPS else .5)-ww/2)
        ImageDraw.Draw(c).rectangle([x-10, 80, x+ww+9, 80+hh+19], fill=BL); c.paste(fg, (x, 90)); return np.asarray(c), 1.0
    z = max(W/im.width, H/im.height)*1.06; im = im.resize((round(im.width*z), round(im.height*z)), Image.LANCZOS)
    a = color(np.asarray(im), k); return a, 1.06
def foto(k, p, j, viva=1.0):
    a, _ = base(k); h, w = a.shape[:2]; p = sm(p)*.35 + p*.65; q = p if j % 2 == 0 else 1-p
    z = max(W/w, H/h) * (1 + .045*q*viva); dx = (w*z-W)/2; dy = (h*z-H)/2
    d = (p-.5) * min(dx, 26) * (1 if j % 4 < 2 else -1)
    return cv2.warpAffine(a, np.float32([[z, 0, -dx+d], [0, z, -dy]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
# ---- texto
@lru_cache(300)
def capa(txt, fkey, sz, col, sombra=True, esp=0):
    f = {"b": bod, "i": ital, "s": beb}[fkey](sz); d = ImageDraw.Draw(Image.new("L", (1, 1)))
    wd = [d.textlength(c, font=f) + esp for c in txt] if esp else None
    w = int((sum(wd) if esp else d.textlength(txt, font=f)) + 60); h = int(sz*1.5) + 40; asc = int(sz*1.05) + 20
    m = Image.new("L", (w, h)); dd = ImageDraw.Draw(m)
    if esp:
        x = 30
        for c, a in zip(txt, wd): dd.text((x, asc), c, font=f, fill=255, anchor="ls"); x += a
    else: dd.text((30, asc), txt, font=f, fill=255, anchor="ls")
    A = np.asarray(m, np.float32)/255
    S = cv2.GaussianBlur(np.pad(A, 0), (0, 0), 9)*.75 if sombra else A*0
    return A[..., None], S[..., None], np.array(col, np.float32), asc
def poner(img, L, x, y, al=1.0, rev=1.0, anc="m"):
    """L en (x, línea base y); rev = revelado de abajo hacia arriba (0-1)."""
    A, S, c, asc = L; h, w = A.shape[:2]
    if al <= 0 or rev <= 0: return
    dy = int((1-rev)*h*.55); x0 = int(x - (w/2 if anc == "m" else 30 if anc == "l" else w-30)); y0 = int(y - asc)
    a, s = A, S
    if dy: a = np.zeros_like(A); a[dy:] = A[:h-dy]; a[asc+int(h*.06)+0:] *= 1; s = np.zeros_like(S); s[dy:] = S[:h-dy]
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0+w, W), min(y0+h, H)
    if X1 <= X0 or Y1 <= Y0: return
    sl = (slice(Y0-y0, Y1-y0), slice(X0-x0, X1-x0)); r = img[Y0:Y1, X0:X1].astype(np.float32); k = al*min(1, rev*1.6)
    r = r*(1 - s[sl]*k); r = r*(1 - a[sl]*k) + c*a[sl]*k; img[Y0:Y1, X0:X1] = np.clip(r, 0, 255).astype(np.uint8)
def ajusta(txt, sz, mx, f=bod):
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    while d.textlength(txt, font=f(sz)) > mx: sz -= 6
    return sz
def T(img, txt, fk, sz, col, x, y, tl, t0=0.0, anc="m", sombra=True, esp=0, dur=.22):
    if tl >= t0: poner(img, capa(txt, fk, sz, col, sombra, esp), x, y, 1, ease((tl-t0)/dur + .15), anc)
def linea(img, x0, x1, y, p, col=RO, g=6):
    if p > 0: cv2.rectangle(img, (int(x0), int(y)), (int(x0+(x1-x0)*ease(p)), int(y+g)), col, -1)
@lru_cache(4)
def fondo(tono="n"):
    g = np.exp(-(((xx-W*.5)/(W*.55))**2 + ((yy-H*.45)/(H*.6))**2))[..., None]
    c = {"n": (30, 29, 32), "r": (92, 8, 16), "b": None}[tono]
    if c is None: return np.clip(np.array(BL, np.float32)*(.86+.14*g), 0, 255).astype(np.uint8)
    return np.clip(np.array(c, np.float32)*(.22+.9*g), 0, 255).astype(np.uint8)
# ---- plumas que caen
def _pluma(col):
    m = Image.new("L", (520, 160)); d = ImageDraw.Draw(m); r = np.random.default_rng(3)
    for i in range(260):
        u = i/259; x = 40+u*430; an = 58*math.sin(math.pi*min(1, u*1.05+.02))**.6*(1-.35*u)
        for s in (-1, 1):
            q = an*(.86+.14*r.random())*(1 if r.random() > .05 else .55); d.line([(x, 80+6*math.sin(u*3)), (x+30, 80+6*math.sin(u*3)+s*q)], fill=int(150+90*r.random()), width=2)
    d.line([(10, 78)]+[(40+u*4.3, 80+6*math.sin(u/100*3)) for u in range(100)], fill=255, width=4)
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(.8)), np.float32)/255
    return a
PL = _pluma(None); _pr = np.random.default_rng(12)
PLU = [(_pr.uniform(0, W), _pr.uniform(-H, H), _pr.uniform(.22, .7), _pr.uniform(0, 6.28), _pr.uniform(.6, 1.2)) for _ in range(16)]
def plumas(img, t, col, n=12, al=.9, vel=150):
    for x, y, s, f, v in PLU[:n]:
        yy_ = (y + t*vel*v*(.5+s)) % (H+500) - 250; x_ = x + 90*math.sin(t*.9*v+f); an = 35*math.sin(t*1.1*v+f) + f*50
        M = cv2.getRotationMatrix2D((260, 80), an, s); z = int(560*s)+20; M[0, 2] += z/2-260; M[1, 2] += z/2-80
        a = cv2.warpAffine(PL, M, (z, z))*al; x0, y0 = int(x_-z/2), int(yy_-z/2); X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0+z, W), min(y0+z, H)
        if X1 <= X0 or Y1 <= Y0: continue
        aa = a[Y0-y0:Y1-y0, X0-x0:X1-x0, None]; img[Y0:Y1, X0:X1] = (img[Y0:Y1, X0:X1]*(1-aa) + np.array(col, np.float32)*aa).astype(np.uint8)
# ---- grietas
_g = np.random.default_rng(8); GRI = []
for a0 in np.linspace(0, 2*math.pi, 13, endpoint=False):
    x, y, a = W*.56, H*.45, a0+_g.uniform(-.15, .15); pts = [(x, y)]
    for _ in range(16): a += _g.uniform(-.28, .28); l = _g.uniform(60, 120); x += l*math.cos(a); y += l*math.sin(a); pts.append((x, y))
    GRI.append(pts)
def grietas(img, p, col=(235, 238, 242)):
    n = ease(p)*16
    for k, pts in enumerate(GRI):
        q = np.array(pts[:int(n)+1], np.int32)
        if len(q) > 1: cv2.polylines(img, [q+3], False, (0, 0, 0), 5, cv2.LINE_AA); cv2.polylines(img, [q], False, col, 3 if k % 3 else 4, cv2.LINE_AA)
    for k, pts in enumerate(GRI):                            # ramas cortas, como vidrio astillado
        for c in (4, 7, 10):
            if n > c+1:
                x, y = pts[c]; a = math.atan2(pts[c+1][1]-y, pts[c+1][0]-x) + (.75 if (k+c) % 2 else -.75); L = 70+30*((k*c) % 4)
                cv2.line(img, (int(x), int(y)), (int(x+L*math.cos(a)), int(y+L*math.sin(a))), col, 2, cv2.LINE_AA)
def osc(img, f): return cv2.convertScaleAbs(img, alpha=f)
# ---- tarjetas
def tarjeta(k, tn, t0, t1, o, j):
    tl = tn-t0; p = tl/(t1-t0); at = lambda t: V(t)-t0
    if k == "titulo":
        x = int(W*(1-ease(tl/.45)*.5)); im = np.full((H, W, 3), NE, np.uint8); im[:, x:] = BL
        plumas(im[:, :], tl+3, (120, 118, 116), 9, .5, 110)
        for col, a, b in ((BL, 0, x), (NE, x, W)):
            c = im.copy(); T(c, "EL CISNE", "b", 215, col, W/2, 500, tl, .28, sombra=False); T(c, "NEGRO", "b", 330, col, W/2, 800, tl, .5, sombra=False); T(c, "2010  ·  DARREN ARONOFSKY", "s", 58, col, W/2, 905, tl, .95, sombra=False, esp=4); im[:, a:b] = c[:, a:b]
        return im
    if k == "seccion":
        im = osc(foto(o["fondo"], p, j), .32) if "fondo" in o else fondo().copy(); s = ajusta(o["txt"], 190, W-260, ital)
        T(im, o["txt"], "i", s, BL, W/2, H/2+50, tl, .05); linea(im, W/2-170, W/2+170, H/2+120, (tl-.25)/.5)
        if "fondo" not in o: plumas(im, tn, (70, 68, 72), 8, .55)
        return im
    if k == "num":
        im = fondo().copy(); a = max(0, V(o["tn"])-t0); T(im, o["n"], "b", 420, BL, W/2, H/2+120, tl, min(a, .5)); linea(im, W/2-90, W/2+90, H/2+165, (tl-a-.1)/.4); T(im, o["l"], "s", 100, GR, W/2, H/2+290, tl, min(a, .5)+.3, esp=6); return im
    if k == "palabra":
        im = fondo("r").copy(); s = ajusta(o["txt"], 300, W-240); T(im, o["txt"], "b", s, BL, W/2, H/2+s*.35, tl, .0); return im
    if k == "cuenta139":
        im = fondo().copy(); n = int(139*ease(tl/1.1)); T(im, str(n), "b", 460, BL, W/2, 590, 9); T(im, "PLANOS DE BAILE", "s", 104, GR, W/2, 740, tl, .15, esp=6)
        T(im, "¿DE QUIÉN?", "b", 130, RO, W/2, 930, tl, at(14.94)); return im
    if k == "dual":
        m = W//2; A, _ = base(o["a"]); tb = at(o["tb"]); im = np.full((H, W, 3), NE, np.uint8)
        def lado(k_, x0, rev, pp, cx):
            if rev <= 0: return
            a, _ = base(k_); h, w = a.shape[:2]; z = H/h*(1.04+.04*pp); M = np.float32([[z, 0, m/2-w*z*cx], [0, z, -(h*z-H)/2]]); b = cv2.warpAffine(a, M, (m, H)); hh = int(H*ease(rev)); 
            if x0 == 0: im[H-hh:, :m] = b[H-hh:]
            else: im[:hh, m:] = b[:hh]
        lado(o["a"], 0, tl/.35+.1, p, .52); lado(o["b"], m, (tl-tb)/.35, p, .58); cv2.rectangle(im, (m-3, 0), (m+3, H), BL, -1)
        im[H-330:] = (im[H-330:]*np.linspace(1, .08, 330)[:, None, None]).astype(np.uint8)
        T(im, "BLANCO", "b", 130, BL, m/2, 930, tl, .2); T(im, o["la"], "s", 62, BL, m/2, 1010, tl, .9, esp=3); T(im, "NEGRO", "b", 130, RO, m*1.5, 930, tl, tb+.1); T(im, o["lb"], "s", 62, BL, m*1.5, 1010, tl, at(60.1), esp=3); return im
    if k == "donde":
        im = fondo().copy(); plumas(im, tn, (60, 58, 62), 8, .5); T(im, "Ve a verla y vuelve", "i", 130, BL, W/2, 330, tl, .05); linea(im, W/2-160, W/2+160, 385, (tl-.3)/.4); T(im, "DISNEY+", "b", 270, BL, W/2, 690, tl, .75); T(im, "*VERIFICA EN TU PAÍS", "s", 54, GR, W/2, 785, tl, 1.2, esp=3); T(im, "DESPUÉS VIENEN SPOILERS", "s", 80, (232, 60, 66), W/2, 960, tl, at(97.56), esp=4); return im
    if k == "logo":
        im = (np.clip(logo_frame(tl, t1-t0, cy=.40, ancho=820), 0, 1)*255).astype(np.uint8)
        a, b = at(105.6), at(107.46)
        if tl < a: T(im, "JOYITAS DEL CINE CADA SEMANA", "s", 82, BL, W/2, 860, tl, at(103.78), esp=3)
        elif tl < b: T(im, "Y TAMBIÉN SHORTS", "s", 82, BL, W/2, 860, tl, a, esp=3)
        else: T(im, "SUSCRÍBETE Y QUÉDATE POR ACÁ", "s", 92, (247, 210, 44), W/2, 860, tl, b, esp=3)
        return im
    if k == "anios":
        im = fondo().copy(); y = 640; q = sm((tl-at(125.3))/1.5); x0, x1 = 300, W-300; cv2.line(im, (x0, y), (x1, y), (70, 68, 70), 4); cv2.line(im, (x0, y), (int(x0+(x1-x0)*q), y), RO, 10)
        for i in range(11):
            x = int(x0+(x1-x0)*i/10); on = q >= i/10-1e-6; cv2.circle(im, (x, y), 15 if i in (0, 10) else 9, BL if on else (80, 78, 80), -1, cv2.LINE_AA)
        T(im, "2000", "b", 110, BL, x0+20, 820, tl, 0); T(im, "La idea", "i", 70, GR, x0+20, 900, tl, .1)
        if q > .97: T(im, "2009", "b", 110, BL, x1-20, 820, tl, at(126.8)); T(im, "El rodaje", "i", 70, GR, x1-20, 900, tl, at(126.8)+.1)
        T(im, "CASI 10 AÑOS", "b", 190, BL, W/2, 420, tl, at(127.5)); return im
    if k == "doble":
        im = fondo().copy()
        for i, (dx, c) in enumerate(((0, (105, 14, 22)), (0, BL))):
            off = int(34*ease((tl-.9)/.6)) if i == 0 else 0; T(im, "EL DOBLE", "b", 300, c, W/2+off, H/2+90+off, tl, .1, sombra=False)
        T(im, "DOSTOIEVSKI, 1846", "s", 90, GR, W/2, H/2+300, tl, .6, esp=5); return im
    if k == "suma":
        im = fondo().copy(); L = [("Una actriz y su suplente", 0), ("El lago de los cisnes", .45), ("El doble", .9)]
        for i, (s, a) in enumerate(L):
            T(im, s, "i", 118, BL, W/2, 260+i*170, tl, a)
            if i: T(im, "+", "b", 80, (232, 60, 66), 330, 255+i*170, tl, a)
        linea(im, 480, W-480, 655, (tl-1.25)/.3, BL, 4); T(im, "EL CISNE NEGRO", "b", 170, BL, W/2, 860, tl, at(149.55)); return im
    if k == "trece":
        im = fondo().copy(); n = 13*ease((tl-.3)/1.1); T(im, "US$", "s", 130, (232, 60, 66), W/2, 330, tl, .2, esp=6); T(im, f"{int(round(n))}", "b", 440, BL, W/2, 690, tl, .3); T(im, "MILLONES", "s", 130, GR, W/2, 850, tl, .5, esp=8); T(im, "Muy poco", "i", 100, BL, W/2, 990, tl, at(158.46)); return im
    if k == "anio":
        im = fondo().copy(); q = int(12*sm((tl-.2)/2.6)+.001); M = "ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC".split()
        T(im, "Un año antes de filmar", "i", 110, BL, W/2, 230, tl, .1)
        for i, m in enumerate(M):
            x, y = 330+(i % 6)*216, 330+(i//6)*230; on = i < q; cv2.rectangle(im, (x, y), (x+180, y+190), (120, 14, 24) if on else (38, 37, 40), -1); T(im, m, "s", 72, BL if on else (110, 108, 110), x+90, y+122, 9, sombra=False)
        T(im, "VARIAS HORAS AL DÍA", "s", 100, BL, W/2, 940, tl, at(167.98), esp=5); return im
    if k == "taquilla":
        im = fondo().copy(); a, b = at(184.2), at(185.7); yb = 900; T(im, "¿Y cómo le fue?", "i", 110, BL, W/2, 150, tl, 0)
        h1 = 26*ease((tl-a)/.4); h2 = 640*sm((tl-b)/1.6); cv2.line(im, (380, yb), (W-380, yb), GR, 3)
        cv2.rectangle(im, (560, int(yb-h1)), (800, yb), (150, 146, 140), -1); cv2.rectangle(im, (1120, int(yb-h2)), (1360, yb), RO, -1)
        T(im, "COSTÓ", "s", 70, GR, 680, 985, tl, a, esp=3); T(im, "13", "b", 130, BL, 680, yb-55, tl, a+.1)
        if tl > b: T(im, "RECAUDÓ", "s", 70, GR, 1240, 985, tl, b, esp=3); T(im, f"+{int(320*sm((tl-b)/1.6))}", "b", 120, BL, 1240, max(300, yb-h2+150) if h2 > 260 else yb-h2-30, 9)
        T(im, "MILLONES DE DÓLARES", "s", 58, GR, W/2, 1050, tl, a+.3, esp=4); return im
    if k == "oscar":
        im = fondo().copy(); T(im, "5 nominaciones", "i", 120, BL, W/2, 190, tl, .05); L = ["MEJOR PELÍCULA", "MEJOR DIRECTOR", "MEJOR ACTRIZ", "MEJOR FOTOGRAFÍA", "MEJOR MONTAJE"]; g = at(193.2)
        for i, s in enumerate(L):
            y = 340+i*140; gana = i == 2; a = .5+i*.42; off = tl > g and not gana; c = (92, 90, 92) if off else BL
            if gana and tl > g: cv2.rectangle(im, (0, y-98), (int(W*ease((tl-g)/.35)), y+30), (150, 16, 28), -1)
            T(im, s, "s", 110, c, W/2 if not (gana and tl > at(194.4)) else W/2-330, y, tl, a, esp=4, sombra=False)
            if off: linea(im, W/2-360, W/2+360, y-42, (tl-g-.05*i)/.25, (92, 90, 92), 5)
        T(im, "Natalie Portman", "i", 100, BL, W/2+370, 616, tl, at(194.45), sombra=False); return im
    if k == "caida":
        q = sm(tl/2.6); im = fondo().copy(); im[:] = (im*(1-.4*q)).astype(np.uint8); s = .9; z = 640; M = cv2.getRotationMatrix2D((260, 80), 60*math.sin(tl*1.5)+20, s*1.1); M[0, 2] += z/2-260; M[1, 2] += z/2-80
        a = cv2.warpAffine(PL, M, (z, z))[..., None]; x0 = int(W/2-z/2+170*math.sin(tl*1.5)); y0 = int(-420+640*sm(tl/2.2)); Y0, Y1 = max(y0, 0), min(y0+z, H)
        if Y1 > Y0: aa = a[Y0-y0:Y1-y0]; im[Y0:Y1, x0:x0+z] = (im[Y0:Y1, x0:x0+z]*(1-aa)+np.array(BL)*aa).astype(np.uint8)
        T(im, "En la muerte,", "i", 110, GR, W/2, 830, tl, at(232.89)); T(im, "LA LIBERTAD", "b", 170, BL, W/2, 990, tl, at(233.8)); return im
    if k == "misma":
        a = foto("006", p, 0, .5); im = a.copy(); m = 1360; im = osc(im, .92); inv = cv2.convertScaleAbs(255-cv2.cvtColor(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY), cv2.COLOR_GRAY2RGB), alpha=.9)
        w = int((W-m)*ease((tl-at(248.5))/.4)); 
        if w > 0: im[:, m:m+w] = inv[:, m:m+w]
        T(im, "EL BLANCO Y EL NEGRO", "s", 92, GR, 90, 420, tl, .1, "l", esp=3); T(im, "LA MISMA", "b", 145, BL, 90, 600, tl, at(249.1), "l"); T(im, "PERSONA", "b", 145, BL, 90, 760, tl, at(249.4), "l"); return im
    if k == "spoiler":
        im = fondo("r").copy(); q = at(254.25); T(im, "SPOILERS", "b", 300, BL, W/2, 560, tl, q); T(im, "DESDE AQUÍ CUENTO EL FINAL", "s", 90, (238, 200, 196), W/2, 700, tl, at(255.15), esp=4)
        if tl > at(258.45): 
            for x in (W//2-60, W//2+20): cv2.rectangle(im, (x, 800), (x+40, 940), BL, -1)
        return im
    if k == "quebrada":
        im = cv2.multiply(foto("099", p, 0, .5), GR8B, scale=1/255); grietas(im, (tl-.15)/.5); im = cv2.multiply(im, GR8, scale=1/255); T(im, "¿QUÉ MÁS NO FUE REAL?", "b", 150, BL, W/2, 985, tl, at(295.0)); return im
    if k == "vidrio":
        im = foto(o["k"], p, 1); grietas(im, (tl-at(313.45))/.3) if tl > at(313.45) else None; return im
    if k == "puerta":
        im = np.zeros((H, W, 3), np.uint8); a = at(326.64)
        q = .55+.2*math.exp(-((tl*6) % 2.2)); cv2.rectangle(im, (W//2-230, 130), (W//2+230, 1010), (46, 40, 38), -1); g = np.exp(-((yy-1012)/16)**2 - ((xx-W/2)/210)**4)[..., None]*q; im = np.clip(im+g*np.array([255, 214, 160]), 0, 255).astype(np.uint8); cv2.circle(im, (W//2+165, 610), 13, (120, 104, 80), -1, cv2.LINE_AA)
        T(im, "TOC", "b", 150, BL, 420, 520, tl, o_knock[0]-t0); T(im, "TOC", "b", 150, BL, 1500, 660, tl, o_knock[1]-t0); return im
    if k == "rebobina":
        if tl < .55*1: pass
        gr = mosaico(); q = tl/(t1-t0); z = 1; off = (gr.shape[0]-H)*(1-sm(q)); y = int(off); im = gr[y:y+H].copy(); im = osc(im, .62)
        for b in range(3): yb = int((tn*700+b*400) % (H+200))-100; s = slice(max(0, yb), max(0, min(H, yb+34))); im[s] = np.roll(im[s], 60+40*b, axis=1)
        im[::3] = (im[::3]*.8).astype(np.uint8); 
        for i in range(2): cv2.fillPoly(im, [np.array([[130+i*70, 120], [200+i*70, 75], [200+i*70, 165]], np.int32)], BL, cv2.LINE_AA)
        T(im, "VOLVAMOS ATRÁS", "s", 100, BL, 300, 155, tl, at(349.0), "l", esp=4); T(im, "TE LO ESTUVO DICIENDO", "b", 130, BL, W/2, 960, tl, at(350.5)); return im
    if k == "pista":
        im = fondo().copy(); C5 = [(244, 240, 232), (232, 184, 190), (150, 146, 150), (70, 68, 72), (6, 6, 8)]; b = at(353.0); w = W/5
        if tl > b:
            for i, c in enumerate(C5): h = int(H*ease((tl-b-.12*i)/.35)); im[H-h:, int(i*w):int((i+1)*w)] = c if h else im[H-h:, int(i*w):int((i+1)*w)]
        if tl < b: T(im, "PRIMERA PISTA", "b", 200, BL, W/2, H/2+60, tl, 0)
        else:
            cv2.rectangle(im, (0, 400), (W, 720), NE, -1) if tl > b+.3 else None; T(im, "LOS COLORES", "b", 220, BL, W/2, 640, tl, b+.35, sombra=False)
        if tl > FIN-t0+.2: cv2.rectangle(im, (0, 890), (W, 1020), NE, -1)
        T(im, "CONTINUARÁ", "s", 90, BL, W/2, 990, tl, FIN-t0+.2, sombra=False, esp=3); return im
    raise KeyError(k)
@lru_cache(1)
def mosaico():
    ks = [s for _, k, s, _ in P if k == "foto" and ":" not in s]; r = []
    for i in range(0, len(ks)-4, 4): r.append(np.hstack([cv2.resize(color(np.asarray(Image.open(ruta(k)).convert("RGB").resize((960, 540))), k), (480, 270), interpolation=cv2.INTER_AREA) for k in ks[i:i+4]]))
    return np.vstack(r)
tp = next(t for t, k, *_ in P if k == "puerta"); _c = [c for c, g in GAPS if 327.6 < c < 328.6][0]; o_knock = (V(_c-.01)+.18, V(_c-.01)+.44)
SEC = [t for t, k, s, o in P if k in ("seccion", "spoiler", "titulo", "rebobina")]
GN = [np.random.default_rng(i).normal(128, 20, (H//2, W//2)).clip(0, 255).astype(np.uint8) for i in range(6)]; GN = [cv2.cvtColor(cv2.resize(g, (W, H)), cv2.COLOR_GRAY2RGB) for g in GN]
VI = (VIG*255).astype(np.uint8)
GRAD = np.ones((H, W, 3), np.float32); GRAD[H-380:] = np.linspace(1, .22, 380)[:, None, None]; GR8 = (GRAD*255).astype(np.uint8)
GRAD[:] = .88; GRAD[H-560:] = np.linspace(.88, .12, 560)[:, None, None]; GR8B = (GRAD*255).astype(np.uint8)
def frame(i):
    tn = i/FPS; j = max(0, np.searchsorted(ST, tn+1e-6, side="right")-1); j = min(j, len(P)-1); t0, k, s, o = P[j]; t1 = ST[j+1]; tl = tn-t0
    if k == "foto":
        im = foto(s, tl/(t1-t0), j); im = cv2.multiply(im, VI, scale=1/255)
        if "cap" in o:
            a = max(.12, V(o["tc"])-t0 if "tc" in o else .12); im = cv2.multiply(im, GR8, scale=1/255); linea(im, 110, 230, 905, (tl-a)/.3); T(im, o["cap"], "s", 96 if len(o["cap"]) < 24 else 84, BL, 110, 1010, tl, a, "l", esp=3)
        if "slam" in o:
            a = max(0, V(o["ts"])-t0) if "ts" in o else 0.0
            if t0 == 0: a = -1
            if tl >= a:
                q = 1 if a < 0 else ease((tl-a)/.15); im = cv2.addWeighted(im, 1-q, cv2.multiply(im, GR8B, scale=1/255), q, 0); z = ajusta(o["slam"], o.get("sz", 210), W-200); T(im, o["slam"], "b", z, {"rojo": (240, 48, 58)}.get(o.get("col"), BL), W/2, 985, tl, a, dur=.14)
        if o.get("plumas"): plumas(im, tl, (14, 13, 16), 14, .95, 260)
    else: im = tarjeta(k, tn, t0, t1, o, j)
    for q in SEC:                                             # cortina diagonal negra al entrar en cada sección
        d = tn-q
        if -.20 <= d < .24:
            u = (d+.20)/.44; a = int((W+900)*(sm(u*2)) - 500) if u < .5 else W+500; b = int((W+900)*sm(u*2-1) - 500) if u >= .5 else -900
            cv2.fillPoly(im, [np.array([[b+300, 0], [a+300, 0], [a-100, H], [b-100, H]], np.int32)], NE, cv2.LINE_AA)
    if k != "logo": im = cv2.addWeighted(im, 1, GN[i % 6], .10, -12.8)
    if tn > DUR-.5: im = osc(im, max(0, (DUR-tn)/.5))
    return im
def chequeo():
    from collections import Counter
    u = [s for _, k, s, o in P if k == "foto"] + [x for _, k, _, o in P for x in (o.get("a"), o.get("b"), o.get("k"), o.get("fondo")) if x]
    print("repetidas:", [k for k, n in Counter(u).items() if n > 1], "faltan:", [k for k in u if not os.path.exists(ruta(k))])
    G = [(1, 74), (5, 91, 131, 31), (6, 24, 70, 71, 82, 99, 117), (11, 15), (14, 68, 94), (18, 96), (19, 122), (26, 84, 102), (33, 72), (34, 108), (38, 54), (40, 119), (61, 103, 114), (63, 130), (83, 95), (107, 129), (78, 113), (127, 133), (7, 86), (50, 125)]
    n = {int(x) for x in u if x.isdigit()}; print("casi iguales:", [sorted(n & set(g)) for g in G if len(n & set(g)) > 1])
    print("planos:", len(P), "dur:", round(DUR, 1), "medio:", round(DUR/len(P), 2)); print("largos/cortos:", [(round(a, 1), k, s, round(b-a, 2)) for (a, k, s, o), b in zip(P, ST[1:]) if b-a > 4.6 or b-a < 1.2])
if __name__ == "__main__":
    os.makedirs(R+"/render", exist_ok=True)
    if "--chequeo" in sys.argv: chequeo()
    elif "--hoja" in sys.argv:
        k = int(sys.argv[2]); it = [(j, P[j]) for j in range(len(P))][k::4]
        for j, (t, *_r) in it: cv2.imwrite(f"{R}/render/h{j:03d}.jpg", cv2.resize(frame(int((t+(ST[j+1]-t)*.86)*FPS)), (480, 270), interpolation=cv2.INTER_AREA)[..., ::-1])
    else:
        a, n, crf = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; N = int(DUR*FPS); i0, i1 = N*a//n, N*(a+1)//n
        pr = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-threads","1","-c:v","libx264","-preset","veryfast","-crf",crf,"-pix_fmt","yuv420p",f"{R}/render/t{a:02d}.mp4"], stdin=subprocess.PIPE)
        for i in range(i0, i1): pr.stdin.write(frame(i).tobytes())
        pr.stdin.close(); pr.wait(); print("ok", a)
