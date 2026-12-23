"""Quita eco de sala con WPE (Weighted Prediction Error): predicción lineal clásica, sin IA ni modelos entrenados.
Uso: python3 dereverb.py entrada.wav salida.wav [taps] [delay]"""
import sys, subprocess, numpy as np
from nara_wpe.wpe import wpe
from nara_wpe.utils import stft, istft
SR = 48000
src, out = sys.argv[1], sys.argv[2]
taps = int(sys.argv[3]) if len(sys.argv) > 3 else 10
delay = int(sys.argv[4]) if len(sys.argv) > 4 else 3
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f64le", "-"], capture_output=True).stdout, np.float64)
size, shift = 1024, 256
Y = stft(x[None], size=size, shift=shift).transpose(2, 0, 1)          # (F, D, T)
Z = np.empty_like(Y)
for f in range(0, Y.shape[0], 16):                                    # por bandas, para no agotar la memoria
    Z[f:f + 16] = wpe(Y[f:f + 16], taps=taps, delay=delay, iterations=3, statistics_mode='full')
Z = Z.transpose(1, 2, 0)
y = istft(Z, size=size, shift=shift)[0][:len(x)]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", out], input=y.astype(np.float64).tobytes())
print("ok", out)
