"""Cuenta los cortes reales del video terminado y avisa si algún trozo dura menos de 0,6 s. Uso: micro.py video.mp4
Compara cada cuadro con el anterior a baja resolución, sin mirar el guion: así aparecen los cuadros colados de otro plano."""
import sys, subprocess, numpy as np
F = 30; r = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-an","-vf",f"fps={F},scale=96:54","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True).stdout
a = np.frombuffer(r, np.uint8).reshape(-1,54,96,3).astype(np.int16); d = np.abs(np.diff(a,axis=0)).mean((1,2,3))
b = np.array([np.median(d[max(0,i-6):i+7]) for i in range(len(d))]); c = [i+1 for i in range(len(d)) if d[i] > 9 and d[i] > 3.2*b[i]+4 and d[i] >= d[max(0,i-1):i+2].max()]
c = [0]+c+[len(a)]
for x, y in zip(c, c[1:]):
    if (y-x)/F < .75: print(f"MICRO {x/F:.2f}-{y/F:.2f} ({y-x} cuadros)")
print(len(c)-1, "trozos")
