"""Música del cierre de marca, idéntica a la de El pianista y Whiplash: el cassette que se frena y el groove retro (sintetizado, sin derechos)."""
import math, numpy as np
from types import SimpleNamespace
from scipy.signal import lfilter
SR = 48000
def _lp(x, fc): a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def _put(buf, t, sig, v=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(sig) <= 0: return
    a = max(0, -i); e = min(len(buf), i + len(sig)); buf[max(i, 0):e] += sig[a:e - i] * v
M = SimpleNamespace(lp=_lp, put=_put, mi=lambda nn: 440 * 2 ** ((nn - 69) / 12))
def tape_stop(x, t_stop, d=0.55):
    k0 = int(t_stop * SR); cola = x[k0:k0 + int(1.2 * SR)].copy(); m_ = int(d * SR)
    pos = np.cumsum(np.linspace(1, 0, m_) ** 1.4); pos = pos[pos < len(cola) - 1]
    frena = M.lp(np.interp(pos, np.arange(len(cola)), cola), 2500) * np.linspace(1, 0.2, len(pos))
    y = x.copy(); y[k0:] = 0; y[k0:k0 + len(frena)] = frena; return y

def groove_marca(d):
    """Groove retro del cierre (igual que en El pianista)."""
    b = 60 / 96; bar = 4 * b; m = int(d * SR); out = np.zeros(m); g = np.random.default_rng(96)
    def put(t, sig, v): M.put(out, t, sig, v)
    L = int(0.3 * SR); tt = np.arange(L) / SR
    kick = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-tt / 0.025)) / SR) * np.exp(-tt / 0.13)
    sn = M.lp(g.standard_normal(L), 3500) * np.exp(-tt / 0.07) * 0.6 + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / 0.04) * 0.4
    hn = g.standard_normal(int(0.05 * SR)); hat = (hn - M.lp(hn, 6000)) * np.exp(-np.arange(len(hn)) / (0.012 * SR))
    def bajo(nn, dd):
        Mm = int(dd * SR); t_ = np.arange(Mm) / SR; f = M.mi(nn)
        y = sum(np.sin(2 * np.pi * f * k * t_) / k for k in range(1, 7))
        return M.lp(y, 700) * np.exp(-t_ / 0.6) * np.minimum(1, t_ / 0.01) * np.minimum(1, (dd - t_) / 0.03)
    def pad(notas, dd):
        Mm = int(dd * SR); t_ = np.arange(Mm) / SR; y = np.zeros(Mm)
        for nn in notas:
            for det in (-0.12, 0.12):
                f = M.mi(nn + det); y += sum(np.sin(2 * np.pi * f * k * t_) / k for k in range(1, 6))
        return M.lp(y, 1500) * np.minimum(1, t_ / 0.5) * np.minimum(1, (dd - t_) / 0.4) / len(notas)
    prog = [(38, [62, 66, 69]), (35, [59, 62, 66]), (31, [59, 62, 67]), (33, [61, 64, 69])]
    fin_d = d - 3.2; nb = int(fin_d / bar) + 1
    for bi in range(nb):
        t0 = bi * bar
        if t0 >= fin_d: break
        root, ch = prog[bi % 4]; dd = min(bar, fin_d - t0)
        put(t0, pad(ch, dd), 0.16)
        for off, ln in ((0, 1.5), (1.5, 0.5), (2, 1.5), (3.5, 0.5)):
            if off * b < dd: put(t0 + off * b, bajo(root + (12 if off == 3.5 else 0), ln * b * 0.95), 0.32)
        for bt in range(4):
            if bt * b >= dd: break
            if bt in (0, 2): put(t0 + bt * b, kick, 0.5)
            if bt == 2: put(t0 + 2.5 * b, kick, 0.25)
            if bt in (1, 3): put(t0 + bt * b, sn, 0.22)
            put(t0 + bt * b, hat, 0.10); put(t0 + (bt + 0.5) * b, hat, 0.06)
    put(fin_d, pad([50, 57, 62, 66, 69], 3.2), 0.22); put(fin_d, bajo(38, 3.0), 0.3); put(fin_d, kick, 0.4)
    out[:int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))
    return out
