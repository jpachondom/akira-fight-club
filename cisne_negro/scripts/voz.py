"""Edita y ecualiza la voz. Sin IA, sin compresión dinámica: cortes, pausas de 0,4 s como máximo, EQ fija.
La grabación viene seca y con piso de ruido de -85 dB: no lleva WPE ni expansor."""
import subprocess, json, os, numpy as np
from cortes import TRAMOS, TRAMOS2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; MAXP = 0.40; UMB = -58
def leer(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
def env(x): h = 480; return 20*np.log10(np.sqrt((x[:len(x)//h*h].reshape(-1, h)**2).mean(1))+1e-9)
x1 = leer(R+"/audio/crudo.wav"); x2 = leer(R+"/audio/crudo2.wav")*10**(-.7/20); f = int(.012*SR); T = []; mapa = []; pos = 0
def pon(a, b):
    global pos
    s = x[a:b].copy(); s[:f] *= np.linspace(0,1,f); s[-f:] *= np.linspace(1,0,f); T.append(s); mapa.append((pos/SR, a/SR, b/SR)); pos += b-a
for x, a, b in [(x1, *q) for q in TRAMOS]+[(x2, *q) for q in TRAMOS2]:    # la 2.ª grabación viene 0,7 dB más fuerte
    i0 = int(a*SR); e = env(x[i0:int(b*SR)]) < UMB; n = len(e); act = np.where(~e)[0]; s, fin = max(0, act[0]-6), min(n, act[-1]+14)
    ini = s; i = s
    while i < fin:
        j = i
        while j < fin and e[j] == e[i]: j += 1
        if e[i] and (j-i)/100 > MAXP:                     # la pausa queda en 0,4 s: 0,25 de cola y 0,15 de entrada
            pon(i0+ini*480, i0+(i+25)*480); ini = j-15
        i = j
    pon(i0+ini*480, i0+fin*480); T.append(np.zeros(int(.22*SR))); pos += int(.22*SR)
y = np.concatenate(T); json.dump(mapa, open(R+"/audio/mapa.json","w"))
subprocess.run(["ffmpeg","-v","error","-y","-f","f64le","-ar",str(SR),"-ac","1","-i","-","-af",
  "highpass=f=70,equalizer=f=230:t=q:w=0.9:g=-2.5,equalizer=f=3200:t=q:w=0.8:g=3.5,treble=f=8500:g=2.5","-c:a","pcm_s24le",R+"/audio/voz.wav"], input=y.tobytes())
print(len(y)/SR, "s", len(mapa), "trozos")
