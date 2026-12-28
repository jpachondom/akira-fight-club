"""Pasa las palabras de la grabación original (audio/crudo.json) a los tiempos de audio/voz.wav, con audio/mapa.json. Deja audio/voz.json."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w = [x for s in json.load(open(R+"/audio/crudo.json")) for x in s["words"]]; m = json.load(open(R+"/audio/mapa.json")); o = []
for p, a, b in m:
    for x in w:
        c = (x["s"]+x["e"])/2
        if a <= c < b: o.append({"w": x["w"].strip(), "s": round(p+max(x["s"], a)-a, 2), "e": round(p+min(x["e"], b)-a, 2), "c": round(x["s"], 2)})
o.sort(key=lambda q: q["s"]); json.dump(o, open(R+"/audio/voz.json", "w"), ensure_ascii=False)
l = ""
for i, x in enumerate(o):
    l += f"{x['s']:.1f}·{x['w']} "
    if x["w"][-1] in ".?!," and len(l) > 60: print(l); l = ""
print(l)
