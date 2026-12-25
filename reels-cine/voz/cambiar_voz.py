"""Cambia el timbre de una grabación y conserva la actuación (pausas, énfasis, ritmo).
Uso:  python cambiar_voz.py grabacion.m4a salida.wav [--voz voz_videoclub64.wav] [--modelo carpeta]
Instalación y límites: README.md de esta carpeta."""
import argparse, subprocess, tempfile, time
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from chatterbox.models.s3gen import S3Gen
from chatterbox.vc import ChatterboxVC

MAX = 20  # segundos por tramo

def tramos(x, sr):
    """Corta en los silencios, en tramos de hasta MAX segundos. Devuelve (inicio, fin) en muestras, sin huecos."""
    marco = int(sr * .02); n = len(x) // marco
    rms = np.sqrt((x[:n * marco].reshape(n, marco) ** 2).mean(1) + 1e-12)
    suave = np.convolve(rms, np.ones(9) / 9, "same"); out, a = [], 0
    while len(x) - a > MAX * sr:
        i, j = int((a + MAX * .5 * sr) / marco), int((a + MAX * sr) / marco)
        b = (i + int(suave[i:j].argmin())) * marco; out.append((a, b)); a = b
    return out + [(a, len(x))]

def main():
    p = argparse.ArgumentParser(); aqui = Path(__file__).parent
    p.add_argument("entrada"); p.add_argument("salida"); p.add_argument("--voz", default=str(aqui / "voz_videoclub64.wav")); p.add_argument("--modelo", default=None)
    a = p.parse_args(); torch.set_num_threads(4)
    if a.modelo: pesos = Path(a.modelo) / "s3gen.pt"
    else:
        from huggingface_hub import hf_hub_download
        pesos = hf_hub_download("ResembleAI/chatterbox", "s3gen.pt")
    m = S3Gen(); m.load_state_dict(torch.load(pesos, map_location="cpu", weights_only=True), strict=False); m.eval()
    vc = ChatterboxVC(m, "cpu"); vc.set_target_voice(a.voz); t = time.time()
    with tempfile.TemporaryDirectory() as d:
        d = Path(d); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.entrada, "-ac", "1", "-ar", "16000", "-af", "highpass=f=70,loudnorm=I=-18:TP=-2", "-ar", "16000", str(d / "in.wav")], check=True)
        x, sr = sf.read(d / "in.wav", dtype="float32"); partes = []
        for i, (ini, fin) in enumerate(T := tramos(x, sr)):
            sf.write(d / "t.wav", x[ini:fin], sr); w = vc.generate(str(d / "t.wav")).squeeze(0).numpy()
            largo = round((fin - ini) / sr * vc.sr)  # cada tramo dura lo mismo que el original: no se desfasa con el video
            w = np.pad(w, (0, max(0, largo - len(w))))[:largo]; f = int(.008 * vc.sr); w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f); partes.append(w)
            print(f"tramo {i + 1}/{len(T)}", flush=True)
        y = np.concatenate(partes); sf.write(a.salida, y, vc.sr)
    print(f"ok: {len(y) / vc.sr:.1f} s de audio en {time.time() - t:.0f} s")

main()
