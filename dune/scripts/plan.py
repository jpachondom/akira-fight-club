"""Pausas narrativas y duración del video. Tiempos en segundos de audio/voz.wav."""
import json, os, subprocess, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000
_x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",R+"/audio/voz.wav","-f","f32le","-ar",str(SR),"-"],capture_output=True).stdout, np.float32)
LV = len(_x)/SR
_e = np.sqrt((_x[:len(_x)//480*480].reshape(-1,480)**2).mean(1)); _e = np.convolve(_e, np.ones(7)/7, "same")
def snap(t):                      # la pausa cae siempre en el silencio más cercano, nunca dentro de una palabra
    a = max(0, int((t-.4)*100)); s = _e[a:int((t+.4)*100)]; q = np.where(s <= s.min()*1.5+1e-6)[0]
    c = q[np.argmin(np.abs(q+a-t*100))]; return (a+c)/100
_G = [(61.7,.95),(2.08,.2),(6.0,.3),(11.95,.7),(16.0,.3),(25.8,.25),(31.1,1.0),(34.85,1.1),(36.88,.45),(40.4,.25),(45.85,.35),(53.1,.35),(55.45,.25),
 # explicación, libro y Jodorowsky
 (57.4,.5),(96.4,.3),(114.6,.35),(120.1,.6),(127.4,.7),(135.7,.5),(142.0,.3),(149.2,.3),(152.4,.6),(160.8,.4),(168.9,.3),(177.6,.5),(195.0,.2),(213.7,.4),(221.4,.3),(231.7,.35),(235.3,.8),(238.7,.3),(250.2,.35),(251.7,.6),
 # Lynch
 (256.1,.9),(261.3,.35),(264.0,.3),(271.1,.5),(288.4,.5),(301.5,.3),(316.3,.4),(325.4,.4),(336.5,.8),(342.6,.4),(348.5,.3),(351.8,.5),
 # Villeneuve y la historia
 (355.9,.9),(370.1,.3),(373.2,.4),(391.2,.3),(401.4,.8),(411.2,.8),(434.2,.7),(468.9,.35),(471.2,.4),(471.9,.5),
 # pistas
 (488.5,1.1),(490.9,.3),(500.1,.3),(503.0,.4),(508.0,.6),(532.3,.6),(543.6,.6),(562.6,.6),(584.4,.6),(607.4,.5),
 # datos y final
 (611.9,.9),(615.0,.3),(625.2,.5),(638.4,.5),(653.6,1.0),(659.2,.4),(668.4,.5),(678.8,.5),(692.8,.6),(710.8,.6),(715.7,.5),(729.3,.6),(733.9,.8),(737.6,.3),(741.4,.25),(743.5,.4),(746.5,.6)]
CORTES = []
TROZOS = [(61.565, 103.875, 104.74)]      # (segundo de voz, desde, hasta en crudo.wav): el corte se comía el final de '10191'; se repone dentro de la pausa de 61,7
GAPS = sorted([(snap(t), g) for t, g in _G]+[(a, .0) for a, b, p in CORTES]+[(b, a-b+p) for a, b, p in CORTES]); T0 = 0.12
def V(t): return T0 + t + sum(g for c, g in GAPS if t >= c)
FIN = V(LV); DUR = FIN + 13.0; TS = V(746.55)     # TS: empieza el cierre de la marca
