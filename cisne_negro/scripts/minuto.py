"""Preview del primer minuto: video real y cada plano muestra lo que dice la voz. Uso: minuto.py [--hoja | --tramo i n | --audio]"""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import GAPS, V, R
from logo import logo_frame
cv2.setNumThreads(1)
W, H, FPS = 1920, 1080, 30; BL, RO = (255, 255, 255), (226, 24, 40); FINV = 61.45; DUR = V(FINV)+.35
VD = {"tr": "trailer.mp4", "ro": "r2120.mp4", "be": "r2715.mp4", "os": "fashion.mp4", "sl": "sarah.mov"}
f = lambda t, s, ss, lim, **o: (t, "v", (s, ss, lim), o)
s = lambda t, k, **o: (t, "s", k, o)
c = lambda t, k, **o: (t, k, None, o)
# (tiempo de voz, tipo, fuente, opciones). tx = [(palabra, segundo de voz, color)], cap = rótulo
P = [
 f(0, "os", 38.25, 39.55, cap="NATALIE PORTMAN", sub="Premios Oscar, 2011"), c(1.0, "oscar"), f(1.98, "tr", 127.97, 128.37), s(2.28, "061", cy=.25),
 f(2.75, "sl", 332.6, 342, cap="SARAH LANE", sub="Su doble de baile"), c(3.62, "titular"), f(4.68, "sl", 518.36, 520.1, tx=[("CUERPO", 5.05, 0), ("ENTERO", 5.3, 0)]), c(5.92, "triptico"),
 # "la película trata justo de ese miedo..."
 f(7.04, "tr", 96.17, 97.03), f(7.86, "tr", 97.07, 97.5), f(8.28, "tr", 122.36, 122.67), f(8.62, "tr", 98.33, 99.17), f(9.45, "tr", 111.83, 112.45),
 f(10.15, "tr", 106.23, 107.65), f(11.25, "ro", 151.7, 152.98, tx=[("SU", 11.7, 0), ("LUGAR", 11.9, 1)]),
 c(12.52, "vs", a=("ro", 118.36, 119.95), b=("sl", 259.2, 262.6), tx=[("¿QUIÉN", 12.52, 0), ("BAILÓ?", 12.75, 0)]),
 c(13.78, "vs", a=("ro", 65.4, 71), b=("sl", 233, 243), na="NATALIE", nb="SARAH", tx=[("TÚ", 15.3, 0), ("DECIDES", 15.5, 1)]),
 f(16.2, "tr", 77.4, 78.6), f(17.35, "tr", 79.95, 80.93), f(18.3, "tr", 141.6, 143.0), f(19.45, "tr", 139.75, 141.1), f(20.55, "tr", 107.7, 108.62, tx=[("TE", 21.0, 0), ("ENGAÑA", 21.2, 1)]), f(21.62, "tr", 38.0, 41.1),
 c(22.72, "logo"), c(25.05, "titulo"),
 # qué es
 f(27.2, "ro", 121.85, 123.83), f(28.42, "tr", 51.75, 52.93, cap="NINA SAYERS", sub="Natalie Portman"), f(29.42, "tr", 49.6, 50.63), f(30.4, "tr", 74.86, 75.67), f(31.0, "tr", 67.55, 69.33, cap="NUEVA YORK"),
 f(32.1, "tr", 53.75, 55.0), f(33.3, "tr", 52.96, 53.7, cap="ERICA, SU MAMÁ"), f(34.0, "tr", 80.97, 82.3, cap="ERICA, SU MAMÁ"), s(34.78, "092"), c(35.62, "peluches"),
 f(37.1, "tr", 97.53, 98.3), f(37.86, "tr", 99.2, 100.3), f(38.85, "tr", 55.03, 56.03), f(39.6, "tr", 104.5, 106.2), f(40.9, "tr", 127.3, 127.93, tx=[("PERFECTA", 41.3, 0)]), s(41.62, "105", tx=[("PERFECTA", 0, 0)]),
 f(42.36, "tr", 119.55, 120.05), f(43.02, "tr", 123.23, 123.7), s(43.58, "012", tx=[("EL LAGO", 43.6, 0), ("DE LOS CISNES", 44.0, 0)]),
 f(44.82, "ro", 116.72, 118.33, cap="THOMAS, EL DIRECTOR", sub="Vincent Cassel"), f(46.1, "tr", 50.66, 51.7), f(47.0, "tr", 69.36, 70.27),
 s(47.72, "021", cap="BETH", sub="Winona Ryder"), s(48.75, "077"), f(49.9, "be", 8.8, 10.1), f(51.2, "be", 18.75, 20.1, tx=[("LA ESTÁN", 51.4, 0), ("SACANDO", 51.8, 1)]),
 f(52.66, "tr", 60.13, 61.0), f(53.5, "tr", 61.05, 63.1, tx=[("PAPEL", 54.4, 0), ("DOBLE", 54.7, 1)]), c(55.2, "dual"),
]
def _tras(t):
    for q, g in GAPS:
        if 0 < q-t < .3: return q+.005
    return t
P = [(0. if p[0] == 0 else V(_tras(p[0])),)+p[1:] for p in P]; ST = [p[0] for p in P]+[DUR]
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
FILM = "crop=648:284:36:82,scale=1920:842:flags=lanczos,unsharp=5:5:.7"
def _lee(src, ss, n, disp, w, h, vf):
    """n cuadros; si el plano real es más corto se ralentiza lo justo"""
    v = min(1., disp/(n/FPS)); r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", f"{disp+.2:.3f}", "-i", f"{R}/assets/video/{VD[src]}", "-an", "-vf", f"{vf},setpts=PTS/{v:.4f},fps={FPS}", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, h, w, 3); return a if len(a) >= n else np.concatenate([a, np.repeat(a[-1:], n-len(a), 0)])
def niv(a, piso=.62):                                       # planos oscuros: levanta solo la luz, sin ensuciar el color
    m = np.percentile(a[::7, ::9, ::9].max(-1), 88)/255; g = 1. if m > .6 else max(piso, np.log(.62)/np.log(max(m, .05)))
    if piso < .6: g = piso                                   # la gala viene casi negra: se fuerza
    if g >= 1: return a
    L = (np.linspace(0, 1, 256)**g*255).astype(np.uint8); out = np.empty_like(a)
    for k, q in enumerate(a):
        y = cv2.cvtColor(q, cv2.COLOR_RGB2YCrCb); y[..., 0] = cv2.LUT(y[..., 0], L); out[k] = cv2.cvtColor(y, cv2.COLOR_YCrCb2RGB)
    return out
@lru_cache(3)
def clip(i):
    t0, _, (src, ss, lim), o = P[i]; n = int(round((ST[i+1]-t0)*FPS))+2
    if src in ("tr", "ro", "be"): return niv(_lee(src, ss, n, lim-ss, 1920, 842, FILM), .5 if src == "be" else .62)
    return _lee(src, ss, n, lim-ss, 1920, 1080, "scale=1920:1080:flags=lanczos,unsharp=5:5:.6")
@lru_cache(3)
def lado(i, k):
    o = P[i][3]; src, ss, lim = o[k]; n = int(round((ST[i+1]-ST[i])*FPS))+2
    vf = {"tr": "crop=256:284:210:82", "ro": "crop=430:480:165:0" if ss < 100 else "crop=256:284:200:82", "sl": "crop=640:710:170:0" if ss < 250 else "crop=590:654:230:60"}[src]
    return niv(_lee(src, ss, n, lim-ss, 954, 1060, vf+",scale=954:1060:flags=lanczos,unsharp=5:5:.6"))
def llena(a, w, h, p=0., cy=.5, cx=.5, z0=.03):
    z = max(w/a.shape[1], h/a.shape[0])*(1.0+z0*p); return cv2.warpAffine(a, np.float32([[z, 0, (w-a.shape[1]*z)*cx], [0, z, (h-a.shape[0]*z)*cy]]), (w, h), flags=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
@lru_cache(12)
def img(p):
    a = np.asarray(Image.open(p).convert("RGB")); z = 2300/a.shape[1]; a = cv2.resize(a, None, fx=z, fy=z, interpolation=cv2.INTER_AREA) if z < 1 else a; return niv(a[None])[0]
film = lambda k: img(f"{R}/assets/film/{k}.jpg")
def lane(i, x0, x1): return img(f"{R}/assets/archivo/lane_{i}.png")[:, x0:x1]
def cuadro(tn):
    i = max(k for k in range(len(P)) if ST[k] <= tn+1e-6); t0, k, d, o = P[i]; tl = tn-t0; p = tl/(ST[i+1]-t0); n = int(round(tl*FPS)); im = np.zeros((H, W, 3), np.uint8)
    if k == "v":
        a = clip(i); a = a[min(n, len(a)-1)]; im[(H-a.shape[0])//2:(H+a.shape[0])//2] = a
    elif k == "s": im = llena(film(d), W, H, p, cy=o.get("cy", .4))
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
    elif k == "logo": im = (np.clip(logo_frame(tl, ST[i+1]-t0), 0, 1)*255).astype(np.uint8)
    elif k == "titulo":
        a = TITV(i); a = a[min(n, len(a)-1)]; im[119:961] = (a*(1-.35*min(1, tl/.5))).astype(np.uint8)
        for t, z, y, q0, col in (("EL CISNE", 190, 520, 26.0, BL), ("NEGRO", 330, 800, 26.6, RO)):
            if tn >= V(q0): poner(im, capa(t, z, col), (W-arc(z).getlength(t))/2, y, ea((tn-V(q0))/.25+.1))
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
    if "cap" in o: rotulo(im, o["cap"], o.get("sub"), tl)
    if "tx" in o: frase(im, o["tx"], tn)
    if tn > DUR-.3: im = (im*max(0, (DUR-tn)/.3)).astype(np.uint8)
    return im
@lru_cache(1)
def PEL(): return niv(_lee("tr", 124.4, 1, .1, 1640, 560, "crop=328:112:384:81,scale=1640:560:flags=lanczos,unsharp=5:5:.7"))[0]
@lru_cache(1)
def TITV(i): return _lee("tr", 41.17, int(round((ST[i+1]-ST[i])*FPS))+2, 2.9, 1920, 842, FILM)
TIT = (0, 0); TRI = [(0, 0, 1)]*3
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "recortes.py")).read())
def chequeo():
    for i, p in enumerate(P):
        if p[1] == "v":
            need = ST[i+1]-p[0]; v = (p[2][2]-p[2][1])/need
            if v < .72: print("LENTO", i, p[2], round(need, 2), round(v, 2))
    ks = [p[2] for p in P if p[1] == "s"]; print("planos", len(P), "video", sum(p[1] in ("v", "vs", "titulo") for p in P), "fotos", len(ks), "medio", round(DUR/len(P), 2), "dur", round(DUR, 2), "repetidas", len(ks)-len(set(ks)))
def audio():
    import sonido as S; sr = S.SR; n = int(DUR*sr); voz = np.zeros(n); vz = S.leer(R+"/audio/voz.wav"); cs = [0]+[q for q, g in GAPS if q < FINV]+[FINV]
    for a, b in zip(cs[:-1], cs[1:]): S.add(voz, V(a), vz[int(a*sr):int(b*sr)])
    e = np.sqrt(np.convolve(voz**2, np.ones(4800)/4800, "same")[::480]); voz *= S.db(-18)/np.sqrt((e[e > e.max()*.08]**2).mean())
    mus = np.zeros(n); tt = V(25.05)
    for a, b, k, ss in ((0, V(6.0), "nyx_09_crime_scene_investigation", 45), (V(7.0), tt+.3, "nyx_02_suspect_profiling", 30), (tt+.0, DUR, "thunder_10_lightning_on_the_strings", 30)):
        x = S.leer(S.MU+k+".mp3", ss, b-a+.2)[:int((b-a)*sr)]; x = x*S.db(-20)/np.sqrt((x**2).mean()); g = int(.05*sr); x[:g] *= np.linspace(0, 1, g); x[-g:] *= np.linspace(1, 0, g); S.add(mus, a, x)
    ve = np.repeat(e > e.max()*.05, 480)[:n].astype(float); ve = np.pad(ve, (0, n-len(ve))); q = int(.3*sr); ve = np.convolve(ve[::48], np.ones(q//48)/(q//48), "same").repeat(48)[:n]; ve = np.pad(ve, (0, n-len(ve)), "edge"); mus *= S.db(-22)*(1+.8*(1-ve))
    fx = np.zeros(n); ct, cl = S.claqueta(), S.clic()
    for t, k, d, o in P:
        for w, q, _ in o.get("tx", []): q and S.add(fx, V(q), ct)
        if "cap" in o: S.add(fx, t+.1, ct, .6)
        if k in ("oscar", "s", "titular"): S.add(fx, t, cl, 1.6)
        if k == "triptico": [S.add(fx, t+j*.13, cl, 1.8) for j in range(3)]; S.add(fx, V(5.95), S.grave(-20))
        if k == "vs": S.add(fx, t, S.pluma(.3, -29))
        if k == "logo": S.add(fx, t-.05, S.sfx_vhs(sr), 1.)
        if k == "titulo": S.add(fx, V(26.6)-1.5, S.riser()); S.add(fx, V(26.6), S.grave(-18))
    for q in (1.38, 1.6, 4.1, 4.5, 26.0, 56.3, 59.4): S.add(fx, V(q), ct)
    for q in (55.2, 58.32): S.add(fx, V(q), S.pluma(.3, -29))
    piso = S.M.lp(S.rg(1).standard_normal(n), 600)*S.db(-62)/.1; m = voz+mus+fx+piso; m[-int(.25*sr):] *= np.linspace(1, 0, int(.25*sr)); act = ve > .8
    print("voz-música dB", round(20*np.log10(np.sqrt((voz[act]**2).mean()/(mus[act]**2).mean())), 1))
    w = lambda x, p, af: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", af, "-c:a", "pcm_s24le", p], input=x.tobytes())
    w(m, R+"/render/min0.wav", "anull"); L = subprocess.run(["ffmpeg", "-hide_banner", "-i", R+"/render/min0.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in L.splitlines() if " I:" in l][-1].split()[1]); w(m, R+"/render/min.wav", f"volume={-15.2-I:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=70:level=false,aresample=48000")
if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "--hoja":
        chequeo(); j, m = int(a[1]), int(a[2]); q = [cv2.resize(cuadro(ST[i]+(ST[i+1]-ST[i])*.8), (480, 270), interpolation=cv2.INTER_AREA) for i in range(len(P)) if i*m//len(P) == j]
        while len(q) % 4: q.append(np.zeros((270, 480, 3), np.uint8))
        cv2.imwrite(a[3], np.vstack([np.hstack(q[i:i+4]) for i in range(0, len(q), 4)])[..., ::-1])
    if a[0] == "--audio": audio()
    if a[0] == "--tramo":
        j, m = int(a[1]), int(a[2]); N = int(DUR*FPS); r = range(N*j//m, N*(j+1)//m)
        pr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-threads", "1", f"{R}/render/m{j}.mp4"], stdin=subprocess.PIPE)
        for i in r: pr.stdin.write(cuadro(i/FPS).tobytes())
        pr.stdin.close(); pr.wait(); print("ok", j)
