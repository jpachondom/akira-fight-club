"""Detecta los cortes de cada video, también en escenas muy oscuras, y arma hojas con un cuadro por plano. Uso: planos.py clave [columnas]
Deja assets/video/clave.cortes.json = [[ini, fin], ...] y previews/clave_N.jpg"""
import sys, os, subprocess, json, glob, numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); k = sys.argv[1]; C = int(sys.argv[2]) if len(sys.argv) > 2 else 9
p = [q for q in sorted(glob.glob(f"{R}/assets/video/{k}.*")) if not q.endswith(".json")][0]; W, H, F = 256, 144, 24
if len(sys.argv) > 3: F = int(sys.argv[3])
pr = subprocess.Popen(["ffmpeg","-v","error","-threads","2","-i",p,"-an","-vf",f"fps={F},scale={W}:{H}","-pix_fmt","bgr24","-f","rawvideo","-"],stdout=subprocess.PIPE)
g0 = h0 = None; D = []; E = []; X = []; n = 0
while True:
    b = pr.stdout.read(W*H*3)
    if len(b) < W*H*3: break
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3); s = cv2.resize(a, (48, 27), interpolation=cv2.INTER_AREA).astype(np.float32); s = s/(np.percentile(s, 97)+10)*200   # luz igualada: lo oscuro cuenta igual que lo claro
    h = cv2.calcHist([np.clip(s, 0, 255).astype(np.uint8)], [0,1,2], None, [6]*3, [0,256]*3).ravel()/(48*27)
    if g0 is not None: D.append(np.abs(s-g0).mean()); E.append(np.abs(h-h0).sum())
    g0, h0 = s, h; X.append(cv2.imencode(".jpg", a, [1, 85])[1]); n += 1
D = np.array(D); E = np.array(E); c = [0]
for i in range(len(D)):
    m = np.median(D[max(0, i-8):i+9])
    if D[i] > 11 and D[i] > 2.6*m+4 and (E[i] > .28 or D[i] > 30) and D[i] >= D[max(0, i-2):i+3].max() and i+1-c[-1] >= 3: c.append(i+1)
c.append(n); json.dump([[round(x/F,2), round(y/F,2)] for x, y in zip(c, c[1:])], open(f"{R}/assets/video/{k}.cortes.json","w")); T = []
for x, y in zip(c, c[1:]):
    if (y-x)/F < .5: continue
    for z in ([(x+y)//2] if y-x < 8*F else [x+(y-x)//4, x+3*(y-x)//4]):
        q = cv2.imdecode(X[z], 1); cv2.rectangle(q,(0,0),(118,17),(0,0,0),-1); cv2.putText(q,f"{x/F:.1f}-{y/F:.1f}",(2,13),0,.45,(0,255,255),1,cv2.LINE_AA); T.append(q)
N = C*9; os.makedirs(R+"/previews",exist_ok=True)
for q in glob.glob(f"{R}/previews/{k}_[0-9]*.jpg"): os.remove(q)
for j in range(0, len(T), N):
    t = T[j:j+N]; t += [np.zeros((H,W,3),np.uint8)]*(-len(t)%C); cv2.imwrite(f"{R}/previews/{k}_{j//N}.jpg", np.vstack([np.hstack(t[i:i+C]) for i in range(0,len(t),C)]),[1,82])
print(k, len(c)-1, "planos", -(-len(T)//N), "hojas", flush=True)
