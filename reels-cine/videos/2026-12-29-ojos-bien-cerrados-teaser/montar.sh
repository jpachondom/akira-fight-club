#!/bin/bash
# Render completo + cama musical + volumen final. Correr desde cualquier parte: bash montar.sh
# Con voz: poner VOICE en escenas.js, medir y cambiar VOZ, y correr con VOL=.16 (la cama baja bajo la voz).
set -e; D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; N=$(basename "$D"); T=$(mktemp -d); cd "$R"
node estilo3d/render.mjs "videos/$N/escenas.js" "$T/a.mp4" H1
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/a.mp4"); GIRO=$(grep -m1 '// 5 GIRO' "$D/escenas.js" | sed -E 's/^ *\[([0-9.]+),.*/\1/')
python3 "$D/audio/cama.py" "$T/c.wav" "$DUR" "$GIRO"
MIX="[1:a]volume=${VOL:-.42}[c];[0:a][c]amix=inputs=2:duration=first:normalize=0"
M=$(ffmpeg -hide_banner -i "$T/a.mp4" -i "$T/c.wav" -filter_complex "$MIX,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$M" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$T/a.mp4" -i "$T/c.wav" -filter_complex "$MIX,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset)[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -ar 48000 -b:a 192k -movflags +faststart "$D/render/principal.mp4"
ffmpeg -y -loglevel error -ss 0.03 -i "$D/render/principal.mp4" -frames:v 1 "$D/render/portada.png"; rm -rf "$T"; echo listo
