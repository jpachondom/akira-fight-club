"""Hoja con cuadros sueltos para elegir planos. Uso: cuadros.py salida.jpg archivo:seg archivo:seg ... (archivos de assets/video)"""
import sys, os, subprocess, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/assets/video/"
def uno(q):
    a, t = q.rsplit(":", 1); p = a if a[0] == "/" else R+a
    r = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", t, "-i", p, "-frames:v", "1", "-f", "image2pipe", "-c:v", "mjpeg", "-q:v", "3", "-"], capture_output=True).stdout
    f = cv2.imdecode(np.frombuffer(r, np.uint8), 1) if r else np.zeros((9, 16, 3), np.uint8); h, w = f.shape[:2]; k = min(400/w, 250/h); f = cv2.resize(f, (int(w*k), int(h*k)), interpolation=cv2.INTER_AREA)
    o = np.zeros((250, 400, 3), np.uint8); o[:f.shape[0], :f.shape[1]] = f; cv2.putText(o, f"{os.path.basename(a)[:14]} {t}", (4, 246), 0, .5, (0, 255, 255), 1); return o
with ThreadPoolExecutor(4) as e: q = list(e.map(uno, sys.argv[2:]))
q += [q[0]*0]*(-len(q) % 6); cv2.imwrite(sys.argv[1], np.vstack([np.hstack(q[i:i+6]) for i in range(0, len(q), 6)]))
