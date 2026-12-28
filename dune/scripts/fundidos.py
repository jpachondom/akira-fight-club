"""Avisa si un plano parte o termina en negro, o si dentro tiene un corte que no está en los .cortes.json. Uso: fundidos.py video.mp4"""
import sys, os, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import video as v
r = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-an", "-vf", "fps=30,scale=48:27", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
a = np.frombuffer(r, np.uint8).reshape(-1, 27, 48)[:, 4:20].astype(np.float32)
for i, p in enumerate(v.P):
    if p[1] != "v": continue
    x = a[int(np.ceil(v.ST[i]*30))+1:int(v.ST[i+1]*30)-1]
    if len(x) < 8: continue
    m = x.mean((1, 2)); M = np.median(m); d = np.abs(np.diff(x, axis=0)).mean((1, 2)); j = int(d.argmax()); s = []
    if m[:3].mean() < .62*M: s.append(f"parte oscuro {m[0]:.0f}->{M:.0f}, {np.argmax(m > .8*M)/30:.2f}s")
    if m[-3:].mean() < .62*M: s.append(f"termina oscuro {m[-1]:.0f}, {np.argmax(m[::-1] > .8*M)/30:.2f}s")
    if d[j] > 12 and d[j] > 5*np.median(d)+4: s.append(f"salto interno a {j/30:.2f} de {len(x)/30:.2f}")
    if s: print(i, round(v.ST[i], 1), round(p[0], 2), p[2], s)
