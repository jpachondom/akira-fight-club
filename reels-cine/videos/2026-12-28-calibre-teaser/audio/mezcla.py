"""Sonido del teaser de Calibre: todo sintético y original (nada de la película).
Uso, desde reels-cine/:  python3 videos/2026-12-28-calibre-teaser/audio/mezcla.py <video.mp4> <salida.mp4> [H1|H2|H3|H4] [voz.wav]
Toma la imagen del video, arma ambiente + efectos y deja -14 LUFS / -1 dBTP. voz.wav: mono, 48 kHz (la grabación de Jota)."""
import os, subprocess, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "../../../estilo"))
import kit
SR, base = kit.SR, kit.sfx
rng = np.random.default_rng(64)
def suave(n, k):  # ruido grave: promedio móvil
    x = np.convolve(rng.standard_normal(n + k), np.ones(k) / k, "valid")[:n]; return x / (np.abs(x).max() + 1e-9)
def propio(kind):
    t = lambda d: np.arange(int(d * SR)) / SR
    if kind == "disparo":  # rifle lejano: chasquido, cuerpo grave y tres ecos en el valle
        T = t(3.2); n = len(T); g = rng.standard_normal(n) * np.exp(-T * 45) + suave(n, 60) * np.exp(-T * 7) * 1.3 + np.sin(2 * np.pi * (48 * T + 25 * T * np.exp(-T * 12))) * np.exp(-T * 6)
        out = g * .75
        for d, a, k in ((.32, .30, 90), (.71, .19, 160), (1.25, .11, 260)):
            i = int(d * SR); out[i:] += np.convolve(g, np.ones(k) / k, "same")[: n - i] * a * 2.2
        return out
    if kind == "bar":  # 6 s de murmullo de gente: ruido en banda de voz con sílabas al azar
        n = 6 * SR; out = np.zeros(n)
        for _ in range(9):
            f = rng.uniform(110, 230); T = t(6); syl = np.repeat(rng.random(6 * 5 + 1) > .35, SR // 5)[:n].astype(float); syl = np.convolve(syl, np.ones(2400) / 2400, "same")
            v = sum(np.sin(2 * np.pi * f * h * T + 2.5 * np.sin(2 * np.pi * rng.uniform(1, 3) * T)) / h for h in range(1, 7)); out += v * syl
        out = np.convolve(out, np.ones(26) / 26, "same"); return out / np.abs(out).max() * kit._env(n, .8, .8) * .085
    if kind == "violin":  # 4,8 s de danza original en re dórico, tipo violín con bordón
        s = [293.7, 349.2, 440, 392, 349.2, 329.6, 293.7, 261.6, 293.7, 349.2, 440, 523.3, 493.9, 440, 392, 349.2]; n = int(4.8 * SR); out = np.zeros(n)
        for i, f in enumerate(s):
            a = int(i * .3 * SR); T = t(.29); T = T[: n - a]; w = 2 * np.pi * f * T + .06 * np.sin(2 * np.pi * 5.5 * T) * 5
            out[a:a + len(T)] += sum(np.sin(h * w) / h ** 1.35 for h in range(1, 8)) * kit._env(len(T), .03, .08)
        T = t(4.8); out += .35 * (np.sin(2 * np.pi * 146.8 * T) + .5 * np.sin(2 * np.pi * 220 * T)); return out * kit._env(n, .05, .4) * .05
    if kind == "tension":  # 6 s: cuerdas graves disonantes que respiran
        T = t(6); return sum(a * np.sin(2 * np.pi * f * T + .8 * np.sin(2 * np.pi * .3 * T)) for f, a in ((73.4, .6), (77.8, .4), (146.8, .25), (220, .1), (233, .1))) * (.7 + .3 * np.sin(2 * np.pi * .33 * T)) * kit._env(len(T), 1.6, 1.6) * .17
    if kind == "cuervo":
        T = t(.95); out = np.zeros(len(T))
        for d in (0, .38): m = (T >= d) & (T < d + .27); u = T[m] - d; out[m] = np.sign(np.sin(2 * np.pi * (610 * u - 260 * u * u))) * np.sin(np.pi * u / .27) * (.6 + .4 * rng.random(m.sum()))
        return np.convolve(out, np.ones(12) / 12, "same") * .075
    if kind == "alas":  # bandada que despega
        T = t(1.8); return suave(len(T), 9) * (.5 + .5 * np.sin(2 * np.pi * 17 * T)) ** 2 * np.minimum(1, T / .1) * np.exp(-T * 1.7) * .4
    if kind == "motor":
        T = t(3.6); return (suave(len(T), 160) * .7 + np.sign(np.sin(2 * np.pi * 43 * T + np.sin(2 * np.pi * 2 * T))) * .1) * kit._env(len(T), .3, .6) * .28
    if kind == "brindis":
        T = t(.9); return sum(a * np.sin(2 * np.pi * f * T) * np.exp(-T * k) for f, a, k in ((2350, .5, 9), (3710, .35, 13), (5220, .2, 18))) * .28
    if kind == "cerrojo":  # rifle: dos clics metálicos
        T = t(.45); return sum(np.where(T >= d, rng.standard_normal(len(T)) * np.exp(-np.maximum(T - d, 0) * 130) * .5 + np.sin(2 * np.pi * f * T) * np.exp(-np.maximum(T - d, 0) * 60) * .4, 0) for d, f in ((0, 1900), (.2, 1450))) * .4
    return None
def sfx(kind, *a):
    v = propio(kind); return v if v is not None else base(kind, *a)
kit.sfx = sfx
R = lambda a, b, p: [round(x, 2) for x in np.arange(a, b, p)]
CORTES = [2.6, 5.45, 7.25, 8.85, 10.5, 13.05, 15.35, 16.95, 19.6, 23.1, 25.65, 28.4, 31.35, 32.95, 36.75, 38.5, 40.25, 43.2, 45.4, 47.0]
EV = [(x, "tension") for x in R(0, 12, 4.4) + R(25.4, 47, 4.4)] + [(x, "pad") for x in R(13, 25, 4)] + [(c - .1, "whoosh") for c in CORTES]
EV += [(0, "impact"), (.05, "bar"), (.9, "heart"), (2.6, "wind"), (3.1, "cuervo"), (4.6, "pop"), (5.45, "motor"), (8.2, "wind"),
       (7.75, "riser"), (9.62, "disparo"), (9.62, "impact"), (9.75, "alas"), (10.6, "steps"), (10.9, "heart"), (11.8, "heart"),      # GIRO
       (13.05, "violin"), (13.0, "bar"), (13.75, "brindis"), (15.4, "page"), (16.4, "pop"),
       (16.9, "impact"), (16.9, "sea"), (17.0, "motor"), (17.2, "hum"),                                                              # WOW
       (19.6, "crickets"), (19.8, "steps"), (21.2, "pop"), (21.4, "steps"), (22.9, "door"), (23.1, "violin"), (23.0, "bar"), (25.7, "impact"), (26.6, "tick"), (27.4, "tick"), (27.6, "heart"),
       (28.3, "wind"), (28.5, "steps"), (29.7, "cuervo"), (30.0, "steps"), (31.8, "pop"), (33.0, "cerrojo"), (33.2, "heart"), (33.8, "heart"), (32.5, "riser"),
       (35.0, "wind"), (35.1, "breath"), (36.8, "steps"), (38.5, "steps"), (39.0, "bar"), (40.4, "creak"), (40.9, "heart"), (41.7, "heart"), (42.5, "heart"),
       (43.25, "impact"), (43.8, "pop"), (45.0, "bar"), (45.6, "tick"), (46.2, "heart"), (46.9, "riser"), (48.2, "impact")]
APERTURA = {"H2": [(0, "cerrojo"), (.8, "heart"), (1.6, "heart")], "H3": [(0, "steps"), (0, "wind")], "H4": [(.1, "breath"), (0, "wind")]}
if __name__ == "__main__":
    ent, sal = sys.argv[1:3]; hook = sys.argv[3] if len(sys.argv) > 3 else "H1"; voz = sys.argv[4] if len(sys.argv) > 4 else None
    ev = list(EV)
    if hook != "H1": ev = [e for e in ev if e != (.05, "bar")] + APERTURA[hook]
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=duration", "-of", "csv=p=0", ent]))
    wav = sal + ".wav"; kit.write_audio(wav, dur, [(max(0, a), b) for a, b in ev], voz)
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", ent, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", "-movflags", "+faststart", sal]); os.remove(wav); print("ok", sal)
