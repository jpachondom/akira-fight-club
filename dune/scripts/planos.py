"""Detecta los cortes de cada video y arma hojas con un cuadro por plano. Uso: planos.py clave [columnas]
Deja assets/video/clave.cortes.json = [[ini, fin], ...] y previews/clave_N.jpg"""
import sys, os, subprocess, json, glob, numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); k = sys.argv[1]; C = int(sys.argv[2]) if len(sys.argv) > 2 else 7
p = [q for q in glob.glob(f"{R}/assets/video/{k}.*") if not q.endswith(".json")][0]; W, H, F = 256, 144, 12
r = subprocess.run(["ffmpeg","-v","error","-i",p,"-an","-vf",f"fps={F},scale={W}:{H}","-pix_fmt","bgr24","-f","rawvideo","-"],capture_output=True).stdout
a = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3); h = [cv2.calcHist([q], [0,1,2], None, [8]*3, [0,256]*3).ravel()/(W*H) for q in a]
g = a[:, ::6, ::6].astype(np.int16); d = np.abs(np.diff(g, axis=0)).mean((1,2,3)); e = np.array([np.abs(h[i+1]-h[i]).sum() for i in range(len(h)-1)])
c = [0]
for i in range(len(d)):
    if (d[i] > 22 or e[i] > .75 or (d[i] > 12 and e[i] > .45)) and i+1-c[-1] >= 3: c.append(i+1)
c.append(len(a)); S = [[round(x/F,2), round(y/F,2)] for x, y in zip(c, c[1:])]; json.dump(S, open(f"{R}/assets/video/{k}.cortes.json","w")); T = []
for (x, y) in zip(c, c[1:]):
    q = a[(x+y)//2].copy(); cv2.rectangle(q,(0,0),(112,17),(0,0,0),-1); cv2.putText(q,f"{x/F:.1f}-{y/F:.1f}",(2,13),0,.45,(0,255,255),1,cv2.LINE_AA); T.append(q)
N = C*9; os.makedirs(R+"/previews",exist_ok=True)
for n in range(0, len(T), N):
    t = T[n:n+N]; t += [np.zeros_like(a[0])]*(-len(t)%C); cv2.imwrite(f"{R}/previews/{k}_{n//N}.jpg", np.vstack([np.hstack(t[i:i+C]) for i in range(0,len(t),C)]),[1,82])
print(k, len(S), "planos", -(-len(T)//N), "hojas")
