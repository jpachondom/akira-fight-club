import json, sys
a, b = float(sys.argv[2]), float(sys.argv[3])
for s in json.load(open(sys.argv[1])):
    for w in s["words"]:
        if a <= w["s"] <= b: print(f'{w["s"]:.2f}-{w["e"]:.2f}{w["w"]}', end=" |")
print()
