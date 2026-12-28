"""Mezcla de El cisne negro: voz con ganancia fija, música 23-25 dB por debajo con ducking y efectos suaves."""
import subprocess, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import musica as M
from plan import R
from logo import sfx_vhs
SR = 48000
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
MU = R+"/assets/musica/"
def rebobinado(d, mix):                                   # casete de video: botón, motor que acelera, el propio audio al revés y rápido, y freno
    m = int(d*SR); t = np.arange(m)/SR; u = np.minimum(1, t/.5)*np.minimum(1, (d-t)/.35); g = rg(23)
    mot = np.sin(2*np.pi*np.cumsum(180+520*u)/SR)*.35+np.sin(2*np.pi*np.cumsum(361+1040*u)/SR)*.18+M.bp(g.standard_normal(m), 1200, 5200)*(.55+.25*np.sin(2*np.pi*np.cumsum(9+9*u)/SR))
    al = mix[::-1]; al = np.interp((np.cumsum(.6+4.6*u)) % (len(al)-1), np.arange(len(al)), al); al = M.bp(al, 400, 6500)
    y = mot/np.sqrt((mot**2).mean())*db(-33)+al/np.sqrt((al**2).mean())*db(-31); y *= u**.5*np.interp(t, [0, .55, .8, d], [1.9, 1.9, 1., 1.])
    for q in (0, d-.09):                                  # clac del botón al partir y al parar
        k = int(.07*SR); c = M.bp(g.standard_normal(k), 300, 4000)*np.exp(-np.arange(k)/(.011*SR)); a = int(q*SR); y[a:a+k] += norm(c, -17)[:max(0, m-a)]
    return y
