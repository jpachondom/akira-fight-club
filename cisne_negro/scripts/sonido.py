"""Mezcla de El cisne negro: voz con ganancia fija, música 23-25 dB por debajo con ducking y efectos suaves."""
import subprocess, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import musica as M
from plan import PLAN, GAPS, V, DUR, FIN, R, LV, T0
from logo import sfx_vhs
SR = 48000; n = int(DUR*SR)
def leer(p, ss=0, d=None): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(ss)]+(["-t",str(d)] if d else [])+["-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
def add(b, t, x, v=1.):
    i = int(t*SR); x = x[max(0, -i):]; i = max(i, 0); m = min(len(x), len(b)-i)
    if m > 0: b[i:i+m] += x[:m]*v
db = lambda x: 10**(x/20)
rg = lambda s: np.random.default_rng(s)
def norm(x, d): return x/np.abs(x).max()*db(d)
def claqueta():
    m = int(.09*SR); t = np.arange(m)/SR; x = np.zeros(m)
    for t0, a in ((0, .35), (.006, 1)): i = int(t0*SR); x[i:] += M.bp(rg(21).standard_normal(m-i), 1200, 5500)*np.exp(-t[:m-i]/.005)*a
    return norm(x + np.sin(2*np.pi*420*t)*np.exp(-t/.012)*.35 + np.sin(2*np.pi*110*t)*np.exp(-t/.02)*.4, -21)
def clic(): m = int(.03*SR); return norm(M.bp(rg(5).standard_normal(m), 2000, 7000)*np.exp(-np.arange(m)/(.0015*SR)), -35)
def pluma(d=.42, g=-27):                                   # roce suave de plumas para cortinas y tarjetas
    m = int(d*SR); p = np.arange(m)/m; return norm(M.bp(rg(7).standard_normal(m), 500, 4200)*np.sin(np.pi*p)**2*(.7+.3*np.sin(p*70)), g)
def riser(d=1.5): m = int(d*SR); p = np.arange(m)/m; return norm(M.bp(rg(11).standard_normal(m), 600, 5000)*p**2.4*np.minimum(1, (1-p)/.03), -28)
def grave(g=-19): m = int(1.1*SR); t = np.arange(m)/SR; return norm(np.sin(2*np.pi*np.cumsum(42+38*np.exp(-t/.06))/SR)*np.exp(-t/.4), g)
def toc():
    m = int(.3*SR); t = np.arange(m)/SR; return norm(np.sin(2*np.pi*165*t)*np.exp(-t/.035)+.6*np.sin(2*np.pi*290*t)*np.exp(-t/.02)+M.bp(rg(3).standard_normal(m), 300, 1800)*np.exp(-t/.012)*.8, -13)
def vidrio(g=-20):
    m = int(1.1*SR); t = np.arange(m)/SR; x = M.bp(rg(13).standard_normal(m), 2500, 9000)*np.exp(-t/.02); q = rg(14)
    for _ in range(26): i = int(q.exponential(.13)*SR) % (m//2); u = t[:m-i]; x[i:] += np.sin(2*np.pi*q.uniform(2200, 6500)*u)*np.exp(-u/q.uniform(.02, .12))*q.uniform(.05, .3)
    return norm(x, g)
def caja():
    m = int(1.2*SR); t = np.arange(m)/SR; x = np.zeros(m)
    for t0, a in ((0, .5), (.05, .4), (.1, .6)): i = int(t0*SR); L = int(.03*SR); x[i:i+L] += M.bp(rg(31).standard_normal(L), 900, 4000)*np.exp(-np.arange(L)/(.004*SR))*a
    i = int(.2*SR); u = t[:m-i]; x[i:] += sum(a*np.sin(2*np.pi*f*u)*np.exp(-u/d) for f, a, d in ((2093, .6, .4), (2637, .36, .3), (4186, .2, .2))); return norm(x, -23)
def latido():
    m = int(.75*SR); t = np.arange(m)/SR; f = lambda t0, a: np.where(t > t0, np.sin(2*np.pi*52*(t-t0))*np.exp(-np.clip(t-t0, 0, 9)/.07), 0)*a; return norm(f(0, 1)+f(.24, .7), -21)
def rebob(): m = int(1.5*SR); t = np.arange(m)/SR; return norm((M.bp(rg(17).standard_normal(m), 1500, 5000)*.4+np.sin(2*np.pi*np.cumsum(900+500*np.sin(2*np.pi*11*t)+400*t)/SR)*.25)*np.minimum(1, t/.05)*np.minimum(1, (1.5-t)/.4), -29)
GF = lambda t: min((c for c, g in GAPS), key=lambda c: abs(c-t))
ini = lambda t: V(GF(t)-.001)                               # comienzo de la pausa cercana a t
MU = R+"/assets/musica/"
# (inicio, fin, pista, desde, corte en seco al final)
TR = [(0, V(26.0), "nyx_09_crime_scene_investigation", 45, 0), (V(26.0), V(69.9), "felted_09_gnossienne_no_3__satie", 2, 0), (V(69.9), ini(95.1), "nyx_02_suspect_profiling", 30, 1),
      (ini(95.1)+.35, ini(110.35), "felted_07_gymnop_eacute_die_no_2__satie", 3, 0), (ini(110.35), V(150.8), "thunder_10_lightning_on_the_strings", 30, 0), (V(150.8), V(183.1), "thunder_01_first_rumble", 45, 0),
      (V(183.1), ini(198.6), "nyx_08_evidence_review", 45, 0), (ini(198.6), ini(253.0), "felted_01_clair_de_lune__debussy", 0, 0), (ini(253.0), ini(292.2), "nyx_05_missing_person", 45, 0),
      (ini(292.2), ini(296.3), "human_02_lost_in_the_woods", 30, 1), (ini(296.3)+.3, ini(328.1), "nyx_10_cold_case_in_london", 55, 1), (V(328.9)+.3, ini(347.45)+.5, "felted_08_gymnop_eacute_die_no_1__satie", 2, 0),
      (ini(347.45)+.9, DUR, "nyx_01_unsolved_mystery", 60, 0)]
CO = [(V(6.15), ini(6.9)+.35), (V(94.2), V(94.3)), (V(290.34), ini(292.2)+.25), (V(346.4), V(347.2))]   # la música calla en el remate
def mezcla():
    vz = leer(R+"/audio/voz.wav"); voz = np.zeros(n); cs = [0]+[c for c, g in GAPS]+[LV]
    for a, b in zip(cs[:-1], cs[1:]): add(voz, V(a), vz[int(a*SR):int(b*SR)])
    mus = np.zeros(n)
    for a, b, k, ss, seco in TR:
        X = .5; t0 = max(0, a-X); d = b-t0+(0 if seco else X); x = leer(MU+k+".mp3", ss, d+.1)[:int(d*SR)]
        x = x*db(-20)/np.sqrt((x**2).mean()); f = int(X*2*SR) if a > 0 else int(.02*SR); x[:f] *= np.sqrt(np.linspace(0, 1, f)); g = int(.03*SR) if seco else int(X*2*SR); x[-g:] *= np.sqrt(np.linspace(1, 0, g)); add(mus, t0, x)
    for a, b in CO: i, j = int(a*SR), int(b*SR); e = np.ones(n); e[i:j] = .06; k = int(.02*SR); e = np.convolve(e[max(0, i-SR):j+SR], np.ones(k)/k, "same"); e[:k] = 1; e[-k:] = 1; mus[max(0, i-SR):j+SR] *= e
    # nivel de la voz: ganancia fija hasta un RMS activo de -17 dBFS
    e = np.sqrt(np.convolve(voz**2, np.ones(4800)/4800, "same")[::480]); act = e[e > e.max()*.08]; Gv = db(-18.0)/np.sqrt((act**2).mean()); voz *= Gv; print("ganancia voz dB", round(20*np.log10(Gv), 1))
    ve = np.repeat(e > e.max()*.05, 480)[:n].astype(float); ve = np.pad(ve, (0, n-len(ve))); k = int(.35*SR); h = np.cumsum(np.pad(ve, (k, 0))); ve = (h[k:]-h[:-k])/k; ve = np.roll(ve, -int(.12*SR))
    mus *= db(-22.3)*(1+.75*(1-ve))                         # con voz queda ~24 dB abajo; en las pausas sube 5 dB
    sf = np.zeros(n); ct, cl = claqueta(), clic(); P = sorted([(0 if t < 0 else V(t), k, s, o) for t, k, s, o in PLAN], key=lambda x: x[0])
    for t, k, s, o in P:
        if k == "foto":
            if t > 0: add(sf, t, cl)
            if "slam" in o and "ts" in o: add(sf, max(t, V(o["ts"])), ct)
            if "cap" in o: add(sf, max(t+.12, V(o["tc"]) if "tc" in o else 0), ct, .6)
        elif k not in ("logo", "puerta", "rebobina", "vidrio", "caida"): add(sf, t+.05, ct, .8)
        if k in ("titulo", "seccion", "spoiler"): add(sf, t-1.5, riser()); add(sf, t-.2, pluma()); add(sf, t+.05, grave())
        if k == "logo": add(sf, t-.05, sfx_vhs(SR), 1.1)
        if k == "rebobina": add(sf, t, rebob())
        if k == "caida": add(sf, t+.3, pluma(1.6, -31))
        if k == "quebrada": add(sf, t+.1, vidrio(-23))
        if k == "puerta": c = GF(328.1); add(sf, V(c-.01)+.18, toc()); add(sf, V(c-.01)+.44, toc(), .9)
        if k == "dual": add(sf, t, pluma()); add(sf, V(58.32), pluma())
        if k == "pista": [add(sf, V(353.0)+.12*i, ct, .5) for i in range(5)]
    for t in (14.94, 30.5): add(sf, V(14.94), ct, .5)
    for t in (258.45, 97.56, 125.3, 127.5, 149.55, 158.46, 167.98, 232.89, 233.8, 249.1, 295.0, 194.45): add(sf, V(t), ct, .7)
    for i in range(5): add(sf, V(188.99)+.5+i*.42, ct, .5)
    for t in (155.9, 187.2): add(sf, V(t), caja())
    add(sf, V(313.45), vidrio(-19)); add(sf, V(322.4), pluma(.9, -25)); add(sf, V(193.2), grave(-22))
    for t in np.arange(V(270.7), V(273.2), .95): add(sf, t, latido())
    for t in np.arange(V(308.4), V(312.4), .85): add(sf, t, latido())
    piso = M.lp(rg(1).standard_normal(n), 600)*db(-62)/.1       # aire de sala muy bajo: nunca silencio digital
    mix = voz+mus+sf+piso; os.makedirs(R+"/render", exist_ok=True)
    act = ve > .8; print("voz-música dB", round(20*np.log10(np.sqrt((voz[act]**2).mean())/np.sqrt((mus[act]**2).mean())), 1))
    def esc(x, p, af=None): subprocess.run(["ffmpeg","-v","error","-y","-f","f64le","-ar",str(SR),"-ac","1","-i","-"]+(["-af",af] if af else [])+["-c:a","pcm_s24le",p], input=x.tobytes())
    esc(mix, R+"/render/m0.wav"); L = subprocess.run(["ffmpeg","-hide_banner","-i",R+"/render/m0.wav","-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr
    I = float([l for l in L.splitlines() if " I:" in l][-1].split()[1]); print("I", I); esc(mix, R+"/render/mix.wav", f"volume={-15.2-I:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=70:level=false,aresample=48000")
if __name__ == "__main__": mezcla()
