"""Momento de marca Videoclub 64: el cassette del logo (a color, sin el tono sepia del documental).
Entra con un brillo suave y 3-4 cuadros de "tracking" de VHS muy sutil; luego queda quieto con un acercamiento lento.
"""
import os, math, numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1920, 1080, 30
_LOGO = Image.open(os.path.join(ROOT, "assets", "marca", "logo_vhs.png")).convert("RGBA")
_yy, _xx = np.mgrid[0:H, 0:W]
_r = np.sqrt(((_xx - W / 2) / (W * 0.55)) ** 2 + ((_yy - H * 0.45) / (H * 0.75)) ** 2)
# fondo azul noche del logo, más oscuro para que no compita con el documental
FONDO = (np.array([10, 14, 60], np.float32) / 255 * np.clip(1.15 - _r, 0.15, 1)[..., None]).astype(np.float32)
_rng = np.random.default_rng(64)
_ESTRELLAS = [(int(W * x), int(H * y)) for x, y in ((0.24, 0.18), (0.79, 0.22), (0.66, 0.83), (0.12, 0.70))]
_cache = {}

def _logo(ancho):
    if ancho not in _cache:
        h = int(_LOGO.height * ancho / _LOGO.width)
        im = np.asarray(_LOGO.resize((ancho, h), Image.LANCZOS), np.float32) / 255
        _cache[ancho] = im
    return _cache[ancho]

def logo_frame(tl, dur, cy=0.45, ancho=900):
    """tl: segundos desde que entra el plano. Devuelve RGB float32 (H, W, 3)."""
    a_in = min(1.0, tl / 0.35)
    s = 0.97 + 0.03 * (1 - (1 - a_in) ** 2) + 0.02 * min(1.0, tl / max(dur, 0.1))   # entra y se acerca muy lento
    lg = _logo(int(ancho * s)); lh, lw = lg.shape[:2]
    out = FONDO.copy()
    for (x, y) in _ESTRELLAS:   # estrellas pequeñas como en el logo
        tw = 0.55 + 0.45 * math.sin(tl * 2.2 + x)
        out[y - 2:y + 3, x - 2:x + 3] += np.float32(0.55 * tw * a_in)
    x0 = W // 2 - lw // 2; y0 = int(H * cy) - lh // 2
    rgb, al = lg[..., :3], lg[..., 3:] * a_in
    reg = out[y0:y0 + lh, x0:x0 + lw]
    out[y0:y0 + lh, x0:x0 + lw] = reg * (1 - al) + rgb * al
    # brillo cálido detrás (halo naranja del logo), apenas
    glow = np.exp(-(((_xx - W / 2) / (lw * 0.62)) ** 2 + ((_yy - H * cy) / (lh * 0.75)) ** 2))[..., None]
    out += glow * np.array([0.10, 0.05, 0.0], np.float32) * a_in
    f = int(tl * FPS)
    if f < 4:   # tracking VHS: bandas corridas + desfase de color, se apaga en 4 cuadros
        k = (4 - f) / 4
        for _ in range(3):
            y = _rng.integers(0, H - 60); h = _rng.integers(8, 40); dx = int(_rng.integers(-40, 40) * k)
            out[y:y + h] = np.roll(out[y:y + h], dx, axis=1)
        out[..., 0] = np.roll(out[..., 0], int(6 * k), axis=1)
        out[..., 2] = np.roll(out[..., 2], -int(6 * k), axis=1)
        out += _rng.normal(0, 0.05 * k, (H, 1, 1)).astype(np.float32)
    return np.clip(out, 0, 1)

def sfx_vhs(sr, rng=None):
    """'Clunk' suave de cassette entrando: golpe grave corto + roce de cinta. Muy bajo."""
    rng = rng or np.random.default_rng(5)
    m = int(0.35 * sr); t = np.arange(m) / sr
    golpe = np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.035)
    roce = rng.standard_normal(m) * np.exp(-t / 0.08) * 0.25
    roce = np.convolve(roce, np.ones(24) / 24, "same")
    s = golpe + roce
    return s / np.abs(s).max() * 10 ** (-30 / 20)
