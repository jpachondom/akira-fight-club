"""Busca el mismo plano usado dos veces, aunque venga de fuentes distintas (compara miniaturas del inicio, medio y final)."""
import sys, os, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ThreadPoolExecutor
import video as v
def fr(q):
    src, t, vf = q; r = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", f"{t:.2f}", "-i", f"{v.R}/assets/video/{v.VD[src]}", "-frames:v", "1", "-vf", f"{vf or v.VF[src]},scale=64:36", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    if len(r) != 2304: return None
    a = np.frombuffer(r, np.uint8).reshape(36, 64).astype(np.float32); a = a[6:30, 8:56]; a = cv2.GaussianBlur(a, (0, 0), 1); return (a-a.mean())/(a.std()+4)
Q, K = [], []
for i, (t, k, d, o) in enumerate(v.P):
    if k == "v": [(Q.append((d[0], x, o.get("vf"))), K.append(i)) for x in (d[1]+.1, (d[1]+d[2])/2, d[2]-.1)]
    if k == "s" and "@" in d[0]: a, b = d[0].split("@"); Q.append((a, float(b), None)); K.append(i)
with ThreadPoolExecutor(4) as p: D = list(p.map(fr, Q))
R = {}
for a in range(len(Q)):
    for b in range(a):
        if K[a]-K[b] > 1 and D[a] is not None and D[b] is not None: c = float((D[a]*D[b]).mean()); q = (K[b], K[a]); R[q] = max(R.get(q, 0), c)
for (a, b), c in sorted(R.items(), key=lambda x: -x[1])[:45]: print(f"{c:.2f}", a, b, v.P[a][0].__round__(1), v.P[a][2], v.P[b][0].__round__(1), v.P[b][2])
