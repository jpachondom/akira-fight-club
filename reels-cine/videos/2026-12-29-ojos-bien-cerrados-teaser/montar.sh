#!/bin/bash
# Render completo + cama musical + volumen final. Correr desde cualquier parte: bash montar.sh
# VOL = nivel de la cama musical (bajo la voz).
set -e; D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; N=$(basename "$D"); T=$(mktemp -d); cd "$R"
node estilo3d/render.mjs "videos/$N/escenas.js" "$T/a.mp4" H1
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/a.mp4"); GIRO=$(grep -m1 '// 5 GIRO' "$D/escenas.js" | sed -E 's/^ *\[([0-9.]+),.*/\1/')
python3 "$D/audio/cama.py" "$T/c.wav" "$DUR" "$GIRO"
MIX="[1:a]volume=${VOL:-.17}[c];[0:a][c]amix=inputs=2:duration=first:normalize=0"
F="$MIX,acompressor=threshold=0.18:ratio=3:attack=5:release=120,loudnorm=I=-14:TP=-2:LRA=9,volume=1dB,aresample=192000,alimiter=limit=0.66:level=false:attack=5:release=60,aresample=48000,volume=1.2dB[a]"
ffmpeg -y -loglevel error -i "$T/a.mp4" -i "$T/c.wav" -filter_complex "$F" -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a aac -ar 48000 -b:a 256k -movflags +faststart "$D/render/principal.mp4"
ffmpeg -y -loglevel error -ss 0.03 -i "$D/render/principal.mp4" -frames:v 1 "$D/render/portada.png"; rm -rf "$T"; echo listo
