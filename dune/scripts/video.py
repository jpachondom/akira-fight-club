"""Dune 1 y 2: video real y cada plano muestra lo que dice la voz. El primer minuto está aquí (P); el resto, en resto_1.py … resto_5.py.
Uso: video.py --hoja i n salida.jpg | --ver salida.jpg seg... | --tramo i n | --audio | --chequeo"""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import GAPS, CORTES, TROZOS, LV, V, R, DUR, TS
from logo import logo_frame
import marca, groove, fuentes
cv2.setNumThreads(1)
W, H, FPS = 1920, 1080, 30; BL, RO = (246, 235, 214), (240, 138, 44); FINV = LV
from fuentes import VD, VF, NC, SC, LL, SB, FO
f = lambda t, s, ss, lim, **o: (t, "v", (s, ss, lim), o)
c = lambda t, k, **o: (t, k, None, o)
s = lambda t, k, vf=None, **o: (t, "s", (k, vf), o)          # foto: nombre en FO, o "fuente@segundo" para una foto que sale en un documental
# (tiempo de voz, tipo, fuente, opciones). tx = [(palabra, segundo de voz, color)], cap = rótulo
P = [
 f(0, "b3", 6.05, 8.75), f(1.05, "a2", 95.05, 97.1, tx=[("VE EL", 1.3, 0), ("FUTURO", 1.62, 1)]),
 f(2.4, "a1", 138.85, 139.45), f(3.2, "a1", 11.95, 13.25, tx=[("GUERRA", 3.44, 0), ("SANTA", 3.72, 1)]), f(4.5, "b3", 40.25, 42.15, tx=[("EN SU", 5.3, 0), ("NOMBRE", 5.56, 1)]),
 c(6.2, "sala", dentro=("b3", 83.2, 86.1)), f(7.85, "pub", 1.0, 9.0),
 f(9.24, "b3", 43.43, 44.5), f(10.2, "b3", 129.1, 130.0), f(11.0, "a2", 100.45, 101.95, tx=[("¿EL", 11.3, 0), ("VILLANO?", 11.48, 1)]),
 c(12.16, "tres", a=("j2", 29.7, 31.6, "crop=494:844:800:0"), b=("ly", 76, 80, "crop=410:700:650:8"), c=("bt", 207.5, 216, "crop=632:1080:340:0"), n=("JODOROWSKY", "LYNCH", "VILLENEUVE")),
 f(14.1, "j1", 65.5, 70, cap="ALEJANDRO JODOROWSKY", sub="Director chileno"),
 f(16.0, "ly", 30.0, 35.0, vf=LL, cap="DAVID LYNCH", sub="Hablando de su Dune, 1985"), f(17.7, "ly", 408.9, 410.7),
 f(18.9, "bt", 180, 190, cap="DENIS VILLENEUVE", sub="En el rodaje de la primera"), f(20.3, "bt", 201.6, 205, vf=SC, tx=[("DESDE", 20.94, 0), ("NIÑO", 21.2, 1)]),
 f(21.95, "j2", 57.3, 58.15), f(23.1, "ly", 410.9, 413.1, tx=[("OTRO", 23.5, 0), ("FINAL", 23.7, 1)]),
 c(24.55, "vs", a=("ly", 215.8, 218.0, "crop=492:547:215:91"), b=("a1", 63.9, 66.0, "crop=724:804:790:138"), na="1984", nb="2021"),
 f(26.0, "a2", 63.5, 65.4), c(27.25, "tres", a=("j2", 60.4, 63.1, "crop=494:844:640:0"), b=("ly", 413.4, 417.2, "crop=320:547:560:91"), c=("b3", 89.3, 91.6, "crop=592:1010:664:35"), n=None),
 f(29.1, "ca", 53.95, 55.9, vf="scale=1920:1080", tx=[("¿HÉROE", 29.7, 0), ("O VILLANO?", 30.1, 1)]), f((30.85, .05), "a1", 116.4, 118.1),
 c(31.42, "logo"), c(33.5, "titulo"),
 f(34.98, "b3", 12.5, 15.1, tx=[("UNA", 36.1, 0), ("CONFESIÓN", 36.3, 1)]),
 c(37.15, "sala", texto=1), f(38.88, "b3", 37.4, 38.95, tx=[("NO LA", 39.5, 0), ("HE VISTO", 39.9, 1)]),
 f(40.62, "fu", 47.25, 48.45), f(42.0, "fu", 51.3, 53.4, tx=[("CERO", 42.3, 0), ("SPOILERS", 42.6, 1)]),
 f(44.7, "a2", 57.45, 59.05), f(46.05, "pub", 9.25, 13.0),
 c(48.35, "vs", a=("a1", 25.25, 26.35, "crop=724:804:800:138"), b=("b3", 47.95, 49.35, "crop=909:1010:420:35"), na="PARTE 1", nb="PARTE 2"),
 f(49.75, "a1", 50.05, 51.05), f(51.1, "j2", 52.75, 53.75, tx=[("LOCOS", 51.64, 1)]), f(52.2, "ly", 320, 330, vf=LL),
 f(53.35, "b3", 81.85, 83.05), f(54.55, "a2", 101.98, 102.9),
 f(55.62, "ar", 111.08, 111.85, tx=[("NO ME LA", 55.74, 0), ("CUENTES", 56.22, 1)]), f(56.42, "b3", 53.0, 56.3, tx=[("NO ME LA", 55.74, 0), ("CUENTES", 56.22, 1)], sigue=1),
]
for _q in range(1, 6):
    _p = f"{R}/scripts/resto_{_q}.py"; os.path.exists(_p) and exec(open(_p).read())
def _tras(t):
    for q, g in GAPS:
        if g > 0 and 0 < q-t < .3: return q+.005
    return t
P = [(0. if p[0] == 0 else V(p[0][0])+p[0][1] if isinstance(p[0], tuple) else V(_tras(p[0])),)+p[1:] for p in P]; ST = [p[0] for p in P]+[DUR]
def _tomas(q):                                              # tomas reales de cada fuente (de los .cortes.json)
    import json; p = f"{R}/assets/video/{NC[q]}.cortes.json"; return [tuple(x) for x in json.load(open(p))] if os.path.exists(p) and q not in ("sala", "pub") else []
def _ajusta(p, d):
    """Un plano nunca se pasa a la toma siguiente: usa la toma que alcanza, o reparte el tiempo en tomas completas de 0,75 s o más."""
    if p[1] != "v" or "rev" in p[3]: return [p]
    t0, _, (q, ss, lim), o = p; S_ = [(max(a, ss-.0)+.05 if a <= ss else a+.05, b-.05) for a, b in _tomas(q) if b > ss+.05 and a < lim-.05]
    if len(S_) == 1 and lim-ss < .8*d: lim = max(lim, min(S_[0][1], ss+.9*d)); T_ = [a for a, b in _tomas(q) if a < ss+.05 < b]; ss = max(T_[0]+.05, lim-.9*d) if T_ and lim-ss < .8*d else ss
    if len(S_) <= 1: return [(t0, "v", (q, ss, min(lim, S_[0][1]) if S_ else lim), o)]
    ov = [(min(b, lim)-max(a, ss), a, b) for a, b in S_]; m = [x for x in ov if x[2]-x[1] >= .8*d and x[0] > .3*(lim-ss)]
    if m: _, a, b = max(m); return [(t0, "v", (q, round(a, 2), round(b, 2)), o)]
    L = [(a, b) for a, b in S_ if b-a >= .62]; L = sorted(sorted(L, key=lambda x: x[0]-x[1])[:max(1, int(d/.8))]); 
    while len(L) > 1 and min(b-a for a, b in L)*d/sum(b-a for a, b in L) < .74: L.remove(min(L, key=lambda x: x[1]-x[0]))
    tot = sum(b-a for a, b in L); out = []; t = t0
    for j, (a, b) in enumerate(L):
        dj = d*(b-a)/tot; e = dict(o); j and e.update(sigue=1, c0=t0); out.append((t, "v", (q, round(a, 2), round(b, 2)), e)); t += dj
    return out
P = [y for i, p in enumerate(P) for y in _ajusta(p, ST[i+1]-ST[i])]; ST = [p[0] for p in P]+[DUR]
# entradas y salidas corridas a mano: el fundido a negro o el cambio de toma venía dentro del clip
RECORTE = {("a2", 107.75): (107.95, 108.62), ("cu", 6.95): (7.25, 8.57), ("ca", 104.2): (104.55, 106.6), ("fu", 118.7): (118.98, 120.7), ("ti", 5.7): (7.45, 10.0), ("ti", 13.0): (12.2, 14.5), ("lm", 90.2): (92.4, 94.0),
    ("ka", 221.7): (221.95, 224.0), ("ld", 54.0): (54.45, 57.0), ("lt", 95.85): (95.85, 97.1), ("lt", .6): (1.8, 4.5), ("lb", 170.5): (174.2, 177.0), ("mu", 87.0): (87.9, 90.5), ("ld", 20.5): (20.65, 21.9), ("b2", 19.15): (19.65, 21.25), ("b3", 141.1): (141.6, 143.7),
    ("b3", 73.05): (73.3, 74.49), ("b3", 74.59): (74.59, 75.75), ("ca", 19.65): (19.95, 21.74), ("de", 38.67): (38.95, 41.24), ("ve", 25.3): (25.55, 26.95), ("a1", 20.05): (20.22, 21.2), ("a2", 128.13): (128.4, 129.99), ("b3", 32.1): (32.1, 34.25), ("b3", 131.1): (131.35, 132.55),
    ("b2", 51.75): (52.0, 53.12), ("b1", 27.7): (28.1, 30.45), ("de", 6.47): (6.47, 7.35), ("ca", 70.9): (71.05, 73.1), ("ca", 82.9): (83.05, 85.4), ("in", 257.01): (257.3, 260.33), ("ca", 224.55): (224.85, 226.87), ("ca", 235.59): (235.85, 238.16), ("fu", 70.95): (71.15, 72.65),
    ("ct", 43.13): (43.4, 44.57), ("fu", 59.9): (61.1, 62.5), ("b2", 27.3): (27.7, 28.99), ("in", 127.4): (127.4, 129.75), ("b2", 22.84): (23.0, 23.87), ("b1", 40.5): (41.1, 43.35), ("b1", 22.9): (23.7, 26.3)}
P = [(t, k, (d[0],)+RECORTE.pop((d[0], round(d[1], 2)), d[1:]), o) if k == "v" else (t, k, d, o) for t, k, d, o in P]
if RECORTE: print("RECORTE SIN USAR", RECORTE)
FT = R+"/assets/fonts/"; ESP = .025                          # Dune: Archivo 800, ancho 125 y más aire entre letras
@lru_cache(None)
def arc(z, w=800, wd=125):
    q = ImageFont.truetype(FT+"Archivo.ttf", z); q.set_variation_by_axes([w if b"eight" in a["name"] else wd for a in q.get_variation_axes()]); return q
def lar(t, z, w=800, wd=125): return arc(z, w, wd).getlength(t)+ESP*z*(len(t)-1)
@lru_cache(200)
def capa(t, z, col, w=800, wd=125):
    q = arc(z, w, wd); n = int(lar(t, z, w, wd))+60; m = Image.new("L", (n, int(z*1.5)+20)); d = ImageDraw.Draw(m)
    for i, ch in enumerate(t): d.text((30+q.getlength(t[:i+1])-q.getlength(ch)+ESP*z*i, int(z*1.15)), ch, font=q, fill=255, anchor="ls")
    a = np.asarray(m, np.float32)[..., None]/255; so = cv2.GaussianBlur(a, (0, 0), 14)[..., None]*.6; return a, so, np.array(col, np.float32), int(z*1.15)
def poner(im, L, x, y, rev=1.):
    """x = borde izquierdo del texto, y = línea base; entra subiendo desde una máscara"""
    a, so, col, asc = L; h, w = a.shape[:2]; d = int((1-rev)*asc); x0, y0 = int(x)-30, int(y)-asc
    if d: a = np.roll(a, d, 0).copy(); a[:d] = 0; a[asc+int(asc*.22):] = 0; so = so*rev
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0+w, W), min(y0+h, H)
    if X1 <= X0 or Y1 <= Y0: return
    q = (slice(Y0-y0, Y1-y0), slice(X0-x0, X1-x0)); r = im[Y0:Y1, X0:X1].astype(np.float32)*(1-so[q]); im[Y0:Y1, X0:X1] = np.clip(r*(1-a[q])+col*a[q], 0, 255).astype(np.uint8)
ea = lambda p: 1-(1-min(max(p, 0), 1))**4
def frase(im, tx, tn, y=965, z=170):

    """palabras que entran una a una con la voz"""
    an_ = lambda z: sum(lar(t, z) for t, _, _ in tx)+z*.3*(len(tx)-1)
    while an_(z) > W-200: z -= 4
    x = (W-an_(z))/2
    for t, q, k in tx:
        if tn >= V(q): poner(im, capa(t, z, RO if k else BL), x, y, ea((tn-V(q))/.2+.12))
        x += lar(t, z)+z*.3
def rotulo(im, cap, sub, tl):
    if tl < .08: return
    p = ea((tl-.08)/.25); w = int((max(lar(cap, 50), lar(sub or "", 30, 500, 100))+60)*p); h = 122 if sub else 78; y = 1010-h
    im[y:y+h, 90:90+w] = (im[y:y+h, 90:90+w]*.12).astype(np.uint8); im[y:y+h, 90:98] = RO
    if tl > .2: poner(im, capa(cap, 50, BL), 122, y+58, ea((tl-.2)/.2)); sub and poner(im, capa(sub, 30, (214, 204, 186), 500, 100), 122, y+100, ea((tl-.26)/.2))
def _lee(src, ss, n, disp, w, h, vf):
    """n cuadros; si el plano real es más corto se ralentiza lo justo"""
    v = min(1., disp/(n/FPS)); r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", f"{disp+.1:.3f}", "-i", f"{R}/assets/video/{VD[src]}", "-an", "-vf", f"{vf},setpts=(PTS-STARTPTS)/{v:.4f},{'framerate' if v < .95 else 'fps'}=fps={FPS}", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, h, w, 3); return a if len(a) >= n else np.concatenate([a, np.repeat(a[-1:], n-len(a), 0)])
def niv(a, piso=.62):                                       # planos oscuros: levanta solo la luz, sin ensuciar el color
    m = np.percentile(a[::7, ::9, ::9].max(-1), 88)/255; g = 1. if m > .6 else max(piso, np.log(.62)/np.log(max(m, .05)))
    if g >= 1: return a
    L = (np.linspace(0, 1, 256)**g*255).astype(np.uint8); out = np.empty_like(a)
    for k, q in enumerate(a):
        y = cv2.cvtColor(q, cv2.COLOR_RGB2YCrCb); y[..., 0] = cv2.LUT(y[..., 0], L); out[k] = cv2.cvtColor(y, cv2.COLOR_YCrCb2RGB)
    return out
@lru_cache(2)
def clip(i):
    t0, _, (src, ss, lim), o = P[i]; n = int(round((ST[i+1]-t0)*FPS))+2; vf = o.get("vf", VF[src]); a = niv(_lee(src, ss, n, lim-ss, 1920, 842 if ":842" in vf else 1080, vf)); return a[::-1] if "rev" in o else a
@lru_cache(3)
def foto(i):
    """imagen de 2016x1134 (5 % más grande que la pantalla) lista para el zoom lento"""
    k, vf = P[i][2]; w_, h_ = 2016, 1134
    if "@" in k:
        q, t = k.split("@"); r_ = subprocess.run(["ffmpeg", "-v", "error", "-ss", t, "-i", f"{R}/assets/video/{VD[q]}", "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True).stdout
        a = cv2.imdecode(np.frombuffer(r_, np.uint8), 1)[..., ::-1]
        if vf: x, y, w, h = vf; a = a[y:y+h, x:x+w]
    else:
        a = cv2.imread(R+"/"+FO[k])[..., ::-1]; H_, W_ = a.shape[:2]
        if vf: x, y, w, h = vf; a = a[int(y*H_):int((y+h)*H_), int(x*W_):int((x+w)*W_)]
    h, w = a.shape[:2]; it = cv2.INTER_AREA if w > w_ else cv2.INTER_LANCZOS4
    if w/h > 1.5 and w/h < 2.2: k_ = max(w_/w, h_/h); b = cv2.resize(a, (int(np.ceil(w*k_)), int(np.ceil(h*k_))), interpolation=it); y0, x0 = (b.shape[0]-h_)//2, (b.shape[1]-w_)//2; b = b[y0:y0+h_, x0:x0+w_]
    else:                                                   # retratos y páginas: enteros, sobre su propio fondo desenfocado
        k_ = max(w_/w, h_/h); b = cv2.resize(a, (int(np.ceil(w*k_)), int(np.ceil(h*k_)))); b = cv2.GaussianBlur(b[(b.shape[0]-h_)//2:][:h_, (b.shape[1]-w_)//2:][:, :w_], (0, 0), 40)*.38
        k_ = min(1050/h, 1860/w); c_ = cv2.resize(a, (int(w*k_), int(h*k_)), interpolation=cv2.INTER_AREA if k_ < 1 else cv2.INTER_LANCZOS4); y0, x0 = (h_-c_.shape[0])//2, (w_-c_.shape[1])//2; b = b.astype(np.uint8); b[y0:y0+c_.shape[0], x0:x0+c_.shape[1]] = c_
    b = b.astype(np.uint8); g = cv2.GaussianBlur(b, (0, 0), 2); b = cv2.addWeighted(b, 1.35, g, -.35, 0) if w < 1400 else b
    return niv(b[None].copy())[0]
def zoom(i, tl, d, o):                                      # 3 % de zoom muy lento, alternando si acerca o aleja
    p = min(max(tl/d, 0), 1); p = 1-p if i % 2 else p; z = .9535*(1+.03*p); M_ = np.float32([[z, 0, W/2-1008*z], [0, z, H/2-567*z]]); return cv2.warpAffine(foto(i), M_, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
GLOS = (("ARRAKIS", "el planeta desierto. También le dicen Dune."), ("ESPECIA", "la droga que permite viajar entre las estrellas."), ("FREMEN", "la gente que vive en ese desierto."), ("MUAD'DIB", "el nombre que toma Paul."), ("GOM JABBAR", "una aguja con veneno. No pregunte más."))
@lru_cache(1)
def hoja_glosario():                                        # recreación en papel, en castellano
    g = np.random.default_rng(3); a = np.full((1400, 1100, 3), (236, 226, 202), np.float32)+cv2.GaussianBlur(g.normal(0, 1, (1400, 1100)).astype(np.float32), (0, 0), 2)[..., None]*14; im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    d.text((550, 130), "DUNE", font=arc(120), fill=(40, 30, 22), anchor="mm"); d.text((550, 235), "PALABRAS QUE VAS A NECESITAR", font=arc(38, 600, 110), fill=(150, 78, 20), anchor="mm"); d.line((110, 290, 990, 290), fill=(40, 30, 22), width=4)
    for j, (p_, q_) in enumerate(GLOS):
        y = 350+j*195; d.text((110, y), p_, font=arc(54), fill=(40, 30, 22)); l_ = [""]
        for w_ in q_.split():
            if arc(40, 450, 100).getlength(l_[-1]+w_) > 860: l_.append("")
            l_[-1] += w_+" "
        for n_, x_ in enumerate(l_): d.text((110, y+72+n_*48), x_, font=arc(40, 450, 100), fill=(70, 56, 44))
    return np.asarray(im)
@lru_cache(8)
def lado(i, k, w, h):
    src, ss, lim, cr = P[i][3][k]; n = int(round((ST[i+1]-ST[i])*FPS))+2; return niv(_lee(src, ss, n, lim-ss, w, h, f"{cr},scale={w}:{h}:flags=lanczos,unsharp=5:5:.4"))
@lru_cache(2)
def fondo():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.clip(1-np.hypot((x-W/2)/W, (y-H/2)/H)*1.1, 0, 1)[..., None]; return (np.array((62, 42, 26), np.float32)*(.38+.62*d)).astype(np.uint8)
@lru_cache(2)
def SALA(i):                                                # sala real (Mixkit), pantalla en blanco: ahí se proyecta la película
    n = int(round((ST[i+1]-ST[i])*FPS))+2; return _lee("sala", 1 if "dentro" in P[i][3] else 7, n, 7, 1920, 1080, VF["sala"])
@lru_cache(2)
def DENTRO(i):
    s, ss, lim = P[i][3]["dentro"]; n = int(round((ST[i+1]-ST[i])*FPS))+2; return niv(_lee(s, ss, n, lim-ss, 1300, 732, "crop=1796:1010:62:35,scale=1300:732:flags=lanczos"))
def en_sala(i, n, tn, o):
    a = SALA(i); a = a[min(n, len(a)-1)].astype(np.float32); pr = np.zeros((H, W, 3), np.float32); pr[:] = (16, 11, 8)
    if "dentro" in o: d = DENTRO(i); pr[70:802, 298:1598] = d[min(n, len(d)-1)]
    else:
        q = np.zeros((H, W, 3), np.uint8); q[:] = (30, 19, 11)
        for t, z, y, t0, col in (("DUNE", 250, 455, o.get("t1", 37.2), BL), ("PARTE TRES", 92, 610, o.get("t2", 37.45), RO)):
            if tn >= V(t0): poner(q, capa(t, z, col), 948-lar(t, z)/2, y, ea((tn-V(t0))/.25+.1))
        pr = q.astype(np.float32)
    m = np.zeros((H, W, 1), np.float32); m[60:810, 290:1606] = np.clip((a[60:810, 290:1606].min(-1, keepdims=True)-120)/110, 0, 1)
    return np.clip(a*(1-m)*1.15+pr*m, 0, 255).astype(np.uint8)
def rebobina(tl, d):
    """Rebobinado de VHS: seis momentos ya vistos corren hacia atrás a 3x, con franjas de ruido, líneas corridas, color desfasado y contador en reversa."""
    m = max(1, round(d/.6)); j = min(m-1, int(tl/d*m)); u = tl-j*d/m; ks = [max(k for k in range(len(P)) if ST[k] <= V(q)+1e-6) for q in (466.6, 459.8, 438.3, 424.5, 413.0, 408.0-49)][:m]
    a = clip(ks[min(j, len(ks)-1)]); n = max(0, len(a)-1-int(u*FPS*2)); im = np.zeros((H, W, 3), np.uint8); a = a[n]; im[(H-a.shape[0])//2:(H+a.shape[0])//2] = a
    f = int(tl*FPS); g = np.random.default_rng(1000+f); x = im.astype(np.float32); y = np.arange(H); gris = x.mean(2, keepdims=True); x = (gris+(x-gris)*.6)*np.float32([.92, 1., 1.1])+8
    if u < .14 and j: x = np.roll(x, int((1-u/.14)*H*.35), 0)                       # la imagen rueda al saltar de un momento a otro
    des = 5*np.sin(y/47+tl*23)+3*np.sin(y/11+tl*41); fr = [((-tl*.75+q) % 1)*(H+260)-130 for q in (0., .47)]; peso = np.zeros(H)
    for c_, an in zip(fr, (70, 42)): peso = np.maximum(peso, np.clip(1-np.abs(y-c_)/an, 0, 1))
    des = (des+peso*(70+60*np.sin(y/5+f))).astype(int); ix = (np.arange(W)[None]-des[:, None]) % W; r = y[:, None]
    x = np.stack([x[r, (ix-7) % W, 0], x[r, ix, 1], x[r, (ix+7) % W, 2]], 2)
    ru = np.repeat(g.random((H//3, W//24)) > .62, 3, 0).repeat(24, 1); ru = np.pad(ru, ((0, H-ru.shape[0]), (0, W-ru.shape[1])), "edge"); w_ = (ru*peso[:, None]**.6*.85)[..., None]; x = x*(1-w_)+235*w_
    x[::3] *= .88; im = np.clip(x, 0, 255).astype(np.uint8); L = Image.fromarray(im); dr = ImageDraw.Draw(L); seg = int(max(0, 516-tl*130)); F_ = marca.mono(54)
    if int(tl*5) % 5: dr.text((92, 78), "\u25c0\u25c0 REW", font=F_, fill=(250, 250, 250), stroke_width=3, stroke_fill=(0, 0, 0))
    dr.text((W-92, 78), f"SP 0:{seg//60:02d}:{seg%60:02d}", font=F_, fill=(250, 250, 250), anchor="ra", stroke_width=3, stroke_fill=(0, 0, 0)); return np.array(L)
def cuadro(tn):
    i = max(k for k in range(len(P)) if ST[k] <= tn+1e-6); t0, k, d, o = P[i]; tl = tn-t0; n = int(round(tl*FPS)); im = np.zeros((H, W, 3), np.uint8)
    if k == "v":
        a = clip(i); a = a[min(n, len(a)-1)]; im[(H-a.shape[0])//2:(H+a.shape[0])//2] = a
    elif k == "sala": im = en_sala(i, n, tn, o)
    elif k == "vs":
        for j, q in enumerate("ab"): a = lado(i, q, 954, 1060); im[10:1070, (0, 966)[j]:(954, 1920)[j]] = a[min(n, len(a)-1)]
        for j, q in enumerate(("na", "nb")):
            if tl > .12: poner(im, capa(o[q], 74, (BL, RO)[j]), (60, 1026)[j], 130, ea((tl-.12)/.25))
    elif k == "tres":
        T_ = [V(q) for q in o.get("ts") or ((12.16, 12.55, 12.95) if o["n"] else (27.25, 27.8, 28.2))]
        for j, q in enumerate("abc"):
            e = 1. if j == 0 else ea((tn-T_[j])/.3)
            if e <= 0: continue
            a = lado(i, q, 632, 1080); a = a[min(n, len(a)-1)].copy(); X = j*644
            if o["n"]: a[760:] = (a[760:]*np.linspace(1, .12, 320)[:, None, None]).astype(np.uint8)
            y = int((1-e)*H); im[y:, X:X+632] = a[:H-y]
            if o["n"] and tn > T_[j]+.1: z = 62; poner(im, capa(o["n"][j], z, BL), X+316-lar(o["n"][j], z)/2, 1000, ea((tn-T_[j]-.1)/.25))
    elif k == "s": im = zoom(i, tl, ST[i+1]-t0, o)
    elif k == "hoja":
        a = hoja_glosario(); z = 1.22+.05*min(tl/(ST[i+1]-t0), 1); y0 = 40; M_ = np.float32([[z, .035, W/2-550*z-25], [-.035, z, y0+(1-ea(tl/.45))*900]]); b = SALA_B(); im = cv2.warpAffine(a, M_, (W, H), dst=b.copy(), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_TRANSPARENT)
    elif k == "rebob": im = rebobina(tl, ST[i+1]-t0)
    elif k == "logo": im = (np.clip(logo_frame(tl, ST[i+1]-t0), 0, 1)*255).astype(np.uint8)
    elif k == "titulo":
        a = TITV(i); a = a[min(n, len(a)-1)]; im[119:961] = (a*(1-.42*min(1, tl/.5))).astype(np.uint8)
        for t, z, y, q0, col in (("DUNE", 430, 640, 34.32, RO), ("PARTES 1 Y 2", 110, 815, 34.6, BL)):
            if tn >= V(q0): poner(im, capa(t, z, col), (W-lar(t, z))/2, y, ea((tn-V(q0))/.25+.1))
    if k in marca.BRAND: return cierre(k, tn, t0, ST[i+1], tl)
    if "cap" in o: rotulo(im, o["cap"], o.get("sub"), tn-V(o["ct"]) if "ct" in o else tn-o.get("c0", t0))
    if "tx" in o: frase(im, o["tx"], tn, y=o.get("ty", 965), z=o.get("z", 170))
    return im
marca.TS = TS; marca.T.update(a_ti=V(747.3), p2=V(750.2), tipea=V(752.3), leo=V(756.7), mientras=V(761.2), c1=V(762.1), c2=V(763.1), c3=V(764.0), clic_sub=V(765.0), clic_like=V(766.9), sube=V(769.2), distinta=V(769.6),
    peli="DUNE", pregunta="¿Paul es héroe o villano?", pregunta2="¿Qué versión te habría gustado ver?", comentario="La de Jodorowsky. Imagínate a Dalí...")
CLIC1 = dict(clic_sub=V(126.2), clic_like=V(126.85))
def cierre(k, tn, t0, t1, tl):                              # el mismo cierre de El cisne negro (marca.py)
    T_ = dict(marca.T)
    if tn < TS: marca.T.update(CLIC1)                        # el like y suscribir del principio tiene sus propios clics
    rgb, its = marca.marca_frame(k, tn, t0, t1, tl, int(tn*FPS)); marca.T.update(T_); L = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(L)
    for s_, f_, c_, x, y, al, an in its:
        if al > 0: d.text((x+3, y+4), s_, font=f_, fill=(0, 0, 0, int(170*al)), anchor=an); d.text((x, y), s_, font=f_, fill=c_+(int(255*al),), anchor=an)
    a = marca.vhs(marca.sobre(rgb, np.asarray(L, np.float32)/255), tl); a = a+np.repeat(np.repeat(marca.grains[int(tn*FPS) % 4], 2, 0), 2, 1)[..., None]*.026
    return (np.clip(a*min(1, max(0, DUR-.8-tn)/1.5), 0, 1)*255).astype(np.uint8)
@lru_cache(1)
def SALA_B(): a = _lee("pub", 9.4, 1, .1, 1920, 1080, VF["pub"])[0]; return (cv2.GaussianBlur(a, (0, 0), 22)*.45).astype(np.uint8)
@lru_cache(1)
def TITV(i): return _lee("a2", 6.9, int(round((ST[i+1]-ST[i])*FPS))+2, 2.75, 1920, 842, SC)
def chequeo():
    vs = []
    for i, p in enumerate(P):
        d = ST[i+1]-p[0]; L = [p[2]] if p[1] == "v" else [] if p[1] in ("s", "hoja", "rebob") else [p[3][q][:3] for q in ("a", "b", "c", "dentro") if q in p[3]]; vs += L
        if d < .6: print("CORTO", i, round(d, 2))
        for q in L:
            if (q[2]-q[1])/d < .75: print("LENTO", i, q, round(d, 2), round((q[2]-q[1])/d, 2))
    vs = sorted(q[:3] for q in vs); [print("SE PISAN", a, b) for a, b in zip(vs, vs[1:]) if a[0] == b[0] and b[1] < min(a[2], a[1]+3)-.02]
    import json, statistics as st; D = [b-a for a, b in zip(ST, ST[1:])]; print("planos", len(P), "mediana", round(st.median(D), 2), "dur", round(DUR, 2), "gancho", round(st.mean([d for d, t in zip(D, ST) if t < 30]), 2))
    for q in vs:
        p = f"{R}/assets/video/{NC[q[0]]}.cortes.json"
        if q[0] in ("sala", "pub"): continue
        if not os.path.exists(p): print("SIN CORTES", q[0]); continue
        for a, b in json.load(open(p)):
            if q[1]+.04 < a < q[2]-.04: print("CRUZA CORTE", q, a)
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
CENSURA = [("muere", 419.73, 419.91), ("muerte", 428.75, 428.88), ("matado", 430.20, 430.315), ("mata", 431.65, 431.74), ("mata", 458.31, 458.40), ("mata", 459.32, 459.42), ("matarlo", 554.91, 555.03),
           ("mató", 561.02, 561.115), ("matan", 660.80, 660.905), ("muere", 666.98, 667.10), ("morir", 692.10, 692.215), ("mataron", 720.62, 720.72)]
def audio():
    import sonido as S; sr = S.SR; n = int(DUR*sr); voz = np.zeros(n); vz = sin_aire(S.leer(R+"/audio/voz.wav")); cs = [0]+[q for q, g in GAPS if q < FINV]+[FINV]
    for a, b in zip(cs[:-1], cs[1:]): S.add(voz, V(a), vz[int(a*sr):int(b*sr)])
    for q, a, b in TROZOS:                                       # se repone lo que un corte se había comido, con la misma ecualización de voz.py
        y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b-a), "-i", R+"/audio/crudo.wav", "-ac", "1", "-ar", str(sr), "-af", "highpass=f=70,equalizer=f=230:t=q:w=0.9:g=-2.5,equalizer=f=3200:t=q:w=0.8:g=3.5,treble=f=8500:g=2.5", "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(np.float64); g = int(.012*sr)
        i0 = int(V(q)*sr); voz[i0:i0+g] *= np.linspace(1, 0, g); voz[i0+g:i0+len(y)] = 0; y[:g] *= np.linspace(0, 1, g); y[-g:] *= np.linspace(1, 0, g); S.add(voz, V(q), y)
    e = np.sqrt(np.convolve(voz**2, np.ones(4800)/4800, "same")[::480]); voz *= S.db(-18)/np.sqrt((e[e > e.max()*.08]**2).mean())
    pit = np.zeros(n)
    for q, a, b in CENSURA:                                      # censura suave: un pitido corto y bajo tapa el centro de la palabra
        i0, i1 = int(V(a)*sr), int(V(b)*sr); g = int(.008*sr); z = np.ones(i1-i0); z[:g] = np.linspace(1, 0, g); z[-g:] = np.linspace(0, 1, g); z[g:-g] = 0; voz[i0:i1] *= z
        S.add(pit, a and V(a), np.sin(2*np.pi*900*np.arange(i1-i0)/sr)*(1-z)*S.db(-25))
    ct, cl = S.claqueta(), S.clic(); mus = np.zeros(n); tl_ = V(31.42); tt = V(33.5); cf = V(34.98)
    # la intro queda como estaba; el resto usa la misma música (Gullinburste 3 y 5) y dos pistas casi gemelas del mismo autor. Ningún tramo se repite
    # (inicio, pista, desde): cada sección dura hasta la siguiente
    INTRO = ((0, V(11.95)+.1, "gullin_3", 60, 7), (V(12.16), tl_-.1, "gullin_5", 40, 7), (tt, cf-.1, "gullin_5", 14, 5))
    SEC = [(34.98, "gullin_3", 79), (57.5, "gullin_3", 104.5), (120.4, "gullin_5", 62), (152.65, "idavoll_10", 28), (195.05, "gullin_5", 243), (235.45, "gullin_3", 1), (256.3, "ljosalf_1", 92), (301.65, "gullin_3", 172), (336.8, "gullin_5", 288),
           (355.95, "idavoll_10", 76), (401.5, "ljosalf_1", 142), (434.35, "gullin_5", 188), (472.75, "gullin_5", 20), (488.45, "gullin_3", 210), (532.6, "ljosalf_1", 180), (562.75, "gullin_3", 258), (612.1, "idavoll_10", 126), (653.95, "gullin_5", 310),
           (692.95, "ljosalf_1", 216), (715.95, "gullin_3", 24)]
    SECO = (336.8, 488.45, 653.95, 715.95)                       # remates: la música para en seco antes de estas frases
    for a, b, k, ss, dB in INTRO:
        x = S.leer(S.MU+k+".mp3", ss, b-a+.2)[:int((b-a)*sr)]; x = x*S.db(-20+dB)/np.sqrt((x**2).mean()); g = int(.05*sr); x[:g] *= np.linspace(0, 1, g); x[-g:] *= np.linspace(1, 0, g); S.add(mus, a, x)
    for i, (q, k, ss) in enumerate(SEC):
        q1 = SEC[i+1][0] if i+1 < len(SEC) else None; a = cf if i == 0 else V(q); seco = q1 in SECO; b = TS+1.3 if q1 is None else V(q1)-.42 if seco else V(q1)+1.; g0 = .05 if q in SECO or i == 0 else 1.; ss = max(0, ss-(0 if g0 < 1 else 0))
        x = S.leer(S.MU+k+".mp3", ss, b-a+.1)[:int((b-a)*sr)]; assert len(x) >= (b-a-.05)*sr, (q, k, "se acaba la pista", len(x)/sr, b-a)
        w = 4*sr; h = 480; e_ = np.sqrt(np.convolve(np.pad(x[:len(x)//h*h].reshape(-1, h).__pow__(2).mean(1), w//h//2, "reflect"), np.ones(w//h)/(w//h), "same")[w//h//2:-(w//h//2)]); gl = np.interp(np.arange(len(x)), np.arange(len(e_))*h, (e_/np.median(e_))**-.7); x = x*np.clip(gl, .4, 2.5)
        x = x*S.db(-19)/np.sqrt((x**2).mean()); n0, n1 = int(g0*sr), int((.05 if seco or q1 is None else 1.)*sr); x[:n0] *= np.sin(np.linspace(0, np.pi/2, n0)); x[-n1:] *= np.cos(np.linspace(0, np.pi/2, n1)); S.add(mus, a, x)
    ve = np.repeat(e > e.max()*.05, 480)[:n].astype(float); ve = np.pad(ve, (0, n-len(ve))); q = int(.3*sr); ve = np.convolve(ve[::48], np.ones(q//48)/(q//48), "same").repeat(48)[:n]; ve = np.pad(ve, (0, n-len(ve)), "edge"); mus *= S.db(-22)*(1+.8*(1-ve))
    fx = np.zeros(n)
    for t, k, d, o in P:
        for w, q, _ in ([] if "sigue" in o else o.get("tx", [])): S.add(fx, V(q), ct)
        if "cap" in o and "sigue" not in o: S.add(fx, t+.1, ct, .6)
        if k == "s": S.add(fx, t, cl, 1.6)
        if k == "hoja": S.add(fx, t, S.pluma(.42, -27))
        if k == "vs": S.add(fx, t, S.pluma(.3, -29))
        if k == "tres": [S.add(fx, V(q), S.pluma(.3, -29)) for q in o.get("ts") or ((12.16, 12.55, 12.95) if o["n"] else (27.25, 27.8, 28.2))]
        if k == "logo": S.add(fx, t-.05, S.sfx_vhs(sr), 1.)
        if k == "titulo": S.add(fx, V(34.32)-1.3, S.riser(1.3)); S.add(fx, V(34.32), S.grave(-16)); S.add(fx, V(34.6), ct)
    for q in (37.2, 37.45): S.add(fx, V(q), ct)
    for q, g in ((.02, -17), (3.72, -16), (11.48, -14), (12.16, -17), (24.55, -18), (30.1, -16)): S.add(fx, V(q), S.grave(g))
    S.add(fx, tl_-1.5, S.riser(1.5), 1.8)
    [S.add(fx, V(q)-1.3, S.riser(1.3), .8) for q in (57.5, 152.65, 256.3, 355.95, 612.1, 653.95)]; [S.add(fx, V(q), S.grave(-20)) for q in (57.5, 120.35, 152.65, 256.3, 336.8, 355.95, 401.5, 434.35, 508.25, 532.6, 543.9, 562.75, 585.0, 612.1, 653.95, 692.95, 711.0, 734.1)]
    rb = S.rebobinado(V(491.15)-V(488.45)+.6, (voz+mus)[int(V(470)*sr):int(V(487.5)*sr)]); S.add(fx, V(488.45)-.6, rb); [S.add(fx, V(q), ct) for q in (734.9, 735.9)]
    mus = groove.tape_stop(mus, TS-.05); gr = groove.groove_marca(DUR-TS); gr *= S.db(-18-13)/np.sqrt((gr[:int(15*sr)]**2).mean()); fi_ = np.interp(np.arange(len(gr))/sr+TS, [V(FINV)-.2, V(FINV)+.8], [1, S.db(6)]); S.add(mus, TS, gr*fi_)      # cierre: cassette que se frena y groove de la marca
    S.add(fx, TS-.08, S.sfx_vhs(sr), 1.); [S.add(fx, marca.T[q], S.clic(), 2.) for q in ("clic_sub", "clic_like")]
    S.add(fx, CLIC1['clic_sub'], S.clic(), 2.); S.add(fx, CLIC1['clic_like'], S.clic(), 2.); fx += pit
    m = voz+mus+fx; m[-int(1.5*sr):] *= np.linspace(1, 0, int(1.5*sr)); act = ve > .8
    for a, b, t in ((0, tl_, "gancho"), (cf, TS, "resto"), (TS, V(FINV), "cierre")): z = act.copy(); z[:int(a*sr)] = False; z[int(b*sr):] = False; print(t, "voz-música dB", round(20*np.log10(np.sqrt((voz[z]**2).mean()/(mus[z]**2).mean())), 1))
    w = lambda x, p, af: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", af, "-c:a", "pcm_s24le", p], input=x.tobytes())
    os.makedirs(R+"/render", exist_ok=True); w(m, R+"/render/mix0.wav", "anull"); L = subprocess.run(["ffmpeg", "-hide_banner", "-i", R+"/render/mix0.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in L.splitlines() if " I:" in l][-1].split()[1]); w(m, R+"/render/mix.wav", f"volume={-14.0-I:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=70:level=false,aresample=48000")
if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "--hoja":
        j, m = int(a[1]), int(a[2]); q = [cv2.resize(cuadro(ST[i]+(ST[i+1]-ST[i])*.8), (336, 189), interpolation=cv2.INTER_AREA) for i in range(len(P)) if i*m//len(P) == j]
        while len(q) % 7: q.append(np.zeros((189, 336, 3), np.uint8))
        [cv2.putText(q_, f"{i} {P[i][0]:.0f} {P[i][2][0] if P[i][2] else P[i][1]}", (6, 24), 0, .75, (255, 255, 0), 2) for q_, i in zip(q, [i for i in range(len(P)) if i*m//len(P) == j])]
        cv2.imwrite(a[3], np.vstack([np.hstack(q[i:i+7]) for i in range(0, len(q), 7)])[..., ::-1])
    if a[0] == "--ver":                                      # --ver salida.jpg seg seg ... (segundos de voz)
        q = [cv2.resize(cuadro(V(float(t))), (640, 360), interpolation=cv2.INTER_AREA) for t in a[2:]]; q += [q[0]*0]*(-len(q) % 3); cv2.imwrite(a[1], np.vstack([np.hstack(q[i:i+3]) for i in range(0, len(q), 3)])[..., ::-1])
    if a[0] == "--audio": audio()
    if a[0] == "--chequeo": chequeo()
    if a[0] == "--rango":                                    # --rango salida.mp4 cuadro_ini cuadro_fin
        pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-threads", "1", a[1]], stdin=subprocess.PIPE)
        for i in range(int(a[2]), int(a[3])): pr.stdin.write(cuadro(i/FPS).tobytes())
        pr.stdin.close(); pr.wait(); print("ok", a[2])
    if a[0] == "--tramo":
        j, m = int(a[1]), int(a[2]); N = int(DUR*FPS); r = range(N*j//m, N*(j+1)//m)
        pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20" if (N*j//m)/FPS < TS-30 else "25", "-pix_fmt", "yuv420p", "-threads", "1", f"{R}/render/v{j:02d}.mp4"], stdin=subprocess.PIPE)
        for i in r: pr.stdin.write(cuadro(i/FPS).tobytes())
        pr.stdin.close(); pr.wait(); print("ok", j)
