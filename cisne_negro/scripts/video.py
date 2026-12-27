"""El cisne negro: video real y cada plano muestra lo que dice la voz. El minuto 1 está aquí (P); el resto, en guion_visual.py.
Uso: video.py --hoja i n salida.jpg | --tramo i n | --audio | --chequeo"""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import GAPS, CORTES, LV, V, R
from logo import logo_frame
import marca, groove
cv2.setNumThreads(1)
W, H, FPS = 1920, 1080, 30; BL, RO = (255, 255, 255), (226, 24, 40); FINV = LV; DUR = V(FINV)+13.0; TS = V(792.75)
VD = {"tr": "trailer.mp4", "ro": "r2120.mp4", "be": "r2715.mp4", "os": "fashion.mp4", "sl": "sarah.mov", "x1": "r1810.mp4", "x3": "r2810.mp4", "nw": "newsweek.mp4", "rq": "requiem.mp4", "wr": "luchador.mp4", "es": "manos.mp4", "k1": "camara1.mp4", "k2": "camara2.mp4", "k3": "camara3.mp4"}
f = lambda t, s, ss, lim, **o: (t, "v", (s, ss, lim), o)
s = lambda t, k, **o: (t, "s", k, o)
c = lambda t, k, **o: (t, k, None, o)
# (tiempo de voz, tipo, fuente, opciones). tx = [(palabra, segundo de voz, color)], cap = rótulo
P = [   # gancho 1,5-2 s por plano; historia más calmada
 f(0, "os", 37.95, 39.55, cap="NATALIE PORTMAN", sub="Premios Oscar, 2011"), c(1.22, "oscar"), s(1.93, "049", z0=.12),
 f(2.75, "sl", 332.6, 342, cap="SARAH LANE", sub="Su doble de baile"), c(4.0, "titular"), f(5.92, "sl", 518.36, 520.1, tx=[("ERA", 5.92, 0), ("DE ELLA", 6.2, 1)]),
 f(7.04, "ro", 137.6, 140.95), f(9.2, "tr", 106.23, 107.65), f(10.9, "ro", 151.7, 152.98, tx=[("SU", 11.7, 0), ("LUGAR", 11.9, 1)]),
 c(12.52, "vs", a=("ro", 118.36, 119.95), b=("sl", 259.2, 262.6), tx=[("¿QUIÉN", 12.52, 0), ("BAILÓ?", 12.75, 0)]),
 c(13.78, "vs", a=("ro", 65.4, 71), b=("sl", 233, 243), na="NATALIE", nb="SARAH", tx=[("TÚ", 15.3, 0), ("DECIDES", 15.5, 1)]),
 f(16.2, "tr", 77.4, 78.6), f(17.75, "tr", 141.6, 143.0), f(19.4, "tr", 139.75, 141.1), f(20.72, "tr", 99.2, 100.35, tx=[("TE", 21.0, 0), ("ENGAÑA", 21.2, 1)]), f(21.75, "tr", 38.0, 41.1), f((22.45, .2), "tr", 122.36, 122.66), f((22.45, .85), "tr", 121.22, 121.7),
 c(22.72, "logo"), c(25.05, "titulo"),
 f(27.2, "ro", 154.1, 156.35, cap="NINA SAYERS", sub="Natalie Portman", ct=28.35), f(29.42, "tr", 49.6, 50.63), f(30.75, "tr", 67.55, 69.33),
 f(32.1, "tr", 53.75, 55.0), f(33.3, "tr", 80.97, 82.3, cap="ERICA, SU MAMÁ"), s(34.78, "092"), c(35.9, "peluches"),
 s(37.1, "124"), f(39.2, "tr", 104.5, 106.2), f(40.9, "tr", 75.7, 77.18),
 s(42.36, "012", tx=[("EL LAGO", 43.6, 0), ("DE LOS CISNES", 44.0, 0)]), f(44.82, "ro", 156.45, 158.85, cap="THOMAS, EL DIRECTOR", sub="Vincent Cassel"),
 f(47.72, "be", 12.65, 16.1, cap="BETH", sub="Winona Ryder"), f(49.9, "be", 29.1, 32.9),
 f(52.66, "tr", 61.05, 63.1, tx=[("PAPEL", 54.4, 0), ("DOBLE", 54.7, 1)]), c(55.2, "dual"),
]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "guion_visual.py")).read()); P += P2
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "guion_final.py")).read()); P += P3
def _tras(t):
    for q, g in GAPS:
        if g > 0 and 0 < q-t < .3: return q+.005
    return t
P = [(0. if p[0] == 0 else V(p[0][0])+p[0][1] if isinstance(p[0], tuple) else V(_tras(p[0])),)+p[1:] for p in P]; ST = [p[0] for p in P]+[DUR]
FT = R+"/assets/fonts/"
@lru_cache(None)
def arc(z, w=900, wd=118):
    q = ImageFont.truetype(FT+"Archivo.ttf", z); q.set_variation_by_axes([w if b"eight" in a["name"] else wd for a in q.get_variation_axes()]); return q
@lru_cache(200)
def capa(t, z, col, w=900, wd=118):
    q = arc(z, w, wd); n = int(q.getlength(t))+60; m = Image.new("L", (n, int(z*1.5)+20)); ImageDraw.Draw(m).text((30, int(z*1.15)), t, font=q, fill=255, anchor="ls")
    a = np.asarray(m, np.float32)[..., None]/255; so = cv2.GaussianBlur(a, (0, 0), 14)[..., None]*.55; return a, so, np.array(col, np.float32), int(z*1.15)
def poner(im, L, x, y, rev=1.):
    """x = borde izquierdo del texto, y = línea base; entra subiendo desde una máscara"""
    a, so, col, asc = L; h, w = a.shape[:2]; d = int((1-rev)*asc); x0, y0 = int(x)-30, int(y)-asc
    if d: a = np.roll(a, d, 0).copy(); a[:d] = 0; a[asc+int(asc*.22):] = 0; so = so*rev
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0+w, W), min(y0+h, H)
    if X1 <= X0 or Y1 <= Y0: return
    q = (slice(Y0-y0, Y1-y0), slice(X0-x0, X1-x0)); r = im[Y0:Y1, X0:X1].astype(np.float32)*(1-so[q]); im[Y0:Y1, X0:X1] = np.clip(r*(1-a[q])+col*a[q], 0, 255).astype(np.uint8)
ea = lambda p: 1-(1-min(max(p, 0), 1))**4
def frase(im, tx, tn, y=965, z=170, x=None):
    """palabras que entran una a una con la voz"""
    while sum(arc(z).getlength(t) for t, _, _ in tx)+z*.28*(len(tx)-1) > W-200: z -= 4
    an = [arc(z).getlength(t) for t, _, _ in tx]; x = (W-sum(an)-z*.28*(len(tx)-1))/2 if x is None else x
    for (t, q, k), a in zip(tx, an):
        t0 = V(q) if q else -9
        if tn >= t0: poner(im, capa(t, z, RO if k else BL), x, y, ea((tn-t0)/.2+.12))
        x += a+z*.28
def rotulo(im, cap, sub, tl):
    if tl < .08: return
    p = ea((tl-.08)/.25); n = int(arc(50, 800).getlength(cap)); h = 122 if sub else 78; w = int((max(n, arc(30, 500, 100).getlength(sub or ""))+56)*p); y = 1010-h
    im[y:y+h, 90:90+w] = (im[y:y+h, 90:90+w]*.12).astype(np.uint8); im[y:y+h, 90:98] = RO
    if tl > .2: poner(im, capa(cap, 50, BL, 800), 122, y+58, ea((tl-.2)/.2)); sub and poner(im, capa(sub, 30, (205, 205, 205), 500, 100), 122, y+100, ea((tl-.26)/.2))
ENTR = "crop=720:405:0:12,scale=1920:1080:flags=lanczos,unsharp=5:5:.6"      # entrevista 4:3 a pantalla completa
FILM = "crop=648:284:36:82,scale=1920:842:flags=lanczos,unsharp=5:5:.7"
def _lee(src, ss, n, disp, w, h, vf):
    """n cuadros; si el plano real es más corto se ralentiza lo justo"""
    v = min(1., disp/(n/FPS)); r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", f"{disp+.2:.3f}", "-i", f"{R}/assets/video/{VD[src]}", "-an", "-vf", f"{vf},setpts=PTS/{v:.4f},{'framerate' if v < .95 else 'fps'}=fps={FPS}", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, h, w, 3); return a if len(a) >= n else np.concatenate([a, np.repeat(a[-1:], n-len(a), 0)])
def niv(a, piso=.62):                                       # planos oscuros: levanta solo la luz, sin ensuciar el color
    m = np.percentile(a[::7, ::9, ::9].max(-1), 88)/255; g = 1. if m > .6 else max(piso, np.log(.62)/np.log(max(m, .05)))
    if g >= 1: return a
    L = (np.linspace(0, 1, 256)**g*255).astype(np.uint8); out = np.empty_like(a)
    for k, q in enumerate(a):
        y = cv2.cvtColor(q, cv2.COLOR_RGB2YCrCb); y[..., 0] = cv2.LUT(y[..., 0], L); out[k] = cv2.cvtColor(y, cv2.COLOR_YCrCb2RGB)
    return out
@lru_cache(1)
def clip(i):
    t0, _, (src, ss, lim), o = P[i]; n = int(round((ST[i+1]-t0)*FPS))+2
    if src == "be" and ss < 55: return _lee(src, ss, n, lim-ss, 1920, 842, "eq=gamma=2:saturation=1.25,"+FILM)
    if src == "nw": return _lee(src, ss, n, lim-ss, 1920, 1080, "crop=1060:596:60:20,scale=1920:1080:flags=lanczos")
    if src == "rq": return niv(_lee(src, ss, n, lim-ss, 1920, 1080, "crop=1250:703:15:8,scale=1920:1080:flags=lanczos"))
    if src == "wr": return _lee(src, ss, n, lim-ss, 1920, 842, "eq=gamma=1.45,crop=648:284:36:84,scale=1920:842:flags=lanczos,unsharp=5:5:.7")
    if src == "es": return _lee(src, ss, n, lim-ss, 1920, 1080, "crop=630:314:46:70,scale=1920:1080:flags=lanczos,unsharp=5:5:.6")
    if src == "x3" or (src == "be" and ss > 55) or src == "x1" and ss < 291: return _lee(src, ss, n, lim-ss, 1920, 1080, ENTR)
    if src in ("tr", "ro", "x1"): return niv(_lee(src, ss, n, lim-ss, 1920, 842, FILM))
    return _lee(src, ss, n, lim-ss, 1920, 1080, "scale=1920:1080:flags=lanczos,unsharp=5:5:.6")
@lru_cache(2)
def lado(i, k):
    o = P[i][3]; src, ss, lim = o[k]; n = int(round((ST[i+1]-ST[i])*FPS))+2
    vf = {"tr": "crop=256:284:210:82", "ro": "crop=430:480:165:0" if ss < 100 else "crop=256:284:200:82", "sl": "crop=640:710:170:0" if ss < 250 else "crop=590:654:230:60"}[src]
    return niv(_lee(src, ss, n, lim-ss, 954, 1060, vf+",scale=954:1060:flags=lanczos,unsharp=5:5:.6"))
def llena(a, w, h, p=0., cy=.5, cx=.5, z0=.03):
    z = max(w/a.shape[1], h/a.shape[0])*(1.0+z0*p); return cv2.warpAffine(a, np.float32([[z, 0, (w-a.shape[1]*z)*cx], [0, z, (h-a.shape[0]*z)*cy]]), (w, h), flags=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
@lru_cache(12)
def img(p):
    a = np.asarray(Image.open(p).convert("RGB")); z = 2300/a.shape[1]; a = cv2.resize(a, None, fx=z, fy=z, interpolation=cv2.INTER_AREA) if z < 1 else a; return niv(a[None])[0]
film = lambda k: img(f"{R}/assets/extra/{k[2:]}.jpg") if k.startswith("e:") else img(f"{R}/assets/film/{k}.jpg")
def lane(i, x0, x1): return img(f"{R}/assets/archivo/lane_{i}.png")[:, x0:x1]
def cuadro(tn):
    i = max(k for k in range(len(P)) if ST[k] <= tn+1e-6); t0, k, d, o = P[i]; tl = tn-t0; p = tl/(ST[i+1]-t0); n = int(round(tl*FPS)); im = np.zeros((H, W, 3), np.uint8)
    if k == "v":
        a = clip(i); a = a[min(n, len(a)-1)]; im[(H-a.shape[0])//2:(H+a.shape[0])//2] = a
    elif k == "s": im = llena(film(d), W, H, p, cy=o.get("cy", .4), cx=o.get("cx", .5), z0=o.get("z0", .03))
    elif k == "oscar":                                        # la foto real: Portman con el Oscar en la mano
        a = img(R+"/assets/archivo/portman_oscar.jpg"); im = (cv2.GaussianBlur(llena(a, W, H), (0, 0), 45)*.45).astype(np.uint8); w = 800; q = llena(a, w, H, p, cy=.6); im[:, W-w-60:W-60] = q
        for j, (t, q0) in enumerate((("OSCAR", 1.38), ("MEJOR ACTRIZ", 1.6))):
            if tn >= V(q0): poner(im, capa(t, (190, 88)[j], (RO, BL)[j]), 80, (560, 690)[j], ea((tn-V(q0))/.2+.12))
    elif k == "titular":                                      # el titular real de marzo de 2011
        a = img(R+"/assets/archivo/lane_6.png"); x0, x1 = TIT; z = 2.9; b = a[0:372, x0:x1]; b = cv2.resize(b, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC); im[:] = 22; h, w = b.shape[:2]; y = 20-int(26*ea(tl/.8)); y0 = max(0, y); q = b[y0-y:H+y0-y]; im[y0:y0+len(q), 110:110+w] = q[:H-y0]
        if tl > .15: poner(im, capa("Daily Mail, 27 de marzo de 2011", 30, (190, 190, 190), 500, 100), 1242, 1010, ea((tl-.15)/.2))
        for j, (t, q0) in enumerate((("CASI TODO", 4.1), ("EL BAILE", 4.5))):
            if tn >= V(q0): poner(im, capa(t, 88, (BL, RO)[j]), 1240, (520, 625)[j], ea((tn-V(q0))/.2+.12))
    elif k == "triptico":                                     # Sarah Lane vestida para el rodaje
        im[:] = 10
        for j, (n_, x0, x1) in enumerate(TRI):
            e = ea((tl-j*.13)/.28); w = 632
            if e > 0: q = llena(lane(n_, x0, x1), w, H, p, cy=.25); y = int((1-e)*H*(1 if j % 2 else -1)); X = j*(w+12); yy = slice(max(0, y), min(H, H+y)); im[yy, X:X+w] = q[max(0, -y):H-max(0, y)]
        frase(im, [("ERA", 5.92, 0), ("DE ELLA", 6.2, 1)], tn, z=210)
    elif k == "vs":
        for j, q in enumerate("ab"):
            a = lado(i, q); a = a[min(n, len(a)-1)]; im[10:1070, (0, 966)[j]:(954, 1920)[j]] = a
        for j, q in enumerate(("na", "nb")):
            if q in o and tl > .12: poner(im, capa(o[q], 62, BL, 800), (60, 1026)[j], 120, ea((tl-.12)/.25))
    elif k == "peluches":                                     # la repisa de peluches del cuarto de Nina (solo la repisa)
        a = PEL(); im = (cv2.GaussianBlur(llena(a, W, H), (0, 0), 50)*.5).astype(np.uint8); q = llena(a, 1640, 560, p); im[260:820, 140:1780] = q
    elif k == "logo": 
        im = (np.clip(logo_frame(tl, ST[i+1]-t0), 0, 1)*255).astype(np.uint8)
        if "pie" in o: z = 74; poner(im, capa(o["pie"], z, BL), (W-arc(z).getlength(o["pie"]))/2, 940, ea((tl-.2)/.3))
    elif k == "titulo":
        a = TITV(i); a = a[min(n, len(a)-1)]; im[119:961] = (a*(1-.35*min(1, tl/.5))).astype(np.uint8)
        for t, z, y, q0, col in (("EL CISNE", 190, 520, 26.0, BL), ("NEGRO", 330, 800, 26.6, RO)):
            if tn >= V(q0): poner(im, capa(t, z, col), (W-arc(z).getlength(t))/2, y, ea((tn-V(q0))/.25+.1))
    elif k == "txt":
        if "bg" in o: im = (llena(film(o["bg"]), W, H, p)*.3).astype(np.uint8)
        else: im = fondo(o.get("rojo")).copy()
        for t, z, y, q, col in o["li"]:
            while arc(z).getlength(t) > W-220: z -= 4
            if tn >= V(q): poner(im, capa(t, z, col), (W-arc(z).getlength(t))/2, y, ea((tn-V(q))/.25+.1))
    elif k in CART: im = CART[k](tn, tl, t0, ST[i+1], o)
    elif k == "dual":
        for j, (q, g, tb, n1, n2) in enumerate((("038", "001", 57.0, "BLANCO", "Inocente y frágil"), ("109", "067", 60.1, "NEGRO", "Seductor y peligroso"))):
            t1 = V((55.2, 58.32)[j]); e = ea((tn-t1)/.3)
            if e <= 0: continue
            b = tn >= V(tb); x = llena(film(g if b else q), 954, H, (tn-t1)/6, cy=.3, cx={"038": .5, "001": .62, "109": .8, "067": .55}[g if b else q], z0=.06); X = (0, 966)[j]; h = int(H*e)
            if j: im[H-h:, X:X+954] = x[H-h:]
            else: im[:h, X:X+954] = x[:h]
            t2 = V((56.3, 59.4)[j]); 
            if tn >= t2: poner(im, capa(n1, 132, (BL, RO)[j]), X+50, 930, ea((tn-t2)/.2+.12))
            t3 = V((56.7, 60.1)[j])
            if tn >= t3: poner(im, capa(n2, 46, BL, 600, 100), X+54, 1000, ea((tn-t3)/.2+.12))
    if k in marca.BRAND: return cierre(k, tn, t0, ST[i+1], tl)
    if "gris" in o: im = cv2.cvtColor(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY), cv2.COLOR_GRAY2RGB)
    if "cap" in o: rotulo(im, o["cap"], o.get("sub"), tn-V(o["ct"]) if "ct" in o else tl)
    if "tx" in o: frase(im, o["tx"], tn, y=o.get("ty", 965))
    return im
marca.TS = TS; marca.T.update(a_ti=V(793.95), p2=V(797.25), tipea=V(799.35), leo=V(800.6), mientras=V(802.55), c1=V(803.3), c2=V(804.35), c3=V(805.4), clic_sub=V(806.95), clic_like=V(808.15), sube=V(810.95), distinta=V(811.3),
    peli="EL CISNE NEGRO", pregunta="¿Nina se muere o no?", pregunta2="¿Portman o Sarah Lane?", comentario="Se muere. Y yo le creo a...")
def cierre(k, tn, t0, t1, tl):                              # el mismo cierre de El pianista y Whiplash (marca.py)
    rgb, its = marca.marca_frame(k, tn, t0, t1, tl, int(tn*FPS)); L = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(L)
    for s_, f_, c_, x, y, al, an in its:
        if al > 0: d.text((x+3, y+4), s_, font=f_, fill=(0, 0, 0, int(170*al)), anchor=an); d.text((x, y), s_, font=f_, fill=c_+(int(255*al),), anchor=an)
    a = marca.vhs(marca.sobre(rgb, np.asarray(L, np.float32)/255), tl); a = a+np.repeat(np.repeat(marca.grains[int(tn*FPS) % 4], 2, 0), 2, 1)[..., None]*.026
    return (np.clip(a*min(1, max(0, DUR-.8-tn)/1.5), 0, 1)*255).astype(np.uint8)
@lru_cache(1)
def PEL(): return niv(_lee("tr", 124.4, 1, .1, 1640, 560, "crop=328:112:384:81,scale=1640:560:flags=lanczos,unsharp=5:5:.7"))[0]
@lru_cache(1)
def TITV(i): return _lee("tr", 41.17, int(round((ST[i+1]-ST[i])*FPS))+2, 2.9, 1920, 842, FILM)
TIT = (0, 0); TRI = [(0, 0, 1)]*3
@lru_cache(2)
def fondo(rojo=None):                                       # negro casi plano con un poco de luz, o rojo sangre
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.clip(1-np.hypot((x-W/2)/W, (y-H/2)/H)*1.25, 0, 1)[..., None]
    return (np.array((172, 14, 28) if rojo else (34, 32, 36), np.float32)*(.45+.55*d)).astype(np.uint8)
def tc(im, t, z, y, q, tn, col=BL, x=W/2, w=900, wd=118, al="c"):
    if tn < V(q): return
    n = arc(z, w, wd).getlength(t); poner(im, capa(t, z, col, w, wd), x-(n/2 if al == "c" else 0), y, ea((tn-V(q))/.25+.1))
def retrato(k, w, p, cy=.2): return llena(img(f"{R}/assets/extra/{k}.jpg"), w, H, p, cy=cy)
def c_joyitas(tn, tl, a, b, o):
    im = np.full((H, W, 3), 8, np.uint8); p = tl/(b-a)
    for j, (k, cx) in enumerate((("e:prev_whiplash_0", .5), ("e:prev_pianist_0", .3))):
        y = int((1-ea((tl-j*.15)/.35))*H); q = llena(film(k), 954, H, p, cx=cx); X = (0, 966)[j]; im[y:, X:X+954] = q[:H-y]
    im[620:] = (im[620:]*np.linspace(1, .15, H-620)[:, None, None]).astype(np.uint8); tc(im, "JOYITAS DEL CINE", 120, 850, 104.3, tn); tc(im, "TODAS LAS SEMANAS", 74, 950, 105.0, tn, RO); tc(im, "+ SHORTS", 74, 1040, 106.4, tn); return im
def hoja_guion(im, x, y, w, tn, q):                         # el guion original de teatro: The Understudy
    h = int(w*1.3); im[y:y+h, x:x+w] = (238, 233, 222); k = w/600; n = capa("THE UNDERSTUDY", int(46*k), (20, 20, 20)); poner(im, (n[0], n[1]*0, n[2], n[3]), x+w/2-arc(int(46*k)).getlength("THE UNDERSTUDY")/2, y+int(330*k))
    t = "«LA SUPLENTE»"; z = int(30*k); m = capa(t, z, (150, 20, 30), 700, 100); poner(im, (m[0], m[1]*0, m[2], m[3]), x+w/2-arc(z, 700, 100).getlength(t)/2, y+int(400*k))
    for j in range(5): a = int((520+j*38)*k); L = (420, 380, 440, 360, 300)[j]*k; im[y+a:y+a+max(2, int(7*k)), int(x+w/2-L/2):int(x+w/2+L/2)] = (196, 190, 178)
def c_guion(tn, tl, a, b, o):
    im = fondo().copy(); y = int(150+60*(1-ea(tl/.4))); hoja_guion(im, 170, y, 600, tn, 0); tc(im, "UN GUION", 130, 330, 130.3, tn, x=880, al="l"); tc(im, "DE TEATRO", 130, 480, 132.2, tn, RO, x=880, al="l")
    tc(im, "UNA ACTRIZ", 84, 700, 132.9, tn, x=880, al="l"); tc(im, "Y SU SUPLENTE", 84, 810, 133.5, tn, x=880, al="l"); return im
def c_doble(tn, tl, a, b, o):                               # Dostoievski y, cuando se dice «idéntico», su doble
    im = fondo().copy(); q = retrato("dostoevski", 700, tl/8, .15); im[:, 90:790] = q; g = ea((tn-V(146.3))/.5) if tn > V(146.3) else 0
    if g > 0: x = int(W-790*g); im[:, x:min(W, x+700)] = q[:, ::-1][:, :min(W, x+700)-x]
    if tn < V(144.75): tc(im, "DOSTOIEVSKI", 96, 400, 142.3, tn, x=850, al="l"); tc(im, "EL DOBLE", 170, 620, 143.7, tn, RO, x=850, al="l"); tc(im, "Novela de 1846", 46, 710, 144.1, tn, (190, 186, 180), x=854, w=600, wd=100, al="l")
    else:
        if g <= 0: tc(im, "UN HOMBRE", 130, 580, 145.3, tn, x=850, al="l")
        else: tc(im, "IDÉNTICO", 190, 900, 146.7, tn, RO)
    return im
def c_suma(tn, tl, a, b, o):
    im = fondo().copy()
    for j, q in enumerate((148.2, 148.6, 149.0)):
        if tn < V(q): continue
        x = 60+j*620; g = ea((tn-V(q))/.3); y = int(60+80*(1-g))
        if j == 0: hoja_guion(im, x+30, y, 500, tn, 0)
        else: im[y:y+650, x:x+560] = llena(film("e:sl271217_3") if j == 1 else img(R+"/assets/extra/dostoevski.jpg"), 560, 650, .3, cy=.15, cx=.62)
        if j: poner(im, capa("+", 110, RO), x-62, 430)
    tc(im, "EL CISNE NEGRO", 170, 980, 149.8, tn); return im
def c_taquilla(tn, tl, a, b, o):
    im = fondo().copy(); y = 860; g = ea((tn-V(184.4))/.4) if tn > V(184.4) else 0; k = min(max((tn-V(185.7))/1.5, 0), 1); k = k*k*(3-2*k); im[y:y+4, 260:W-260] = (120, 118, 116)
    tc(im, "¿CÓMO LE FUE?", 110, 190, 183.3, tn); h1, h2 = int(25*g), int(610*k); im[y-h1:y, 420:780] = (205, 200, 192); im[y-h2:y, 1140:1500] = RO
    if g: tc(im, "13", 130, y-60, 184.4, tn, x=600); tc(im, "COSTÓ", 52, 950, 184.4, tn, (190, 186, 180), x=600)
    if k > 0: t = f"+{int(320*k)}"; poner(im, capa(t, 130, BL), 1320-arc(130).getlength(t)/2, max(330, y-h2+170) if h2 > 200 else y-h2-30); tc(im, "RECAUDÓ", 52, 950, 185.7, tn, (190, 186, 180), x=1320)
    tc(im, "MILLONES DE DÓLARES", 44, 1030, 184.7, tn, (150, 146, 142), w=600, wd=100); return im
def c_nominaciones(tn, tl, a, b, o):                        # la estatuilla de esa noche, detalle de la foto
    im = fondo().copy(); im[:, 1360:1840] = llena(img(R+"/assets/archivo/portman_oscar.jpg")[682:1006, 517:661], 480, H, tl/4); tc(im, "5", 330, 420, 189.2, tn, RO, x=130, al="l"); tc(im, "NOMINACIONES", 86, 300, 189.4, tn, x=440, al="l"); tc(im, "AL OSCAR", 100, 415, 190.1, tn, x=440, al="l")
    for j, (t, t1) in enumerate((("MEJOR PELÍCULA", 190.9), ("MEJOR DIRECTOR", 191.8), ("ACTRIZ · FOTOGRAFÍA · MONTAJE", 192.4))): tc(im, t, 92 if j < 2 else 52, 640+j*125, t1, tn, x=136, al="l")
    tc(im, "GANÓ UNA SOLA", 92, 1015, 193.0, tn, RO, x=130, al="l")
    return im
def c_ese(tn, tl, a, b, o):
    im = fondo().copy(); im[:, 960:1820] = llena(img(R+"/assets/archivo/portman_oscar.jpg")[665:1085, 330:665], 860, H, tl/2); tc(im, "GUÁRDATE", 110, 480, 196.52, tn, x=100, al="l"); tc(im, "ESE OSCAR", 110, 620, 196.8, tn, RO, x=100, al="l"); return im
def c_moscu(tn, tl, a, b, o):                               # el compositor del ballet
    im = fondo().copy(); im[:, 80:840] = retrato("chaikovski", 760, tl/4, .1); tc(im, "MOSCÚ", 130, 430, 204.8, tn, x=930, al="l"); tc(im, "1877", 330, 740, 205.5, tn, RO, x=920, al="l")
    if tl > .25: rotulo(im, "CHAIKOVSKI", "Compositor de la obra", tl-.25)
    return im
def c_petipa(tn, tl, a, b, o):
    im = fondo().copy(); im[:, 1080:1840] = retrato("petipa", 760, tl/3, .1); tc(im, "SAN PETERSBURGO", 74, 430, 211.3, tn, x=100, al="l"); tc(im, "1895", 260, 690, 209.8, tn, RO, x=92, al="l")
    if tn > V(210.4): rotulo(im, "MARIUS PETIPA", "Lo montó de nuevo junto a Lev Ivánov", tn-V(210.4))
    return im
def c_lane2(tn, tl, a, b, o):                               # la misma bailarina, de blanco y de negro
    im = np.full((H, W, 3), 8, np.uint8); p = tl/(b-a)
    for j, (k, q) in enumerate(((LB, 243.8), (LN, 247.3))):
        if tn >= V(q)-1e-3: e_ = ea((tn-V(q))/.35); x = llena(lane(*k), 954, H, p, cy=.2); y = int((1-e_)*H); X = (0, 966)[j]; im[y:, X:X+954] = x[:H-y]
    if tn > V(244.6): rotulo(im, "SARAH LANE", "En el rodaje", tn-V(244.6))
    
    if tn < V(247.3): tc(im, "LA MISMA", 112, 520, 246.1, tn, x=1010, al="l"); tc(im, "BAILARINA", 112, 650, 246.3, tn, RO, x=1010, al="l")
    return im
def c_misma(tn, tl, a, b, o):
    p = tl/(b-a); im = np.roll(llena(film("061"), W, H, p, cy=.3), 440, 1); im[:, :440] = im[:, 440:441]; g = 1-ea((tn-V(248.6))/.5) if tn > V(248.6) else 1; q = llena(film("008"), W, H, p, cy=.35, cx=0); m = int(960+960*g); 
    im[:, :m] = q[:, :m]; im[620:] = (im[620:]*np.linspace(1, .12, H-620)[:, None, None]).astype(np.uint8); im[:, max(0, m-4):m+4] = RO if g < 1 else im[:, max(0, m-4):m+4]
    frase(im, [("LA MISMA", 249.1, 0), ("PERSONA", 249.5, 1)], tn); return im
def grietas(im, q, cx=980, cy=430):
    r = np.random.default_rng(4); 
    for j in range(15):
        a = j*2*np.pi/15+r.uniform(-.15, .15); L = 1250*q*r.uniform(.6, 1); x, y = cx, cy
        for u in range(9):
            a += r.uniform(-.22, .22); x2, y2 = x+np.cos(a)*L/9, y+np.sin(a)*L/9; cv2.line(im, (int(x)+2, int(y)+2), (int(x2)+2, int(y2)+2), (20, 20, 24), 3, cv2.LINE_AA); cv2.line(im, (int(x), int(y)), (int(x2), int(y2)), (238, 240, 244), 2, cv2.LINE_AA)
            if u % 3 == 1: b_ = a+r.choice((-1, 1))*1.2; cv2.line(im, (int(x2), int(y2)), (int(x2+np.cos(b_)*90*q), int(y2+np.sin(b_)*90*q)), (225, 228, 234), 1, cv2.LINE_AA)
            x, y = x2, y2
def c_vidrio(tn, tl, a, b, o):
    im = llena(film("052"), W, H, tl/(b-a), cy=.6).copy(); tn > V(313.5) and grietas(im, ea((tn-V(313.5))/.25)); return im
def c_puerta(tn, tl, a, b, o):
    im = llena(film("e:puerta"), W, H, tl/(b-a)).copy()         # puerta real, a oscuras
    for j, q in enumerate((327.65, 327.95, 328.12)): tc(im, "TOC", (150, 190, 230)[j], (400, 660, 930)[j], q, tn, BL if j < 2 else RO, x=(330, 680, 420)[j])
    return im
@lru_cache(1)
def TIRA():                                                 # el propio video, para rebobinarlo
    ks = [i for i, q in enumerate(P[:-2]) if q[1] in ("s", "v") and not q[3]][::4]; return np.concatenate([np.pad(cv2.resize(cuadro(ST[i]+(ST[i+1]-ST[i])*.6), (1440, 810), interpolation=cv2.INTER_AREA), ((15, 15), (0, 0), (0, 0))) for i in ks])
def c_rebobina(tn, tl, a, b, o):
    T_ = TIRA(); u = tl/(b-a); u = u*u*(3-2*u); y = int((len(T_)-H)*(1-u)); im = np.full((H, W, 3), 6, np.uint8); im[:, 240:1680] = (T_[y:y+H]*.62).astype(np.uint8); im[::3] = (im[::3]*.75).astype(np.uint8)
    tc(im, "◀◀".replace("◀", "«"), 150, 190, 347.7, tn, RO, x=330); tc(im, "VOLVAMOS ATRÁS", 150, 600, 348.7, tn); return im
CART = {n[2:]: g for n, g in list(globals().items()) if n.startswith("c_")}
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "recortes.py")).read())
def chequeo():
    for i, p in enumerate(P):
        if p[1] == "v":
            need = ST[i+1]-p[0]; v = (p[2][2]-p[2][1])/need
            if v < .6: print("LENTO", i, p[2], round(need, 2), round(v, 2))
    ks = [p[2] for p in P if p[1] == "s"]; vs = sorted((p[2] for p in P if p[1] == "v")); [print("SE PISAN", a, b) for a, b in zip(vs, vs[1:]) if a[0] == b[0] and b[1] < a[1]+min(a[2]-a[1], 3)-.02]; print("planos", len(P), "video", sum(p[1] in ("v", "vs", "titulo") for p in P), "fotos", len(ks), "medio", round(DUR/len(P), 2), "dur", round(DUR, 2), "repetidas", len(ks)-len(set(ks)))
def sin_aire(v, h=480):
    """Apaga respiraciones y aire entre frases: solo pasa lo que supera -49 dB, con margen para no cortar consonantes."""
    e = np.sqrt((v[:len(v)//h*h].reshape(-1, h)**2).mean(1)); q = 20*np.log10(np.convolve(e, np.ones(3)/3, "same")+1e-9); on = q > -49; i = 0
    while i < len(on):                                       # chasquidos sueltos de menos de 50 ms
        j = i
        while j < len(on) and on[j] == on[i]: j += 1
        if on[i] and j-i < 5: on[i:j] = False
        i = j
    for r in (range(1, len(on)), range(len(on)-2, -1, -1)):  # finales suaves de palabra: siguen mientras no bajen de -56 dB
        d = 1 if r.step == 1 else -1
        for k in r: on[k] |= on[k-d] and q[k] > -56
    m = on.copy()
    for d in range(1, 9): m[d:] |= on[:-d]                   # 80 ms de cola
    for d in range(1, 6): m[:-d] |= on[d:]                   # 50 ms de entrada
    g = np.convolve(np.where(m, 1., .02), np.ones(4)/4, "same"); return v*np.interp(np.arange(len(v)), np.arange(len(g))*h+h/2, g)
def audio():
    import sonido as S; sr = S.SR; n = int(DUR*sr); voz = np.zeros(n); vz = sin_aire(S.leer(R+"/audio/voz.wav")); cs = [0]+[q for q, g in GAPS if q < FINV]+[FINV]
    for a, b in zip(cs[:-1], cs[1:]):
        if all(abs(a-c[0]) > .01 for c in CORTES): S.add(voz, V(a), vz[int(a*sr):int(b*sr)])
    e = np.sqrt(np.convolve(voz**2, np.ones(4800)/4800, "same")[::480]); voz *= S.db(-18)/np.sqrt((e[e > e.max()*.08]**2).mean())
    mus = np.zeros(n); tt = V(25.05)
    # (inicio, fin, pista, desde, dB bajo el nivel base). Fuera "Distant Thunder": trae truenos y viento que suenan a respiración y a radio vieja
    MUS = ((0, V(6.6), "nyx_01_unsolved_mystery", 145.4, 8), (V(6.6)+.5, tt+.3, "nyx_01_unsolved_mystery", 152.5, 8), (tt, V(61.7), "nyx_06_gritty_noir", 62, 2),
           (V(61.7), V(94.55), "nyx_05_missing_person", 20, 1.5), (V(95.2), V(110.3), "felted_07_gymnop_eacute_die_no_2__satie", 8, 1.5), (V(110.4), V(150.7), "nyx_08_evidence_review", 15, 1.5), (V(150.7), V(183.1), "nyx_03_police_interrogation", 50, 1.5),
           (V(183.1), V(198.5), "nyx_01_unsolved_mystery", 30, 1.5), (V(198.7), V(226.4), "felted_09_gnossienne_no_3__satie", 0, 1.5), (V(226.4), V(249.0), "nyx_10_cold_case_in_london", 30, 1.5), (V(250.1), V(290.2), "nyx_02_suspect_profiling", 100, 1.5), (V(291.95), V(326.55), "nyx_04_my_crime_story", 40, 2),
           (V(328.4), V(347.0), "felted_01_clair_de_lune__debussy", 60, 1.5), (V(347.5), V(397.3), "nyx_09_crime_scene_investigation", 60, 2),
           (V(397.4), V(414.0), "felted_05_1st_mov", 30, 1.5), (V(414.1), V(444.9), "felted_04_r_ecirc_verie__debussy", 10, 1.5), (V(445.0), V(481.8), "nyx_02_suspect_profiling", 30, 1.5), (V(482.0), V(524.3), "nyx_06_gritty_noir", 10, 2),
           (V(524.4), V(551.4), "felted_08_gymnop_eacute_die_no_1__satie", 10, 1.5), (V(551.5), V(597.5), "felted_06_gymnop_eacute_die_no_3__satie", 5, 1.5), (V(597.6), V(638.0), "nyx_04_my_crime_story", 90, 2), (V(638.1), V(671.0), "nyx_08_evidence_review", 70, 1.5),
           (V(671.1), V(728.4), "nyx_10_cold_case_in_london", 70, 1.5), (V(728.5), V(773.9), "nyx_05_missing_person", 60, 1.5), (V(774.0), TS+1.3, "felted_03_arabesque_no_1__debussy", 20, 1.5))
    MUS = [(a, MUS[i+1][0]-.12 if i+1 < len(MUS) and .12 < MUS[i+1][0]-b < 2.5 and i not in (0, 11) else b, k, ss, dB) for i, (a, b, k, ss, dB) in enumerate(MUS)]     # sin huecos mudos
    for a, b, k, ss, dB in MUS:
        x = S.leer(S.MU+k+".mp3", ss, b-a+.2)[:int((b-a)*sr)]; x = x*S.db(-20+dB)/np.sqrt((x**2).mean()); g = int(.05*sr); x[:g] *= np.linspace(0, 1, g); x[-g:] *= np.linspace(1, 0, g); S.add(mus, a, x)
    ve = np.repeat(e > e.max()*.05, 480)[:n].astype(float); ve = np.pad(ve, (0, n-len(ve))); q = int(.3*sr); ve = np.convolve(ve[::48], np.ones(q//48)/(q//48), "same").repeat(48)[:n]; ve = np.pad(ve, (0, n-len(ve)), "edge"); mus *= S.db(-22)*(1+.8*(1-ve))
    fx = np.zeros(n); ct, cl = S.claqueta(), S.clic()
    for t, k, d, o in P:
        for L_ in o.get("li", []): S.add(fx, V(L_[3]), ct)
        for w, q, _ in o.get("tx", []): q and S.add(fx, V(q), ct)
        if "cap" in o and not o.get("sigue"): S.add(fx, V(o["ct"]) if "ct" in o else t+.1, ct, .6)
        if k in ("oscar", "s", "titular"): S.add(fx, t, cl, 1.6)
        if k == "triptico": [S.add(fx, t+j*.13, cl, 1.8) for j in range(3)]; S.add(fx, V(5.95), S.grave(-20))
        if k == "vs": S.add(fx, t, S.pluma(.3, -29))
        if k == "logo": S.add(fx, t-.05, S.sfx_vhs(sr), 1.)
        if k == "txt": S.add(fx, t-.05, S.pluma(.3, -30))
        if k == "titulo": S.add(fx, V(26.6)-1.5, S.riser()); S.add(fx, V(26.6), S.grave(-18))
    for q in (1.38, 1.6, 4.1, 4.5, 26.0, 56.3, 59.4, 104.3, 105.0, 106.4, 130.3, 132.2, 132.9, 133.5, 142.3, 143.7, 146.7, 148.2, 148.6, 149.0, 149.8, 183.3, 189.2, 190.9, 191.8, 192.4, 193.0, 196.52, 196.8, 204.8, 205.5, 209.8, 211.3, 246.1, 247.3, 249.1, 249.5, 348.7)+TICS: S.add(fx, V(q), ct)
    for q in (327.65, 327.95, 328.12): S.add(fx, V(q), S.toc())
    S.add(fx, V(185.7), S.caja()); S.add(fx, V(347.6), S.rebob()); S.add(fx, V(481.95), S.rebob()); [S.add(fx, V(q)-1.3, S.riser(1.3), .8) for q in (598.9, 674.9)]; [S.add(fx, V(q), S.grave(-20)) for q in (495.0, 522.8, 550.3, 598.9, 674.9, 695.3, 756.5)]
    for q, g in ((.02, -19), (1.38, -16), (5.92, -15), (12.52, -16), (15.5, -16), (21.24, -15)): S.add(fx, V(q), S.grave(g))      # gancho: golpes graves
    S.add(fx, V(12.52)-1.3, S.riser(1.3), 1.5); S.add(fx, V(22.45)-.6, S.riser(2.1), 2.2); S.add(fx, V(22.45)+.85, S.grave(-16))
    for q in (55.2, 58.32): S.add(fx, V(q), S.pluma(.3, -29))
    mus = groove.tape_stop(mus, TS-.05); gr = groove.groove_marca(DUR-TS); gr *= S.db(-18-13)/np.sqrt((gr[:int(15*sr)]**2).mean()); fi_ = np.interp(np.arange(len(gr))/sr+TS, [V(FINV)-.2, V(FINV)+.8], [1, S.db(6)]); S.add(mus, TS, gr*fi_)      # cierre: cassette que se frena y groove de la marca
    S.add(fx, TS-.08, S.sfx_vhs(sr), 1.); [S.add(fx, marca.T[q], S.clic(), 2.) for q in ("clic_sub", "clic_like")]
    m = voz+mus+fx; m[-int(1.5*sr):] *= np.linspace(1, 0, int(1.5*sr)); act = ve > .8
    print("voz-música dB", round(20*np.log10(np.sqrt((voz[act]**2).mean()/(mus[act]**2).mean())), 1))
    w = lambda x, p, af: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", af, "-c:a", "pcm_s24le", p], input=x.tobytes())
    w(m, R+"/render/mix0.wav", "anull"); L = subprocess.run(["ffmpeg", "-hide_banner", "-i", R+"/render/mix0.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in L.splitlines() if " I:" in l][-1].split()[1]); w(m, R+"/render/mix.wav", f"volume={-15.2-I:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=70:level=false,aresample=48000")
if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "--hoja":
        j, m = int(a[1]), int(a[2]); q = [cv2.resize(cuadro(ST[i]+(ST[i+1]-ST[i])*.8), (480, 270), interpolation=cv2.INTER_AREA) for i in range(len(P)) if i*m//len(P) == j]
        while len(q) % 4: q.append(np.zeros((270, 480, 3), np.uint8))
        cv2.imwrite(a[3], np.vstack([np.hstack(q[i:i+4]) for i in range(0, len(q), 4)])[..., ::-1])
    if a[0] == "--ver":                                      # --ver salida.jpg seg seg ... (segundos de voz)
        q = [cv2.resize(cuadro(V(float(t))), (640, 360), interpolation=cv2.INTER_AREA) for t in a[2:]]; q += [q[0]*0]*(-len(q) % 3); cv2.imwrite(a[1], np.vstack([np.hstack(q[i:i+3]) for i in range(0, len(q), 3)])[..., ::-1])
    if a[0] == "--audio": audio()
    if a[0] == "--chequeo": chequeo()
    if a[0] == "--tramo":
        j, m = int(a[1]), int(a[2]); N = int(DUR*FPS); r = range(N*j//m, N*(j+1)//m)
        pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20" if (N*j//m)/FPS < TS-30 else "25", "-pix_fmt", "yuv420p", "-threads", "1", f"{R}/render/v{j:02d}.mp4"], stdin=subprocess.PIPE)
        for i in r: pr.stdin.write(cuadro(i/FPS).tobytes())
        pr.stdin.close(); pr.wait(); print("ok", j)
