"""Mide la mezcla de imagen de un video ya guionizado: cuánto es video, foto y tarjeta, y cuánto dura cada plano.
Uso: python3 scripts/medir.py   (desde la carpeta de la película). Metas en GUIA_VIDEOCLUB64.md, sección 5."""
import os, sys, statistics as st
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from video import P, ST
GRUPO = {"v": "video", "vs": "video", "s": "foto", "txt": "tarjeta solo texto"}; MARCA = {"logo", "joyitas", "pregunta", "cintas", "suscribir", "semana", "final", "creditos"}
seg, num, dur = defaultdict(float), defaultdict(int), []
for i, p in enumerate(P):
    d = ST[i+1]-ST[i]; g = GRUPO.get(p[1], "marca y cierre" if p[1] in MARCA else "tarjeta con foto o gráfica"); seg[g] += d; num[g] += 1; dur.append(d)
T = sum(dur); print(f"{T:.0f} s · {len(P)} planos · mediana {st.median(dur):.1f} s · el más corto {min(dur):.2f} s")
for g in sorted(seg, key=seg.get, reverse=True): print(f"{g:28} {num[g]:4} planos  {seg[g]:6.1f} s  {100*seg[g]/T:4.1f} %")
for a, b in ((0, 30), (30, 120), (120, 1e9)): q = [d for d, t in zip(dur, ST) if a <= t < b]; print(f"desde {a} s: {sum(q)/len(q):.2f} s por plano")
