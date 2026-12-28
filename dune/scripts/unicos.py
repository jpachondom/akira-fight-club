"""Hoja de todos los planos distintos entre sí de varias fuentes: unicos.py prefijo fuente fuente ...  Deja previews/<prefijo>_N.jpg"""
import cv2, json, subprocess, numpy as np, glob, sys, os
from concurrent.futures import ThreadPoolExecutor as T
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = R+'/assets/video/'
def fr(k, t):
    p = [q for q in glob.glob(V+k+'.*') if not q.endswith('.json')][0]
    r = subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{t:.2f}','-i',p,'-frames:v','1','-vf','scale=256:144','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(144,256,3) if len(r)==256*144*3 else None
def desc(a): g = cv2.resize(cv2.cvtColor(a[22:122],6),(32,16),interpolation=cv2.INTER_AREA).astype(np.float32); return (g-g.mean())/(g.std()+3)
pre, S = sys.argv[1], sys.argv[2:]; J = [(k,a,b) for k in S for a,b in json.load(open(V+k+'.cortes.json')) if b-a>.6]
with T(4) as p: F = list(p.map(lambda j: fr(j[0],(j[1]+j[2])/2), J))
D=[];o=[]
for j,a in zip(J,F):
    if a is None or a.mean()<3: continue
    d=desc(a)
    if max((float((d*e).mean()) for e in D),default=0)>.93: continue
    D.append(d); q=a.copy(); cv2.rectangle(q,(0,0),(128,14),(0,0,0),-1); cv2.putText(q,f"{j[0]} {j[1]:.1f}-{j[2]:.1f}",(2,11),0,.38,(0,255,255),1,cv2.LINE_AA); o.append(q)
print(len(o))
for n in range(0,len(o),88):
    t=o[n:n+88]; t+=[t[0]*0]*(-len(t)%8); cv2.imwrite(f'{R}/previews/{pre}_{n//88}.jpg',np.vstack([np.hstack(t[i:i+8]) for i in range(0,len(t),8)]))
