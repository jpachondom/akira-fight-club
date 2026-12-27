"""Guion visual del preview 1 (hasta el inicio de las pistas). Tiempos en segundos de audio/voz.wav."""
import json, os, subprocess, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000
_x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",R+"/audio/voz.wav","-f","f32le","-ar",str(SR),"-"],capture_output=True).stdout, np.float32)
LV = len(_x)/SR
_e = np.sqrt((_x[:len(_x)//480*480].reshape(-1,480)**2).mean(1)); _e = np.convolve(_e, np.ones(7)/7, "same")
def snap(t):                      # la pausa cae siempre en el silencio más cercano, nunca dentro de una palabra
    a = max(0, int((t-.4)*100)); s = _e[a:int((t+.4)*100)]; q = np.where(s <= s.min()*1.5+1e-6)[0]
    c = q[np.argmin(np.abs(q+a-t*100))]; return (a+c)/100
_G = [(2.60,.30),(6.90,.8),(13.60,.25),(22.65,1.3),(27.15,1.3),(42.1,.25),(61.6,.2),(95.1,.5),(110.35,.6),(111.6,.5),(158.9,.2),(183.0,.4),
      (198.6,.8),(214.2,.3),(253.0,.9),(259.0,.8),(290.2,.3),(292.2,.5),(296.3,.6),(326.4,.35),(328.15,.9),(332.0,.35),(346.2,.35),(347.45,1.4),(352.1,.5),
      (365.5,.5),(397.3,.5),(414.0,.5),(444.9,.5),(465.6,.4),(481.8,1.3),(496.6,.25),(506.0,.3),(524.3,.9),(551.4,.9),(569.2,.25),(579.9,.3),(592.7,.4),(597.5,1.0),(610.2,.3),(625.5,.3),(638.0,.35),(657.0,.35),
      (671.0,.8),(675.8,.5),(707.5,.3),(728.4,.4),(730.9,.3),(766.5,.4),(773.9,1.0),(778.7,.8),(792.6,.6),(801.4,.3)]
# trozos malos de la toma: (desde, hasta, pausa que queda). Frase abandonada, suspiro, tos con frase cortada, y partida falsa con escupo
CORTES = [(86.36, 88.80, .22), (375.32, 377.45, .32), (682.42, 683.77, .32), (753.50, 755.44, .60)]
GAPS = sorted([(snap(t), g) for t, g in _G]+[(a, .0) for a, b, p in CORTES]+[(b, a-b+p) for a, b, p in CORTES]); T0 = 0.12
def V(t): return T0 + t + sum(g for c, g in GAPS if t >= c)
FIN = V(LV); DUR = FIN + 2.6
